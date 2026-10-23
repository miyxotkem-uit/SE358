# Ghép FE HM1 với Spring Boot và Supabase Auth

Nhánh `be/hm1` dựa trên `main` (commit `61fe17b`). FE lấy từ `origin/fe/hm1` (commit `5cc06d3`), giữ giao diện HM1 và khung điều hướng dùng chung rồi bổ sung adapter Supabase. Không nhập UI hoàn chỉnh HM2–HM6, không sửa bộ quy trình môn học hoặc lấy phần xóa các tệp quy trình từ lịch sử nhánh FE.

Diff BE chỉ gồm xác thực JWT, đọc/cập nhật hồ sơ của chính người đăng nhập, xử lý lỗi, cấu hình và kiểm thử HM1. Các controller/repository/service chiến dịch, đăng ký ca, điểm danh, báo cáo đã có trên `main` được giữ nguyên; phần mở rộng nghiệp vụ của bản demo không nằm trong nhánh này. Security chỉ mở các API HM1 bên dưới và GET public có sẵn; các API còn lại bị từ chối cho đến khi hạng mục tương ứng được tích hợp. Không có chức năng quản lý phân quyền HM2 trong nhánh này.

Luồng thật: FE gọi Supabase Auth để đăng ký/đăng nhập → SDK lấy access token → HTTP client gửi `Authorization: Bearer ...` đến Spring Boot → BE xác minh chữ ký, issuer, audience, role Auth và UUID → đọc `profiles` để trả vai trò/trạng thái nghiệp vụ. Không gửi mật khẩu đến BE, không dùng `X-User-Id`, không tự lưu mật khẩu hoặc tạo `account_credentials`.

## Chạy với môi trường Supabase phát triển của nhóm

Các bước này do người điều khiển thực hiện với thông tin môi trường được nhóm cấp. Không đưa mật khẩu/key bí mật vào Git. Chỉ có các file cấu hình mẫu trong nhánh; kiểm thử tự động dùng PostgreSQL và Auth giả lập ở máy.

1. DB cần có FK và trigger đồng bộ `auth.users` sang `profiles` từ nhánh DB [`set-up`](https://github.com/uit-se358-2026-hk1/se358-N02/tree/set-up/database). PR HM1 không chép lại thay đổi DB đó. Project đã nâng cấp thành công không chạy lại schema/migration; bộ SQL đang có trên `main` chưa thay thế toàn bộ thiết lập Supabase ở nhánh DB.
2. Sao chép `src/fe/.env.example` thành `src/fe/.env.local`. Điền URL project và **publishable key** hoặc public anon key. Không dùng service-role key. Vite tự đọc file này; khởi động lại sau khi thay đổi.
3. Cấu hình Auth Redirect URLs trong Dashboard theo đúng địa chỉ FE sử dụng: ví dụ `http://localhost:5173/tai-khoan/callback` và/hoặc `http://127.0.0.1:5173/tai-khoan/callback`. PKCE cần mở liên kết email trên trình duyệt/origin đã yêu cầu; hai địa chỉ localhost và 127.0.0.1 không chia sẻ bộ nhớ trình duyệt.
4. Lấy thông số PostgreSQL từ nút Connect. Sao chép `src/be/.env.example` thành `src/be/.env.local` và điền các giá trị ở máy. `application.yml` đã cấu hình đọc file local này khi chạy từ `src/be` bằng Maven launcher. File dùng cú pháp Java properties: không bọc giá trị bằng dấu nháy; dấu gạch chéo ngược cần viết `\\`. Có thể dùng biến môi trường terminal/IDE thay thế. Chọn direct connection hoặc session pooler tùy mạng; bật SSL theo mẫu. Issuer/JWKS phải thuộc cùng project với FE.
5. Từ thư mục gốc nhánh tích hợp:

```powershell
npm.cmd run setup
npm.cmd run be:dev
```

Trong terminal thứ hai:

```powershell
npm.cmd run dev
```

Mở `http://localhost:5173/dang-nhap`. Khi để trống API base URL, Vite chuyển `/api` đến BE cổng 8080. Nếu đổi cổng, sửa proxy hoặc đặt `VITE_API_BASE_URL`; cập nhật CORS tương ứng.

BE không tự chạy Flyway vì project hiện tại được nâng cấp bằng SQL riêng. Bộ resource migration V1/V2 cũ không được phát lại. Nếu sau này chuyển sang Flyway, cần kế hoạch tiếp nhận DB đang tồn tại, không tự bật baseline/repair/clean.

## Phạm vi HM1

- Đăng ký gửi `full_name` đến Supabase Auth. Trigger DB tạo hồ sơ với vai trò VOLUNTEER; không lấy role từ metadata.
- Đăng nhập và khôi phục phiên lấy hồ sơ hiện hành từ `GET /api/v1/me`.
- Supabase gửi email xác thực/khôi phục theo cấu hình project. Adapter xử lý code PKCE hoặc cặp token trong fragment bằng SDK; lỗi từ query/fragment được báo riêng. Không coi `verified=true` hoặc `role=...` trên URL là bằng chứng xác thực. Callback không kèm phiên hợp lệ đưa về đăng nhập, không khẳng định email chưa được xác nhận.
- Callback provider có `otp_expired` hoặc `flow_state_expired` đưa về đăng nhập với thông báo trung tính về phiên tự động. Không suy ra email xác nhận thành công hay thất bại từ lỗi này, không cấp phiên hoặc quyền đổi mật khẩu. Đây là xử lý UI; chưa xác định được nguyên nhân provider trả lỗi dù email của tài khoản đã xác nhận.
- Lỗi nhận phiên trong SDK (thiếu/sai PKCE verifier, mã đã dùng, Auth từ chối credential) cũng đưa về đăng nhập; lỗi mạng, dịch vụ hoặc giới hạn tần suất vẫn được báo riêng. Browser test giả lập Auth kiểm tra đăng ký rồi mở callback với SDK thật: thành công, mã bị từ chối, thiếu verifier, lỗi trên URL và token hash dùng một lần.
- Có luồng xác nhận email hai bước bằng token hash, chỉ gọi SDK khi người dùng bấm nút. Đây là tùy chọn cần quyền sửa Confirm signup email template và gói/SMTP cho phép tùy chỉnh; xem [điều kiện và hướng dẫn](supabase/README.md). Mẫu bị khóa thì chưa áp dụng được, link mặc định vẫn được hỗ trợ. Không cần đổi schema hoặc mật khẩu DB.
- Đăng ký có bật xác nhận email sẽ đưa đến màn hình kiểm tra hộp thư. Nếu project cho đăng nhập ngay sau đăng ký, FE phục hồi hồ sơ và chuyển tiếp.
- Kiểm tra xác thực email chỉ kiểm tra danh tính đang có phiên trên trình duyệt, không tra cứu email tùy ý.
- Đặt lại mật khẩu chỉ mở sau callback PASSWORD_RECOVERY từ SDK; sau đổi mật khẩu yêu cầu đăng nhập lại. Tải lại trực tiếp trang đặt mật khẩu làm mất trạng thái recovery trong bộ nhớ; cần yêu cầu liên kết mới.
- Đăng xuất xóa phiên qua SDK; thay đổi role/status được BE đọc lại từ DB. JWT đã cấp vẫn tuân theo thời hạn của Supabase, không tuyên bố thu hồi access token tức thì.
- Tài khoản INACTIVE bị BE từ chối. `PROFILE_NOT_FOUND` là lỗi cấu hình/đồng bộ DB, không tự tạo hồ sơ từ dữ liệu client.

Các API hồ sơ khớp contract FE: `GET /api/v1/me`, `POST /api/v1/me/onboarding` với `{displayName}`, và `PUT /api/v1/me` với `{fullName,phone}`. Chỉ token xác định người dùng; các trường id/email/role/status dư bị từ chối. Các thao tác đăng ký, đăng nhập, xác nhận email, khôi phục mật khẩu và đăng xuất gọi Supabase Auth qua SDK, không có API BE nhận mật khẩu.

## Kiểm thử không dùng Supabase thật

```powershell
npm.cmd run test:be
npm.cmd --prefix src/fe test
npm.cmd --prefix src/fe run test:types
npm.cmd --prefix src/fe run build
npm.cmd --prefix src/fe run lint
npm.cmd --prefix src/fe run test:e2e -- e2e/sprint1-b-hm1.spec.ts --project=desktop --project=mobile
```

BE test tạo PostgreSQL tạm từ schema hiện có trên `main`, thêm hồ sơ giả lập trực tiếp và tạo JWKS local, kiểm tra chữ ký JWT thật, hết hạn, sai issuer/audience/role/subject, IDOR, tài khoản khóa và hợp đồng hồ sơ. Đồng bộ hồ sơ bằng trigger thuộc kiểm thử của nhánh DB. FE unit test kiểm tra adapter và HTTP; bộ E2E HM1 gốc chạy mock một cách tường minh.

Kiểm tra xuyên suốt trình duyệt → SDK Supabase → JWT → Spring Boot → PostgreSQL:

```powershell
npm.cmd run test:bridge
```

Lệnh in `HM1_BRIDGE_SUPABASE_URL=http://127.0.0.1:<port>`. Trong terminal thứ hai, đặt đúng giá trị vừa in rồi chạy:

```powershell
$env:HM1_BRIDGE_SUPABASE_URL='http://127.0.0.1:<port>'
npm.cmd --prefix src/fe run test:provider
```

Nếu chưa cài trình duyệt Playwright, chạy `npx.cmd --prefix src/fe playwright install chromium` hoặc dùng `$env:PLAYWRIGHT_CHANNEL='msedge'` khi máy có Edge. Bridge chỉ chạy trong test classpath, bind loopback, dùng danh tính/mật khẩu giả và DB tạm; không có trong production JAR. Dừng bridge sau khi kiểm tra.

Chế độ mock giao diện gốc chỉ bật khi `VITE_AUTH_MODE=mock` trong development. Thiếu cấu hình thật phải báo lỗi, không âm thầm chuyển sang mock. Để nghiệm thu dịch vụ Supabase thật, người điều khiển cần chạy luồng tạo tài khoản/email/đăng nhập trên project phát triển sau khi điền cấu hình.

Tham khảo: [Supabase PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow), [Supabase signUp](https://supabase.com/docs/reference/javascript/auth-signup), [Spring Security JWT](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html).

## Kết quả kiểm tra bản tách HM1

Ngày 2026-10-23: BE 14/14, FE unit 26/26, HM1 E2E desktop/mobile 16/16, provider E2E 6/6 (gồm trình duyệt → SDK → JWT ký thật → Spring Boot → PostgreSQL tạm). Build FE, lint, kiểm tra kiểu dữ liệu unit/E2E và `git diff --check` đều đạt. Không dùng dữ liệu hoặc email thật trong các kiểm thử tự động.

`npm audit` ghi nhận 7 cảnh báo high trong chuỗi dependency công cụ `shadcn` kế thừa từ FE: `shadcn`, `@shadcn/registry`, `ts-morph`, `@ts-morph/common`, `fast-glob`, `micromatch`, `braces`. Cần cập nhật và kiểm tra tương thích trong PR dependency riêng; kết quả build/test đạt không thay thế việc xử lý các cảnh báo này.
