-- Spring Boot owns application reads/writes; frontend does not query business tables directly.
-- RLS with no client policies denies Data API access until an explicit future design enables it.
REVOKE CREATE ON SCHEMA public FROM PUBLIC, anon, authenticated;

-- Supabase may grant table privileges automatically. Reset them explicitly for these ten tables.
DO $$
DECLARE table_name text; routine record;
BEGIN
    FOREACH table_name IN ARRAY ARRAY['profiles','campaigns','coordinator_assignments','activities','shifts',
        'registrations','attendances','report_snapshots','request_records','audit_logs'] LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',table_name);
        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated',table_name);
        EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO service_role',table_name);
    END LOOP;
    -- Business/trigger functions are implementation details, not callable PostgREST RPCs.
    FOR routine IN SELECT p.oid::regprocedure AS signature FROM pg_proc p
        JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname IN (
            'sync_auth_profile','touch_updated_at','touch_versioned_row','normalize_profile_email',
            'protect_last_primary','clean_profile_assignments','guard_coordinator_assignment',
            'guard_shift_write','guard_campaign_dates','guard_registration_write','check_registration_final',
            'check_registration_trigger','guard_attendance_write','check_shift_final','immutable_record','guard_snapshot_history') LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated',routine.signature);
        EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role',routine.signature);
    END LOOP;
END $$;

GRANT USAGE ON SCHEMA public TO service_role;
-- service_role bypasses RLS. Backend must validate JWT and current profile permissions.
-- Password/session lifecycle belongs to Supabase Auth, not application SQL.
