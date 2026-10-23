# Mẫu email xác nhận hai bước

Code local đã hỗ trợ mẫu này; cấu hình Dashboard chưa được thay đổi tự động.

## Điều kiện chỉnh mẫu trên Supabase

Từ 03/06/2026, project Free mới tạo dùng dịch vụ email mặc định của Supabase không được tùy chỉnh Auth email templates. Cần cấu hình SMTP riêng hoặc thuộc gói cho phép tùy chỉnh; không mặc định yêu cầu nhóm nâng cấp gói. Ngoài ra, người thao tác phải có quyền sửa cấu hình project. Nếu Source bị khóa, kiểm tra thông báo đầu trang và nhờ Owner/Admin kiểm tra gói, SMTP và quyền trước khi tiếp tục.

Luồng hai bước bên dưới là tùy chọn, chưa thể áp dụng khi mẫu bị khóa. Code vẫn hỗ trợ link Supabase mặc định; không bỏ kiểm tra xác thực hoặc sửa trạng thái tài khoản để vượt hạn chế.

Nguồn: [Supabase thay đổi tùy chỉnh email trên Free tier](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier), [quyền thành viên](https://supabase.com/docs/guides/platform/access-control).

## Áp dụng khi đủ điều kiện

1. Trong Supabase → Authentication → URL Configuration, kiểm tra Redirect URLs cho phép `http://127.0.0.1:5173/tai-khoan/callback` và origin frontend thực tế đang dùng. FE đã truyền URL callback vào signUp/resend. Không cần đổi Site URL chung chỉ để áp dụng mẫu này.
2. Trong Authentication → Email Templates → Confirm signup, thay nội dung bằng [confirm-signup.html](confirm-signup.html) rồi Save. Đây là thay đổi mẫu email gửi ra từ project dùng chung; giữ bản mẫu cũ để có thể phục hồi.
3. Email mới sẽ dẫn tới trang có nút “Xác nhận email”. Mở trang không gọi verifyOtp; chỉ bấm nút mới gửi token hash tới Supabase để xác nhận và lấy phiên.
4. Kiểm thử với email mới nhất của tài khoản chưa xác nhận. Email cũ vẫn dùng link cũ, không được cập nhật theo mẫu mới. Tài khoản đã xác nhận chỉ cần đăng nhập, không cần đăng ký lại hoặc xóa dữ liệu.

Mẫu dùng `RedirectTo` do FE truyền, giữ các query PKCE nếu có, rồi thêm token hash vào fragment sau dấu `#`. Khi triển khai ở môi trường khác, cấu hình allow list cho callback của frontend đó. BE vẫn xác minh JWT và đọc role/status từ DB như trước; không cần sửa schema.

Cách này giảm việc link bị dùng sớm bởi phần mềm chỉ truy cập URL để quét email. Không khẳng định mọi trường hợp otp_expired đều do quét email; link dùng lại, hết hạn hoặc gửi lại nhiều lần cũng có thể gây lỗi.

Tham khảo: [Supabase email prefetching](https://supabase.com/docs/guides/auth/auth-email-templates#email-prefetching).
