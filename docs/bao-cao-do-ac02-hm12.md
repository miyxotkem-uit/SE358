# Báo cáo đo AC02 · #13 HM12 (sửa nội dung, ảnh và xuất danh sách dưới 3 phút)

Báo cáo ghi lại các lượt đo thật ngày **04/12/2026** và **05/12/2026** để N02-E đối chiếu khi nghiệm thu AC02. Cách đo theo phiếu thử trong PR #74 (`docs/ban-giao/phieu-thu-ac01-ac02.md`, mục 2). Báo cáo này **không** thay cho quyết định nghiệm thu; người nghiệm thu là N02-E.

## 1. Tóm tắt

| Lượt | Ngày | Commit | Kết quả | Đúng mốc bắt đầu của phiếu |
|---|---|---|---|---|
| 1 | 04/12/2026 | `a96c606` | khoảng 38 giây | Không (bắt đầu ở form sửa) |
| 2 | 04/12/2026 | `a96c606` | khoảng 36 giây | Không (bắt đầu ở trang chi tiết chiến dịch) |
| **3 (đề xuất số chính)** | 05/12/2026 | `ad7b6c8` | **khoảng 38 giây** | **Có** (bắt đầu ở `/dieu-phoi/chien-dich`) |

Ngưỡng: dưới 180 giây, không sửa mã, không cần quyền quản trị nền tảng. **Đề xuất: Đạt.**

Cả ba lượt làm đủ ba việc: sửa mô tả, thay ảnh chiến dịch (ảnh được lưu thật vào CSDL) và xuất danh sách đăng ký ra `.xlsx`. Phiếu thử dặn lấy lượt đầu làm số chính; báo cáo đề xuất lấy lượt 3 vì đây là lượt duy nhất bắt đầu đúng mốc phiếu quy định và chạy trên commit đã sửa theo review. N02-E quyết định số chính.

## 2. Môi trường

| Mục | Giá trị |
|---|---|
| Commit | Lượt 1–2: `a96c606`. Lượt 3: `ad7b6c8` (đã gồm bản sửa theo review PR #77). Nhánh `feat/hm12-ac02-luu-anh`; thư mục `src/` và `database/` không có thay đổi chưa commit lúc đo |
| CSDL | Supabase thật của nhóm. Migration `V8__campaign_images.sql` được chạy lên Supabase ngày 04/12/2026 trước buổi đo; sau khi chạy, bảng `campaigns` vẫn đủ 18 chiến dịch |
| Backend | Chạy cục bộ ở cổng `8090` (cổng 8080 trên máy đo bị IIS chiếm), cấu hình từ `src/be/.env.local` |
| Frontend | `npm run dev`, cổng `5173`, `VITE_API_BASE_URL=http://localhost:8090/api/v1` |
| Trình duyệt | Cốc Cốc trên Windows 11 |
| Tài khoản | Điều phối viên được phân công vào chiến dịch thử `AC02` (đã công bố, có 1 đăng ký) |

## 3. Người tham gia

| Vai trò | Mã |
|---|---|
| Người thử | `TN-01` (ngoài nhóm N02), cả ba lượt |
| Người bấm giờ | `N02-B`, cả ba lượt |

Mỗi lượt được quay màn hình. Mốc thời gian đọc từ khung hình trích theo từng giây (và 0,5 giây quanh lúc xuất) của video, sai số khoảng ±1 giây.

## 4. Diễn biến từng lượt

### Lượt 3 · 05/12/2026 (video dài 40,6 giây), đề xuất số chính

| Giây | Thao tác |
|---|---|
| 0 | Ở trang danh sách `/dieu-phoi/chien-dich`, bấm vào thẻ chiến dịch `AC02` (**T_start**) |
| 1 | Mở trang chi tiết `AC02` |
| 4–7 | Bấm **Chỉnh sửa thông tin** |
| 8–19 | Sửa **Mô tả chiến dịch** |
| 20–27 | Chọn tệp ảnh PNG |
| 28 | Thấy "Đã chọn: …png", bấm **Lưu thay đổi**; nút chuyển sang đang lưu |
| 32 | Hiện "Đã lưu thay đổi. Trạng thái chiến dịch được giữ nguyên." |
| 32–35 | **Ca tình nguyện** → **Danh sách đăng ký** |
| ≈37 | Bấm **Xuất .xlsx** |
| ≈38 | Trình duyệt hiện biểu tượng tải xuống: **T_end** |

### Lượt 1 · 04/12/2026 (video dài 39 giây)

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

### Lượt 2 · 04/12/2026 (video dài 38 giây)

| Giây | Thao tác |
|---|---|
| 0–3 | Video bắt đầu ở trang chi tiết chiến dịch `AC02` (URL `/dieu-phoi/chien-dich/<id>`) |
| 4 | Mở **Chỉnh sửa thông tin** |
| 5–13 | Xóa mô tả cũ, gõ mô tả mới |
| 16–22 | Chọn tệp ảnh |
| 23 | Thấy "Đã chọn: …png" |
| 27–28 | Bấm lưu, hiện "Đã lưu thay đổi…" |
| 32 | **Ca tình nguyện** |
| 33–34 | **Danh sách đăng ký**, bấm **Xuất .xlsx** khoảng giây 34,5 |
| ≈36 | Trình duyệt hiện biểu tượng tải xuống: **kết thúc** |

## 5. Sai lệch so với phiếu thử

1. **Mốc bắt đầu (lượt 1–2).** Phiếu tính từ thao tác đầu tiên trên `/dieu-phoi/chien-dich`; lượt 1 bắt đầu ở form sửa, lượt 2 ở trang chi tiết chiến dịch. **Đã đo lại đúng mốc ở lượt 3.**
2. **Phạm vi xuất là "Tất cả ca của chiến dịch"** thay vì chọn một ca (cả ba lượt). Chiến dịch chỉ có 1 đăng ký nên không chạm giới hạn 200 hàng.
3. **Mô tả và ảnh được lưu trong cùng một lần bấm Lưu**, không phải hai lần như phiếu viết. Đây là cách giao diện của nhánh này hoạt động.
4. **Phiếu mục 0.2 và 2.2 bước 2** (bấm "Hủy thay đổi", ghi "sửa ảnh: chỉ xem trước") không còn đúng với nhánh này: ảnh được lưu thật. Phiếu và cẩm nang trong PR #74 cần sửa lại theo.

## 6. Bằng chứng

| Bằng chứng | Nội dung |
|---|---|
| Video | Ba bản quay màn hình, lưu **ngoài kho** vì có email thật trên màn hình; người nghiệm thu xin xem trực tiếp |
| CSDL | Bảng `campaign_images` có ảnh của `AC02`. Lượt 1: PNG 523 099 byte, lưu lúc 16:56:14 ngày 04/12. Lượt 2: PNG 521 747 byte, lưu lúc 17:06:54 ngày 04/12. Lượt 3: PNG 523 099 byte, lưu lúc 12:42:32 ngày 05/12. Giờ lưu khớp với lúc hiện "Đã lưu thay đổi" trong video |
| Tệp xuất lượt 3 | `dang-ky_AC02_2026-12-05T05-42-39Z.xlsx`, 17 160 byte. Thời điểm dữ liệu 12:42:39 ngày 05/12 (khớp giây ≈37–38 của video). Ngày 09/12 N02-E mở bằng Excel 16 (chỉ đọc): mở được, sheet `Dang ky`, vùng `A1:J8`, nội dung khớp dòng dưới |
| Tệp xuất lượt 2 | `dang-ky_AC02_2026-12-04T10-07-01Z.xlsx`, 17 160 byte. Thời điểm dữ liệu 17:07 ngày 04/12 (khớp lượt 2) |
| Nội dung hai tệp xuất | Đọc được bằng thư viện `xlsx` của FE: sheet `Dang ky`, tiêu đề "Danh sách đăng ký · AC02", phạm vi "Tất cả ca của chiến dịch", số hàng 1; bảng 10 cột (STT, Mã đăng ký, Ca, Bắt đầu, Kết thúc, Họ tên, Email, Số điện thoại, Trạng thái, Thời điểm đăng ký) và 1 dòng ở trạng thái "Đã xác nhận". Tệp có email thật nên lưu ngoài kho |
| Kiểm thử tự động (`ad7b6c8`) | Backend: `CampaignImageIntegrationTest` 5/5 (lưu/đọc lại, thay/xóa, từ chối ảnh sai loại hoặc quá 1 MB, chặn người không có quyền, chặn điều phối viên chưa được phân công). Frontend: `npm test` 129/129; `tsc`, `eslint` không lỗi |
| Kiểm thử ảnh sau review (`99bef73`) | Backend: `CampaignImageIntegrationTest` 6/6, gồm ca mới trả 404 khi điều phối viên chính lưu ảnh cho chiến dịch không tồn tại. Kết quả ghi trong [log PR #77](../log-tac-tu/PR-77.md). |

**Chưa kiểm:** tệp xuất của lượt 1 chưa có; tệp lượt 2 chưa mở bằng Excel (chỉ đọc bằng thư viện `xlsx`). Tệp lượt 3 đã mở bằng Excel ngày 09/12.

## 7. Dòng nhật ký đề xuất

Để dán vào bảng "Nhật ký đo thao tác" (cẩm nang điều phối viên, mục 6, PR #74):

| Ngày | Commit | Mã người thử | Mã người bấm giờ | Thời gian (giây) | Đạt/Không |
|---|---|---|---|---|---|
| 04/12/2026 | a96c606 | TN-01 | N02-B | ~38 | Đạt. Supabase thật; ảnh lưu thật vào CSDL. Lượt 1. Bắt đầu từ form Chỉnh sửa (muộn hơn mốc phiếu). Lần chọn ảnh đầu bị từ chối, chọn lại mất ~8 giây. Xuất phạm vi "Tất cả ca" (1 đăng ký) |
| 04/12/2026 | a96c606 | TN-01 | N02-B | ~36 | Đạt. Supabase thật; ảnh lưu thật vào CSDL. Lượt 2. Bắt đầu từ trang chi tiết chiến dịch (muộn hơn mốc phiếu). Xuất phạm vi "Tất cả ca" (1 đăng ký) |
| 05/12/2026 | ad7b6c8 | TN-01 | N02-B | ~38 | Đạt. Supabase thật; ảnh lưu thật vào CSDL. Lượt 3, đúng mốc bắt đầu `/dieu-phoi/chien-dich`; đề xuất số chính. Xuất phạm vi "Tất cả ca" (1 đăng ký) |

## 8. Việc N02-E cần làm khi nghiệm thu

- [ ] Xem ba video, đối chiếu mốc ở mục 4.
- [x] Mở tệp `.xlsx` lượt 3 bằng Excel để xác nhận lần cuối (09/12, Excel 16: mở được, nội dung khớp mục 6).
- [ ] Chốt số chính: lượt 3 (đúng mốc) hay lượt 1 (theo quy tắc lượt đầu của phiếu).
- [ ] Dán dòng nhật ký ở mục 7 vào cẩm nang; sửa phiếu thử và cẩm nang theo mục 5.4.
- [ ] Trước khi deploy BE của nhánh này ở nơi khác: chạy `V8__campaign_images.sql` trên CSDL đó, nếu không danh sách chiến dịch trả lỗi 500.
