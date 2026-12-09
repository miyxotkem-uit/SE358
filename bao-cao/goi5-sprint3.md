# Báo cáo Sprint 3

Nhóm `N02` · `ĐT-E3` Cổng thông tin cho chiến dịch tình nguyện mùa hè · N02 review `N01`. Nhóm được phân công review N02 là `N03`.

Theo phân công ngày 30/11, `N02-C` quản trị dự án, `N02-B` là chủ sản phẩm, `N02-A` phụ trách vận hành và chi phí, `N02-D` và `N02-E` phụ trách chất lượng.

**Tiến độ cập nhật ngày 09/12/2026**

## 1. Cam kết và thực tế

Cam kết #12 hồi quy F01–F07 (D, 8 giờ khả năng nhất), #13 README/thử máy sạch/bàn giao (E, 4 giờ). Đến 08/12: **1/2 cam kết đóng**. [#68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68) merge 09:28; E đóng [#12](https://github.com/uit-se358-2026-hk1/se358-N02/issues/12) 09:29 (UTC+7); #13 còn mở. [Ngày 09/12, E xác nhận AC02 đủ bằng chứng (khoảng 38 giây); AC01 chờ thử lại trên máy sạch](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13#issuecomment-7539536329). Chưa thấy B nghiệm thu toàn hạng mục. #75 sửa CSDL là phát sinh đã đóng. Chưa chứng minh bàn giao đạt mốc 06/12.

## 2. Sáu con số

| Chỉ số | Sprint 3, tạm tính ngày 08/12 | Sprint 2, chốt Gói 4 |
|---|---:|---:|
| Velocity | 2/3 hạng mục (9,0 giờ), gồm #12 và #75 | 8 hạng mục (32,5 giờ) |
| Cycle time trung bình | 29,3 ngày (n = 2) | 23,0 ngày (n = 8) |
| Sai số ước lượng | −74% (2,3/9,0 giờ; n = 2) | −65% (11,2/32,5 giờ; n = 8) |
| Tỷ lệ PR tác tử được chấp nhận lần đầu | 2/3 (67%) | 9/12 (75%) |
| Tỷ trọng thẩm định | 39% (1,5/3,8 giờ; n = 3 PR) | 60% (6,7/11,2 giờ; n = 13) |
| Chi phí token | 0 đ ghi nhận (n = 3 PR) | 0 đ (n = 13 PR) |

Nguồn: [kiểm Gói 5 #47984893843](https://github.com/uit-se358-2026-hk1/se358-N02/actions/runs/47984893843), 11:13 ngày 08/12 (UTC+7), `main` `310749d`; [Sprint 2 tại goi-4](https://github.com/uit-se358-2026-hk1/se358-N02/blob/goi-4/bao-cao/goi4-sprint2.md#2-sáu-con-số). Velocity gồm #75 phát sinh; cycle time từ ngày tạo tăng 23,0 → 29,3 ngày, mẫu còn nhỏ. Workflow còn mục chưa đạt.

## 3. Quyết định và sự cố

- [QĐ-04 · SC-05](../nhat-ky-quyet-dinh.md#qđ-04--xử-lý-sc-05-đợt-2): #12 merge/đóng ngày 08/12, #13 còn mở; chưa chứng minh đạt mốc nghiệm thu 06/12. Giữ phạm vi F01–F07 và trần 110 triệu đồng.
- **QĐ-05 · SC-04.** [Quyết định cập nhật ngày 09/12 (#79)](https://github.com/uit-se358-2026-hk1/se358-N02/pull/79) thay kế hoạch chuyển thật của [#78](https://github.com/uit-se358-2026-hk1/se358-N02/pull/78). Nhóm bàn giao trên Supabase. Kế hoạch mô phỏng 14–31/12 giữ backend Azure, chuyển CSDL và đăng nhập sang RDS/Cognito. Ước lượng 50,17 giờ thuộc mô phỏng. [Phiếu](../phieu-su-co/dot3_N02_SC-04.md) · [Log](../log-tac-tu/phieu-dot3.md).

## 4. Retro ba dòng

- **Đã cải thiện:** D ghi cả thất bại và kết quả cuối 224/224 (`npm test`, vòng 5, `0638ade`); 66 lỗi E2E cũ giữ riêng, không tính đạt.
- **Còn hạn chế:** #12 do E đóng, chưa thấy B nghiệm thu; mô tả #68 lệch mã, sửa sau review.
- **Bốn việc từ [Retro Gói 4](https://github.com/uit-se358-2026-hk1/se358-N02/blob/goi-4/bao-cao/goi4-sprint2.md#4-retro-ba-dòng):** B đối chiếu nghiệm thu/đóng Issue; A cập nhật giờ #68 và phí; C kiểm Gói 5 ngày 08/12 trước hạn 13/12; D đã ghi kết quả cuối, E tiếp tục ghi bằng chứng HM12 theo AC. Retro cuối sprint chờ nhóm họp.

## Phần bổ sung: EVM

**Mốc đo 11:13 ngày 08/12/2026 (UTC+7).** Chỉ gồm #12 (8 giờ) và #13 (4 giờ), 150.000 đ/giờ; quy tắc EV 0/100 theo nghiệm thu toàn hạng mục. Cả hai đã đến hạn [06/12 theo QĐ-04](../nhat-ky-quyet-dinh.md#qđ-04--xử-lý-sc-05-đợt-2).

| Chỉ số | Giá trị | Căn cứ |
|---|---:|---|
| PV | 1.800.000 đ | (8 + 4) × 150.000 |
| EV | 0 đ ghi nhận | Chưa thấy B nghiệm thu toàn #12/#13 |
| AC | 705.000 đ | (2,20 + 1,50 + 1,00) giờ × 150.000 |
| SPI | 0 | EV/PV |
| CPI | 0 | EV/AC |

AC gồm [#68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68) 2,20 giờ, [#77](https://github.com/uit-se358-2026-hk1/se358-N02/pull/77) 1,50 giờ và A xác nhận thêm 1,00 giờ AC04 chưa trùng. Token hai PR, Supabase, Azure/API trong kỳ ghi nhận 0 đ; Render là dự toán, không cộng AC. [A xác nhận](https://github.com/uit-se358-2026-hk1/se358-N02/pull/72#issuecomment-7490652077) · [E xác nhận phí](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74#issuecomment-7486223593).

E đóng #12 sau merge. EV vẫn chờ B nghiệm thu. **Minh họa của A:** nếu sáu AC của #13 có trọng số bằng nhau, AC04 cho EV 100.000 đ, SPI 0,06 và CPI 0,14. Nhóm chưa duyệt trọng số này.

## Trả lời Báo cáo review chéo

N02 tiếp nhận cả ba phát hiện tại [báo cáo N03 trên kho N02](https://github.com/uit-se358-2026-hk1/se358-N02/blob/main/phan-hoi-review/review-cheo-tu-N03.md). Phạm vi đối chiếu là bản đã nộp ở Gói 3 và Gói 4.

1. **Khởi tạo CSDL trên máy sạch — đã sửa và kiểm lại.** Ngày 08/12, N02-E chạy Docker Compose trên Windows 11 tại commit `41c6984` của [PR #76](https://github.com/uit-se358-2026-hk1/se358-N02/pull/76), dùng volume mới `tn01_postgres_data`. PostgreSQL nạp schema và dữ liệu mẫu thành công. Sau khi backend sẵn sàng, `GET /api/v1/public/campaigns` trả **HTTP 200** với hai chiến dịch `TSMT-2026` và `MHX-2026`. Lượt kiểm này xác nhận phát hiện 1 đã được xử lý; lỗi đăng nhập giao diện của TN-01 vẫn cần kiểm riêng trong HM12. [Biên bản và kết quả API của N02-E](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74#issuecomment-7503806805).
2. **Truy vết nghiệm thu AC05.** N02-C bổ sung [kết quả cuối vào QĐ-03](../nhat-ky-quyet-dinh.md#qđ-03--xử-lý-sc-08-đợt-1). Lần đầu chưa chứng minh đạt. Lần hai ngày 25/11 đạt 01:50 với phiếu nội dung chuẩn bị sẵn, người thử tự thao tác đến công bố. [Biên bản lần hai](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7155719640) · [Kết luận của N02-B](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7157046357).
3. **Đóng issue trước khi tích hợp.** N02-C đối chiếu giờ Việt Nam: [#11](https://github.com/uit-se358-2026-hk1/se358-N02/issues/11) đóng 13:06 ngày 19/11, FE vào nhánh trung gian qua [#51](https://github.com/uit-se358-2026-hk1/se358-N02/pull/51) rồi vào main lúc 12:26 ngày 20/11 qua [#55](https://github.com/uit-se358-2026-hk1/se358-N02/pull/55). [#10](https://github.com/uit-se358-2026-hk1/se358-N02/issues/10) đóng 15:50 ngày 21/11, [#65](https://github.com/uit-se358-2026-hk1/se358-N02/pull/65) vào main lúc 21:06 ngày 27/11. Cycle time theo ngày đóng đánh giá thấp thời gian đến tích hợp của hai hạng mục; cả hai vẫn vào main trong Sprint 2 nên đối chiếu này không làm thay đổi số hạng mục hoàn tất cuối sprint. Với #12, E đóng sau merge #68 ngày 08/12 nhưng chưa thấy B kết luận nghiệm thu; B cần đối chiếu AC và ghi kết luận. Với #13, B ghi người nghiệm thu, thời điểm, PR vào main và bằng chứng AC trước khi đóng; N02-A đối chiếu các mốc khi tổng hợp chỉ số. C theo dõi tại [#71](https://github.com/uit-se358-2026-hk1/se358-N02/issues/71).

Đối chiếu ngày 08/12/2026 (UTC+7): workflow Gói 5 trên `main` `310749d`, Issues #12/#13/#75, PR #68/#72/#74/#78 và báo cáo N03. Cập nhật khi B nghiệm thu và trước hạn Gói 5 23:59 ngày 13/12.
