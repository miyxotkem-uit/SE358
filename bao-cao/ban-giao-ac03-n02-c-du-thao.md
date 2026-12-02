# Chi phí và đầu mối hỗ trợ sau bàn giao

Phần AC03 của hạng mục #13, cập nhật ngày 01/12/2026. N02-C chịu trách nhiệm chốt gói, hạn mức, hóa đơn tháng đầu, người giữ tài khoản, người thanh toán và đầu mối hỗ trợ sau bàn giao. N02-A hỗ trợ đối chiếu chi phí. N02-E review và ghép phần đã xác nhận vào mục 5 của hồ sơ bàn giao.

| Dịch vụ | Gói và phí theo dự toán Gói 2 | Gói thực dùng, phí và giới hạn cần đối chiếu | Người giữ tài khoản, người thanh toán và đầu mối hỗ trợ sau bàn giao |
|---|---|---|---|
| Supabase | Pro, 25 USD/tháng | Chưa xác nhận gói, thực chi và hạn mức của project. Cần đối chiếu dung lượng cơ sở dữ liệu, lưu trữ, băng thông, Auth/email và sao lưu. | Cả ba vai trò đều chờ xác nhận người nhận. |
| Render | Starter, 7 USD/tháng | Chưa xác nhận gói, thực chi và hạn mức của service. Cần đối chiếu tài nguyên máy chủ, băng thông, thời gian build và thời hạn giữ log. | Cả ba vai trò đều chờ xác nhận người nhận. |

Mục tiêu S4 là **dưới 1.000.000 đồng/tháng**. Kế hoạch ngày 19/10/2026 dự toán hai dịch vụ ở mức **32 USD/tháng**, tương đương **832.000 đồng/tháng** theo tỷ giá giả định 26.000 đồng/USD, chưa gồm tên miền và phí phát sinh. Tại ngày 01/12, nhóm còn chờ hóa đơn hoặc xác nhận từ tài khoản thanh toán để ghi thực chi.

Trong buổi bàn giao, N02-C đối chiếu gói và hạn mức trên từng tài khoản với người giữ nền tảng. N02-A hỗ trợ kiểm hóa đơn tháng đầu, kỳ phí và khoản phát sinh. C ghi ngày kiểm tra, mã người nhận giữ tài khoản và mã người nhận thanh toán cho từng dịch vụ. Với đầu mối hỗ trợ, chỉ ghi loại kênh (ví dụ GitHub Issues hoặc nhóm chat lớp) hoặc vai trò trực sự cố. Không ghi email hay số điện thoại cá nhân vào kho công khai. C cập nhật R-10 khi người nhận xác nhận trách nhiệm. Vai trò còn trống ghi “chưa có người nhận”.

Trong mô phỏng SC-04, nếu giá Supabase tăng gấp đôi, tổng dự toán hai dịch vụ lên 1.482.000 đồng/tháng, vượt mốc S4 482.000 đồng. Số thực chi sẽ lấy từ hóa đơn. [Dự thảo QĐ-05 trong PR #70](https://github.com/uit-se358-2026-hk1/se358-N02/pull/70/files)

Sau khi ghép, N02-E thay nội dung tệp dự thảo này bằng liên kết tới mục 5 của hồ sơ bàn giao. Các cập nhật tiếp theo được ghi tại mục 5.

[Kế hoạch Gói 2, mục 1.4 và S4](goi2-ke-hoach.md) · [Sổ rủi ro Gói 4, dòng R-10](https://github.com/uit-se358-2026-hk1/se358-N02/blob/goi-4/bao-cao/goi4-sprint2.md#sổ-rủi-ro) · [Tiêu chí AC03 của #13](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13)
