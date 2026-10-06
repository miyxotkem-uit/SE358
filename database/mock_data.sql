-- ==============================================================================
-- SE358 - DỮ LIỆU MẪU CHIẾN DỊCH TÌNH NGUYỆN MÙA HÈ (MOCK DATA)
-- Chạy file này sau khi đã chạy schema.sql
-- ==============================================================================

DO $$
DECLARE
    v_campaign_id UUID;
    v_team_digital UUID;
    v_team_rural UUID;
    v_team_tutor UUID;
    v_team_media UUID;
BEGIN
    -- 1. TẠO CHIẾN DỊCH CHÍNH
    INSERT INTO campaigns (
        code, name, slogan, description, start_date, end_date, registration_deadline,
        volunteer_target, fund_target, current_fund_raised, status
    ) VALUES (
        'MHX-UIT-2026',
        'Chiến Dịch Tình Nguyện Mùa Hè Xanh 2026 - UIT',
        'Tuổi trẻ UIT - Tiên phong chuyển đổi số, rạng ngời bản sắc tình nguyện',
        'Chiến dịch tình nguyện cao điểm thường niên kết hợp chuyên môn Công nghệ thông tin phục vụ cộng đồng tại TP.HCM và các tỉnh Đồng bằng Sông Cửu Long.',
        '2026-07-05',
        '2026-08-10',
        '2026-06-20 23:59:59+07',
        350,
        150000000,
        110000000,
        'ACTIVE'
    ) RETURNING id INTO v_campaign_id;

    -- 2. TẠO CÁC MẶT TRẬN / ĐỘI HÌNH
    INSERT INTO teams (campaign_id, name, location, description, quota, leader_contact, display_order)
    VALUES 
        (v_campaign_id, 'Đội hình Chuyển đổi số & Cải cách hành chính', 'Huyện Nhà Bè, TP.HCM', 'Tập huấn kỹ năng số, chuẩn hóa dữ liệu định danh VNeID và dạy tin học cho người dân.', 60, 'Trần Hoàng Long (0901234567)', 1)
        RETURNING id INTO v_team_digital;

    INSERT INTO teams (campaign_id, name, location, description, quota, leader_contact, display_order)
    VALUES 
        (v_campaign_id, 'Đội hình Xây dựng Nông thôn mới', 'Huyện Giồng Trôm, Tỉnh Bến Tre', 'Thắp sáng đường quê bằng đèn năng lượng mặt trời, sửa chữa cầu dân sinh và trường tiểu học.', 120, 'Lê Thị Mai (0912345678)', 2)
        RETURNING id INTO v_team_rural;

    INSERT INTO teams (campaign_id, name, location, description, quota, leader_contact, display_order)
    VALUES 
        (v_campaign_id, 'Đội hình Tiếp sức Mùa thi & Gia sư Áo xanh', 'TP. Thủ Đức, TP.HCM', 'Hỗ trợ thí sinh thi tốt nghiệp THPT, tổ chức lớp ôn tập văn hóa hè cho thiếu nhi khó khăn.', 100, 'Nguyễn Minh Quân (0923456789)', 3)
        RETURNING id INTO v_team_tutor;

    INSERT INTO teams (campaign_id, name, location, description, quota, leader_contact, display_order)
    VALUES 
        (v_campaign_id, 'Đội hình Chuyên Truyền thông & Hậu cần', 'Trụ sở UIT & Mặt trận số', 'Sản xuất nội dung media, phát sóng nhật ký chiến dịch và vận hành cổng thông tin.', 30, 'Phạm Quỳnh Như (0934567890)', 4)
        RETURNING id INTO v_team_media;

    -- 3. TẠO HỒ SƠ TÌNH NGUYỆN VIÊN MẪU
    INSERT INTO volunteers (
        campaign_id, team_id, full_name, student_id, citizen_id, university, faculty, 
        email, phone, gender, date_of_birth, skills, blood_type, status, is_synced_to_sheets
    ) VALUES 
        (
            v_campaign_id, v_team_digital, 'Nguyễn Văn An', '22520001', '079204001234', 
            'ĐH Công nghệ Thông tin - ĐHQG-HCM', 'Kỹ thuật Phần mềm', '22520001@gm.uit.edu.vn', '0987654321', 
            'NAM', '2004-03-15', 'Lập trình web, sửa máy tính, giảng dạy tin học văn phòng', 'O', 'APPROVED', true
        ),
        (
            v_campaign_id, v_team_rural, 'Trần Thị Bích', '22520112', '079304002345', 
            'ĐH Công nghệ Thông tin - ĐHQG-HCM', 'Mạng máy tính & Truyền thông', '22520112@gm.uit.edu.vn', '0978123456', 
            'NU', '2004-08-22', 'Sơ cấp cứu, hoạt náo viên, làm việc tập thể tốt', 'A', 'APPROVED', true
        ),
        (
            v_campaign_id, v_team_tutor, 'Lê Hoàng Cường', '23520345', '079205003456', 
            'ĐH Khoa học Tự nhiên - ĐHQG-HCM', 'Toán - Tin học', 'lhcuong@student.hcmus.edu.vn', '0918765432', 
            'NAM', '2005-01-10', 'Dạy Toán, Lý THPT, đàn guitar sinh hoạt tập thể', 'B', 'INTERVIEW', false
        ),
        (
            v_campaign_id, v_team_media, 'Phạm Thu Dung', '21520789', '079303004567', 
            'ĐH Công nghệ Thông tin - ĐHQG-HCM', 'Hệ thống Thông tin', '21520789@gm.uit.edu.vn', '0938999888', 
            'NU', '2003-11-05', 'Quay dựng video TikTok, chụp ảnh sự kiện, thiết kế Canva/Photoshop', 'AB', 'APPROVED', true
        ),
        (
            v_campaign_id, v_team_digital, 'Vũ Đức Giang', '23520456', '079205005678', 
            'ĐH Bách Khoa - ĐHQG-HCM', 'Khoa học Máy tính', 'vdgiang@hcmut.edu.vn', '0945678123', 
            'NAM', '2005-06-30', 'Hỗ trợ kỹ thuật, lắp ráp mạng LAN', 'O', 'PENDING', false
        ),
        (
            v_campaign_id, v_team_rural, 'Đặng Hải Yến', '22520999', '079304006789', 
            'ĐH Kinh tế - Luật - ĐHQG-HCM', 'Luật Dân sự', 'yendh@uel.edu.vn', '0966333222', 
            'NU', '2004-09-18', 'Tuyên truyền pháp luật cộng đồng, dẫn chương trình', 'O', 'REJECTED', false
        );

    -- 4. TẠO DANH SÁCH NHÀ TÀI TRỢ & ĐỐI TÁC
    INSERT INTO sponsors (campaign_id, name, tier, contribution_type, amount, items_description, logo_url, website_url, display_order)
    VALUES 
        (v_campaign_id, 'Tập đoàn Công nghiệp - Viễn thông Quân đội (Viettel)', 'DIAMOND', 'MONEY', 50000000, 'Tài trợ 50 triệu đồng tiền mặt + 50 SIM 4G data không giới hạn cho các chiến sĩ mặt trận số', 'https://upload.wikimedia.org/wikipedia/commons/f/fb/Viettel_logo_2021.svg', 'https://viettel.com.vn', 1),
        (v_campaign_id, 'Công ty Cổ phần VNG', 'GOLD', 'MONEY', 30000000, 'Tài trợ 30 triệu đồng quỹ học bổng cho học sinh nghèo vượt khó tại Bến Tre', 'https://upload.wikimedia.org/wikipedia/commons/3/32/VNG_Corporation_logo.svg', 'https://vng.com.vn', 2),
        (v_campaign_id, 'Hội Cựu Sinh viên UIT (Alumni Network)', 'GOLD', 'MONEY', 20000000, 'Tài trợ công trình thanh niên "Thắp sáng đường quê năng lượng mặt trời"', 'https://www.uit.edu.vn/sites/vi/files/banner/logo-uit.png', 'https://alumni.uit.edu.vn', 3),
        (v_campaign_id, 'Thương hiệu Nón bảo hiểm & Đồng phục Xanh', 'SILVER', 'ITEM', 10000000, 'Tài trợ 350 áo thun đồng phục chiến sĩ Mùa Hè Xanh và 100 nón tai bèo', 'https://placehold.co/200x100?text=DongPhucXanh', 'https://dongphucxanh.vn', 4);

    -- 5. TẠO SAO KÊ / MINH BẠCH TÀI CHÍNH (Thu - Chi công khai)
    INSERT INTO financial_records (campaign_id, transaction_type, amount, category, description, transaction_date, invoice_url)
    VALUES 
        (v_campaign_id, 'INCOME', 50000000, 'Tài trợ Doanh nghiệp', 'Giải ngân đợt 1 tài trợ Kim Cương từ Tập đoàn Viettel', '2026-06-01', 'https://placehold.co/600x800?text=BienLai_Viettel_50M.png'),
        (v_campaign_id, 'INCOME', 30000000, 'Tài trợ Doanh nghiệp', 'Giải ngân tài trợ Vàng từ Công ty Cổ phần VNG', '2026-06-05', 'https://placehold.co/600x800?text=BienLai_VNG_30M.png'),
        (v_campaign_id, 'INCOME', 30000000, 'Quyên góp Cộng đồng', 'Ủng hộ từ Cựu sinh viên và các nhà hảo tâm qua số tài khoản chiến dịch', '2026-06-10', 'https://placehold.co/600x800?text=SaoKe_NganHang_Dot1.png'),
        (v_campaign_id, 'EXPENSE', 15000000, 'Bảo hiểm Chiến sĩ', 'Mua bảo hiểm tai nạn 24/7 cho 350 chiến sĩ tình nguyện tham gia toàn chiến dịch', '2026-06-12', 'https://placehold.co/600x800?text=HopDong_BaoHiem_TNV.png'),
        (v_campaign_id, 'EXPENSE', 22000000, 'Vật tư Công trình', 'Mua 40 bộ đèn đường năng lượng mặt trời 300W lắp đặt tại Giồng Trôm, Bến Tre', '2026-06-15', 'https://placehold.co/600x800?text=HoaDon_DenNangLuongMatTroi.png'),
        (v_campaign_id, 'EXPENSE', 8500000, 'Hậu cần & Y tế', 'Trang bị 10 túi sơ cứu y tế mặt trận và thuốc men phòng dịch sốt xuất huyết', '2026-06-18', 'https://placehold.co/600x800?text=HoaDon_TuiYTe.png');

    -- 6. TẠO TIN TỨC & THÔNG BÁO CHIẾN DỊCH
    INSERT INTO news_posts (campaign_id, title, slug, excerpt, content, thumbnail_url, author_name)
    VALUES 
        (
            v_campaign_id,
            'Chính thức phát động Chiến dịch Tình nguyện Mùa Hè Xanh 2026',
            'chinh-thuc-phat-dong-chien-dich-mua-he-xanh-2026',
            'Sáng nay, Ban Thường vụ Đoàn trường ĐH Công nghệ Thông tin đã chính thức công bố kế hoạch chiến dịch hè 2026 với 4 mặt trận trọng điểm.',
            'Năm 2026 đánh dấu cột mốc chuyển mình mạnh mẽ trong các hoạt động tình nguyện gắn liền với chuyên môn công nghệ thông tin. Các chiến sĩ UIT sẽ đem tri thức số đến với các vùng nông thôn khó khăn...',
            'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=800&q=80',
            'Ban Chỉ Huy Chiến Dịch'
        ),
        (
            v_campaign_id,
            'Thông báo lịch phỏng vấn Tình nguyện viên đợt 1',
            'thong-bao-lich-phong-van-tinh-nguyen-vien-dot-1',
            'Ban Chỉ huy công bố thời gian và địa điểm phỏng vấn trực tiếp các bạn sinh viên đã đăng ký tham gia chiến dịch đợt 1.',
            'Buổi phỏng vấn nhằm lắng nghe nguyện vọng, đánh giá kỹ năng chuyên môn và tinh thần trách nhiệm của ứng viên trước khi chính thức phân bổ về các đội hình địa phương...',
            'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80',
            'Đội Hậu Cần - Phỏng Vấn'
        ),
        (
            v_campaign_id,
            'Viettel đồng hành cùng Mùa Hè Xanh UIT với gói tài trợ 50 triệu đồng',
            'viettel-dong-hanh-cung-mua-he-xanh-uit-2026',
            'Đại diện Viettel và Ban Chỉ huy chiến dịch đã ký kết thỏa thuận tài trợ kim cương cho các công trình số hóa nông thôn.',
            'Sự đồng hành của các doanh nghiệp viễn thông công nghệ lớn là nguồn lực quý báu giúp chiến dịch hoàn thành các chỉ tiêu nâng cấp đường truyền và trang bị phòng máy cho học sinh nghèo...',
            'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80',
            'Ban Vận Động Tài Trợ'
        );

    RAISE NOTICE 'Đã khởi tạo thành công Mock Data cho chiến dịch MHX-UIT-2026!';
END $$;
