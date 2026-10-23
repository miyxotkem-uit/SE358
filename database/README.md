# Cơ sở dữ liệu Mùa Hè Xanh trên Supabase

10 bảng nghiệp vụ trong `public`, liên kết danh tính do Supabase Auth quản lý trong `auth.users`. Xem [ERD và từ điển dữ liệu](DATABASE.md). Nhánh này chỉ thay đổi `database/`, chưa tích hợp BE/UI.

## Project đã có 10 bảng V1

Kết quả cấu trúc đã đối chiếu có 42 constraint, 23 index và không có trigger ứng dụng/Auth. Với đúng bản nền này, dùng [upgrade_from_v1.sql](upgrade_from_v1.sql), không dùng `schema.sql`.

1. Lưu bản sao schema/dữ liệu hiện tại trước khi chạy.
2. Mở SQL Editor, dán **toàn bộ** `upgrade_from_v1.sql` và chạy một lần. Không chọn chạy từng đoạn.
3. Chạy [verify_supabase.sql](verify_supabase.sql); cả 9 dòng cần là `PASS`.

Script nâng cấp chỉ thêm/sửa cấu trúc cần thiết, không xóa bảng hoặc dữ liệu và không seed demo. Nó thay thế một số khóa ngoại cũ bằng khóa ghép/chính sách giữ lịch sử. Nếu Auth đã có người dùng có email, script tạo hồ sơ còn thiếu với vai trò VOLUNTEER; hồ sơ hiện có được giữ nguyên. Không tự tạo danh tính hoặc mật khẩu Auth.

Script kiểm tra bản nền, khóa bảng trong transaction để tránh thay đổi đồng thời, rồi áp dụng V3–V6. Nếu cấu trúc khác, đã nâng cấp một phần, UUID không khớp Auth hoặc dữ liệu vi phạm ràng buộc, script báo lỗi và rollback. Không chạy lại sau khi thành công. Nếu gặp lỗi, giữ thông báo lỗi để đối chiếu; không bỏ kiểm tra hoặc xóa dữ liệu để chạy tiếp.

Đây là file chuẩn bị để người quản trị thực hiện; tác tử chưa kết nối hoặc chạy trên project Supabase thật.

## Cài vào project Supabase phát triển mới

1. Tạo project Supabase. Chọn xác thực email; schema này chưa hỗ trợ tài khoản chỉ có số điện thoại hoặc anonymous Auth.
2. Mở SQL Editor, chạy toàn bộ [schema.sql](schema.sql) một lần.
3. Tạo người dùng qua Authentication → Users hoặc luồng đăng ký Supabase Auth. Trigger tự tạo `profiles` với role `VOLUNTEER`. Không tự INSERT vào `auth.users`.
4. Trong SQL Editor, gán điều phối viên chính đầu tiên theo UUID thật vừa tạo:

```sql
UPDATE public.profiles
SET role = 'PRIMARY_COORDINATOR'
WHERE id = '<UUID thật trong Authentication → Users>'::uuid;
```

Chỉ người quản trị dùng SQL Editor hoặc backend đáng tin cậy được gán vai trò. Metadata đăng ký không cấp quyền. Không đưa service-role/secret key lên frontend.

`schema.sql` dành cho project mới chưa có bảng ứng dụng. Project đang có đúng V1 dùng file nâng cấp ở mục trên; các cấu trúc khác hoặc DB do Flyway quản lý cần kế hoạch chuyển đổi riêng. Không tự xóa bảng, repair hoặc clean. Bộ migration trong resources của BE trên main chưa được thay đổi.

## Dữ liệu mẫu (không bắt buộc)

Tạo bốn tài khoản demo dưới đây qua Supabase Auth trên project phát triển. Mật khẩu do bạn đặt trong Auth, không nằm trong SQL:

| Email mẫu | Vai trò cần gán |
|---|---|
| `admin@example.com` | PRIMARY_COORDINATOR |
| `coordinator@example.com` | COORDINATOR |
| `volunteer@example.com` | VOLUNTEER mặc định |
| `volunteer2@example.com` | VOLUNTEER mặc định |

Gán hai vai trò nhân sự bằng SQL Editor sau khi kiểm tra đúng tài khoản:

```sql
UPDATE public.profiles SET role='PRIMARY_COORDINATOR' WHERE email='admin@example.com';
UPDATE public.profiles SET role='COORDINATOR' WHERE email='coordinator@example.com';
```

Sau đó chạy [mock_data.sql](mock_data.sql). Seed tìm UUID thật từ các hồ sơ Auth, không tạo người dùng hoặc mật khẩu, không tự nâng quyền. Nếu dùng email demo khác, sửa các email ở `seed_demo.sql`, sinh lại SQL. Dữ liệu mẫu chỉ dùng trên project phát triển; tạo ca sau ngày hiện tại 7–8 ngày.

## Quyền truy cập và chuẩn bị kết nối BE

Toàn bộ bảng nghiệp vụ đi qua Spring Boot. V6 bật RLS và thu hồi quyền của `anon`/`authenticated`, không mở policy truy cập bảng trực tiếp từ frontend. Vì vậy sau khi tạo DB, dùng Supabase Data API từ trình duyệt sẽ không đọc/ghi các bảng này. Supabase Auth vẫn thực hiện đăng ký/đăng nhập riêng.

Sau này BE dùng kết nối PostgreSQL phía server; lấy host, port, username từ nút **Connect** của project và cấu hình ngoài Git, ví dụ:

```dotenv
SPRING_DATASOURCE_URL=jdbc:postgresql://<host>:<port>/postgres?sslmode=require
SPRING_DATASOURCE_USERNAME=<database-user>
SPRING_DATASOURCE_PASSWORD=<database-password>
```

Đây chỉ là mẫu, chưa cấu hình hoặc thử kết nối. Không đưa mật khẩu DB/service-role key lên frontend. Với JDBC dùng direct connection hoặc session pooler theo môi trường mạng; chọn thông số từ Dashboard.

Backend phải xác minh JWT Supabase, kiểm tra `profiles.status`, role và phân công hiện hành trước mỗi thao tác. RLS không bảo vệ truy vấn chạy bằng tài khoản đặc quyền/chủ bảng. Không tự động cấp vai trò ứng dụng chỉ từ metadata/JWT người dùng.

Đổi role/status không tự thu hồi JWT. Đổi mật khẩu, xác minh email, khóa đăng nhập và quản lý phiên thuộc Supabase Auth; `profiles.status=INACTIVE` là trạng thái ứng dụng, không tự ban tài khoản Auth.

## Nguồn SQL và đồng bộ

- V1: cấu trúc nghiệp vụ ban đầu.
- V2: phiên bản giữ chỗ; dữ liệu demo chạy riêng.
- V3: FK với Auth, trigger tạo hồ sơ/đồng bộ email và backfill.
- V4–V5: ràng buộc quan hệ, cạnh tranh và lịch sử nghiệp vụ.
- V6: bật RLS và khóa quyền Data API, chỉ chuẩn bị DB cho backend.

`migrations/` là nguồn SQL. Chưa cấu hình Flyway trong nhánh DB này. Sau khi sửa:

```bash
python database/sync-db-schema.py
python database/sync-db-schema.py --check
```

Lệnh đồng bộ sinh ba file: `schema.sql`, `mock_data.sql`, `upgrade_from_v1.sql`. File nâng cấp được ghép từ `upgrade_v1_preflight.sql` và V3–V6. Không chạy riêng file preflight để thay cho nâng cấp.

## Kiểm thử local

`tests/test_supabase.py` tạo PostgreSQL tạm riêng, mô phỏng tối thiểu `auth.users`, `auth.uid()` và ba vai trò Supabase để kiểm tra FK, trigger và RLS. Không kết nối project thật, không kiểm thử dịch vụ Auth/JWT hoặc giao diện Dashboard.

Cài `psycopg[binary]` trong môi trường Python riêng, rồi chạy với thư mục PostgreSQL chứa initdb/pg_ctl:

```bash
python database/tests/test_supabase.py --pg-bin /path/to/postgresql/bin
python database/tests/test_supabase.py --pg-bin /path/to/postgresql/bin --install-mode upgrade
```

Không chạy phần mô phỏng Auth trong test lên Supabase. Khi tích hợp BE/UI, cần kiểm thử thêm đăng ký/đăng nhập Supabase thật và xác minh JWT trong môi trường phát triển được nhóm cấp.
