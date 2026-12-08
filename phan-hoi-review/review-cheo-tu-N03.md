<!-- Báo cáo review chéo của nhóm N03 về dự án nhóm N02, lấy từ thẻ review-cheo của kho nhóm N03, giảng viên chuyển vào. Nhóm N02 trả lời từng phát hiện trong Báo cáo Sprint 3 (Gói 5). -->

# Báo cáo review chéo

**Nhóm đánh giá:** N03
**Nhóm được đánh giá:** N02 – ĐT-E3, Cổng thông tin cho chiến dịch tình nguyện mùa hè
**Mốc đánh giá:** `goi-3` (Sprint 1) và `goi-4` (Sprint 2, commit `bdf7113`)

## 1. Phạm vi đã đọc và kiểm chứng

- **Lần 1 – 22/11/2026 (N03-A):** Đọc báo cáo Sprint 1, lịch sử Issue/PR, các lượt review và log tác tử. Kiểm tra quy trình merge, tính nhất quán số liệu PR và cách đo tiến độ.
- **Lần 2 – 02/12/2026 (N03-B):** Thử dự án từ môi trường Docker và cơ sở dữ liệu sạch tại `goi-4`; kiểm tra API, cài đặt, lint, build, chạy Frontend và unit test.
- **Lần 2 – 04/12/2026 (N03-A):** Đối chiếu Issue Sprint 2, các PR liên quan, `nhat-ky-quyet-dinh.md` và `bao-cao/goi4-sprint2.md`.
- **Đối soát bổ sung (N03-E):** Xác minh commit của tag `goi-4`, các dòng cấu hình Docker/CSDL/Flyway, AC05 của Issue #42, bình luận PR #54 và mốc đóng/merge Issue #10, #11.

Đánh giá dựa trên phiên bản được nộp và bằng chứng truy vết. Kết quả chạy máy sạch do N03-B thực hiện; N03-E đối chiếu lại mã nguồn và lịch sử GitHub.

**Phần chưa đọc/kiểm thử:** Chưa rà soát toàn bộ mã Backend/Frontend theo từng dòng ngoài các tệp được dẫn chứng, do phạm vi đánh giá tập trung vào ba phát hiện có bằng chứng. Chưa chạy E2E toàn hệ thống và chưa thử trên macOS/Linux do giới hạn thời gian, môi trường kiểm thử; không suy rộng kết quả máy sạch Windows sang các hệ điều hành này.

## 2. Ba phát hiện có bằng chứng

### Phát hiện 1 (N03-B; N03-E đối soát) – Khởi tạo CSDL cục bộ không hoàn tất, API trả HTTP 500

**Bằng chứng:** `docker-compose.yml:14-15`; `database/schema.sql:3,163-165,644`; `src/be/src/main/resources/application.yml:16-17` tại `goi-4`.

Docker Compose dùng `postgres:16-alpine` và nạp `schema.sql`, `mock_data.sql` khi khởi tạo. Tuy nhiên, `schema.sql` tham chiếu `auth.users` của Supabase, trong khi PostgreSQL cục bộ không có sẵn schema `auth`. Script mở transaction bằng `BEGIN;`, còn backend tắt Flyway (`enabled: false`).

Trong lượt chạy máy sạch ngày 02/12, N03-B ghi nhận PostgreSQL báo thiếu schema `auth`, backend báo thiếu bảng `campaigns`, và `GET /api/v1/public/campaigns` trả **HTTP 500**, dù container đã khởi động. N03-E đã đối chiếu các phụ thuộc này trực tiếp tại tag `goi-4`.

**Ảnh hưởng:** Người dùng làm theo README không thể kiểm chứng thành công luồng API công khai trên môi trường Docker sạch.

### Phát hiện 2 (N03-A; N03-E đối soát) – Bằng chứng nghiệm thu AC05 chưa được đồng bộ giữa PR và Sổ NKQĐ

**Bằng chứng:** Issue #42 (AC05); PR #54, các bình luận thử ngày 20/11 và 25/11; `nhat-ky-quyet-dinh.md:111-119`; `bao-cao/goi4-sprint2.md`.

AC05 yêu cầu người ngoài nhóm, chưa dùng hệ thống và không được hướng dẫn trước hoàn thành luồng tạo chiến dịch → hoạt động → ca → công bố trong **dưới 3 phút**, không cần trợ giúp.

Biên bản lần thử đầu trong Sổ NKQĐ ghi tổng **5 phút**, chưa chứng minh đạt; bình luận PR #54 hiện hiển thị số đo đã chỉnh thành **3 phút**, vẫn không thỏa điều kiện "dưới 3 phút". Lần thử thứ hai ngày 25/11 ghi **01:50**, không cần hướng dẫn thao tác nhưng có phiếu nội dung chuẩn bị sẵn để nhập. N02-B đã review và chấp nhận kết quả này.

Tại tag `goi-4`, mục kết quả QĐ-03 vẫn dừng ở bản cập nhật giữa kỳ ngày 23/11, ghi Issue #42 còn mở và yêu cầu bổ sung kết quả sau nghiệm thu; trong khi PR #54 và báo cáo Sprint 2 đã ghi nhận lần thử thứ hai.

**Ảnh hưởng:** Người đọc khó truy vết đầy đủ từ tiêu chí, điều kiện thử, số đo đến quyết định nghiệm thu cuối cùng. Đây là thiếu đồng bộ tài liệu, không đủ căn cứ để khẳng định lần nghiệm thu thứ hai sai.

### Phát hiện 3 (N03-A; N03-E đối soát) – Issue được đóng trước khi PR liên quan merge

**Bằng chứng:** Issue #10, #11; PR #51, #65; `bao-cao/goi4-sprint2.md`.

- **HM10 – Issue #11:** đóng ngày **19/11 lúc 13:06** (GMT+7). PR N02 #51 (Frontend HM10) merge vào nhánh `fe/hm9` ngày **20/11 lúc 10:05**; phần FE HM10 sau đó vào `main` qua PR N02 #55 lúc **12:26** cùng ngày. Thân PR #51 ghi chỉ đóng Issue #11 sau khi cả Backend và Frontend merge.
- **HM9 – Issue #10:** đóng ngày **21/11 lúc 15:50**, trong khi PR #65, ghi hoàn thiện Backend HM9 và "Đóng #10", merge ngày **27/11 lúc 21:06**.

**Ảnh hưởng:** Ngày đóng Issue chưa phản ánh nhất quán mốc tích hợp các PR liên quan, có nguy cơ làm sai lệch số liệu tiến độ, velocity và cycle time. Chưa thể từ riêng các mốc này kết luận toàn bộ chức năng chưa hoạt động tại ngày đóng Issue.

## 3. Một điều nhóm N02 làm tốt

Nhóm có các lượt review thực chất thay vì chỉ phê duyệt hình thức. Tại PR #54, N02-B yêu cầu sửa nhiều vòng, kiểm tra lại tính nhất quán giữa các màn hình, kết quả test và điều kiện AC05 trước khi Approve. Các PR #35–#37 cũng có lượt Request Changes rồi mới được duyệt sau khi tác giả sửa.


## 4. Đề xuất cho nhóm N02

1. **Khắc phục môi trường Docker sạch:** Cung cấp script khởi tạo cục bộ không phụ thuộc trực tiếp vào Supabase `auth`, hoặc profile local có migration/seed phù hợp. Bổ sung phép kiểm tra API sau khởi động và cập nhật README theo kết quả thực tế.
2. **Đồng bộ nghiệm thu AC05:** Bổ sung kết quả cuối của #42 vào mục QĐ-03, giữ rõ lịch sử lần thử chưa đạt, thời gian 01:50 của lần thử thứ hai và điều kiện dùng phiếu dữ liệu có sẵn. Thống nhất nội dung này với PR #54 và báo cáo Sprint 2.
3. **Chuẩn hóa đóng Issue:** Chỉ đánh dấu hoàn thành sau khi các PR bắt buộc đã merge và có bằng chứng đối chiếu AC; ghi rõ người nghiệm thu, thời điểm nghiệm thu và liên kết kiểm thử. Rà soát lại mốc đóng #10, #11 khi tổng hợp velocity và cycle time.

Các đề xuất tập trung vào khả năng tái lập, truy vết nghiệm thu và độ tin cậy của báo cáo tiến độ.
