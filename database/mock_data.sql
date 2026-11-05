-- ==============================================================================
-- DỮ LIỆU MẪU (MOCK DATA) CHO SE358 - CỔNG THÔNG TIN CHIẾN DỊCH TÌNH NGUYỆN MÙA HÈ
-- Phù hợp với đặc tả luồng F01 - F07
-- ==============================================================================

-- 1. Profiles người dùng mẫu
INSERT INTO profiles (id, email, full_name, phone, role, status) VALUES
('a0000000-0000-0000-0000-000000000001', 'admin.diephoi@example.com', 'Nguyễn Văn Quản Trị (Điều phối chính)', '0901234567', 'PRIMARY_COORDINATOR', 'ACTIVE'),
('a0000000-0000-0000-0000-000000000002', 'diephoi.bentre@example.com', 'Trần Thị Điều Phối (Bến Tre)', '0912345678', 'COORDINATOR', 'ACTIVE'),
('a0000000-0000-0000-0000-000000000003', 'tnv.nguyena@example.com', 'Lê Hoàng Nam (TNV A)', '0987654321', 'VOLUNTEER', 'ACTIVE'),
('a0000000-0000-0000-0000-000000000004', 'tnv.tranb@example.com', 'Phạm Minh Trang (TNV B)', '0978123456', 'VOLUNTEER', 'ACTIVE'),
('a0000000-0000-0000-0000-000000000005', 'tnv.lethic@example.com', 'Đỗ Thành Đạt (TNV C)', '0965432109', 'VOLUNTEER', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

-- 2. Chiến dịch mẫu
INSERT INTO campaigns (id, code, title, description, location, start_date, end_date, status, created_by) VALUES
('c0000000-0000-0000-0000-000000000001', 'MHX-2026', 'Mùa Hè Xanh 2026 - Tỉnh Bến Tre', 'Chiến dịch tình nguyện Mùa Hè Xanh tại các xã nông thôn huyện Ba Tri và Giồng Trôm.', 'Tỉnh Bến Tre', '2026-07-01', '2026-07-31', 'PUBLISHED', 'a0000000-0000-0000-0000-000000000001'),
('c0000000-0000-0000-0000-000000000002', 'TSMT-2026', 'Tiếp Sức Mùa Thi 2026 - TP.HCM', 'Hỗ trợ thí sinh và phụ huynh trong kỳ thi Tốt nghiệp THPT 2026 tại các điểm thi TP.HCM.', 'TP. Hồ Chí Minh', '2026-06-25', '2026-06-29', 'PUBLISHED', 'a0000000-0000-0000-0000-000000000001'),
('c0000000-0000-0000-0000-000000000003', 'HDX-2026', 'Hành Quân Xanh 2026 (Kế hoạch sơ bộ)', 'Dự thảo kế hoạch hoạt động tình nguyện khối lực lượng vũ trang trẻ.', 'TP. Thủ Đức', '2026-08-01', '2026-08-15', 'DRAFT', 'a0000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

-- Giao quyền điều phối cho chiến dịch MHX
INSERT INTO coordinator_assignments (campaign_id, coordinator_id, assigned_by) VALUES
('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

-- 3. Hoạt động & Ca tình nguyện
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
    'f0000000-0000-0000-0000-000000000001', 
    'c0000000-0000-0000-0000-000000000001', 
    'ac000000-0000-0000-0000-000000000001', 
    'Ca Sáng: Hướng dẫn VNeID xã Hòa Lộc', 
    'UBND Xã Hòa Lộc, Huyện Ba Tri', 
    '2026-07-05 07:30:00+07', 
    '2026-07-05 11:30:00+07', 
    '2026-06-01 08:00:00+07', 
    '2026-07-04 18:00:00+07', 
    '2026-07-04 12:00:00+07', 
    10, 
    'SCHEDULED'
),
(
    'f0000000-0000-0000-0000-000000000002', 
    'c0000000-0000-0000-0000-000000000001', 
    'ac000000-0000-0000-0000-000000000001', 
    'Ca Chiều: Tập huấn an toàn mạng cho học sinh', 
    'Trường THCS Hòa Lộc, Ba Tri', 
    '2026-07-05 13:30:00+07', 
    '2026-07-05 17:00:00+07', 
    '2026-06-01 08:00:00+07', 
    '2026-07-04 18:00:00+07', 
    '2026-07-04 12:00:00+07', 
    15, 
    'SCHEDULED'
),
(
    'f0000000-0000-0000-0000-000000000003', 
    'c0000000-0000-0000-0000-000000000001', 
    'ac000000-0000-0000-0000-000000000002', 
    'Ca Cả Ngày: Thi công lắp trụ đèn đường', 
    'Ấp Hòa Phú, Xã Hòa Lộc', 
    '2026-07-06 07:00:00+07', 
    '2026-07-06 17:00:00+07', 
    '2026-06-01 08:00:00+07', 
    '2026-07-05 18:00:00+07', 
    '2026-07-05 12:00:00+07', 
    5, 
    'SCHEDULED'
)
ON CONFLICT (id) DO NOTHING;

-- 4. Đăng ký & Điểm danh mẫu
INSERT INTO registrations (id, shift_id, campaign_id, user_id, status) VALUES
('e0000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 'CONFIRMED'),
('e0000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000004', 'CONFIRMED')
ON CONFLICT (id) DO NOTHING;

INSERT INTO attendances (registration_id, shift_id, user_id, status) VALUES
('e0000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 'UNMARKED'),
('e0000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000004', 'UNMARKED')
ON CONFLICT (registration_id) DO NOTHING;
