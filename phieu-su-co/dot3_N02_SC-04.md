# Phiếu sự cố đã sinh — SC-04 · Nhà cung cấp tăng giá

| Ô | Nội dung |
|---|---|
| Nhóm | N02 (cụm 1, vị trí 2) |
| Đề tài | ĐT-E3 |
| Đợt | 3 |
| Mã đợt | G5FVZ3 |
| Ngày chạy | 2026-12-02 · người chạy N02-C |
| Commit kho mã | bdf7113fa169aad01ddb9edd890fb7928536187a (main) |
| Mã phiếu | SC-04 · theo ma trận: SC-04 · đổi theo đề tài: không; người chạy xác nhận thông báo lớp ngày 02/12/2026 rằng đợt 3 không nhóm nào có bảng đổi |

## Tình huống khung (nguyên văn)

Dịch vụ bên thứ ba mà dự án phụ thuộc (lưu trữ đám mây, dịch vụ gửi tin, API mô hình AI) thông báo tăng giá gấp đôi từ tháng sau.

## Tình huống may đo

Trong tình huống mô phỏng ngày 02/12/2026, bên cung cấp Supabase gửi thông báo giả định tới N02-C: giá dịch vụ tăng đúng gấp đôi (×2) từ tháng sau, tức 01/01/2027. Cổng thông tin chiến dịch tình nguyện mùa hè đang phụ thuộc Supabase cho F01 đăng ký, đăng nhập và cơ sở dữ liệu của F01–F07. Theo dự toán mục 1.4 Kế hoạch dự án, Supabase Pro từ 25 USD/tháng thành 50 USD/tháng; đây là giá dự toán chịu cú sốc giả định, chưa phải hóa đơn. N02-A phụ trách F01 theo Sổ Ước lượng. Khoản vận hành cơ sở gồm Render và Supabase tăng từ 832.000 lên 1.482.000 đồng/tháng, vượt mục tiêu dưới 1.000.000 đồng/tháng của nhóm.

## Tham số cố định

- Giá dịch vụ tăng đúng **gấp đôi** (×2) từ tháng sau.

## Số liệu

- Bảng tra `.se358/01a_danh_muc_phieu.md`, dòng ĐT-E3: trần ngân sách 110 triệu đồng; ô khoản chi ghi nguyên văn "Đề tài buộc cân nhắc giữa tự làm và dùng dịch vụ có sẵn; gói ràng buộc không nêu đơn giá." Ô không chỉ định tên dịch vụ và cũng không phải dấu "—". Phiên công khai cách hiểu áp dụng quy tắc danh sách dịch vụ mà kho đang gọi và ô 1; cần giảng viên xác nhận cách áp dụng cho dòng E3 này. Không tự nhận bảng tra chỉ định Supabase.
- Dịch vụ được xác định: **Supabase**, gộp DB/Auth thành một nhà cung cấp. Chứng cứ tại main: `src/fe/package.json` có `@supabase/supabase-js`; `src/fe/.env.example` có `VITE_SUPABASE_URL`; `src/fe/src/features/auth/composition.ts` gọi `createClient`; `src/be/src/main/resources/application.yml` có issuer/JWKS Supabase; `src/be/.env.example` có cấu hình Auth. Đây là phụ thuộc mã nguồn, không chứng minh gói thuê và trạng thái hạ tầng thật.
- Chi phí cơ sở dùng cho mô phỏng = **25 USD/tháng**, Supabase Pro · nguồn: `bao-cao/goi2-ke-hoach.md` mục 1.4, dự toán tra ngày 19/10/2026. Tỷ giá giả định của kế hoạch 26.000 đồng/USD; quy đổi = 25 × 26.000 = **650.000 đồng/tháng**.
- Chi phí mới giả định = 2 × 25 = **50 USD/tháng** = 50 × 26.000 = **1.300.000 đồng/tháng**. Chênh = 1.300.000 − 650.000 = **650.000 đồng/tháng**.
- Ngày chạy 02/12/2026 → tháng sau là **01/2027**; lấy đầu tháng **01/01/2027** làm mốc hiệu lực giả định. Không khẳng định Supabase thật đã thông báo tăng giá, không đổi thành hiệu lực ngay.
- Tổng vận hành cơ sở trước tăng = (Render Starter 7 + Supabase Pro 25) × 26.000 = **832.000 đồng/tháng**; sau tăng = (7 + 2 × 25) × 26.000 = **1.482.000 đồng/tháng**. Render giữ 7 USD = **182.000 đồng/tháng**, không nhân đôi Render. Nguồn: Kế hoạch mục 1.4. Mức mới cao hơn mốc 1.000.000 đồng/tháng **482.000 đồng/tháng**, chưa gồm tên miền và phí phát sinh; chưa đạt S4 "Dưới 1.000.000 đ/tháng" tại mục 1.5.
- Các số 25/7 USD và tỷ giá 26.000 là **dự toán có ngày nguồn**, không phải giá kiểm lại ngày chạy, hóa đơn hay AC. Kế hoạch ghi chỉ thuê sau khi đạt kiểm thử và chưa phát sinh hạ tầng ở thời điểm lập. Không đủ dữ liệu hóa đơn/gói thuê thực đến 02/12/2026; không suy chi thực hiện tại bằng 0 hoặc 650.000 đồng.
- F01 và phụ trách **N02-A**: Kế hoạch mục 1.2; Sổ Ước lượng cục bộ sinh ngày 01/12/2026, #2/#3 có `phu_trach=N02-A`; không suy từ tác giả commit. Ràng buộc E3 không có người vận hành chuyên trách sau bàn giao: DOCX gốc, bảng nguồn 282/dòng ĐT-E3 trong bản trích xuất.

## Giá trị trung gian để kiểm lại

- g = 2; cụm = floor((2 − 1) / 5) + 1 = **1**; vị trí nhóm = ((2 − 1) mod 5) + 1 = **2**. Ma trận vị trí 2/đợt 3 → **SC-04**; không đổi theo xác nhận thông báo lớp của người chạy. ĐT-E3 không phải ngoại lệ ĐT-B4.
- K = **N02-G5FVZ3**. S = 78 + 48 + 50 + 45 + 71 + 53 + 70 + 86 + 90 + 51 = **642**; kiểm độc lập bằng `sum(map(ord,'N02-G5FVZ3'))` cũng **642**.
- Ô 1: S_1 = 642 + 1 = **643**. Danh sách đầy đủ dịch vụ bên thứ ba mà cấu hình/phụ thuộc và mã gọi dịch vụ tại main chứng minh được, xếp chữ cái: **1. Supabase (DB/Auth)**. **n = 1**, không cần băm để chọn; kiểm công thức vẫn cho (643 mod 1) + 1 = **1** → **Supabase**.
- Render xuất hiện trong dự toán hosting, không được đưa vào danh sách dịch vụ đang được mã gọi chỉ từ dự toán. PostgreSQL Docker cục bộ không là nhà cung cấp bên thứ ba. `auth.resend` là phương thức Supabase gửi lại xác minh, không chứng minh gọi nhà cung cấp Resend độc lập. Không thấy Cloudflare/API mô hình AI trong các cấu hình/phụ thuộc gọi dịch vụ tại main đã đọc; công cụ tác tử phát triển không là dịch vụ do sản phẩm gọi.

## Việc nhóm phải làm

Ghi thành một mục Sổ NKQĐ gồm bốn phần:
1. Phân tích tác động có số liệu trên phạm vi, tiến độ, chi phí và chất lượng; nhận định như "ảnh hưởng nhiều" không được chấp nhận.
2. Ba phương án khác nhau về bản chất, mỗi phương án nêu làm gì, tốn thêm bao nhiêu, được gì, mất gì.
3. Phương án chọn và người quyết định.
4. Cái phải đánh đổi khi chọn phương án đó, kể cả đường cơ sở bị thay đổi.
Như mọi mục Sổ NKQĐ, trường "Kết quả thực tế" điền ở gói sau.

## Điều nhóm phải chứng minh

Tính lại tổng chi phí sở hữu; so chi phí chuyển nhà cung cấp với chi phí ở lại.

## Gói nộp

Gói 5 (cuối tuần 10), trước **23:59 ngày 13/12/2026** theo thông báo lớp do người chạy xác nhận · nộp kèm phiếu này, `log-tac-tu/phieu-dot3.md`, mục Sổ NKQĐ xử lý SC-04. Hạn nộp không thay đổi theo mốc tăng giá 01/2027.

## Chỗ không đủ dữ liệu hoặc chờ giảng viên xác nhận

- Cách áp dụng chọn dịch vụ cho dòng E3 không có tên dịch vụ nhưng cũng không ghi "—"; đã công khai diễn giải, cần giảng viên xác nhận nếu yêu cầu khác. Không đổi mã SC-04.
- Không đủ dữ liệu hóa đơn, gói thuê, giá hợp đồng, lượng sử dụng và phí vượt mức thực tế đến ngày chạy trong Kế hoạch, Sổ NKQĐ, Sổ Ước lượng và bộ đầu vào đã lọc. Giá thực trả hiện tại chưa xác định; chỉ tính cú sốc trên dự toán cơ sở có nguồn.
- Không đủ dữ liệu chi phí chuyển đổi, kiểm thử lại, gián đoạn và công vận hành phương án thay thế; nhóm ước lượng có căn cứ ở phần xử lý, không coi chênh lệch thuê bao là toàn bộ TCO.
- Ngày phát động thực chưa xác nhận trong Kế hoạch mục 1.3. Sổ chính thức có sẵn gần nhất là artifact 15/11/2026; bản sinh cục bộ ngày 01/12 là nguồn bổ sung, không phải artifact Actions mới.
