# Báo cáo Sprint 3

Nhóm `N02` · `ĐT-E3` Cổng thông tin cho chiến dịch tình nguyện mùa hè · N02 review `N01`. Nhóm được phân công review N02 là `N03`.

Theo phân công ngày 30/11, `N02-C` quản trị dự án, `N02-B` là chủ sản phẩm, `N02-A` phụ trách vận hành và chi phí, `N02-D` và `N02-E` phụ trách chất lượng.

**Tiến độ cập nhật ngày 10/12/2026**

## 1. Cam kết và thực tế

Ngày 10/12, B nghiệm thu **2/2 cam kết**: [#12 đạt AC01–AC06](https://github.com/uit-se358-2026-hk1/se358-N02/issues/12#issuecomment-7573629885) và [#13 đạt AC01–AC05 trong Gói 5](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13#issuecomment-7573630481). AC06 của #13 thuộc Gói 6. TN-02 chạy máy sạch trong 14 phút; lượt AC02 chính khoảng 38 giây.

## 2. Sáu con số

| Chỉ số | Sprint 3, ngày 09/12 | Sprint 2, chốt Gói 4 |
|---|---:|---:|
| Velocity | 3/3 hạng mục (13,0 giờ), gồm #75 phát sinh | 8 hạng mục (32,5 giờ) |
| Cycle time trung bình | 39,0 ngày (n = 3) | 23,0 ngày (n = 8) |
| Sai số ước lượng | −55% (5,8/13,0 giờ, n = 3) | −65% (11,2/32,5 giờ, n = 8) |
| Tỷ lệ PR tác tử được chấp nhận lần đầu | 1/3 (33%) | 9/12 (75%) |
| Tỷ trọng thẩm định | 34% (2,0/5,8 giờ, n = 4 PR) | 60% (6,7/11,2 giờ, n = 13) |
| Chi phí token | 0 đ ghi nhận (n = 4 PR) | 0 đ (n = 13 PR) |

Cycle time tăng từ 23,0 lên 39,0 ngày. Sprint 3 gồm #12, #13 và #75 phát sinh. Sáu chỉ số lấy từ [lượt kiểm main ngày 09/12](https://github.com/uit-se358-2026-hk1/se358-N02/actions/runs/48348058130), còn 7 dòng giữ chỗ trong bản mẫu. [Bản trên PR đạt kiểm Gói 5](https://github.com/uit-se358-2026-hk1/se358-N02/actions/runs/48348388977). [Số liệu Sprint 2](https://github.com/uit-se358-2026-hk1/se358-N02/blob/goi-4/bao-cao/goi4-sprint2.md#2-sáu-con-số).

## 3. Quyết định và sự cố

- [QĐ-04 · SC-05](../nhat-ky-quyet-dinh.md#qđ-04--xử-lý-sc-05-đợt-2) đặt mốc 06/12. PR cuối vào main ngày 09/12. B nghiệm thu ngày 10/12, trễ 4 ngày so với mục tiêu và sớm 10 ngày so với mốc ban đầu 20/12. [Đối chiếu kết quả tại PR #80](https://github.com/uit-se358-2026-hk1/se358-N02/pull/80).
- **QĐ-05 · SC-04.** [Quyết định cập nhật ngày 09/12 (#79)](https://github.com/uit-se358-2026-hk1/se358-N02/pull/79) thay kế hoạch chuyển thật của [#78](https://github.com/uit-se358-2026-hk1/se358-N02/pull/78). Nhóm bàn giao trên Supabase. Kế hoạch mô phỏng 14–31/12 giữ backend Azure, chuyển CSDL và đăng nhập sang RDS/Cognito. Ước lượng 50,17 giờ thuộc mô phỏng. [Phiếu](../phieu-su-co/dot3_N02_SC-04.md) · [Log](../log-tac-tu/phieu-dot3.md).

## 4. Retro ba dòng

- **Đã cải thiện:** D ghi cả thất bại và kết quả cuối 224/224 (`npm test`, vòng 5, `0638ade`); 66 lỗi E2E cũ giữ riêng, không tính đạt.
- **Còn hạn chế:** cả #12 và #13 đóng sau khi mã vào main nhưng trước kết luận nghiệm thu toàn hạng mục ngày 10/12. Lần sau B ghi kết luận, dẫn bằng chứng AC rồi mới đóng issue.
- **Bốn việc từ [Retro Gói 4](https://github.com/uit-se358-2026-hk1/se358-N02/blob/goi-4/bao-cao/goi4-sprint2.md#4-retro-ba-dòng):** B đối chiếu nghiệm thu/đóng Issue; A cập nhật giờ #68 và phí; C kiểm Gói 5 ngày 09/12: bản PR đạt, main còn bản mẫu; D đã ghi kết quả cuối, E tiếp tục ghi bằng chứng HM12 theo AC. Retro cuối sprint chờ nhóm họp.

## Phần bổ sung: EVM

**Mốc đo ngày 10/12/2026, sau khi B nghiệm thu.** Phạm vi gồm #12 (8 giờ) và #13 (4 giờ), đơn giá 150.000 đ/giờ. EV ghi nhận theo quy tắc 0/100.

| Chỉ số | Giá trị | Căn cứ |
|---|---:|---|
| PV | 1.800.000 đ | (8 + 4) × 150.000 |
| EV | 1.800.000 đ | B đã chấp nhận cả hai hạng mục trong phạm vi Gói 5 |
| AC | 1.005.000 đ tạm tính | 6,70 giờ × 150.000 đ |
| SPI | 1,00 | EV/PV = 1.800.000/1.800.000 |
| CPI | ≈ 1,79 (tạm tính) | EV/AC = 1.800.000/1.005.000 |

Nhân công gồm #68 (2,20 giờ), #77 (1,50 giờ), [#74](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74) (2,00 giờ do E khai) và [1,00 giờ AC04 do A xác nhận](https://github.com/uit-se358-2026-hk1/se358-N02/commit/d43ba5ed796f3f1c95b8855703c74bc155a9d363). Tổng tạm tính coi giờ AC04 riêng với giờ E khai trên #74, chờ A/E đối chiếu. [Phí Supabase](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74#issuecomment-7486223593), [Azure/API](https://github.com/uit-se358-2026-hk1/se358-N02/pull/72#issuecomment-7490652077) và token theo dữ liệu đã ghi nhận là 0 đ.

SPI bằng 1 tại ngày đo vì cả hai hạng mục đã hoàn thành. Mốc nghiệm thu thực tế vẫn trễ 4 ngày. CPI dùng chi phí đã ghi nhận, còn chờ đối chiếu giờ công.

## Trả lời Báo cáo review chéo

N02 tiếp nhận cả ba phát hiện tại [báo cáo N03 trên kho N02](https://github.com/uit-se358-2026-hk1/se358-N02/blob/main/phan-hoi-review/review-cheo-tu-N03.md). Phạm vi đối chiếu là bản đã nộp ở Gói 3 và Gói 4.

1. **Khởi tạo CSDL trên máy sạch — đã sửa và kiểm lại.** Ngày 08/12, N02-E chạy Docker Compose trên Windows 11 tại `41c6984` (bản thử của TN-01 trên nhánh PR #74, đã gồm bản sửa `33d9903` từ PR #76). [Bản sửa Docker](https://github.com/uit-se358-2026-hk1/se358-N02/pull/76), dùng volume mới `tn01_postgres_data`. PostgreSQL nạp schema và dữ liệu mẫu thành công. Sau khi backend sẵn sàng, `GET /api/v1/public/campaigns` trả **HTTP 200** với hai chiến dịch `TSMT-2026` và `MHX-2026`. Lượt kiểm này xác nhận phát hiện 1 đã được xử lý; TN-02 đã hoàn thành lượt kiểm AC01 ngày 09/12. [Biên bản và kết quả API của N02-E](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74#issuecomment-7503806805).
2. **Truy vết nghiệm thu AC05.** N02-C bổ sung [kết quả cuối vào QĐ-03](../nhat-ky-quyet-dinh.md#qđ-03--xử-lý-sc-08-đợt-1). Lần đầu chưa chứng minh đạt. Lần hai ngày 25/11 đạt 01:50 với phiếu nội dung chuẩn bị sẵn, người thử tự thao tác đến công bố. [Biên bản lần hai](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7155719640) · [Kết luận của N02-B](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7157046357).
3. **Đóng issue trước khi tích hợp.** N02-C đối chiếu giờ Việt Nam: [#11](https://github.com/uit-se358-2026-hk1/se358-N02/issues/11) đóng 13:06 ngày 19/11, FE vào nhánh trung gian qua [#51](https://github.com/uit-se358-2026-hk1/se358-N02/pull/51) rồi vào main lúc 12:26 ngày 20/11 qua [#55](https://github.com/uit-se358-2026-hk1/se358-N02/pull/55). [#10](https://github.com/uit-se358-2026-hk1/se358-N02/issues/10) đóng 15:50 ngày 21/11, [#65](https://github.com/uit-se358-2026-hk1/se358-N02/pull/65) vào main lúc 21:06 ngày 27/11. Cycle time theo ngày đóng đánh giá thấp thời gian đến tích hợp của hai hạng mục; cả hai vẫn vào main trong Sprint 2 nên đối chiếu này không làm thay đổi số hạng mục hoàn tất cuối sprint. Ngày 08/12, #68 merge lúc 09:28, #12 đóng lúc 09:29. Ngày 09/12, #74 merge lúc 21:13, #13 đóng lúc 21:43. Cả hai issue đóng sau tích hợp và trước nghiệm thu toàn hạng mục; B bổ sung kết luận ngày 10/12 (xem mục 1). [Theo dõi tại #71](https://github.com/uit-se358-2026-hk1/se358-N02/issues/71).

Đối chiếu ngày 10/12/2026 theo hai kết luận nghiệm thu của B. Hạn nộp Gói 5 là 23:59 ngày 13/12.
