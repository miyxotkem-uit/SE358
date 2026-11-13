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

![Gantt phần việc còn lại từ 08/11 đến Gói 6](hinh/lich-bieu-duong-gang.png)

Thời lượng kỳ vọng tính theo PERT, te = (thấp + 4 × khả năng nhất + cao) / 6, từ ước lượng ghi trên Issue. Dự trữ tính bằng giờ công theo phương pháp đường găng.

| Việc | te (giờ) | Phụ thuộc | Dự kiến | Dự trữ (giờ) |
|---|---|---|---|---|
| #26 Khôi phục Sprint 1 (PR #27) | 2,2 | — | 08–09/11 | 0 |
| Dọn email giả `@example.test` | 1,1 | #26 | 10/11 | 31,6 |
| Sửa phân quyền HM3/HM4 (Issue mới, ước lượng tạm 3/4/6) | 4,2 | #26 | 10–15/11 | 3,7 |
| #8 HM7 Xem/xuất danh sách đăng ký | 4,7 | phân quyền | 16–25/11 | 11,5 |
| #9 HM8 Xem lịch, đổi/hủy ca | 7,8 | #26 | 16–21/11 | 0 |
| #10 HM9 Điểm danh, chốt/mở lại | 6,2 | #9, phân quyền | 22–25/11 | 0 |
| #11 HM10 Tổng hợp, công bố số liệu | 6,3 | #10 | 26–29/11 | 0 |
| #12 HM11 Hồi quy F01–F07 | 8,2 | #8, #11 | 30/11–06/12 | 0 |
| #13 HM12 README, nghiệm thu bàn giao | 4,2 | #12 | 07–13/12 | 0 |

**Đường găng:** #26 → HM8 → HM9 → HM10 → HM11 → HM12, dài 34,8 giờ công (σ ≈ 2,2 giờ). Mọi hạng mục còn lại nằm trên một chuỗi phụ thuộc dữ liệu: đổi ca tạo Attendance, điểm danh chốt ca, báo cáo chỉ tính ca đã chốt. Vì vậy trễ ở HM8 làm trễ thẳng Gói 4. HM7 và sửa phân quyền có dự trữ, có thể giao người khác làm song song.

**Mốc:** Gói 3 ngày 15/11 · Gói 4 ngày 29/11 · Review chéo ngày 06/12 · Gói 5 ngày 13/12 · Gói 6 ngày 20/12 (bàn giao kho mã tại thẻ `goi-6`) · TH3 ngày 26/12. Tuần 11 (14–19/12) để làm đệm: người ngoài nhóm thử README trên máy sạch và sửa tồn đọng.

**Điều chỉnh so với Gói 2:** Gói 2 ghi "bàn giao đầu tuần 13". Theo hướng dẫn đồ án, Gói 6 hạn 20/12, cuối tuần 11. Lịch biểu này dời HM12 về Sprint 3 cho khớp milestone trên GitHub.
