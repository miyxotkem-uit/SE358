# Báo cáo Sprint 1

Nhóm `N02` · Đề tài: `ĐT-E3` Cổng thông tin cho chiến dịch tình nguyện mùa hè · Đánh giá chéo: `N02` review `N01` · Thành viên và vai Sprint 1: `N02-A` (Quản trị dự án Sprint 1, Vận hành & chi phí), `N02-B` (Chủ sản phẩm), `N02-C` (Vận hành & chi phí), `N02-D` & `N02-E` (Phụ trách chất lượng).

## 1. Cam kết và thực tế

- **Cam kết đầu Sprint 1:** 6 hạng mục `HM1`–`HM6` (`#2`–`#7`, `F01`–`F04`, ước lượng `24 / 37 / 58` giờ).
- **Thực tế (`15/11/2026`):** **`15/15` hạng mục milestone `Sprint 1` đã đóng**, cùng `#26` đóng ngoài milestone. `HM1`–`HM6` xong sớm (`23–25/10`); `main` hoàn tác về Sprint 0 để nộp Gói 2 rồi khôi phục (`QĐ-01`); các việc phát sinh sau khôi phục (`#28`, `#31`–`#33`, `#39`) đã xử lý. Nghiệm thu `#30` (`14/11`) đạt `37/38` tiêu chí, trượt `#7 HM6 AC02` (tranh chỗ cuối trả HTTP `500`), đã gộp bản sửa ở `#44` / `PR #45`.
- **Chưa xong và lý do:**
  - `#42` (sửa trải nghiệm `F02` theo `SC-08`) chuyển sang **Sprint 2** vì nhóm chọn phương án A theo `QĐ-03`.
  - Còn `1` email `@example.test` tại `RegistrationRaceIntegrationTest.java:66` làm mục email của `kiem-goi` còn `Chưa đạt`, do `PR #45` gộp sau đợt dọn email của `PR #40` và chưa chạy lại `quet_rieng_tu()`.
  - Chưa kiểm lại `#7 HM6 AC02` và kiểm thử tổng hợp trên `main`, do `PR #43` và `PR #45` mới gộp cuối ngày `14/11` sau lượt nghiệm thu `#30`.
  - Thiếu `docs/kiem-thu-tay-sprint1.md` và `docs/loi-kiem-thu-sprint1.md` do kết quả kiểm thử tay mới ghi trong bình luận `#30`, `#44` và `log-tac-tu/PR-35`–`PR-37`, chưa đưa thành tệp vào kho; `#26` sót gắn milestone khi mở Issue khôi phục.

## 2. Sáu con số

> *Nguồn:* `Actions → kiem-goi → Summary` ngày `15/11/2026` (`23` hạng mục, `17` PR có `Đóng #`; cảnh báo `#26` chưa gắn milestone, `#30` đóng không có PR ghi `Đóng #30`).

| Con số | Sprint này | Sprint trước (Sprint 0) |
|---|---|---|
| Velocity | `15` hạng mục (`76,0` giờ khả năng nhất) | `0` hạng mục (`n = 0`) |
| Cycle time trung bình | `7,5` ngày (`n = 15`) | `—` (`n = 0`) |
| Sai số ước lượng | `−38%` (`43,5 / 70,0` giờ; `n = 14`) | `—` (`n = 0`) |
| Tỷ lệ chấp nhận PR tác tử lần đầu | `5/16` (`31%`; `n = 16`) | `—` (`n = 0`) |
| Tỷ trọng thẩm định | `37%` (`16,3 / 43,5` giờ công; `n = 16`) | `—` (`n = 0`) |
| Chi phí token | `20.000 đ` (`n = 16`) | `0 đ` (`n = 0`) |

**Nhận xét xu hướng:** Nhóm đóng `15/15` hạng mục với sai số `−38%` và token `20.000 đ`, nhưng chỉ `31%` PR tác tử đạt lần đầu và thẩm định chiếm `37%` giờ công, nên Sprint 2 cần chạy thử và `kiem-goi` trước khi mở PR để giảm làm lại.

## 3. Quyết định và sự cố

- **`QĐ-01` (hoàn tác Gói 2 & khôi phục Sprint 1):** Hoàn tác `main` về Sprint 0 (`#21` / `PR #22`, `31/10`), rồi khôi phục `HM1`–`HM6` (`#26` / `PR #27`, `08/11`); đã điền `Kết quả thực tế`.
- **`QĐ-02` (tách sửa phân quyền `HM3`/`HM4`):** Giữ nguyên phân quyền khi gộp `PR #27` để tách `#28`; đã sửa ở `PR #43` (`14/11`). Mục `QĐ-02` chưa điền `Kết quả thực tế`.
- **Sự cố `SC-08` (đợt 1) & `QĐ-03`:** Phiếu `phieu-su-co/dot1_N02_SC-08.md`; họp `13/11/2026` cả nhóm chốt **phương án A** (sửa trải nghiệm `F02`, giữ phạm vi), mở `#42` (`4 / 6 / 9` giờ, `te ≈ 6,2` giờ ≈ `930.000 đ`) sang Sprint 2; đã merge `PR #34`.

## 4. Retro ba dòng

*(Tổng hợp từ nhật ký thực hiện các PR trong `log-tac-tu/` và `nhat-ky-quyet-dinh.md`.)*

- **Điều làm tốt:** `N02-A` giữ kỷ luật nhánh khi hoàn tác/khôi phục và review đều; `N02-B` kiểm thử tay, lập `SC-08`, xử lý `#44`; `N02-C` lập `QĐ-03` đủ số liệu và sửa phân quyền `HM3`/`HM4`; `N02-D` làm `F03`, `README` và phát hiện lệch đường găng khi review; `N02-E` phát hiện lỗi phân quyền khi review `PR #27`, làm `HM6`, vẽ PERT/Gantt và dọn `93` email giả.
- **Điều chưa tốt:** Chỉ `5/16` (`31%`) PR tác tử đạt lần đầu. Cần cải thiện: gắn milestone `#26`, chạy `kiem-goi` sớm (`N02-A`); đóng `#30` qua PR, lưu biên bản kiểm thử tay, tránh sót email ở `PR #45` (`N02-B`); điền `Kết quả thực tế` `QĐ-02` (`N02-C`); chốt đồng bộ báo cáo/log sau mỗi đợt merge (`N02-D`); dọn email đúng mốc `10/11`, thêm `#42` vào lịch biểu (`N02-E`).
- **Điều sẽ đổi ở Sprint 2:**
  - **Phụ trách `N02-A`:** Gắn đủ milestone khi mở Issue (bổ sung `#26`); chạy `kiem-goi` trước hạn gói 1–2 ngày.
  - **Phụ trách `N02-B`:** Lưu biên bản kiểm thử tay vào kho; kiểm lại `#7 AC02` trên `main`; chạy `quet_rieng_tu()` trước khi đẩy PR.
  - **Phụ trách `N02-C`:** Điền `Kết quả thực tế` `QĐ-02` ngay đầu Sprint 2; cập nhật `nhat-ky-quyet-dinh.md` sau mỗi PR đóng `QĐ`.
  - **Phụ trách `N02-D`:** Chốt đồng bộ báo cáo/log sau mỗi đợt merge lớn; chạy `kiem_pr`/`kiem_goi` trước khi gửi review.
  - **Phụ trách `N02-E`:** Sửa email ở `RegistrationRaceIntegrationTest.java:66` (cùng `N02-B`); kiểm mẫu log trước khi mở PR; thêm `#42` vào lịch biểu.

## Phần bổ sung: Lịch biểu và đường găng

> Bảng và hình dưới là bản mốc `13/11`. Đến `15/11`, các việc `#39`, `#31`–`#33`, `#30`, `#28` và `#44` đã đóng trong Sprint 1; `#42` (`te ≈ 6,2` giờ) sang Sprint 2 theo `QĐ-03`. Ngày `15/12`, `N02-E` bổ sung `#42` vào bảng và hình (#85): khoảng `16–25/11` lấy theo đầu Sprint 2 và ngày đóng thực tế (PR #54), dự trữ tính với `#42` là việc trước `#12`; đường găng không đổi.

![Gantt phần việc còn lại từ 13/11 đến Gói 6](hinh/lich-bieu-duong-gang.png)

Mốc trạng thái 13/11. Thời lượng kỳ vọng tính theo PERT, te = (thấp + 4 × khả năng nhất + cao) / 6, từ ước lượng ghi trên Issue. Dự trữ tính bằng giờ công theo phương pháp đường găng.

| Việc | te (giờ) | Phụ thuộc | Dự kiến | Dự trữ (giờ) |
|---|---|---|---|---|
| #39 Dọn email giả `@example.test` (PR #40) | 1,1 | — | 13–14/11 | 39,9 |
| #31 Màn quản lý ca qua API (PR #36) | 8,3 | — | 13–15/11 | 0 |
| #32 Tạo chiến dịch, trạng thái công khai (PR #37) | 6,3 | — | 13–15/11 | 16,0 |
| #33 Phiên, quyền, điều hướng (PR #35) | 5,2 | — | 13–15/11 | 6,8 |
| #30 Nghiệm thu HM1–HM6 | 6,3 | #31, #32, #33 | 16–18/11 | 14,0 |
| #28 Sửa phân quyền HM3/HM4 (ước lượng tạm 3/4/6) | 4,2 | #33 | 16–20/11 | 6,8 |
| #42 Sửa trải nghiệm F02 theo SC-08 (QĐ-03, PR #54; bổ sung 15/12) | 6,2 | — | 16–25/11 | 22,4 |
| #8 HM7 Xem/xuất danh sách đăng ký | 4,7 | #28 | 21–25/11 | 14,7 |
| #9 HM8 Xem lịch, đổi/hủy ca | 7,8 | #31 | 16–21/11 | 0 |
| #10 HM9 Điểm danh, chốt/mở lại | 6,2 | #9, #28 | 22–25/11 | 0 |
| #11 HM10 Tổng hợp, công bố số liệu | 6,3 | #10 | 26–29/11 | 0 |
| #12 HM11 Hồi quy F01–F07 | 8,2 | #8, #11, #30, #42 | 30/11–06/12 | 0 |
| #13 HM12 README, nghiệm thu bàn giao | 4,2 | #12 | 07–13/12 | 0 |

**Đường găng:** #31 → HM8 → HM9 → HM10 → HM11 → HM12, dài 41,0 giờ công (σ ≈ 2,5 giờ). Đổi ca cần API quản lý ca của #31, đổi ca tạo Attendance, điểm danh chốt ca, báo cáo chỉ tính ca đã chốt. Vì vậy trễ ở #31 hay HM8 làm trễ thẳng Gói 4. #32, #33, #28, #30 và HM7 có dự trữ, có thể giao người khác làm song song.

**Thay đổi so với bản 08/11:** #26 đã xong (đóng 08/11), bỏ khỏi lịch. Đường găng dài thêm 6,2 giờ vì #31–#33 (phát hiện khi chạy thử ngày 12/11) chen vào trước HM8, và #31 thay #26 làm điểm đầu đường găng. Dọn email trễ từ 10/11 sang 13–14/11 (đã xong ở PR #40, 14/11). Phân quyền HM3/HM4 đã thành Issue #28, nay chờ #33 vì hai việc cùng sửa phiên và quyền. #30 nghiệm thu trễ hạn 12/11, dời sang sau khi #31–#33 merge, nên HM11 chờ thêm #30. Đến 15/11, #28 và #30–#33 đã đóng trong Sprint 1, không cần dời milestone sang Sprint 2.

**Mốc:** Gói 3 ngày 15/11 · Gói 4 ngày 29/11 · Review chéo ngày 06/12 · Gói 5 ngày 13/12 · Gói 6 ngày 20/12 (bàn giao kho mã tại thẻ `goi-6`) · TH3 ngày 26/12. Tuần 11 (14–19/12) để làm đệm: người ngoài nhóm thử README trên máy sạch và sửa tồn đọng.

**Điều chỉnh so với Gói 2:** Gói 2 ghi "bàn giao đầu tuần 13". Theo hướng dẫn đồ án, Gói 6 hạn 20/12, cuối tuần 11. Lịch biểu này dời HM12 về Sprint 3 cho khớp milestone trên GitHub.
