# Báo cáo Sprint 2

Nhóm `N02` · Đề tài: `ĐT-E3` Cổng thông tin cho chiến dịch tình nguyện mùa hè · Đánh giá chéo: `N02` review `N01` · Thành viên và vai Sprint 2: `N02-A` (Vận hành & chi phí), `N02-B` (Chủ sản phẩm, Quản trị dự án Sprint 2), `N02-C` (Vận hành & chi phí), `N02-D` & `N02-E` (Phụ trách chất lượng).

> Số liệu chốt đến `26/11/2026` 14:10 (đóng `#9`) trên `main` `c2c860c`, theo `scripts/kiem_goi.py --goi 4` chạy cục bộ. Trước khi gắn thẻ `goi-4`, đối chiếu lại với `ket-qua.md` của `kiem-goi`.

## 1. Cam kết và thực tế

- **Cam kết đầu Sprint 2:** 5 hạng mục, ước lượng `20 / 30 / 47` giờ: `HM7`–`HM10` (`#8`–`#11`: `F04` xuất danh sách, `F05`–`F07`) và `#42` (sửa trải nghiệm `F02` theo `SC-08`, `QĐ-03`).
- **Phát sinh trong sprint:** 3 hạng mục tài liệu Gói 4, `2,5` giờ khả năng nhất: `#57` (kiểm lại `#7 AC02`), `#60` (phiếu `SC-05`), `#62` (cập nhật `QĐ-02`, `QĐ-03`).
- **Thực tế:** milestone Sprint 2 có 8 hạng mục, **đã đóng `8/8`** (`32,5` giờ khả năng nhất). Cam kết đóng `5/5`: `#8` (`19/11`), `#11` (`19/11`), `#10` (`21/11`), `#42` (`25/11`), `#9` (`26/11`). Phát sinh đóng `3/3`: `#62` (`25/11`), `#57` (`25/11`), `#60` (`26/11`).
- **Chưa xong và lý do:** không còn hạng mục mở. `#9` (`HM8`, `F05`) đóng muộn nhất: FE `PR #59` qua 3 vòng review (`N02-C`), merge `25/11`; issue đóng tay ngày `26/11` vì mô tả PR ghi "Đóng #9", GitHub không tự nhận từ khoá tiếng Việt.

## 2. Sáu con số

| Con số | Sprint này (Sprint 2) | Sprint trước (Sprint 1) |
|---|---|---|
| Velocity | `8` hạng mục (`32,5` giờ khả năng nhất; `8/8` của milestone) | `15` hạng mục (`76,0` giờ khả năng nhất) |
| Cycle time trung bình | `23,0` ngày (`n = 8`) | `7,5` ngày (`n = 15`) |
| Sai số ước lượng | `−67%` (`10,8 / 32,5` giờ; `n = 8`) | `−38%` (`43,5 / 70,0` giờ; `n = 14`) |
| Tỷ lệ chấp nhận PR tác tử lần đầu | `8/11` (`73%`; `n = 11`) | `5/16` (`31%`; `n = 16`) |
| Tỷ trọng thẩm định | `60%` (`6,5 / 10,8` giờ công; `n = 12`) | `37%` (`16,3 / 43,5` giờ công; `n = 16`) |
| Chi phí token | `0 đ` (`n = 12`) | `20.000 đ` (`n = 16`) |

**Xu hướng:** tỷ lệ PR tác tử đạt lần đầu tăng từ `31%` lên `73%`, nhưng sai số ước lượng xấu đi (`−38%` → `−67%`) và tỷ trọng thẩm định tăng (`37%` → `60%`). Phần lớn do giờ công khai báo thiếu: `PR #61`, `#63` không có mục Số liệu thực tế, nên `#60`, `#62` ghi `0` giờ. Velocity giảm (`15` → `8` hạng mục) vì Sprint 2 cam kết ít hơn, không phải vì trễ: milestone đóng đủ `8/8`. Cycle time tăng vì `#8`–`#11` được tạo từ `12/10`, lúc lập backlog, chứ không phải lúc bắt đầu làm.

> *Nguồn:* cột Sprint 2 lấy từ `ket-qua.md` do `scripts/kiem_goi.py` sinh ngày `26/11`. Cột Sprint 1 lấy từ `bao-cao/goi3-sprint1.md` mục 2.

## 3. Quyết định và sự cố

- **Sự cố `SC-05` (đợt 2) & [`QĐ-04`](../nhat-ky-quyet-dinh.md).** Phiếu `phieu-su-co/dot2_N02_SC-05.md` (`PR #61`, merge `26/11`) yêu cầu rút mốc bàn giao kho mã từ `20/12` về `06/12` (14 ngày), giữ phạm vi `F01`–`F07` và trần `110.000.000 đ`. `QĐ-04` đã vào Sổ NKQĐ trên `main` qua [PR #64](https://github.com/uit-se358-2026-hk1/se358-N02/pull/64), merge ngày `28/11/2026` tại commit `04fec77`. Cả nhóm (`N02-A`–`N02-E`) duyệt (`N02-B` xác nhận ngày `26/11`) và `N02-B` quyết định chọn **phương án A**, chuẩn bị hồi quy `#12` song song với viết README `#13`. Phần điều phối và làm lại dự kiến `6,33` giờ PERT, khoảng `950.000 đ` trong trần. Mốc mục tiêu gồm `N02-D` gửi kết quả hồi quy chậm nhất `04/12`, `N02-E` gửi kết quả thử README trên máy sạch chậm nhất `05/12` và `N02-B` nghiệm thu ngày `06/12`.
- **[`QĐ-03`](../nhat-ky-quyet-dinh.md) (`SC-08`, đợt 1):** phương án A đã làm xong ở `#42` (`PR #54`, merge `25/11`). `AC05` thử lần 1 (`20/11`) chưa đạt. Lần 2 (`25/11`): một người ngoài nhóm khác hoàn tất luồng từ tạo chiến dịch đến công bố trong `01:50`, không cần trợ giúp, nên **đạt** `S3`. Người thử lần 2 được đưa sẵn nội dung để nhập.
- **[`QĐ-02`](../nhat-ky-quyet-dinh.md):** đã điền `Kết quả thực tế` (`PR #63`, merge `25/11`): `PR #43` sửa phân quyền, merge `14/11`, test `Hm1IntegrationTest` `15/15`.
- **Cần hỗ trợ:** nhờ giảng viên xác nhận cách nhóm hiểu "ngày ra mắt" trong `SC-05` là mốc bàn giao kho mã `20/12` (phiếu, mục "Chỗ không đủ dữ liệu").

## 4. Retro ba dòng

- **Điều làm tốt:** `#8`, `#10`, `#11` đóng trong `19–21/11`, sớm hơn lịch biểu Gói 3 (`#8` dự kiến `21–25/11`, `#10` `22–25/11`, `#11` `26–29/11`). Tỷ lệ PR tác tử đạt lần đầu tăng từ `31%` lên `73%`. Review bắt lỗi trước khi merge: `PR #50` vòng 2 thêm test tranh chấp snapshot; `PR #54` vòng 3 đồng bộ điều kiện công bố giữa HM3 và HM4. `AC05` không bị hiểu nới để ghi đạt: lần 1 ghi chưa đạt, nhóm sửa rồi thử lại với người khác.
- **Điều chưa tốt:** `#9`, `#57` đã merge đủ mã nhưng phải đóng tay sau 1 ngày, do mô tả PR viết "Đóng #…" mà GitHub không tự đóng. `PR #61`, `#63` thiếu mục Số liệu thực tế nên sai số ước lượng bị kéo về `−67%`. Thân PR lệch log (`PR #54` ghi `Số vòng 1` tới vòng 3). Số phút của lần thử `AC05` thứ nhất ghi khác nhau giữa comment PR và `QĐ-03`. `PR #47` phải mở riêng để xoá email lọt vào log `PR #46`.
- **Điều sẽ đổi ở Sprint 3** (B đề xuất ngày `26/11`, chờ họp retro xác nhận):
  1. Ghi `Closes #<số>` trong mô tả PR và kiểm issue đã đóng ngay sau khi merge: `N02-B`.
  2. Mọi PR đóng hạng mục điền đủ mục Số liệu thực tế, cập nhật sau mỗi vòng sửa: `N02-A`.
  3. Chạy `kiem_goi.py` cục bộ 2 ngày trước hạn gói và báo mục chưa đạt cho nhóm: `N02-C`.
  4. Ghi kết quả thử tay vào PR ngay sau khi thử; muốn sửa số thì thêm comment đính chính, không sửa comment cũ: `N02-D`, `N02-E`.

**Điều "sẽ đổi" của Sprint 1 đã làm tới đâu** (nguồn: `bao-cao/goi3-sprint1.md` mục 4; tình trạng đến `26/11`):

| Phụ trách | Điều sẽ đổi | Tình trạng |
|---|---|---|
| `N02-A` | Gắn đủ milestone khi mở Issue; chạy `kiem-goi` trước hạn gói 1–2 ngày | Milestone: đạt (`kiem_goi` ngày `26/11`: mọi hạng mục đã gắn milestone). `kiem-goi`: `N02-B` chạy cục bộ ngày `26/11`; `N02-A` chạy chính thức dự kiến `27–28/11` |
| `N02-B` | Lưu biên bản kiểm thử tay vào kho; kiểm lại `#7 AC02` trên `main`; chạy `quet_rieng_tu()` trước khi đẩy PR | Đã kiểm lại `#7 AC02` (`docs/bien-ban-kiem-lai-7-ac02.md`, `PR #56` merge `25/11`). `docs/kiem-thu-tay-sprint1.md` chưa có trên `main`. `kiem_goi` ngày `26/11` không thấy email; 6 cảnh báo dãy 8 chữ số đã rà: là mã băm SHA-256 trong `manifest.json` và UUID giả lập trong `fixtures.ts`, không phải MSSV. Chưa chạy `quet_rieng_tu()` riêng trước mỗi PR |
| `N02-C` | Điền `Kết quả thực tế` `QĐ-02` đầu Sprint 2; cập nhật Sổ NKQĐ sau mỗi PR đóng `QĐ` | Đã điền nhưng muộn: `N02-A` điền ở `PR #63` ngày `25/11`, không phải đầu Sprint 2 |
| `N02-D` | Chốt đồng bộ báo cáo/log sau mỗi đợt merge lớn; chạy `kiem_pr`/`kiem_goi` trước khi gửi review | Một phần: mọi PR đạt `kiem-pr`, nhưng thân `PR #54` lệch log tới vòng 3, sửa ngày `25/11` sau review |
| `N02-E` | Sửa email ở `RegistrationRaceIntegrationTest.java:66`; kiểm mẫu log trước khi mở PR; thêm `#42` vào lịch biểu | Đã xoá email khỏi tệp test. `#42` chưa được thêm vào lịch biểu trên `main` (`goi3-sprint1.md` vẫn ghi "cập nhật ở Sprint 2") |

## Phần bổ sung: Sổ rủi ro

Xác suất và tác động xếp ba mức Thấp / Trung bình / Cao. Đánh giá ngày `26/11/2026`.

| Mã | Rủi ro | Xác suất | Tác động | Ứng phó | Người theo dõi |
|---|---|---|---|---|---|
| R-01 | Nén tiến độ theo `SC-05` từ `20/12` về `06/12` trong khi giữ phạm vi và ngân sách. Sau khi các PR của `#9` đã merge, `QĐ-04` ước tính còn `18,67` giờ công gồm `#12`, `#13` và `6,33` giờ điều phối và làm lại | Cao | Cao | Làm theo `QĐ-04` phương án A; theo dõi mốc `04/12` (hồi quy), `05/12` (README), `06/12` (nghiệm thu); mốc nào có nguy cơ trễ thì báo `N02-B` để cân nhắc phương án B (tăng nguồn lực) hoặc C (thương lượng) | `N02-A` |
| R-02 | Phần còn lại của đường găng `HM11 → HM12` (`#12`, `#13`) chưa có PR và không có dự trữ sau khi rút mốc; một việc trễ làm trễ bàn giao | Trung bình | Cao | Mở PR `#12` sớm theo hợp đồng API đã merge; review PR đường găng trong ngày; `HM8`–`HM10` đã merge nên chỉ còn hai việc nối tiếp | `N02-B` |
| R-03 | Người không chuyên tự nghĩ nội dung khi nhập sẽ chậm hơn lần thử `AC05` thứ 2 (`01:50`, có sẵn nội dung) và có thể vượt 3 phút | Thấp | Trung bình | Đưa mẫu nội dung chiến dịch, hoạt động, ca vào cẩm nang ở `#13`; thử README trên máy sạch với người ngoài nhóm trước `05/12` | `N02-D` |
| R-04 | Tranh chỗ cuối hoặc gửi lặp tái phát khi đổi/huỷ ca (`F05`) và điểm danh (`F06`) trên cùng ca (lỗi L-21 từng trả HTTP `500`) | Thấp | Cao | Giữ `RegistrationRaceIntegrationTest` trong bộ test; thêm ca tranh chỗ khi đổi ca vào hồi quy `#12` | `N02-B` |
| R-05 | Lộ dữ liệu cá nhân tình nguyện viên qua xuất danh sách, API công khai hoặc phân quyền sai (tiền lệ `#28`: thiếu kiểm đăng nhập, gán cứng quyền) | Trung bình | Cao | Test 403 cho mỗi endpoint mới; API công khai chỉ trả số liệu `PUBLISHED`; chạy `quet_rieng_tu()` trước khi gắn thẻ | `N02-A` |
| R-06 | Giờ công khai báo thiếu làm sai các con số: `PR #61`, `#63` đã merge mà không có Số liệu thực tế nên `#60`, `#62` tính `0` giờ; tỷ trọng thẩm định Sprint 2 là `60%` | Cao | Trung bình | Từ Sprint 3, PR đóng hạng mục phải có đủ ô số liệu trước khi gửi review; người review chặn PR thiếu ô | `N02-A` |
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
