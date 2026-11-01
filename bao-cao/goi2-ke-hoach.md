# Kế hoạch dự án

<!-- điền: mã nhóm, mã đề tài, mã thành viên kèm vai (ví dụ N07 · ĐT-C2 · N07-A Chủ sản phẩm, N07-B Quản trị dự án…) -->

<!-- Tối đa 5 trang, không tính phụ lục. Xoá mọi dòng giữ chỗ "điền" sau khi viết xong mục. Backlog ban đầu nằm ở tab Issues, mỗi hạng mục tạo bằng mẫu Hạng mục, có thứ tự ưu tiên. -->

## 1. Điều lệ dự án

<!-- điền: mục tiêu, phạm vi sơ bộ, mốc chính, trần ngân sách và trần token của đề tài, tiêu chí thành công đã làm rõ -->

## 2. Các bên liên quan

<!-- điền: danh sách các bên liên quan và ma trận quyền lực – quan tâm -->

## 3. Cách tiếp cận

<!-- điền: cách tiếp cận đã chọn và căn cứ chọn -->

## 4. Định nghĩa Hoàn thành

<!-- điền: các điều kiện một hạng mục phải đạt để được tính là hoàn thành -->

## 5. Kế hoạch Sprint 1

<!-- điền: mục tiêu Sprint 1, các hạng mục (số hạng mục trên Issues) và người phụ trách -->

## 6. Bằng chứng Sprint 0

- **Khung chạy được:** PR #14 (Set up, đóng #1) dựng monorepo `src/fe` (React + TypeScript + Vite + Tailwind CSS), `src/be` (Java 21, Spring Boot 3.3, Flyway) và `docker-compose.yml` (PostgreSQL 16 + backend); PR #24 hoàn thiện `README.md`, dữ liệu mẫu và tài liệu Gói 2. Cây tệp trên `main` hiện trùng mốc Sprint 0 `61fe17b` (log [`log-tac-tu/PR-22.md`](../log-tac-tu/PR-22.md), [`log-tac-tu/PR-24.md`](../log-tac-tu/PR-24.md)).
- **Lệnh chạy theo README:** `docker compose up -d --build` (PostgreSQL cổng `5436`, Backend API cổng `8080`), `curl http://localhost:8080/api/v1/public/campaigns`, `npm --prefix src/fe ci`, `npm --prefix src/fe run lint`, `npm run fe:build` và `npm run dev` (giao diện tại `http://localhost:5173`).
- **Kết quả kiểm trong nhóm và chạy thử README (`N02-D`, ngày 01/11/2026):** bắt đầu từ commit `2279acc` (bản `README.md` đầu tiên của nhóm ghép trên nền `main` `69e2bf7`) với volume rỗng (`docker compose down -v`):

| Lần chạy | `docker compose up -d --build` | `GET http://localhost:8080/api/v1/public/campaigns` | Frontend `npm ci` + `lint` + `fe:build` + `dev` |
|---|---|---|---|
| 1. Bản đầu `2279acc` (trên nền `main` `69e2bf7`) | **Không đạt**: container `summer-campaign-backend` rơi vào vòng lặp `Restarting (1)`, Postgres báo lỗi khi nạp `mock_data.sql` | **Không gọi được**: Backend dừng ngay sau khi khởi chạy Flyway V2 | **Đạt**: `lint` và `fe:build` đạt (`exit 0`), `http://localhost:5173` lên HTTP 200 |
| 2. Bản sau khi sửa lỗi (PR #24) | **Đạt**: `summer-campaign-postgres` `Up (healthy)` ở cổng `5436`, Flyway chạy xong V1 & V2, `summer-campaign-backend` `Up` ở cổng `8080` | **Đạt (HTTP 200)**: trả về JSON 2 chiến dịch đã công bố (`TSMT-2026`, `MHX-2026`) | **Đạt**: `lint` và `fe:build` đạt (`exit 0`), `http://localhost:5173` hiển thị trang khung `"Cổng thông tin tình nguyện"` |

  - **Các vướng mắc phát hiện khi chạy thử bản đầu (`2279acc`):**
    1. *Chưa bật Docker Engine:* chạy `docker compose` khi Docker Desktop chưa khởi động xong báo lỗi `open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified`.
    2. *Lỗi cú pháp UUID trong dữ liệu mẫu:* `src/be/src/main/resources/db/migration/V2__seed_mock_data.sql` và `database/mock_data.sql` dùng mã UUID bắt đầu bằng `s0000000-...` (bảng `shifts`) và `r0000000-...` (bảng `registrations`, `attendances`). Do `s` và `r` không thuộc hệ thập lục phân (`0-9`, `a-f`), PostgreSQL và Flyway V2 ném ngoại lệ `PSQLException: ERROR: invalid input syntax for type uuid: "s0000000-0000-0000-0000-000000000001"`, làm container `summer-campaign-backend` khởi động lại liên tục.
    3. *Hành vi đường dẫn gốc Backend và trang khung Frontend:* mở trực tiếp `http://localhost:8080/` trên trình duyệt trả về `HTTP 500` (`No static resource .`) vì Backend chỉ phục vụ `/api/v1/...`; giao diện tại `http://localhost:5173` ở mốc Sprint 0 là trang khung tĩnh (`Cổng thông tin tình nguyện` với hai nút `Xem chiến dịch` và `Đăng nhập`), chưa nối luồng gọi `/api/`.
    4. *Rà soát tự động `kiem_goi.py` và tài liệu CSDL:* `V2__seed_mock_data.sql`, `database/mock_data.sql` và `.env.example` chứa email mẫu đuôi `@uit.edu.vn`/cấu hình thừa bị `scripts/kiem_goi.py` chặn; `database/README.md` chứa liên kết tệp cục bộ hỏng (`file:///c:/Users/...`) và tên bảng cũ.
  - **Cách xử lý trong PR #24:**
    1. Chuẩn hóa tiền tố UUID `s0000000` → `f0000000` và `r0000000` → `e0000000`, đồng thời đổi toàn bộ email mẫu sang `@example.com` trong cả `V2__seed_mock_data.sql` và `database/mock_data.sql`; rút gọn `.env.example` chỉ giữ biến dùng thật.
    2. Cập nhật `README.md` bổ sung lưu ý bật Docker Desktop, giải thích rõ hành vi `HTTP 500` tại `/` so với `GET /api/v1/public/campaigns`, bổ sung bảng các endpoint API hiện có ở khung Sprint 0 và lệnh `docker compose down -v && docker compose up -d --build` khi cần tạo lại volume.
    3. Cập nhật `database/README.md` khớp đúng 10 bảng của `database/schema.sql` và xoá các liên kết cục bộ hỏng.
- **Kiểm thử tự động:** tại mốc Sprint 0 kiểm tra bằng `npm --prefix src/fe run lint` (0 lỗi) và `npm run fe:build` (thành công); từ Sprint 1 mỗi hạng mục bổ sung ca kiểm thử JUnit/Testcontainers chạy bằng `mvn -f src/be/pom.xml test` theo D9.
- **Người ngoài nhóm thử README:** `TESTER-1` chạy thử độc lập theo `README.md` ngày `01/11/2026` trên máy sạch. Ở lần chạy đầu trên bản `README.md` chưa chỉnh (`2279acc`), người thử gặp đúng hai vướng mắc là lỗi kết nối pipe khi Docker Desktop chưa khởi chạy xong và container `summer-campaign-backend` khởi động lại liên tục do lỗi UUID `s000.../r000...` trong dữ liệu seed cùng thắc mắc khi mở `http://localhost:8080/` báo `HTTP 500`. Sau khi nhóm cập nhật bản sửa ở PR #24 và hướng dẫn chạy lại từ volume rỗng (`docker compose down -v && docker compose up -d --build`), người thử hoàn tất toàn bộ quy trình trong khoảng 6 phút: `summer-campaign-postgres` (`healthy`, cổng `5436`) và `summer-campaign-backend` (`running`, cổng `8080`) lên xanh, `curl http://localhost:8080/api/v1/public/campaigns` trả về `HTTP 200` với 2 chiến dịch công khai, và `npm --prefix src/fe ci && npm run dev` mở được giao diện cổng thông tin tại `http://localhost:5173`.
## Phụ lục. Đặc tả dịch vụ giả lập

<!-- tuỳ chọn: chỉ đề tài loại A; không tính vào giới hạn 5 trang -->
