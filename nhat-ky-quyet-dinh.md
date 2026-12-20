# Sổ Nhật ký Quyết định

## QĐ-01 · Đưa main về mốc Sprint 0 để nộp Gói 2 trước, tích hợp lại Sprint 1 sau

- Ngày: 31/10/2026 (lập kế hoạch 29/10/2026; mở Issue #21 và merge PR #22 ngày 31/10/2026)
- Người quyết: N02-A theo yêu cầu của giảng viên do N02-E truyền đạt

### Bối cảnh

Nhóm làm trước và merge HM1–HM6 (PR #15–#20, 23–25/10/2026) khi Gói 2 chưa nộp. Theo yêu cầu giảng viên do N02-E truyền đạt, `main` tại thẻ `goi-2` chỉ được chứa nền Sprint 0; phần Sprint 1 tích hợp sau khi nộp Gói 2. Mốc Sprint 0 được chọn là `61fe17b` (merge PR #14), đã được giảng viên xác nhận vào thứ Ba, ngày 27/10/2026.

### Phương án đã cân nhắc

| Phương án | Làm gì | Được | Mất |
|---|---|---|---|
| A. Revert qua PR | Lưu nhánh `archive/sprint1-before-goi2`, revert sáu merge commit trên nhánh riêng, PR có review | Giữ lịch sử; đúng quy tắc nhánh bảo vệ và review | Phải tích hợp lại sáu hạng mục trong Sprint 1; log PR-15 đến PR-20 rời khỏi cây tệp hiện hành |
| B. Reset và force-push `main` về `61fe17b` | Ghi đè lịch sử nhánh chính | Cây tệp sạch nhất | Bị bảo vệ nhánh chặn; mất dấu vết PR #15–#20 |
| C. Giữ nguyên `main` | Nộp Gói 2 kèm mã Sprint 1 | Không tốn công | Trái yêu cầu giảng viên; kế hoạch Sprint 1 không còn là kế hoạch trước khi làm |

### Quyết định

Chọn A. Issue #21 (ước lượng 0,5 / 1 / 2 giờ), PR #22: điều khiển N02-A, review N02-B. Không reset, không force-push, không đổi schema hay dữ liệu trên Supabase.

### Kết quả thực tế (điền sau)

PR #22 merge ngày 31/10/2026. Theo `log-tac-tu/PR-22.md`: diff so với `main` trước revert gồm 266 tệp, 774 dòng thêm, 33.048 dòng xoá; cây tệp `main` trùng `61fe17b`. Đường cơ sở bị ảnh hưởng: Issue #2–#7 đã đóng trước khi Sprint 1 bắt đầu, trong khi mã của chúng đã bị gỡ khỏi `main`; Chủ sản phẩm quyết định mở lại hay giữ và ghi lý do. Giờ công tích hợp lại ở Sprint 1 ghi trong các PR mới, không chép lại số liệu của PR #15–#20.


## QĐ-02 · Giữ nguyên lỗi phân quyền HM3/HM4 khi khôi phục Sprint 1, sửa ở PR riêng

- Ngày: 08/11/2026
- Người quyết: N02-A, sau khi N02-E (người review PR #27) nêu lỗi và đồng ý tách ngày 07/11/2026

### Bối cảnh

Khi review PR #27 (khôi phục HM1–HM6 vào `main`, Issue #26), N02-E phát hiện khu điều phối HM3/HM4 không kiểm tra đăng nhập: `Hm3Route.tsx` gán cứng quyền admin và `canCreate: true`, `hm3/supabase-service.ts` hardcode URL, anon key và `ADMIN_ID`, service HM3/HM4 ghi trực tiếp bằng anon key. Lỗi có sẵn từ code đã merge ở PR #15–#20; code FE và BE của PR #27 giống hệt bản lưu `4c82ace`. Test BE khi bật `test.supabaseSchema` còn 1 ca báo trả 200 thay vì 403 (`Hm1IntegrationTest.otherModulesAreNotExposedByHm1EvenWithSignedToken`).

### Phương án đã cân nhắc

| Phương án | Làm gì | Được | Mất |
|---|---|---|---|
| A. Khôi phục nguyên trạng, sửa ở PR riêng | Merge PR #27 như bản lưu, ghi nhận lỗi, sửa phân quyền ở PR khác (Issue #28) | `main` khớp bản lưu, dễ kiểm chứng PR #27 chỉ áp lại code cũ; phần sửa có review và log riêng | `main` mang lỗi phân quyền từ lúc merge #27 đến lúc merge PR sửa |
| B. Sửa phân quyền ngay trong PR #27 | Thêm code sửa vào PR khôi phục | Không có khoảng thời gian `main` mang lỗi | PR lẫn "áp lại" với "viết mới", khó review; lệch bản lưu; kéo dài thời gian khôi phục |
| C. Giữ nguyên và coi là cố ý cho demo | Chỉ ghi chú trong PR và sổ | Không tốn công | Dữ liệu thật mở cho người chưa đăng nhập; trái `V6` và `verify_supabase.sql`; không có lý do chấp nhận được |

### Quyết định

Chọn A. Issue #28 theo dõi việc sửa phân quyền (chặn route theo phiên đăng nhập, bỏ `ADMIN_ID` và khóa cứng, sửa test BE trên). Không sửa code trong PR #27, không đổi schema hay dữ liệu trên Supabase.

### Kết quả thực tế (điền sau)

PR #43 (Issue #28) đã merge vào main ngày **14/11/2026 lúc 23:12 (+07)**, commit merge `abd51f331e910bee8e53ec1d39c0c9f13265fd15`, commit nhánh `e8c9eca`. Cùng với PR #35 và #36 đã merge trước đó, bản sửa bỏ hai service HM3/HM4 chứa URL/key/ADMIN_ID cố định, chặn khách ở khu điều phối, dùng API Java cho nghiệp vụ và chỉ bật quyền tạo cho điều phối viên ACTIVE. Nguồn: [PR #43](https://github.com/uit-se358-2026-hk1/se358-N02/pull/43), review Approve và `log-tac-tu/PR-43.md`.

Kết quả do tác giả báo tại PR #43: BE Hm1IntegrationTest 15/15; FE 90/90; build và kiểm tra kiểu đạt. E2E tác giả báo 20 đạt/16 hỏng, các ca hỏng cũng hỏng trên main; lint toàn FE khi đó còn 6 lỗi có sẵn. Không ghi kết quả này thành “toàn hệ thống xanh”. Ngày 22/11, N02-A chạy độc lập trên nhánh BE-HM8 `b8e8b75`: bộ 52 test chạy độc lập đạt, trong đó Hm1IntegrationTest 15/15; đây là kiểm tra hồi quy ở mốc mới, không thay thế kết quả lịch sử của PR #43.

Đánh đổi thực tế: main có lỗi quyền trong khoảng từ merge PR #27 (08/11) đến merge PR #43 (14/11), khoảng 6 ngày; nhóm có bằng chứng sửa ở PR riêng thay vì sửa lẫn trong PR khôi phục. Chưa xác minh các policy/migration của Supabase đang triển khai trong đợt kiểm tra này; không suy từ source sang trạng thái CSDL thật.


## QĐ-03 · Xử lý SC-08 (đợt 1)

- Ngày: 13/11/2026 (buổi họp nhóm chốt phương án)
- Phiếu: [phieu-su-co/dot1_N02_SC-08.md](phieu-su-co/dot1_N02_SC-08.md) (PR #29); log phiên [log-tac-tu/phieu-dot1.md](log-tac-tu/phieu-dot1.md)
- Người quyết: cả nhóm đồng thuận (N02-A, N02-B, N02-C, N02-D, N02-E)

### Phân tích tác động có số liệu

Theo phiếu, năm người dùng thật thuộc persona Điều phối viên chiến dịch thử F02 (HM3 #4, HM4 #5, N02-E phụ trách) trên `main` sau khôi phục. Kết quả: tính năng "bị hiểu sai và gần như không ai dùng được". Phiếu không đặt tỷ lệ người hiểu sai và ghi chờ giảng viên xác nhận, nên mục này không tự đặt tỷ lệ. Người dùng hiểu sai bốn chỗ: (1) tưởng "Lưu nháp" là đã công bố; (2) không biết phải tạo hoạt động trước rồi mới thêm ca; (3) không tìm thấy "Xem trước & công bố", vì liên kết chỉ có ở trang danh sách ca; (4) đọc "Đóng nhận đăng ký" thành hủy cả chiến dịch.

| Mặt | Tác động | Số liệu và nguồn |
|---|---|---|
| Phạm vi | F02 là 1 trong 7 tính năng nhưng đứng đầu chuỗi dữ liệu: F03 chỉ hiện chiến dịch đã công bố, F04 chỉ đăng ký được ca đã công bố, #8 HM7, #10 HM9 và #11 HM10 đều thao tác trên chiến dịch và ca do F02 tạo. Điều phối viên không công bố được thì F03, F04 và Sprint 2 không có dữ liệu thật để chạy. Bốn chỗ hiểu sai rơi vào 5 trong 13 tiêu chí chấp nhận của F02 (HM3 AC01, AC02; HM4 AC01, AC02, AC05). | 13 AC: Issue #4 (6 AC), #5 (7 AC); phạm vi F01–F07: `bao-cao/goi2-ke-hoach.md` mục 1.2 |
| Tiến độ | Từ 09/11 đến hạn Sprint 1 (15/11) còn 7 ngày tính cả hai đầu. Backlog còn lại #8–#13 ước lượng khả năng nhất 36 giờ công. Theo lịch biểu mốc 13/11, đường găng #31 → HM8 → HM9 → HM10 → HM11 → HM12 dài 41,0 giờ công; nhánh sửa phân quyền (Issue #28, đứng trước HM9) có dự trữ 6,8 giờ và HM7 có 14,7 giờ. Việc làm lại F02 sửa cùng tệp với #28 nên làm nối tiếp #28; nếu vượt 6,8 giờ thì HM9 trễ theo và đẩy lùi Gói 4 (29/11). | Hạn milestone Sprint 1/2/3: 15/11, 29/11, 13/12 (GitHub milestones); 36 giờ = 4,5 + 7,5 + 6 + 6 + 8 + 4 (`so-uoc-luong.csv`, run 42562592657, cột `uoc_kha_nang` #8–#13); đường găng và dự trữ: bản mốc 13/11 của `bao-cao/goi3-sprint1.md` trên nhánh `goi-3-tai-lieu` (PR #38, chưa merge), thay bản 08/11 (34,8 / 3,7 / 11,5 giờ) |
| Chi phí | Công sức đã bỏ vào F02 là 7,5 giờ công = 1.125.000 đ, bằng 29,7% giờ công Sprint 1 (25,25 giờ = 3.787.500 đ); token 0 đ. Công làm lại ở cả ba phương án dưới đây đều dưới 1% trần 110.000.000 đ, nên ràng buộc thật là thời gian và người, không phải tiền. | Phiếu, mục "Số liệu"; đơn giá 150.000 đ/giờ: `bao-cao/goi2-ke-hoach.md` mục 1.4 |
| Chất lượng | Issue #4, #5 đã đóng ngày 25/10 (output đạt), nhưng outcome không đạt. Tiêu chí thành công S3 yêu cầu "người không chuyên tự vận hành, mỗi tác vụ dưới 3 phút, không sửa mã" và S1 yêu cầu chạy được luồng "công bố → tra cứu → đăng ký"; buổi thử cho thấy cả hai đều chưa đạt ở bước công bố. Ngoài ra F02 còn **khiếm khuyết phân quyền đã biết** từ review PR #27 (N02-E phát hiện): khu `/dieu-phoi/chien-dich` không kiểm tra đăng nhập; `Hm3Route.tsx` gán cứng quyền admin và `canCreate: true`; `hm3/supabase-service.ts` hardcode URL, anon key và `ADMIN_ID`; service HM3/HM4 ghi thẳng bằng anon key, trái `V6` và `verify_supabase.sql`; test BE `Hm1IntegrationTest.otherModulesAreNotExposedByHm1EvenWithSignedToken` trả 200 thay vì 403. Lỗi này làm F02 chưa đạt D6 của Định nghĩa Hoàn thành (không lộ dữ liệu). | S1, S3: `bao-cao/goi2-ke-hoach.md` mục 1.5; D6: mục 4; phân quyền: Issue #28 (đang mở), QĐ-02, `log-tac-tu/PR-27.md` |

### Ba phương án

Giờ công dưới đây là **ước lượng đề xuất** trước buổi họp (thấp / khả năng nhất / cao; te = (thấp + 4 × khả năng nhất + cao) / 6). A và B cộng thêm 1 giờ cho một người ngoài nhóm thử luồng tạo chiến dịch → thêm hoạt động, ca → công bố, đo theo tiêu chí S3; buổi họp 13/11 thay bước "thử lại với năm người dùng" bằng bước này vì buổi thử trong phiếu là giả định. Phương án A và B sửa cùng các tệp với Issue #28 (`Hm3Route.tsx`, `CampaignPage.tsx`, service HM3/HM4), nên phải làm cùng hoặc nối tiếp PR sửa phân quyền để tránh xung đột.

| | A. Sửa trải nghiệm, giữ phạm vi | B. Thu hẹp F02 theo persona | C. Giữ giao diện, bù bằng hỗ trợ vận hành |
|---|---|---|---|
| Làm gì | Giữ mô hình chiến dịch → hoạt động → ca và 13 AC. Chỉ sửa giao diện: luồng theo bước ngay trên trang chiến dịch; nhãn trạng thái "Nháp – tình nguyện viên chưa thấy"; nút "Xem trước & công bố" có ở trang chiến dịch; đổi nhãn "Đóng nhận đăng ký" và thêm hộp xác nhận nêu rõ hệ quả. Không đổi API, schema. | Đổi phạm vi bản dành cho điều phối viên: mỗi chiến dịch tự có một hoạt động mặc định, ẩn tầng hoạt động khỏi giao diện, tạo ca thẳng trong chiến dịch; gộp lưu và công bố thành một bước có xem trước; đưa "Đóng nhận đăng ký toàn chiến dịch" khỏi giao diện điều phối viên. Sửa HM3 AC02 và HM4 AC05 trong backlog; BE thêm tạo hoạt động mặc định. | Không sửa giao diện F02 trong Sprint 1–2, giữ kế hoạch. Kéo phần cẩm nang (dự kiến Sprint 3) lên sớm: hướng dẫn ngắn có ảnh cho bốn chỗ hiểu sai, thêm dòng chú thích tĩnh trên màn hình; điều phối chính hoặc nhóm nhập hộ chiến dịch đầu tiên. Sửa phân quyền vẫn theo Issue #28. |
| Tốn thêm | 3 / 5 / 8 giờ, te ≈ 5,2 giờ + 1 giờ người ngoài nhóm thử ≈ 6,2 giờ ≈ 930.000 đ | 4 / 6 / 10 giờ, te ≈ 6,3 giờ + 1 giờ người ngoài nhóm thử ≈ 7,3 giờ ≈ 1.095.000 đ | 1 / 2 / 3 giờ, te = 2 giờ ≈ 300.000 đ |
| Tiến độ | Nằm trong dự trữ 6,8 giờ của #28, chỉ dư khoảng 0,6 giờ; #28 hoặc A vượt ước lượng hơn 0,6 giờ là HM9 trễ, nên giao cho người không nằm trên đường găng | Vượt dự trữ 6,8 giờ khoảng 0,5 giờ; HM7–HM10 phải theo giao diện mới, nên chốt trước khi bắt đầu Sprint 2 (16/11) | Nằm trong dự trữ 6,8 giờ, dư khoảng 4,8 giờ; đường găng không đổi |
| Được | Giữ trọn phạm vi và 7,5 giờ đã bỏ; xử lý trực tiếp bốn chỗ hiểu sai; đo lại được bằng người ngoài nhóm thử theo S3 | Luồng ngắn nhất cho người không rành công nghệ, sát tiêu chí S3; ít màn hình hơn để làm cẩm nang và hỗ trợ sau bàn giao | Rẻ nhất, Sprint 2 đúng lịch; cẩm nang vốn phải làm cho S3 |
| Mất | Mô hình ba tầng vẫn phức tạp, sửa nhãn có thể chưa đủ; tốn thêm 6,2 giờ mà không thêm tính năng mới | Bỏ khả năng nhiều hoạt động trong một chiến dịch trên giao diện (dữ liệu vẫn hỗ trợ); bỏ một phần công sức (trang hoạt động); thay đổi phạm vi đã cam kết, phải cập nhật AC và báo Chủ sản phẩm | Outcome F02 gần như không đổi: điều phối viên vẫn cần người kèm, S3 có nguy cơ trượt ở Gói 6; là lựa chọn "bảo vệ công sức đã bỏ ra" mà phiếu yêu cầu nhóm cân nhắc vượt qua |

### Phương án chọn và người quyết

Chọn **A. Sửa trải nghiệm, giữ phạm vi**, có sửa bước kiểm như trên. Cả nhóm (N02-A, N02-B, N02-C, N02-D, N02-E) đồng thuận tại buổi họp ngày 13/11/2026.

Căn cứ lúc chọn, theo bảng trên: A xử lý thẳng bốn chỗ hiểu sai mà không đổi phạm vi đã cam kết hay 13 AC của #4, #5, chi phí khoảng 930.000 đ (dưới 1% trần). C rẻ hơn nhưng outcome F02 gần như không đổi, nên S3 vẫn trượt. B đổi phạm vi và buộc HM7–HM10 chốt lại giao diện ngay trước Sprint 2.

### Cái phải đánh đổi

- **Chấp nhận rủi ro sửa giao diện chưa đủ.** Mô hình chiến dịch → hoạt động → ca vẫn giữ. Nếu người ngoài nhóm thử không đạt S3 (AC05 của #42), nhóm ghi một mục QĐ mới và cân nhắc lại B, không sửa QĐ-03.
- **Thêm khoảng 6,2 giờ công vào Sprint 2** mà không thêm tính năng mới.
- **Tiến độ:** theo lịch biểu mốc 13/11 (PR #38), A (≈ 6,2 giờ) nằm trong dự trữ 6,8 giờ của nhánh #28 nhưng chỉ dư khoảng 0,6 giờ. #28 hoặc #42 vượt ước lượng quá 0,6 giờ thì HM9 trễ theo và Gói 4 (29/11) có nguy cơ trễ. #42 chưa phân công; nếu giao cho người đang làm chuỗi đường găng #31 → HM8 → HM9 → HM10, Gói 4 trễ thẳng khoảng 6,2 giờ công. Khi phân công phải chọn người không nằm trên chuỗi này.
- **Phụ thuộc:** #42 sửa cùng tệp với PR #35, #36 (`Hm3Route.tsx`, `Hm4Route.tsx`, `LifecyclePage.tsx`) và Issue #28, nên chỉ bắt đầu sau khi các PR đó merge.

Đường cơ sở thay đổi:

| Đường cơ sở | Thay đổi |
|---|---|
| Backlog | Thêm Issue #42 "Sửa trải nghiệm F02 theo phiếu SC-08": milestone Sprint 2, ước lượng gốc 4 / 6 / 9 giờ (3 / 5 / 8 giờ sửa giao diện + 1 giờ người ngoài nhóm thử), cách làm tác tử, chưa phân công. AC của #4, #5 giữ nguyên. Ước lượng khả năng nhất của Sprint 2 tăng từ 24 giờ (#8–#11: 4,5 + 7,5 + 6 + 6) lên 30 giờ. |
| Lịch biểu | Báo N02-E thêm #42 vào lịch biểu Gói 3 (PR #38): te ≈ 6,2 giờ, bắt đầu sau PR #35, #36 và #28; chạy song song chuỗi #31 → HM8 → HM10, dùng gần hết dự trữ 6,8 giờ của nhánh #28, không nằm trên đường găng (41,0 giờ) nếu giao đúng người. |
| Ngân sách | Chi phí dự kiến thêm ≈ 930.000 đ (6,17 giờ × 150.000 đ). Trần 110.000.000 đ không đổi. |

### Kết quả thực tế (điền sau)

Cập nhật ngày **23/11/2026**, chưa phải nghiệm thu cuối: Issue #42 còn mở; [PR #54](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54) chưa merge, head `3308e68`. Theo review N02-B và phản hồi tác giả, phần giao diện AC01–AC04 đã được kiểm; tác giả báo sửa lint và các góp ý tại commit này. Đây là kết quả được ghi trên PR, không phải lượt chạy FE mới trong PR tài liệu này.

**Thử ngoài nhóm:** [biên bản AC05 do N02-B bổ sung ngày 22/11](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7077905629) ghi một người ngoài nhóm đã thử ngày 20/11, tự hoàn thành và không cần hỗ trợ. Thời gian từng bước: tạo chiến dịch 2 phút, tạo hoạt động 1 phút, thêm ca 1 phút, xem trước 1 phút; tổng bốn bước được đo **5 phút**, chưa có số đo riêng cho xác nhận công bố. Đây là số liệu người kiểm cung cấp, không phải tác tử tự quan sát hay tự đo.

**Đối chiếu tiêu chí:** comment diễn giải mỗi bước dưới 3 phút, nhưng AC05 đang ghi trong [Issue #42](https://github.com/uit-se358-2026-hk1/se358-N02/issues/42) yêu cầu người ngoài nhóm hoàn tất **cả luồng tạo chiến dịch → hoạt động → ca → công bố trong dưới 3 phút**, không cần trợ giúp. Số liệu hiện có **chưa chứng minh đạt AC05**: tổng bốn bước được đo đã là 5 phút và chưa gồm xác nhận công bố. Không đổi cách hiểu thành “mỗi bước dưới 3 phút” để ghi đạt. N02-B và người phụ trách #42 cần xác nhận cách đo, xử lý chỗ chưa đạt và ghi kết quả kiểm lại; nếu nhóm quyết định thay đổi tiêu chí thì phải ghi một quyết định/điều chỉnh đường cơ sở minh bạch, không sửa ngược kết quả này.

**Giờ công:** thân PR hiện ghi Đặc tả 0,25 giờ, Thẩm định 0,5 giờ, Làm lại 0 giờ: tổng **0,75 giờ công đang khai báo**, chưa phải công cuối của hạng mục. Tác tử 20 phút không cộng vào giờ công người theo công thức script. So với ước lượng gốc **4 / 6 / 9 giờ**, số 0,75 giờ chỉ là số tạm; không dùng làm bằng chứng tiết kiệm hoặc tự tăng giờ cho khớp dự toán. Bình luận và log đã ghi vòng sửa thứ hai trong khi thân PR còn Số vòng 1/Làm lại 0; N02-D cần đối chiếu và đồng bộ số liệu thực tế.

Khi PR #54 merge và #42 được nghiệm thu, bổ sung ngày/SHA merge, công cuối và kết luận thử ngoài vào mục kết quả này. Giữ nguyên quyết định, phương án A và ước lượng chốt ngày 13/11; phần cập nhật giữa kỳ không xác nhận QĐ-03 đã có kết quả thành công cuối cùng.

**Kết quả cuối của #42, bổ sung ngày 07/12 theo review N03.** Lần thử 20/11 chưa chứng minh đạt AC05. Sổ giữa kỳ ghi 5 phút, bình luận thử sau chỉnh sửa ghi 3 phút và chưa đo đến bước công bố. Cả hai số đều chưa đạt yêu cầu dưới 3 phút cho toàn luồng. Ngày 25/11, một người ngoài nhóm khác, chưa dùng hệ thống, tự hoàn thành đến bước công bố trong **01:50**. Người thử nhận phiếu có sẵn nội dung nhập và không được hướng dẫn thao tác. N02-B chấp nhận kết quả lần hai; PR #54 đã merge ngày 25/11, issue #42 đã đóng. [Lần đầu](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7077905629) · [Biên bản lần hai](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7155719640) · [Nghiệm thu](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7157046357).

## QĐ-04 · Xử lý SC-05 (đợt 2)

- Người chuẩn bị: N02-A. Người quyết: N02-B. Cả nhóm N02-A–E duyệt phương án A (N02-B xác nhận trong review PR #64).
- Ngày ghi nhận quyết định: 25/11/2026. Ngày 26/11/2026, N02-B xác nhận cả nhóm đã duyệt phương án A trong [review #64](https://github.com/uit-se358-2026-hk1/se358-N02/pull/64). Chưa có biên bản xác định ngày họp thực tế.
- Phiếu: `phieu-su-co/dot2_N02_SC-05.md`. Log: `log-tac-tu/phieu-dot2.md`.
- Phân tích và các ước lượng dưới đây dùng dữ liệu ngày 22/11/2026.

### Phân tích tác động có số liệu

| Mặt | Phân tích và nguồn |
|---|---|
| Phạm vi | Giữ F01–F07 và nghiệm thu, không bỏ HM11/HM12. Theo Issues, #8/#10/#11 đã đóng; #9/#12/#13/#42/#57 còn mở. PR đang mở không đồng nghĩa khối lượng chưa bắt đầu. |
| Tiến độ | Theo mốc bàn giao kho mã đã cập nhật ở `bao-cao/goi3-sprint1.md`: 20/12 → 06/12, giảm đúng 14 ngày. Lịch cũ bố trí #12 ngày 30/11–06/12, #13 ngày 07–13/12 và đệm 14–19/12: #13 không thể giữ nguyên lịch nếu bàn giao 06/12. Ngày phát động ngoài môn học chưa được xác nhận. |
| Khối lượng | Tổng ước lượng gốc còn mở: 26,5 giờ khả năng nhất, PERT khoảng 27,42 giờ. Chuỗi còn lại #9 → #12 → #13 khoảng 7,83 + 8,17 + 4,17 = 20,17 giờ PERT; giả định #42/#57 chạy song song và xong trước nghiệm thu. Không quy giờ công ra ngày lịch khi chưa có lịch khả dụng. |
| Chi phí | Sổ Ước lượng hiện có 53,13 giờ công và 20.000 đ token: phần chi phí ghi nhận = 53,13 × 150.000 + 20.000 = 7.989.500 đ, **chưa cộng hạ tầng chưa có dữ liệu**. Ước lượng gốc còn mở quy đổi 26,5 × 150.000 = 3.975.000 đ. Hai số này không phải EAC vì còn công chưa cập nhật và công đã làm trong PR chưa merge. Trần vẫn 110.000.000 đ; trần token 5.500.000 đ. |
| Chất lượng | Không bỏ kiểm tranh chỗ/trùng lịch/IDOR/rollback và thử ngoài S3. PR #53 có V7 sửa mốc giờ sau chờ khóa; Supabase dev phải được người giữ DB áp migration đúng quy trình trước khi chạy FE thật. Seed trên main lệch chuẩn sinh tự động, cần xử lý riêng, không lấy test trên DB tạm làm bằng chứng cloud đã nâng cấp. |

### Ba phương án khác nhau về bản chất

Các số bổ sung dưới đây là **ước lượng lập kế hoạch của Codex ngày 22/11**, không phải giờ đã làm, không tự cộng vào Sáu con số.

| Phương án | Làm gì | Công/chi phí bổ sung dự kiến | Được | Mất/điều kiện |
|---|---|---|---|---|
| A. Chồng lấn công việc (fast tracking) | Bắt đầu bộ hồi quy #12 bằng hợp đồng API trong lúc review #9/#42; viết README/cẩm nang #13 ngay, chỉ chốt nghiệm thu sau kết quả cuối. Chốt API sớm, một lượt hợp nhất và chạy lại các ca chịu ảnh hưởng. | Điều phối + làm lại dự kiến 3 / 6 / 11 giờ; PERT 6,33 giờ, khoảng 950.000 đ từ ngân sách hiện có. | Có thể kéo phần viết tài liệu/chuẩn bị test từ sau #12 sang trước, giữ phạm vi. | Rủi ro API đổi gây làm lại; chưa chứng minh tiết kiệm đủ 14 ngày lịch. Cần lịch khả dụng và mốc kết thúc từng nhánh trước 06/12. |
| B. Tăng năng lực tại đường găng (crashing) | Dành thêm ca làm cho #9/#12/#13, ghép cặp người phát triển/người kiểm; chuyển người từ phần đã đóng sang kiểm thử và nghiệm thu, vẫn giữ reviewer khác người điều khiển. | Phần công bổ sung dự kiến 6 / 10 / 16 giờ; PERT 10,33 giờ, khoảng 1.550.000 đ trong trần hiện có, không tăng trần ngân sách. | Giảm thời gian chờ người; có người riêng chuẩn bị kiểm thử trong khi sửa lỗi. | Cần từng thành viên cam kết giờ thật; tăng nguy cơ quá tải. Không mặc định thêm người sẽ rút ngắn transaction/test nối tiếp. |
| C. Báo không khả thi và thương lượng chính thức | Nếu A/B không chứng minh đủ thời gian, trình số liệu để người có thẩm quyền quyết định có giữ ngày hay sửa ràng buộc. Giữ bản phát hành theo lịch hiện có trong lúc chờ phản hồi. | Chuẩn bị/đối thoại dự kiến 1 / 2 / 3 giờ, PERT 2 giờ = 300.000 đ. | Không nhận lời vô căn cứ hoặc bỏ kiểm thử âm thầm. | **Không đáp ứng yêu cầu rút 14 ngày nếu chưa được bên yêu cầu chấp thuận**. Đây là phương án phản hồi/đàm phán, không được tự coi là đã giải quyết SC-05. |

### Phương án chọn và người quyết

N02-B quyết định thực hiện phương án A sau khi cả nhóm duyệt. Trong mô phỏng, lấy ngày bàn giao kho mã 20/12/2026 làm mốc ra mắt ban đầu, đặt mục tiêu nghiệm thu ngày 06/12/2026, sớm 14 ngày. Chuẩn bị hồi quy #12 song song với viết README #13. Giữ đủ F01–F07 và trần ngân sách 110 triệu đồng.

| Công việc | Người phụ trách | Mốc mục tiêu | Tình trạng |
|---|---|---|---|
| Hoàn tất hồi quy F01–F07 (#12), gửi kết quả | N02-D | 04/12 | N02-D đã xác nhận mốc này |
| Rà soát và cập nhật README hiện có (#13), thu xếp người ngoài nhóm chạy trên máy sạch và ghi kết quả | N02-E | 05/12 | N02-E đã xác nhận mốc này |
| Nghiệm thu dựa trên kết quả hồi quy và chạy thử | N02-B | 06/12 | Mốc mục tiêu |

### Đối chiếu khối lượng với thời gian khả dụng

Ngày 22/11, chuỗi #9 → #12 → #13 cần khoảng 20,17 giờ PERT. Cộng 6,33 giờ điều phối và làm lại cho phương án A được **26,50 giờ công**. Đến 25/11, #9 đã có cả BE (#53) và FE (#59) trên main; #42 cũng đã merge qua #54. #42 chạy song song và đã nằm ngoài phép cộng trên.

Sau khi loại 7,83 giờ của #9, nhu cầu lập kế hoạch còn **18,67 giờ** (D: 8,17 giờ cho #12 đến 04/12; E: 4,17 giờ cho #13 đến 05/12; dự phòng chung: 6,33 giờ). Để giữ lịch, D và E cần đủ công cho phần của mình trước từng hạn, đồng thời nhóm phải bố trí được phần dự phòng và người thử ngoài trước nghiệm thu. Hai thành viên đã nhận mốc ngày; số giờ khả dụng theo người chưa được ghi nhận. Chưa thể tính phần dư hoặc thiếu thực tế. Khi có số giờ, đối chiếu từng hạn rồi báo B điều phối nếu thiếu.

### Cái phải đánh đổi và đường cơ sở

| Hạng mục | Đường cơ sở trước SC-05 | Sau quyết định A |
|---|---|---|
| #12 · Hồi quy | 30/11–06/12 | D gửi kết quả chậm nhất 04/12 |
| #13 · README và thử ngoài | #13 xếp 07–13/12; thử ngoài trong khoảng 14–19/12 | E chuẩn bị song song với #12, có kết quả chậm nhất 05/12 |
| Bàn giao trong mô phỏng | 20/12 | B nghiệm thu ngày 06/12, sớm 14 ngày |
| Ngân sách | Trần 110 triệu đồng | Dự kiến dùng thêm khoảng 950.000 đồng trong trần |
| Backlog | F01–F07, hồi quy và bàn giao | Giữ toàn bộ phạm vi và tiêu chí nghiệm thu |

- Chuẩn bị kiểm thử và tài liệu sớm giúp rút thời gian chờ, nhưng thay đổi API có thể khiến nhóm phải sửa README và chạy lại test. Phần công bổ sung ước tính 6,33 giờ, khoảng 950.000 đồng trong trần hiện có.
- Lịch đề xuất kéo hồi quy từ 06/12 về 04/12 và đưa kết quả thử ngoài nhóm về 05/12. Nếu một mốc có nguy cơ trễ, báo B để cân nhắc điều thêm người trong trần ngân sách hoặc thương lượng lại ngày ra mắt. Nghiệm thu cần kết quả của cả hai phần.

### Kết quả thực tế (điền ở Gói 5)

Cập nhật ngày **10/12/2026**, sau khi N02-B kết luận nghiệm thu [#12](https://github.com/uit-se358-2026-hk1/se358-N02/issues/12#issuecomment-7573629885) và [#13](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13#issuecomment-7573630481). Tách hai mốc. PR cuối cùng là #74, vào `main` ngày 09/12, sau mục tiêu 06/12 ba ngày. B nghiệm thu toàn phạm vi ngày 10/12, trễ bốn ngày. Ngày merge của từng PR không phải ngày người phụ trách gửi kết quả.

| Mặt | Kế hoạch phương án A | Thực tế |
|---|---|---|
| #12 · Hồi quy | D gửi kết quả trước 04/12 | D gửi kết quả đúng hạn: lượt `npm test` đạt đầu tiên chạy ngày 03/12 (biên bản `docs/kiem-thu-hoi-quy-hm11.md`). Sau đó qua 5 vòng review (có sửa deadlock `40P01`). Lượt cuối 224/0/0 chạy tại `0638ade` ngày 06/12. [PR #68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68) merge ngày 08/12. |
| #13 · README và thử ngoài | E có kết quả trước 05/12 | AC02 đạt ngày 05/12 (khoảng 38 giây). Lượt máy sạch đầu tiên ngày 03/12 không được tính. AC01 đạt ngày 09/12 (TN-02, 14 phút). [PR #74](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74) merge ngày 09/12. |
| Nghiệm thu | B nghiệm thu ngày 06/12 | B kết luận ngày 10/12, trễ 4 ngày so với mục tiêu. So với mốc ban đầu 20/12 vẫn sớm 10 ngày, không đạt mức sớm 14 ngày của SC-05. |
| Phạm vi | Giữ F01–F07, #12, #13 | Giữ đủ. #12 đạt AC01–AC06. #13 đạt AC01–AC05, AC06 (gắn thẻ `goi-6`) thuộc Gói 6. Phát sinh thêm #75 (khởi tạo CSDL trên máy sạch, [PR #76](https://github.com/uit-se358-2026-hk1/se358-N02/pull/76)). |
| Giờ công | Nhu cầu 18,67 giờ PERT, gồm 6,33 giờ dự phòng | **6,70 giờ** tạm tính trong phạm vi #12/#13: #68 2,20 · #77 1,50 · E khai 2,00 trên #74 · A 1,00 cho chuẩn bị, diễn tập và ghi biên bản AC04 (N02-A tự ghi trong [commit `d43ba5e`](https://github.com/uit-se358-2026-hk1/se358-N02/commit/d43ba5ed796f3f1c95b8855703c74bc155a9d363)). Giờ A và giờ E ghi riêng. Giữ tổng tạm tính cho tới khi xác minh không chồng lặp. #73 (AC03) chưa khai giờ. #76 (0,1 giờ) là phát sinh ngoài phạm vi này. |
| Chi phí | Thêm khoảng 950.000 đ, trong trần 110 triệu đồng | Nhân công 6,70 × 150.000 = **1.005.000 đ** tạm tính. Token, Supabase, Azure đều 0 đ. Vẫn trong trần. |

**Nhận xét.** Phương án A giữ đủ phạm vi và chi phí trong trần, nhưng không giữ được mốc 06/12. Nguyên nhân chính:
- #12 có kết quả đúng hạn nhưng cần 5 vòng review, trong đó có một lỗi deadlock thật phải sửa.
- AC01 của #13 phải thử lại vì lượt đầu chạy trên commit cũ và nhận mã nguồn dạng zip.

Giờ ghi nhận thấp hơn kế hoạch vì chỉ gồm giờ đã khai. Giờ review của người khác và giờ họp chưa được tính.

## QĐ-05 · Xử lý SC-04 (đợt 3)

**Chốt ngày 05/12/2026: nhóm trao quyền, N02-B chọn B. Cập nhật 08/12/2026 theo hướng dẫn của giảng viên: phiếu là mô phỏng, nhóm không chuyển thật mà ghi kế hoạch chuyển và ước lượng giờ công; giá thuê AWS lấy khoảng 20 USD/tháng.** N02-C chủ trì dự thảo, N02-E được phân công review. [Phiếu SC-04](phieu-su-co/dot3_N02_SC-04.md) · [Log sinh phiếu](log-tac-tu/phieu-dot3.md)

### Phân tích tác động có số liệu

Trong mô phỏng, giá Supabase tăng gấp đôi từ tháng 01/2027. Phép tính dưới đây dùng dự toán ngày 19/10 và tỷ giá kế hoạch 26.000 đ/USD. S4 yêu cầu tổng hóa đơn vận hành **dưới 1.000.000 đ/tháng**. [Kế hoạch dự án, mục 1.4 và S4](bao-cao/goi2-ke-hoach.md)

| Phí dự toán | Trước tăng, mỗi tháng | Nếu ở lại, mỗi tháng | Nếu ở lại, 12 tháng chịu giá mới |
|---|---:|---:|---:|
| Supabase | 650.000 đ (25 USD) | 1.300.000 đ (50 USD) | 15.600.000 đ |
| Render | 182.000 đ (7 USD) | 182.000 đ | 2.184.000 đ |
| **Tổng** | **832.000 đ** | **1.482.000 đ** | **17.784.000 đ** |

Tổng phí 1.482.000 đ/tháng cao hơn ngưỡng S4 (1.000.000 đ/tháng) đúng **482.000 đ/tháng**. Chọn kỳ 12 tháng từ tháng 01 đến hết tháng 12/2027 để đối chiếu phí vận hành của năm đầu chịu giá mới với chi phí chuyển đổi trả một lần. So với 9.984.000 đ cho 12 tháng theo giá cũ, phần tăng là 7.800.000 đ. Các số này chưa gồm tên miền, thuế, phí vượt hạn mức hoặc công vận hành. Gói thực dùng và hóa đơn còn chờ đối chiếu.

QĐ-04 đặt mục tiêu nghiệm thu ngày 06/12, trước thời điểm tăng giá trong mô phỏng. Đổi dịch vụ trước nghiệm thu sẽ buộc nhóm kiểm lại đăng nhập, quyền và các giao dịch đăng ký/đổi ca trên bản ứng viên. Từ 02/12 đến mốc 06/12 còn 4 ngày lịch. Nếu đổi nền tảng, F01 chịu tác động trực tiếp ở đăng nhập và phân quyền, còn F02–F07 cần kiểm lại khi đọc và ghi dữ liệu. Phạm vi nghiệm thu vẫn gồm 7/7 chức năng. Với B hoặc C, dự kiến chạy lại tối thiểu 101 ca gồm 93 ca backend PostgreSQL và 8 ca trình duyệt Auth/quyền. Đây là số ca lấy từ kết quả được D ghi trong [PR #68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68), PR đang mở tại `977893f` ngày 03/12. Cần đối chiếu lại khi PR được merge và kiểm trên cấu hình đích. Nhóm chưa đo thời gian gián đoạn.

### Ba phương án

| Phương án | Chi phí và đánh đổi |
|---|---|
| **A · Giữ Supabase Pro** | Dự toán 1.482.000 đ/tháng. Giữ tích hợp Auth và PostgreSQL hiện tại. Cần bên tiếp nhận xác nhận người trả và người có thẩm quyền duyệt điều chỉnh S4. |
| **B · Khảo sát chuyển sang AWS (Amazon RDS for PostgreSQL và Amazon Cognito)** | Lấy báo giá gồm cả PostgreSQL, xác thực và hosting. Tính thêm công chuyển dữ liệu, đổi tích hợp, hồi quy, diễn tập khôi phục và phí chạy song song. Giảm được phí tháng nếu báo giá đủ thấp, nhưng phải chứng minh tài khoản và quyền hoạt động sau chuyển. |
| **C · Tái thiết kế để giảm dịch vụ thuê** | Khảo sát giữ Java/PostgreSQL và tách phần xác thực khỏi gói hiện tại. Tính riêng công phát triển, bảo trì, email và sao lưu. Đề tài E3 không có người vận hành chuyên trách, nên phương án này cần đầu mối kỹ thuật nhận việc sau bàn giao. |

**Ước lượng sơ bộ để thảo luận ngày 04/12.** Các khoảng sau là giả định lập kế hoạch. N02-A cần kiểm tra phí theo tải, N02-D và N02-E cần xác nhận công trên bản ứng viên.

| Phương án | Giờ thấp / khả năng nhất / cao | Công một lần ở 150.000 đ/giờ | Giờ kỳ vọng PERT và tiền công một lần |
|---|---:|---:|---|
| B · Di chuyển DB, ánh xạ tài khoản, chỉnh cấu hình, thử và diễn tập quay lui | 8 / 12 / 28 | 1.200.000 / 1.800.000 / 4.200.000 đ | 14 giờ, tương ứng 2.100.000 đ tiền công. |
| C · Tách phần xác thực, sửa luồng đăng nhập và quyền, hồi quy và bàn giao vận hành | 16 / 32 / 64 | 2.400.000 / 4.800.000 / 9.600.000 đ | 34,67 giờ, tương ứng 5.200.000 đ tiền công trước làm tròn giờ. |

Giờ kỳ vọng PERT = (thấp + 4 × khả năng nhất + cao) / 6. Theo cửa sổ 4 ngày từ 02 đến 06/12, B cần trung bình 3,5 giờ công/ngày (7 giờ ở mức cao), C cần 8,67 giờ/ngày (16 giờ ở mức cao). Tại ngày đối chiếu 03/12, nếu bắt đầu sau cuộc họp 04/12 thì còn 2 ngày đến nghiệm thu. Khi đó B cần 7 giờ/ngày và C cần 17,33 giờ/ngày theo PERT. B có thể kịp nếu D/E xác nhận đủ công và thời gian kiểm thử. C cần nhiều người làm song song hoặc dời chuyển đổi qua mốc nghiệm thu. Nhóm chưa xác nhận năng lực khả dụng.

**Ngưỡng hòa vốn 12 tháng.** Gọi P là tổng hóa đơn dịch vụ mỗi tháng của phương án thay thế, gồm cả hosting. Với tiền công chuyển đổi kỳ vọng, trước phí di chuyển trực tiếp và công vận hành tăng thêm:

| Phương án | Tổng chi phí 12 tháng (đồng) | Điều kiện rẻ hơn A (17.784.000 đồng) |
|---|---:|---|
| B | 2.100.000 + 12 × P | P < 1.307.000 đồng/tháng |
| C | 5.200.000 + 12 × P | P < 12.584.000 / 12 đồng/tháng (tối đa 1.048.666 đồng nếu tính theo đồng nguyên) |

S4 yêu cầu **tổng hóa đơn dưới 1.000.000 đồng/tháng** cho cả hai phương án. N02-A đối chiếu báo giá theo tải dự kiến với S4 và ngưỡng hòa vốn tương ứng. Nếu có phí di chuyển một lần D hoặc công vận hành tăng thêm O đồng/tháng, giảm ngưỡng hòa vốn thêm D/12 + O. Tại thời điểm dự thảo chưa có báo giá thực; kết quả khảo sát B ở mục dưới. Bảng trên dùng 14 giờ công dự thảo; sau khi ước lượng lại 50,17 giờ (7.525.000 đ), ngưỡng hòa vốn của B còn (17.784.000 − 7.525.000) / 12 ≈ 854.917 đ/tháng.

### Kết quả khảo sát B (05/12/2026)

Giá tra từ AWS Price List API (bảng giá chính thức AWS Pricing Calculator dùng), vùng Asia Pacific (Singapore) `ap-southeast-1`, bản công bố 02/12/2026. Tính 730 giờ/tháng, tỷ giá kế hoạch 26.000 đ/USD. Đây là giá niêm yết, chưa phải hóa đơn.

| Đơn giá | Mã giá AWS | Giá |
|---|---|---:|
| RDS for PostgreSQL db.t4g.micro (2 vCPU, 1 GiB), Single-AZ | `APS1-InstanceUsage:db.t4g.micro` | 0,025 USD/giờ |
| Lưu trữ RDS gp3 | `APS1-RDS:GP3-Storage` | 0,138 USD/GB-tháng |
| Sao lưu RDS vượt phần miễn phí (bằng dung lượng lưu trữ đã cấp) | `APS1-RDS:ChargedBackupUsage` | 0,095 USD/GB-tháng |
| Lightsail Linux 2 GB, có IPv4 | Lightsail bundle | 0,01612 USD/giờ |
| Cognito Essentials, sau 10.000 người dùng hoạt động/tháng miễn phí | `APS1-CognitoEssentialsMAU` | 0,015 USD/người dùng |

Cấu hình **B1**: CSDL trên RDS (không mở công khai), backend Java chạy trên Lightsail 2 GB nối vào RDS, frontend phục vụ từ máy Lightsail, đăng nhập bằng Cognito.

| Khoản | Cách tính | USD/tháng |
|---|---|---:|
| RDS db.t4g.micro | 0,025 × 730 | 18,25 |
| Lưu trữ 20 GB gp3 | 20 × 0,138 | 2,76 |
| Sao lưu tự động ≤ 20 GB | Trong phần miễn phí | 0 |
| Backend Lightsail 2 GB | 0,01612 × 730 | 11,77 |
| Cognito ≤ 10.000 người dùng hoạt động | Miễn phí | 0 |
| **Tổng** | | **32,78 USD ≈ 852.280 đ** |

**Giá thuê AWS dùng để quyết định.** Giảng viên cho giá thuê AWS khoảng **20 USD/tháng** (520.000 đ) thay cho Supabase. Nhóm diễn giải 20 USD là phần RDS và Cognito thay Supabase; con số này khớp phần CSDL trong khảo sát (RDS 18,25 + lưu trữ 2,76 = 21,01 USD, Cognito miễn phí). Backend hiện chạy trên Azure, phí Azure trong kỳ N02-A xác nhận là 0 đ ([xác nhận của N02-A](https://github.com/uit-se358-2026-hk1/se358-N02/pull/72#issuecomment-7490652077)). Khi so sánh, nhóm giữ khoản Render Starter 7 USD (182.000 đ) của dự toán Gói 2 làm giả định chi phí chạy backend, dùng chung cho A và B. Vì vậy **27 USD ≈ 702.000 đ/tháng là tổng dự toán của B**, không phải hóa đơn thực. Cấu hình chuyển cả backend sang Lightsail (32,78 USD ở bảng trên) giữ làm phương án dự phòng.

| Đối chiếu | Ngưỡng | B (20 USD AWS + 7 USD backend giả định) | B1 đủ Lightsail (khảo sát) |
|---|---:|---|---|
| S4 | < 1.000.000 đ/tháng | Đạt: 702.000 đ; 772.200 đ nếu cộng 10% thuế | Đạt: 852.280 đ; 937.508 đ có thuế |
| Hòa vốn (công 50,17 giờ) | < 854.917 đ/tháng | Đạt, thấp hơn 152.917 đ/tháng | Sát ngưỡng, thấp hơn 2.637 đ/tháng |
| So với A (1.482.000 đ/tháng) | | Thấp hơn 780.000 đ/tháng | Thấp hơn 629.720 đ/tháng |
| 12 tháng (A: 17.784.000 đ) | | 7.525.000 + 12 × 702.000 = **15.949.000 đ**, thấp hơn A 1.835.000 đ | 17.752.360 đ, thấp hơn A 31.640 đ |

Bảng dưới là đối chiếu của riêng cấu hình khảo sát B1:

| Đối chiếu | Ngưỡng | B1 |
|---|---:|---|
| S4 | < 1.000.000 đ/tháng | Đạt: 852.280 đ chưa thuế; 937.508 đ nếu cộng 10% thuế |
| Hòa vốn B (công 50,17 giờ) | < 854.917 đ/tháng | Đạt sát ngưỡng: thấp hơn khoảng 2.637 đ/tháng (so chưa thuế) |
| A (ở lại Supabase) | 1.482.000 đ/tháng | B1 thấp hơn 629.720 đ/tháng chưa thuế |
| 12 tháng | A: 17.784.000 đ | B1: 7.525.000 + 12 × 852.280 = 17.752.360 đ, thấp hơn A 31.640 đ, chưa tính phí chạy song song |

Chưa gồm: thuế, tên miền, email gửi qua Cognito vượt hạn mức mặc định, phí truyền dữ liệu giữa vùng sẵn sàng, phí CPU vượt mức nền của db.t4g (0,075 USD/vCPU-giờ khi dùng vượt) và công vận hành. Không trừ Free Tier vì chính sách cho tài khoản mới cần kiểm lại khi mở tài khoản. Cần nhập lại cấu hình vào AWS Pricing Calculator để có liên kết ước tính đính kèm.

**Phần mã phải đổi khi chuyển** (rà trên `main`, chưa thử với Cognito thật):

| Chỗ | Phụ thuộc Supabase | Việc khi chuyển |
|---|---|---|
| `database/migrations/V3__supabase_profiles.sql` | `profiles` có khóa ngoại tới `auth.users`; trigger trên `auth.users` tạo hồ sơ và đồng bộ email | Bỏ khóa ngoại; tạo hồ sơ bằng Lambda sau xác nhận Cognito hoặc ở lần đăng nhập đầu |
| `database/migrations/V6__supabase_access.sql` | RLS và quyền cho vai trò `anon`, `authenticated`, `service_role` | Tạo vai trò tương ứng trên RDS hoặc viết lại phần cấp quyền |
| `src/be/.../security/TokenPolicy.java` | Chỉ nhận token có `role = "authenticated"` | Kiểm theo trường của Cognito (`token_use`, `client_id`); đổi issuer và JWKS |
| `src/fe/src/features/auth/supabase-auth.ts`, `composition.ts` | Đăng ký, đăng nhập, xác minh email, quên mật khẩu, callback dùng `supabase-js` | Viết lại bằng thư viện Cognito (toàn bộ F01) |
| Tài khoản đang có | Mã người dùng trùng `auth.users`; mật khẩu băm trong Supabase | Ánh xạ mã sang Cognito; người dùng đặt lại mật khẩu hoặc dùng Lambda chuyển dần khi đăng nhập |

Dữ liệu nghiệp vụ (chiến dịch, ca, đăng ký, ảnh) chuyển bằng `pg_dump` không kèm schema `auth`.

**Khởi tạo CSDL trên RDS trống (đề xuất, chưa thử).** V3 cần bảng `auth.users` và V6 cần các vai trò `anon`, `authenticated`, `service_role` mà RDS không có, nên chạy V1 → V8 nguyên văn sẽ dừng ở V3. Thứ tự đề xuất:

1. Tạo vai trò và schema `auth` tối thiểu như phần đầu `database/local/00_supabase_stub.sql` (đang dùng cho Docker cục bộ), **bỏ** phần chèn 5 mã giả lập.
2. Chạy V1 → V8 nguyên văn, ghi lại thời gian và lỗi nếu có.
3. Xuất dữ liệu ở nguồn bằng `pg_dump --data-only` (schema `public`) và danh sách `id`, `email` của `auth.users` (không lấy mật khẩu băm). Ở RDS, mở **một** kết nối khôi phục, đặt `session_replication_role = replica` **trước khi chèn `auth.users`** và giữ trong suốt lúc nạp `public`, rồi mới đặt lại `origin`. Nếu đặt sau khi chèn `auth.users`, trigger của V3 sẽ tạo hồ sơ và lần nạp `profiles` bị trùng khóa. Cách này giống `database/local/02_seed_mock_data.sql`; cần kiểm vai trò quản trị RDS được đặt tham số này trên bản thử trước.
4. Chạy V9: thêm cột `profiles.cognito_sub` (duy nhất), bỏ trigger trên `auth.users`; giữ nguyên `profiles.id` để mọi khóa ngoại (đăng ký, phân công, nhật ký) không đổi. Backend tra hồ sơ theo `cognito_sub` của token.
5. Tạo tài khoản Cognito cho từng hồ sơ, ghi `sub` vào `cognito_sub`.

Kiểm chứng từ CSDL trống đến khi nhập xong (mỗi bước ghi lệnh và kết quả):

| # | Kiểm | Đạt khi |
|---|---|---|
| K1 | Dựng schema | Bước 1–2 và V9 chạy không lỗi trên RDS trống; số bảng, trigger, ràng buộc khớp `schema.sql` |
| K2 | Dữ liệu | Số dòng từng bảng `public` khớp Supabase; số hồ sơ bằng số `auth.users` nguồn; kiểm lại toàn bộ khóa ngoại sau khi bật trigger, không có dòng mồ côi |
| K3 | Tài khoản | Mọi hồ sơ ACTIVE có `cognito_sub`; `role`, `status` và `coordinator_assignments` khớp nguồn |
| K4 | Quyền | Đăng nhập Cognito được ở 3 vai trò (TNV, ĐPV, ĐPV chính); ĐPV chưa phân công nhận 403; khách không đọc được chiến dịch nháp |

Việc 3 trong bảng ước lượng dưới đây giữ 5,50 giờ: bỏ phần đổi mã ở các bảng tham chiếu nhưng thêm thứ tự nạp ở chế độ replica và kiểm K2–K3 (đánh giá của tác tử, N02-B duyệt).

**Ước lượng lại công chuyển đổi (05/12/2026).** Ước lượng do tác tử lập từ việc đọc mã (lớp đăng nhập FE 22 tệp, khoảng 2.960 dòng, gọi Supabase qua `supabase-auth.ts` 302 dòng sau hợp đồng `contracts.ts`; V3 36 dòng, V6 29 dòng); N02-C tính lại PERT và xác nhận 50,17 giờ khi review PR #78.

| # | Việc | Thấp | Khả năng nhất | Cao | PERT |
|---|---|---:|---:|---:|---:|
| 1 | Dựng RDS, Lightsail, kết nối mạng, Cognito (user pool, app client, email), IAM | 3 | 5 | 10 | 5,50 |
| 2 | Migration V9 bỏ phụ thuộc `auth.users` và vai trò Supabase; sửa `schema.sql`, script đồng bộ, schema giả lập trong test | 2 | 4 | 8 | 4,33 |
| 3 | Chuyển dữ liệu sang RDS theo bước 1–3 ở mục khởi tạo; tạo tài khoản Cognito và ghi `sub` vào `profiles.cognito_sub` (giữ nguyên `profiles.id`, không đổi bảng tham chiếu); kiểm K2–K3 | 3 | 5 | 10 | 5,50 |
| 4 | BE: `TokenPolicy`, issuer/JWKS, tạo hồ sơ ở lần đăng nhập đầu; sửa test token | 2 | 4 | 8 | 4,33 |
| 5 | FE: lớp đăng nhập Cognito thay `supabase-auth.ts` (đăng ký, xác minh, đăng nhập, quên/đặt lại mật khẩu, callback) kèm test | 6 | 10 | 18 | 10,67 |
| 6 | Triển khai BE lên Lightsail, FE tĩnh, CORS, HTTPS | 2 | 4 | 8 | 4,33 |
| 7 | Hồi quy tối thiểu 101 ca, kiểm tay F01, đo lại AC02 | 4 | 6 | 12 | 6,67 |
| 8 | Diễn tập sao lưu, khôi phục, quay lui trên cấu hình mới | 1 | 2 | 4 | 2,17 |
| 9 | README, `.env.example`, `DATABASE.md`, hồ sơ bàn giao, cẩm nang | 2 | 3 | 6 | 3,33 |
| 10 | Review và sửa theo review | 2 | 3 | 6 | 3,33 |
| | **Tổng** | **27** | **46** | **90** | **≈ 50,17** |

Tiền công kỳ vọng 50,17 × 150.000 ≈ 7.525.000 đ, thay cho 14 giờ (2.100.000 đ) của dự thảo. Với giá thuê AWS theo giảng viên, tổng 12 tháng của B = 7.525.000 + 12 × 702.000 = 15.949.000 đ, thấp hơn A 1.835.000 đ; ở mức cao 90 giờ (13.500.000 đ) B cao hơn A 4.140.000 đ trong năm đầu. Ước lượng giữ việc 6 (triển khai backend) dù backend không phải dời nơi chạy, nên số giờ nghiêng về phía dư. Tổng 12 tháng của B1 = 7.525.000 + 12 × 852.280 = 17.752.360 đ, gần bằng A (17.784.000 đ): năm đầu chỉ thấp hơn 31.640 đ, chưa tính phí chạy song song Supabase và B1 trong tháng 12/2026; ở mức cao 90 giờ (13.500.000 đ) B1 cao hơn A trong năm đầu. B1 tiết kiệm rõ từ năm thứ hai, khoảng 629.720 đ/tháng chưa thuế.

### Phương án chọn và người quyết

- Người quyết: N02-B. Nhóm đã họp và trao quyền cho N02-B chọn phương án; N02-B chọn B sau khảo sát giá ngày 05/12/2026.
- Ngày ghi nhận quyết định: 05/12/2026; cập nhật 08/12/2026 theo hướng dẫn của giảng viên. Ngày họp: 05/12/2026; dự họp: đủ 5 thành viên (N02-A, N02-B, N02-C, N02-D, N02-E).

Chọn **B: chuyển CSDL và đăng nhập sang AWS (Amazon RDS for PostgreSQL, Amazon Cognito), giá thuê khoảng 20 USD/tháng; backend giữ nơi chạy hiện có.** Trong môn học nhóm **không chuyển thật**: bản nghiệm thu và bàn giao vẫn chạy trên Supabase. Nhóm lập kế hoạch chuyển trong mô phỏng từ **14/12 đến 31/12/2026**, trước khi giá tăng ngày 01/01/2027, kèm ước lượng 50,17 giờ công ở mục trên.

Lý do:

- Với kết nối Azure–RDS qua IPv4 công khai, B tốn 796.900 đ/tháng: đạt S4 và thấp hơn ngưỡng hòa vốn 854.917 đ/tháng. Năm đầu B tốn 17.087.800 đ, thấp hơn A 696.200 đ; từ năm thứ hai thấp hơn A 1.482.000 − 796.900 = 685.100 đ/tháng. Mức 1.835.000 đ năm đầu và 780.000 đ/tháng là kịch bản trước phí IPv4 (B = 702.000 đ/tháng). A vượt S4 482.000 đ/tháng. Các số đều trước thuế.
- AWS thay được toàn bộ phần Supabase đang dùng (PostgreSQL và xác thực) bằng dịch vụ quản lý, giữ PostgreSQL nên dữ liệu và phần lớn SQL dùng lại được.
- So với C: công dự thảo của C (34,67 giờ) thấp hơn B (50,17 giờ), nhưng con số của C chưa được ước lượng lại theo mã và chưa có báo giá. C phải tự vận hành xác thực, email và sao lưu, cần đầu mối kỹ thuật sau bàn giao, trong khi đề tài E3 không có người vận hành chuyên trách.

### Kế hoạch chuyển đổi (mô phỏng 14–31/12/2026)

Người phụ trách dưới đây là đề xuất theo vai trò Gói 5, N02-B chốt khi thực hiện. Số giờ lấy từ bảng ước lượng ở mục trên.

| Giai đoạn | Thời gian | Việc (số trong bảng ước lượng) | Phụ trách đề xuất | Giờ PERT | Xong khi |
|---|---|---|---|---:|---|
| 1. Chuẩn bị | 14–16/12 | Dựng RDS, Cognito, IAM (1); migration V9 (2); BE nhận token Cognito (4) | N02-A (1), N02-D (2), N02-B (4) | 14,17 | V9 chạy được trên RDS trống; test token đạt |
| 2. Đăng nhập FE | 16–20/12 | Lớp đăng nhập Cognito thay `supabase-auth.ts` (5) | N02-B, N02-D | 10,67 | Đăng ký, xác minh, đăng nhập, đặt lại mật khẩu chạy trên Cognito thử |
| 3. Diễn tập | 20–23/12 | Chuyển dữ liệu từ bản sao (3); backend Azure trỏ RDS (6); hồi quy (7); diễn tập sao lưu, khôi phục, quay lui (8) | N02-A (3, 8), N02-B (6), N02-D (7) | 18,67 | K1–K4 đạt; tiêu chí kết nối Azure–RDS đạt; hồi quy F01–F07 đạt; quay lui đạt |
| 4. Tài liệu, review | 21–24/12 | README, `.env.example`, hồ sơ bàn giao, cẩm nang (9); review (10) | N02-E (9), N02-C (10) | 6,67 | Review duyệt |
| 5. Cửa sổ chuyển | 26/12 | Khóa ghi, bản sao cuối, dựng lại RDS, K1–K4 chỉ đọc, mở ghi | N02-B quyết, N02-A thực hiện | trong (3), (8) | Người dùng ở B, số dòng khớp mốc khóa |
| 6. Theo dõi, tắt nguồn | 27–31/12 | Theo dõi lỗi; Supabase chỉ đọc; tắt Supabase Pro | N02-A | — | Tắt trước 01/01/2027 |
| | | | | **50,17** | |

**Kết nối backend Azure – RDS (giả định của kế hoạch).**

- Đường kết nối: RDS bật truy cập công khai, security group chỉ mở cổng 5432 cho các địa chỉ IP đi ra của backend Azure. Kết nối bắt buộc SSL (`rds.force_ssl = 1`, JDBC `sslmode=verify-full` với chứng chỉ gốc của RDS). Backend dùng tài khoản CSDL riêng, không dùng tài khoản quản trị. Mật khẩu CSDL lưu trong cấu hình bí mật của Azure, không ghi vào kho mã.
- Chi phí liên quan: địa chỉ IPv4 công khai của RDS 0,005 USD/giờ × 730 giờ = **3,65 USD ≈ 94.900 đ/tháng** (AWS Price List, AmazonVPC vùng ap-southeast-1, bản công bố 04/12/2026). Dữ liệu từ RDS ra Internet giá 0,12 USD/GB sau hạn mức miễn phí chung của AWS (AWSDataTransfer, bản 19/11/2026); với lưu lượng dự kiến nhỏ, nhóm giả định nằm trong hạn mức nên tính 0 đ. Phí dữ liệu phía Azure giả định 0 đ, chưa đối chiếu bảng giá Azure.
- Ảnh hưởng tới số liệu: cộng IPv4, B lên 30,65 USD ≈ 796.900 đ/tháng (876.590 đ có 10% thuế), vẫn đạt S4 và thấp hơn ngưỡng hòa vốn 854.917 đ là 58.017 đ/tháng. Tổng 12 tháng 7.525.000 + 12 × 796.900 = 17.087.800 đ, thấp hơn A 696.200 đ; ở mức 90 giờ cao hơn A 5.278.800 đ. Các số 702.000 đ và 15.949.000 đ ở trên là mức chưa gồm phí kết nối này.
- Tiêu chí API phải đạt từ backend Azure (trong bước diễn tập): `GET /api/v1/public/campaigns` trả 200 với dữ liệu khớp bản sao; đăng nhập Cognito rồi gọi được API cần quyền (ví dụ danh sách chiến dịch điều phối) và bị từ chối khi không có token; một thao tác ghi (đăng ký ca) lưu đúng trên RDS; hồi quy F01–F07 đạt khi backend Azure trỏ RDS; kết nối không SSL bị từ chối; ghi lại độ trễ trung bình của 20 lần gọi `GET /api/v1/public/campaigns` để so với khi dùng Supabase.

Điều kiện từng bước của cửa sổ chuyển (đã review ở PR #78, cập nhật theo phương án B):

1. **Điều kiện chuyển người dùng sang B.** N02-B quyết định tiếp tục hay quay lui. Chỉ quay lui khi B chưa nhận ghi, nên không có giao dịch nào phải đồng bộ ngược:
   - **Diễn tập.** Dựng RDS và Cognito từ bản sao dữ liệu theo bước 1–5, trỏ backend Azure sang RDS, đạt K1–K4, tiêu chí kết nối Azure–RDS và hồi quy F01–F07. Trên project Supabase thử, xác nhận quyền cài và gỡ trigger chặn ghi. Mở tab đăng ký và tạo một phiên đăng nhập thử trước khi bật bảo trì. Sau khi khóa, thử đăng ký từ tab cũ bằng email giả lập mới và dùng phiên đăng nhập thử gọi `auth.updateUser()` để đổi mật khẩu. Cả hai yêu cầu phải bị từ chối. Email thử phải vắng mặt ở cả `auth.users` và `public.profiles`, số dòng hai bảng phải giữ nguyên. Diễn tập quay lui và kiểm tra truy cập sau khi gỡ chặn.
   - **Khóa ghi tại nguồn.** Bật trang bảo trì, dừng tiếp nhận yêu cầu ghi từ backend Java và tác vụ nền, chờ yêu cầu đang xử lý hoàn tất. Lưu cấu hình Auth hiện tại rồi tắt **Allow new users to sign up** tại Supabase vì tab đã mở vẫn gọi `auth.signUp()` trực tiếp. Trong một giao dịch, cài trigger tạm `BEFORE INSERT OR UPDATE OR DELETE` trên `auth.users` và `public.profiles` để từ chối thay đổi tài khoản và hồ sơ. Khóa khi cài trigger chờ giao dịch ghi đang giữ khóa trên từng bảng kết thúc. Đặt `lock_timeout`. Nếu hết thời gian chờ hoặc cài thất bại, hủy giao dịch và báo N02-B để dời chuyển đổi, khôi phục cấu hình đăng ký và mở lại dịch vụ cũ. [Cấu hình Supabase Auth](https://supabase.com/docs/guides/auth/general-configuration) · [Khóa khi tạo trigger](https://www.postgresql.org/docs/18/explicit-locking.html)
   - **Lấy bản sao cuối và chuyển.** Sau khi xác nhận chặn ghi có hiệu lực, ghi số dòng `auth.users` và từng bảng `public`. Xuất danh sách `id`, `email` và dữ liệu `public` từ cùng một snapshot PostgreSQL. Nếu dùng hai kết nối, giữ giao dịch gọi `pg_export_snapshot()` mở ít nhất đến khi `pg_dump --snapshot` đã nhận snapshot đó. Dựng lại RDS từ trống theo bước 1–5, kiểm K1–K4 chỉ bằng thao tác đọc. Đạt thì trỏ backend Azure sang RDS và FE sang Cognito rồi mới mở ghi. [Chia sẻ snapshot PostgreSQL](https://www.postgresql.org/docs/18/functions-admin.html#FUNCTIONS-SNAPSHOT-SYNCHRONIZATION) · [Tùy chọn snapshot của pg_dump](https://www.postgresql.org/docs/18/app-pgdump.html)
   - **Quay lui trong cửa sổ.** Đối chiếu số dòng `auth.users` và từng bảng `public` với mốc khóa. Gỡ hai trigger tạm, khôi phục cấu hình đăng ký ban đầu, trỏ FE về Supabase, trỏ backend Azure về Supabase rồi mở lại. Xác nhận đăng nhập và đọc dữ liệu được.
   - **Sau khi mở ghi trên B:** không quay lui về Supabase; lỗi được sửa tiến trên B. Supabase giữ ở trạng thái chỉ đọc làm bản dự phòng đến 01/01/2027.
   - Nếu đến 30/12 chưa đạt đủ, giữ người dùng trên Supabase và ghi lý do vào QĐ-05. Nhóm **chưa chấp nhận vượt S4**: hiện chưa có người thanh toán và người duyệt phần vượt. Trước 01/01/2027, N02-B trình nhóm và bên tài trợ quyết định giữa tiếp tục Supabase Pro (vượt S4 482.000 đ/tháng) và hạ Supabase về gói Free tạm thời; chưa có quyết định thì không phát sinh phí vượt trần.

| Việc | Người phụ trách | Mốc | Tình trạng |
|---|---|---|---|
| Nghiệm thu bản ứng viên trên Supabase (A) | N02-B | 06/12/2026 | Theo QĐ-04 |
| Khảo sát giá B từ AWS Price List | N02-B | 05/12/2026 | Xong (mục trên) |
| Xác nhận ước lượng 50,17 giờ công chuyển đổi | N02-C | 05/12/2026 | Xong (review PR #78) |
| Kế hoạch chuyển đổi (mục trên) | N02-B | 08/12/2026 | Xong, nộp cùng Gói 5 |
| Thực hiện kế hoạch | Theo bảng kế hoạch | 14–31/12/2026 trong mô phỏng | Không làm thật trong môn học |

### Cái phải đánh đổi

- **Công chuyển đổi lớn.** Khoảng 50,17 giờ PERT (27–90 giờ), khoảng 7.525.000 đ. Ở mức cao 90 giờ, năm đầu B cao hơn A; lợi ích về tiền chắc chắn từ năm thứ hai.
- **Có thời gian ngừng ghi và không quay lui sau khi mở ghi.** Trong cửa sổ chuyển, người dùng không đăng ký hay sửa được (thời gian thực tế đo ở bản diễn tập). Sau khi mở ghi trên B, lỗi phát sinh phải sửa tiến; đổi lại không cần đồng bộ ngược.
- **Người dùng phải đặt lại mật khẩu** nếu không làm Lambda chuyển dần, vì mật khẩu băm trong Supabase không chuyển sang Cognito được.
- **Giá thuê là ước tính.** 20 USD/tháng theo giảng viên khớp phần CSDL trong khảo sát (21,01 USD), chưa gồm thuế, tên miền, email vượt hạn mức, phí CPU vượt mức nền và IPv4 công khai cho kết nối từ Azure (3,65 USD/tháng, xem mục kết nối). Nếu chuyển cả backend sang Lightsail, tổng lên 852.280 đ/tháng và chỉ sát ngưỡng hòa vốn.
- **Vượt S4 nếu chuyển không kịp.** Nếu chưa xong trước 01/01/2027, hóa đơn theo dự toán là 1.482.000 đ/tháng, vượt S4 482.000 đ/tháng. Chưa có người thanh toán và người duyệt phần vượt; phải xin quyết định trước 01/01/2027 theo bước cuối của mục điều kiện chuyển.
- **Bàn giao 20/12 vẫn trên Supabase.** Bên tiếp nhận nhận cả kế hoạch chuyển; README, hồ sơ bàn giao và các bài kiểm AC01, AC02, AC04 phải làm lại sau khi chuyển.
- **Đường cơ sở:** kế hoạch chuyển không thêm giờ công vào Sprint 3 vì không làm thật; nếu thực hiện, thêm khoảng 50,17 giờ ngoài đường cơ sở hiện tại. Phạm vi 7/7 chức năng F01–F07 và trần ngân sách 110 triệu đồng giữ nguyên.
- **Dữ liệu ảnh làm việc chuyển nặng hơn.** Ảnh chiến dịch lưu trong CSDL (bảng `campaign_images`, tối đa 1 MB mỗi chiến dịch).

### Kết quả thực tế

Ngày 05/12, N02-B hoàn tất khảo sát giá và chọn phương án B. N02-C xác nhận ước lượng PERT 50,17 giờ tại [#78](https://github.com/uit-se358-2026-hk1/se358-N02/pull/78). Theo hướng dẫn cập nhật ngày 08/12, nhóm hoàn tất [kế hoạch mô phỏng sáu giai đoạn](https://github.com/uit-se358-2026-hk1/se358-N02/pull/79) và giữ Supabase cho bản bàn giao 20/12.

[N02-B xác nhận tại #89](https://github.com/uit-se358-2026-hk1/se358-N02/issues/89#issuecomment-7781415336) nhóm chỉ lập kế hoạch. Chưa có chuyển dữ liệu sang RDS, đổi đăng nhập sang Cognito hay tắt Supabase Pro. Các bước K1–K4 chưa có kết quả vận hành. Nhóm không cộng 50,17 giờ dự kiến vào công thực tế Sprint 3.

## QĐ-06 · Đối chiếu giờ công bàn giao

- Ngày chốt số liệu: 18/12/2026. N02-C bổ sung vào sổ ngày 20/12/2026 từ [trao đổi tại #88](https://github.com/uit-se358-2026-hk1/se358-N02/issues/88).
- Người chốt số liệu: N02-A, sau khi N02-C và N02-E xác nhận phạm vi công việc.

### Bối cảnh

[Báo cáo Sprint 3](bao-cao/goi5-sprint3.md) tạm tính 6,70 giờ cho #12 và #13. Nhóm cần xác định phần AC04 của A có nằm trong 2 giờ của E ở #74 hay không và bổ sung công AC03 của C ở #73.

### Phương án đã cân nhắc

Tại [#88](https://github.com/uit-se358-2026-hk1/se358-N02/issues/88), nhóm kiểm tra hai khả năng. Nếu E đã tính một phần diễn tập AC04 trong #74, phải trừ đúng số giờ trùng. Nếu E chỉ ghép tài liệu, phải giữ đủ 1 giờ của A. Tiêu chí là người thực hiện và nội dung công việc, vì hai người có thể cùng đóng góp cho một hồ sơ.

**Đối chiếu hồi cứu ngày 20/12.** Bảng dưới giải thích tác động của cách báo cáo sau khi có xác nhận, không phải biên bản biểu quyết.

| Cách báo cáo | Hệ quả với #12 và #13 |
|---|---|
| Giữ mốc tạm tính 10/12 làm kết quả cuối | Truy được về Gói 5 nhưng bỏ sót 1,50 giờ AC03, khiến AC thấp hơn 225.000 đ và CPI cao hơn thực tế. |
| Giữ mốc gốc và công bố thêm số đã đối chiếu | Phản ánh đủ công bàn giao và truy được phần tăng. Cần giải thích vì sao 8,20 giờ khác 5,80 giờ trong bảng sprint. |

Bảng sprint tính 5,70 giờ của #12, #13 và 0,10 giờ phát sinh của #75. EVM chỉ tính hai hạng mục cam kết, loại 0,10 giờ rồi cộng 1,00 giờ AC04 và 1,50 giờ AC03.

### Quyết định

[N02-E xác nhận](https://github.com/uit-se358-2026-hk1/se358-N02/issues/88#issuecomment-7834592260) phần ghép tài liệu ở #74 không bao gồm diễn tập AC04. [N02-C xác nhận](https://github.com/uit-se358-2026-hk1/se358-N02/issues/88#issuecomment-7834488072) 1,50 giờ ở #73 không bao gồm công ghép của E. Nhóm không trừ giờ trùng và chỉ điều chỉnh EVM của #12, #13. Bảng sáu chỉ số Sprint 3 giữ nguyên phạm vi tại ngày chốt.

### Kết quả thực tế

[N02-A tổng hợp](https://github.com/uit-se358-2026-hk1/se358-N02/issues/88#issuecomment-7835579480) 8,20 giờ × 150.000 đồng/giờ = 1.230.000 đồng, tăng 225.000 đồng. EV giữ nguyên 1.800.000 đồng nên CPI từ 1,79 xuống 1,46. [PR #91](https://github.com/uit-se358-2026-hk1/se358-N02/pull/91) đã cập nhật báo cáo tổng kết.
