-- Cross-row rules that cannot be expressed by ordinary CHECK constraints.
-- Authorization of the HTTP caller still belongs to Spring Security, not these triggers.

CREATE FUNCTION normalize_profile_email() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.email := lower(btrim(NEW.email));
    RETURN NEW;
END $$;
CREATE TRIGGER normalize_profile BEFORE INSERT OR UPDATE OF email ON profiles
    FOR EACH ROW EXECUTE FUNCTION normalize_profile_email();

CREATE FUNCTION protect_last_primary() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.role = 'PRIMARY_COORDINATOR' AND OLD.status = 'ACTIVE' THEN
        IF TG_OP = 'UPDATE' THEN
            IF NEW.role = 'PRIMARY_COORDINATOR' AND NEW.status = 'ACTIVE' THEN RETURN NEW; END IF;
        END IF;
        PERFORM pg_advisory_xact_lock(35801);
        IF NOT EXISTS (SELECT 1 FROM profiles WHERE role='PRIMARY_COORDINATOR' AND status='ACTIVE' AND id<>OLD.id) THEN
            RAISE EXCEPTION 'LAST_PRIMARY: retain an active primary coordinator' USING ERRCODE='23514';
        END IF;
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER protect_primary BEFORE UPDATE OF role, status OR DELETE ON profiles
    FOR EACH ROW EXECUTE FUNCTION protect_last_primary();

CREATE FUNCTION revoke_profile_sessions() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    UPDATE account_credentials SET auth_version=auth_version+1 WHERE user_id=NEW.id;
    IF NEW.role <> 'COORDINATOR' OR NEW.status <> 'ACTIVE' THEN
        DELETE FROM coordinator_assignments WHERE coordinator_id=NEW.id;
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER revoke_profile AFTER UPDATE OF role, status ON profiles
    FOR EACH ROW WHEN (OLD.role IS DISTINCT FROM NEW.role OR OLD.status IS DISTINCT FROM NEW.status)
    EXECUTE FUNCTION revoke_profile_sessions();

CREATE FUNCTION guard_credential_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        PERFORM pg_advisory_xact_lock(35801);
        IF EXISTS (SELECT 1 FROM profiles WHERE id=OLD.user_id AND role='PRIMARY_COORDINATOR' AND status='ACTIVE')
           AND NOT EXISTS (SELECT 1 FROM profiles p JOIN account_credentials c ON c.user_id=p.id
               WHERE p.role='PRIMARY_COORDINATOR' AND p.status='ACTIVE' AND p.id<>OLD.user_id) THEN
            RAISE EXCEPTION 'LAST_PRIMARY: retain credentials for an active primary coordinator' USING ERRCODE='23514';
        END IF;
        RETURN OLD;
    END IF;
    IF NEW.user_id <> OLD.user_id OR NEW.auth_version < OLD.auth_version THEN
        RAISE EXCEPTION 'Credential identity/version cannot be replaced or rolled back' USING ERRCODE='23514';
    END IF;
    IF NEW.password_hash IS DISTINCT FROM OLD.password_hash THEN
        NEW.auth_version := greatest(NEW.auth_version, OLD.auth_version+1);
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER guard_credentials BEFORE UPDATE OR DELETE ON account_credentials
    FOR EACH ROW EXECUTE FUNCTION guard_credential_change();

CREATE FUNCTION guard_coordinator_assignment() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE assigned_role text; assigned_status text;
BEGIN
    SELECT role,status INTO assigned_role,assigned_status FROM profiles WHERE id=NEW.coordinator_id FOR UPDATE;
    IF assigned_role IS DISTINCT FROM 'COORDINATOR' OR assigned_status IS DISTINCT FROM 'ACTIVE' THEN
        RAISE EXCEPTION 'Assignments require an active coordinator' USING ERRCODE='23514';
    END IF;
    -- assigned_by is a historical FK, not proof of the SQL caller's permissions.
    -- Spring authorizes the caller before a transaction that may demote that same caller.
    RETURN NEW;
END $$;
CREATE TRIGGER guard_assignment BEFORE INSERT OR UPDATE ON coordinator_assignments
    FOR EACH ROW EXECUTE FUNCTION guard_coordinator_assignment();
CREATE FUNCTION revoke_assignment_sessions() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP <> 'INSERT' THEN UPDATE account_credentials SET auth_version=auth_version+1 WHERE user_id=OLD.coordinator_id; END IF;
    IF TG_OP <> 'DELETE' THEN UPDATE account_credentials SET auth_version=auth_version+1 WHERE user_id=NEW.coordinator_id; END IF;
    RETURN NULL;
END $$;
CREATE TRIGGER revoke_assignment AFTER INSERT OR UPDATE OR DELETE ON coordinator_assignments
    FOR EACH ROW EXECUTE FUNCTION revoke_assignment_sessions();

CREATE FUNCTION guard_shift_write() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE dates record; confirmed bigint;
BEGIN
    SELECT start_date,end_date INTO dates FROM campaigns WHERE id=NEW.campaign_id FOR SHARE;
    IF FOUND AND ((NEW.start_time AT TIME ZONE 'Asia/Ho_Chi_Minh')::date < dates.start_date
        OR (NEW.end_time AT TIME ZONE 'Asia/Ho_Chi_Minh')::date > dates.end_date) THEN
        RAISE EXCEPTION 'Shift dates must fit its campaign (Vietnam time)' USING ERRCODE='23514';
    END IF;
    IF TG_OP='UPDATE' THEN
        IF NEW.id<>OLD.id OR NEW.campaign_id<>OLD.campaign_id THEN
            RAISE EXCEPTION 'Shift identity/campaign is immutable' USING ERRCODE='23514';
        END IF;
        SELECT count(*) INTO confirmed FROM registrations WHERE shift_id=OLD.id AND status='CONFIRMED';
        IF NEW.capacity < confirmed THEN RAISE EXCEPTION 'Capacity cannot be less than confirmed registrations' USING ERRCODE='23514'; END IF;
        IF confirmed>0 AND (NEW.start_time<>OLD.start_time OR NEW.end_time<>OLD.end_time) THEN
            RAISE EXCEPTION 'Cannot reschedule a shift with active registrations' USING ERRCODE='23514';
        END IF;
        IF OLD.attendance_closed_at IS NOT NULL AND (NEW.name<>OLD.name OR NEW.location<>OLD.location
            OR NEW.activity_id IS DISTINCT FROM OLD.activity_id OR NEW.capacity<>OLD.capacity
            OR NEW.start_time<>OLD.start_time OR NEW.end_time<>OLD.end_time OR NEW.status<>OLD.status
            OR NEW.registration_open_at<>OLD.registration_open_at OR NEW.registration_close_at<>OLD.registration_close_at
            OR NEW.transfer_cancel_deadline<>OLD.transfer_cancel_deadline) THEN
            RAISE EXCEPTION 'Closed shift business data is immutable; reopen attendance first' USING ERRCODE='23514';
        END IF;
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER guard_shift BEFORE INSERT OR UPDATE ON shifts FOR EACH ROW EXECUTE FUNCTION guard_shift_write();
CREATE FUNCTION guard_campaign_dates() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM shifts WHERE campaign_id=NEW.id AND (
        (start_time AT TIME ZONE 'Asia/Ho_Chi_Minh')::date < NEW.start_date OR
        (end_time AT TIME ZONE 'Asia/Ho_Chi_Minh')::date > NEW.end_date)) THEN
        RAISE EXCEPTION 'Campaign dates cannot exclude existing shifts' USING ERRCODE='23514';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER guard_campaign BEFORE UPDATE OF start_date,end_date ON campaigns
    FOR EACH ROW EXECUTE FUNCTION guard_campaign_dates();

CREATE FUNCTION guard_registration_write() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE person record; target record; used bigint;
BEGIN
    IF TG_OP='UPDATE' THEN
        IF NEW.id<>OLD.id OR NEW.user_id<>OLD.user_id OR NEW.shift_id<>OLD.shift_id OR NEW.campaign_id<>OLD.campaign_id THEN
            RAISE EXCEPTION 'Registration identity is immutable; transfer by creating a new registration' USING ERRCODE='23514';
        END IF;
        IF OLD.status<>'CONFIRMED' AND (NEW.status<>OLD.status OR NEW.transferred_to_id IS DISTINCT FROM OLD.transferred_to_id) THEN
            RAISE EXCEPTION 'Cancelled/transferred registration history is immutable' USING ERRCODE='23514';
        END IF;
        IF NEW.status=OLD.status THEN RETURN NEW; END IF;
        SELECT * INTO target FROM shifts WHERE id=OLD.shift_id FOR UPDATE;
        IF target.attendance_closed_at IS NOT NULL OR target.status='COMPLETED'
            OR (NEW.status='TRANSFERRED' AND target.status<>'SCHEDULED') THEN
            RAISE EXCEPTION 'Cannot cancel/transfer a closed or completed registration' USING ERRCODE='23514';
        END IF;
    END IF;
    IF NEW.status='CONFIRMED' THEN
        SELECT role,status INTO person FROM profiles WHERE id=NEW.user_id FOR UPDATE;
        IF NOT FOUND THEN RETURN NEW; END IF; -- Foreign key reports missing identities.
        IF person.role<>'VOLUNTEER' OR person.status<>'ACTIVE' THEN
            RAISE EXCEPTION 'Only active volunteers can create registrations' USING ERRCODE='23514';
        END IF;
        -- Separate lock/read statements refresh the snapshot after a competing writer commits.
        PERFORM 1 FROM shifts WHERE id=NEW.shift_id FOR UPDATE;
        SELECT * INTO target FROM shifts WHERE id=NEW.shift_id;
        IF NOT FOUND THEN RETURN NEW; END IF;
        IF target.status<>'SCHEDULED' OR target.attendance_closed_at IS NOT NULL
            OR CURRENT_TIMESTAMP<target.registration_open_at OR CURRENT_TIMESTAMP>=target.registration_close_at THEN
            RAISE EXCEPTION 'Shift is not accepting registrations' USING ERRCODE='23514';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM campaigns WHERE id=target.campaign_id AND status='PUBLISHED') THEN
            RAISE EXCEPTION 'Campaign must be published to accept registrations' USING ERRCODE='23514';
        END IF;
        SELECT count(*) INTO used FROM registrations WHERE shift_id=NEW.shift_id AND status='CONFIRMED' AND id<>NEW.id;
        IF used>=target.capacity THEN RAISE EXCEPTION 'Shift capacity exhausted' USING ERRCODE='23514'; END IF;
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER guard_registration BEFORE INSERT OR UPDATE ON registrations
    FOR EACH ROW EXECUTE FUNCTION guard_registration_write();

CREATE FUNCTION check_registration_final(reg_id uuid) RETURNS void LANGUAGE plpgsql AS $$
DECLARE reg registrations%ROWTYPE;
BEGIN
    SELECT * INTO reg FROM registrations WHERE id=reg_id;
    IF NOT FOUND THEN RETURN; END IF;
    IF reg.status='CONFIRMED' THEN
        IF NOT EXISTS (SELECT 1 FROM attendances WHERE registration_id=reg.id) THEN
            RAISE EXCEPTION 'Confirmed registration requires an attendance row in the same transaction' USING ERRCODE='23514';
        END IF;
        IF EXISTS (SELECT 1 FROM registrations other JOIN shifts os ON os.id=other.shift_id
            JOIN shifts own ON own.id=reg.shift_id WHERE other.user_id=reg.user_id AND other.id<>reg.id
            AND other.status='CONFIRMED' AND os.status<>'CANCELLED' AND own.status<>'CANCELLED'
            AND os.start_time<own.end_time AND own.start_time<os.end_time) THEN
            RAISE EXCEPTION 'Volunteer registrations cannot overlap' USING ERRCODE='23514';
        END IF;
    END IF;
    IF reg.status='TRANSFERRED' THEN
        IF EXISTS (SELECT 1 FROM registrations target WHERE target.id=reg.transferred_to_id AND target.shift_id=reg.shift_id) THEN
            RAISE EXCEPTION 'Transfer must target a different shift' USING ERRCODE='23514';
        END IF;
        IF EXISTS (WITH RECURSIVE chain AS (
            SELECT id,transferred_to_id,ARRAY[id] AS path,false AS cycle FROM registrations WHERE id=reg.id
            UNION ALL SELECT r.id,r.transferred_to_id,c.path||r.id,r.id=ANY(c.path)
            FROM chain c JOIN registrations r ON r.id=c.transferred_to_id WHERE NOT c.cycle
        ) SELECT 1 FROM chain WHERE cycle) THEN
            RAISE EXCEPTION 'Transfer history cannot contain cycles' USING ERRCODE='23514';
        END IF;
    END IF;
END $$;
CREATE FUNCTION check_registration_trigger() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_TABLE_NAME='registrations' THEN PERFORM check_registration_final(NEW.id);
    ELSIF TG_OP='DELETE' THEN PERFORM check_registration_final(OLD.registration_id);
    ELSE PERFORM check_registration_final(NEW.registration_id);
    END IF;
    RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER registration_final AFTER INSERT OR UPDATE ON registrations
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_registration_trigger();
CREATE CONSTRAINT TRIGGER attendance_final AFTER INSERT OR UPDATE OR DELETE ON attendances
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_registration_trigger();

CREATE FUNCTION guard_attendance_write() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE shift_id_to_check uuid; closed timestamptz; shift_status text;
BEGIN
    IF TG_OP='DELETE' THEN shift_id_to_check:=OLD.shift_id; ELSE shift_id_to_check:=NEW.shift_id; END IF;
    SELECT attendance_closed_at,status INTO closed,shift_status FROM shifts WHERE id=shift_id_to_check FOR UPDATE;
    IF closed IS NOT NULL THEN RAISE EXCEPTION 'Closed attendance is immutable' USING ERRCODE='23514'; END IF;
    IF TG_OP='DELETE' THEN RETURN OLD; END IF;
    IF TG_OP='UPDATE' AND (NEW.id<>OLD.id OR NEW.registration_id<>OLD.registration_id OR NEW.shift_id<>OLD.shift_id OR NEW.user_id<>OLD.user_id) THEN
        RAISE EXCEPTION 'Attendance identity is immutable' USING ERRCODE='23514';
    END IF;
    IF shift_status='CANCELLED' OR NOT EXISTS (SELECT 1 FROM registrations WHERE id=NEW.registration_id AND status='CONFIRMED') THEN
        RAISE EXCEPTION 'Attendance requires an active registration and a non-cancelled shift' USING ERRCODE='23514';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER guard_attendance BEFORE INSERT OR UPDATE OR DELETE ON attendances
    FOR EACH ROW EXECUTE FUNCTION guard_attendance_write();
CREATE FUNCTION check_shift_final() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE current_shift shifts%ROWTYPE;
BEGIN
    SELECT * INTO current_shift FROM shifts WHERE id=NEW.id;
    IF NOT FOUND THEN RETURN NULL; END IF;
    IF current_shift.status='CANCELLED' AND EXISTS (SELECT 1 FROM registrations WHERE shift_id=NEW.id AND status='CONFIRMED') THEN
        RAISE EXCEPTION 'Cancelled shift cannot retain confirmed registrations' USING ERRCODE='23514';
    END IF;
    IF current_shift.attendance_closed_at IS NOT NULL AND EXISTS (
        SELECT 1 FROM registrations r LEFT JOIN attendances a ON a.registration_id=r.id
        WHERE r.shift_id=NEW.id AND r.status='CONFIRMED' AND (a.status IS NULL OR a.status='UNMARKED')) THEN
        RAISE EXCEPTION 'Mark every confirmed participant before closing attendance' USING ERRCODE='23514';
    END IF;
    RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER shift_final AFTER INSERT OR UPDATE ON shifts
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_shift_final();

CREATE FUNCTION immutable_record() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION '% records are append-only',TG_TABLE_NAME USING ERRCODE='23514'; END $$;
CREATE TRIGGER immutable_audit BEFORE UPDATE OR DELETE ON audit_logs FOR EACH ROW EXECUTE FUNCTION immutable_record();
CREATE TRIGGER immutable_request BEFORE UPDATE ON request_records FOR EACH ROW EXECUTE FUNCTION immutable_record();
CREATE FUNCTION guard_snapshot_history() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP='DELETE' THEN
        IF OLD.status<>'DRAFT' THEN RAISE EXCEPTION 'Published report history must be retained' USING ERRCODE='23514'; END IF;
        RETURN OLD;
    END IF;
    IF NEW.status='PUBLISHED' AND (TG_OP='INSERT' OR OLD.status='DRAFT') THEN
        IF NOT EXISTS (SELECT 1 FROM campaigns WHERE id=NEW.campaign_id AND status IN ('PUBLISHED','CLOSED'))
            OR NOT EXISTS (SELECT 1 FROM shifts WHERE campaign_id=NEW.campaign_id AND attendance_closed_at IS NOT NULL) THEN
            RAISE EXCEPTION 'Public reports require a public campaign with closed attendance' USING ERRCODE='23514';
        END IF;
    END IF;
    IF TG_OP='INSERT' THEN RETURN NEW; END IF;
    IF NEW.id<>OLD.id OR NEW.campaign_id<>OLD.campaign_id THEN RAISE EXCEPTION 'Snapshot identity is immutable' USING ERRCODE='23514'; END IF;
    IF OLD.status<>'DRAFT' AND (NEW.payload IS DISTINCT FROM OLD.payload OR NEW.schema_version<>OLD.schema_version
        OR NEW.data_as_of<>OLD.data_as_of OR NEW.published_at IS DISTINCT FROM OLD.published_at) THEN
        RAISE EXCEPTION 'Publish a new snapshot instead of overwriting published data' USING ERRCODE='23514';
    END IF;
    IF OLD.status='WITHDRAWN' AND NEW.status<>'WITHDRAWN' THEN RAISE EXCEPTION 'Withdrawn snapshots cannot be republished' USING ERRCODE='23514'; END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER guard_snapshot BEFORE INSERT OR UPDATE OR DELETE ON report_snapshots FOR EACH ROW EXECUTE FUNCTION guard_snapshot_history();

-- Validate cross-table rules for pre-existing rows, not only future writes.
DO $$
DECLARE row_id uuid;
BEGIN
    IF EXISTS (SELECT 1 FROM coordinator_assignments a JOIN profiles p ON p.id=a.coordinator_id
        WHERE p.role<>'COORDINATOR' OR p.status<>'ACTIVE') THEN
        RAISE EXCEPTION 'Legacy assignments contain inactive/non-coordinator accounts' USING ERRCODE='23514';
    END IF;
    IF EXISTS (SELECT 1 FROM shifts s JOIN campaigns c ON c.id=s.campaign_id WHERE
        (s.start_time AT TIME ZONE 'Asia/Ho_Chi_Minh')::date<c.start_date OR
        (s.end_time AT TIME ZONE 'Asia/Ho_Chi_Minh')::date>c.end_date OR
        (SELECT count(*) FROM registrations r WHERE r.shift_id=s.id AND r.status='CONFIRMED')>s.capacity OR
        (s.status='CANCELLED' AND EXISTS (SELECT 1 FROM registrations r WHERE r.shift_id=s.id AND r.status='CONFIRMED')) OR
        (s.attendance_closed_at IS NOT NULL AND EXISTS (SELECT 1 FROM registrations r LEFT JOIN attendances a ON a.registration_id=r.id
            WHERE r.shift_id=s.id AND r.status='CONFIRMED' AND (a.status IS NULL OR a.status='UNMARKED')))) THEN
        RAISE EXCEPTION 'Legacy shift dates, capacity or attendance state is inconsistent' USING ERRCODE='23514';
    END IF;
    FOR row_id IN SELECT id FROM registrations LOOP PERFORM check_registration_final(row_id); END LOOP;
END $$;
