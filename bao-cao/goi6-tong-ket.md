# Báo cáo tổng kết

<!-- điền: mã nhóm, đề tài, mã thành viên -->

<!-- 3–4 trang. Mọi nhận định dẫn được tới một PR, một con số hoặc một mục Sổ NKQĐ. Xoá mọi dòng giữ chỗ "điền" sau khi viết xong mục. -->

## 1. Kết quả và bài học

<!-- điền: sản phẩm cuối, mức đạt Định nghĩa Hoàn thành, sáu con số và sai số ước lượng qua ba sprint -->

### Sáu chỉ số tại thời điểm chốt từng sprint

| Chỉ số | [Sprint 1](goi3-sprint1.md) | [Sprint 2](goi4-sprint2.md) | [Sprint 3](goi5-sprint3.md) |
|---|---:|---:|---:|
| Hạng mục đóng (giờ ước lượng khả năng nhất) | 15 (76 giờ) | 8 (32,5 giờ) | 3 (13 giờ) |
| Thời gian trung bình từ mở đến đóng | 7,5 ngày | 23 ngày | 39 ngày |
| Sai số (giờ ghi nhận / giờ ước lượng) | −38% (43,5/70) | −65% (11,23/32,5) | −55% (5,8/13) |
| PR tác tử đạt lần đầu | 5/16 (31%) | 9/12 (75%) | 1/3 (33%) |
| Tỷ trọng thẩm định | 16,3/43,5 giờ (37%) | 6,7/11,23 giờ (60%) | 2/5,8 giờ (34%) |
| Chi phí token ghi nhận | 20.000 đ | 0 đ | 0 đ |

[Sổ Ước lượng](../scripts/so_uoc_luong.py) và [cách tính](../scripts/sau_con_so.py) cho sai số bằng (tổng giờ ghi nhận / tổng giờ khả năng nhất − 1) × 100% trên các hạng mục đã đóng có ước lượng và PR. Sprint 1 có 14/15 hạng mục đủ dữ liệu. Khi chạy lại ngày 15/12, Sprint 2–3 khớp sau làm tròn, còn Sprint 1 có 16 hạng mục, 7,2 ngày, −34% (47,55/72 giờ), 7/19 PR đạt lần đầu, 39% thẩm định và 20.000 đ token. Bảng dùng mốc chốt để so sánh cùng kỳ.

Sprint 2 lệch nhiều nhất. Riêng #10 và #42 cùng dự kiến 6 giờ mỗi việc nhưng chỉ ghi 1,48 và 1,50 giờ, chiếm 9,02 trong 21,27 giờ chênh lệch. Sprint 3 ghi 5,8 giờ gồm cả #75 (0,1 giờ). EVM chỉ xét #12 và #13, cộng riêng 1 giờ AC04 vào 5,7 giờ. [Đối chiếu #88](https://github.com/uit-se358-2026-hk1/se358-N02/issues/88) còn cần xác minh giờ trùng với #74 và công #73. Vì vậy AC 1.005.000 đ và CPI 1,79 vẫn là tạm tính.

## 2. So sánh mô hình tuần tự và mô hình thích ứng

Nếu làm tuần tự, nhóm có thể dùng mốc kiểm thử xong để quyết định bàn giao. Với lịch cũ trong [QĐ-04](../nhat-ky-quyet-dinh.md), thử ngoài nhóm ngày 14–19/12 sẽ muộn hơn mục tiêu mới 06/12 ít nhất 8 ngày. Nhóm chọn làm song song hồi quy #12 và README #13. Lượt thử 03/12 phát hiện vướng mắc, lượt 09/12 đạt và B nghiệm thu ngày 10/12, trễ mục tiêu 4 ngày nhưng sớm 10 ngày so với mốc ban đầu 20/12. Với lịch thay đổi, nhóm nên thử sớm và vẫn giữ bước nghiệm thu sau khi có kết quả của cả hai việc. [Bằng chứng bàn giao](../docs/ban-giao/ho-so-ban-giao.md)

## 3. Cách nhóm dùng tác tử AI

<!-- điền: loại hạng mục giao cho tác tử và loại làm tay (đặt cạnh hạng mục làm tay, nếu có); tỷ lệ chấp nhận lần đầu và tỷ trọng thẩm định qua ba sprint; chi phí token so với dự toán và trần 5%. Ghi rõ đây là quan sát trên một dự án nhỏ, không phải thí nghiệm có kiểm soát -->

### Ba trường hợp AI cho kết quả sai

<!-- điền: ba trường hợp, mỗi trường hợp trỏ tới PR, log hoặc mục Sổ NKQĐ; ít nhất một trường hợp là của tác tử -->

## 4. Điều học được khi review chéo

<!-- điền: phát hiện nào của nhóm được nhóm kia sửa, phát hiện nào bị bác; nhóm đã sửa gì theo review nhận được -->

## 5. RACI và truyền thông thực tế

<!-- điền: ma trận RACI và cách nhóm thực sự trao đổi thông tin trong học kỳ -->

## Phụ lục. Phản tỉnh cá nhân

<!-- điền: mỗi thành viên vài dòng, ghi mã của mình, do chính người đó viết -->
