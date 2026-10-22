-- GENERATED from V2 by database/sync-db-schema.py; use only with standalone schema.sql.
-- Registration + attendance must be seeded in one transaction.
BEGIN;

-- V2__seed_mock_data.sql
INSERT INTO profiles (id, email, full_name, phone, role, status) VALUES
('a0000000-0000-0000-0000-000000000001', 'admin@example.com', 'Nguyễn Văn Quản Trị (Điều phối chính)', '0901234567', 'PRIMARY_COORDINATOR', 'ACTIVE'),
('a0000000-0000-0000-0000-000000000002', 'coordinator@example.com', 'Trần Thị Điều Phối (Bến Tre)', '0912345678', 'COORDINATOR', 'ACTIVE'),
('a0000000-0000-0000-0000-000000000003', 'volunteer@example.com', 'Lê Hoàng Nam (TNV A)', '0987654321', 'VOLUNTEER', 'ACTIVE'),
('a0000000-0000-0000-0000-000000000004', 'volunteer2@example.com', 'Phạm Minh Trang (TNV B)', '0978123456', 'VOLUNTEER', 'ACTIVE'),
('a0000000-0000-0000-0000-000000000005', 'volunteer3@example.com', 'Đỗ Thành Đạt (TNV C)', '0965432109', 'VOLUNTEER', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

INSERT INTO campaigns (id, code, title, description, location, start_date, end_date, status, created_by) VALUES
('c0000000-0000-0000-0000-000000000001', 'MHX-2026', 'Mùa Hè Xanh 2026 - Tỉnh Bến Tre', 'Chiến dịch tình nguyện Mùa Hè Xanh tại các xã nông thôn huyện Ba Tri và Giồng Trôm.', 'Tỉnh Bến Tre', '2026-07-01', '2027-12-31', 'PUBLISHED', 'a0000000-0000-0000-0000-000000000001'),
('c0000000-0000-0000-0000-000000000002', 'TSMT-2026', 'Tiếp Sức Mùa Thi 2026 - TP.HCM', 'Hỗ trợ thí sinh và phụ huynh trong kỳ thi Tốt nghiệp THPT 2026 tại các điểm thi TP.HCM.', 'TP. Hồ Chí Minh', '2026-06-25', '2027-12-31', 'PUBLISHED', 'a0000000-0000-0000-0000-000000000001'),
('c0000000-0000-0000-0000-000000000003', 'HDX-2026', 'Hành Quân Xanh 2026 (Kế hoạch sơ bộ)', 'Dự thảo kế hoạch hoạt động tình nguyện khối lực lượng vũ trang trẻ.', 'TP. Thủ Đức', '2026-08-01', '2027-12-31', 'DRAFT', 'a0000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

INSERT INTO coordinator_assignments (campaign_id, coordinator_id, assigned_by) VALUES
('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001')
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
('d0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 'CONFIRMED'),
('d0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000004', 'CONFIRMED')
ON CONFLICT (id) DO NOTHING;

INSERT INTO attendances (registration_id, shift_id, user_id, status) VALUES
('d0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 'UNMARKED'),
('d0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000004', 'UNMARKED')
ON CONFLICT (registration_id) DO NOTHING;

COMMIT;
