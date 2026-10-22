"""Local PostgreSQL contract tests, NOT an Auth-service or cloud deployment test.

Requires psycopg[binary]. Supply --pg-bin with initdb/pg_ctl binaries.
Creates its own disposable cluster, loopback only; never accepts a connection URL.
The minimal auth schema/roles below are test doubles and must not run on Supabase.
"""
import argparse
from contextlib import contextmanager
from pathlib import Path
import socket
import subprocess
import tempfile
import unittest

import psycopg

ROOT = Path(__file__).resolve().parents[2]
USERS = [f'a0000000-0000-0000-0000-{n:012d}' for n in range(1, 7)]
EMAILS = ['admin@example.com', 'coordinator@example.com', 'volunteer@example.com',
          'volunteer2@example.com', 'outsider@example.com', 'existing@example.com']
URL = ''
INSTALL_MODE = 'fresh'


def command(args):
    # Files avoid inherited pipe handles keeping communicate() blocked on Windows.
    with tempfile.TemporaryFile(mode='w+t', encoding='utf-8') as output:
        result = subprocess.run([str(x) for x in args], stdout=output, stderr=subprocess.STDOUT,
                                creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0), timeout=90)
        if result.returncode:
            output.seek(0)
            raise RuntimeError(output.read())



@contextmanager
def transaction(role=None, user=None):
    with psycopg.connect(URL) as conn:
        try:
            if role:
                assert role in ('anon', 'authenticated', 'service_role')
                conn.execute('SET LOCAL ROLE ' + role)
            if user:
                conn.execute("SELECT set_config('request.jwt.claim.sub', %s, true)", (user,))
            yield conn
        finally:
            conn.rollback()


def scalar(conn, sql):
    return conn.execute(sql).fetchone()[0]


class SupabaseContract(unittest.TestCase):
    def test_verification_script_reports_all_pass(self):
        with transaction() as c:
            rows = c.execute((ROOT/'database/verify_supabase.sql').read_text(encoding='utf-8')).fetchall()
            self.assertEqual(9, len(rows))
            self.assertTrue(all(result=='PASS' for _,result in rows), rows)

    def test_upgrade_refuses_rerun_without_changing_data(self):
        with transaction() as c, self.assertRaises(psycopg.errors.CheckViolation):
            c.execute((ROOT/'database/upgrade_from_v1.sql').read_text(encoding='utf-8'))
        with transaction() as c:
            self.assertEqual(6, scalar(c,'SELECT count(*) FROM profiles'))
            self.assertEqual(2, scalar(c,'SELECT count(*) FROM registrations'))

    def test_upgrade_keeps_existing_profile(self):
        if INSTALL_MODE != 'upgrade':
            self.skipTest('Existing V1 profile fixture belongs to upgrade mode')
        with transaction() as c:
            self.assertEqual('Existing V1 profile', scalar(c,"SELECT full_name FROM profiles WHERE email='existing@example.com'"))

    def test_ten_tables_and_no_local_password_table(self):
        with transaction() as c:
            self.assertEqual(10, scalar(c, "SELECT count(*) FROM pg_tables WHERE schemaname='public'"))
            self.assertIsNone(scalar(c, "SELECT to_regclass('public.account_credentials')"))

    def test_all_business_tables_have_rls(self):
        with transaction() as c:
            self.assertEqual(10, scalar(c, "SELECT count(*) FROM pg_class t JOIN pg_namespace n ON n.oid=t.relnamespace WHERE n.nspname='public' AND t.relkind='r' AND t.relrowsecurity"))

    def test_existing_auth_user_backfilled_as_volunteer(self):
        with transaction() as c:
            self.assertEqual('VOLUNTEER', scalar(c, "SELECT role FROM profiles WHERE email='existing@example.com'"))

    def test_signup_ignores_metadata_role(self):
        with transaction() as c:
            c.execute("INSERT INTO auth.users(id,email,raw_user_meta_data) VALUES(gen_random_uuid(),'spoof@example.com','{\"role\":\"PRIMARY_COORDINATOR\",\"full_name\":\"Test name\"}')")
            self.assertEqual(('VOLUNTEER', 'Test name'), c.execute("SELECT role,full_name FROM profiles WHERE email='spoof@example.com'").fetchone())

    def test_email_change_syncs_without_resetting_role(self):
        with transaction() as c:
            c.execute("UPDATE auth.users SET email='changed@example.com' WHERE id=%s", (USERS[0],))
            self.assertEqual(('changed@example.com', 'PRIMARY_COORDINATOR'), c.execute('SELECT email,role FROM profiles WHERE id=%s', (USERS[0],)).fetchone())

    def test_phone_only_identity_rejected(self):
        with transaction() as c, self.assertRaises(psycopg.errors.CheckViolation):
            c.execute('INSERT INTO auth.users(id) VALUES(gen_random_uuid())')

    def test_orphan_profile_rejected(self):
        with transaction() as c, self.assertRaises(psycopg.errors.ForeignKeyViolation):
            c.execute("INSERT INTO profiles(id,email,full_name) VALUES(gen_random_uuid(),'orphan@example.com','Orphan')")

    def test_auth_delete_preserves_profile_history(self):
        with transaction() as c, self.assertRaises(psycopg.errors.ForeignKeyViolation):
            c.execute('DELETE FROM auth.users WHERE id=%s', (USERS[4],))

    def test_no_client_direct_table_access(self):
        for role in ('anon', 'authenticated'):
            for user in (USERS[0], USERS[1], USERS[2]):
                for table in ('profiles', 'campaigns', 'shifts', 'registrations', 'attendances',
                              'activities', 'coordinator_assignments', 'report_snapshots', 'request_records', 'audit_logs'):
                    with self.subTest(role=role,user=user,table=table), transaction(role,user) as c, self.assertRaises(psycopg.errors.InsufficientPrivilege):
                        c.execute('SELECT * FROM '+table)

    def test_no_client_role_or_business_writes(self):
        for role in ('anon','authenticated'):
            for sql in ("UPDATE profiles SET role='PRIMARY_COORDINATOR'", "UPDATE campaigns SET title='Bypass'",
                        "INSERT INTO profiles(id,email,full_name) VALUES(gen_random_uuid(),'bad@example.com','Bad')"):
                with self.subTest(role=role,sql=sql), transaction(role, USERS[2]) as c, self.assertRaises(psycopg.errors.InsufficientPrivilege):
                    c.execute(sql)

    def test_no_client_internal_rpc(self):
        with transaction('authenticated', USERS[2]) as c, self.assertRaises(psycopg.errors.InsufficientPrivilege):
            c.execute('SELECT check_registration_final(%s)', ('d0000000-0000-0000-0000-000000000001',))

    def test_role_change_cleans_assignments(self):
        with transaction() as c:
            c.execute("UPDATE profiles SET role='VOLUNTEER' WHERE id=%s", (USERS[1],))
            self.assertEqual(0, scalar(c,'SELECT count(*) FROM coordinator_assignments'))

    def test_keep_last_primary_guard(self):
        with transaction() as c, self.assertRaises(psycopg.errors.CheckViolation):
            c.execute("UPDATE profiles SET role='VOLUNTEER' WHERE id=%s", (USERS[0],))

    def test_missing_attendance_fails_at_transaction_end(self):
        with transaction() as c, self.assertRaises(psycopg.errors.CheckViolation):
            c.execute("INSERT INTO registrations(shift_id,campaign_id,user_id) SELECT id,campaign_id,%s FROM shifts LIMIT 1", (USERS[4],))
            c.execute('SET CONSTRAINTS ALL IMMEDIATE')

    def test_service_role_can_write_but_constraints_still_apply(self):
        with transaction('service_role') as c:
            self.assertEqual(3, c.execute("UPDATE campaigns SET title=title").rowcount)
        with transaction('service_role') as c, self.assertRaises(psycopg.errors.CheckViolation):
            c.execute('UPDATE shifts SET capacity=0')

    def test_service_role_registration_and_attendance_are_atomic(self):
        with transaction('service_role') as c:
            row = c.execute("INSERT INTO registrations(shift_id,campaign_id,user_id) SELECT id,campaign_id,%s FROM shifts LIMIT 1 RETURNING id,shift_id,user_id", (USERS[4],)).fetchone()
            c.execute('INSERT INTO attendances(registration_id,shift_id,user_id) VALUES(%s,%s,%s)', row)
            c.execute('SET CONSTRAINTS ALL IMMEDIATE')

    def test_seed_requires_existing_demo_auth_profiles(self):
        with transaction() as c:
            c.execute("UPDATE auth.users SET email='different-demo@example.com' WHERE id=%s", (USERS[1],))
            with self.assertRaises(psycopg.errors.CheckViolation):
                c.execute((ROOT/'database/seed_demo.sql').read_text(encoding='utf-8'))


def main():
    global URL, INSTALL_MODE
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pg-bin', type=Path, required=True)
    parser.add_argument('--install-mode', choices=('fresh','upgrade'), default='fresh')
    args = parser.parse_args()
    INSTALL_MODE = args.install_mode
    suffix = '.exe' if __import__('os').name == 'nt' else ''
    initdb = args.pg_bin / ('initdb'+suffix)
    pg_ctl = args.pg_bin / ('pg_ctl'+suffix)
    with tempfile.TemporaryDirectory(prefix='se358-supabase-test-') as temp:
        data = Path(temp) / 'data'
        command([initdb, '-D', data, '-U', 'postgres', '-A', 'trust', '--encoding=UTF8', '--no-locale'])
        with socket.socket() as sock:
            sock.bind(('127.0.0.1', 0))
            port = sock.getsockname()[1]
        command([pg_ctl, '-D', data, '-l', Path(temp)/'postgres.log', '-o', f'-h 127.0.0.1 -p {port}', '-w', 'start'])
        try:
            URL = f'host=127.0.0.1 port={port} user=postgres dbname=postgres'
            with psycopg.connect(URL, autocommit=True) as c:
                c.execute("""
                    CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN;
                    CREATE ROLE service_role NOLOGIN BYPASSRLS;
                    CREATE SCHEMA auth;
                    CREATE TABLE auth.users(id uuid PRIMARY KEY, email text UNIQUE, raw_user_meta_data jsonb DEFAULT '{}');
                    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
                        $$ SELECT nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
                    GRANT USAGE ON SCHEMA auth TO anon,authenticated,service_role;
                    GRANT EXECUTE ON FUNCTION auth.uid() TO anon,authenticated,service_role;
                    """)
                c.execute("INSERT INTO auth.users(id,email) VALUES(%s,%s)", (USERS[5], EMAILS[5]))
                if INSTALL_MODE == 'fresh':
                    c.execute((ROOT/'database/schema.sql').read_text(encoding='utf-8'))
                else:
                    c.execute((ROOT/'database/migrations/V1__init_schema.sql').read_text(encoding='utf-8'))
                    c.execute("INSERT INTO profiles(id,email,full_name) VALUES(%s,%s,'Existing V1 profile')", (USERS[5],EMAILS[5]))
                    c.execute('GRANT ALL ON ALL TABLES IN SCHEMA public TO anon,authenticated')
                    c.execute((ROOT/'database/upgrade_from_v1.sql').read_text(encoding='utf-8'))
                for uid, email in zip(USERS[:5], EMAILS[:5]):
                    c.execute('INSERT INTO auth.users(id,email) VALUES(%s,%s)', (uid, email))
                c.execute("UPDATE profiles SET role='PRIMARY_COORDINATOR' WHERE id=%s", (USERS[0],))
                c.execute("UPDATE profiles SET role='COORDINATOR' WHERE id=%s", (USERS[1],))
                c.execute((ROOT/'database/mock_data.sql').read_text(encoding='utf-8'))
            result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(SupabaseContract))
            return 0 if result.wasSuccessful() else 1
        finally:
            command([pg_ctl, '-D', data, '-m', 'fast', '-w', 'stop'])


if __name__ == '__main__':
    raise SystemExit(main())
