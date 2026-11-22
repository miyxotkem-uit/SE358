CREATE OR REPLACE FUNCTION public.guard_registration_write() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE person record; target record; used bigint; checked_at timestamptz;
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
        -- Evaluate both bounds at one instant after the shift lock is acquired.
        checked_at := clock_timestamp();
        IF target.status<>'SCHEDULED' OR target.attendance_closed_at IS NOT NULL
            OR checked_at < target.registration_open_at OR checked_at >= target.registration_close_at THEN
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
