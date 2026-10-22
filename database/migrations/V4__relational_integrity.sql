-- Strengthen V1-V3 without rewriting existing business records or migration history.
-- Invalid legacy data causes this whole migration to roll back; no destructive repair.

ALTER TABLE activities ADD CONSTRAINT uq_activity_campaign UNIQUE (id, campaign_id);
ALTER TABLE shifts ADD CONSTRAINT uq_shift_campaign UNIQUE (id, campaign_id);
ALTER TABLE registrations ADD CONSTRAINT uq_registration_identity UNIQUE (id, shift_id, user_id);
ALTER TABLE registrations ADD CONSTRAINT uq_registration_owner_campaign UNIQUE (id, campaign_id, user_id);

ALTER TABLE activities DROP CONSTRAINT activities_campaign_id_fkey;
ALTER TABLE activities ADD CONSTRAINT fk_activity_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE RESTRICT;
ALTER TABLE shifts DROP CONSTRAINT shifts_campaign_id_fkey;
ALTER TABLE shifts ADD CONSTRAINT fk_shift_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE RESTRICT;
ALTER TABLE shifts DROP CONSTRAINT shifts_activity_id_fkey;
ALTER TABLE shifts ADD CONSTRAINT fk_shift_activity_campaign FOREIGN KEY (activity_id, campaign_id)
    REFERENCES activities(id, campaign_id) ON DELETE RESTRICT;

ALTER TABLE registrations DROP CONSTRAINT registrations_shift_id_fkey;
ALTER TABLE registrations ADD CONSTRAINT fk_registration_shift_campaign FOREIGN KEY (shift_id, campaign_id)
    REFERENCES shifts(id, campaign_id) ON DELETE RESTRICT;
ALTER TABLE registrations DROP CONSTRAINT registrations_transferred_to_id_fkey;
ALTER TABLE registrations ADD CONSTRAINT fk_transfer_same_owner_campaign FOREIGN KEY (transferred_to_id, campaign_id, user_id)
    REFERENCES registrations(id, campaign_id, user_id) ON DELETE RESTRICT;
ALTER TABLE registrations ADD CONSTRAINT chk_registration_transfer CHECK (
    (status = 'TRANSFERRED') = (transferred_to_id IS NOT NULL)
    AND (transferred_to_id IS NULL OR transferred_to_id <> id)
);
CREATE UNIQUE INDEX uq_transfer_target ON registrations(transferred_to_id) WHERE transferred_to_id IS NOT NULL;

ALTER TABLE attendances DROP CONSTRAINT attendances_registration_id_fkey;
ALTER TABLE attendances ADD CONSTRAINT fk_attendance_registration_identity FOREIGN KEY (registration_id, shift_id, user_id)
    REFERENCES registrations(id, shift_id, user_id) ON DELETE RESTRICT;
ALTER TABLE attendances DROP CONSTRAINT attendances_shift_id_fkey;
ALTER TABLE attendances ADD CONSTRAINT fk_attendance_shift FOREIGN KEY (shift_id) REFERENCES shifts(id) ON DELETE RESTRICT;
ALTER TABLE attendances DROP CONSTRAINT attendances_user_id_fkey;
ALTER TABLE attendances ADD CONSTRAINT fk_attendance_user FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE RESTRICT;

ALTER TABLE coordinator_assignments DROP CONSTRAINT coordinator_assignments_campaign_id_fkey;
ALTER TABLE coordinator_assignments ADD CONSTRAINT fk_assignment_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE RESTRICT;
ALTER TABLE coordinator_assignments DROP CONSTRAINT coordinator_assignments_coordinator_id_fkey;
ALTER TABLE coordinator_assignments ADD CONSTRAINT fk_assignment_coordinator FOREIGN KEY (coordinator_id) REFERENCES profiles(id) ON DELETE RESTRICT;
ALTER TABLE report_snapshots DROP CONSTRAINT report_snapshots_campaign_id_fkey;
ALTER TABLE report_snapshots ADD CONSTRAINT fk_snapshot_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE RESTRICT;

ALTER TABLE profiles ADD CONSTRAINT chk_profile_name CHECK (length(btrim(full_name)) > 0);
ALTER TABLE profiles ADD CONSTRAINT chk_profile_email CHECK (length(btrim(email)) > 0 AND email = lower(btrim(email)));
ALTER TABLE campaigns ADD CONSTRAINT chk_campaign_text CHECK (length(btrim(code)) > 0 AND length(btrim(title)) > 0 AND length(btrim(location)) > 0);
ALTER TABLE activities ADD CONSTRAINT chk_activity_name CHECK (length(btrim(name)) > 0);
ALTER TABLE shifts ADD CONSTRAINT chk_shift_text CHECK (length(btrim(name)) > 0 AND length(btrim(location)) > 0);
ALTER TABLE shifts ADD CONSTRAINT chk_shift_closed_state CHECK (attendance_closed_at IS NULL OR status = 'COMPLETED');
ALTER TABLE campaigns ADD CONSTRAINT chk_campaign_version CHECK (version >= 0);
ALTER TABLE shifts ADD CONSTRAINT chk_shift_version CHECK (version >= 0);
ALTER TABLE registrations ADD CONSTRAINT chk_registration_version CHECK (version >= 0);
ALTER TABLE attendances ADD CONSTRAINT chk_attendance_version CHECK (version >= 0);
ALTER TABLE report_snapshots ADD CONSTRAINT chk_snapshot_version CHECK (version >= 0 AND schema_version > 0);
ALTER TABLE report_snapshots ADD CONSTRAINT chk_snapshot_payload CHECK (jsonb_typeof(payload) = 'object');
ALTER TABLE report_snapshots ADD CONSTRAINT chk_snapshot_publication CHECK (
    (status <> 'PUBLISHED' OR (published_at IS NOT NULL AND withdrawal_reason IS NULL AND published_at >= data_as_of))
    AND (status <> 'WITHDRAWN' OR (published_at IS NOT NULL AND length(btrim(withdrawal_reason)) > 0 AND withdrawal_reason IS NOT NULL))
    AND (status <> 'DRAFT' OR published_at IS NULL)
);
CREATE UNIQUE INDEX uq_one_published_snapshot ON report_snapshots(campaign_id) WHERE status = 'PUBLISHED';
ALTER TABLE account_credentials ADD CONSTRAINT chk_credential_counters CHECK (auth_version >= 0 AND failed_attempts >= 0);
ALTER TABLE account_credentials ADD CONSTRAINT chk_password_hash CHECK (password_hash ~ '^\$2[aby]\$[0-9]{2}\$[./A-Za-z0-9]{53}$');
ALTER TABLE request_records ADD CONSTRAINT chk_request_record CHECK (
    length(btrim(request_key)) > 0 AND length(btrim(action_type)) > 0
    AND length(btrim(payload_hash)) > 0 AND response_status BETWEEN 100 AND 599
);
ALTER TABLE audit_logs ADD CONSTRAINT chk_audit_action CHECK (length(btrim(action)) > 0 AND length(btrim(target_type)) > 0);

-- Keep absolute instants in timestamptz; presentation timezone belongs to the client.
DO $$
DECLARE item record;
BEGIN
    FOR item IN SELECT table_name, column_name FROM information_schema.columns
        WHERE table_schema = current_schema() AND column_name IN ('created_at', 'updated_at', 'data_as_of')
          AND table_name IN ('profiles','campaigns','coordinator_assignments','activities','shifts',
                            'registrations','attendances','report_snapshots','request_records','audit_logs','account_credentials')
    LOOP
        EXECUTE format('ALTER TABLE %I ALTER COLUMN %I SET DEFAULT CURRENT_TIMESTAMP', item.table_name, item.column_name);
    END LOOP;
END $$;

CREATE FUNCTION touch_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := CURRENT_TIMESTAMP;
    RETURN NEW;
END $$;
CREATE FUNCTION touch_versioned_row() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.created_at := OLD.created_at;
    NEW.updated_at := CURRENT_TIMESTAMP;
    NEW.version := OLD.version + 1;
    RETURN NEW;
END $$;
CREATE TRIGGER touch_profiles BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER touch_credentials BEFORE UPDATE ON account_credentials FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER touch_campaigns BEFORE UPDATE ON campaigns FOR EACH ROW EXECUTE FUNCTION touch_versioned_row();
CREATE TRIGGER touch_shifts BEFORE UPDATE ON shifts FOR EACH ROW EXECUTE FUNCTION touch_versioned_row();
CREATE TRIGGER touch_registrations BEFORE UPDATE ON registrations FOR EACH ROW EXECUTE FUNCTION touch_versioned_row();
CREATE TRIGGER touch_attendances BEFORE UPDATE ON attendances FOR EACH ROW EXECUTE FUNCTION touch_versioned_row();
CREATE TRIGGER touch_snapshots BEFORE UPDATE ON report_snapshots FOR EACH ROW EXECUTE FUNCTION touch_versioned_row();

-- Indexes for FK checks, assignment lookup and chronological history.
CREATE INDEX idx_assignments_coordinator ON coordinator_assignments(coordinator_id, campaign_id);
CREATE INDEX idx_activities_campaign ON activities(campaign_id);
CREATE INDEX idx_shifts_activity_campaign ON shifts(activity_id, campaign_id);
CREATE INDEX idx_registrations_campaign ON registrations(campaign_id, status);
CREATE INDEX idx_attendances_user ON attendances(user_id);
CREATE INDEX idx_snapshots_latest ON report_snapshots(campaign_id, published_at DESC) WHERE status = 'PUBLISHED';
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_target ON audit_logs(target_type, target_id, created_at DESC);
CREATE INDEX idx_audit_actor ON audit_logs(actor_id, created_at DESC);
CREATE INDEX idx_requests_created ON request_records(created_at);
