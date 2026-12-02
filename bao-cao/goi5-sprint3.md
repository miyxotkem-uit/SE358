# Báo cáo Sprint 3

Nhóm `N02` · `ĐT-E3` Cổng thông tin cho chiến dịch tình nguyện mùa hè · N02 review `N01`. Nhóm được phân công review N02 là `N03`.

Theo phân công ngày 30/11, `N02-C` quản trị dự án, `N02-B` là chủ sản phẩm, `N02-A` phụ trách vận hành và chi phí, `N02-D` và `N02-E` phụ trách chất lượng.

**Tiến độ ngày 02/12/2026**

## 1. Cam kết và thực tế

Cam kết [#12 · HM11](https://github.com/uit-se358-2026-hk1/se358-N02/issues/12) hồi quy F01–F07 (D) và [#13 · HM12](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13) hoàn thiện README, thử trên máy sạch và chuẩn bị hồ sơ bàn giao (E), với tổng ước lượng thấp, khả năng nhất và cao lần lượt là 8, 12 và 18 giờ công. Đến 02/12, **cả hai hạng mục còn mở**. D đã gửi kết quả hồi quy trong [PR #68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68). Theo QĐ-04, mốc của D là 04/12, E gửi kết quả thử máy sạch ngày 05/12 và B dự kiến nghiệm thu ngày 06/12.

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

- [QĐ-04 · SC-05](../nhat-ky-quyet-dinh.md#qđ-04--xử-lý-sc-05-đợt-2): chuẩn bị #12 song song #13, mục tiêu `06/12`, giữ F01–F07 và trần `110.000.000 đ`; chờ kết quả thực tế, lịch giờ khả dụng D/E và xác nhận cách hiểu mốc ra mắt.
- **SC-04 · Nhà cung cấp tăng giá.** C đã chạy mô phỏng ngày 02/12 với mã đợt `G5FVZ3`. Theo dự toán, nếu ở lại, tổng phí Supabase và Render từ tháng 01/2027 là 1.482.000 đ/tháng, vượt mốc S4 482.000 đ. QĐ-05 có ba phương án để nhóm họp chọn trước hạn 04/12. [Phiếu](../phieu-su-co/dot3_N02_SC-04.md) · [Log phiên](../log-tac-tu/phieu-dot3.md) · [Dự thảo QĐ-05](../nhat-ky-quyet-dinh.md#qđ-05--xử-lý-sc-04-đợt-3).

## 4. Retro ba dòng

- **Tiến độ đã có:** rà soát #12/#13 và đồng bộ người phụ trách #12 theo QĐ-04.
- **Đánh giá còn chờ:** kết quả hồi quy/thử máy sạch và retro cuối sprint; chưa kết luận hiệu quả cải tiến.
- **Theo dõi cải tiến Sprint 2.** D đã ghi cả hai lần chạy vào PR #68. Lệnh `npm test` có 223 ca đạt, 0 hỏng, 0 bỏ qua. Riêng tầng E2E của `npm run test:full` có 180 ca đạt, 66 hỏng, 0 bỏ qua. E sẽ ghi kết quả thử máy sạch, B kiểm tra đóng issue sau merge, A đối chiếu giờ từng vòng và C kiểm Gói 5 trước hạn hai ngày. [Retro Gói 4](https://github.com/uit-se358-2026-hk1/se358-N02/blob/goi-4/bao-cao/goi4-sprint2.md#4-retro-ba-dòng) · [Kết quả do D ghi tại PR #68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68).

## Phần bổ sung: EVM

<!-- điền: nửa trang; PV, EV, AC, SPI, CPI và diễn giải; AC = giờ công × 150.000 đ + chi phí token/API thật + hạ tầng thật -->

## Trả lời Báo cáo review chéo

Đến 01/12, nhóm chưa nhận được báo cáo N03 review N02. Khi nhận, C giao từng phát hiện cho người phụ trách và tổng hợp phản hồi trước hạn nội bộ 11/12. Mỗi phản hồi dẫn PR hoặc tệp đã sửa, hoặc ghi lý do kỹ thuật nếu nhóm bác phát hiện.

Mốc đối chiếu là `main` tại `bdf7113`, bản phân công Gói 5 ngày 30/11 và trạng thái hai issue cùng PR #68 ngày 02/12.
