-- GENERATED from seed_demo.sql by database/sync-db-schema.py; development Supabase only.
-- Registration + attendance must be seeded in one transaction.
BEGIN;

-- Optional development seed only. Create the four users through Supabase Auth first.
-- Assign the two staff roles through trusted SQL/admin backend before running this file.
DO $$
DECLARE admin_id uuid; coordinator_id uuid; volunteer_id uuid; volunteer2_id uuid;
BEGIN
    SELECT id INTO admin_id FROM public.profiles WHERE email='admin@example.com' AND role='PRIMARY_COORDINATOR' AND status='ACTIVE';
    SELECT id INTO coordinator_id FROM public.profiles WHERE email='coordinator@example.com' AND role='COORDINATOR' AND status='ACTIVE';
    SELECT id INTO volunteer_id FROM public.profiles WHERE email='volunteer@example.com' AND role='VOLUNTEER' AND status='ACTIVE';
    SELECT id INTO volunteer2_id FROM public.profiles WHERE email='volunteer2@example.com' AND role='VOLUNTEER' AND status='ACTIVE';
    IF admin_id IS NULL OR coordinator_id IS NULL OR volunteer_id IS NULL OR volunteer2_id IS NULL THEN
        RAISE EXCEPTION 'Create four demo Auth users and assign staff roles first; see database/README.md' USING ERRCODE='23514';
    END IF;
INSERT INTO campaigns (id, code, title, description, location, start_date, end_date, status, created_by) VALUES
('c0000000-0000-0000-0000-000000000001', 'MHX-2026', 'Mùa Hè Xanh 2026 - Tỉnh Bến Tre', 'Chiến dịch tình nguyện Mùa Hè Xanh tại các xã nông thôn huyện Ba Tri và Giồng Trôm.', 'Tỉnh Bến Tre', CURRENT_DATE, CURRENT_DATE + 30, 'PUBLISHED', admin_id),
('c0000000-0000-0000-0000-000000000002', 'TSMT-2026', 'Tiếp Sức Mùa Thi 2026 - TP.HCM', 'Hỗ trợ thí sinh và phụ huynh trong kỳ thi Tốt nghiệp THPT 2026 tại các điểm thi TP.HCM.', 'TP. Hồ Chí Minh', CURRENT_DATE, CURRENT_DATE + 30, 'PUBLISHED', admin_id),
('c0000000-0000-0000-0000-000000000003', 'HDX-2026', 'Hành Quân Xanh 2026 (Kế hoạch sơ bộ)', 'Dự thảo kế hoạch hoạt động tình nguyện khối lực lượng vũ trang trẻ.', 'TP. Thủ Đức', CURRENT_DATE, CURRENT_DATE + 30, 'DRAFT', admin_id)
ON CONFLICT (id) DO NOTHING;

INSERT INTO coordinator_assignments (campaign_id, coordinator_id, assigned_by) VALUES
('c0000000-0000-0000-0000-000000000001', coordinator_id, admin_id)
ON CONFLICT DO NOTHING;

INSERT INTO activities (id, campaign_id, name, description) VALUES
('ac000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Chuyển đổi số cộng đồng', 'Tập huấn kỹ năng số và hướng dẫn dịch vụ công trực tuyến cho bà con.'),
('ac000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001', 'Thắp sáng đường quê', 'Lắp đặt hệ thống đèn năng lượng mặt trời tuyến đường liên ấp.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO shifts (
    id, campaign_id, activity_id, name, location,
    start_time, end_time, registration_open_at, registration_close_at, transfer_cancel_deadline,
    capacity, status
) VALUES
(
    'b0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000001',
    'ac000000-0000-0000-0000-000000000001',
    'Ca Sáng: Hướng dẫn VNeID xã Hòa Lộc',
    'UBND Xã Hòa Lộc, Huyện Ba Tri',
    (CURRENT_DATE + 7 + TIME '07:30:00') AT TIME ZONE 'Asia/Ho_Chi_Minh',
    (CURRENT_DATE + 7 + TIME '11:30:00') AT TIME ZONE 'Asia/Ho_Chi_Minh',
    CURRENT_TIMESTAMP - INTERVAL '7 days',
    CURRENT_TIMESTAMP + INTERVAL '5 days',
    CURRENT_TIMESTAMP + INTERVAL '5 days',
    10,
    'SCHEDULED'
),
(
    'b0000000-0000-0000-0000-000000000002',
    'c0000000-0000-0000-0000-000000000001',
    'ac000000-0000-0000-0000-000000000001',
    'Ca Chiều: Tập huấn an toàn mạng cho học sinh',
    'Trường THCS Hòa Lộc, Ba Tri',
    (CURRENT_DATE + 7 + TIME '13:30:00') AT TIME ZONE 'Asia/Ho_Chi_Minh',
    (CURRENT_DATE + 7 + TIME '17:00:00') AT TIME ZONE 'Asia/Ho_Chi_Minh',
    CURRENT_TIMESTAMP - INTERVAL '7 days',
    CURRENT_TIMESTAMP + INTERVAL '5 days',
    CURRENT_TIMESTAMP + INTERVAL '5 days',
    15,
    'SCHEDULED'
),
(
    'b0000000-0000-0000-0000-000000000003',
    'c0000000-0000-0000-0000-000000000001',
    'ac000000-0000-0000-0000-000000000002',
    'Ca Cả Ngày: Thi công lắp trụ đèn đường',
    'Ấp Hòa Phú, Xã Hòa Lộc',
    (CURRENT_DATE + 8 + TIME '07:00:00') AT TIME ZONE 'Asia/Ho_Chi_Minh',
    (CURRENT_DATE + 8 + TIME '17:00:00') AT TIME ZONE 'Asia/Ho_Chi_Minh',
    CURRENT_TIMESTAMP - INTERVAL '7 days',
    CURRENT_TIMESTAMP + INTERVAL '5 days',
    CURRENT_TIMESTAMP + INTERVAL '5 days',
    5,
    'SCHEDULED'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO registrations (id, shift_id, campaign_id, user_id, status) VALUES
('d0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', volunteer_id, 'CONFIRMED'),
('d0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', volunteer2_id, 'CONFIRMED')
ON CONFLICT (id) DO NOTHING;

INSERT INTO attendances (registration_id, shift_id, user_id, status) VALUES
('d0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', volunteer_id, 'UNMARKED'),
('d0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', volunteer2_id, 'UNMARKED')
ON CONFLICT (registration_id) DO NOTHING;

END $$;

COMMIT;
