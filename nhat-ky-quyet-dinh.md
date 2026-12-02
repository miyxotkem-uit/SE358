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

## QĐ-04 · Xử lý SC-05 (đợt 2)

- Người chuẩn bị: N02-A. Người quyết: N02-B. Cả nhóm N02-A–E duyệt phương án A (N02-B xác nhận trong review PR #64).
- Ngày ghi nhận quyết định: 25/11/2026. Ngày họp thực tế chờ đối chiếu biên bản nhóm.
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

Chờ kết quả hồi quy, chạy thử và nghiệm thu để đối chiếu ngày bàn giao, phạm vi, giờ công và chi phí với kế hoạch đã duyệt.

## QĐ-05 · Xử lý SC-04 (đợt 3)

**Dự thảo cho cuộc họp trước hạn 04/12/2026.** N02-C chủ trì, N02-E được phân công review. [Phiếu SC-04](phieu-su-co/dot3_N02_SC-04.md) · [Log sinh phiếu](log-tac-tu/phieu-dot3.md)

### Phân tích tác động có số liệu

Trong mô phỏng, giá Supabase tăng gấp đôi từ tháng 01/2027. Phép tính dưới đây dùng dự toán ngày 19/10 và tỷ giá kế hoạch 26.000 đ/USD. S4 yêu cầu tổng hóa đơn vận hành **dưới 1.000.000 đ/tháng**. [Kế hoạch dự án, mục 1.4 và S4](bao-cao/goi2-ke-hoach.md)

| Phí dự toán | Trước tăng, mỗi tháng | Nếu ở lại, mỗi tháng | Nếu ở lại, 12 tháng chịu giá mới |
|---|---:|---:|---:|
| Supabase | 650.000 đ (25 USD) | 1.300.000 đ (50 USD) | 15.600.000 đ |
| Render | 182.000 đ (7 USD) | 182.000 đ | 2.184.000 đ |
| **Tổng** | **832.000 đ** | **1.482.000 đ** | **17.784.000 đ** |

Tổng phí 1.482.000 đ/tháng cao hơn ngưỡng S4 (1.000.000 đ/tháng) đúng **482.000 đ/tháng**. Chọn kỳ 12 tháng từ tháng 01 đến hết tháng 12/2027 để đối chiếu phí vận hành của năm đầu chịu giá mới với chi phí chuyển đổi trả một lần. So với 9.984.000 đ cho 12 tháng theo giá cũ, phần tăng là 7.800.000 đ. Các số này chưa gồm tên miền, thuế, phí vượt hạn mức hoặc công vận hành. Gói thực dùng và hóa đơn còn chờ đối chiếu.

QĐ-04 đặt mục tiêu nghiệm thu ngày 06/12, trước thời điểm tăng giá trong mô phỏng. Đổi dịch vụ trước nghiệm thu sẽ buộc nhóm kiểm lại đăng nhập, quyền và các giao dịch đăng ký/đổi ca trên bản ứng viên. Từ 02/12 đến mốc 06/12 còn 4 ngày lịch. Nếu đổi nền tảng, F01 chịu tác động trực tiếp ở đăng nhập và phân quyền, còn F02–F07 cần kiểm lại khi đọc và ghi dữ liệu. Phạm vi nghiệm thu vẫn gồm 7/7 chức năng. Với B hoặc C, dự kiến chạy lại tối thiểu 100 ca gồm 92 ca backend PostgreSQL và 8 ca trình duyệt Auth/quyền. Đây là số ca lấy từ kết quả được D ghi trong [PR #68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68), PR đang mở tại `382ba7b` ngày 02/12. Cần đối chiếu lại khi PR được merge và kiểm trên cấu hình đích. Nhóm chưa đo thời gian gián đoạn.

### Ba phương án

| Phương án | Chi phí và đánh đổi |
|---|---|
| **A · Giữ Supabase Pro** | Dự toán 1.482.000 đ/tháng. Giữ tích hợp Auth và PostgreSQL hiện tại. Cần bên tiếp nhận xác nhận người trả và người có thẩm quyền duyệt điều chỉnh S4. |
| **B · Khảo sát chuyển sang AWS (Amazon RDS for PostgreSQL và Amazon Cognito)** | Lấy báo giá gồm cả PostgreSQL, xác thực và hosting. Tính thêm công chuyển dữ liệu, đổi tích hợp, hồi quy, diễn tập khôi phục và phí chạy song song. Giảm được phí tháng nếu báo giá đủ thấp, nhưng phải chứng minh tài khoản và quyền hoạt động sau chuyển. |
| **C · Tái thiết kế để giảm dịch vụ thuê** | Khảo sát giữ Java/PostgreSQL và tách phần xác thực khỏi gói hiện tại. Tính riêng công phát triển, bảo trì, email và sao lưu. Đề tài E3 không có người vận hành chuyên trách, nên phương án này cần đầu mối kỹ thuật nhận việc sau bàn giao. |

**Ước lượng sơ bộ để thảo luận ngày 04/12.** Các khoảng sau là giả định lập kế hoạch. N02-A cần kiểm tra phí theo tải, N02-D và N02-E cần xác nhận công trên bản ứng viên. Để so sánh cùng mặt bằng, thử cùng giả định tổng phí thuê 832.000 đ/tháng cho B và C (gồm hosting). Mức này lấy từ dự toán cũ để kiểm ngưỡng, chưa có báo giá cho cấu hình thay thế.

| Phương án | Giờ thấp / khả năng nhất / cao | Công một lần ở 150.000 đ/giờ | Giờ kỳ vọng PERT và chi phí tháng chuyển |
|---|---:|---:|---|
| B · Di chuyển DB, ánh xạ tài khoản, chỉnh cấu hình, thử và diễn tập quay lui | 8 / 12 / 28 | 1.200.000 / 1.800.000 / 4.200.000 đ | 14 giờ, tương ứng 2.100.000 đ tiền công. Cộng phí thuê giả định thành 2.932.000 đ. |
| C · Tách phần xác thực, sửa luồng đăng nhập và quyền, hồi quy và bàn giao vận hành | 16 / 32 / 64 | 2.400.000 / 4.800.000 / 9.600.000 đ | 34,67 giờ, tương ứng 5.200.000 đ tiền công trước làm tròn giờ. Cộng phí thuê giả định thành 6.032.000 đ. |

Giờ kỳ vọng = (thấp + 4 × khả năng nhất + cao) / 6. Nếu giữ mức thuê giả định trong 12 tháng, B tốn 12.084.000 đ và C tốn 15.184.000 đ theo công kỳ vọng, trước phí trực tiếp và công vận hành tăng thêm. Khoảng cao của B dành cho trường hợp khó chuyển tài khoản; C còn phải xử lý tương thích xác thực và diễn tập phục hồi. Khi có báo giá và số giờ khảo sát, thay các giả định theo từng phương án.

Để so tổng chi phí sở hữu, đặt **M** là chi phí chuyển một lần (giờ chuyển × 150.000 đ + phí trực tiếp), **P** là tổng phí dịch vụ mỗi tháng của phương án mới và **O** là công vận hành tăng thêm mỗi tháng quy ra đồng. Với các khoản chung bằng nhau, chuyển rẻ hơn ở lại sau 12 tháng khi **M + 12 × (P + O) < 17.784.000 đ**. S4 được kiểm riêng trên tổng hóa đơn tháng.

*Ví dụ để nhóm kiểm ngưỡng.* Nếu P = 832.000 đ/tháng, cần 12 giờ chuyển và không có phí trực tiếp hay công vận hành tăng thêm, tháng chuyển tốn 2.632.000 đ. Tổng 12 tháng là 11.784.000 đ, thấp hơn ở lại 6.000.000 đ và hoàn vốn trong tháng thứ ba. Đây là giả định để so sánh. N02-A cần thay bằng báo giá và ước lượng có căn cứ trước khi nhóm duyệt.

### Phương án chọn và người quyết

Đến 02/12/2026, nhóm xác nhận chưa họp. Chưa có phương án được chọn hoặc người quyết được ghi nhận. Khi họp, nhóm ghi phương án được duyệt, mã người quyết, ngày quyết và lý do.

### Cái phải đánh đổi

Với A, ghi mức chi và thay đổi S4 được duyệt. Với B hoặc C, ghi công và lịch chuyển, kết quả kiểm Auth/DB và người nhận vận hành. Đối chiếu mốc 06/12 và F01–F07 khi ghi thay đổi đường cơ sở. Kết quả thực tế sẽ cập nhật sau quyết định.
