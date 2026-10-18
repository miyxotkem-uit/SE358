# 🌻 SE358 — Cổng Thông Tin Chiến Dịch Tình Nguyện Mùa Hè
### Kiến Trúc Monorepo Chuẩn Đề Xuất E3 (Java 21 Spring Boot + PostgreSQL + React Bootstrap)

Dự án đã được tái cấu trúc thành mô hình **Monorepo** theo đúng tài liệu đặc tả **E3 (Luồng hoạt động, công nghệ và kế hoạch 3 sprint)**, bao phủ đầy đủ 6 module và 7 tính năng cốt lõi (**F01 – F07**).

---

## 🏗️ Cấu Trúc Monorepo

```
SE358_CongThongTinChoChienDichTinhNguyenMuaHe/
├── src/
│   ├── be/                            # Backend Java 21 & Spring Boot 3
│   │   ├── pom.xml                    # Maven: Spring Boot, Spring Security, JDBC, Flyway
│   │   ├── Dockerfile                 # Multi-stage build Eclipse Temurin 21
│   │   └── src/main/
│   │       ├── java/.../summercampaign/
│   │       │   ├── controller/        # REST Controllers F01 - F07
│   │       │   ├── service/           # ParticipationService (Khóa dòng, chống trùng lịch), AttendanceService, ReportService
│   │       │   ├── repository/        # Spring JDBC + HikariCP + RowMappers
│   │       │   ├── config/            # SecurityConfig (JWT Resource Server)
│   │       │   └── exception/         # GlobalExceptionHandler chuẩn hóa mã lỗi E3
│   │       └── resources/
│   │           ├── application.yml
│   │           └── db/migration/      # Flyway migration V1 (Schema) & V2 (Seed Data)
│   └── fe/                            # Frontend React 18 + Vite + Bootstrap 5 + TypeScript
│       ├── package.json
│       ├── vite.config.ts             # Cấu hình proxy /api sang backend
│       └── src/
│           ├── components/Navbar.tsx  # Điều hướng & giả lập phân vai F01 (TNV, Điều phối, Admin)
│           ├── pages/
│           │   ├── PublicCampaigns.tsx    # F03 Tra cứu cơ hội & F04 Đăng ký nhận chỗ
│           │   ├── MySchedule.tsx         # F05 Lịch cá nhân & hủy ca theo hạn
│           │   ├── AttendanceManagement.tsx # F06 Điểm danh ca & chốt điểm danh
│           │   └── ReportSnapshotView.tsx # F07 Báo cáo số liệu & Xuất XLSX (SheetJS)
│           └── services/api.ts        # API client tích hợp REST Backend
├── database/                      # Cơ sở dữ liệu mẫu & DDL
│   ├── schema.sql                 # Lược đồ chuẩn PostgreSQL/Supabase
│   └── mock_data.sql              # Dữ liệu thực tế cho F01-F07
├── docker-compose.yml             # Khởi chạy đồng thời PostgreSQL (port 5436) và Backend (port 8080)
└── README.md
```

---

## 🎯 6 Module & 7 Tính Năng Được Cài Đặt (F01–F07)

1. **M1 — Tài khoản (F01):** Bảng `profiles` liên kết JWT sub Supabase Auth. Cơ chế bảo vệ điều phối chính cuối cùng (`LAST_PRIMARY_COORDINATOR`).
2. **M2 — Chiến dịch (F02):** Quản lý chiến dịch, hoạt động và ca (`campaigns`, `activities`, `shifts`), trạng thái `DRAFT` $\rightarrow$ `PUBLISHED` $\rightarrow$ `CLOSED`.
3. **M3 — Cổng thông tin (F03):** API công khai `GET /api/v1/public/campaigns` tính toán số chỗ còn lại trực tiếp bằng SQL (`capacity - confirmed_count`), không lộ thông tin cá nhân.
4. **M3 — Đăng ký (F04):** `POST /api/v1/shifts/{id}/registrations` kiểm soát tranh chấp bằng khóa bi quan (Pessimistic Locking `SELECT ... FOR UPDATE`), chặn đăng ký trùng lịch (`A.start < B.end AND B.start < A.end`), tự động sinh bản ghi `attendances` trạng thái `UNMARKED` (version 0).
5. **M4 — Lịch cá nhân (F05):** `GET /api/v1/me/registrations` xem lịch trình; `POST /registrations/{id}/cancel` hủy ca có kiểm tra thời hạn `transfer_cancel_deadline`.
6. **M5 — Điểm danh (F06):** `PUT /registrations/{id}/attendance` ghi nhận `PRESENT` / `ABSENT` có version chống ghi đè; chốt điểm danh (`attendance_closed_at`) và mở lại khi cần sửa đổi.
7. **M6 — Báo cáo (F07):** Tính toán chỉ số: TNV duy nhất, tổng lượt đăng ký, tỷ lệ có mặt (%); xuất file XLSX trực tiếp trên trình duyệt bằng **SheetJS**.

---

## 🚀 Hướng Dẫn Khởi Chạy

### 1. Khởi chạy CSDL & Backend qua Docker Compose
```bash
# Khởi động PostgreSQL 16 (port 5436) và Backend Spring Boot (port 8080)
docker compose up -d
```

### 2. Khởi chạy Frontend React
```bash
# Di chuyển vào src/fe và khởi chạy Vite dev server (port 5173)
cd src/fe
npm install
npm run dev

# Hoặc khởi chạy trực tiếp từ thư mục gốc:
# npm run fe:dev
```

Mở trình duyệt tại: `http://localhost:5173`
