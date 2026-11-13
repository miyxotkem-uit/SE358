# Báo cáo Sprint 1

<!-- điền: mã nhóm, đề tài, mã thành viên kèm vai trong sprint, mã nhóm đang review -->

<!-- Trang chính dài một trang, bốn mục cố định. Xoá mọi dòng giữ chỗ "điền" sau khi viết xong mục. -->

## 1. Cam kết và thực tế

<!-- điền: hạng mục đã cam kết đầu sprint, số hạng mục hoàn thành, việc chưa xong và lý do -->

## 2. Sáu con số

<!-- điền: chép sáu con số từ kết quả kiểm gói (tab Actions → kiem-goi → Summary), đặt cạnh sprint trước, kèm một câu nhận xét xu hướng -->

| Con số | Sprint này | Sprint trước |
|---|---|---|
| Velocity | | |
| Cycle time trung bình | | |
| Sai số ước lượng | | |
| Tỷ lệ chấp nhận PR tác tử lần đầu | | |
| Tỷ trọng thẩm định | | |
| Chi phí token | | |

## 3. Quyết định và sự cố

<!-- điền: quyết định lớn nhất của sprint và phiếu sự cố đã xử lý, mỗi việc một dòng, trỏ tới mục Sổ NKQĐ (QĐ-xx); việc cần hỗ trợ, nếu có -->

## 4. Retro ba dòng

<!-- điền: điều làm tốt; điều chưa tốt; điều sẽ đổi ở sprint sau, có người phụ trách -->

## Phần bổ sung: Lịch biểu và đường găng

![Gantt phần việc còn lại từ 13/11 đến Gói 6](hinh/lich-bieu-duong-gang.png)

Mốc trạng thái 13/11. Thời lượng kỳ vọng tính theo PERT, te = (thấp + 4 × khả năng nhất + cao) / 6, từ ước lượng ghi trên Issue. Dự trữ tính bằng giờ công theo phương pháp đường găng.

| Việc | te (giờ) | Phụ thuộc | Dự kiến | Dự trữ (giờ) |
|---|---|---|---|---|
| Dọn email giả `@example.test` (ước lượng tạm 1/1/1,5) | 1,1 | — | 13–14/11 | 39,9 |
| #31 Màn quản lý ca qua API (PR #36) | 8,3 | — | 13–15/11 | 0 |
| #32 Tạo chiến dịch, trạng thái công khai (PR #37) | 6,3 | — | 13–15/11 | 16,0 |
| #33 Phiên, quyền, điều hướng (PR #35) | 5,2 | — | 13–15/11 | 6,8 |
| #30 Nghiệm thu HM1–HM6 | 6,3 | #31, #32, #33 | 16–18/11 | 14,0 |
| #28 Sửa phân quyền HM3/HM4 (ước lượng tạm 3/4/6) | 4,2 | #33 | 16–20/11 | 6,8 |
| #8 HM7 Xem/xuất danh sách đăng ký | 4,7 | #28 | 21–25/11 | 14,7 |
| #9 HM8 Xem lịch, đổi/hủy ca | 7,8 | #31 | 16–21/11 | 0 |
| #10 HM9 Điểm danh, chốt/mở lại | 6,2 | #9, #28 | 22–25/11 | 0 |
| #11 HM10 Tổng hợp, công bố số liệu | 6,3 | #10 | 26–29/11 | 0 |
| #12 HM11 Hồi quy F01–F07 | 8,2 | #8, #11, #30 | 30/11–06/12 | 0 |
| #13 HM12 README, nghiệm thu bàn giao | 4,2 | #12 | 07–13/12 | 0 |

**Đường găng:** #31 → HM8 → HM9 → HM10 → HM11 → HM12, dài 41,0 giờ công (σ ≈ 2,5 giờ). Đổi ca cần API quản lý ca của #31, đổi ca tạo Attendance, điểm danh chốt ca, báo cáo chỉ tính ca đã chốt. Vì vậy trễ ở #31 hay HM8 làm trễ thẳng Gói 4. #32, #33, #28, #30 và HM7 có dự trữ, có thể giao người khác làm song song.

**Thay đổi so với bản 08/11:** #26 đã xong (đóng 08/11), bỏ khỏi lịch. Đường găng dài thêm 6,2 giờ vì #31–#33 (phát hiện khi chạy thử ngày 12/11) chen vào trước HM8, và #31 thay #26 làm điểm đầu đường găng. Dọn email trễ từ 10/11 sang 13–14/11 nhưng vẫn còn dự trữ; phải xong trước khi chạy `kiem-goi` cho Gói 3. Phân quyền HM3/HM4 đã thành Issue #28, nay chờ #33 vì hai việc cùng sửa phiên và quyền. #30 nghiệm thu trễ hạn 12/11, dời sang sau khi #31–#33 merge, nên HM11 chờ thêm #30. #28, #30–#33 đang gắn milestone Sprint 1 nhưng sẽ xong trong tuần 7, cần dời milestone sang Sprint 2 hoặc ghi rõ là việc chuyển tiếp.

**Mốc:** Gói 3 ngày 15/11 · Gói 4 ngày 29/11 · Review chéo ngày 06/12 · Gói 5 ngày 13/12 · Gói 6 ngày 20/12 (bàn giao kho mã tại thẻ `goi-6`) · TH3 ngày 26/12. Tuần 11 (14–19/12) để làm đệm: người ngoài nhóm thử README trên máy sạch và sửa tồn đọng.

**Điều chỉnh so với Gói 2:** Gói 2 ghi "bàn giao đầu tuần 13". Theo hướng dẫn đồ án, Gói 6 hạn 20/12, cuối tuần 11. Lịch biểu này dời HM12 về Sprint 3 cho khớp milestone trên GitHub.
