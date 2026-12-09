# Cẩm nang điều phối viên (không chuyên IT)

Tài liệu hướng dẫn điều phối viên thực hiện các tác vụ vận hành thường ngày trên giao diện web đã cấu hình sẵn: đăng nhập, chỉnh sửa nội dung chiến dịch, kiểm tra mục ảnh chiến dịch và xuất danh sách đăng ký ra tệp Excel (`.xlsx`).

> **Yêu cầu tài khoản và phạm vi:**
> - Cần tài khoản đang ở trạng thái hoạt động (`ACTIVE`) với vai trò **Điều phối viên** (`COORDINATOR`, đã được phân công vào chiến dịch cần thao tác) hoặc **Điều phối viên chính** (`PRIMARY_COORDINATOR`). Tài khoản tự đăng ký mới mặc định là **Tình nguyện viên** (`VOLUNTEER`), chưa vào được khu điều phối (`src/fe/src/features/campaign-management/management-access.ts`, `src/be/src/main/java/vn/edu/uit/se358/summercampaign/security/AccessService.java`).
> - Mọi thao tác thực hiện hoàn toàn trên trình duyệt web, **không cần chỉnh sửa mã nguồn** và **không cần quyền quản trị nền tảng** (Render, Supabase Dashboard hay GitHub).

> Ảnh minh họa chụp ngày 02/12/2026 trên giao diện chạy chế độ mock (`VITE_AUTH_MODE=mock`, commit `75969ae`), dữ liệu giả lập; đã ẩn các thanh thử nghiệm của bản demo.

---

## 1. Đăng nhập vào hệ thống

1. Mở trang chủ `/` hoặc truy cập trực tiếp `/dang-nhap` (hoặc bấm nút **`Đăng nhập`** trên thanh đầu trang). <!-- nguồn: src/fe/src/routes/paths.ts, src/fe/src/components/layout/SiteHeader.tsx -->
2. Tại màn hình **`Chào bạn trở lại!`** (`/dang-nhap`), nhập thông tin vào hai ô: <!-- nguồn: src/fe/src/features/auth/LoginPage.tsx -->
   - **`Email`** (ô gợi ý `Nhập email của bạn`)
   - **`Mật khẩu`** (ô gợi ý `Nhập mật khẩu`)
3. Bấm nút **`Đăng nhập`**. <!-- nguồn: src/fe/src/features/auth/LoginPage.tsx -->
4. Sau khi đăng nhập thành công, thanh điều hướng trên đầu trang sẽ hiện mục **`Chiến dịch quản lý`** (với Điều phối viên chính) hoặc **`Chiến dịch được giao`** (với Điều phối viên) — cả hai dẫn tới `/dieu-phoi/chien-dich` (truy cập `/dieu-phoi` cũng tự chuyển về `/dieu-phoi/chien-dich`). <!-- nguồn: src/fe/src/features/permissions/navigation.ts, src/fe/src/routes/AppRoutes.tsx, src/fe/src/routes/paths.ts -->

![Màn hình đăng nhập](anh/01-dang-nhap.png)

![Danh sách chiến dịch sau khi đăng nhập](anh/02-danh-sach-chien-dich.png)

---

## 2. Chỉnh sửa nội dung chiến dịch

1. Trên thanh điều hướng đầu trang, bấm **`Chiến dịch quản lý`** hoặc **`Chiến dịch được giao`** để mở danh sách tại `/dieu-phoi/chien-dich`. <!-- nguồn: src/fe/src/features/campaign-management/hm3/CampaignListPage.tsx, src/fe/src/features/campaign-management/management-access.ts -->
2. Có thể lọc nhanh bằng ô **`Tìm chiến dịch`** (gợi ý `Tên, mã hoặc địa điểm`) hoặc danh sách chọn **`Trạng thái`** (`Tất cả trạng thái`, `Nháp`, `Đã công bố`, `Đã đóng đăng ký`). Tại thẻ chiến dịch cần sửa, bấm liên kết **`Thông tin`** để mở trang chi tiết `/dieu-phoi/chien-dich/:campaignId` (tiêu đề **`Thông tin chiến dịch`**). <!-- nguồn: src/fe/src/features/campaign-management/hm3/CampaignListPage.tsx, src/fe/src/features/campaign-management/hm3/CampaignPage.tsx, src/fe/src/routes/paths.ts -->
   - *Lưu ý nếu tạo mới từ đầu:* bấm **`Tạo chiến dịch`** (`/dieu-phoi/chien-dich/tao-moi`), điền thông tin và bấm **`Lưu nháp`**; chiến dịch sẽ ở trạng thái `Nháp – tình nguyện viên chưa thấy`, sau đó đi theo 3 bước hiển thị trên trang thông tin (**`Hoạt động`** → **`Ca tình nguyện`** → **`Xem trước & công bố`**). <!-- nguồn: src/fe/src/features/campaign-management/hm3/CampaignListPage.tsx, src/fe/src/features/campaign-management/hm3/CampaignPage.tsx, src/fe/src/features/campaign-management/hm3/presentation.ts -->
3. Tại trang **`Thông tin chiến dịch`** (`/dieu-phoi/chien-dich/:campaignId`), bấm nút **`Chỉnh sửa thông tin`** để vào màn hình **`Chỉnh sửa chiến dịch`** (`/dieu-phoi/chien-dich/:campaignId/chinh-sua`). <!-- nguồn: src/fe/src/features/campaign-management/hm3/CampaignPage.tsx, src/fe/src/routes/paths.ts -->
4. Trong khối **`Thông tin cơ bản`**, cập nhật các trường cần thiết: <!-- nguồn: src/fe/src/features/campaign-management/hm3/CampaignPage.tsx -->
   - **`Mã chiến dịch`** (bắt buộc `*`)
   - **`Tên chiến dịch`** (bắt buộc `*`)
   - **`Mô tả chiến dịch`**
   - Trong khối **`Thời gian và địa điểm`**: **`Ngày bắt đầu`**, **`Ngày kết thúc`**, **`Địa điểm`** *(nếu chiến dịch đã đóng hoặc đã tới ngày bắt đầu, các trường thời gian và địa điểm sẽ khóa; vẫn sửa được **`Tên chiến dịch`** và **`Mô tả chiến dịch`**)*. <!-- nguồn: src/fe/src/features/campaign-management/hm3/CampaignPage.tsx, src/be/src/main/java/vn/edu/uit/se358/summercampaign/repository/CoordinatorCampaignRepository.java -->
5. Bấm nút **`Lưu thay đổi`** (hoặc bấm **`Hủy thay đổi`** nếu muốn bỏ chỉnh sửa). Hệ thống quay về `/dieu-phoi/chien-dich/:campaignId` và hiển thị thông báo trạng thái đã lưu. <!-- nguồn: src/fe/src/features/campaign-management/hm3/CampaignPage.tsx, src/fe/src/features/campaign-management/hm3/presentation.ts -->

![Màn hình Chỉnh sửa chiến dịch với nút Lưu thay đổi](anh/03-chinh-sua-chien-dich.png)

---

## 3. Đổi ảnh chiến dịch

1. Trên màn hình **`Chỉnh sửa chiến dịch`** (`/dieu-phoi/chien-dich/:campaignId/chinh-sua`) hoặc **`Tạo chiến dịch`** (`/dieu-phoi/chien-dich/tao-moi`), cột bên phải là khối **`Ảnh chiến dịch`**. <!-- nguồn: src/fe/src/features/campaign-management/hm3/CampaignPage.tsx, src/fe/src/components/shared/ImagePicker.tsx -->
2. Bấm ô chọn tệp để chọn một ảnh JPEG, PNG hoặc WebP, tối đa 1 MB; ảnh hiện xem trước trong khung bên trên. Bấm **`Bỏ ảnh đã chọn`** để chọn lại, hoặc **`Bỏ ảnh hiện tại`** để xóa ảnh đang có. Tệp sai loại hoặc quá 1 MB bị từ chối ngay với thông báo *"Chọn ảnh JPEG, PNG hoặc WebP, tối đa 1 MB."* <!-- nguồn: src/fe/src/components/shared/ImagePicker.tsx -->
3. Bấm **`Lưu thay đổi`** (hoặc **`Lưu nháp`** khi tạo mới): thông tin chiến dịch được lưu trước, sau đó ảnh được lưu vào CSDL (bảng `campaign_images`). Nếu lưu ảnh lỗi, phần thông tin vẫn được lưu và thông báo ghi *"Ảnh chưa được lưu (…); mở Chỉnh sửa thông tin để chọn lại ảnh."* Ảnh hiện ở trang công khai khi chiến dịch đã công bố hoặc đã đóng; giới hạn bộ đệm ảnh xem [hồ sơ bàn giao mục 4](ho-so-ban-giao.md). <!-- nguồn: src/fe/src/features/campaign-management/hm3/CampaignPage.tsx, src/fe/src/features/campaign-management/hm3/campaign-image.ts, database/migrations/V8__campaign_images.sql -->

![Khối Ảnh chiến dịch sau khi chọn tệp](anh/04-anh-chien-dich.png)

*Ảnh chụp trước PR #77: dòng chú thích dưới ô chọn tệp nay là "JPEG, PNG hoặc WebP, tối đa 1 MB. Ảnh được lưu khi bấm lưu chiến dịch."*

---

## 4. Xuất danh sách đăng ký ra tệp `.xlsx`

1. Từ trang **`Thông tin chiến dịch`** (`/dieu-phoi/chien-dich/:campaignId`), bấm tab **`Ca tình nguyện`** trên thanh điều hướng của chiến dịch để mở `/dieu-phoi/chien-dich/:campaignId/ca` (tiêu đề **`Ca tình nguyện`**). <!-- nguồn: src/fe/src/features/campaign-management/hm3/Hm3UI.tsx, src/fe/src/features/campaign-management/hm4/shifts/ShiftListPage.tsx, src/fe/src/routes/paths.ts -->
2. Trên hàng nút hành động ở đầu trang **`Ca tình nguyện`**, bấm nút **`Danh sách đăng ký`** để mở `/dieu-phoi/chien-dich/:campaignId/dang-ky` (tiêu đề **`Danh sách đăng ký`**). <!-- nguồn: src/fe/src/features/campaign-management/hm4/shifts/ShiftListPage.tsx, src/fe/src/features/campaign-management/hm7/RegistrationListPage.tsx, src/fe/src/routes/paths.ts -->
3. Ở ô chọn **`Phạm vi`** (`Chọn ca`), giữ mặc định **`Tất cả ca của chiến dịch`** hoặc chọn một ca cụ thể. <!-- nguồn: src/fe/src/features/campaign-management/hm7/RegistrationListPage.tsx -->
   - *Lưu ý:* mỗi lần xuất tối đa `200` hàng (`CoordinatorRegistrationsService.java`). Nếu phạm vi vượt quá 200 đăng ký, hệ thống báo **`Phạm vi vượt giới hạn xuất`** và không cắt bớt âm thầm; hãy chọn từng ca để thu hẹp phạm vi. <!-- nguồn: src/fe/src/features/campaign-management/hm7/RegistrationListPage.tsx, src/be/src/main/java/vn/edu/uit/se358/summercampaign/service/CoordinatorRegistrationsService.java -->
4. Khi có ít nhất 1 đăng ký trong bảng, bấm nút **`Xuất .xlsx`** ở góc phải đầu trang. Trình duyệt sẽ tải về tệp `dang-ky_<mã-chiến-dịch>_<thời-điểm>.xlsx` (tệp được tạo trực tiếp trên trình duyệt, không lưu lên máy chủ). <!-- nguồn: src/fe/src/features/campaign-management/hm7/RegistrationListPage.tsx, src/fe/src/lib/xlsx-export.ts -->

![Danh sách đăng ký một ca với nút Xuất .xlsx](anh/05-xuat-danh-sach.png)

![Thông báo Phạm vi vượt giới hạn xuất khi chọn tất cả ca](anh/06-vuot-gioi-han-xuat.png)

---

## 5. Mẫu nội dung chiến dịch dùng để thử nghiệm (sao chép – dán)

> Dữ liệu bên dưới là **dữ liệu mẫu tổng hợp**, không dùng tên, email hay thông tin cá nhân của người thật.

| Trường trên biểu mẫu | Nội dung mẫu để sao chép |
|---|---|
| **`Mã chiến dịch`** | `TN-MAU-2027` |
| **`Tên chiến dịch`** | `Chiến dịch Mùa Hè Xanh – Tuyến đường xanh (Mẫu)` |
| **`Mô tả chiến dịch`** | `Chiến dịch mẫu phục vụ nghiệm thu bàn giao: dọn vệ sinh tuyến đường nội khu, trồng cây xanh và hỗ trợ điểm sinh hoạt cộng đồng cuối tuần tại địa bàn phường mẫu.` |
| **`Ngày bắt đầu`** | `2027-07-10` |
| **`Ngày kết thúc`** | `2027-07-20` |
| **`Địa điểm`** | `Nhà Văn hóa Sinh viên, Khu đô thị ĐHQG (Địa điểm mẫu)` |

*(Nếu thử thêm luồng tạo hoạt động và ca: **`Tên hoạt động`** = `Trồng cây và vệ sinh môi trường (Mẫu)`, **`Tên ca tình nguyện`** = `Ca Sáng Thứ Bảy (Mẫu)`, **`Địa điểm / điểm hẹn`** = `Cổng chính Nhà Văn hóa Sinh viên`, **`Sức chứa`** = `20`.)*

---

## 6. Cách đo ngưỡng hoàn thành "dưới 3 phút" (#13 AC02 / S3)

- **Điều kiện chuẩn bị trước khi bấm giờ:**
  - Người thử là điều phối viên tiếp nhận không chuyên IT (hoặc người ngoài nhóm chưa được hỗ trợ trực tiếp khi thao tác), đã được cấp sẵn tài khoản đúng quyền (`COORDINATOR` được phân công hoặc `PRIMARY_COORDINATOR`).
  - Hệ thống đã chạy sẵn và có sẵn dữ liệu chiến dịch mẫu kèm ít nhất 1 lượt đăng ký để kiểm tra nút **`Xuất .xlsx`**.
  - Mẫu nội dung ở Mục 5 được mở sẵn bên cạnh để tránh mất thời gian tự nghĩ văn bản (theo bài học từ rủi ro `R-03` trong `bao-cao/goi4-sprint2.md`).
- **Mốc bắt đầu (`T_start`):** người thử đã đăng nhập sẵn và đang đứng tại trang danh sách chiến dịch `/dieu-phoi/chien-dich`; đồng hồ bắt đầu bấm khi người thử thao tác đầu tiên trên trang này (ô tìm hoặc thẻ chiến dịch). Không bắt đầu từ trang chủ `/`: ở chế độ mock, trang chủ vẫn hiện nút **`Đăng nhập`** dù đã đăng nhập (thấy khi chạy thử ngày 03/12/2026). Chi tiết chuẩn bị và dữ liệu thử: [phiếu thử AC01–AC02](phieu-thu-ac01-ac02.md).
- **Thứ tự thao tác trong khoảng thời gian đo:** sửa mô tả chiến dịch, chọn một ảnh trong **`Ảnh chiến dịch`** rồi bấm **`Lưu thay đổi`** (lưu cả mô tả và ảnh) → xuất tệp ở **`Xuất .xlsx`**.
- **Mốc kết thúc (`T_end`):** trình duyệt tải xuống xong tệp `.xlsx` từ nút **`Xuất .xlsx`**.
- **Người bấm giờ:** một thành viên nhóm `N02` không phải người thử, dùng đồng hồ bấm giờ độc lập và không trợ giúp thao tác.
- **Ngưỡng đạt:** tổng thời gian `T_end - T_start < 180 giây` (`3 phút`), thực hiện qua giao diện web mà không sửa mã nguồn và không cần quyền quản trị nền tảng.

### Nhật ký đo thao tác

| Ngày | Commit | Mã người thử | Mã người bấm giờ | Thời gian (giây) | Đạt/Không |
|---|---|---|---|---|---|
| 04/12/2026 | a96c606 | TN-01 | N02-B | ~38 | Đạt. Supabase thật; ảnh lưu thật vào CSDL. Lượt 1, bắt đầu từ form Chỉnh sửa (muộn hơn mốc). Lần chọn ảnh đầu bị từ chối, chọn lại mất ~8 giây |
| 04/12/2026 | a96c606 | TN-01 | N02-B | ~36 | Đạt. Supabase thật; ảnh lưu thật vào CSDL. Lượt 2, bắt đầu từ trang chi tiết chiến dịch (muộn hơn mốc) |
| 05/12/2026 | ad7b6c8 | TN-01 | N02-B | ~38 | Đạt. Supabase thật; ảnh lưu thật vào CSDL. Lượt 3, đúng mốc `/dieu-phoi/chien-dich`; **số chính** |

Chi tiết, video và tệp xuất: [báo cáo đo AC02](../bao-cao-do-ac02-hm12.md). Cả ba lượt xuất phạm vi "Tất cả ca" (1 đăng ký).
