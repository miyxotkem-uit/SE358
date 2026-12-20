# Hồ sơ bàn giao hệ thống (Gói 6 · #13)

Hồ sơ tổng hợp thông tin vận hành, phân quyền, xử lý sự cố, giới hạn kỹ thuật, rủi ro thư viện, khung chi phí/sao lưu và đối chiếu hoàn thành cho **Cổng thông tin chiến dịch tình nguyện mùa hè (N02 · ĐT-E3)**.

---

## 1. Địa chỉ hệ thống

### Môi trường triển khai (Supabase / Azure; Render là dự toán)

- **Địa chỉ giao diện triển khai (Production/Staging FE):** chưa có (không có URL triển khai thật trong kho mã nguồn).
- **Backend API triển khai:** N02-A xác nhận nền tảng backend là **Azure**, Azure/API phát sinh **0 đ trong kỳ xác nhận** ([nguồn PR #72](https://github.com/uit-se358-2026-hk1/se358-N02/pull/72#issuecomment-7490652077)). URL triển khai chưa được xác nhận trong hồ sơ. Render Starter là dự toán Gói 2; E chưa xác nhận có service Render hay chưa.
- **Dự án Supabase (Auth + PostgreSQL):** project phát triển từng dùng cho HM1–HM4 vẫn còn và dùng gói Free (xem mục 5).
- **Người giữ tài khoản hạ tầng sau bàn giao:** Chưa có người nhận (AC03 chốt ngày 08/12, chi tiết ở mục 5).

### Môi trường chạy cục bộ (`docker-compose.yml` & Vite)

| Thành phần | Địa chỉ / Cổng mặc định | Ghi chú từ cấu hình kho |
|---|---|---|
| Giao diện web (Vite dev) | `http://localhost:5173` (hoặc `http://127.0.0.1:5173`) | Proxy `/api` trỏ tới `http://127.0.0.1:8080` (`src/fe/vite.config.ts`) |
| Giao diện E2E (Playwright) | `http://127.0.0.1:5188` | Dùng khi chạy `npm run test:e2e` với mock auth (`src/fe/playwright.config.ts`) |
| Backend API (Spring Boot) | `http://localhost:8080/api/v1/...` | Kiểm tra nhanh: `GET http://localhost:8080/api/v1/public/campaigns`; mở `/` trả `HTTP 500` vì không phục vụ trang tĩnh |
| PostgreSQL 16 (Docker) | `localhost:5436` (DB `summer_campaign_db`) | Đổi qua biến `POSTGRES_PORT` (`docker-compose.yml`, `.env.example`) |

Các nhóm đường dẫn chính trên giao diện (`src/fe/src/routes/paths.ts`):
- **Công khai:** `/`, `/chien-dich`, `/chien-dich/:campaignId`, `/chien-dich/:campaignId/bao-cao`
- **Tài khoản & TNV:** `/dang-nhap`, `/dang-ky`, `/xac-thuc-email`, `/tai-khoan/callback`, `/quen-mat-khau`, `/dat-lai-mat-khau`, `/chien-dich/:campaignId/ca/:shiftId/dang-ky`, `/lich-ca-nhan`
- **Khu điều phối:** `/dieu-phoi/chien-dich`, `/dieu-phoi/phan-quyen`, `/dieu-phoi/chien-dich/:campaignId`, `/dieu-phoi/chien-dich/:campaignId/chinh-sua`, `/dieu-phoi/chien-dich/:campaignId/hoat-dong`, `/dieu-phoi/chien-dich/:campaignId/ca`, `/dieu-phoi/chien-dich/:campaignId/dang-ky`, `/dieu-phoi/chien-dich/:campaignId/ca/:shiftId/diem-danh`, `/dieu-phoi/chien-dich/:campaignId/bao-cao`

---

## 2. Quyền tài khoản theo vai trò

Backend xác thực bằng JWT của Supabase Auth và luôn đối chiếu `role`, `status` và phân công hiện hành trực tiếp trong PostgreSQL ở mỗi yêu cầu — không tin `role` trong JWT metadata hay dữ liệu quyền do client tự gửi (`PermissionService.java`, `AccessService.java`, `SecurityConfig.java`). Trên frontend, `management-access.ts`, `navigation.ts` và `PermissionGate.tsx` chỉ hiển thị/chặn giao diện theo `/api/v1/coordinator/permissions/context`.

| Vai trò & Trạng thái | Phạm vi đường dẫn & chức năng được phép | Phạm vi bị chặn / Ràng buộc bảo vệ |
|---|---|---|
| **Khách vãng lai** (chưa đăng nhập) | - `GET /api/v1/public/**`: xem danh sách/chi tiết chiến dịch `PUBLISHED` hoặc `CLOSED`, xem snapshot báo cáo `PUBLISHED` (`/chien-dich/:campaignId/bao-cao`). | - Không xem được chiến dịch `DRAFT`, báo cáo `DRAFT`/`WITHDRAWN`, hồ sơ cá nhân hay danh sách đăng ký.<br>- Vào `/dieu-phoi/...` bị `ManagementGuard` chuyển về `/dang-nhap`; vào `/dieu-phoi/phan-quyen` bị `PermissionGate` chặn. |
| **Tình nguyện viên** (`VOLUNTEER`, `ACTIVE`) *(mặc định khi tự đăng ký)* | - Xem/sửa hồ sơ cá nhân (`GET/PUT /api/v1/me`, `POST /api/v1/me/onboarding`).<br>- Đăng ký ca, xem `/lich-ca-nhan`, đổi ca cùng chiến dịch, hủy đăng ký trước hạn (`ParticipationController.java`).<br>- Đọc `GET /api/v1/coordinator/permissions/context` (`createCampaign=false`, `managedCampaignIds=[]`). | - Bị trả `403 FORBIDDEN` khi gọi mọi API khu điều phối, điểm danh, danh sách đăng ký điều phối, báo cáo nội bộ và phân quyền.<br>- Trên FE không thấy mục điều phối và bị `managementAccess` / `PermissionGate` chặn. |
| **Điều phối viên** (`COORDINATOR`, `ACTIVE`) | - Toàn bộ quyền người dùng `ACTIVE` cá nhân.<br>- Tạo chiến dịch mới (`createCampaign=true` theo quyết định L-06; `CoordinatorCampaignRepository.createCampaign` tự thêm phân công cho chính người tạo).<br>- Trong các chiến dịch được phân công (`coordinator_assignments`): xem/sửa chiến dịch, tạo/sửa hoạt động, tạo/sửa/hủy ca, công bố/đóng nhận đăng ký, xem/xuất danh sách đăng ký, điểm danh/chốt/mở lại điểm danh, xem/tạo nháp/công bố/thu hồi báo cáo. | - Truy cập chiến dịch không có trong `coordinator_assignments` bị `AccessService.campaign` chặn `403 FORBIDDEN`.<br>- Không truy cập được `/dieu-phoi/phan-quyen` và các API `snapshot`, đổi vai trò, khóa tài khoản, giao/thu hồi phân công (`AccessService.primary()`). |
| **Điều phối viên chính** (`PRIMARY_COORDINATOR`, `ACTIVE`) | - Toàn quyền quản lý nghiệp vụ trên **tất cả** chiến dịch (không cần phân công từng chiến dịch).<br>- Quản trị điều phối tại `/dieu-phoi/phan-quyen`: xem `snapshot` toàn hệ thống, đổi vai trò (`VOLUNTEER` / `COORDINATOR` / `PRIMARY_COORDINATOR`), tạm khóa/kích hoạt tài khoản (`ACTIVE` / `INACTIVE`), giao và thu hồi phân công cho `COORDINATOR` đang `ACTIVE`. | - **Bảo vệ người cuối cùng (`LAST_PRIMARY`):** không thể hạ vai trò hoặc tạm khóa người `PRIMARY_COORDINATOR` `ACTIVE` cuối cùng (khóa advisory `35801` + kiểm tra lại trong transaction).<br>- Đổi vai trò khác `COORDINATOR` hoặc đặt `INACTIVE` tự động xóa mọi phân công hiện tại; kích hoạt lại không tự khôi phục phân công cũ. |
| **Tài khoản tạm khóa** (`INACTIVE`, mọi vai trò) | - Không có quyền nghiệp vụ; chỉ đăng xuất khỏi phiên hiện tại ở phía Supabase Auth. | - `AccessService.current()` trả `403 ACCOUNT_INACTIVE` ở mọi API cần xác thực, có hiệu lực từ yêu cầu kế tiếp ngay cả khi JWT cũ chưa hết hạn. |

*(Nguồn: `src/be/.../service/PermissionService.java`, `src/be/.../security/AccessService.java`, `src/be/.../config/SecurityConfig.java`, `src/be/.../repository/CoordinatorCampaignRepository.java`, `src/be/.../controller/*`, `src/fe/src/features/campaign-management/management-access.ts`, `src/fe/src/features/permissions/navigation.ts`, `src/fe/src/features/permissions/PermissionGate.tsx`.)*

---

## 3. Xử lý sự cố thường gặp

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lý | Nguồn |
|---|---|---|---|
| Cổng `5436`, `8080` hoặc `5173` đang bận | Có dịch vụ khác trên máy đang dùng cổng | Tắt dịch vụ chiếm cổng, hoặc đổi `POSTGRES_PORT` trong `.env` / đổi cổng backend theo mục *Đổi cổng backend 8080* trong `README.md` | `README.md` |
| `docker compose` báo lỗi không kết nối daemon (`dockerDesktopLinuxEngine`) | Docker Desktop chưa khởi động | Mở **Docker Desktop**, chờ trạng thái *Engine running* rồi chạy lại | `README.md` |
| Container `backend` dừng ngay hoặc `Restarting (1)` | Lỗi khởi tạo DB/volume cũ | Xem `docker compose logs backend`; nếu cần tạo lại từ đầu chạy `docker compose down -v && docker compose up -d --build` | `README.md` |
| Mở `http://localhost:8080/` báo `HTTP 500 (No static resource .)` | Backend chỉ phục vụ API `/api/v1/...` | Mở `http://localhost:8080/api/v1/public/campaigns` để kiểm tra API, hoặc mở giao diện ở `http://localhost:5173` | `README.md` |
| Liên kết xác thực email / đặt lại mật khẩu báo `otp_expired` hoặc `flow_state_expired` | Mở link khác origin (`localhost` vs `127.0.0.1`) hoặc mất PKCE verifier | Mở liên kết trên đúng trình duyệt/origin đã yêu cầu; hoặc đăng nhập lại bằng email/mật khẩu, hay yêu cầu liên kết đặt lại mật khẩu mới | `docs/HM1-INTEGRATION.md`, `LoginPage.tsx` |
| Sau đăng nhập báo `PROFILE_NOT_FOUND` | Chưa có bản ghi trong `profiles` khớp `auth.users` | Kiểm tra trigger đồng bộ hồ sơ (migration V3) trên PostgreSQL Supabase | `AccessService.java`, `docs/HM1-INTEGRATION.md` |
| Tài khoản báo `ACCOUNT_INACTIVE` | Tài khoản đã bị tạm khóa | Liên hệ Điều phối viên chính kiểm tra và kích hoạt lại tại `/dieu-phoi/phan-quyen` | `AccessService.java`, `PermissionsPage.tsx` |
| Điều phối viên bấm **Lưu nháp** tưởng đã công bố, hoặc không thấy nút công bố | Hiểu nhầm trạng thái F02 | Chiến dịch `Nháp – tình nguyện viên chưa thấy` cần đủ **Hoạt động** + **Ca tình nguyện** hợp lệ chưa bắt đầu, sau đó bấm **`Xem trước & công bố`** ngay trên trang chiến dịch; **`Đóng nhận đăng ký`** chỉ chặn đăng ký mới | `phieu-su-co/dot1_N02_SC-08.md`, `CampaignPage.tsx` |
| Gặp lỗi `STALE_VERSION` / `STALE` hoặc mất mạng khi gửi lệnh | Có người khác vừa cập nhật hoặc mất phản hồi HTTP | Bấm **`Tải bản mới`** / **`Tải trạng thái mới`** nếu xung đột phiên bản; bấm **`Kiểm tra kết quả`** / **`Gửi lại cùng thao tác`** nếu chưa rõ kết quả (giữ nguyên `Idempotency-Key`) | `CampaignPage.tsx`, `LifecyclePage.tsx`, `PermissionsPage.tsx` |
| Danh sách chiến dịch (công khai hoặc khu điều phối) trả `HTTP 500`, log backend có `relation "campaign_images" does not exist` | CSDL đích chưa chạy migration `V8__campaign_images.sql` (PR #77); backend không tự chạy migration (`flyway.enabled: false`) | Người phụ trách kỹ thuật chạy `database/migrations/V8__campaign_images.sql` một lần trên CSDL đó (Supabase: SQL Editor). Docker cục bộ dựng mới từ `schema.sql` đã có bảng; volume cũ thì dựng lại | `database/migrations/V8__campaign_images.sql`, PR #77 |
| Chạy test BE báo `NoSuchMethodError` ở `commons-compress` | Xung đột phụ thuộc của `embedded-postgres` | Từ PR #68, `src/be/pom.xml` đã ghim `commons-lang3` 3.18.0 nên `npm test` không cần thêm gì; chỉ khi chạy `mvn` trên commit cũ hơn mới phải thêm `-Dcommons-lang3.version=3.18.0` | `docs/bien-ban-kiem-lai-7-ac02.md`, `log-tac-tu/PR-50.md` |

---

## 4. Giới hạn đã biết

1. **Ảnh chiến dịch (PR #77):** mỗi chiến dịch một ảnh, chỉ nhận JPEG/PNG/WebP tối đa 1 MB, lưu trong bảng `campaign_images` của CSDL. Ảnh công khai chỉ hiện khi chiến dịch đã công bố hoặc đã đóng, và được trình duyệt/bộ đệm giữ tối đa **1 giờ** (`Cache-Control: public, max-age=3600`): sau khi xóa hoặc thay ảnh, địa chỉ ảnh cũ có thể vẫn trả ảnh cũ trong khoảng đó; trang công khai dùng địa chỉ mới (`?v=<thời điểm lưu>`) nên hiện ảnh mới ngay.
2. **Giới hạn xuất danh sách đăng ký (HM7):** `CoordinatorRegistrationsService.java` giới hạn tối đa `200` dòng mỗi lần truy vấn/xuất (`EXPORT_LIMIT = 200`); chiến dịch đông hơn 200 lượt phải lọc từng ca.
3. **Cấu hình đổi cổng còn viết cứng một phần:** `docker-compose.yml` viết cứng `"8080:8080"`; `src/fe/vite.config.ts` viết cứng proxy `/api` tới `http://127.0.0.1:8080`; `src/fe/src/features/campaigns/services/http-catalog-service.ts` fallback về `http://localhost:8080/api/v1` khi `VITE_API_BASE_URL` trống.
4. **Chế độ kiểm thử backend và hồi quy:** `PublicCampaignAggregateIntegrationTest` và `RegistrationRaceIntegrationTest` bị bỏ qua nếu thiếu `-Dtest.supabaseSchema=true`; trên `main` từng ghi nhận cần `-Dcommons-lang3.version=3.18.0` để tránh `NoSuchMethodError` và có 13 lỗi nạp context ở `PublicCampaignIntegrationTest` (`log-tac-tu/PR-50.md`). Từ PR #68 (`#12`), `npm test` chạy một lệnh và đã gồm các cờ này; `PublicCampaignIntegrationTest` đạt 13/13 (README mục kiểm thử).
5. **Thu hồi JWT và xóa dữ liệu dây chuyền:** thu hồi quyền/tạm khóa tài khoản có hiệu lực ở request API tiếp theo nhưng không tự hủy JWT đang còn hạn ở Supabase Auth; dữ liệu chiến dịch/ca/đăng ký dùng trạng thái hủy/thu hồi thay vì xóa dây chuyền (`database/DATABASE.md`).
6. **Ngoài phạm vi ĐT-E3 (`bao-cao/goi2-ke-hoach.md`):** không bao gồm quyên góp/thanh toán trực tuyến, chứng nhận điện tử, danh sách chờ, điểm danh QR, SMS/email hàng loạt, ứng dụng di động, tuyển chọn nhiều vòng.

### Kết quả kiểm thử ngày 2026-12-01

Chạy trên nhánh `docs/hm12-ban-giao` tại commit `47e1d7c` (chỉ thêm tài liệu so với `main` `bdf7113`, không đổi mã). Đây là lần chạy riêng của N02-E, chưa phải lệnh chung của `#12`.

| Bộ kiểm thử | Lệnh | Môi trường | Kết quả |
|---|---|---|---|
| FE đơn vị | `npm --prefix src/fe test` | Node trên máy, sau `npm --prefix src/fe ci` | 123 ca: 123 đạt, 0 hỏng, 0 bỏ qua |
| FE build | `npm run fe:build` | Như trên | Đạt; cảnh báo một chunk lớn hơn 500 kB |
| E2E (Playwright, chromium, 3 viewport) | `npm run test:e2e` (sau `npx playwright install chromium`) | Vite `127.0.0.1:5188`, auth mock | 181 đạt, thoát mã 0, 18,2 phút. Dòng tổng hợp số bỏ qua/flaky bị cắt khi lưu log; cần chạy lại để ghi đủ |
| BE | `mvn -B test -Dtest.supabaseSchema=true -Dcommons-lang3.version=3.18.0` | Docker `maven:3.9-eclipse-temurin-21`, PostgreSQL nhúng | 83 ca: 70 đạt, 13 lỗi, 0 bỏ qua (`BUILD FAILURE`). Lỗi thấy được đều ở `PublicCampaignIntegrationTest`, cùng số lượng với ghi nhận trong `log-tac-tu/PR-50.md`; chưa xác minh nguyên nhân gốc |

---

## 5. Chi phí, giới hạn, người thanh toán và đầu mối hỗ trợ

Cập nhật AC03 ngày 08/12/2026 theo xác nhận của [N02-E tại PR #74](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74#issuecomment-7486223593) và [N02-A tại PR #72](https://github.com/uit-se358-2026-hk1/se358-N02/pull/72#issuecomment-7490652077). N02-A phụ trách vận hành/chi phí; N02-C tổng hợp thông tin và theo dõi R-10. Các trách nhiệm sau bàn giao chưa có xác nhận người nhận không tự gán cho người cung cấp số liệu.

| Dịch vụ | Dự toán Gói 2 | Thực dùng, thực chi và giới hạn | Người giữ tài khoản / thanh toán / hỗ trợ sau bàn giao |
|---|---|---|---|
| Supabase (Auth + PostgreSQL) | Pro, 25 USD/tháng (650.000 đ) | E xác nhận project phát triển vẫn còn, gói **Free**, chưa phát sinh phí, chưa có hóa đơn. Hạn mức DB, lưu trữ, băng thông, Auth/email và sao lưu trên project thực chưa được đối chiếu trong hồ sơ. | Chưa có người nhận (E xác nhận) |
| Azure (backend) và API | Không thuộc cặp dự toán Supabase Pro + Render Starter | A xác nhận nhóm dùng Azure cho backend; **Azure và API đều 0 đ trong kỳ A xác nhận**. Chưa xác nhận tên gói, kỳ phí cụ thể, hạn mức, URL triển khai hoặc chi phí tương lai. | Chưa xác nhận người nhận; việc A cung cấp số liệu không đồng nghĩa A đã nhận các vai trò này |
| Render (phương án hosting trong kế hoạch) | Starter, 7 USD/tháng (182.000 đ) | **Dự toán**, không cộng vào thực chi Azure. E chưa có thông tin service Render đã được tạo hay chưa; chưa xác nhận gói thực dùng, thực chi hoặc hạn mức. | Chưa có người nhận (E xác nhận) |

- **Chi phí so với S4:** mục tiêu là tổng hóa đơn tháng **dưới 1.000.000 đ/tháng**. Dự toán lịch sử ngày 19/10/2026 là Supabase Pro + Render Starter = **32 USD/tháng ≈ 832.000 đ**, tỷ giá giả định 26.000 đ/USD, chưa gồm tên miền/phát sinh. Thực chi được xác nhận hiện có: Supabase Free chưa phát sinh phí; Azure/API 0 đ trong kỳ A xác nhận. Không cộng 832.000 đ dự toán vào thực chi, không suy từ các khoản 0 đ ra tổng chi phí vận hành đầy đủ hoặc mọi tháng sau đều 0 đ. Cần chốt cùng kỳ, chi phí khác và chứng từ trước khi kết luận S4. Nguồn: [`bao-cao/goi2-ke-hoach.md`](../../bao-cao/goi2-ke-hoach.md), mục 1.4/S4.
- **Kịch bản SC-04:** dự toán Supabase Pro tăng gấp đôi trong mô phỏng dẫn tới 1.482.000 đ/tháng, vượt mốc S4 482.000 đ. [QĐ-05 tại PR #78](https://github.com/uit-se358-2026-hk1/se358-N02/pull/78) chọn B1 và quy định điều kiện chuyển. Đây là kịch bản dự toán, không phải hóa đơn hoặc thông báo tăng giá thật của project Free/Azure đang dùng.
- **Kỳ phí, hạn mức và chứng từ:** N02-A phối hợp người giữ nền tảng đối chiếu ngày kiểm, gói, kỳ phí, khoản phát sinh và chứng từ khi có; N02-C cập nhật bảng và R-10. Chưa xác nhận người nhận thanh toán sau bàn giao cho từng nền tảng. Không công khai khóa, thông tin thẻ hoặc chứng từ chứa dữ liệu cá nhân.
- **Hỗ trợ sau bàn giao:** cần mã người nhận, vai trò và loại kênh liên hệ; hiện Supabase/Render chưa có người nhận, Azure/API chưa xác nhận. Chưa có cam kết thời gian phản hồi.
- **Phạm vi AC04:** [run Actions 47335308214](https://github.com/uit-se358-2026-hk1/se358-N02/actions/runs/47335308214) là kết quả backup/restore PostgreSQL 16 trên Docker, không phải kết quả khôi phục project Supabase. Câu “chưa có project” trong trao đổi diễn tập không mô tả tình trạng toàn nhóm; E đã đính chính project phát triển vẫn còn.

---

## 6. Diễn tập backup/restore PostgreSQL (#13 AC04)

N02-A chạy ngày 04/12/2026 lúc 19:33 (UTC+7), khoảng 17 giây từ lúc bắt đầu bước Compose đến khi dọn database đích. Dịch vụ postgres của Docker Compose dùng dữ liệu thử trên runner Ubuntu tách biệt, PostgreSQL 16.16 Alpine, schema nguyên bản từ main `a7e2315`, có extension `uuid-ossp`. Thêm một snapshot DRAFT khi bảng còn trống. [Lệnh và log chạy thực tế](https://github.com/uit-se358-2026-hk1/se358-N02/actions/runs/47335308214/job/145049039771).

| Thao tác trong container summer-campaign-postgres | Mã thoát |
|---|---:|
| `pg_dump -U postgres -d summer_campaign_db -Fc -f /tmp/ac04.dump` | 0 |
| `createdb -U postgres summer_campaign_restore` | 0 |
| `pg_restore -U postgres -d summer_campaign_restore --exit-on-error /tmp/ac04.dump` | 0 |
| `diff -u before.txt after.txt` (trên runner) | 0 |
| `dropdb -U postgres summer_campaign_restore` | 0 |

Bản dump có 72.815 byte, SHA-256 `4453f52e3ed74ee9651ad2e78ecad8df8091cd50983e6582d365348b3e092242`. Kho chỉ lưu số liệu đối chiếu. [SQL đếm và băm](ac04-kiem-tra.sql) chạy trên nguồn trước backup và trên database mới sau restore.

| Bảng | Hàng trước | Hàng sau | MD5 trước và sau (trùng nhau) |
|---|---:|---:|---|
| attendances | 2 | 2 | `573250e9cdfb288f1766738d3e8e83f0` |
| campaigns | 3 | 3 | `a6baf5d3e6eb2e4fc3e42ba2b107ba4c` |
| registrations | 2 | 2 | `f6ba1ec5a0a3f2f71d6fbb2c1e68e735` |
| report_snapshots | 1 | 1 | `3a16f32a90be113353f8470e67f780bd` |
| shifts | 3 | 3 | `fc0345961c870fb756f83b26d370bd37` |

Phạm vi đã kiểm là PostgreSQL 16 trong Docker với dữ liệu thử. Việc khôi phục trên Supabase thật cần diễn tập riêng bằng backup của nền tảng hoặc pg_dump qua kết nối được cấp. Người tiếp nhận vận hành lâu dài: chưa có người nhận.

[Lần 1 ngày 03/12](ac04-ket-qua.json) chưa đạt yêu cầu bàn giao vì dùng PostgreSQL 14 và sao lưu vật lý. Khi bắt đầu lần 2 trên Windows, Docker Desktop ghi `engine linux/wsl failed to start: checking preconditions: Virtual Machine Platform not enabled`. Lượt thành công nêu trên chạy bằng cùng Docker Compose trên GitHub Actions.

---

## 7. Rủi ro thư viện

Kết quả chạy `npm audit` trong `src/fe` (ngày `2026-12-01`):
- **Tổng số cảnh báo ở `src/fe`:** `25` lỗ hổng (`1` critical, `9` high, `15` moderate).
- **Trọng tâm thư viện xuất Excel (`xlsx`):**
  - Phiên bản đang khóa cứng trong `src/fe/package.json`: `xlsx` `0.18.5`, mức độ `high`.
  - Hai khuyến cáo liên quan: `GHSA-4r6h-8v6p-xvw6` (*Prototype Pollution*, ảnh hưởng `< 0.19.3`) và `GHSA-5pgg-2g8v-p4x9` (*ReDoS*, ảnh hưởng `< 0.20.2`).
  - Trạng thái khắc phục: `fixAvailable: false` — phiên bản mới nhất trên npm registry vẫn là `0.18.5`, các bản đã vá chưa được phát hành trên npm.
- **Biện pháp giảm thiểu hiện tại (`src/fe/src/lib/xlsx-export.ts`, rủi ro `R-07`):** hệ thống **chỉ dùng `xlsx` ở chiều ghi/xuất tệp** trên trình duyệt (`write`), không nhận hay đọc tệp `.xlsx` do người dùng tải lên; toàn bộ ô văn bản ghi theo kiểu chuỗi `t: "s"` và không gán công thức `f` để chặn CSV/formula injection.
- **Phụ thuộc công cụ phát triển khác:** `docs/HM1-INTEGRATION.md` cũng từng ghi nhận cảnh báo ở chuỗi `shadcn` / `ts-morph` / `glob` trong `devDependencies` (cần cập nhật có kiểm tra tương thích trong PR riêng).

---

## 8. Đối chiếu mức tối thiểu môn học và MVP 7 tính năng

Hai thước đo được tách riêng theo `bao-cao/goi2-ke-hoach.md` (mục 1.2 và mục 1.5, tiêu chí `S1`):
1. **Mức tối thiểu môn học (`S1`):** tối thiểu **4 tính năng** có hành vi thật ở Gói 6 (trong khung 5–8 tính năng của môn học).
2. **Mức hoàn thành MVP 7 tính năng (`F01`–`F07`):** toàn bộ 7 tính năng người dùng thấy được (`HM1`–`HM10`) cùng hạ tầng khởi đầu (`HM0`), hồi quy tích hợp (`HM11 #12`) và bàn giao (`HM12 #13`).

| Hạng mục | Tính năng / Phạm vi | Trạng thái Issue | Milestone | Ghi chú thực tế đối chiếu |
|---|---|---|---|---|
| `#1` `HM0` | Khung dự án, cấu hình môi trường, CI | `CLOSED` | Sprint 1 | Khung FE/BE/Docker Compose hoạt động |
| `#2` `HM1` | `F01` Đăng ký và đăng nhập | `CLOSED` | Sprint 1 | Supabase Auth + JWT + `/api/v1/me` |
| `#3` `HM2` | `F01` Phân quyền tình nguyện viên và điều phối viên | `CLOSED` | Sprint 1 | `PRIMARY_COORDINATOR`, `COORDINATOR`, `VOLUNTEER`, lock `35801` |
| `#4` `HM3` | `F02` Quản lý chiến dịch và hoạt động | `CLOSED` | Sprint 1 | Kèm `#42` sửa trải nghiệm F02 (`CLOSED`, Sprint 2); ảnh chiến dịch lưu thật từ PR #77 (`campaign_images`) |
| `#5` `HM4` | `F02` Quản lý và công bố ca hoạt động | `CLOSED` | Sprint 1 | Kèm `#31` đưa màn quản lý ca qua API BE (`CLOSED`, Sprint 1) |
| `#6` `HM5` | `F03` Tra cứu và lọc cơ hội tình nguyện | `CLOSED` | Sprint 1 | Công khai không cần đăng nhập |
| `#7` `HM6` | `F04` Đăng ký ca và xác nhận chỗ an toàn | `CLOSED` | Sprint 1 | Kèm `#44` sửa lỗi 500 tranh chỗ cuối và `#57` kiểm lại AC02 (`CLOSED`) |
| `#8` `HM7` | `F04` Điều phối viên xem và xuất danh sách đăng ký | `CLOSED` | Sprint 2 | Xuất `.xlsx`, giới hạn `200` hàng/lần |
| `#9` `HM8` | `F05` Xem lịch, đổi và hủy ca | `CLOSED` | Sprint 2 | Đổi/hủy trong transaction với `Idempotency-Key` |
| `#10` `HM9` | `F06` Điểm danh, chốt và mở lại theo ca | `CLOSED` | Sprint 2 | Ghi, sửa có lý do, chốt và mở lại ca |
| `#11` `HM10` | `F07` Tổng hợp, xuất và công bố số liệu chiến dịch | `CLOSED` | Sprint 2 | Snapshot `DRAFT`/`PUBLISHED`/`WITHDRAWN` + báo cáo công khai |
| `#12` `HM11` | Hồi quy tích hợp F01–F07 và các tình huống cạnh tranh | `CLOSED` | Sprint 3 | PR #68 merge 08/12: `npm test` một lệnh, BE 93/93, FE 123/123, trình duyệt 8/8; Playwright mock chạy rời còn 66 ca hỏng ở 5 spec cũ (`docs/kiem-thu-hoi-quy-hm11.md`) |
| `#13` `HM12` | Hoàn thiện README và nghiệm thu bàn giao | `CLOSED` | Sprint 3 | N02-B nghiệm thu AC01–AC05 ngày 10/12 (AC01: TN-02, 14 phút; AC02 khoảng 38 giây); còn gắn `goi-6` (AC06) |

**Kết luận đối chiếu:**
- **Theo mức tối thiểu môn học:** 7/7 tính năng F01–F07 có hạng mục đã đóng (#2–#11), vượt ngưỡng tối thiểu 4 tính năng về phạm vi; hồi quy #12 đã có (PR #68); kết luận "đạt S1" chốt trên commit gắn thẻ `goi-6`.
- **Theo mức hoàn thành MVP bàn giao:** N02-B nghiệm thu `#13 HM12` AC01–AC05 ngày 10/12 ([kết luận](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13#issuecomment-7573630481)): AC01 lượt TN-02 ngày 09/12 trên `7dc2376` (14 phút, đạt hai điều kiện T1, xem README "Thử trên máy sạch"), AC02 khoảng 38 giây, AC03 và AC04 có bằng chứng ở mục 5–6. Còn lại con người gắn thẻ `goi-6` (AC06); `#12 HM11` đã đóng.

---

## 9. Kiểm chứng bàn giao Gói 6 (#85)

### 9.1 Hướng dẫn chạy trên máy sạch (`README.md`)

- **Bằng chứng người ngoài nhóm:** lượt **TN-02** (ngày `09/12/2026`), thao tác theo [`README.md`](../huong-dan-chay-va-kiem-thu.md#thử-trên-máy-sạch) và [phiếu thử AC01–AC02](phieu-thu-ac01-ac02.md) mục 1.2 trên commit **`7dc2376`**.
- **Thời gian và kết quả:** **14 phút** (≤ 30 phút), đạt cả hai điều kiện `T1` (`GET http://localhost:8080/api/v1/public/campaigns` trả `HTTP 200` kèm JSON chiến dịch; mở được `http://localhost:5173/dang-nhap`). Môi trường: Windows 11, Node `v24.15.0`, Docker `29.10.1` (hỗ trợ duy nhất: N02-D dùng tài khoản GitHub riêng để `TN-02` có quyền `git clone` kho lớp).
- **Nghiệm thu:** N02-B xác nhận đạt AC01 của `#13` ngày `10/12/2026` ([kết luận nghiệm thu](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13#issuecomment-7573630481)).
- **Đối chiếu không đổi mã đến mốc Gói 6:** đối chiếu `git diff --stat 7dc2376..d99b7d9` (`origin/main` ngày `17/12/2026`) chỉ thay đổi 10 tệp tài liệu `.md` (`README.md` chỉ thêm 1 dòng xử lý lỗi thường gặp và dòng kết quả `TN-02`); không thay đổi mã nguồn `src/fe`, `src/be`, `database/`, `docker-compose.yml` hay các bước cài đặt. Dẫn lại kết quả `TN-02` cho Gói 6; N02-D xác nhận đạt ngày `18/12/2026`, không cần thử lại ([review PR `#87`](https://github.com/uit-se358-2026-hk1/se358-N02/pull/87#pullrequestreview-6407915050)).

### 9.2 Xác minh lệnh kiểm thử một bước (`npm test`)

Chạy ngày `17/12/2026` bởi N02-E trên nhánh `docs/goi6-backlog` tại commit **`35e8bb7`** (cây mã nguồn `src/`, `database/`, `tools/`, `docker-compose.yml`, `package.json` trùng khớp hoàn toàn `origin/main` **`d99b7d9`**, `git diff` rỗng). Môi trường: Windows (`win32 x64`), Node `v22.17.1`, OpenJDK `21.0.10`, Playwright Chromium (`npx --prefix src/fe playwright install chromium`).

| Tầng kiểm thử | Lệnh | Đạt | Hỏng | Bỏ qua | Thời gian | Ghi chú |
|---|---|---:|---:|---:|---:|---|
| Backend PostgreSQL | `npm test` (tầng 1) | 99 | 0 | 0 | 134,3s | 14 suites, `EmbeddedPostgres` + `supabaseSchema` |
| Frontend Unit/Types/Lint | `npm test` (tầng 2) | 133 | 0 | 0 | 12,8s | `test:types` + `eslint` + `node --test` |
| Browser Auth/Quyền (`AC05`) | `npm test` (tầng 3) | 8 | 0 | 0 | 28,5s | `Hm1BrowserBridge` + Chromium, `flaky=0` |
| **Tổng cộng** | **`npm test`** | **240** | **0** | **0** | **176,1s** | **ĐẠT** (mã thoát `0`). N02-D đối chiếu khớp 240/240, xem dưới bảng. |

**Đối chiếu của N02-D** ([review PR `#87`](https://github.com/uit-se358-2026-hk1/se358-N02/pull/87#pullrequestreview-6407915050), ngày `18/12/2026`, dùng chung cho `#84`): chạy `npm test` trên đúng commit **`d99b7d9`**, đạt **240/240** (0 hỏng, 0 bỏ qua, 487,8s, mã thoát `0`), gồm Backend 99, Frontend 133, Browser 8. Môi trường: `win32 x64`, Node `v24.15.0`, JDK `25.0.4`.

Số ca tăng từ 224 (mục 8, báo cáo của PR `#68`) lên 240 do PR `#77` (lưu ảnh chiến dịch) thêm 6 ca Backend và 10 ca Frontend.

*(Ghi nhận: lần chạy đầu trước khi cài Chromium cho thấy tầng 1 đạt 99/99, tầng 2 đạt 133/133, tầng 3 báo lỗi 8/8 do thiếu trình duyệt; sau bước cài một lần trong `README.md` thì cả 3 tầng đạt 240/240.)*

### 9.3 Kiểm chứng hành vi thực tế các tính năng trên cùng commit

Thực hiện ngày `17/12/2026` trên cùng commit **`35e8bb7`** (mã khớp `origin/main` **`d99b7d9`**) bằng hệ thống Spring Boot + PostgreSQL nhúng + xác thực JWT/JWKS qua `node tools/maven.mjs bridge` (`http://127.0.0.1:8089`). Vượt ngưỡng tối thiểu 4 tính năng: đã kiểm cả **7 tính năng `F01`–`F07`** (5 luồng ghi dữ liệu đầu-cuối + 2 luồng đọc/nháp kèm ràng buộc nghiệp vụ):

| Tính năng | Thao tác thực tế đã chạy | Kết quả quan sát | Đạt/Không |
|---|---|---|---|
| **F01** Đăng nhập & phân quyền | Đăng nhập 3 vai trò (`VOLUNTEER`, `COORDINATOR`, `PRIMARY_COORDINATOR`) qua `/auth/v1/token`; gọi `GET /api/v1/me` và `GET /api/v1/coordinator/permissions/snapshot`. | `/api/v1/me` trả đúng `role=VOLUNTEER` từ PostgreSQL (không tin metadata giả trong JWT); `VOLUNTEER` và `COORDINATOR` bị chặn `403` tại `/permissions/snapshot`; `PRIMARY_COORDINATOR` trả `HTTP 200`. | Đạt |
| **F02** Quản lý & công bố chiến dịch, hoạt động, ca | `COORDINATOR` tạo chiến dịch `G6-TEST-2027` (`DRAFT`), thêm hoạt động, tạo 2 ca tương lai (sức chứa 5) rồi công bố (`POST .../publish`). | Các lệnh trả `HTTP 200`, chiến dịch chuyển sang `PUBLISHED` và tự gán quyền cho người tạo. | Đạt |
| **F03** Tra cứu công khai | Khách vãng lai (không JWT) gọi `GET /api/v1/public/campaigns` và `GET /api/v1/public/campaigns/{id}`. | Trả `HTTP 200`, hiện ngay `G6-TEST-2027` kèm 2 ca mới tạo; không lộ các chiến dịch `DRAFT`. | Đạt |
| **F04** Đăng ký ca & giữ chỗ an toàn | `VOLUNTEER` gửi `POST /api/v1/registrations` kèm `Idempotency-Key` vào ca sáng; sau đó gửi lặp đúng cùng khóa. | Lần 1 trả `HTTP 200` (`CONFIRMED`, `confirmedCount=1`); lần 2 gửi lặp trả lại đúng biên lai cũ, không tạo bản ghi trùng. | Đạt |
| **F05** Lịch cá nhân, đổi ca & hủy ca | `VOLUNTEER` gọi `GET /api/v1/me/registrations`, đổi sang ca chiều (`POST .../transfer` + `Idempotency-Key`), rồi hủy đăng ký mới (`POST .../cancel` + `Idempotency-Key`). | Xem lịch trả `HTTP 200`; đổi ca trả `HTTP 200` (đăng ký cũ `TRANSFERRED`, tạo `transferredToId` ở ca chiều); hủy ca trả `HTTP 200` (`CANCELLED`). | Đạt |
| **F06** Điểm danh theo ca | `COORDINATOR` mở bảng điểm danh `GET /api/v1/shifts/{id}/attendance` và thử chốt điểm danh ca tương lai (`POST .../attendance/close`). | Xem bảng điểm danh trả `HTTP 200`; thử chốt sớm trước giờ kết thúc ca bị chặn đúng nghiệp vụ `409 SHIFT_NOT_ENDED`. | Đạt |
| **F07** Tổng hợp & tạo báo cáo chiến dịch | `COORDINATOR` gọi `GET /api/v1/campaigns/{id}/report`, tạo snapshot `DRAFT` (`POST .../report-snapshots`), thử công bố khi chưa có ca chốt điểm danh, và kiểm tra `GET /api/v1/public/campaigns/{id}/reports` ở vai trò khách. | Tổng hợp và tạo `DRAFT` trả `HTTP 200`; công bố khi chưa chốt điểm danh bị chặn đúng nghiệp vụ `409 INVALID_REPORT_STATE`; khách vãng lai nhận `404` (không lộ bản `DRAFT`). | Đạt |
