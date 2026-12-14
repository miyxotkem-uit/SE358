# Backlog còn lại (Gói 6)

Danh sách các hạng mục còn mở và tồn đọng kỹ thuật thực tế tại thời điểm bàn giao, làm căn cứ theo dõi trước và sau khi gắn thẻ `goi-6`. Không tự thêm hạng mục giả định. Rà lại ngày 15/12/2026 (#85): việc đã xong chuyển xuống mục 2, mỗi việc còn lại có nguồn ghi nhận.

## 1. Việc còn lại

| STT | Hạng mục tồn đọng | Nguồn ghi nhận |
|---|---|---|
| 1 | Gắn thẻ `goi-6` trên commit bàn giao (AC06 của `#13`). AC01–AC05 đã được N02-B nghiệm thu ngày 10/12. | Issue `#13` (`CLOSED`, [kết luận nghiệm thu](https://github.com/uit-se358-2026-hk1/se358-N02/issues/13#issuecomment-7573630481)), `bao-cao/goi5-sprint3.md` (mục 1), `nhat-ky-quyet-dinh.md` (`QĐ-04`, Kết quả thực tế) |
| 2 | Sửa hoặc bỏ 66 ca hỏng ở 5 spec Playwright mock cũ từ Sprint 0–1, sau đó đưa bộ E2E trở lại lệnh kiểm thử chung (hiện chạy rời bằng `npm --prefix src/fe run test:e2e`). | `README.md` (bảng kiểm thử), `docs/kiem-thu-hoi-quy-hm11.md`, Issue `#12` (`CLOSED`) |
| 3 | Chốt người nhận vai trò giữ tài khoản, thanh toán và hỗ trợ sau bàn giao cho Supabase, Azure/API và Render; đối chiếu hạn mức gói thực dùng và hóa đơn tháng đầu để kết luận S4. Hiện cả ba nền tảng đều chưa có người nhận đã xác nhận. | `docs/ban-giao/ho-so-ban-giao.md` (mục 5), Issue `#13` (AC03), PR `#73`, `bao-cao/goi4-sprint2.md` (`R-10`) |
| 4 | Xác nhận URL triển khai thật của frontend và backend Azure, và xác nhận đã có service Render hay chưa (Render Starter mới là dự toán Gói 2). | `docs/ban-giao/ho-so-ban-giao.md` (mục 1 và mục 5), `bao-cao/goi2-ke-hoach.md` (mục 3) |
| 5 | Diễn tập sao lưu/khôi phục trên project Supabase thật (bằng backup của nền tảng hoặc `pg_dump` qua kết nối được cấp). Bản đã kiểm chỉ chạy trên PostgreSQL 16 (Docker) với dữ liệu thử. | `docs/ban-giao/ho-so-ban-giao.md` (mục 6), Issue `#13` (AC04) |
| 6 | Chạy `V8__campaign_images.sql` một lần trên mỗi CSDL đích (backend không tự chạy migration). | `database/migrations/V8__campaign_images.sql`, `docs/ban-giao/ho-so-ban-giao.md` (mục 3–4), PR `#77` |
| 7 | Xử lý rủi ro thư viện xuất Excel `xlsx@0.18.5` (`GHSA-4r6h-8v6p-xvw6`, `GHSA-5pgg-2g8v-p4x9`, `fixAvailable: false` trên npm) cùng 25 cảnh báo `npm audit` trong `src/fe` (thay thư viện có bản vá hoặc chuyển tạo `.xlsx` về backend khi nâng cấp). | `npm audit` (`src/fe`, `2026-12-01`), `src/fe/package.json`, `bao-cao/goi4-sprint2.md` (`R-07`), `docs/HM1-INTEGRATION.md` |
| 8 | Tham số hóa cổng backend trong `docker-compose.yml` (`"8080:8080"` đang viết cứng) và thống nhất cấu hình API base/proxy ở frontend (`src/fe/vite.config.ts`, `http-catalog-service.ts`, `hm3/http-service.ts` dùng `VITE_API_URL` trong khi nơi khác dùng `VITE_API_BASE_URL`). | `docker-compose.yml`, `src/fe/vite.config.ts`, `src/fe/src/features/campaigns/services/http-catalog-service.ts`, `src/fe/src/features/campaign-management/hm3/http-service.ts` |
| 9 | Nâng giới hạn hoặc bổ sung xuất danh sách đăng ký theo lô/streaming khi số đăng ký một chiến dịch vượt ngưỡng cứng `EXPORT_LIMIT = 200` hàng. | `src/be/src/main/java/vn/edu/uit/se358/summercampaign/service/CoordinatorRegistrationsService.java`, `src/fe/src/features/campaign-management/hm7/RegistrationListPage.tsx` |
| 10 | Thêm `#42` vào bảng và hình lịch biểu đường găng (vẫn là bản mốc 13/11, ghi "`N02-E` cập nhật ở Sprint 2"). | `bao-cao/goi3-sprint1.md` (ghi chú dưới mục lịch biểu), `bao-cao/goi4-sprint2.md` (Theo dõi cải tiến Sprint 1), `bao-cao/hinh/lich-bieu-duong-gang.png` |
| 11 | N02-A và N02-E đối chiếu 6,70 giờ công tạm tính của `#12`/`#13` (giờ AC04 và giờ khai trên `#74` có thể chồng nhau; `#73` chưa khai giờ), rồi chốt AC và CPI của EVM. | `bao-cao/goi5-sprint3.md` (Phần bổ sung: EVM), `nhat-ky-quyet-dinh.md` (`QĐ-04`, dòng Giờ công) |
| 12 | Thực hiện kế hoạch chuyển đổi mô phỏng của `QĐ-05` (14–31/12/2026: CSDL và đăng nhập sang Amazon RDS/Cognito, ước lượng 50,17 giờ), tắt Supabase Pro trước 01/01/2027 và ghi kết quả thực tế. | `nhat-ky-quyet-dinh.md` (`QĐ-05`, Kế hoạch chuyển đổi), PR `#79`, `phieu-su-co/dot3_N02_SC-04.md` |
| 13 | Xác nhận ngày phát động thực tế ngoài môn học để ánh xạ lại đường găng vận hành, và thiết lập quy trình lưu trữ/xóa dữ liệu cá nhân theo chu kỳ khi vận hành lâu dài. | `phieu-su-co/dot1_N02_SC-08.md`, `phieu-su-co/dot2_N02_SC-05.md`, `database/DATABASE.md` |

## 2. Đã xong (tách khỏi backlog)

| Hạng mục | Bằng chứng |
|---|---|
| `npm test` chạy một lệnh 3 tầng, in số đạt/hỏng/bỏ qua (phần còn lại là việc 2). | PR `#68` (merge 08/12), Issue `#12` (`CLOSED`) |
| `PublicCampaignIntegrationTest` đạt 13/13; `commons-lang3` ghim `3.18.0` trong `src/be/pom.xml`. | PR `#68`, `log-tac-tu/PR-50.md`, `docs/bien-ban-kiem-lai-7-ac02.md` |
| Nghiệm thu `#13` AC01–AC05: AC01 (TN-02, 14 phút, 09/12), AC02 (khoảng 38 giây), AC03 (hồ sơ chi phí, đầu mối), AC04 (PostgreSQL 16). Phần còn lại là việc 1, 3, 5. | Issue `#13` (kết luận N02-B ngày 10/12), PR `#74`, `docs/ban-giao/phieu-thu-ac01-ac02.md` |
| Diễn tập sao lưu/khôi phục trên PostgreSQL 16 (Docker). Phần còn lại là việc 5. | `docs/ban-giao/ho-so-ban-giao.md` (mục 6) |
| Ảnh chiến dịch lưu trong bảng `campaign_images`. Phần còn lại là việc 6. | PR `#77` (merge 07/12) |
| Báo cáo Sprint 3 và mục Kết quả thực tế của `QĐ-04`. | PR `#72`, PR `#80`, `bao-cao/goi5-sprint3.md` |
| Sửa trải nghiệm F02 theo `QĐ-03` (`#42`). Phần còn lại là việc 10. | PR `#54`, Issue `#42` (`CLOSED`) |

Báo cáo tổng kết (`bao-cao/goi6-tong-ket.md`) là sản phẩm nộp của Gói 6, được theo dõi tại `#86`, không tính là tồn đọng sau bàn giao.
