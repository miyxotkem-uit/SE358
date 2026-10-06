# 🗄️ Hướng Dẫn Quản Lý Cơ Sở Dữ Liệu (Database Guide)

Thư mục này chứa toàn bộ định nghĩa cơ sở dữ liệu và dữ liệu mẫu phục vụ cho **Cổng Thông Tin Chiến Dịch Tình Nguyện Mùa Hè (SE358)**.

---

## 📁 Cấu Trúc Tệp

* [`schema.sql`](file:///c:/Users/Thinh%20Phat/Documents/UIT/SE358_CongThongTinChoChienDichTinhNguyenMuaHe/database/schema.sql): Lược đồ CSDL chuẩn PostgreSQL, định nghĩa các bảng (`campaigns`, `teams`, `volunteers`, `sponsors`, `financial_records`, `news_posts`), Index tối ưu, Stored Procedure tra cứu an toàn và chính sách bảo mật **Row Level Security (RLS)**.
* [`mock_data.sql`](file:///c:/Users/Thinh%20Phat/Documents/UIT/SE358_CongThongTinChoChienDichTinhNguyenMuaHe/database/mock_data.sql): Dữ liệu mẫu thực tế tiếng Việt cho chiến dịch Mùa Hè Xanh, bao gồm thông tin chiến dịch, các đội hình/mặt trận, tình nguyện viên ở các trạng thái duyệt, nhà tài trợ và sao kê thu chi minh bạch.

---

## 🚀 Hướng Dẫn Khởi Tạo Nhanh Trên Supabase (Cloud - Miễn Phí)

Không cần cài đặt PostgreSQL hay Docker trên máy tính cá nhân. Hãy thực hiện 3 bước sau:

1. **Tạo Project:**
   * Truy cập [https://supabase.com](https://supabase.com) và đăng nhập bằng tài khoản Google/GitHub.
   * Tạo 1 Project mới với tên: `se358-mua-he-xanh`.
   * Đặt Database Password và chọn vùng `Singapore (Southeast Asia)` để có tốc độ truy cập nhanh nhất tại Việt Nam.

2. **Chạy Lược đồ (`schema.sql`):**
   * Trong thanh điều hướng bên trái Supabase, nhấn vào **SQL Editor**.
   * Nhấn **New query**, dán toàn bộ nội dung file [`schema.sql`](file:///c:/Users/Thinh%20Phat/Documents/UIT/SE358_CongThongTinChoChienDichTinhNguyenMuaHe/database/schema.sql) vào và nhấn **Run**.

3. **Nạp Dữ liệu Mẫu (`mock_data.sql`):**
   * Tạo tiếp một query mới trong **SQL Editor**, dán toàn bộ nội dung file [`mock_data.sql`](file:///c:/Users/Thinh%20Phat/Documents/UIT/SE358_CongThongTinChoChienDichTinhNguyenMuaHe/database/mock_data.sql) vào và nhấn **Run**.

4. **Kiểm tra kết quả:**
   * Nhấn vào mục **Table Editor** ở menu bên trái. Bạn sẽ thấy đầy đủ 6 bảng đã có sẵn dữ liệu trực quan như bảng tính Excel.

---

## 🛡️ Chính Sách Bảo Mật Dữ Liệu (Row Level Security)

* **Public (Không đăng nhập):**
  * Được quyền xem thông tin công khai: Chiến dịch, các đội hình, danh sách nhà tài trợ, sao kê tài chính, tin tức.
  * Được quyền gửi hồ sơ (`INSERT` vào bảng `volunteers`).
  * Được phép tra cứu kết quả hồ sơ của chính mình qua hàm `lookup_volunteer_result(mssv, phone)` mà không thể đọc lén hồ sơ của sinh viên khác.
* **Điều phối viên / Ban Chỉ Huy (Authenticated):**
  * Đăng nhập thông qua Supabase Auth để có quyền xem toàn bộ danh sách, xuất Excel, đổi trạng thái duyệt đơn (`APPROVED`, `REJECTED`).
