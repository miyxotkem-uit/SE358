# Cơ sở dữ liệu Mùa Hè Xanh

PostgreSQL, 11 bảng cho F01–F07. Xem [thiết kế, ERD và từ điển dữ liệu](DATABASE.md).

Nhánh này chỉ thay đổi `database/`; mã BE/UI chưa được đưa vào. Không cần npm hoặc Spring Boot để dùng SQL độc lập.

## Cấu trúc

- `migrations/`: V1 cấu trúc ban đầu; V2 dữ liệu demo; V3 credential BCrypt; V4 ràng buộc quan hệ; V5 quy tắc nghiệp vụ.
- `schema.sql`: schema đầy đủ sinh từ V1/V3/V4/V5.
- `mock_data.sql`: V2 được bọc trong một transaction.
- `sync-db-schema.py`: sinh và kiểm tra SQL bằng Python tiêu chuẩn.

V1–V5 là SQL của DB. Tên phiên bản giúp Flyway tích hợp sau này, không yêu cầu push mã Java cùng lúc.

## Chạy độc lập

Tạo một DB PostgreSQL phát triển trống, rồi từ thư mục gốc kho chạy:

```bash
psql -v ON_ERROR_STOP=1 -d summer_campaign_dev -f database/schema.sql
psql -v ON_ERROR_STOP=1 -d summer_campaign_dev -f database/mock_data.sql
```

Kết nối bằng tài khoản PostgreSQL local đã cấu hình. Seed không tạo mật khẩu; ứng dụng sau này cần tạo BCrypt hợp lệ để đăng nhập. Đăng ký và attendance phải được tạo trong cùng transaction.

Không chạy SQL độc lập lên DB do Flyway quản lý.

## Đồng bộ và tích hợp sau này

Nguồn chính trên nhánh DB là `database/migrations/`. Sau khi sửa migration:

```bash
python database/sync-db-schema.py
python database/sync-db-schema.py --check
```

Backend trên main vẫn dùng bộ migration cũ trong resources. Nhánh này chưa đổi cấu hình đó. Khi làm BE, nhóm cần chọn một nguồn migration và cấu hình/đóng gói Flyway dùng đúng bộ SQL này, tránh duy trì hai bản khác nhau.

V2 ở đây khác V2 cũ trên main. Với DB đã chạy V2 cũ, cần đối chiếu checksum, backup và thống nhất kế hoạch nâng cấp; không tự repair/clean/xóa volume. V4/V5 dừng nếu dữ liệu cũ không hợp lệ, không tự xóa dữ liệu.

Schema đã vượt qua 30 kiểm thử DB và 24 kiểm thử API trong bản tích hợp local trước khi tách nhánh. Bộ kiểm thử Java vẫn ở nhánh BE local, chưa đi kèm nhánh DB này.
