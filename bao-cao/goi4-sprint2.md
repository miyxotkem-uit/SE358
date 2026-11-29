# Báo cáo Sprint 2

Nhóm `N02` · `ĐT-E3` Cổng thông tin cho chiến dịch tình nguyện mùa hè · Review chéo `N01`.

`N02-A` và `N02-C` phụ trách vận hành, chi phí. `N02-B` là chủ sản phẩm và quản trị Sprint 2. `N02-D` và `N02-E` phụ trách chất lượng.

## 1. Cam kết và thực tế

- Đã đóng **8/8** hạng mục (`32,5` giờ khả năng nhất), gồm **5/5** cam kết (`#8`–`#11`, `#42`) và **3/3** phát sinh (`#57`, `#60`, `#62`).
- Hạng mục đóng cuối là `#9` ngày `26/11`, sau khi FE merge qua PR `#59` ngày `25/11`. Nhóm đóng tay vì GitHub không tự nhận từ khóa `Đóng #`.

## 2. Sáu con số

| Con số | Sprint 2 | Sprint 1 |
|---|---|---|
| Velocity | `8` hạng mục, `32,5` giờ khả năng nhất | `15` hạng mục, `76,0` giờ khả năng nhất |
| Cycle time trung bình | `23,0` ngày (`n = 8`) | `7,5` ngày (`n = 15`) |
| Sai số ước lượng | `−65%` (`11,2 / 32,5` giờ, `n = 8`) | `−38%` (`43,5 / 70,0` giờ, `n = 14`) |
| Tỷ lệ chấp nhận PR tác tử lần đầu | `9/12` (`75%`) | `5/16` (`31%`) |
| Tỷ trọng thẩm định | `60%` (`6,7 / 11,2` giờ công, `n = 13`) | `37%` (`16,3 / 43,5` giờ công, `n = 16`) |
| Chi phí token | `0 đ` (`n = 13`) | `20.000 đ` (`n = 16`) |

Tỷ lệ chấp nhận lần đầu tăng từ `31%` lên `75%`, tỷ trọng thẩm định tăng từ `37%` lên `60%` và sai số ước lượng tăng về độ lớn từ `38%` lên `65%`.

Nguồn Sprint 2 là `ket-qua.md` do `kiem_goi.py --goi 4` sinh từ dữ liệu GitHub chốt lúc `10:55 ngày 29/11/2026` (UTC+7). Cột Sprint 1 lấy theo [bản chốt Gói 3 ngày 15/11/2026](goi3-sprint1.md#2-sáu-con-số).

## 3. Quyết định và sự cố

- **[SC-05](../phieu-su-co/dot2_N02_SC-05.md) và [QĐ-04](../nhat-ky-quyet-dinh.md#qđ-04--xử-lý-sc-05-đợt-2).** Nhóm duyệt phương án A, `N02-B` quyết định chuẩn bị hồi quy `#12` song song với README `#13`. Mục tiêu bàn giao `06/12`, sớm 14 ngày, giữ phạm vi và trần ngân sách. QĐ-04 vào `main` ngày `28/11` tại `04fec77`. [PR #64](https://github.com/uit-se358-2026-hk1/se358-N02/pull/64)
- **[QĐ-03](../nhat-ky-quyet-dinh.md#qđ-03--xử-lý-sc-08-đợt-1).** `#42` đã merge qua PR #54. Lần thử AC05 thứ hai đạt S3 trong `01:50` với dữ liệu nhập có sẵn. **[QĐ-02](../nhat-ky-quyet-dinh.md#qđ-02--giữ-nguyên-lỗi-phân-quyền-hm3hm4-khi-khôi-phục-sprint-1-sửa-ở-pr-riêng)** đã ghi kết quả thực tế qua PR #63.

## 4. Retro ba dòng

- **Điều làm tốt.** `#8`, `#10`, `#11` đóng sớm hơn lịch Gói 3. Review giúp bổ sung kiểm thử ở PR #50 và sửa điều kiện công bố ở PR #54.
- **Điều chưa tốt.** `#9` và `#57` phải đóng tay. Số liệu công còn thiếu ở PR #61/#63, số vòng và kết quả thử từng lệch giữa các bản ghi.
- **Điều sẽ đổi.** `N02-B` dùng `Closes #` và kiểm tra issue sau merge. `N02-A` cập nhật giờ công sau mỗi vòng. `N02-C` chạy `kiem_goi` sớm. `N02-D` và `N02-E` ghi kết quả thử ngay vào PR.

**Theo dõi cải tiến Sprint 1.** Đã gắn đủ milestone, chạy kiểm gói sớm, kiểm lại AC02 và điền kết quả QĐ-02. Việc đồng bộ log và lịch biểu còn dở. [Chi tiết](#theo-dõi-cải-tiến-sprint-1)

## Phần bổ sung

### Chi tiết Sprint 2

- Cam kết đầu sprint là `HM7`–`HM10` và `#42`, ước lượng `20 / 30 / 47` giờ. Ba hạng mục tài liệu phát sinh có tổng `2,5` giờ khả năng nhất. `#8` và `#11` đóng ngày `19/11`, `#10` ngày `21/11`, `#42`, `#57` và `#62` ngày `25/11`, `#9` và `#60` ngày `26/11`.
- Velocity giảm từ `15` xuống `8` hạng mục. Sprint 2 đóng đủ cả 8 mục trong milestone. Cycle time tính từ ngày tạo issue, gồm `#8`–`#11` được tạo khi lập backlog ngày `12/10`. PR #61 và #63 thiếu số liệu thực tế, nên công của `#60` và `#62` được tính là `0` giờ trong Sổ Ước lượng.
- Phiếu SC-05 vào kho qua PR #61 ngày `26/11`. QĐ-04 giữ phạm vi `F01`–`F07` và trần `110.000.000 đ`. Điều phối và làm lại dự kiến `6,33` giờ PERT, khoảng `950.000 đ`. Mốc mục tiêu là `N02-D` gửi kết quả hồi quy chậm nhất `04/12`, `N02-E` gửi kết quả thử README trên máy sạch chậm nhất `05/12` và `N02-B` nghiệm thu ngày `06/12`. Nhóm cần giảng viên xác nhận cách hiểu ngày ra mắt trong SC-05 là mốc bàn giao kho mã `20/12`.
- Với QĐ-03, AC05 lần 1 ngày `20/11` chưa đạt. Lần 2 ngày `25/11`, một người ngoài nhóm khác hoàn tất luồng tạo chiến dịch đến công bố trong `01:50`, không cần trợ giúp. Với QĐ-02, PR #43 merge ngày `14/11` và `Hm1IntegrationTest` đạt `15/15`.
- Các việc sẽ đổi ở Sprint 3 là đề xuất ngày `26/11` của `N02-B`, chờ họp Retro xác nhận. `N02-C` dự kiến chạy `kiem_goi` cục bộ trước hạn hai ngày và báo các mục chưa đạt. `N02-D` và `N02-E` bổ sung bình luận đính chính khi kết quả thử thay đổi.

### Theo dõi cải tiến Sprint 1

Nguồn là [Retro Gói 3](goi3-sprint1.md#4-retro-ba-dòng), đối chiếu tình trạng đến `26/11`.

| Phụ trách | Điều sẽ đổi | Tình trạng |
|---|---|---|
| `N02-A` | Gắn đủ milestone khi mở Issue; chạy `kiem-goi` trước hạn gói 1–2 ngày | Milestone: đạt (`kiem_goi` ngày `26/11`: mọi hạng mục đã gắn milestone). `kiem-goi`: `N02-B` chạy cục bộ ngày `26/11`; `N02-A` chạy chính thức dự kiến `27–28/11` |
| `N02-B` | Lưu biên bản kiểm thử tay vào kho; kiểm lại `#7 AC02` trên `main`; chạy `quet_rieng_tu()` trước khi đẩy PR | Đã kiểm lại `#7 AC02` (`docs/bien-ban-kiem-lai-7-ac02.md`, `PR #56` merge `25/11`). `docs/kiem-thu-tay-sprint1.md` chưa có trên `main`. `kiem_goi` ngày `26/11` không thấy email; 6 cảnh báo dãy 8 chữ số đã rà: là mã băm SHA-256 trong `manifest.json` và UUID giả lập trong `fixtures.ts`, không phải MSSV. Chưa chạy `quet_rieng_tu()` riêng trước mỗi PR |
| `N02-C` | Điền `Kết quả thực tế` `QĐ-02` đầu Sprint 2; cập nhật Sổ NKQĐ sau mỗi PR đóng `QĐ` | Đã điền nhưng muộn: `N02-A` điền ở `PR #63` ngày `25/11`, không phải đầu Sprint 2 |
| `N02-D` | Chốt đồng bộ báo cáo/log sau mỗi đợt merge lớn; chạy `kiem_pr`/`kiem_goi` trước khi gửi review | Một phần: mọi PR đạt `kiem-pr`, nhưng thân `PR #54` lệch log tới vòng 3, sửa ngày `25/11` sau review |
| `N02-E` | Sửa email ở `RegistrationRaceIntegrationTest.java:66`; kiểm mẫu log trước khi mở PR; thêm `#42` vào lịch biểu | Đã xoá email khỏi tệp test. `#42` chưa được thêm vào lịch biểu trên `main` (`goi3-sprint1.md` vẫn ghi "cập nhật ở Sprint 2") |

### Sổ rủi ro

Xác suất và tác động xếp ba mức Thấp / Trung bình / Cao. Đánh giá ngày `26/11/2026`.

| Mã | Rủi ro | Xác suất | Tác động | Ứng phó | Người theo dõi |
|---|---|---|---|---|---|
| R-01 | Nén tiến độ theo `SC-05` từ `20/12` về `06/12` trong khi giữ phạm vi và ngân sách. Theo `QĐ-04`, nhu cầu ước tính còn `18,67` giờ công cho `#12`, `#13` và phần điều phối, làm lại (`6,33` giờ) | Cao | Cao | Đối chiếu nhu cầu với lịch khả dụng của D/E. Theo dõi mốc `04/12` (hồi quy), `05/12` (README), `06/12` (nghiệm thu). Nếu có nguy cơ trễ, báo `N02-B` để cân nhắc tăng nguồn lực hoặc thương lượng | `N02-A` |
| R-02 | Phần còn lại của đường găng `HM11 → HM12` (`#12`, `#13`) chưa có PR và không có dự trữ sau khi rút mốc; một việc trễ làm trễ bàn giao | Trung bình | Cao | Mở PR `#12` sớm theo hợp đồng API đã merge; review PR đường găng trong ngày; `HM8`–`HM10` đã merge nên chỉ còn hai việc nối tiếp | `N02-B` |
| R-03 | Người không chuyên tự nghĩ nội dung khi nhập sẽ chậm hơn lần thử `AC05` thứ 2 (`01:50`, có sẵn nội dung) và có thể vượt 3 phút | Thấp | Trung bình | Đưa mẫu nội dung chiến dịch, hoạt động, ca vào cẩm nang ở `#13`; thử README trên máy sạch với người ngoài nhóm trước `05/12` | `N02-D` |
| R-04 | Tranh chỗ cuối hoặc gửi lặp tái phát khi đổi/huỷ ca (`F05`) và điểm danh (`F06`) trên cùng ca (lỗi L-21 từng trả HTTP `500`) | Thấp | Cao | Giữ `RegistrationRaceIntegrationTest` trong bộ test; thêm ca tranh chỗ khi đổi ca vào hồi quy `#12` | `N02-B` |
| R-05 | Lộ dữ liệu cá nhân tình nguyện viên qua xuất danh sách, API công khai hoặc phân quyền sai (tiền lệ `#28`: thiếu kiểm đăng nhập, gán cứng quyền) | Trung bình | Cao | Test 403 cho mỗi endpoint mới; API công khai chỉ trả số liệu `PUBLISHED`; chạy `quet_rieng_tu()` trước khi gắn thẻ | `N02-A` |
| R-06 | Khai thiếu giờ công làm lệch số liệu. PR #61 và #63 thiếu Số liệu thực tế nên `#60` và `#62` được tính `0` giờ. Sprint 2 ghi nhận `11,2 / 32,5` giờ, sai số `−65%`, tỷ trọng thẩm định `60%` | Cao | Trung bình | Từ Sprint 3, PR đóng hạng mục phải điền đủ số liệu trước khi gửi review và cập nhật sau mỗi vòng sửa | `N02-A` |
| R-07 | Thư viện `xlsx` `0.18.5` dùng cho xuất XLSX (`src/fe/package.json`) là bản cũ, có thể có lỗ hổng đã công bố | Trung bình | Trung bình | Chạy `npm audit`; nếu có lỗ hổng, nâng phiên bản hoặc chỉ dùng chiều ghi tệp, không đọc tệp người dùng tải lên | `N02-E` |
| R-08 | Người tiếp nhận không chạy được theo README: cổng `8080` có thể bị dịch vụ khác chiếm, test PostgreSQL nhúng cần thêm tham số `commons-lang3`, Playwright cần tải đúng phiên bản trình duyệt | Trung bình | Trung bình | Ghi cách đổi cổng, lệnh test đầy đủ và `npx playwright install` vào README; thử trên máy sạch trước `05/12` theo `QĐ-04` | `N02-E` |
| R-09 | Hết hạn mức tác tử theo cửa sổ 5 giờ hoặc theo tuần khi dồn việc cuối sprint, nhất là khi lịch đã rút còn `06/12` | Trung bình | Trung bình | Chia việc tác tử đều; khi hết hạn mức chuyển sang việc làm tay; ghi token thật từng PR, đối chiếu trần `5.500.000 đ` | `N02-A` |
| R-10 | Sau bàn giao chưa rõ ai giữ tài khoản và thanh toán Supabase/Render (`goi2-ke-hoach.md` mục 3); chi phí vượt mục tiêu dưới `1.000.000 đ`/tháng (`S4`) | Trung bình | Cao | Chốt người giữ tài khoản trong diễn tập bàn giao; chỉ thuê hạ tầng sau khi đạt kiểm thử; ghi hoá đơn tháng đầu | `N02-C` |

### Phân loại rủi ro AI theo Luật Trí tuệ nhân tạo số 134/2025/QH15

**Kết luận: sản phẩm không thuộc phạm vi phân loại rủi ro của Luật**, vì sản phẩm không có hệ thống trí tuệ nhân tạo.

- **Căn cứ.** Luật điều chỉnh việc "nghiên cứu, phát triển, cung cấp, triển khai và sử dụng hệ thống trí tuệ nhân tạo" (Điều 1 khoản 1). Hệ thống trí tuệ nhân tạo là "hệ thống dựa trên máy, được thiết kế để thực hiện các năng lực trí tuệ nhân tạo với các mức độ tự chủ khác nhau", suy ra đầu ra như dự đoán, nội dung, khuyến nghị hoặc quyết định (Điều 3 khoản 2). Việc phân loại ba mức rủi ro cao, trung bình, thấp (Điều 9 khoản 1) và tự phân loại trước khi đưa vào sử dụng (Điều 10 khoản 1) chỉ áp cho hệ thống như vậy.
- **Sản phẩm của nhóm.** Mọi tính năng `F01`–`F07` chạy theo quy tắc cố định do người viết: đăng ký trong giới hạn sức chứa, chống trùng lịch, điểm danh, tổng hợp số liệu bằng phép đếm. Không có mô hình học máy, không gọi dịch vụ mô hình ngôn ngữ, không tự sinh khuyến nghị. Phụ thuộc trong `src/fe/package.json` và `src/be/pom.xml` không có thư viện hay SDK AI (kiểm ngày `24/11/2026` trên `main` `36d68a4`).
- **Tác tử AI dùng khi phát triển** (Claude Code, Codex, Antigravity) là công cụ viết mã, không phải thành phần của sản phẩm. Nhóm chỉ là người sử dụng các công cụ này (Điều 3 khoản 6) trong học tập, không đưa hệ thống AI ra thị trường dưới tên mình (nhà cung cấp, Điều 3 khoản 4). Mã do tác tử viết vẫn được con người thẩm định và ghi log trong `log-tac-tu/`.
- **Nếu thêm thành phần AI** (ví dụ gợi ý ca cho tình nguyện viên), nhóm phải tự phân loại trước khi đưa vào sử dụng (Điều 10 khoản 1) theo các tiêu chí ở Điều 9 khoản 2. Nếu tình nguyện viên tương tác trực tiếp với hệ thống đó, nhóm phải cho họ biết mình đang tương tác với AI (Điều 11 khoản 1).

> *Nguồn:* Luật Trí tuệ nhân tạo số 134/2025/QH15, Quốc hội thông qua ngày 10/12/2025, hiệu lực từ 01/03/2026. Văn bản đọc tại [luatnguyen.vn](https://luatnguyen.vn/van-ban-phap-luat/luat-tri-tue-nhan-tao-so-134-2025-qh15-3751.html) ngày 24/11/2026; toàn văn cũng có ở [thuvienphapluat.vn](https://thuvienphapluat.vn/van-ban/Cong-nghe-thong-tin/Luat-Tri-tue-nhan-tao-2025-so-134-2025-QH15-679013.aspx).
