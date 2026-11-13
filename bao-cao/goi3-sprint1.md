# Báo cáo Sprint 1

Nhóm `N02` · Đề tài: `ĐT-E3` Cổng thông tin cho chiến dịch tình nguyện mùa hè · Đánh giá chéo: `N02` review `N01` · Thành viên và vai Sprint 1: `N02-A` (Quản trị dự án Sprint 1, Vận hành & chi phí), `N02-B` (Chủ sản phẩm), `N02-C` (Vận hành & chi phí), `N02-D` & `N02-E` (Phụ trách chất lượng).

## 1. Cam kết và thực tế

- **Cam kết đầu Sprint 1:** 6 hạng mục `HM1`–`HM6` (`#2`–`#7`, phạm vi `F01`–`F04`, ước lượng `24 / 37 / 58` giờ).
- **Thực tế hoàn thành:** Nhóm hoàn thành sớm cả `HM1`–`HM6` (`PR #15`–`#20`, đóng `#2`–`#7` ngày `23–25/10/2026`), tạm hoàn tác `main` về khung Sprint 0 (`61fe17b`) qua `#21` / `PR #22` (`31/10/2026`, `QĐ-01`) để nộp đúng phạm vi Gói 2, rồi khôi phục trọn `HM1`–`HM6` qua `#26` / `PR #27` (`08/11/2026`, giữ 4 tệp Gói 2; `81/81` test FE đạt, còn `7` lỗi lint FE và `20/45` test BE lỗi với `-Dtest.supabaseSchema=true`). Đến `13/11/2026`, `#26` đã đóng (`08/11`), milestone `Sprint 1` đã đóng `8/12` hạng mục (`#1`–`#7`, `#21`; riêng `#26` đã đóng nhưng chưa gắn milestone).
- **Chưa xong và lý do:**
  - 5 Issue đang mở cho nghiệm thu và lỗi sau khôi phục: `#28` (lỗi phân quyền khu điều phối `HM3`/`HM4`, tách giữ lại theo `QĐ-02`, chưa gắn nhãn/milestone); `#30` (`N02-B` nghiệm thu lại `HM1`–`HM6`); `#31`–`#33` (lỗi API quản lý ca, công khai chiến dịch và phiên/quyền điều hướng phát hiện khi chạy thử nền `bb6008b` ngày `12/11/2026`, đang sửa trên các PR đang mở: `PR #36` nhánh `fix/quan-ly-ca-api`, `PR #37` nhánh `fix/chien-dich-cong-khai`, `PR #35` nhánh `fix/phien-quyen-dieu-huong`).
  - **Dọn email giả `@example.test` (chưa làm, trễ so với dự kiến `10/11` trong lịch biểu của `N02-E`):** Hiện chưa mở Issue/PR dọn; trên `origin/main` vẫn còn `95` dòng chứa `example.test` ở `19` tệp (trong đó `quet_rieng_tu` bắt `93` chỗ email `@example.test` ở mục `Chưa đạt` — vì `EMAIL_BO_QUA` chỉ bỏ qua `@example.(com|org|net)` — làm workflow `kiem-goi` thoát mã `1`; ngoài ra còn `6` **cảnh báo** dãy 8 chữ số giống MSSV ở `manifest.json` và `fixtures.ts`, không đánh trượt gói).

## 2. Sáu con số

> *Ghi chú nguồn:* Số chính thức chép từ `Actions → kiem-goi → Summary` sau khi `N02-A` chạy cuối Sprint 1 (run gần nhất trên Actions là `42562592657` ngày `09/11/2026`, `failure`). Bảng dưới là số tham chiếu tạm từ `sau_con_so` tại `13/11/2026` (khi `#30`–`#33` và `PR #34`–`#37` còn mở), cần cập nhật lại ngay sau khi `N02-A` chạy `kiem-goi`.

| Con số | Sprint này | Sprint trước |
|---|---|---|
| Velocity | `8` hạng mục (`43,0` giờ khả năng nhất; `8/12` đã đóng) *(tạm 13/11)* | `0` hạng mục (Sprint 0, `n = 0`) |
| Cycle time trung bình | `10,5` ngày (`n = 8`; từ tạo tới đóng) | `—` (`n = 0`) |
| Sai số ước lượng | `−41%` (`25,2 / 43,0` giờ; `n = 8`) | `—` (`n = 0`) |
| Tỷ lệ chấp nhận PR tác tử lần đầu | `3/10` (`30%`; `n = 10` PR tác tử) | `—` (`n = 0`) |
| Tỷ trọng thẩm định | `34%` (`8,5 / 25,2` giờ; `n = 10` PR) | `—` (`n = 0`) |
| Chi phí token | `0 đ` (`n = 10` PR) | `—` (`n = 0`) |

**Nhận xét xu hướng:** So với Sprint 0 chỉ dựng khung nền (`n = 0`), Sprint 1 giao được `8/12` hạng mục với sai số ước lượng `−41%` và chi phí token `0 đ`, nhưng tỷ lệ PR tác tử đạt lần đầu mới `30%` (`3/10`) và thẩm định chiếm `34%`, cho thấy cần kiểm tra kỹ phân quyền/chạy thử trước khi mở PR và gắn đủ milestone cho `#26` trước khi `N02-A` chạy `kiem-goi`.

## 3. Quyết định và sự cố

- **`QĐ-01` (hoàn tác Gói 2 & khôi phục Sprint 1):** Hoàn tác `main` về `61fe17b` (`#21`/`PR #22`) rồi khôi phục `HM1`–`HM6` (`#26`/`PR #27`); đã điền `Kết quả thực tế` tại mục `QĐ-01` trong `nhat-ky-quyet-dinh.md`.
- **`QĐ-02` (tách riêng lỗi phân quyền `HM3`/`HM4`):** Chấp thuận giữ hiện trạng phân quyền khi gộp `PR #27` để có nền chạy chung và tách sang `#28` — ghi tại mục `QĐ-02` trong `nhat-ky-quyet-dinh.md`.
- **Sự cố `SC-08` (đợt 1) & `QĐ-03` (bản thảo của `N02-C`):** Đã hợp nhất phiếu `phieu-su-co/dot1_N02_SC-08.md` (`PR #29`, `log-tac-tu/phieu-dot1.md`); `N02-C` đã mở `PR #34` (`docs/qd03-sc08`, hiện còn mở) viết mục `QĐ-03 · Xử lý SC-08 (đợt 1)` trên `nhat-ky-quyet-dinh.md`, chờ chốt lựa chọn và đánh đổi sau họp.
- **Cần hỗ trợ:** Không vướng hỗ trợ ngoài nhóm; nội bộ cần chốt `QĐ-03` (`PR #34`), dọn `@example.test`, gắn milestone `Sprint 1` cho `#26`, đóng `#28`, `#30`–`#33` (qua `PR #35`–`#37`) và để `N02-A` chạy `kiem-goi` trước khi gắn thẻ `goi-3`.

## 4. Retro ba dòng

<!-- điền: ý kiến thật của từng thành viên N02-A, N02-B, N02-C, N02-D, N02-E cho 3 dòng (điều làm tốt; điều chưa tốt; điều sẽ đổi ở Sprint 2 kèm người phụ trách) -->

- **Điều làm tốt:** `[Chờ góp ý thật của N02-A, N02-B, N02-C, N02-D, N02-E]`
- **Điều chưa tốt:** `[Chờ góp ý thật của N02-A, N02-B, N02-C, N02-D, N02-E]`
- **Điều sẽ đổi ở Sprint 2:** `[Chờ góp ý thật của N02-A, N02-B, N02-C, N02-D, N02-E và chỉ định rõ người phụ trách từng thay đổi]`

## Phần bổ sung: Lịch biểu và đường găng

> *Lưu ý cập nhật mốc 13/11:* Bảng và hình [lich-bieu-duong-gang.png](hinh/lich-bieu-duong-gang.png) dưới đây là bản gốc của `N02-E` lập lúc `13:17 ngày 08/11` (ngay trước khi `PR #27` merge `#26` lúc `13:32 ngày 08/11`). Tính đến `13/11`: **`#26` đã hoàn thành và đóng**; **`Sửa phân quyền HM3/HM4` đã mở thành Issue `#28`**; **`Dọn email giả @example.test` (dự kiến `10/11`) vẫn chưa làm**; và **đã phát sinh thêm `#30`–`#33`** — cần vẽ lại hình và cập nhật bảng nếu muốn phản ánh đúng mốc kết thúc Sprint 1.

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
