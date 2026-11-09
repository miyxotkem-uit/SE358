# Phiếu sự cố đã sinh — SC-08 · Người dùng bác bỏ

| Ô | Nội dung |
|---|---|
| Nhóm | N02 (cụm 1, vị trí 2) |
| Đề tài | ĐT-E3 |
| Đợt | 1 |
| Mã đợt | NVCGFT |
| Ngày chạy | 2026-11-09 · người chạy N02-B |
| Commit kho mã | 4bbe25c42f9df5b47a8f94f0e0cd58f01c1a2b33 |
| Mã phiếu | SC-08 · theo ma trận: SC-08 · đổi theo đề tài: không (đợt 1 không áp dụng quy tắc đổi) |

## Tình huống khung (nguyên văn)
Buổi thử nghiệm với năm người dùng thật cho thấy tính năng chính mà nhóm đã dồn công sức nhiều nhất bị hiểu sai và gần như không ai dùng được.

## Tình huống may đo
Người điều hành buổi thử nghiệm báo lại (chi tiết buổi thử là giả định): ngày 09/11/2026, năm người dùng thật thuộc persona Điều phối viên chiến dịch, ít thời gian và không rành công nghệ, thử tính năng F02 Quản lý chiến dịch, hoạt động và ca (HM3, HM4, phụ trách N02-E) trên bản `main` khôi phục ngày 08/11/2026. Tính năng chính mà nhóm đã dồn công sức nhiều nhất bị hiểu sai và gần như không ai dùng được. Sau khi bấm "Lưu nháp", người thử tin chiến dịch đã hiện cho tình nguyện viên. Họ không nhận ra phải tạo "hoạt động" trước rồi mới thêm "ca" bên trong hoạt động, không tìm thấy nút "Xem trước & công bố" vì nút này nằm ở trang danh sách ca, và đọc "Đóng nhận đăng ký" thành hủy cả chiến dịch.

## Tham số cố định
- Buổi thử nghiệm với đúng **năm** người dùng thật.
- Tính năng bị bác bỏ là tính năng chính nhóm dồn công sức nhiều nhất.
- Kết quả ghi đúng như phiếu gốc: "bị hiểu sai và gần như không ai dùng được"; tác tử không tự đặt tỷ lệ [cần GV xác nhận].

## Số liệu
- Số liệu tra bảng = không có · nguồn: `.se358/01a_danh_muc_phieu.md`, mục SC-08 ("Không có số liệu tra bảng").
- Tỷ lệ người dùng hiểu sai = không tự đặt · nguồn: danh mục, tham số cố định thứ ba: "tác tử không tự đặt tỷ lệ [cần GV xác nhận]".
- Giờ công đã ghi của F02 = 7,5 giờ · nguồn: `so-uoc-luong.csv` dòng 5 (#4 HM3) và dòng 6 (#5 HM4), cột `gio_cong` · công thức: 4 + 3,5 = 7,5.
- Ước lượng khả năng nhất của F02 = 12 giờ · nguồn: `so-uoc-luong.csv` dòng 5–6, cột `uoc_kha_nang`; khớp Issue #4, #5 · công thức: 6 + 6 = 12.
- Sai số ước lượng của F02 = −37,5% · nguồn: hai dòng trên · công thức: (7,5 − 12) ÷ 12 = −0,375.
- Thời gian tác tử chạy cho F02 = 305 phút · nguồn: `so-uoc-luong.csv` dòng 5–6, cột `tac_tu_phut` · công thức: 180 + 125 = 305.
- Số vòng tác tử cho F02 = 28 · nguồn: `so-uoc-luong.csv` dòng 5–6, cột `vong` · công thức: 12 + 16 = 28.
- Giờ thẩm định và làm lại của F02 = 2,5 giờ thẩm định, 2,5 giờ làm lại · nguồn: `so-uoc-luong.csv` dòng 5–6, cột `tham_dinh`, `lam_lai` · công thức: 1,5 + 1 = 2,5; 1 + 1,5 = 2,5.
- Tổng giờ công Sprint 1 = 25,25 giờ · nguồn: `so-uoc-luong.csv` các dòng milestone `Sprint 1` (#1, #2, #3, #4, #5, #6, #7, #21), cột `gio_cong`; `ket-qua.md` ghi 25,2 giờ, n = 8 · công thức: 6,25 + 2 + 2 + 4 + 3,5 + 2,5 + 3 + 2 = 25,25.
- Tỷ trọng giờ công Sprint 1 dồn cho F02 = 29,7% · công thức: 7,5 ÷ 25,25 = 0,297.
- Chi phí công sức quy đổi của F02 = 1.125.000 đồng (1,125 triệu đồng) · nguồn: đơn giá 150.000 đ/giờ công ở `bao-cao/goi2-ke-hoach.md` mục 1.4 · công thức: 7,5 × 150.000 = 1.125.000 đồng; bằng 1.125.000 ÷ 110.000.000 = 1,02% trần ngân sách 110 triệu đồng (gói ràng buộc ĐT-E3).
- Chi phí token của F02 = 0 đồng · nguồn: `so-uoc-luong.csv` dòng 5–6, cột `token_dong`.
- Mốc thời gian của F02 · nguồn: `gh pr list`, `gh issue list`: PR #17 (HM3) và PR #19 (HM4) merge ngày 24/10/2026; Issue #4, #5 đóng ngày 25/10/2026; mã bị gỡ khỏi `main` ở PR #22 ngày 31/10/2026; khôi phục vào `main` ở PR #27 ngày 08/11/2026 (Issue #26).
- Hạn milestone Sprint 1 = 15/11/2026 · nguồn: `gh issue list`, trường `milestone.dueOn` của Issue #2–#7.
- Lỗi đang mở trên khu điều phối F02 = 1 Issue (#28, phân quyền HM3/HM4) · nguồn: `gh issue list`; `nhat-ky-quyet-dinh.md` mục QĐ-02.
- Ngày buổi thử nghiệm = không đủ dữ liệu · đã tìm: `bao-cao/goi2-ke-hoach.md`, `bao-cao/goi3-sprint1.md`, `nhat-ky-quyet-dinh.md`, hạng mục và PR; ngày 09/11/2026 trong tình huống là giả định, trùng ngày chạy phiếu.

## Giá trị trung gian để kiểm lại
- K = `N02-NVCGFT` · S = 78 + 48 + 50 + 45 + 78 + 86 + 67 + 71 + 70 + 84 = **677** (kiểm lại bằng `python3 -c "print(sum(map(ord,'N02-NVCGFT')))"` → 677).
- Ô 1 (tính năng; băm chỉ dùng khi hoà): S_1 = 677 + 1 = 678 · danh sách ứng viên theo tổng `gio_cong` trong `so-uoc-luong.csv`, sắp giảm dần, gộp hạng mục cùng tính năng, hoà thì theo số hạng mục tăng dần (n = 7):
  1. F02 — #4 HM3 + #5 HM4 = 7,5 giờ
  2. #1 HM0 Khung dự án và CI (không phải tính năng người dùng thấy được) = 6,25 giờ
  3. F01 — #2 HM1 + #3 HM2 = 4 giờ
  4. #26 Khôi phục Sprint 1 (không phải tính năng) = 3,75 giờ
  5. F04 — #7 HM6 + #8 HM7 = 3 + 0 = 3 giờ
  6. F03 — #6 HM5 = 2,5 giờ
  7. #21 Điều chỉnh thứ tự tích hợp (không phải tính năng) = 2 giờ
  
  Giá trị lớn nhất 7,5 giờ chỉ có một ứng viên (n = 1 ở mức lớn nhất), không hoà → không băm; S_1 không được dùng · chọn → **F02 Quản lý chiến dịch, hoạt động và ca (HM3, HM4)**.
- Năm người dùng: không phải ô băm trong danh mục. Persona lấy từ gói ràng buộc ĐT-E3 theo người dùng của tính năng: F02 nằm trong khu điều phối (`src/fe/src/routes/paths.ts`, đường dẫn `/dieu-phoi/...`) → persona Điều phối viên chiến dịch (ít thời gian, không rành công nghệ).
- Người phụ trách: N02-E · nguồn: ô **Người phụ trách** của Issue #4 và #5; cột `phu_trach` dòng 5–6 của `so-uoc-luong.csv`.
- Chỗ hiểu sai lấy từ luồng giao diện có thật ở commit `4bbe25c`:
  - nút "Lưu nháp" và thông báo "Đã lưu nháp chiến dịch…" (`src/fe/src/features/campaign-management/hm3/CampaignPage.tsx`);
  - ca được tạo bên trong hoạt động, đường dẫn `/dieu-phoi/chien-dich/:campaignId/hoat-dong/:activityId/ca/tao-moi` (`src/fe/src/routes/paths.ts`);
  - liên kết "Xem trước & công bố" chỉ có ở trang danh sách ca (`src/fe/src/features/campaign-management/hm4/shifts/ShiftListPage.tsx`), trang thông tin chiến dịch không có nút công bố;
  - trang "Đóng nhận đăng ký" (`src/fe/src/features/campaign-management/hm4/lifecycle/LifecyclePage.tsx`).

## Việc nhóm phải làm
Ghi thành một mục Sổ NKQĐ gồm bốn phần:
1. Phân tích tác động có số liệu trên phạm vi, tiến độ, chi phí và chất lượng; nhận định như "ảnh hưởng nhiều" không được chấp nhận.
2. Ba phương án khác nhau về bản chất, mỗi phương án nêu làm gì, tốn thêm bao nhiêu, được gì, mất gì.
3. Phương án chọn và người quyết định.
4. Cái phải đánh đổi khi chọn phương án đó, kể cả đường cơ sở bị thay đổi.
Như mọi mục Sổ NKQĐ, trường "Kết quả thực tế" điền ở gói sau.

## Điều nhóm phải chứng minh
Phân biệt được output và outcome; dám thay đổi hướng đi thay vì bảo vệ công sức đã bỏ ra.

## Gói nộp
Gói 3, hạn cuối tuần 6 · nộp kèm: tệp phiếu này, log phiên, mục Sổ NKQĐ.

## Chỗ không đủ dữ liệu hoặc chờ giảng viên xác nhận
- Tỷ lệ người dùng hiểu sai: "tác tử không tự đặt tỷ lệ [cần GV xác nhận]" (chép nguyên câu của danh mục).
- Ngày buổi thử nghiệm: không đủ dữ liệu (đã tìm `bao-cao/goi2-ke-hoach.md`, `bao-cao/goi3-sprint1.md`, `nhat-ky-quyet-dinh.md`, hạng mục và PR); ngày 09/11/2026 là giả định.
- Ngày phát động thực tế của chiến dịch: chưa được xác nhận (`bao-cao/goi2-ke-hoach.md` mục 1.3), nên chưa tính được số ngày còn lại tới ngày phát động.
- Mã run kiem-goi 42562592657 do người chạy cung cấp; nội dung `ket-qua.md` không ghi mã run và phiên này không kiểm được bằng `gh run view` (lệnh không được duyệt).
