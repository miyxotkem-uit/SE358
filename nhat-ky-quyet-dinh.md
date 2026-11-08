# Sổ Nhật ký Quyết định

Ghi mỗi quyết định quản trị đáng kể ngay khi ra quyết định: chọn cách tiếp cận, chọn công nghệ, cắt phạm vi, phân bổ lại người, xử lý phiếu sự cố, trả lời phát hiện review chéo. Tối thiểu 6 mục cả học kỳ, trong đó ba mục xử lý ba phiếu sự cố.

Mỗi mục bắt đầu bằng một tiêu đề cấp hai dạng `## QĐ-<số> · …`; tiêu đề mục xử lý phiếu sự cố ghi mã phiếu (`SC-xx`). Mục mới thêm vào cuối tệp. Trường "Kết quả thực tế" điền ở gói kế tiếp. Sau quyết định, cập nhật các đường cơ sở bị ảnh hưởng (backlog, lịch biểu, ngân sách) và ghi lại trong mục.

Chép một trong hai khuôn dưới đây, bỏ ký hiệu chú thích bao quanh.

<!-- Khuôn mục quyết định thường

## QĐ-01 · <tên ngắn của quyết định>

- Ngày: 
- Người quyết: 

### Bối cảnh

### Phương án đã cân nhắc

### Quyết định

### Kết quả thực tế (điền sau)

-->

<!-- Khuôn mục xử lý phiếu sự cố

## QĐ-02 · Xử lý SC-xx (đợt k)

- Ngày: 
- Phiếu: phieu-su-co/dot<k>_N<xx>_SC-xx.md
- Người quyết: 

### Phân tích tác động có số liệu

Tác động trên phạm vi, tiến độ, chi phí và chất lượng, có số liệu.

### Ba phương án

Ba phương án khác nhau về bản chất; mỗi phương án nêu làm gì, tốn thêm bao nhiêu, được gì, mất gì.

### Phương án chọn và người quyết

### Cái phải đánh đổi

Kể cả đường cơ sở bị thay đổi.

### Kết quả thực tế (điền sau)

-->

## QĐ-01 · Đưa main về mốc Sprint 0 để nộp Gói 2 trước, tích hợp lại Sprint 1 sau

- Ngày: 31/10/2026 (lập kế hoạch 29/10/2026; mở Issue #21 và merge PR #22 ngày 31/10/2026)
- Người quyết: N02-A theo yêu cầu của giảng viên do N02-E truyền đạt

### Bối cảnh

Nhóm làm trước và merge HM1–HM6 (PR #15–#20, 23–25/10/2026) khi Gói 2 chưa nộp. Theo yêu cầu giảng viên do N02-E truyền đạt, `main` tại thẻ `goi-2` chỉ được chứa nền Sprint 0; phần Sprint 1 tích hợp sau khi nộp Gói 2. Mốc Sprint 0 được chọn là `61fe17b` (merge PR #14), đã được giảng viên xác nhận vào thứ Ba, ngày 27/10/2026.

### Phương án đã cân nhắc

| Phương án | Làm gì | Được | Mất |
|---|---|---|---|
| A. Revert qua PR | Lưu nhánh `archive/sprint1-before-goi2`, revert sáu merge commit trên nhánh riêng, PR có review | Giữ lịch sử; đúng quy tắc nhánh bảo vệ và review | Phải tích hợp lại sáu hạng mục trong Sprint 1; log PR-15 đến PR-20 rời khỏi cây tệp hiện hành |
| B. Reset và force-push `main` về `61fe17b` | Ghi đè lịch sử nhánh chính | Cây tệp sạch nhất | Bị bảo vệ nhánh chặn; mất dấu vết PR #15–#20 |
| C. Giữ nguyên `main` | Nộp Gói 2 kèm mã Sprint 1 | Không tốn công | Trái yêu cầu giảng viên; kế hoạch Sprint 1 không còn là kế hoạch trước khi làm |

### Quyết định

Chọn A. Issue #21 (ước lượng 0,5 / 1 / 2 giờ), PR #22: điều khiển N02-A, review N02-B. Không reset, không force-push, không đổi schema hay dữ liệu trên Supabase.

### Kết quả thực tế (điền sau)

PR #22 merge ngày 31/10/2026. Theo `log-tac-tu/PR-22.md`: diff so với `main` trước revert gồm 266 tệp, 774 dòng thêm, 33.048 dòng xoá; cây tệp `main` trùng `61fe17b`. Đường cơ sở bị ảnh hưởng: Issue #2–#7 đã đóng trước khi Sprint 1 bắt đầu, trong khi mã của chúng đã bị gỡ khỏi `main`; Chủ sản phẩm quyết định mở lại hay giữ và ghi lý do. Giờ công tích hợp lại ở Sprint 1 ghi trong các PR mới, không chép lại số liệu của PR #15–#20.


## QĐ-02 · Giữ nguyên lỗi phân quyền HM3/HM4 khi khôi phục Sprint 1, sửa ở PR riêng

- Ngày: 08/11/2026
- Người quyết: N02-A, sau khi N02-E (người review PR #27) nêu lỗi và đồng ý tách ngày 07/11/2026

### Bối cảnh

Khi review PR #27 (khôi phục HM1–HM6 vào `main`, Issue #26), N02-E phát hiện khu điều phối HM3/HM4 không kiểm tra đăng nhập: `Hm3Route.tsx` gán cứng quyền admin và `canCreate: true`, `hm3/supabase-service.ts` hardcode URL, anon key và `ADMIN_ID`, service HM3/HM4 ghi trực tiếp bằng anon key. Lỗi có sẵn từ code đã merge ở PR #15–#20; code FE và BE của PR #27 giống hệt bản lưu `4c82ace`. Test BE khi bật `test.supabaseSchema` còn 1 ca báo trả 200 thay vì 403 (`Hm1IntegrationTest.otherModulesAreNotExposedByHm1EvenWithSignedToken`).

### Phương án đã cân nhắc

| Phương án | Làm gì | Được | Mất |
|---|---|---|---|
| A. Khôi phục nguyên trạng, sửa ở PR riêng | Merge PR #27 như bản lưu, ghi nhận lỗi, sửa phân quyền ở PR khác (Issue #28) | `main` khớp bản lưu, dễ kiểm chứng PR #27 chỉ áp lại code cũ; phần sửa có review và log riêng | `main` mang lỗi phân quyền từ lúc merge #27 đến lúc merge PR sửa |
| B. Sửa phân quyền ngay trong PR #27 | Thêm code sửa vào PR khôi phục | Không có khoảng thời gian `main` mang lỗi | PR lẫn "áp lại" với "viết mới", khó review; lệch bản lưu; kéo dài thời gian khôi phục |
| C. Giữ nguyên và coi là cố ý cho demo | Chỉ ghi chú trong PR và sổ | Không tốn công | Dữ liệu thật mở cho người chưa đăng nhập; trái `V6` và `verify_supabase.sql`; không có lý do chấp nhận được |

### Quyết định

Chọn A. Issue #28 theo dõi việc sửa phân quyền (chặn route theo phiên đăng nhập, bỏ `ADMIN_ID` và khóa cứng, sửa test BE trên). Không sửa code trong PR #27, không đổi schema hay dữ liệu trên Supabase.

### Kết quả thực tế (điền sau)

Điền khi PR sửa phân quyền (Issue #28) được merge: ngày merge, số PR, kết quả test.
