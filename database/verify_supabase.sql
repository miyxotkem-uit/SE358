-- Read-only checks after installing schema.sql OR upgrade_from_v1.sql.
WITH app_tables AS (
    SELECT t.oid,t.relrowsecurity FROM pg_class t JOIN pg_namespace n ON n.oid=t.relnamespace
    WHERE n.nspname='public' AND t.relkind='r' AND t.relname IN (
        'profiles','campaigns','coordinator_assignments','activities','shifts',
        'registrations','attendances','report_snapshots','request_records','audit_logs','campaign_images')
), checks AS (
    SELECT '11 business tables' AS item, (SELECT count(*)=11 FROM app_tables) AS passed
    UNION ALL SELECT 'Auth FK validated', EXISTS (
        SELECT 1 FROM pg_constraint WHERE conrelid=to_regclass('public.profiles')
        AND conname='fk_profile_auth_user' AND confrelid='auth.users'::regclass AND convalidated)
    UNION ALL SELECT '2 enabled Auth triggers', (SELECT count(*)=2 FROM pg_trigger
        WHERE tgrelid='auth.users'::regclass AND NOT tgisinternal AND tgenabled='O'
        AND tgname IN ('se358_auth_profile_created','se358_auth_email_changed'))
    UNION ALL SELECT 'RLS enabled on all 11 tables', (SELECT count(*)=11 FROM app_tables WHERE relrowsecurity)
    UNION ALL SELECT 'Client table access disabled', NOT EXISTS (
        SELECT 1 FROM app_tables, unnest(ARRAY['anon','authenticated']) r
        WHERE has_table_privilege(r,oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'))
    UNION ALL SELECT 'No local password table', to_regclass('public.account_credentials') IS NULL
    UNION ALL SELECT 'No orphan profiles', NOT EXISTS (
        SELECT 1 FROM public.profiles p LEFT JOIN auth.users u ON u.id=p.id WHERE u.id IS NULL)
    UNION ALL SELECT 'Business constraints installed', (SELECT count(*)=4 FROM pg_constraint
        WHERE connamespace='public'::regnamespace AND convalidated AND conname IN (
            'fk_shift_activity_campaign','fk_attendance_registration_identity',
            'fk_transfer_same_owner_campaign','chk_snapshot_publication'))
    UNION ALL SELECT 'Deferred business triggers installed', (SELECT count(*)=3 FROM pg_trigger
        WHERE tgrelid IN (to_regclass('public.registrations'),to_regclass('public.attendances'),to_regclass('public.shifts'))
        AND tgname IN ('registration_final','attendance_final','shift_final')
        AND tgdeferrable AND tginitdeferred AND tgenabled='O')
)
SELECT item, CASE WHEN passed THEN 'PASS' ELSE 'FAIL' END AS result FROM checks ORDER BY item;
