-- V1__init_schema.sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50) NOT NULL DEFAULT 'VOLUNTEER' 
        CHECK (role IN ('VOLUNTEER', 'COORDINATOR', 'PRIMARY_COORDINATOR')),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' 
        CHECK (status IN ('ACTIVE', 'INACTIVE')),
    created_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    location VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT' 
        CHECK (status IN ('DRAFT', 'PUBLISHED', 'CLOSED')),
    created_by UUID NOT NULL REFERENCES profiles(id),
    version INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL,
    CONSTRAINT chk_campaign_dates CHECK (start_date <= end_date)
);

CREATE TABLE IF NOT EXISTS coordinator_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    coordinator_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    assigned_by UUID NOT NULL REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL,
    CONSTRAINT uq_coordinator_campaign UNIQUE (campaign_id, coordinator_id)
);

CREATE TABLE IF NOT EXISTS activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    activity_id UUID REFERENCES activities(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    location VARCHAR(255) NOT NULL,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    registration_open_at TIMESTAMPTZ NOT NULL,
    registration_close_at TIMESTAMPTZ NOT NULL,
    transfer_cancel_deadline TIMESTAMPTZ NOT NULL,
    capacity INT NOT NULL CHECK (capacity > 0),
    status VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED' 
        CHECK (status IN ('SCHEDULED', 'COMPLETED', 'CANCELLED')),
    cancellation_reason TEXT,
    attendance_closed_at TIMESTAMPTZ,
    version INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL,
    CONSTRAINT chk_shift_time CHECK (
        start_time < end_time AND 
        registration_open_at < registration_close_at AND 
        registration_close_at <= start_time AND 
        registration_open_at <= transfer_cancel_deadline AND 
        transfer_cancel_deadline <= start_time
    )
);

CREATE TABLE IF NOT EXISTS registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shift_id UUID NOT NULL REFERENCES shifts(id) ON DELETE RESTRICT,
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
    status VARCHAR(30) NOT NULL DEFAULT 'CONFIRMED' 
        CHECK (status IN ('CONFIRMED', 'CANCELLED', 'TRANSFERRED')),
    transferred_to_id UUID REFERENCES registrations(id),
    cancellation_reason TEXT,
    version INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_uq_user_active_shift 
ON registrations (user_id, shift_id) 
WHERE status = 'CONFIRMED';

CREATE TABLE IF NOT EXISTS attendances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID NOT NULL UNIQUE REFERENCES registrations(id) ON DELETE CASCADE,
    shift_id UUID NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'UNMARKED' 
        CHECK (status IN ('UNMARKED', 'PRESENT', 'ABSENT')),
    reason TEXT,
    version INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS report_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    schema_version INT NOT NULL DEFAULT 1,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT' 
        CHECK (status IN ('DRAFT', 'PUBLISHED', 'WITHDRAWN')),
    data_as_of TIMESTAMPTZ NOT NULL DEFAULT timezone('Asia/Ho_Chi_Minh', now()),
    published_at TIMESTAMPTZ,
    withdrawal_reason TEXT,
    payload JSONB NOT NULL,
    version INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS request_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    request_key VARCHAR(128) NOT NULL,
    action_type VARCHAR(64) NOT NULL,
    target_id UUID,
    payload_hash VARCHAR(64) NOT NULL,
    response_status INT NOT NULL,
    response_body JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL,
    CONSTRAINT uq_actor_request_key UNIQUE (actor_id, request_key)
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES profiles(id),
    action VARCHAR(64) NOT NULL,
    target_type VARCHAR(64) NOT NULL,
    target_id UUID,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT timezone('Asia/Ho_Chi_Minh', now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_shifts_campaign ON shifts(campaign_id, status);
CREATE INDEX IF NOT EXISTS idx_shifts_time ON shifts(start_time, end_time);
CREATE INDEX IF NOT EXISTS idx_registrations_user_status ON registrations(user_id, status);
CREATE INDEX IF NOT EXISTS idx_registrations_shift_status ON registrations(shift_id, status);
CREATE INDEX IF NOT EXISTS idx_attendances_shift ON attendances(shift_id, status);
CREATE INDEX IF NOT EXISTS idx_snapshots_campaign_status ON report_snapshots(campaign_id, status);
