# Báo cáo Sprint 3

Nhóm `N02` · `ĐT-E3` Cổng thông tin cho chiến dịch tình nguyện mùa hè · N02 review `N01`. Nhóm được phân công review N02 là `N03`.

Theo phân công ngày 30/11, `N02-C` quản trị dự án, `N02-B` là chủ sản phẩm, `N02-A` phụ trách vận hành và chi phí, `N02-D` và `N02-E` phụ trách chất lượng.

**Tiến độ cập nhật ngày 08/12/2026**

## 1. Cam kết và thực tế

Cam kết [#12 · HM11](https://github.com/uit-se358-2026-hk1/se358-N02/issues/12) hồi quy F01–F07 (D) và [#13 · HM12](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13) hoàn thiện README, thử trên máy sạch và chuẩn bị hồ sơ bàn giao (E), với tổng ước lượng thấp, khả năng nhất và cao lần lượt là 8, 12 và 18 giờ công. Tại lần đối chiếu ngày 06/12, **#12 và #13 đều còn mở**. Báo cáo sẽ cập nhật số hạng mục hoàn thành theo kết luận nghiệm thu của B. D đã gửi kết quả hồi quy trong [PR #68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68). Theo QĐ-04, mốc của D là 04/12, E gửi kết quả thử máy sạch ngày 05/12 và B dự kiến nghiệm thu ngày 06/12.

## 2. Sáu con số

| Chỉ số | Sprint 3, tạm tính ngày 08/12 | Sprint 2, chốt Gói 4 |
|---|---:|---:|
| Velocity | 0/2 hạng mục đã đóng (0 giờ ước lượng của việc đã đóng) | 8 hạng mục (32,5 giờ) |
| Cycle time trung bình | Chưa có mẫu (n = 0) | 23,0 ngày (n = 8) |
| Sai số ước lượng | Chưa có mẫu (n = 0) | −65% (11,2/32,5 giờ, n = 8) |
| Tỷ lệ PR tác tử được chấp nhận lần đầu | 1/1 (100%, theo bộ kiểm) | 9/12 (75%) |
| Tỷ trọng thẩm định | 33% (0,5/1,5 giờ; n = 1 PR) | 60% (6,7/11,2 giờ, n = 13) |
| Chi phí token | 0 đ được ghi nhận (n = 1 PR) | 0 đ (n = 13 PR) |

Nguồn Sprint 3: tính ngày 08/12/2026 từ Issues và PR GitHub bằng `tong_hop()` và `tinh()` của bộ kiểm gói, lọc milestone Sprint 3. [Cách tính](../scripts/sau_con_so.py) · [Sáu con số Sprint 2 tại thẻ goi-4](https://github.com/uit-se358-2026-hk1/se358-N02/blob/goi-4/bao-cao/goi4-sprint2.md#2-sáu-con-số).

Sprint 2 đóng 8 hạng mục; Sprint 3 có một PR đủ điều kiện tính nhưng #12 và #13 vẫn mở. Đóng issue muộn có thể kéo dài cycle time và dời thời điểm ghi nhận velocity. Khi chốt, đối chiếu ngày đóng trên GitHub với biên bản nghiệm thu và kết quả kiểm Gói 5.

## 3. Quyết định và sự cố

- [QĐ-04 · SC-05](../nhat-ky-quyet-dinh.md#qđ-04--xử-lý-sc-05-đợt-2): chuẩn bị #12 song song #13, mục tiêu `06/12`, giữ F01–F07 và trần `110.000.000 đ`; chờ kết quả thực tế, lịch giờ khả dụng D/E và xác nhận cách hiểu mốc ra mắt.
- **SC-04 · Nhà cung cấp tăng giá.** C đã chạy mô phỏng ngày 02/12 với mã đợt `G5FVZ3`. Theo dự toán, nếu ở lại, tổng phí Supabase và Render từ tháng 01/2027 là 1.482.000 đ/tháng, vượt mốc S4 482.000 đ. Ngày 05/12, theo ủy quyền của nhóm, N02-B chọn B1 (Amazon RDS for PostgreSQL, Cognito và Lightsail). Nhóm giữ Supabase cho bản ứng viên nghiệm thu 06/12. Việc chuyển dự kiến bắt đầu từ 07/12. B chỉ quyết định chuyển người dùng trước hạn 13/12 khi kiểm tra dữ liệu, tài khoản, quyền, hồi quy F01–F07 và diễn tập quay lui đều đạt. Nếu chưa đạt, nhóm tiếp tục dùng Supabase. [Phiếu](../phieu-su-co/dot3_N02_SC-04.md) · [Log phiên](../log-tac-tu/phieu-dot3.md) · [QĐ-05 đã merge ngày 06/12 tại PR #78](https://github.com/uit-se358-2026-hk1/se358-N02/pull/78).

## 4. Retro ba dòng

- **Tiến độ đã có:** rà soát #12/#13 và đồng bộ người phụ trách #12 theo QĐ-04.
- **Đánh giá còn chờ:** kết quả hồi quy/thử máy sạch và retro cuối sprint; chưa kết luận hiệu quả cải tiến.
- **Theo dõi cải tiến Sprint 2.** D đã ghi cả hai lần chạy vào PR #68. Lệnh `npm test` có 223 ca đạt, 0 hỏng, 0 bỏ qua. Riêng tầng E2E của `npm run test:full` có 180 ca đạt, 66 hỏng, 0 bỏ qua. E sẽ ghi kết quả thử máy sạch, B kiểm tra đóng issue sau merge, A đối chiếu giờ từng vòng và C kiểm Gói 5 trước hạn hai ngày. [Retro Gói 4](https://github.com/uit-se358-2026-hk1/se358-N02/blob/goi-4/bao-cao/goi4-sprint2.md#4-retro-ba-dòng) · [Kết quả do D ghi tại PR #68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68).

## Phần bổ sung: EVM

**Mốc đo 08/12/2026.** Phạm vi gồm #12 (8 giờ) và #13 (4 giờ), đơn giá 150.000 đ/giờ. Áp dụng quy tắc 0/100 theo nghiệm thu toàn hạng mục. [Lịch nghiệm thu 06/12 trong QĐ-04](../nhat-ky-quyet-dinh.md#qđ-04--xử-lý-sc-05-đợt-2).

| Chỉ số | Giá trị | Căn cứ |
|---|---:|---|
| PV | 1.800.000 đ | Cả hai hạng mục đã đến hạn kế hoạch. |
| EV | 0 đ ghi nhận đến nay | Chưa tìm thấy kết luận của B nghiệm thu toàn bộ #12 hoặc #13. Cập nhật theo ngày nghiệm thu thực tế khi có bằng chứng. |
| AC | 705.000 đ chi phí đã ghi nhận đến 08/12 | #68 ghi 2,20 giờ, #77 ghi 1,50 giờ; hai PR khai 0 đ token. Chi phí Supabase bằng 0 đ theo E. Backend dùng Azure. Phí Azure và API trong kỳ đều bằng 0 đ. Render Starter (7 USD/tháng) chỉ có trong dự toán Gói 2 nên được loại khỏi AC kỳ này. [Xác nhận của N02-A](https://github.com/uit-se358-2026-hk1/se358-N02/pull/72#issuecomment-7490652077). |
| SPI | 0 | EV/PV = 0/1.800.000. |
| CPI | 0 theo EV hiện ghi nhận | EV bằng 0, AC đã phát sinh dương. |

Ngày 05/12 hai PR ghi 3,25 giờ. Đến 08/12, giờ làm lại của #68 tăng từ 0,25 lên 0,70 giờ. Ngày 08/12, N02-A xác nhận dành thêm 1,00 giờ cho #13 – AC04 (chuẩn bị, diễn tập và ghi biên bản backup/restore). Đã đối chiếu phạm vi #68 và #77 để tránh tính trùng. Nhân công ghi nhận là (2,20 + 1,50 + 1,00) × 150.000 = 705.000 đ. [Bằng chứng AC04 trên #74](https://github.com/uit-se358-2026-hk1/se358-N02/commit/8c86bf5d18790959fce629880d7cfdaba013215f) Đã có sản phẩm trung gian gồm diễn tập AC04 đạt trên năm bảng. SPI và CPI hiện phản ánh việc chưa ghi nhận nghiệm thu theo quy tắc 0/100. [PR #68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68) · [PR #77](https://github.com/uit-se358-2026-hk1/se358-N02/pull/77) · [Xác nhận phí của E](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74#issuecomment-7486223593).

**Minh họa AC04 (08/12).** N02-C giữ quy tắc 0/100 theo nghiệm thu toàn hạng mục cho bảng EVM chính thức. Theo giả định của N02-A, nếu sáu tiêu chí của #13 có trọng số bằng nhau và ghi nhận riêng AC04 đã hoàn thành, phần giá trị tương ứng là 600.000 ÷ 6 = **100.000 đ**. Chỉ tính phần đã chứng minh này, với PV 1.800.000 đ và AC đã ghi nhận 705.000 đ, SPI ≈ **0,06**, CPI ≈ **0,14**. Nhóm chưa thống nhất trọng số riêng cho từng tiêu chí. Theo quy tắc hiện hành, tại mốc 08/12, PV = 1.800.000 đ, EV = 0 đ, SPI = 0 và CPI = 0.

## Trả lời Báo cáo review chéo

N02 tiếp nhận cả ba phát hiện tại [báo cáo N03 trên kho N02](https://github.com/uit-se358-2026-hk1/se358-N02/blob/main/phan-hoi-review/review-cheo-tu-N03.md). Phạm vi đối chiếu là bản đã nộp ở Gói 3 và Gói 4.

1. **Khởi tạo CSDL trên máy sạch — đã sửa và kiểm lại.** Ngày 08/12, N02-E chạy Docker Compose trên Windows 11 tại commit `41c6984` của [PR #76](https://github.com/uit-se358-2026-hk1/se358-N02/pull/76), dùng volume mới `tn01_postgres_data`. PostgreSQL nạp schema và dữ liệu mẫu thành công. Sau khi backend sẵn sàng, `GET /api/v1/public/campaigns` trả **HTTP 200** với hai chiến dịch `TSMT-2026` và `MHX-2026`. Lượt kiểm này xác nhận phát hiện 1 đã được xử lý; lỗi đăng nhập giao diện của TN-01 vẫn cần kiểm riêng trong HM12. [Biên bản và kết quả API của N02-E](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74#issuecomment-7503806805).
2. **Truy vết nghiệm thu AC05.** N02-C bổ sung [kết quả cuối vào QĐ-03](../nhat-ky-quyet-dinh.md#qđ-03--xử-lý-sc-08-đợt-1). Lần đầu chưa chứng minh đạt. Lần hai ngày 25/11 đạt 01:50 với phiếu nội dung chuẩn bị sẵn, người thử tự thao tác đến công bố. [Biên bản lần hai](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7155719640) · [Kết luận của N02-B](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7157046357).
3. **Đóng issue trước khi tích hợp.** N02-C đối chiếu giờ Việt Nam: [#11](https://github.com/uit-se358-2026-hk1/se358-N02/issues/11) đóng 13:06 ngày 19/11, FE vào nhánh trung gian qua [#51](https://github.com/uit-se358-2026-hk1/se358-N02/pull/51) rồi vào main lúc 12:26 ngày 20/11 qua [#55](https://github.com/uit-se358-2026-hk1/se358-N02/pull/55). [#10](https://github.com/uit-se358-2026-hk1/se358-N02/issues/10) đóng 15:50 ngày 21/11, [#65](https://github.com/uit-se358-2026-hk1/se358-N02/pull/65) vào main lúc 21:06 ngày 27/11. Cycle time theo ngày đóng đánh giá thấp thời gian đến tích hợp của hai hạng mục; cả hai vẫn vào main trong Sprint 2 nên đối chiếu này không làm thay đổi số hạng mục hoàn tất cuối sprint. Với #12/#13, N02-B ghi người nghiệm thu, thời điểm, PR đã vào main và bằng chứng đạt AC trước khi đóng; N02-A đối chiếu các mốc khi tổng hợp chỉ số. C theo dõi tại [#71](https://github.com/uit-se358-2026-hk1/se358-N02/issues/71).

Bản tiến độ ban đầu dựa trên phân công Gói 5 ngày 30/11 và `main` tại `bdf7113`. Sáu con số và EVM dùng mốc đo 08/12. Trạng thái #12, #13 và quyết định QĐ-05 được đối chiếu ngày 06/12.
