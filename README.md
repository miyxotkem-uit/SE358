# Cổng thông tin chiến dịch tình nguyện mùa hè (N02 · ĐT-E3)

Ứng dụng web giúp điều phối viên công bố chiến dịch và ca, tình nguyện viên tra cứu và đăng ký ca có giới hạn chỗ, nhà tài trợ xem số liệu đã công bố. Phạm vi và kế hoạch: [`bao-cao/goi2-ke-hoach.md`](bao-cao/goi2-ke-hoach.md).

| Thành phần | Công nghệ | Thư mục |
|---|---|---|
| Giao diện | React, TypeScript, Vite, Tailwind CSS | `src/fe` |
| API nghiệp vụ | Java 21, Spring Boot 3.3, Spring JDBC, Flyway | `src/be` |
| Cơ sở dữ liệu | PostgreSQL 16 (Docker khi chạy cục bộ; Supabase khi triển khai) | `src/be/src/main/resources/db/migration`, `database/` |

Trạng thái hiện tại (Gói 6): cả bảy tính năng F01–F07 đã có trên `main`. Kho chưa kèm project Supabase dùng chung; muốn thử các tính năng cần đăng nhập với backend thật, xem [Thử đủ tính năng với backend thật](#thử-đủ-tính-năng-với-backend-thật-không-cần-supabase).

## Chạy trên máy sạch

### Cần cài

- Git
- Docker Desktop (hoặc Docker Engine có Docker Compose v2), **đã bật và ở trạng thái Engine running**
- Node.js `20.19+` hoặc `22.12+` (yêu cầu của Vite), kèm npm

Không cần cài Java hay Maven trên máy chủ: backend được build và chạy bên trong Docker container.

### Các bước

```bash
git clone <địa chỉ kho>
cd se358-N02

# 1. Cơ sở dữ liệu + backend (lần đầu mất vài phút để tải image và build Maven)
docker compose up -d --build
docker compose ps            # postgres "healthy" (cổng 5436), backend "running" (cổng 8080)

# 2. Kiểm tra API (trả về HTTP 200 kèm JSON 2 chiến dịch đã công bố: TSMT-2026, MHX-2026)
curl http://localhost:8080/api/v1/public/campaigns

# 3. Giao diện (cài gói phụ thuộc, kiểm tra lint/build và mở máy chủ phát triển)
npm --prefix src/fe ci
npm --prefix src/fe run lint
npm run fe:build
npm run dev                  # mở http://localhost:5173
```

> **Lưu ý khi kiểm tra:**
> - Backend chỉ phục vụ các đường dẫn `/api/v1/...`. Nếu mở trực tiếp gốc `http://localhost:8080/` trên trình duyệt sẽ nhận `HTTP 500` (`{"error":"INTERNAL_SERVER_ERROR","message":"No static resource ."}`); hãy truy cập `http://localhost:8080/api/v1/public/campaigns` để kiểm tra API.
> - Giao diện ở `http://localhost:5173` là cổng thông tin đầy đủ (trang chủ, danh sách chiến dịch, đăng nhập, khu điều phối `/dieu-phoi/...`). Không có cấu hình Supabase thật thì **không đăng nhập được**: kho chỉ có địa chỉ mẫu, chưa có project Supabase dùng chung (xem [hồ sơ bàn giao](docs/ban-giao/ho-so-ban-giao.md) mục 1).

### Giữ lại cấu hình `.env.local` trước khi thử

Hai cách thử bên dưới đều dùng tệp `src/fe/.env.local`. Nếu bạn **đã có** tệp này (cấu hình Supabase hoặc mock đang dùng), đừng ghi đè:

1. **Trước khi thử:** đổi tên tệp thành `src/fe/.env.local.bak`. Vite không đọc tệp này và Git bỏ qua nó. Nếu đã có sẵn tệp `.bak`, chọn tên khác, ví dụ `.env.local.bak2`.
2. **Sau khi thử:** dừng Vite, xóa tệp `.env.local` tạm vừa tạo, rồi đổi tên bản sao lưu về `src/fe/.env.local`.

Nếu trước đó chưa có tệp này thì chỉ cần xóa tệp tạm sau khi thử.

### Thử đủ tính năng với backend thật (không cần Supabase)

Lệnh `test:bridge` bật API Java với PostgreSQL nhúng và bộ cấp đăng nhập giả lập, chỉ nghe ở `127.0.0.1`. Nghiệp vụ và quyền do backend xử lý thật. Dữ liệu mất khi dừng lệnh. Không cần Docker, nhưng cần **JDK 21** (đặt `JAVA_HOME`).

1. Tại gốc kho, cài gói giao diện (một lần) rồi bật backend và giữ cửa sổ này mở:
   ```
   npm --prefix src/fe ci
   npm run test:bridge
   ```
   Chờ dòng `HM1_BRIDGE_READY`. Ngay trên đó là `HM1_BRIDGE_SUPABASE_URL=http://127.0.0.1:<cổng>`; cổng này đổi sau mỗi lần chạy.
2. [Sao lưu `.env.local` nếu đã có](#giữ-lại-cấu-hình-envlocal-trước-khi-thử), rồi tạo tệp `src/fe/.env.local` (không đưa lên kho), thay `<cổng>` bằng số vừa in:
   ```
   VITE_AUTH_MODE=supabase
   VITE_PERMISSION_MODE=http
   VITE_SUPABASE_URL=http://127.0.0.1:<cổng>
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_local_test_fixture
   VITE_API_BASE_URL=http://127.0.0.1:8089/api/v1
   ```
3. Mở cửa sổ lệnh thứ hai tại gốc kho. Giữ đúng địa chỉ và cổng `5189` vì backend chỉ cho phép origin này:
   ```
   cd src/fe
   node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5189 --strictPort
   ```
4. Mở `http://127.0.0.1:5189/dang-nhap`. Mật khẩu thử chung được in ở dòng `HM1_BRIDGE_READY`.

| Tài khoản thử | Vai trò |
|---|---|
| `admin@example.com` | Điều phối viên chính |
| `coordinator@example.com` | Điều phối viên, cần được phân công chiến dịch |
| `user@example.com` | Tình nguyện viên |

Luồng thử gợi ý (dùng hai cửa sổ trình duyệt, một cửa sổ ẩn danh):

1. `admin`: vào `/dieu-phoi/chien-dich`, mở `Campaign A`, **bổ sung mô tả** (thiếu mô tả thì không công bố được), tạo một hoạt động và hai ca. Muốn thử điểm danh ngay, đặt ca bắt đầu sau vài phút và kéo dài vài phút; hạn đăng ký và hạn đổi/hủy không muộn hơn giờ bắt đầu.
2. `admin`: mở **Xem trước & công bố** rồi công bố.
3. `user`: mở chiến dịch, đăng ký một ca, sau đó đổi sang ca kia ở `/lich-ca-nhan`.
4. `admin`: từ giờ bắt đầu ca, mở **Điểm danh** và chọn **Có mặt**; sau giờ kết thúc, bấm **Chốt điểm danh**.
5. `admin`: mở **Báo cáo**, tạo bản nháp, xem trước rồi công bố. Khách xem được tại `/chien-dich/<id>/bao-cao`.

Thử xong, dừng hai lệnh bằng `Ctrl+C`, xóa tệp `.env.local` tạm và khôi phục bản sao lưu nếu có.

### Dùng thử khu điều phối không cần Supabase (chế độ mock)

Chỉ dùng để thử trên máy cục bộ, dữ liệu là dữ liệu giả lập trong trình duyệt, không đọc/ghi backend.

1. [Sao lưu `.env.local` nếu đã có](#giữ-lại-cấu-hình-envlocal-trước-khi-thử), rồi tạo tệp `src/fe/.env.local` (tệp này không được đưa lên kho) với ba dòng:
   ```
   VITE_AUTH_MODE=mock
   VITE_USE_MOCK=true
   VITE_PERMISSION_MODE=mock
   ```
2. Chạy `npm run dev` (chế độ mock chỉ hoạt động ở máy chủ phát triển, không hoạt động trên bản build).
3. Mở `http://localhost:5173/dang-nhap`, bấm **Tài khoản thử nghiệm (mock)**, chọn tài khoản điều phối viên; mật khẩu chung hiện ngay trong khối đó. Bấm **Đăng nhập**, rồi mở `http://localhost:5173/dieu-phoi/chien-dich`.
4. Muốn quay lại chế độ thật, dừng Vite, xóa tệp `.env.local` tạm, khôi phục bản sao lưu nếu có rồi chạy lại `npm run dev`.

Không cần tạo tệp `.env` để chạy cục bộ: `docker-compose.yml` dùng giá trị mặc định (DB `summer_campaign_db`, người dùng `postgres`, cổng máy `5436`). Muốn đổi thì chép `.env.example` thành `.env` và sửa các biến `POSTGRES_*`. Không đưa khoá thật vào kho.

Dừng: `docker compose down`. Xoá cả dữ liệu để chạy lại từ đầu: `docker compose down -v`.

### Các endpoint API chính

Trừ nhóm cổng công khai, mọi đường dẫn cần `Authorization: Bearer <JWT>`. Tiền tố chung: `/api/v1`.

| Nhóm | Phương thức & Đường dẫn | Mô tả |
|---|---|---|
| Cổng công khai | `GET /public/campaigns`, `GET /public/campaigns/{id}`, `GET /public/campaigns/{id}/reports` | Danh sách, chi tiết chiến dịch đã công bố và báo cáo công khai |
| Hồ sơ cá nhân | `GET /me`, `PUT /me`, `POST /me/onboarding` | Xem, cập nhật và hoàn tất hồ sơ |
| Chiến dịch, hoạt động | `GET`/`POST /coordinator/campaigns`, `GET`/`PUT /coordinator/campaigns/{id}`, `GET`/`POST /coordinator/campaigns/{id}/activities` | Quản lý chiến dịch và hoạt động |
| Công bố | `POST /coordinator/campaigns/{campaignId}/publish`, `POST /coordinator/campaigns/{campaignId}/close` | Công bố chiến dịch, đóng nhận đăng ký |
| Ca | `GET`/`POST /coordinator/campaigns/{campaignId}/shifts`, `PUT /coordinator/campaigns/{campaignId}/shifts/{shiftId}`, `POST /coordinator/shifts/{shiftId}/cancel` | Tạo, sửa, hủy ca |
| Đăng ký ca | `GET /me/registrations`, `POST /shifts/{id}/registrations`, `POST /registrations/{id}/transfer`, `POST /registrations/{id}/cancel` | Lịch cá nhân, đăng ký, đổi và hủy ca |
| Danh sách đăng ký | `GET /coordinator/campaigns/{id}/registrations` | Điều phối viên xem người đăng ký |
| Điểm danh | `GET /shifts/{id}/attendance`, `PUT /registrations/{id}/attendance`, `POST /shifts/{id}/attendance/close`, `POST /shifts/{id}/attendance/reopen` | Ghi, chốt và mở lại điểm danh |
| Báo cáo | `GET /campaigns/{id}/report`, `GET`/`POST /campaigns/{id}/report-snapshots`, `POST /report-snapshots/{id}/publish`, `POST /report-snapshots/{id}/withdraw` | Số liệu hiện hành, tạo, công bố và thu hồi bản báo cáo |
| Phân quyền | `POST /coordinator/users/{id}/role`, `POST /coordinator/campaigns/{id}/assignments`, `POST /coordinator/assignments/{id}/revoke` | Cấp vai trò, phân công và thu hồi |

### Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Cổng 5436, 8080 hoặc 5173 đang bận | Tắt chương trình đang dùng cổng, hoặc đổi `POSTGRES_PORT` trong `.env` |
| `docker compose` báo không kết nối được daemon (`open //./pipe/dockerDesktopLinuxEngine`) | Mở ứng dụng **Docker Desktop**, chờ trạng thái *Engine running* rồi chạy lại lệnh |
| Backend dừng ngay sau khi bật hoặc `Restarting (1)` | Xem `docker compose logs backend`; chạy `docker compose down -v && docker compose up -d --build` để xoá volume cũ và khởi tạo lại |
| `curl http://localhost:8080/...` báo không kết nối được ngay sau `docker compose up` | Backend cần khoảng 2–3 phút để khởi động (lần đầu còn thêm thời gian build). Chờ `docker compose logs backend` có dòng `Started SummerCampaignApplication` rồi gọi lại |
| Mở `http://localhost:8080/` báo `HTTP 500 (No static resource .)` | Bình thường: Backend không phục vụ trang tĩnh ở `/`, hãy mở `http://localhost:8080/api/v1/public/campaigns` hoặc giao diện ở `http://localhost:5173` |
| Thanh tiêu đề ở `http://localhost:5173` hiện `Chưa tải được phiên` và không có nút **Đăng nhập** | Bình thường khi chạy cục bộ chưa cấu hình dự án Supabase thật trong `src/fe/.env.local`; để thử đăng nhập và khu điều phối trên máy cục bộ, tạo `src/fe/.env.local` theo mục **Dùng thử khu điều phối không cần Supabase (chế độ mock)** ở trên rồi chạy lại `npm run dev` |

### Yêu cầu máy sạch

- **Git** và **Docker Desktop** (hoặc Docker Engine có **Docker Compose v2**) đang ở trạng thái *Engine running*; cơ sở dữ liệu dùng PostgreSQL 16 (`postgres:16-alpine`), cổng máy chủ mặc định `POSTGRES_PORT=5436`.
- **Node.js `20.19+` hoặc `22.12+`** kèm `npm` (`src/fe/package.json` không khai báo trường `engines`, phiên bản theo yêu cầu của Vite).
- **JDK 21** (`java.version=21` trong `src/be/pom.xml`; image Docker `eclipse-temurin:21`) và **Maven `3.9+`** (hoặc đặt `MAVEN_HOME`): **chỉ cần cài trên máy chủ khi chạy hoặc kiểm thử backend ngoài Docker**; nếu chỉ dựng hệ thống bằng `docker compose up -d --build` thì không cần cài Java hay Maven.

### Đổi cổng backend 8080

- **Chạy trực tiếp JAR hoặc `npm run be:dev`:** `src/be/src/main/resources/application.yml` dùng `server.port: ${PORT:8080}`, nên có thể đổi bằng biến môi trường `PORT` (ví dụ `PORT=9090`).
- **Chạy bằng Docker Compose:** trong `docker-compose.yml`, ánh xạ cổng backend `"8080:8080"` được viết cứng (không có biến môi trường); muốn đổi cổng máy chủ khi chạy Docker phải sửa trực tiếp vế trái của dòng đó trong `docker-compose.yml` (ví dụ `"9090:8080"`).
- **Frontend dev server (`src/fe/vite.config.ts`):** cấu hình `proxy: { "/api": "http://127.0.0.1:8080" }` đang viết cứng (không có biến môi trường); để đổi cổng đích của proxy `/api` cần sửa trực tiếp `src/fe/vite.config.ts`. Phương án thay thế ở frontend là đặt `VITE_API_BASE_URL` trong `src/fe/.env.local` (để trống = dùng cùng origin `/api/v1` qua proxy của Vite; lưu ý riêng tra cứu công khai trong `src/fe/src/features/campaigns/services/http-catalog-service.ts` dùng fallback `http://localhost:8080/api/v1` khi biến này rỗng).
- **CORS khi khác origin:** nếu backend chạy ở origin khác với frontend, biến `CORS_ALLOWED_ORIGINS` của backend (mặc định `http://localhost:5173,http://127.0.0.1:5173`) phải bao gồm origin của frontend.
- **Cổng PostgreSQL cục bộ:** đổi qua biến `POSTGRES_PORT` trong `.env` (mặc định `5436`).

### Kiểm thử

**Yêu cầu môi trường thử (chạy tự động không cần bật Docker hay PostgreSQL ngoài):**

- Java 21 (JDK 21+; nếu máy Windows chưa cài Maven và chạy dự phòng qua `src/be/mvnw.cmd` thì cần đặt biến môi trường `JAVA_HOME` trỏ tới JDK 21) và Node.js 20.19+ / 22.12+.
- Cài phụ thuộc giao diện và trình duyệt kiểm thử (chạy một lần):

```bash
npm --prefix src/fe ci
npx --prefix src/fe playwright install chromium
```

**Lệnh kiểm thử một bước tại gốc kho:**

- `npm test` — chạy tuần tự 3 tầng bắt buộc (`node tools/test-all.mjs`) và in số `đạt / hỏng / bỏ qua`, thời gian, thông tin môi trường:
  1. **Backend PostgreSQL (`EmbeddedPostgres` + `database/schema.sql` + `test.supabaseSchema=true`):** toàn bộ test tích hợp, phân quyền và cạnh tranh đa luồng `T01–T18`.
  2. **Frontend Unit/Types/Lint:** `tsc` (`test:types`), `eslint` (`lint`) và `node --test`.
  3. **Browser Auth/Quyền (`AC05`):** khởi chạy `Hm1BrowserBridge` (cầu nối loopback Supabase PKCE/JWKS + API Java) và chạy Chromium thật với `playwright.provider.config.ts`.
- Bộ Playwright E2E giao diện mock (`npm --prefix src/fe run test:e2e`) được tách khỏi `npm test` do 5 tệp spec mock cũ từ Sprint 0–1 trên `main` còn hỏng sẵn (lệch placeholder/chiều cao header/`HM2_PREVIEW=1`), xem phân tích chi tiết tại [`docs/kiem-thu-hoi-quy-hm11.md`](docs/kiem-thu-hoi-quy-hm11.md).

**Về migration:** kho có các tệp `V1`–`V8` trong `database/migrations/`, nhưng `npm test` nạp thẳng `database/schema.sql` và backend mặc định tắt Flyway. Vì vậy kết quả dưới đây không chứng minh Flyway chạy đủ `V1`–`V8` trên CSDL rỗng.

**Kết quả `npm test` ngày 17/12/2026 tại `35e8bb7`: 240 đạt, 0 hỏng, 0 bỏ qua** (chi tiết: [hồ sơ bàn giao](docs/ban-giao/ho-so-ban-giao.md) mục 9.2). Dòng Playwright E2E là số đo cũ ở lần hồi quy HM11, không chạy lại.

| Bộ kiểm thử | Lệnh chạy | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|---|
| Backend PostgreSQL | `npm test` (tầng 1) | 99 đạt, 0 hỏng, 0 bỏ qua | 134,3s | 14 suites (`Hm11RegressionIntegrationTest`, `RegistrationRaceIntegrationTest`, `Hm8ParticipationTest`, `Hm9AttendanceIntegrationTest`, `Hm10ReportIntegrationTest`, ...) |
| Frontend Unit/Types/Lint | `npm test` (tầng 2) | 133 đạt, 0 hỏng, 0 bỏ qua | 12,8s | `test:types` + `eslint` + `node --test` |
| Browser Auth/Quyền (`AC05`) | `npm test` (tầng 3) | 8 đạt, 0 hỏng, 0 bỏ qua | 28,5s | `Hm1BrowserBridge` + Chromium (`provider-bridge.spec.ts`, `hm2-provider.spec.ts`; `flaky=0`) |
| Playwright E2E (UI mock) | `npm --prefix src/fe run test:e2e` (chạy rời) | 180 đạt, 66 hỏng, 0 bỏ qua | 1111.0s | 180 ca màn hình thật đạt; 66 ca hỏng thuộc 5 spec mock cũ từ Sprint 0–1 trên `main` — xem [`docs/kiem-thu-hoi-quy-hm11.md`](docs/kiem-thu-hoi-quy-hm11.md) |
### Ghi nhận kiểm thử lịch sử

Trước khi tích hợp hồi quy HM11 từ main, hướng dẫn của nhánh bàn giao ghi `test:be` dùng PostgreSQL nhúng với schema `database/schema.sql`, tùy chọn `test.supabaseSchema=true`, cùng các lệnh FE riêng lẻ. Log PR #50 từng ghi lỗi `NoSuchMethodError` nếu thiếu `-Dcommons-lang3.version=3.18.0` và 13 lỗi nạp context của `PublicCampaignIntegrationTest`. Đây là ghi nhận lịch sử, không thay thế hướng dẫn `npm test` và kết quả hồi quy mới ở trên. Mục “Một lệnh chạy toàn bộ kiểm thử” trước đây chờ #12; phần hiện hành ở trên đã cung cấp lệnh. Nguồn chi tiết: [log PR #50](log-tac-tu/PR-50.md).
### Thử trên máy sạch

| Ngày | Commit | Mã người thử | Thời gian | Phản hồi |
|---|---|---|---|---|
| 03/12/2026 | 41c6984 | TN-01 | 13 phút | Giao diện và thao tác ổn, thông tin các ca và chức năng rõ ràng. Lỗi: phần đăng nhập hiện "Chưa tải được phiên" và không có nút đăng nhập. Môi trường: Windows 11, Node v24.15.0, Docker version 29.7.2. Hỗ trợ trong lúc thử: N02-D tải repo dưới dạng zip gửi cho TN-01 chạy thử vì repo người ngoài không được truy cập |
| 09/12/2026 | 7dc2376 | TN-02 | 14 phút | Đạt. Luồng hoạt động, phân quyền của app rõ ràng, giao diện ổn. Đạt cả hai điều kiện T1 ([phiếu thử](docs/ban-giao/phieu-thu-ac01-ac02.md) mục 1.2): `GET /api/v1/public/campaigns` trả HTTP 200 kèm JSON chiến dịch và mở được `http://localhost:5173/dang-nhap`. Môi trường: Windows 11, Node v24.15.0, Docker version 29.10.1. Hỗ trợ trong lúc thử: N02-D dùng tài khoản GitHub riêng để TN-02 có quyền `git clone` |

## Tài liệu bàn giao

- [Cẩm nang điều phối viên](docs/ban-giao/cam-nang-dieu-phoi-vien.md) — hướng dẫn thao tác thường ngày cho điều phối viên không chuyên IT và cách đo mốc dưới 3 phút.
- [Hồ sơ bàn giao](docs/ban-giao/ho-so-ban-giao.md) — địa chỉ hệ thống, phân quyền theo vai trò, xử lý sự cố, giới hạn, rủi ro thư viện, khung chi phí/backup-restore và đối chiếu mức tối thiểu môn học với MVP 7 tính năng.
- [Phiếu thử AC01–AC02](docs/ban-giao/phieu-thu-ac01-ac02.md) — cách tổ chức buổi thử máy sạch và đo tác vụ điều phối dưới 3 phút, cách ghi kết quả.
- [Backlog còn lại (Gói 6)](docs/ban-giao/backlog-con-lai.md) — các hạng mục mở và tồn đọng thực tế sau bàn giao.


## Quy trình của kho (Kho mẫu SE358)

Kho được tạo từ Kho mẫu SE358 trên GitHub Classroom, nằm trong tổ chức GitHub của lớp. Giảng viên khoá nhánh chính và bảo vệ thẻ nộp bài. Nhóm không tự đổi cấu hình kho.

## Cấu trúc kho

| Đường dẫn | Nội dung |
|---|---|
| `bao-cao/` | Sáu báo cáo bằng Markdown: `goi2-ke-hoach.md`, `goi3-sprint1.md`, `goi4-sprint2.md`, `goi5-sprint3.md`, `review-cheo.md`, `goi6-tong-ket.md`. Hình đặt trong `bao-cao/hinh/`. Bản PDF cùng tên là tuỳ chọn; bản Markdown là bản chấm. |
| `nhat-ky-quyet-dinh.md` | Sổ Nhật ký Quyết định (Sổ NKQĐ), có sẵn khuôn mục thường và khuôn mục xử lý phiếu sự cố. |
| `log-tac-tu/` | Log PR tác tử `PR-<số>.md` và log phiên tạo phiếu sự cố `phieu-dot<k>.md`. Khuôn trong `log-tac-tu/README.md`. |
| `phieu-su-co/` | Phiếu sự cố đã sinh, `dot<k>_N<xx>_SC-xx.md`. |
| `.se358/` | Bộ tác tử SE358. |
| `.github/`, `scripts/` | Mẫu hạng mục, mẫu PR, kiểm tra tự động. Không sửa. |
| Các thư mục khác | Mã nguồn sản phẩm. |

Bảng công việc là tab **Issues** của kho (kèm milestone `Sprint 1`, `Sprint 2`, `Sprint 3` và Project nếu nhóm muốn xem dạng bảng). Sổ Ước lượng sinh tự động từ hạng mục và PR, không lưu trong kho và không nhập tay.

Trong mọi tệp, PR và hạng mục, thành viên được gọi bằng mã (`N07-A`, `N07-B`…). Không ghi họ tên, MSSV hay email.

## Quy trình một hạng mục

1. **Tạo hạng mục** ở tab Issues bằng mẫu **Hạng mục**: câu chuyện người dùng, tiêu chí chấp nhận Cho trước – Khi – Thì, ước lượng giờ công ba số (thấp, khả năng nhất, cao), cách làm (`tác tử` hoặc `tay`), người phụ trách (mã, không bắt buộc). Gắn milestone của sprint. Ước lượng ghi khi tạo, không sửa về sau.
2. **Làm trên nhánh riêng**, mỗi hạng mục một nhánh. Tác tử chỉ làm việc trên nhánh này.
3. **Mở PR theo mẫu**: dòng ba thông tin, `Đóng #<số hạng mục>`, các dòng số liệu thực tế. PR tác tử thêm tệp `log-tac-tu/PR-<số PR>.md` trong chính PR đó. Kiểm tra `kiem-pr` chạy mỗi khi mở, sửa mô tả hoặc đẩy thêm commit; chưa đạt thì không merge được.
4. **Review**: một thành viên khác người điều khiển đọc diff, chạy thử và duyệt PR.
5. **Người merge** PR sau khi có duyệt và `kiem-pr` đạt.
6. **Nghiệm thu**: Chủ sản phẩm kiểm theo tiêu chí chấp nhận rồi đóng hạng mục. Thời điểm đóng hạng mục được dùng để tính velocity và cycle time.

Làm lại sau khi đã merge thì mở PR mới ghi `Đóng #` cùng hạng mục; số liệu các PR được cộng dồn.

**PR tài liệu.** PR chỉ sửa tệp trong `bao-cao/`, `phieu-su-co/`, `nhat-ky-quyet-dinh.md`, `log-tac-tu/phieu-dot<k>.md` hoặc tệp `.md` ở gốc kho chỉ cần dòng ba thông tin, không cần `Đóng #` và các dòng số liệu. `kiem-pr` tự nhận ra loại PR này theo danh sách tệp thay đổi và ghi "PR tài liệu" ở trang tóm tắt. Nếu PR tài liệu có dùng tác tử (ví dụ PR đưa phiếu sự cố vào kho), PR phải chứa log `log-tac-tu/phieu-dot<k>.md` hoặc `log-tac-tu/PR-<số>.md`. PR tài liệu không được tính vào Sổ Ước lượng và sáu con số.

## Ba quy tắc quản trị tác tử

1. **Tác tử không được merge.** Mọi thay đổi vào nhánh chính phải do người merge, sau khi đã được một thành viên khác (không phải người điều khiển phiên tác tử đó) review.
2. **Mỗi PR phải ghi rõ ba thông tin**: công cụ tác tử đã dùng, mã người điều khiển và mã người review (ví dụ `Tác tử: <tên công cụ> · Điều khiển: N07-B · Review: N07-A`). PR không dùng tác tử ghi `Tác tử: không`.
3. **Tác tử chỉ làm việc trên nhánh riêng và không được truy cập hạ tầng thật**: không giữ khoá triển khai, không có quyền ghi vào cơ sở dữ liệu thật; việc triển khai do người thực hiện.

**Chế tài**: vi phạm quy tắc 1 ⇒ **tiêu chí 1 của mốc sprint tương ứng = 0**. Vi phạm quy tắc 2 hoặc 3 ⇒ trừ ở tiêu chí 1 theo mức độ.

## Phiếu sự cố

Tác tử mô phỏng sự cố (tác tử 1 trong `.se358/`) là **bắt buộc ở cả ba đợt**. Đầu tuần 5, 7, 9, giảng viên công bố mã đợt; trong tuần đó nhóm chạy tác tử 1 với mã nhóm và mã đợt, lưu phiếu và log, rồi ghi phần xử lý thành một mục Sổ NKQĐ. Chi tiết trong `phieu-su-co/README.md`.

## Nộp bài

Nộp một gói là gắn thẻ trên nhánh chính và đẩy thẻ lên kho trước 23h59 ngày hạn. Tài liệu của gói phải được merge vào nhánh chính trước khi gắn thẻ.

```bash
git checkout main && git pull
git tag goi-3 && git push origin goi-3
```

Tên thẻ: `goi-2`, `goi-3`, `goi-4`, `goi-5`, `goi-6`; Báo cáo review chéo gắn thẻ `review-cheo`. Thẻ đã đẩy không xoá hay dời được, vì vậy chỉ gắn thẻ khi gói đã sẵn sàng. Giảng viên lấy bài theo mã commit mà thẻ trỏ tới lúc hạn.

## Kết quả kiểm gói và sáu con số

Khi đẩy thẻ, kiểm tra `kiem-goi` chạy tự động. Muốn kiểm trước khi gắn thẻ: tab **Actions** → **kiem-goi** → **Run workflow** → chọn gói.

Xem kết quả: tab **Actions** → chọn lần chạy → **Summary**. Trang tóm tắt có bảng đạt/chưa đạt (tệp báo cáo đúng tên và đã điền, số mục Sổ NKQĐ, phiếu sự cố và log ở Gói 3, 4, 5, không có email trong tệp, có ít nhất một hạng mục ở Gói 2–6) và sáu con số của sprint tương ứng (Gói 3: Sprint 1, Gói 4: Sprint 2, Gói 5: Sprint 3). Chép sáu con số vào báo cáo sprint và bình luận.

Mục **Cảnh báo** không làm gói bị đánh trượt nhưng cần xem lại: dãy tám chữ số giống MSSV (số tiền ghi kèm `đ`, `đồng`, `VND`, `triệu` hoặc có dấu phân cách thì không bị báo) và hạng mục chưa gắn milestone.

Sổ Ước lượng (`so-uoc-luong.csv`) tải ở mục **Artifacts** cuối trang tóm tắt.

Kết quả kiểm gói là kiểm thủ tục, không phải điểm. Lần chạy có mục chưa đạt hiện dấu đỏ; thẻ vẫn được ghi nhận là đã nộp.
