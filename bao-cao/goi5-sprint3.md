# Báo cáo Sprint 3

Nhóm `N02` · `ĐT-E3` Cổng thông tin cho chiến dịch tình nguyện mùa hè · N02 review `N01`. Nhóm được phân công review N02 là `N03`.

Theo phân công ngày 30/11, `N02-C` quản trị dự án, `N02-B` là chủ sản phẩm, `N02-A` phụ trách vận hành và chi phí, `N02-D` và `N02-E` phụ trách chất lượng.

**Tiến độ cập nhật ngày 06/12/2026**

## 1. Cam kết và thực tế

Cam kết [#12 · HM11](https://github.com/uit-se358-2026-hk1/se358-N02/issues/12) hồi quy F01–F07 (D) và [#13 · HM12](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13) hoàn thiện README, thử trên máy sạch và chuẩn bị hồ sơ bàn giao (E), với tổng ước lượng thấp, khả năng nhất và cao lần lượt là 8, 12 và 18 giờ công. Tại lần đối chiếu ngày 06/12, **#12 và #13 đều còn mở**. Báo cáo sẽ cập nhật số hạng mục hoàn thành theo kết luận nghiệm thu của B. D đã gửi kết quả hồi quy trong [PR #68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68). Theo QĐ-04, mốc của D là 04/12, E gửi kết quả thử máy sạch ngày 05/12 và B dự kiến nghiệm thu ngày 06/12.

## 2. Sáu con số

| Chỉ số | Sprint 3, tạm tính ngày 05/12 | Sprint 2, chốt Gói 4 |
|---|---:|---:|
| Velocity | 0/2 hạng mục đã đóng (0 giờ ước lượng của việc đã đóng) | 8 hạng mục (32,5 giờ) |
| Cycle time trung bình | Chưa có mẫu (n = 0) | 23,0 ngày (n = 8) |
| Sai số ước lượng | Chưa có mẫu (n = 0) | −65% (11,2/32,5 giờ, n = 8) |
| Tỷ lệ PR tác tử được chấp nhận lần đầu | Chưa có mẫu (n = 0) | 9/12 (75%) |
| Tỷ trọng thẩm định | Chưa có mẫu (n = 0) | 60% (6,7/11,2 giờ, n = 13) |
| Chi phí token | 0 đ được ghi nhận (n = 0 PR) | 0 đ (n = 13 PR) |

Nguồn Sprint 3: tính ngày 05/12/2026 từ Issues và PR GitHub bằng `tong_hop()` và `tinh()` của bộ kiểm gói, lọc milestone Sprint 3. [Cách tính](../scripts/sau_con_so.py) · [Sáu con số Sprint 2 tại thẻ goi-4](https://github.com/uit-se358-2026-hk1/se358-N02/blob/goi-4/bao-cao/goi4-sprint2.md#2-sáu-con-số).

Sprint 2 đã đóng 8 hạng mục. Tại mốc giữa kỳ Sprint 3, #12 và #13 còn mở, nên chưa có thời gian hoàn thành để so sánh. Các chỉ số dựa trên PR cũng chưa có mẫu đủ điều kiện. Sau mốc nghiệm thu dự kiến 06/12, N02-A đối chiếu kết quả của B và cập nhật bảng từ `ket-qua.md` của lần kiểm Gói 5 trước hạn nội bộ 11/12.

## 3. Quyết định và sự cố

- [QĐ-04 · SC-05](../nhat-ky-quyet-dinh.md#qđ-04--xử-lý-sc-05-đợt-2): chuẩn bị #12 song song #13, mục tiêu `06/12`, giữ F01–F07 và trần `110.000.000 đ`; chờ kết quả thực tế, lịch giờ khả dụng D/E và xác nhận cách hiểu mốc ra mắt.
- **SC-04 · Nhà cung cấp tăng giá.** C đã chạy mô phỏng ngày 02/12 với mã đợt `G5FVZ3`. Theo dự toán, nếu ở lại, tổng phí Supabase và Render từ tháng 01/2027 là 1.482.000 đ/tháng, vượt mốc S4 482.000 đ. Ngày 05/12, theo ủy quyền của nhóm, N02-B chọn B1 (Amazon RDS for PostgreSQL, Cognito và Lightsail). Nhóm giữ Supabase cho bản ứng viên nghiệm thu 06/12. Việc chuyển dự kiến bắt đầu từ 07/12. B chỉ quyết định chuyển người dùng trước hạn 13/12 khi kiểm tra dữ liệu, tài khoản, quyền, hồi quy F01–F07 và diễn tập quay lui đều đạt. Nếu chưa đạt, nhóm tiếp tục dùng Supabase. [Phiếu](../phieu-su-co/dot3_N02_SC-04.md) · [Log phiên](../log-tac-tu/phieu-dot3.md) · [QĐ-05 đã merge ngày 06/12 tại PR #78](https://github.com/uit-se358-2026-hk1/se358-N02/pull/78).

## 4. Retro ba dòng

- **Tiến độ đã có:** rà soát #12/#13 và đồng bộ người phụ trách #12 theo QĐ-04.
- **Đánh giá còn chờ:** kết quả hồi quy/thử máy sạch và retro cuối sprint; chưa kết luận hiệu quả cải tiến.
- **Theo dõi cải tiến Sprint 2.** D đã ghi cả hai lần chạy vào PR #68. Lệnh `npm test` có 223 ca đạt, 0 hỏng, 0 bỏ qua. Riêng tầng E2E của `npm run test:full` có 180 ca đạt, 66 hỏng, 0 bỏ qua. E sẽ ghi kết quả thử máy sạch, B kiểm tra đóng issue sau merge, A đối chiếu giờ từng vòng và C kiểm Gói 5 trước hạn hai ngày. [Retro Gói 4](https://github.com/uit-se358-2026-hk1/se358-N02/blob/goi-4/bao-cao/goi4-sprint2.md#4-retro-ba-dòng) · [Kết quả do D ghi tại PR #68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68).

## Phần bổ sung: EVM

**Mốc đo 05/12/2026, phạm vi hai hạng mục cam kết của Sprint 3.** Dự toán gốc gồm 8 giờ cho #12 và 4 giờ cho #13, tổng 1.800.000 đ theo đơn giá 150.000 đ/giờ. Bảng dùng quy tắc 0/100 theo nghiệm thu toàn hạng mục cho cả kế hoạch và thực tế. Theo QĐ-04, D giao kết quả hồi quy ngày 04/12, E giao kết quả thử máy sạch ngày 05/12 và B nghiệm thu ngày 06/12. Hai mốc giao kết quả trung gian chưa được phân bổ ngân sách riêng. [QĐ-04, bảng mốc nghiệm thu 06/12](https://github.com/uit-se358-2026-hk1/se358-N02/blob/04fec77/nhat-ky-quyet-dinh.md#qđ-04--xử-lý-sc-05-đợt-2)

| Chỉ số | Giá trị đến mốc đo | Căn cứ |
|---|---:|---|
| PV – giá trị kế hoạch | 0 đ | Theo quy tắc trên, giá trị kế hoạch được ghi nhận tại mốc nghiệm thu 06/12, khi đó PV đạt 1.800.000 đ. |
| EV – giá trị đạt được | 0 đ | #12 và #13 còn mở, chưa có kết luận nghiệm thu toàn hạng mục. |
| AC – chi phí thực tế | Chờ đối chiếu tổng | Hai PR ghi 3,25 giờ công và 0 đ token. N02-A ước tính thêm 1 giờ công. Phần công tạm tính là 4,25 × 150.000 = **637.500 đ**. Tổng AC còn phụ thuộc giờ công của các phần khác và phí API/hạ tầng thực tế. |
| SPI – hiệu suất tiến độ | Chưa xác định | EV/PV = 0/0 ở mốc này. |
| CPI – hiệu suất chi phí | 0 | EV/AC = 0 với AC dương. Riêng 3,25 giờ đã khai tương ứng 487.500 đ. |

Đã có sản phẩm trung gian: AC04 khôi phục thành công cả năm bảng. Quy tắc nghiệm thu toàn hạng mục khiến EV vẫn bằng 0 trong khi nhóm đã bỏ công. Tại mốc nghiệm thu, cập nhật EV theo từng issue được B chấp nhận, đối chiếu giờ và phí cùng phạm vi rồi tính lại SPI, CPI. [PR #68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68) · [PR #77](https://github.com/uit-se358-2026-hk1/se358-N02/pull/77) · [Log AC04](https://github.com/uit-se358-2026-hk1/se358-N02/actions/runs/47335308214)

## Trả lời Báo cáo review chéo

Đến 01/12, nhóm chưa nhận được báo cáo N03 review N02. Khi nhận, C giao từng phát hiện cho người phụ trách và tổng hợp phản hồi trước hạn nội bộ 11/12. Mỗi phản hồi dẫn PR hoặc tệp đã sửa, hoặc ghi lý do kỹ thuật nếu nhóm bác phát hiện.

Bản tiến độ ban đầu dựa trên phân công Gói 5 ngày 30/11 và `main` tại `bdf7113`. Sáu con số và EVM dùng mốc đo 05/12. Trạng thái #12, #13 và quyết định QĐ-05 được đối chiếu ngày 06/12.
