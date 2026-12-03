-- CHỈ DÙNG CHO DOCKER CỤC BỘ. Không chạy trên Supabase.
-- Dữ liệu mẫu chứa ca đã qua hạn đăng ký, nên tắt trigger nghiệp vụ trong phiên nạp này.
-- Thiết lập chỉ có hiệu lực trong phiên psql này; backend vẫn chạy với đầy đủ trigger.
SET session_replication_role = replica;
\i /se358-seed/mock_data.sql
SET session_replication_role = origin;
