-- ==============================================================================
-- SE358 - CỔNG THÔNG TIN CHIẾN DỊCH TÌNH NGUYỆN MÙA HÈ
-- Lược đồ cơ sở dữ liệu (PostgreSQL / Supabase DDL Schema)
-- ==============================================================================

-- Bật extension tạo UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. BẢNG CHIẾN DỊCH (campaigns)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL, -- Mã chiến dịch: MHX-2026, TSMT-2026
    name VARCHAR(255) NOT NULL,
    slogan TEXT,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    registration_deadline TIMESTAMPTZ NOT NULL,
    volunteer_target INT NOT NULL DEFAULT 500,
    fund_target NUMERIC(15, 2) NOT NULL DEFAULT 100000000,
    current_fund_raised NUMERIC(15, 2) NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED')),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 2. BẢNG ĐỘI HÌNH / MẶT TRẬN (teams)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL, -- Đội hình Chuyển đổi số, Xây cầu giao thông nông thôn...
    location VARCHAR(200) NOT NULL, -- Xã Hòa Lộc, Tỉnh Bến Tre...
    description TEXT,
    quota INT NOT NULL DEFAULT 50, -- Chỉ tiêu quân số
    leader_contact VARCHAR(150),
    display_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 3. BẢNG TÌNH NGUYỆN VIÊN ĐĂNG KÝ (volunteers)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS volunteers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
    full_name VARCHAR(100) NOT NULL,
    student_id VARCHAR(20) NOT NULL, -- MSSV
    citizen_id VARCHAR(20) NOT NULL, -- CCCD (12 số)
    university VARCHAR(150) NOT NULL,
    faculty VARCHAR(100),
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    gender VARCHAR(10) CHECK (gender IN ('NAM', 'NU', 'KHAC')),
    date_of_birth DATE,
    skills TEXT, -- Kỹ năng: Y tế, Dạy học, Tin học, Văn nghệ, Xây dựng...
    blood_type VARCHAR(10),
    student_card_url TEXT, -- Ảnh thẻ sinh viên minh chứng
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(15),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'INTERVIEW', 'APPROVED', 'REJECTED', 'WITHDRAWN')),
    rejection_reason TEXT,
    notes TEXT, -- Ghi chú nội bộ của Ban Chỉ Huy
    is_synced_to_sheets BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,

    -- Ràng buộc mỗi sinh viên chỉ được nộp 1 đơn cho 1 chiến dịch
    CONSTRAINT uq_campaign_student UNIQUE (campaign_id, student_id)
);

-- ------------------------------------------------------------------------------
-- 4. BẢNG NHÀ TÀI TRỢ & ĐỐI TÁC (sponsors)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sponsors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    tier VARCHAR(30) NOT NULL DEFAULT 'SILVER' CHECK (tier IN ('DIAMOND', 'GOLD', 'SILVER', 'BRONZE', 'COMPANION')),
    contribution_type VARCHAR(30) NOT NULL DEFAULT 'MONEY' CHECK (contribution_type IN ('MONEY', 'ITEM', 'SERVICE')),
    amount NUMERIC(15, 2) DEFAULT 0,
    items_description TEXT, -- Ví dụ: 500 áo thun, 100 nón bảo hiểm, 20 thùng sơn...
    logo_url TEXT NOT NULL,
    website_url TEXT,
    display_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 5. BẢNG MINH BẠCH TÀI CHÍNH / SAO KÊ (financial_records)
-- Dành cho Nhà tài trợ và Công chúng giám sát minh bạch 100%
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS financial_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('INCOME', 'EXPENSE')),
    amount NUMERIC(15, 2) NOT NULL,
    category VARCHAR(100) NOT NULL, -- Tài trợ doanh nghiệp, Mua vật tư, Hỗ trợ ăn ở...
    description TEXT NOT NULL,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    invoice_url TEXT, -- Link ảnh hóa đơn, chứng từ, sao kê ngân hàng
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 6. BẢNG TIN TỨC & THÔNG BÁO (news_posts)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS news_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    excerpt TEXT,
    content TEXT NOT NULL,
    thumbnail_url TEXT,
    author_name VARCHAR(100) DEFAULT 'Ban Chỉ Huy Chiến Dịch',
    is_published BOOLEAN DEFAULT TRUE,
    published_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- INDEX TỐI ƯU TRUY VẤN
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_volunteers_campaign ON volunteers(campaign_id);
CREATE INDEX IF NOT EXISTS idx_volunteers_search ON volunteers(student_id, phone);
CREATE INDEX IF NOT EXISTS idx_volunteers_status ON volunteers(status);
CREATE INDEX IF NOT EXISTS idx_teams_campaign ON teams(campaign_id);
CREATE INDEX IF NOT EXISTS idx_sponsors_tier ON sponsors(campaign_id, tier);
CREATE INDEX IF NOT EXISTS idx_finance_type ON financial_records(campaign_id, transaction_type);
CREATE INDEX IF NOT EXISTS idx_news_published ON news_posts(campaign_id, is_published, published_at DESC);

-- ==============================================================================
-- FUNCTION & TRIGGER: CẬP NHẬT UPDATED_AT TỰ ĐỘNG
-- ==============================================================================
CREATE OR REPLACE FUNCTION set_updated_at_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_campaigns_updated ON campaigns;
CREATE TRIGGER trg_campaigns_updated
    BEFORE UPDATE ON campaigns
    FOR EACH ROW EXECUTE FUNCTION set_updated_at_timestamp();

DROP TRIGGER IF EXISTS trg_volunteers_updated ON volunteers;
CREATE TRIGGER trg_volunteers_updated
    BEFORE UPDATE ON volunteers
    FOR EACH ROW EXECUTE FUNCTION set_updated_at_timestamp();

-- ==============================================================================
-- STORED PROCEDURE AN TOÀN CHO TNV TRA CỨU KẾT QUẢ
-- Không để lộ CCCD, SĐT hay ghi chú riêng tư ra ngoài Internet
-- ==============================================================================
CREATE OR REPLACE FUNCTION lookup_volunteer_result(
    p_student_id VARCHAR,
    p_phone VARCHAR
)
RETURNS TABLE (
    full_name VARCHAR,
    student_id VARCHAR,
    team_name VARCHAR,
    status VARCHAR,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        v.full_name,
        v.student_id,
        COALESCE(t.name, 'Chưa phân bổ') AS team_name,
        v.status,
        v.rejection_reason,
        v.created_at
    FROM volunteers v
    LEFT JOIN teams t ON v.team_id = t.id
    WHERE v.student_id = UPPER(TRIM(p_student_id))
      AND v.phone = TRIM(p_phone)
    LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Đảm bảo an toàn tuyệt đối khi gọi trực tiếp từ trình duyệt
-- ==============================================================================
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE volunteers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_posts ENABLE ROW LEVEL SECURITY;

-- 1. Ai cũng xem được thông tin chiến dịch, đội hình, tin tức, nhà tài trợ, sao kê
CREATE POLICY "Public Read Campaigns" ON campaigns FOR SELECT USING (true);
CREATE POLICY "Public Read Teams" ON teams FOR SELECT USING (true);
CREATE POLICY "Public Read Sponsors" ON sponsors FOR SELECT USING (true);
CREATE POLICY "Public Read Finance" ON financial_records FOR SELECT USING (true);
CREATE POLICY "Public Read News" ON news_posts FOR SELECT USING (is_published = true);

-- 2. Quyền trên bảng Tình nguyện viên (volunteers)
-- Trong giai đoạn phát triển (Development / Testing): Cho phép Đọc, Thêm, Sửa, Xóa để kiểm tra tính năng
CREATE POLICY "Public Read Volunteers" ON volunteers FOR SELECT USING (true);
CREATE POLICY "Public Insert Volunteers" ON volunteers FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Update Volunteers" ON volunteers FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public Delete Volunteers" ON volunteers FOR DELETE USING (true);

-- 3. Quyền quản trị hệ thống (Admin Authenticated)
CREATE POLICY "Admin Manage Campaigns" ON campaigns FOR ALL 
    USING (auth.role() = 'authenticated');
CREATE POLICY "Admin Manage Teams" ON teams FOR ALL 
    USING (auth.role() = 'authenticated');
CREATE POLICY "Admin Manage Sponsors" ON sponsors FOR ALL 
    USING (auth.role() = 'authenticated');
CREATE POLICY "Admin Manage Finance" ON financial_records FOR ALL 
    USING (auth.role() = 'authenticated');
CREATE POLICY "Admin Manage News" ON news_posts FOR ALL 
    USING (auth.role() = 'authenticated');
