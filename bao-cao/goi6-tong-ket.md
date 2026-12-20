# Báo cáo tổng kết

**N02 · ĐT-E3 · Cổng thông tin cho chiến dịch tình nguyện mùa hè**

Thành viên: N02-A, N02-B, N02-C, N02-D, N02-E.

## 1. Kết quả và bài học

N02 bàn giao cổng thông tin chiến dịch tình nguyện với [**7/7 chức năng F01–F07**](../docs/ban-giao/ho-so-ban-giao.md#8-đối-chiếu-mức-tối-thiểu-môn-học-và-mvp-7-tính-năng). Ngày 10/12, N02-B kết luận [#12 đạt AC01–AC06](https://github.com/uit-se358-2026-hk1/se358-N02/issues/12#issuecomment-7573629885) và [#13 đạt AC01–AC05 trong Gói 5](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13#issuecomment-7573630481). Theo [QĐ-05](../nhat-ky-quyet-dinh.md#qđ-05--xử-lý-sc-04-đợt-3), bản bàn giao chạy trên Supabase. Nhóm chỉ mô phỏng việc chuyển CSDL và đăng nhập sang AWS.

**[Định nghĩa Hoàn thành](goi2-ke-hoach.md#4-định-nghĩa-hoàn-thành) · Đối chiếu #12 và #13**

| Điều kiện | Kết quả | Bằng chứng |
|---|---|---|
| D1 · Đủ AC | Chưa đạt | [AC06 của #13](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13#issuecomment-7573630481) chưa đến hạn (thuộc Gói 6), chờ N02-C gắn thẻ `goi-6` vào commit đã kiểm. |
| D2 · Giao diện, API Java và PostgreSQL | Đạt | [8/8 ca trình duyệt](../docs/kiem-thu-hoi-quy-hm11.md) đạt. [TN-01](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13#issuecomment-7539511805) sửa nội dung, thay ảnh và xuất danh sách trong khoảng 38 giây. |
| D3 · Đầu vào, quyền, trạng thái | Đạt | [Các ca điểm danh](../src/be/src/test/java/vn/edu/uit/se358/summercampaign/Hm9AttendanceIntegrationTest.java) kiểm mã 400, 403 và chặn sửa ca đã chốt. |
| D4 · Migration và ràng buộc | Chưa có bằng chứng | [Backend mặc định tắt Flyway](../database/DATABASE.md#migration-và-vận-hành). [Bộ thử](../src/be/src/test/java/vn/edu/uit/se358/summercampaign/Hm1IntegrationTest.java) nạp `schema.sql`, chưa chứng minh Flyway chạy đủ V1–V8 trên CSDL rỗng. Biên bản [HM11](../docs/kiem-thu-hoi-quy-hm11.md) và [README](../README.md#kiểm-thử) ghi sai Flyway `V1–V10` vì `database/migrations/` và `src/be/src/main/resources/db/migration/` chỉ có V1–V8. |
| D5 · Gửi lặp và tranh chỗ | Đạt | [T01–T03](../docs/kiem-thu-hoi-quy-hm11.md) chạy đồng thời trên PostgreSQL. Gửi lặp cùng `Idempotency-Key` chỉ tạo một đăng ký. Trong `Hm8ParticipationTest`, hủy lặp cùng khóa chỉ trả một chỗ ([T07](../docs/kiem-thu-hoi-quy-hm11.md)). Sau đổi ca (`TRANSFERRED`) hoặc hủy (`CANCELLED`), gửi lại cùng khóa nhận được biên lai cũ ([T15](../docs/kiem-thu-hoi-quy-hm11.md)). Khi [điểm danh](../src/be/src/test/java/vn/edu/uit/se358/summercampaign/Hm9AttendanceIntegrationTest.java), gửi lại cùng khóa và nội dung nhận được phản hồi cũ, không thêm bản ghi `audit_logs`. |
| D6 · Không còn lỗi nghiêm trọng | Đạt | [#12, AC06](https://github.com/uit-se358-2026-hk1/se358-N02/issues/12#issuecomment-7573629885) xác nhận trong phạm vi F01–F07. 66 ca E2E mock cũ vẫn hỏng. |
| D7 · Nhánh riêng và hồ sơ PR | Đạt | `kiem-pr` đạt trên [#68](https://github.com/uit-se358-2026-hk1/se358-N02/actions/runs/47708736577) và [#74](https://github.com/uit-se358-2026-hk1/se358-N02/actions/runs/48298999498). [#68 có log tác tử](../log-tac-tu/PR-68.md), #74 làm tay. |
| D8 · Review độc lập và merge | Đạt | N02-E duyệt [#68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68), chỉ chạy được phần FE. N02-D tổ chức thử máy sạch và duyệt [#74](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74#pullrequestreview-6260692898). Con người merge cả hai PR. |
| D9 · [README](../README.md#kiểm-thử) và lệnh kiểm thử | Đạt | [N02-E và N02-D](../docs/ban-giao/ho-so-ban-giao.md#92-xác-minh-lệnh-kiểm-thử-một-bước-npm-test) cùng ghi nhận 240 ca đạt, 0 hỏng, 0 bỏ qua. [#77](https://github.com/uit-se358-2026-hk1/se358-N02/pull/77) bổ sung 16 ca so với 224 ca của #68. |

- [#12 và #13](goi5-sprint3.md#4-retro-ba-dòng) đều đóng trước kết luận nghiệm thu toàn hạng mục. Lần sau, N02-B ghi kết luận từng AC rồi mới đóng issue.
- Nghiệm thu trễ 4 ngày so với [mốc 06/12 của QĐ-04](../nhat-ky-quyet-dinh.md#qđ-04--xử-lý-sc-05-đợt-2). Cần dự phòng thời gian review (#12 qua 5 vòng) và thử lại trên máy sạch (#13).

### Sáu chỉ số tại thời điểm chốt từng sprint

| Chỉ số | [Sprint 1](goi3-sprint1.md) | [Sprint 2](goi4-sprint2.md) | [Sprint 3](goi5-sprint3.md) |
|---|---:|---:|---:|
| Hạng mục đóng (giờ ước lượng khả năng nhất) | 15 (76 giờ) | 8 (32,5 giờ) | 3 (13 giờ) |
| Thời gian trung bình từ mở đến đóng | 7,5 ngày | 23 ngày | 39 ngày |
| Sai số (giờ ghi nhận / giờ ước lượng) | −38% (43,5/70) | −65% (11,23/32,5) | −55% (5,8/13) |
| PR tác tử đạt lần đầu | 5/16 (31%) | 9/12 (75%) | 1/3 (33%) |
| Tỷ trọng thẩm định | 16,3/43,5 giờ (37%) | 6,7/11,23 giờ (60%) | 2/5,8 giờ (34%) |
| Chi phí token ghi nhận | 20.000 đ | 0 đ | 0 đ |

[Sổ Ước lượng](../scripts/so_uoc_luong.py) và [cách tính](../scripts/sau_con_so.py) cho sai số bằng (tổng giờ ghi nhận / tổng giờ khả năng nhất − 1) × 100% trên các hạng mục đã đóng có ước lượng và PR. Sprint 1 có 14/15 hạng mục đủ dữ liệu. Khi chạy lại ngày 15/12, Sprint 2–3 khớp sau làm tròn, còn Sprint 1 có 16 hạng mục, 7,2 ngày, −34% (47,55/72 giờ), 7/19 PR đạt lần đầu, 39% thẩm định và 20.000 đ token. Bảng giữ mốc 15/11 của Sprint 1. Lần chạy lại tính thêm #26 đã được gắn milestone (2 giờ dự kiến, 3,75 giờ ghi ở #27) và hai PR #46, #47 của #39 (mỗi PR 0,15 giờ). Trừ các phần này, mẫu tính sai số trở về 43,50/70 giờ.

Sprint 2 lệch nhiều nhất. Riêng #10 và #42 cùng dự kiến 6 giờ mỗi việc nhưng chỉ ghi 1,48 và 1,50 giờ, chiếm 9,02 trong 21,27 giờ chênh lệch. Bảng Sprint 3 giữ 5,8 giờ, gồm 5,7 giờ của #12, #13 và 0,1 giờ của #75.

**[EVM riêng cho #12 và #13](../nhat-ky-quyet-dinh.md#qđ-06--đối-chiếu-giờ-công-bàn-giao).** Ngày 10/12, nhóm tạm tính 6,70 giờ (5,70 giờ từ #68, #77, #74 và 1 giờ AC04), AC 1.005.000 đ, CPI 1,79. Ngày 18/12, [N02-E xác nhận #74 không trùng AC04](https://github.com/uit-se358-2026-hk1/se358-N02/issues/88#issuecomment-7834592260) và [N02-C bổ sung 1,50 giờ AC03 ở #73](https://github.com/uit-se358-2026-hk1/se358-N02/issues/88#issuecomment-7834488072), tách khỏi công ghép tài liệu. Tổng sau đối chiếu là 8,20 giờ. AC = 8,20 × 150.000 = **1.230.000 đ**, tăng 225.000 đ. EV giữ nguyên 1.800.000 đ nên CPI = EV/AC ≈ **1,46**.

## 2. So sánh mô hình tuần tự và mô hình thích ứng

Nếu làm tuần tự, nhóm có thể dùng mốc kiểm thử xong để quyết định bàn giao. Với lịch cũ trong [QĐ-04](../nhat-ky-quyet-dinh.md), thử ngoài nhóm ngày 14–19/12 sẽ muộn hơn mục tiêu mới 06/12 ít nhất 8 ngày. Nhóm chọn làm song song hồi quy #12 và README #13. Lượt thử 03/12 phát hiện vướng mắc, lượt 09/12 đạt và B nghiệm thu ngày 10/12, trễ mục tiêu 4 ngày nhưng sớm 10 ngày so với mốc ban đầu 20/12. Với lịch thay đổi, nhóm nên thử sớm và vẫn giữ bước nghiệm thu sau khi có kết quả của cả hai việc. [Bằng chứng bàn giao](../docs/ban-giao/ho-so-ban-giao.md)

## 3. Cách nhóm dùng tác tử AI

**Việc giao tác tử và việc làm tay.** Nhóm giao tác tử (Claude Code, Antigravity, Codex) phần dựng khung ([#14](https://github.com/uit-se358-2026-hk1/se358-N02/pull/14)), mã BE/FE kèm kiểm thử (#15–#20, #43, #48–#55, #59, #65, #77), bộ hồi quy T01–T18 và lệnh `npm test` ([#68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68)), sửa lỗi tích hợp (#35–#37, #45, #76) và biên tập tài liệu, báo cáo (#66, #72, #79, #87, #90–#92). Con người giữ những việc phải đo trên máy thật hoặc phải chịu trách nhiệm cuối. Tài liệu bàn giao [#74](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74) ghi `Tác tử: không` (viết tay 1,0 giờ, thẩm định 0,5 giờ, làm lại 0,5 giờ). Thử máy sạch AC01 với TN-01, TN-02 và đo AC02 khoảng 38 giây đều do người làm. Đối chiếu giờ công và chi phí bàn giao ([#88](https://github.com/uit-se358-2026-hk1/se358-N02/issues/88), #72), review độc lập, chốt các quyết định quản trị và nghiệm thu từng AC cũng vậy.

**Ba chỉ số qua ba sprint** (số ở bảng Mục 1). Tỷ lệ PR tác tử đạt lần đầu là 31% (5/16), 75% (9/12) rồi 33% (1/3). Tỷ trọng thẩm định là 37%, 60% rồi 34%. Sprint 2 cao nhất ở cả hai chỉ số, cho thấy tỷ lệ đạt lần đầu cao vẫn có thể đi kèm tỷ trọng thẩm định lớn. Cộng ba sprint, mẫu 33 PR (16 + 13 + 4) có tổng giờ thẩm định chung là 25/60,53 giờ ghi nhận (≈ 41%, tương đương 3.750.000 đ công người). Đối chiếu Sổ Ước lượng, 2 PR chênh ra ghi `Tác tử: không` là [#55](https://github.com/uit-se358-2026-hk1/se358-N02/pull/55) (Sprint 2, 0,00 giờ) và [#74](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74) (Sprint 3, 2,00 giờ, gồm 0,50 giờ thẩm định). Trừ hai PR này, 31 PR có dùng tác tử (16 + 12 + 3) ghi nhận 58,53 giờ tổng công người (đặc tả, thẩm định và làm lại, tương đương 8.779.500 đ), trong đó riêng 24,50 giờ thẩm định tương ứng 3.675.000 đ, cùng 20.000 đ tiền token ở Sprint 1 — bằng ≈ 0,36% trần 5.500.000 đ ([5% của 110.000.000 đ](goi2-ke-hoach.md#14-trần-ngân-sách-và-trần-token)) và 0,018% ngân sách đề tài. Tuy nhiên, do gói Claude Pro trả phí dùng chung nhiều môn chưa phân bổ hóa đơn vào Sổ Ước lượng (ghi 0 đ cùng bậc miễn phí của Antigravity), từ số liệu hiện có nhóm vẫn chưa tách được toàn bộ chi phí công cụ phát sinh riêng cho AI.

**Đối chiếu kiểm thử với N02-E.** Ngày 18/12, N02-D chạy lại `npm test` tại `d99b7d9` (Windows x64, Node 24.15.0, JDK 25.0.4) và được **240 đạt, 0 hỏng, 0 bỏ qua** trong 487,8 giây. Trong đó BE PostgreSQL 99/99, FE unit/types/lint 133/133, trình duyệt Auth/Quyền AC05 8/8. Số ca khớp lượt 240/0/0 của N02-E ở [#87](https://github.com/uit-se358-2026-hk1/se358-N02/pull/87). Từ `d99b7d9` đến `91144d0` chỉ thêm tài liệu (#91, #92). Bộ E2E giao diện mock chạy rời vẫn còn 66 ca hỏng ở 5 tệp spec cũ Sprint 0–1 ([biên bản HM11](../docs/kiem-thu-hoi-quy-hm11.md)), không thuộc luồng F01–F07.

**Giới hạn.** Đây là quan sát trên một dự án nhỏ: 5 thành viên, 3 sprint, Sprint 3 chỉ có 3 PR tác tử. Nhóm không có nhóm đối chứng làm cùng việc bằng tay, nên đây không phải thí nghiệm có kiểm soát và không kết luận được tác tử nhanh hơn hay rẻ hơn làm tay.

### Ba trường hợp AI cho kết quả sai

1. **Deadlock khi khóa chiến dịch · tác tử ở [#68](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68).** Vòng 1, Antigravity thêm `SELECT ... FOR SHARE` trên `campaigns` rồi `UPDATE campaigns SET version = version + 1` trong cùng giao dịch của `CoordinatorShiftRepository`. Khi hai ca của cùng chiến dịch bị sửa và hủy đồng thời, hai giao dịch cùng giữ khóa chia sẻ rồi chờ nhau nâng khóa. PostgreSQL hủy một bên với `40P01`, API trả HTTP 500. Bộ test vòng 1 chưa có ca đồng thời trên hai ca nên vẫn đạt. N02-E chỉ ra lỗi khi review, vòng 2 đổi sang `FOR NO KEY UPDATE` và thêm ca `t08b` ([log vòng 2](../log-tac-tu/PR-68.md#vòng-2-sửa-theo-review-n02-e-2026-12-02)).
2. **Thiếu chi phí kết nối trong QĐ-05 · tác tử ở [#79](https://github.com/uit-se358-2026-hk1/se358-N02/pull/79).** Claude Code tự diễn giải 20 USD/tháng là phần CSDL và đăng nhập, giả định backend chạy Render 7 USD, nên tính B = 702.000 đ/tháng. Thực tế backend chạy trên Azure, RDS cần IPv4 công khai và đường kết nối SSL từ Azure. N02-C yêu cầu sửa hai vòng ([`e8d99fb`](https://github.com/uit-se358-2026-hk1/se358-N02/commit/e8d99fb), [`47d899f`](https://github.com/uit-se358-2026-hk1/se358-N02/commit/47d899f)). Bản sửa cộng phí IPv4 3,65 USD/tháng, B lên 796.900 đ/tháng, chỉ còn thấp hơn ngưỡng hòa vốn 58.017 đ, và bỏ câu chấp nhận vượt S4 khi chưa có người thanh toán ([log](../log-tac-tu/PR-79.md), [QĐ-05](../nhat-ky-quyet-dinh.md#qđ-05--xử-lý-sc-04-đợt-3)).
3. **Khu điều phối không chặn quyền · tác tử ở [#17](https://github.com/uit-se358-2026-hk1/se358-N02/pull/17), [#19](https://github.com/uit-se358-2026-hk1/se358-N02/pull/19), sửa ở [#43](https://github.com/uit-se358-2026-hk1/se358-N02/pull/43).** Mã HM3/HM4 gán cứng quyền admin và `canCreate: true`, ghi cứng URL, anon key và `ADMIN_ID` của Supabase. Lỗi đã merge ở Sprint 1, đến khi N02-E review [#27](https://github.com/uit-se358-2026-hk1/se358-N02/pull/27) mới lộ ra. Ca `otherModulesAreNotExposedByHm1EvenWithSignedToken` mong 403 nhưng nhận 200. Theo [QĐ-02](../nhat-ky-quyet-dinh.md#qđ-02--giữ-nguyên-lỗi-phân-quyền-hm3hm4-khi-khôi-phục-sprint-1-sửa-ở-pr-riêng), #43 xóa hai service chứa khóa và chặn route theo phiên, BE đạt 15/15 ([log](../log-tac-tu/PR-43.md#kết-quả-chạy-kiểm-thử-cuối)). `main` mang lỗi khoảng 6 ngày.

Cả ba lỗi nằm ngoài phần tác tử tự kiểm được (giao dịch đồng thời, chi phí hạ tầng thật, quyền trên API thật) và chỉ lộ ra nhờ người review.

## 4. Điều học được khi review chéo

### [N02 review N01](review-cheo.md#2-ba-phát-hiện)

N01 tiếp nhận cả ba phát hiện theo [QĐ-15](https://github.com/uit-se358-2026-hk1/se358-N01/blob/main/nhat-ky-quyet-dinh.md#qđ-15--xử-lý-ba-phát-hiện-review-chéo-của-n02). Ngày 13/12, N01 merge bốn PR và đóng bốn issue sửa lỗi. Ngày 15/12, N02 đối chiếu mã và báo cáo trên [`main` của N01](https://github.com/uit-se358-2026-hk1/se358-N01/commit/739ad70).

1. **Thiếu ý chính trên màn hình Kết quả · đã sửa.** [#31](https://github.com/uit-se358-2026-hk1/se358-N01/issues/31) đã đóng nhưng người dùng phải mở CSV mới đọc được ý chính. N01 mở [#151](https://github.com/uit-se358-2026-hk1/se358-N01/issues/151). [PR #152](https://github.com/uit-se358-2026-hk1/se358-N01/pull/152) bổ sung cột “Ý chính (finding)” và kiểm thử giao diện.
2. **Ba lỗi E2E ngoài backlog · đã sửa.** N01 phân công xử lý [#145](https://github.com/uit-se358-2026-hk1/se358-N01/issues/145), [#146](https://github.com/uit-se358-2026-hk1/se358-N01/issues/146), [#147](https://github.com/uit-se358-2026-hk1/se358-N01/issues/147) trong Sprint 3. [#149](https://github.com/uit-se358-2026-hk1/se358-N01/pull/149) giữ trạng thái tóm tắt thất bại khi tải lại trang (BUG-2). [#150](https://github.com/uit-se358-2026-hk1/se358-N01/pull/150) sửa đơn vị phân trang thành dòng chủ đề (BUG-3). **BUG-1 đã sửa, nghiệm thu staging chưa rõ.** [#148](https://github.com/uit-se358-2026-hk1/se358-N01/pull/148) đạt 20/20 nhóm trên worker cô lập. [N01 ghi nhận 19/20 trên staging](https://github.com/uit-se358-2026-hk1/se358-N01/blob/main/bao-cao/goi5-sprint3.md#trả-lời-báo-cáo-review-chéo), nhóm Đơn hàng còn lỗi `summary_map`. Kho chưa có log lượt 19/20.
3. **Đếm trùng hai lỗi trong Sprint 1 · đã sửa.** [Commit `4dbcb57`](https://github.com/uit-se358-2026-hk1/se358-N01/commit/4dbcb57b002206f8c275f6b5a351c4532665eb90) sửa 29/33 thành 27/33 hạng mục, tính riêng hai lỗi. Tổng vẫn là 29 mục.

### [N03 review N02](https://github.com/uit-se358-2026-hk1/se358-N02/blob/main/phan-hoi-review/review-cheo-tu-N03.md)

N02 [trả lời cả ba phát hiện trong Gói 5](goi5-sprint3.md#trả-lời-báo-cáo-review-chéo).

1. **Khởi tạo CSDL trên máy sạch · đã sửa.** Ở thẻ `goi-4`, PostgreSQL thiếu schema `auth`, API trả HTTP 500. Sau [PR #76](https://github.com/uit-se358-2026-hk1/se358-N02/pull/76), N02-E [kiểm lại trên volume mới ở #74](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74#issuecomment-7503806805). API trả HTTP 200 với hai chiến dịch.
2. **Thiếu kết luận AC05 của #42 trong Sổ NKQĐ · đã sửa.** N02-C cập nhật [QĐ-03](../nhat-ky-quyet-dinh.md#qđ-03--xử-lý-sc-08-đợt-1). Lần đầu chưa chứng minh đạt. [Lần hai ngày 25/11](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7155719640), người thử dùng phiếu nội dung có sẵn, tự thao tác đến công bố trong 1 phút 50 giây. [N02-B chấp nhận kết quả](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7157046357).
3. **Đóng issue trước tích hợp · đã sửa một phần.** [#11](https://github.com/uit-se358-2026-hk1/se358-N02/issues/11) đóng 19/11, FE qua nhánh trung gian ở [#51](https://github.com/uit-se358-2026-hk1/se358-N02/pull/51) rồi vào `main` ngày 20/11 qua [#55](https://github.com/uit-se358-2026-hk1/se358-N02/pull/55). [#10](https://github.com/uit-se358-2026-hk1/se358-N02/issues/10) đóng 21/11, [#65](https://github.com/uit-se358-2026-hk1/se358-N02/pull/65) vào `main` ngày 27/11. Tính theo ngày đóng làm ngắn cycle time của cả hai, số hạng mục hoàn tất cuối Sprint 2 vẫn giữ nguyên. Sang Sprint 3, #12 và #13 đóng sau tích hợp nhưng vẫn trước nghiệm thu. Đã đối chiếu tại [#71](https://github.com/uit-se358-2026-hk1/se358-N02/issues/71) (đóng 10/12). N02-B còn cần ghi kết luận từng AC trước khi đóng issue. Theo dõi tiếp tại [#81](https://github.com/uit-se358-2026-hk1/se358-N02/issues/81).

**Điều học được**

- Khi review, ghi rõ môi trường và điều kiện thử cạnh số đo. Cần phân biệt [worker với staging](https://github.com/uit-se358-2026-hk1/se358-N01/pull/148) và ghi cả [phiếu nội dung người thử đã dùng](https://github.com/uit-se358-2026-hk1/se358-N02/pull/54#issuecomment-7155719640).
- Khi đọc báo cáo, đối chiếu [số hạng mục với số lỗi](https://github.com/uit-se358-2026-hk1/se358-N01/commit/4dbcb57b002206f8c275f6b5a351c4532665eb90) để tránh đếm trùng. Khi tính cycle time, so [ngày đóng issue với ngày tích hợp và nghiệm thu](https://github.com/uit-se358-2026-hk1/se358-N02/issues/71).

## 5. RACI và truyền thông thực tế

Nhóm luân phiên điều phối từ N02-E (Sprint 0) sang N02-A, N02-B và N02-C ([kế hoạch](goi2-ke-hoach.md)). Bảng dùng chữ cuối của mã N02 để chỉ thành viên. Cột I ghi người nhận thông tin qua báo cáo hoặc issue chung.

| Công việc | R · Thực hiện | A · Chịu trách nhiệm cuối | C · Tham vấn | I · Nhận tin |
|---|---|---|---|---|
| Điều chỉnh lịch bàn giao theo [QĐ-04](../nhat-ky-quyet-dinh.md#qđ-04--xử-lý-sc-05-đợt-2) | A | B | C, D, E | Cả nhóm |
| [Kiểm thử hồi quy #12](https://github.com/uit-se358-2026-hk1/se358-N02/pull/68) | D | B | E | A, C |
| [Thử README và bàn giao #13](https://github.com/uit-se358-2026-hk1/se358-N02/pull/74) | E | B | D | A, C |
| Chọn phương án mô phỏng theo [QĐ-05](../nhat-ky-quyet-dinh.md#qđ-05--xử-lý-sc-04-đợt-3) | C (dự thảo), B (khảo sát giá) | B | E (review), A (đối chiếu phí) | Cả nhóm |
| [Báo cáo Sprint 3](https://github.com/uit-se358-2026-hk1/se358-N02/issues/71) | A (sáu con số và EVM), C (tổng hợp) | C | B | D, E |

Nhóm dùng GitHub Issues để giao việc và ghi kết quả nghiệm thu, bình luận trên PR để góp ý, họp nhóm để chốt phương án. Khi review [#27](https://github.com/uit-se358-2026-hk1/se358-N02/pull/27), E phát hiện lỗi phân quyền. A quyết định khôi phục Sprint 1 trước và tách bản sửa sang [#43](https://github.com/uit-se358-2026-hk1/se358-N02/pull/43) theo [QĐ-02](../nhat-ky-quyet-dinh.md#qđ-02--giữ-nguyên-lỗi-phân-quyền-hm3hm4-khi-khôi-phục-sprint-1-sửa-ở-pr-riêng).

Ngày 13/11, cả nhóm họp và thống nhất sửa trải nghiệm tạo chiến dịch, giữ nguyên phạm vi ([QĐ-03](../nhat-ky-quyet-dinh.md#qđ-03--xử-lý-sc-08-đợt-1)). Ngày 05/12, nhóm giao B chọn phương án sau khi khảo sát giá ([#78](https://github.com/uit-se358-2026-hk1/se358-N02/pull/78), [#79](https://github.com/uit-se358-2026-hk1/se358-N02/pull/79)). Riêng QĐ-04, B đã xác nhận phương án tại [#64](https://github.com/uit-se358-2026-hk1/se358-N02/pull/64) nhưng ngày họp vẫn chờ đối chiếu biên bản.

Ở Sprint 3, D và E review chéo. Hai issue #12 và #13 lần lượt đóng ngày 08/12 và 09/12. Đến 10/12, B mới ghi [kết luận nghiệm thu từng hạng mục](goi5-sprint3.md#1-cam-kết-và-thực-tế). Khi báo tiến độ, nhóm cần dẫn cả PR đã merge và kết luận nghiệm thu để tránh báo hoàn thành quá sớm.

## Phụ lục. Phản tỉnh cá nhân
### N02-B

 Trong quá trình thực hiện dự án, tôi đã chủ động tiếp thu và chỉnh sửa theo góp ý của người review (#77, #79, #80). Tuy nhiên, khi xây dựng phương án chuyển đổi sang AWS, tôi chưa xem xét đầy đủ chi phí và phương án kết nối giữa các dịch vụ (#79). Tôi cũng chưa kiểm soát chặt chẽ việc nghiệm thu khi để issue #12 và #13 đóng trước khi có kết luận đầy đủ các tiêu chí nghiệm thu. Ngoài ra, việc ước lượng thời gian chưa sát thực tế khiến nhóm nghiệm thu trễ 4 ngày so với mục tiêu điều chỉnh. Qua đó, tôi rút ra bài học cần kiểm chứng kỹ kết quả của tác tử, dự phòng thời gian cho việc review và kiểm thử, đồng thời xác nhận đầy đủ các tiêu chí nghiệm thu trước khi đóng issue.

### N02-C

Trong quá trình phụ trách vận hành và chi phí, tôi đã bỏ sót 1,5 giờ công khi thực hiện hồ sơ bàn giao AC03 tại PR #73. Sau khi phối hợp với N02-A và N02-E đối chiếu tại #88, tôi nhận thấy thiếu sót này khiến chỉ số CPI thay đổi từ 1,79 xuống 1,46. Qua đó, tôi hiểu rõ hơn tầm quan trọng của việc ghi nhận đầy đủ giờ công, kể cả đối với các công việc liên quan đến tài liệu. Từ đó, trong những dự án tiếp theo, tôi sẽ chủ động cập nhật và đối chiếu số liệu ngay sau khi hoàn thành từng hạng mục để đảm bảo việc đánh giá hiệu quả dự án được chính xác hơn.

### N02-D

Trong học kỳ, tôi đảm nhận các tính năng lõi FE/BE (#18, #54, #59, #65), sửa khởi tạo CSDL máy sạch (#76) và thiết kế bộ kiểm thử hồi quy kèm lệnh `npm test` (#68). Tuy nhiên, khi kiểm tra mã do AI viết, tôi còn thiếu sót vì không tự chạy thử trực tiếp các tình huống cạnh tranh, để lọt lỗi deadlock `40P01` ở #68 và phải sửa qua nhiều vòng review. Ngoài ra, ở #93 tôi để nhánh mới trỏ nhầm upstream vào `main` khiến commit bị đẩy thẳng lên `origin/main` (đã khắc phục ngay bằng cách đẩy commit sang nhánh riêng `docs/goi6-n02-d`, đưa `origin/main` về lại commit `91144d0` bằng `--force-with-lease` rồi mở #93 theo đúng quy trình). Qua đó, tôi rút ra bài học cần quản lý chặt phạm vi làm việc của AI để không vượt quyền hạn hay làm sai ý, đồng thời luôn tự kiểm chứng trực tiếp kết quả AI tạo ra trước khi chấp nhận.

### N02-E

Em phụ trách chất lượng cùng N02-D và điều khiển tác tử làm HM3/HM4 (#17, #19). Khi review #27 ngày 07/11, em mở khu điều phối lúc chưa đăng nhập mà vẫn thấy dữ liệu thật và nút tạo chiến dịch, đọc mã thì thấy quyền admin và khóa Supabase bị ghi cứng. Đó chính là mã em đã điều khiển. Em chặn merge, rồi đồng ý với đề xuất của N02-A tách bản sửa sang #43. Nhìn lại, #17 có ca từ chối quyền trên dịch vụ demo, #19 có ca 401 ở backend, nên em thấy test đạt là tin. Nhưng màn hình thật lại ghi thẳng vào Supabase bằng quyền gán cứng, không đi qua backend, nên test không chạm tới đường người dùng thật đi, và `main` mang lỗi khoảng 6 ngày. Lần sau, mỗi PR có màn hình cần đăng nhập của em sẽ kèm một ca E2E mở route đó khi chưa đăng nhập, chỉ đạt khi bị chuyển sang trang đăng nhập.

<!-- điền: phản tỉnh của N02-A -->
