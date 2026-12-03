-- CHỈ DÙNG CHO DOCKER CỤC BỘ. Không chạy trên Supabase.
-- schema.sql cần các role và bảng auth.users mà Supabase có sẵn; PostgreSQL thường không có.
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;

CREATE SCHEMA auth;
CREATE TABLE auth.users (
    id uuid PRIMARY KEY,
    email text UNIQUE,
    raw_user_meta_data jsonb DEFAULT '{}'
);

-- Danh tính cho các hồ sơ trong mock_data.sql (khoá ngoại fk_profile_auth_user).
-- Để email trống để schema.sql không tự tạo hồ sơ VOLUNTEER trước khi nạp dữ liệu mẫu.
INSERT INTO auth.users (id)
SELECT ('a0000000-0000-0000-0000-00000000000' || n)::uuid
FROM generate_series(1, 5) AS n;
