# HM2: phân quyền tình nguyện viên và điều phối viên

Nhánh `be/hm2` xử lý issue #3, kế thừa `be/hm1` tại `563fbb9`. Khi HM1 chưa merge, mở PR với base `be/hm1` để diff chỉ có HM2; sau khi HM1 được merge có thể đổi base sang `main`. Không lấy nguyên lịch sử `fe/hm2`: chỉ nhập module permissions, service/DTO, công cụ preview, dialog dùng chung và kiểm thử từ commit `81cfe5d`. Các màn hình Auth HM1 được giữ lại.

## Phạm vi và ma trận quyền thật

- Supabase SDK và HTTP adapter quyền dùng chung client, access token và phiên HM1. Mặc định dùng API thật. Preview đổi tài khoản mock chỉ được tải trong development khi đặt `VITE_PERMISSION_MODE=mock` rõ ràng.
- Điều phối viên chính ACTIVE có quyền quản trị tài khoản và phân công toàn hệ thống. Điều phối viên ACTIVE chỉ có scope của các chiến dịch được phân công; tình nguyện viên không có quyền quản trị. Backend không nhận capability hoặc danh tính từ client, không dùng role trong JWT metadata để cấp quyền nghiệp vụ.
- Mọi API kiểm lại role/status/assignment trong DB. Thu hồi phân công, hạ quyền hoặc khóa tài khoản có hiệu lực ở request tiếp theo dù access token cũ còn hạn.
- Quyền quản lý chiến dịch của PRIMARY có sẵn theo ma trận toàn hệ thống. Bảng phân công chỉ nhận COORDINATOR ACTIVE, đúng trigger DB. Thay đổi sang role khác COORDINATOR hoặc khóa tài khoản thu hồi phân công hiện tại. Kích hoạt lại không tự khôi phục các phân công đã mất.
- Snapshot chỉ mở cho PRIMARY. Context của tài khoản khác không chứa danh sách người dùng/email quản trị. Chỉ chủ thể đã gửi lệnh mới đọc được receipt của mình, kể cả sau tự hạ role; receipt không mở lại quyền quản trị.
- Các API quản lý chiến dịch/đăng ký ca/điểm danh/báo cáo ngoài HM1–HM2 tiếp tục bị chặn. API kiểm tra phạm vi chiến dịch bên dưới là ranh giới quyền cho các HM tích hợp sau, không triển khai CRUD HM3.

Preview mock gốc có các capability thử nghiệm và một số phân công PRIMARY để kiểm tra UI/thu hồi dữ liệu cũ. Đó không phải nguồn quyền thật; adapter HTTP tuân theo ma trận và các ràng buộc Supabase ở trên.

## API sau `/api/v1`

| Method | Đường dẫn | Quyền và kết quả |
|---|---|---|
| GET | `/coordinator/permissions/context` | Tài khoản ACTIVE: danh tính và capability hiện hành của chính mình |
| GET | `/coordinator/permissions/snapshot` | PRIMARY ACTIVE: accounts, campaigns, assignments, activePrimaryCount, revision |
| GET | `/coordinator/campaigns/{id}/access` | PRIMARY hoặc COORDINATOR được phân công: id/title; ngoài scope trả 403 |
| POST | `/coordinator/users/{id}/role` | PRIMARY: `{role,expectedRevision}` |
| POST | `/coordinator/users/{id}/status` | PRIMARY: `{status,expectedRevision}` |
| POST | `/coordinator/campaigns/{id}/assignments` | PRIMARY: `{coordinatorId,expectedRevision}` |
| POST | `/coordinator/assignments/{id}/revoke` | PRIMARY: `{expectedRevision}` |
| GET | `/coordinator/permission-operations/{key}` | Chủ thể đọc receipt của mình; chưa có trả `unknown` |

POST yêu cầu `Idempotency-Key` từ 16–128 ký tự chữ/số/`_`/`-`. Actor lấy từ JWT đã được xác minh. Body ngoài whitelist bị từ chối. Thiếu/sai token trả 401; sai quyền hoặc tài khoản khóa trả 403. Lỗi nghiệp vụ có kết quả xác định trả `{status:"rejected",code,message}`; thành công trả `{status:"confirmed",snapshot:{revision}}` theo contract FE. Mạng/5xx không được FE coi là đã thành công hoặc tự gửi lại bằng key mới.

## Transaction, audit và tranh chấp

Mỗi lệnh lấy advisory transaction lock `35801` trước khi đọc quyền và revision; khóa này dùng chung với trigger bảo vệ PRIMARY của nhánh DB. Hai lệnh hạ quyền/khóa cạnh tranh được xử lý tuần tự, kiểm lại số PRIMARY ACTIVE trước ghi. Lệnh sau bị `STALE` hoặc `LAST_PRIMARY`, không thể commit trạng thái 0 PRIMARY qua API.

Revision là SHA-256 của snapshot có thứ tự, không thêm cột version vào DB. Key được lưu theo `(actor_id,request_key)` cùng hash action/target/payload/revision trong `request_records`. Cùng key và nội dung trả lại kết quả đã commit; đổi nội dung trả 409. Thay đổi quyền, audit và receipt nằm trong một transaction. Không có audit thành công khi lệnh bị từ chối. Audit ghi actor, action, đối tượng, thời điểm DB và chi tiết trước/sau hoặc chiến dịch/tài khoản được phân công.

Provider quyền không remount cây Auth khi trạng thái phiên đổi. Cache được gắn với danh tính để không hiện dữ liệu của tài khoản trước; callback một lần và bước chuyển trang sau đăng nhập vẫn tiếp tục. Khi lệnh bị từ chối vì mất quyền, FE tải lại context và gỡ màn quản trị.

## Chạy và kiểm tra

Cấu hình theo [HM1](HM1-INTEGRATION.md), thêm `VITE_PERMISSION_MODE=http`. Dùng tài khoản đã được quản trị nhóm cấp role PRIMARY để mở `/dieu-phoi/phan-quyen`. Đăng ký mới vẫn luôn tạo VOLUNTEER; ứng dụng không tự nâng quyền để thử. Thiết lập DB/trigger từ nhánh `set-up` là điều kiện có trước; HM2 không thêm migration hay sửa DB Supabase thật.

```powershell
npm.cmd run setup
npm.cmd run be:dev
# Terminal khác:
npm.cmd run dev
```

Các kiểm tra dùng môi trường tạm tại máy:

```powershell
npm.cmd run test:be
npm.cmd --prefix src/fe test
npm.cmd --prefix src/fe run build
npm.cmd --prefix src/fe run lint
npm.cmd --prefix src/fe run test:types
npm.cmd --prefix src/fe run test:e2e:types

$env:PLAYWRIGHT_CHANNEL='msedge' # hoặc cài Chromium của Playwright
$env:HM2_PREVIEW='1'
npm.cmd --prefix src/fe run test:e2e -- e2e/sprint1-b-hm2.spec.ts --project=desktop --project=mobile
$env:HM2_PREVIEW='0'
npm.cmd --prefix src/fe run test:e2e -- e2e/sprint1-b-hm1.spec.ts --project=desktop --project=mobile
```

`npm.cmd run test:bridge` tạo PostgreSQL tạm, JWKS/HTTP Auth giả lập và Spring Boot thật. Trong terminal khác, đặt `HM1_BRIDGE_SUPABASE_URL` bằng URL bridge in ra rồi chạy `npm.cmd --prefix src/fe run test:provider`. Fixture có ba tài khoản `admin@example.test`, `coordinator@example.test`, `user@example.test`, mật khẩu giả `LocalBridge123!`. Chỉ chạy trong test classpath trên loopback, không có trong production JAR. Dừng bridge sau kiểm tra.

Để kiểm cùng schema Supabase chuẩn đã có ở checkout nhánh DB, chạy từ `src/be`:

```powershell
mvn.cmd -B test -Dtest.supabaseSchema=true "-Dtest.schema=<đường dẫn tuyệt đối tới database/schema.sql của nhánh set-up>"
```

Chế độ này tạo `auth.users`/role giả trên PostgreSQL tạm rồi nạp schema và trigger thật từ file local. Không có kết nối hoặc ghi đến cloud. Cảnh báo dependency FE kế thừa HM1 được ghi trong [tài liệu HM1](HM1-INTEGRATION.md).

## Kết quả kiểm tra ngày 2026-10-23

- BE: 21/21 (14 HM1 + 7 HM2); đã chạy với schema gốc và chạy lại với schema Supabase/trigger từ nhánh DB trên PostgreSQL tạm. Bao phủ phân quyền, audit, replay/key khác payload, snapshot cũ, mất scope bằng token còn hạn, tài khoản khóa và hai yêu cầu hạ PRIMARY đồng thời.
- FE unit: 38/38. Build, lint, kiểm tra kiểu dữ liệu unit/E2E và `git diff --check` đạt.
- HM2 E2E desktop/mobile: đủ 22 trường hợp đạt sau sửa và chạy lại hai trường hợp command bị từ chối. HM1 regression desktop/mobile: 16/16.
- Provider E2E: 8/8, gồm login/callback HM1 và giao/thu hồi phân công bằng SDK → JWT ký thật → Spring Boot → PostgreSQL tạm. Không dựng lại trang callback khi phiên Auth thay đổi, không gọi đổi mã hai lần.
- Không thêm migration, không sửa hoặc ghi Supabase thật. Không commit `.env.local`, mật khẩu hoặc key local.
