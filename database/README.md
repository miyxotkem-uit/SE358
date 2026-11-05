# Hướng Dẫn Quản Lý Cơ Sở Dữ Liệu (Database Guide)

Thư mục này chứa định nghĩa lược đồ cơ sở dữ liệu và dữ liệu mẫu phục vụ cho **Cổng Thông Tin Chiến Dịch Tình Nguyện Mùa Hè (SE358 – N02 · ĐT-E3)** ở mốc Sprint 0.

---

## Cấu Trúc Tệp

* [`schema.sql`](schema.sql) (đồng bộ với `src/be/src/main/resources/db/migration/V1__init_schema.sql`): Lược đồ PostgreSQL 16 định nghĩa các bảng nghiệp vụ cốt lõi (`profiles`, `campaigns`, `coordinator_assignments`, `activities`, `shifts`, `registrations`, `attendances`, `report_snapshots`, `request_records`, `audit_logs`), ràng buộc toàn vẹn (`CHECK`, `UNIQUE`, `FOREIGN KEY`) và các chỉ mục tối ưu truy vấn.
* [`mock_data.sql`](mock_data.sql) (đồng bộ với `src/be/src/main/resources/db/migration/V2__seed_mock_data.sql`): Dữ liệu tổng hợp tiếng Việt cho chiến dịch Mùa Hè Xanh và Tiếp Sức Mùa Thi, bao gồm hồ sơ mẫu (`@example.com`), chiến dịch, phân công điều phối, hoạt động, ca tình nguyện, đăng ký và điểm danh.

---

## Cách Khởi Tạo

### 1. Chạy cục bộ qua Docker Compose (Khuyên dùng ở Sprint 0)

Từ thư mục gốc của kho, bật **Docker Desktop** và chạy:

```bash
docker compose up -d --build
```

Container `summer-campaign-postgres` (cổng máy `5436`) sẽ tự động chạy `schema.sql` và `mock_data.sql` trong lần khởi tạo volume đầu tiên, đồng thời container `summer-campaign-backend` (cổng `8080`) kiểm chứng schema qua Flyway.

Nếu cần xoá dữ liệu volume cũ để nạp lại từ đầu:

```bash
docker compose down -v
docker compose up -d --build
```

### 2. Khởi tạo trên Supabase PostgreSQL (Khi tích hợp môi trường thử nghiệm)

1. Tạo project mới trên [https://supabase.com](https://supabase.com) (vùng `Southeast Asia - Singapore`).
2. Mở **SQL Editor** trên Supabase Dashboard, chạy lần lượt nội dung [`schema.sql`](schema.sql) rồi đến [`mock_data.sql`](mock_data.sql) (hoặc để Flyway của Backend tự chạy migration từ `src/be/src/main/resources/db/migration`).
