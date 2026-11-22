# Phiếu sự cố đã sinh — SC-05 · Sức ép cạnh tranh

| Ô | Nội dung |
|---|---|
| Nhóm | N02 (cụm 1, vị trí 2) |
| Đề tài | ĐT-E3 |
| Đợt | 2 |
| Mã đợt | SFJ7NB |
| Ngày chạy | 2026-11-22 · người chạy N02-A |
| Commit kho mã | `a4b03396fab2379f65a0d25cea4429ad6e3b3a05` — bản xuất main qua GitHub REST API, không lấy HEAD của bản cũ trên máy |
| Mã phiếu | SC-05 · theo ma trận: SC-05 · đổi theo đề tài: không, theo phân công goi4v2.pdf trang 3 (N02 không thuộc bảng đổi đợt 2) |

## Tình huống khung (nguyên văn)

Một sản phẩm cạnh tranh vừa ra mắt tính năng tương tự. Ban lãnh đạo yêu cầu rút ngắn thời gian ra mắt hai tuần, giữ nguyên phạm vi và ngân sách.

## Tình huống may đo

Ngày 22/11/2026, trong tình huống mô phỏng, ban lãnh đạo thông báo một sản phẩm cạnh tranh giả định vừa ra mắt tính năng điểm danh, chốt và mở lại theo ca, tương tự HM9 (#10), đang ghi N02-E phụ trách trong backlog. Ban lãnh đạo yêu cầu nhóm N02 đưa mốc bàn giao kho mã từ 20/12/2026 về 06/12/2026, rút đúng 14 ngày, giữ nguyên phạm vi F01–F07 và trần ngân sách 110.000.000 đồng. Tại commit được đọc, #9, #12, #13, #42 và #57 còn mở, tổng 26,5 giờ công khả năng nhất. Yêu cầu áp dụng cho cả kiểm thử hồi quy và nghiệm thu bàn giao, không chỉ hoàn tất giao diện. Đây là giả định phục vụ môn học, không phải thông báo của một nhà cung cấp hay đối thủ có thật.

## Tham số cố định

- Rút ngắn thời gian ra mắt đúng **hai tuần** (14 ngày).
- Giữ nguyên phạm vi và ngân sách.

## Số liệu

- Mốc bàn giao kho mã đang được công bố: **20/12/2026**; nguồn: `bao-cao/goi3-sprint1.md`, mục Lịch biểu và đường găng, dòng “Mốc” và “Điều chỉnh so với Gói 2”. Đây là đường cơ sở cập nhật sau kế hoạch Gói 2 vốn ghi đầu tuần 13.
- Mốc chịu sức ép trong mô phỏng = 20/12/2026 − 14 ngày = **06/12/2026**. Khoảng cách ngày tính bằng lịch, không phải 14 ngày công.
- Trần ngân sách **110.000.000 đ**, đơn giá **150.000 đ/giờ công**; nguồn: `bao-cao/goi2-ke-hoach.md`, mục 1.4. Giữ nguyên trần, không tự tăng ngân sách.
- Backlog cam kết còn mở tại mốc đọc, lấy từ Sổ Ước lượng sinh bằng script của kho ngày 22/11/2026:

| Hạng mục | Công việc | Thấp / khả năng nhất / cao (giờ công) | Phụ trách theo ô trong Issue |
|---|---|---|---|
| #9 | HM8: FR05 — Xem lịch, đổi và hủy ca | 5 / 7.5 / 12 | N02-D |
| #12 | HM11: Hồi quy tích hợp F01–F07 và các tình huống cạnh tranh | 5 / 8 / 12 | không đủ dữ liệu |
| #13 | HM12: Hoàn thiện README và nghiệm thu bàn giao | 3 / 4 / 6 | không đủ dữ liệu |
| #42 | HM: Sửa trải nghiệm F02 theo phiếu SC-08 (QĐ-03, phương án A) | 4 / 6 / 9 | không đủ dữ liệu |
| #57 | HM: TL-03 Kiểm lại #7 AC02 (giành chỗ cuối) trên main | 0.5 / 1 / 2 | N02-B |

- Tổng giờ khả năng nhất còn mở = 7,5 + 8 + 4 + 6 + 1 = **26,5 giờ**, tương đương **3.975.000 đ** theo đơn giá. Đây là tổng ước lượng gốc của các việc chưa đóng, không phải khối lượng chưa làm hay dự báo chi phí chắc chắn: #9, #42, #57 đã có PR chờ review.

## Giá trị trung gian để kiểm lại

- g = 2; cụm = floor((2 − 1) / 5) + 1 = 1; vị trí nhóm = ((2 − 1) mod 5) + 1 = 2.
- Ma trận: vị trí 2, đợt 2 → SC-05. Phân công Gói 4 xác nhận không đổi cho N02. Chưa có bản riêng của bảng đổi do giảng viên phát; nguồn xác nhận là phân công được người chạy cung cấp.
- K = `N02-SFJ7NB`.
- Mã ASCII = 78 + 48 + 50 + 45 + 83 + 70 + 74 + 55 + 78 + 66 = **647**; đã tính lại độc lập.
- Ô 1: S_1 = 647 + 1 = **648**. Danh sách tính năng người dùng thấy được gồm HM1–HM10 (#2–#11), xếp mã Issue tăng dần; không lấy HM0 nền dự án, HM11 hồi quy, HM12 bàn giao hay Issue sửa lỗi làm tính năng mới:
  1. #2 — HM1: FR01 - Đăng ký và đăng nhập
  2. #3 — HM2: FR01 - Phân quyền tình nguyện viên và điều phối viên
  3. #4 — HM3: FR02 - Quản lý chiến dịch và hoạt động
  4. #5 — HM4: FR02 - Quản lý và công bố ca hoạt động
  5. #6 — HM5: FR03 - Tra cứu và lọc cơ hội tình nguyện
  6. #7 — HM6: FR04 - Đăng ký ca và xác nhận chỗ an toàn
  7. #8 — HM7: FR04 — Điều phối viên xem và xuất danh sách đăng ký
  8. #9 — HM8: FR05 — Xem lịch, đổi và hủy ca
  9. #10 — HM9: FR06 — Điểm danh, chốt và mở lại theo ca
  10. #11 — HM10: FR07 - Tổng hợp, xuất và công bố số liệu chiến dịch
- n = 10; vị trí = (648 mod 10) + 1 = **9** → **#10 / HM9 / F06**.
- Thành viên neo = **N02-E**, lấy trực tiếp ô Người phụ trách của #10, không suy từ người commit. Theo phân công Gói 4, N02-D làm BE-HM9 và N02-E làm FE-HM9; không đổi ngược dữ liệu Issue trong phiếu.

## Việc nhóm phải làm

Ghi thành một mục Sổ NKQĐ gồm bốn phần:
1. Phân tích tác động có số liệu trên phạm vi, tiến độ, chi phí và chất lượng.
2. Ba phương án khác nhau về bản chất; mỗi phương án nêu làm gì, tốn thêm bao nhiêu, được gì, mất gì.
3. Phương án chọn và người quyết định.
4. Cái phải đánh đổi, kể cả đường cơ sở bị thay đổi.

Trường Kết quả thực tế điền ở gói sau. Không sửa phiếu sau khi phát hành; phần xử lý thuộc QĐ-04.

## Điều nhóm phải chứng minh

Nén tiến độ luôn phát sinh chi phí; nhóm cần định lượng và trình bày rõ, không nhận lời khi chưa tính.

## Gói nộp

Gói 4 · trước 23:59 ngày 29/11/2026 · nộp kèm phiếu này, `log-tac-tu/phieu-dot2.md`, mục QĐ-04 trong Sổ NKQĐ.

## Chỗ không đủ dữ liệu hoặc chờ giảng viên xác nhận

- Ngày phát động chiến dịch/ngày ra mắt sản phẩm ngoài môn học chưa được xác nhận trong kế hoạch (mục 1.3). Mốc 20/12 là bàn giao kho mã đã công bố, không khẳng định đó là ngày phát động thật. Nhóm cần xác nhận cách ánh xạ mốc ra mắt của SC-05; không thay mốc Gói 4 thành ngày ra mắt.
- Bản riêng của bảng đổi đợt 2 chưa có trong dữ liệu; goi4v2.pdf xác nhận N02 giữ SC-05.
- Chưa có số giờ khả dụng từng ngày, ước lượng công việc còn lại sau các PR đang mở và chi phí hạ tầng thực tế. Không quy 26,5 giờ công thành số ngày lịch hay tự nhận khả thi.
- #12, #13, #42 chưa có mã phụ trách trong ô tương ứng tại thời điểm xuất; ghi không đủ dữ liệu. Các đề xuất phân công trong PDF không được trình bày như Issue đã được sửa.
