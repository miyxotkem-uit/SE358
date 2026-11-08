-- Expected baseline: the V1 tables, constraints and indexes inspected from the existing project.
-- No application triggers may already exist. Reject partially upgraded/different schemas.
-- Lock the business tables and Auth identity writes until this transaction ends.
SET LOCAL search_path = public, extensions;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
LOCK TABLE public.profiles, public.campaigns, public.coordinator_assignments,
    public.activities, public.shifts, public.registrations, public.attendances,
    public.report_snapshots, public.request_records, public.audit_logs IN ACCESS EXCLUSIVE MODE;
LOCK TABLE auth.users IN SHARE ROW EXCLUSIVE MODE;

DO $$
DECLARE expected_constraints text[] := ARRAY[
    'activities_campaign_id_fkey','activities_pkey',
    'attendances_pkey','attendances_registration_id_fkey','attendances_registration_id_key',
    'attendances_shift_id_fkey','attendances_status_check','attendances_user_id_fkey',
    'audit_logs_actor_id_fkey','audit_logs_pkey',
    'campaigns_code_key','campaigns_created_by_fkey','campaigns_pkey','campaigns_status_check','chk_campaign_dates',
    'chk_shift_time','coordinator_assignments_assigned_by_fkey','coordinator_assignments_campaign_id_fkey',
    'coordinator_assignments_coordinator_id_fkey','coordinator_assignments_pkey',
    'profiles_email_key','profiles_pkey','profiles_role_check','profiles_status_check',
    'registrations_campaign_id_fkey','registrations_pkey','registrations_shift_id_fkey',
    'registrations_status_check','registrations_transferred_to_id_fkey','registrations_user_id_fkey',
    'report_snapshots_campaign_id_fkey','report_snapshots_pkey','report_snapshots_status_check',
    'request_records_actor_id_fkey','request_records_pkey','shifts_activity_id_fkey',
    'shifts_campaign_id_fkey','shifts_capacity_check','shifts_pkey','shifts_status_check',
    'uq_actor_request_key','uq_coordinator_campaign'];
    expected_indexes text[] := ARRAY[
    'profiles_pkey','profiles_email_key','campaigns_pkey','campaigns_code_key','idx_campaigns_status',
    'coordinator_assignments_pkey','uq_coordinator_campaign','activities_pkey','shifts_pkey',
    'idx_shifts_campaign','idx_shifts_time','registrations_pkey','idx_uq_user_active_shift',
    'idx_registrations_user_status','idx_registrations_shift_status','attendances_pkey',
    'attendances_registration_id_key','idx_attendances_shift','report_snapshots_pkey',
    'idx_snapshots_campaign_status','request_records_pkey','uq_actor_request_key','audit_logs_pkey'];
    tables text[] := ARRAY['profiles','campaigns','coordinator_assignments','activities','shifts',
        'registrations','attendances','report_snapshots','request_records','audit_logs'];
    actual text[]; expected text[];
BEGIN
    SELECT array_agg(c.conname::text ORDER BY c.conname::text) INTO actual
    FROM pg_constraint c JOIN pg_class t ON t.oid=c.conrelid JOIN pg_namespace n ON n.oid=t.relnamespace
    WHERE n.nspname='public' AND t.relname=ANY(tables);
    SELECT array_agg(x ORDER BY x) INTO expected FROM unnest(expected_constraints) x;
    IF actual IS DISTINCT FROM expected THEN
        RAISE EXCEPTION 'BASELINE_MISMATCH: expected the original 42 V1 constraints; do not rerun or force this upgrade' USING ERRCODE='23514';
    END IF;
    SELECT array_agg(indexname::text ORDER BY indexname::text) INTO actual FROM pg_indexes
    WHERE schemaname='public' AND tablename=ANY(tables);
    SELECT array_agg(x ORDER BY x) INTO expected FROM unnest(expected_indexes) x;
    IF actual IS DISTINCT FROM expected THEN
        RAISE EXCEPTION 'BASELINE_MISMATCH: expected the original 23 V1 indexes' USING ERRCODE='23514';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_trigger tr JOIN pg_class t ON t.oid=tr.tgrelid
        JOIN pg_namespace n ON n.oid=t.relnamespace WHERE NOT tr.tgisinternal
        AND ((n.nspname='public' AND t.relname=ANY(tables)) OR (n.nspname='auth' AND t.relname='users'))) THEN
        RAISE EXCEPTION 'BASELINE_MISMATCH: application/Auth triggers already exist; inspect before upgrading' USING ERRCODE='23514';
    END IF;
    IF EXISTS (SELECT 1 FROM public.profiles p LEFT JOIN auth.users u ON u.id=p.id WHERE u.id IS NULL) THEN
        RAISE EXCEPTION 'AUTH_ID_MISMATCH: existing profile UUIDs must match auth.users first' USING ERRCODE='23514';
    END IF;
    -- Detect a baseline with matching names but an invalid unique-registration index.
    IF NOT EXISTS (SELECT 1 FROM pg_index WHERE indexrelid='public.idx_uq_user_active_shift'::regclass
        AND indisunique AND indisvalid AND indpred IS NOT NULL) THEN
        RAISE EXCEPTION 'BASELINE_MISMATCH: active-registration uniqueness is missing' USING ERRCODE='23514';
    END IF;
END $$;
