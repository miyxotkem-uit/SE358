# Phiếu thử nghiệm thu #13 · AC01 (máy sạch) và AC02 (tác vụ dưới 3 phút)

Hai AC này chỉ đạt khi có người thật làm và người thật ghi kết quả. Tác tử và thành viên viết tài liệu không đứng tên người thử. Có thể làm cả hai trong **một buổi**, cùng một người thử, trước **05/12/2026** (mốc QĐ-04; nghiệm thu 06/12).

Vai trò trong buổi thử:

| Vai trò | Ai | Việc |
|---|---|---|
| Người thử | Một người **ngoài nhóm N02**, chưa từng chạy kho này, không chuyên IT càng tốt cho AC02 | Chỉ đọc README/cẩm nang, tự thao tác |
| Người bấm giờ | Một thành viên N02, **không phải** người thử | Bấm giờ, ghi chỗ vướng, không chỉ tay |
| Người chuẩn bị | N02-E | Chốt commit, chuẩn bị máy, ghi kết quả vào kho |

Ghi người thử bằng **mã** (ví dụ `TN-01`, hoặc mã nhóm/thành viên nếu là sinh viên lớp khác như `N05-B`). Không ghi họ tên, MSSV, email hay số điện thoại vào kho.

---

## 0. Việc nhóm phải chốt trước buổi thử

| # | Việc | Ai | Ghi chú |
|---|---|---|---|
| 0.1 | Chọn **môi trường AC02**: (a) chế độ mock trên máy người thử, hoặc (b) Supabase thật với tài khoản điều phối viên | Nhóm, N02-C | Hiện chưa có project Supabase (hồ sơ mục 1). Nếu chọn (a), ghi rõ "đo trên mock" trong nhật ký và nên hỏi giảng viên có chấp nhận không |
| 0.2 | Chốt cách ghi **"sửa ảnh"**: hệ thống chỉ xem trước ảnh, chưa lưu (cẩm nang mục 3, backlog dòng 5) | Nhóm | Đề xuất ghi AC02 "đạt một phần" cho ý sửa ảnh, không ghi "đạt" trọn vẹn |
| 0.3 | README đã bỏ câu cũ "Tại mốc Sprint 0… trang khung tĩnh" và có mục "Dùng thử khu điều phối không cần Supabase (chế độ mock)" (03/12/2026). Đọc lại một lượt trước buổi thử | N02-E | Commit ứng viên phải chứa bản README này |
| 0.4 | Chốt **commit ứng viên**: commit đầu nhánh PR #74 (hoặc `main` sau khi merge) tại thời điểm thử | N02-E | Ghi 7 ký tự đầu SHA vào cả hai bảng |
| 0.5 | Hẹn người thử và người bấm giờ, chọn máy | N02-E | Máy mượn hoặc máy ảo; xem điều kiện máy sạch ở mục 1.1 |

---

## 1. AC01 · Chạy hệ thống trên máy sạch trong 30 phút

### 1.1 Điều kiện máy sạch (theo README "Yêu cầu máy sạch")

- **Được cài sẵn, không tính giờ:** Git; Docker Desktop đã bật và ở trạng thái *Engine running*; Node.js `20.19+` hoặc `22.12+` kèm npm; trình duyệt.
- **Phải chưa có:** thư mục kho `se358-N02`, `node_modules`, tệp `.env`/`.env.local` của kho, image Docker của dự án (`docker image ls` không có image backend của kho), dữ liệu volume cũ.
- Mạng ổn định (lần đầu tải image Docker và gói npm).
- Các cổng `5436`, `8080`, `5173` đang trống.

### 1.2 Cách đo

- **T0:** người thử bắt đầu gõ lệnh `git clone`.
- **T1:** cả hai điều sau đúng:
  1. `curl http://localhost:8080/api/v1/public/campaigns` trả HTTP 200 kèm JSON chiến dịch;
  2. trình duyệt mở được `http://localhost:5173` và trang `/dang-nhap`.
- **Đạt:** `T1 − T0 ≤ 30 phút`, người thử chỉ làm theo README.
- Người bấm giờ **không** gợi ý. Nếu người thử bế tắc quá 5 phút ở một bước, được phép chỉ, nhưng phải ghi "có hỗ trợ ở bước …" vào cột Phản hồi.

### 1.3 Các bước người thử làm (theo README)

1. `git clone <địa chỉ kho>` rồi `cd se358-N02`.
2. `docker compose up -d --build`, sau đó `docker compose ps`: postgres *healthy*, backend *running*.
3. `curl http://localhost:8080/api/v1/public/campaigns`.
4. `npm --prefix src/fe ci`, `npm --prefix src/fe run lint`, `npm run fe:build`.
5. `npm run dev`, mở `http://localhost:5173`.

### 1.4 Ghi kết quả

Điền một dòng vào bảng **"Thử trên máy sạch"** trong `README.md`:

| Cột | Ghi gì |
|---|---|
| Ngày | `dd/mm/2026` |
| Commit | 7 ký tự đầu SHA ứng viên (mục 0.4) |
| Mã người thử | Mã theo quy ước ở đầu phiếu |
| Thời gian | Số phút, ví dụ `21 phút`; ghi kèm thời điểm từng bước nếu có |
| Phản hồi | Chỗ vướng, lỗi gặp, có hỗ trợ không; hệ điều hành và phiên bản Node/Docker |

Không đạt (quá 30 phút hoặc không chạy được) vẫn ghi lại đúng như vậy, sửa README theo phản hồi, rồi thử lại với người khác hoặc máy khác và ghi thêm dòng mới. Không xóa dòng cũ.

---

## 2. AC02 · Sửa nội dung, ảnh và xuất danh sách dưới 3 phút

### 2.1 Chuẩn bị (người chuẩn bị làm, không tính giờ)

Nếu nhóm chọn **chế độ mock** ở mục 0.1:

1. Tạo tệp `src/fe/.env.local` với ba dòng (tệp này đã bị `.gitignore` bỏ qua):
   ```
   VITE_AUTH_MODE=mock
   VITE_USE_MOCK=true
   VITE_PERMISSION_MODE=mock
   ```
2. Chạy `npm run dev` (chế độ mock **chỉ chạy ở dev**, không chạy trên bản build).
3. Mở `http://localhost:5173/dang-nhap`, bấm **Tài khoản thử nghiệm (mock)**, chọn tài khoản **điều phối viên chính** (`primary@…`) hoặc **điều phối viên** (`coordinator@…`); mật khẩu chung hiện ngay trong khối đó. Bấm **Đăng nhập**.
4. Mở sẵn `http://localhost:5173/dieu-phoi/chien-dich`.
   *Lưu ý:* ở chế độ mock, trang chủ `/` vẫn hiện nút **Đăng nhập** dù đã đăng nhập (đã thấy khi chạy thử ngày 03/12, chưa tìm nguyên nhân), nên **bắt đầu đo từ trang danh sách chiến dịch** như cẩm nang mục 6.
5. Mở cẩm nang (`docs/ban-giao/cam-nang-dieu-phoi-vien.md`) ở cửa sổ bên cạnh, mục 2–5; chuẩn bị sẵn một tệp ảnh bất kỳ trên Desktop.

Nếu nhóm chọn **Supabase thật**: N02-C cung cấp hệ thống đã cấu hình và một tài khoản `COORDINATOR` đã được phân công vào một chiến dịch có ít nhất 1 đăng ký; người thử đăng nhập sẵn và đứng ở `/dieu-phoi/chien-dich`.

Dữ liệu mock dùng cho phiên đo:

| Việc | Dữ liệu |
|---|---|
| Sửa nội dung | Chiến dịch **Mùa hè yêu thương tại Trà Vinh** (`TV2027`, đang Nháp, sửa được mọi trường) |
| Xuất danh sách | Chiến dịch **Cần Giờ** → **Ca tình nguyện** → **Danh sách đăng ký** → ô **Phạm vi** chọn **Ca sáng trồng cây** (3 đăng ký). Nếu để "Tất cả ca" sẽ báo vượt giới hạn 200 hàng: đây là hành vi đúng, không phải lỗi |

Dữ liệu mock nằm trong bộ nhớ trình duyệt; tải lại trang có thể đưa dữ liệu về ban đầu. Mỗi lần đo nên bắt đầu sau khi tải lại trang danh sách.

### 2.2 Cách đo

- **T_start:** người thử bấm vào ô tìm hoặc thẻ chiến dịch đầu tiên trên trang `/dieu-phoi/chien-dich`.
- **Thao tác trong thời gian đo** (theo cẩm nang):
  1. Mở chiến dịch Trà Vinh → **Chỉnh sửa thông tin** → sửa **Mô tả chiến dịch** (dán mẫu ở cẩm nang mục 5) → **Lưu thay đổi**.
  2. Vào lại **Chỉnh sửa thông tin** → khối **Ảnh chiến dịch** → chọn tệp ảnh → thấy ảnh xem trước và dòng "Đã chọn: …" → **Hủy thay đổi** (ảnh không được lưu, xem mục 0.2).
  3. Mở chiến dịch Cần Giờ → **Ca tình nguyện** → **Danh sách đăng ký** → chọn một ca → **Xuất .xlsx**.
- **T_end:** trình duyệt tải xong tệp `dang-ky_<mã>_<thời điểm>.xlsx`.
- **Đạt:** `T_end − T_start < 180 giây`, không sửa mã, không cần quyền quản trị nền tảng.
- Người bấm giờ không chỉ tay; nếu người thử phải hỏi, ghi lại câu hỏi và vẫn tính giờ.

Tham khảo (không phải số nghiệm thu): ngày 03/12/2026 tác tử chạy tự động đúng chuỗi trên ở chế độ mock mất khoảng 7 giây máy và tải được tệp `.xlsx` 18 KB, tức là luồng thao tác chạy thông, không có bước bị chặn. Người thật đọc cẩm nang sẽ chậm hơn nhiều; đó mới là con số cần ghi.

### 2.3 Ghi kết quả

Điền một dòng vào **"Nhật ký đo thao tác"** ở cuối cẩm nang (mục 6):

| Cột | Ghi gì |
|---|---|
| Ngày | `dd/mm/2026` |
| Commit | Cùng SHA ứng viên với AC01 |
| Mã người thử | Mã ở đầu phiếu |
| Mã người bấm giờ | Mã thành viên N02, ví dụ `N02-B` |
| Thời gian (giây) | `T_end − T_start` |
| Đạt/Không | `Đạt` nếu < 180 giây. Ghi kèm: môi trường (mock hay Supabase) và "sửa ảnh: chỉ xem trước" |

Nên đo **2–3 lượt** (lượt đầu người thử còn lạ giao diện); ghi mọi lượt, lấy lượt đầu làm số chính vì sát với lần tiếp nhận thật.

---

## 3. Sau buổi thử

1. N02-E đẩy hai bảng đã điền lên PR #74, cập nhật bảng "Còn thiếu" trong mô tả PR.
2. Nếu README hoặc cẩm nang phải sửa theo phản hồi, sửa trong cùng PR và ghi vào cột Phản hồi rằng đã sửa.
3. Cập nhật `docs/ban-giao/ho-so-ban-giao.md` mục 8 (đối chiếu hoàn thành) và `backlog-con-lai.md` dòng 2.
4. Khi AC01–AC05 đều có bằng chứng, đổi PR #74 sang `Đóng #13`, chuyển ra khỏi nháp và nhờ review.
