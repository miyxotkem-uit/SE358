# Báo cáo đo AC02 · #13 HM12 (sửa nội dung, ảnh và xuất danh sách dưới 3 phút)

Báo cáo ghi lại buổi đo thật ngày **04/12/2026** để N02-E đối chiếu khi nghiệm thu AC02. Cách đo theo phiếu thử trong PR #74 (`docs/ban-giao/phieu-thu-ac01-ac02.md`, mục 2). Báo cáo này **không** thay cho quyết định nghiệm thu; người nghiệm thu là N02-E.

## 1. Tóm tắt

| Mục | Kết quả |
|---|---|
| Lượt 1 (số chính) | khoảng **38 giây** |
| Lượt 2 | khoảng **36 giây** |
| Ngưỡng | dưới 180 giây, không sửa mã, không cần quyền quản trị nền tảng |
| Đề xuất | Đạt, kèm các sai lệch ở mục 5 |

Cả hai lượt làm đủ ba việc: sửa mô tả, thay ảnh chiến dịch (ảnh được lưu thật vào CSDL) và xuất danh sách đăng ký ra `.xlsx`.

## 2. Môi trường

| Mục | Giá trị |
|---|---|
| Commit | `a96c606` (nhánh `feat/hm12-ac02-luu-anh`); thư mục `src/` và `database/` không có thay đổi chưa commit lúc đo |
| CSDL | Supabase thật của nhóm. Migration `V8__campaign_images.sql` được chạy lên Supabase ngày 04/12/2026 trước buổi đo; sau khi chạy, bảng `campaigns` vẫn đủ 18 chiến dịch |
| Backend | Chạy cục bộ ở cổng `8090` (cổng 8080 trên máy đo bị IIS chiếm), cấu hình từ `src/be/.env.local` |
| Frontend | `npm run dev`, cổng `5173`, `VITE_API_BASE_URL=http://localhost:8090/api/v1` |
| Trình duyệt | Cốc Cốc trên Windows 11 |
| Tài khoản | Điều phối viên được phân công vào chiến dịch thử `AC02` (đã công bố, có 1 đăng ký) |

## 3. Người tham gia

| Vai trò | Mã |
|---|---|
| Người thử | `TN-01` (ngoài nhóm N02) |
| Người bấm giờ | `N02-B` |

Hai lượt do cùng người thử làm, mỗi lượt được quay màn hình. Mốc thời gian đọc từ khung hình trích theo từng giây của video, sai số khoảng ±1 giây.

## 4. Diễn biến từng lượt

### Lượt 1 (video dài 39 giây)

| Giây | Thao tác |
|---|---|
| 0 | Video bắt đầu ở form **Chỉnh sửa chiến dịch** của `AC02` |
| 2–5 | Sửa **Mô tả chiến dịch** |
| 7–8 | Bấm chọn tệp ảnh |
| 13–16 | Tệp đầu bị từ chối: "Chọn ảnh JPEG, PNG hoặc WebP, tối đa 1 MB." |
| 20–27 | Chọn lại một ảnh PNG |
| 28 | Thấy "Đã chọn: …png", bấm **Lưu thay đổi** |
| 30–32 | Hiện "Đã lưu thay đổi. Trạng thái chiến dịch được giữ nguyên." |
| 33–36 | **Ca tình nguyện** → **Danh sách đăng ký** |
| 37 | Bấm **Xuất .xlsx** |
| ≈38 | Trình duyệt hiện biểu tượng tải xuống: **kết thúc** |

### Lượt 2 (video dài 38 giây)

| Giây | Thao tác |
|---|---|
| 0–3 | Video bắt đầu ở trang chi tiết chiến dịch `AC02` |
| 4 | Mở **Chỉnh sửa thông tin** |
| 5–13 | Xóa mô tả cũ, gõ mô tả mới |
| 16–22 | Chọn tệp ảnh |
| 23 | Thấy "Đã chọn: …png" |
| 27–28 | Bấm lưu, hiện "Đã lưu thay đổi…" |
| 32 | **Ca tình nguyện** |
| 33–34 | **Danh sách đăng ký**, bấm **Xuất .xlsx** khoảng giây 34,5 |
| ≈36 | Trình duyệt hiện biểu tượng tải xuống: **kết thúc** |

## 5. Sai lệch so với phiếu thử

1. **Mốc bắt đầu muộn hơn quy định.** Phiếu tính từ lúc thao tác đầu tiên trên `/dieu-phoi/chien-dich`; lượt 1 bắt đầu ở form sửa, lượt 2 ở trang chi tiết chiến dịch. Bước tìm và mở chiến dịch không nằm trong số giây đo. Số giây thật sẽ lớn hơn vài giây, vẫn xa ngưỡng 180 giây.
2. **Phạm vi xuất là "Tất cả ca của chiến dịch"** thay vì chọn một ca. Chiến dịch chỉ có 1 đăng ký nên không chạm giới hạn 200 hàng.
3. **Mô tả và ảnh được lưu trong cùng một lần bấm Lưu**, không phải hai lần như phiếu viết. Đây là cách giao diện của commit `a96c606` hoạt động.
4. **Phiếu mục 0.2 và 2.2 bước 2** (bấm "Hủy thay đổi", ghi "sửa ảnh: chỉ xem trước") không còn đúng với commit này: ảnh được lưu thật. Phiếu và cẩm nang trong PR #74 cần sửa lại theo.

## 6. Bằng chứng

| Bằng chứng | Nội dung |
|---|---|
| Video | Hai bản quay màn hình, lưu **ngoài kho** vì có email thật trên màn hình; người nghiệm thu xin xem trực tiếp |
| CSDL | Bảng `campaign_images` có ảnh của `AC02`. Lượt 1: PNG 523 099 byte, lưu lúc 16:56:14. Lượt 2 thay bằng PNG 521 747 byte, lưu lúc 17:06:54. Giờ lưu khớp với lúc bấm Lưu trong video |
| Kiểm thử tự động của commit | Backend: `CampaignImageIntegrationTest` 4/4 (lưu/đọc lại, thay/xóa, từ chối ảnh sai loại hoặc quá 1 MB, chặn người không có quyền). Frontend: `npm test` 127/127; `tsc`, `eslint`, `fe:build` không lỗi |

**Chưa kiểm:** chưa tìm thấy tệp `dang-ky_*.xlsx` trên máy đo. Bằng chứng xuất thành công hiện chỉ là biểu tượng tải xuống của trình duyệt trong video.

## 7. Dòng nhật ký đề xuất

Để dán vào bảng "Nhật ký đo thao tác" (cẩm nang điều phối viên, mục 6, PR #74):

| Ngày | Commit | Mã người thử | Mã người bấm giờ | Thời gian (giây) | Đạt/Không |
|---|---|---|---|---|---|
| 04/12/2026 | a96c606 | TN-01 | N02-B | ~38 | Đạt. Supabase thật; ảnh lưu thật vào CSDL. Lượt 1, số chính. Bắt đầu từ form Chỉnh sửa. Lần chọn ảnh đầu bị từ chối, chọn lại mất ~8 giây. Xuất phạm vi "Tất cả ca" (1 đăng ký) |
| 04/12/2026 | a96c606 | TN-01 | N02-B | ~36 | Đạt. Supabase thật; ảnh lưu thật vào CSDL. Lượt 2. Bắt đầu từ trang chi tiết chiến dịch. Xuất phạm vi "Tất cả ca" (1 đăng ký) |

## 8. Việc N02-E cần làm khi nghiệm thu

- [ ] Xem hai video, đối chiếu mốc ở mục 4.
- [ ] Xác nhận tệp `.xlsx` đã tải về và mở được.
- [ ] Quyết định có chấp nhận sai lệch mốc bắt đầu (mục 5.1) hay yêu cầu đo lại từ `/dieu-phoi/chien-dich`.
- [ ] Dán dòng nhật ký ở mục 7 vào cẩm nang; sửa phiếu thử và cẩm nang theo mục 5.4.
- [ ] Trước khi deploy BE của commit này ở nơi khác: chạy `V8__campaign_images.sql` trên CSDL đó, nếu không danh sách chiến dịch trả lỗi 500.
