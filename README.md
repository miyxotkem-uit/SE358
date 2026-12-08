# Cổng thông tin chiến dịch tình nguyện mùa hè (N02 · ĐT-E3)

Ứng dụng web giúp điều phối viên công bố chiến dịch và ca, tình nguyện viên tra cứu và đăng ký ca có giới hạn chỗ, nhà tài trợ xem số liệu đã công bố. Phạm vi và kế hoạch: [`bao-cao/goi2-ke-hoach.md`](bao-cao/goi2-ke-hoach.md).

| Thành phần | Công nghệ | Thư mục |
|---|---|---|
| Giao diện | React, TypeScript, Vite, Tailwind CSS | `src/fe` |
| API nghiệp vụ | Java 21, Spring Boot 3.3, Spring JDBC, Flyway | `src/be` |
| Cơ sở dữ liệu | PostgreSQL 16 (Docker khi chạy cục bộ; Supabase khi triển khai) | `src/be/src/main/resources/db/migration`, `database/` |

Trạng thái hiện tại: khung Sprint 0. Các tính năng F01–F07 được tích hợp dần từ Sprint 1.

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
> - Tại mốc Sprint 0, giao diện ở `http://localhost:5173` là trang khung tĩnh (`Cổng thông tin tình nguyện` với hai nút `Xem chiến dịch` và `Đăng nhập`); việc nối luồng giao diện với API thuộc Sprint 1.

Không cần tạo tệp `.env` để chạy cục bộ: `docker-compose.yml` dùng giá trị mặc định (DB `summer_campaign_db`, người dùng `postgres`, cổng máy `5436`). Muốn đổi thì chép `.env.example` thành `.env` và sửa các biến `POSTGRES_*`. Không đưa khoá thật vào kho.

Dừng: `docker compose down`. Xoá cả dữ liệu để chạy lại từ đầu: `docker compose down -v`.

### Các endpoint API ở khung Sprint 0

| Nhóm | Phương thức & Đường dẫn | Mô tả |
|---|---|---|
| Cổng công khai | `GET /api/v1/public/campaigns` | Danh sách chiến dịch đã công bố (`PUBLISHED`) |
| Cổng công khai | `GET /api/v1/public/campaigns/{id}` | Chi tiết chiến dịch công khai và danh sách ca (`shifts`) |
| Cổng công khai | `GET /api/v1/public/campaigns/{id}/reports` | Danh sách báo cáo/snapshot công khai cho nhà tài trợ |
| Hồ sơ cá nhân | `GET /api/v1/me`, `POST /api/v1/me/onboarding` | Xem và hoàn tất hồ sơ người dùng (header `X-User-Id`) |
| Đăng ký ca | `GET /api/v1/me/registrations`, `POST /api/v1/shifts/{id}/registrations`, `POST /api/v1/registrations/{id}/cancel` | Xem lịch cá nhân, đăng ký giữ chỗ (hỗ trợ `Idempotency-Key`), hủy đăng ký |
| Điểm danh & Báo cáo | `GET /api/v1/shifts/{id}/attendance`, `PUT /api/v1/registrations/{id}/attendance`, `POST /api/v1/shifts/{id}/attendance/close`, `POST /api/v1/shifts/{id}/attendance/reopen`, `GET /api/v1/campaigns/{id}/report` | Khung API điểm danh theo ca và báo cáo chiến dịch |

### Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Cổng 5436, 8080 hoặc 5173 đang bận | Tắt chương trình đang dùng cổng, hoặc đổi `POSTGRES_PORT` trong `.env` |
| `docker compose` báo không kết nối được daemon (`open //./pipe/dockerDesktopLinuxEngine`) | Mở ứng dụng **Docker Desktop**, chờ trạng thái *Engine running* rồi chạy lại lệnh |
| Backend dừng ngay sau khi bật hoặc `Restarting (1)` | Xem `docker compose logs backend`; chạy `docker compose down -v && docker compose up -d --build` để xoá volume cũ và khởi tạo lại |
| Mở `http://localhost:8080/` báo `HTTP 500 (No static resource .)` | Bình thường: Backend không phục vụ trang tĩnh ở `/`, hãy mở `http://localhost:8080/api/v1/public/campaigns` hoặc giao diện ở `http://localhost:5173` |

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
  1. **Backend PostgreSQL (`EmbeddedPostgres` + Flyway `V1–V10` + `supabaseSchema=true`):** toàn bộ test tích hợp, phân quyền và cạnh tranh đa luồng `T01–T18`.
  2. **Frontend Unit/Types/Lint:** `tsc` (`test:types`), `eslint` (`lint`) và `node --test`.
  3. **Browser Auth/Quyền (`AC05`):** khởi chạy `Hm1BrowserBridge` (cầu nối loopback Supabase PKCE/JWKS + API Java) và chạy Chromium thật với `playwright.provider.config.ts`.
- Bộ Playwright E2E giao diện mock (`npm --prefix src/fe run test:e2e`) được tách khỏi `npm test` do 5 tệp spec mock cũ từ Sprint 0–1 trên `main` còn hỏng sẵn (lệch placeholder/chiều cao header/`HM2_PREVIEW=1`), xem phân tích chi tiết tại [`docs/kiem-thu-hoi-quy-hm11.md`](docs/kiem-thu-hoi-quy-hm11.md).

**Kết quả thực chứng trên nhánh ứng viên (`test/hm11-hoi-quy`):**

| Bộ kiểm thử | Lệnh chạy | Kết quả | Thời gian | Ghi chú |
|---|---|---|---|---|
| Backend PostgreSQL | `npm test` (tầng 1) | 93 đạt, 0 hỏng, 0 bỏ qua | 176.7s | 13 suites (`Hm11RegressionIntegrationTest`, `RegistrationRaceIntegrationTest`, `Hm8ParticipationTest`, `Hm9AttendanceIntegrationTest`, `Hm10ReportIntegrationTest`, ...) |
| Frontend Unit/Types/Lint | `npm test` (tầng 2) | 123 đạt, 0 hỏng, 0 bỏ qua | 15.7s | `test:types` + `eslint` + `node --test` |
| Browser Auth/Quyền (`AC05`) | `npm test` (tầng 3) | 8 đạt, 0 hỏng, 0 bỏ qua | 40.5s | `Hm1BrowserBridge` + Chromium (`provider-bridge.spec.ts`, `hm2-provider.spec.ts`; `flaky=0`) |
| Playwright E2E (UI mock) | `npm --prefix src/fe run test:e2e` (chạy rời) | 180 đạt, 66 hỏng, 0 bỏ qua | 1111.0s | 180 ca màn hình thật đạt; 66 ca hỏng thuộc 5 spec mock cũ từ Sprint 0–1 trên `main` — xem [`docs/kiem-thu-hoi-quy-hm11.md`](docs/kiem-thu-hoi-quy-hm11.md) |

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
