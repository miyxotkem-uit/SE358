# Kế hoạch dự án

N02 · ĐT-E3 Cổng thông tin cho chiến dịch tình nguyện mùa hè · N02-A Vận hành và chi phí, Quản trị dự án Sprint 1 (Gói 3); N02-B Chủ sản phẩm, Quản trị dự án Sprint 2 (Gói 4); N02-C Vận hành và chi phí, Quản trị dự án Sprint 3 (Gói 5); N02-D Phụ trách chất lượng; N02-E Phụ trách chất lượng và Quản trị dự án Gói 2 (Sprint 0).

## 1. Điều lệ dự án

### 1.1. Mục tiêu

Trong 9 tuần trước ngày phát động, đưa vào hoạt động một cổng thông tin để điều phối viên công bố chiến dịch và ca, tình nguyện viên tự đăng ký đúng chỗ, nhà tài trợ xem số liệu đã công bố; sau khi nhóm rút, người không rành công nghệ vẫn tự vận hành các tác vụ thường ngày.

### 1.2. Phạm vi sơ bộ

Bảy tính năng người dùng thấy được (trong khoảng 5–8 của môn học), chia 6 module:

| Mã | Module | Tính năng |
|---|---|---|
| F01 | M1 Tài khoản | Đăng ký, đăng nhập, xác minh email; phân quyền điều phối chính, điều phối viên, tình nguyện viên |
| F02 | M2 Chiến dịch | Tạo/sửa chiến dịch, hoạt động, ca; trạng thái nháp → công bố → đóng; hủy ca có lý do |
| F03 | M2 Cổng công khai | Tra cứu chiến dịch/ca, lọc theo ngày và tình trạng còn chỗ, không cần đăng nhập |
| F04 | M3 Đăng ký | Đăng ký ca giới hạn sức chứa, chống tranh chỗ đồng thời và trùng lịch; điều phối xem/xuất danh sách |
| F05 | M4 Lịch cá nhân | Xem lịch, đổi ca trong cùng chiến dịch, hủy trước hạn |
| F06 | M5 Điểm danh | Ghi có mặt/vắng, sửa có lý do, chốt và mở lại theo ca |
| F07 | M6 Báo cáo | Chỉ số chiến dịch, snapshot, xuất XLSX, công bố cho nhà tài trợ |

Phần có độ phức tạp thật là F04: nhiều người tranh chỗ cuối cùng, một người đăng ký hai ca trùng giờ, gửi lặp khi mất mạng. Sản phẩm chuyển giao kèm cẩm nang hoặc video cho người không chuyên IT.

Ngoài phạm vi: quyên góp/thanh toán trực tuyến, chứng nhận điện tử, danh sách chờ, điểm danh QR, SMS/email hàng loạt, ứng dụng di động, tuyển chọn nhiều vòng.

### 1.3. Mốc chính

| Mốc | Thời gian | Kết quả | Hạng mục |
|---|---|---|---|
| Sprint 0 | Tuần 3–4 | Khung FE/BE/DB chạy được, README đã có người ngoài thử, backlog và kế hoạch Sprint 1 | #1 |
| Sprint 1 | Tuần 5–6 | F01–F04 lõi: tài khoản, chiến dịch/ca, tra cứu, đăng ký giữ chỗ an toàn | #2–#7 |
| Sprint 2 | Tuần 7–8 | Xuất danh sách đăng ký, F05–F07 | #8–#11 |
| Sprint 3 | Tuần 9–10 | Hồi quy F01–F07, xử lý review chéo và phiếu sự cố | #12 |
| Hoàn thiện | Tuần 11–12 | README bàn giao, cẩm nang, backlog còn lại | #13 |
| Bàn giao | Đầu tuần 13 | Gói 6 | — |

Ngày phát động thực tế của chiến dịch chưa được xác nhận; khi có, nhóm ánh xạ lại đường găng và ghi vào Sổ NKQĐ.

### 1.4. Trần ngân sách và trần token

- **Trần ngân sách đề tài:** 110.000.000 đ. Chi phí phát triển tính theo AC = giờ công × 150.000 đ + token/API thật + hạ tầng thật.
- **Trần công cụ AI và token phát triển:** 5% × 110.000.000 đ = **5.500.000 đ** cho cả dự án. Chi phí thực ghi ở dòng "Token (đồng)" của từng PR và tổng hợp từ Sổ Ước lượng; công cụ bậc miễn phí ghi 0 đ. Công cụ đang dùng: Claude Code qua gói Claude Pro (trả phí), Antigravity.
  - **Claude Pro:** để lập kế hoạch, tạm ước tính năng lực 10 yêu cầu Claude Code trong một cửa sổ 5 giờ; đây là giả định dự trù của nhóm, chưa đo trên tài khoản và không phải hạn mức được nhà cung cấp bảo đảm. Theo [tài liệu chính thức của Claude](https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan), Pro có hạn mức theo cửa sổ 5 giờ và theo tuần, dùng chung giữa Claude và Claude Code. Không quy đổi thành hạn mức cố định mỗi ngày; điều chỉnh kế hoạch theo mức sử dụng thực tế trong Settings → Usage. Khi hết hạn mức, chờ đặt lại hoặc chuyển sang công việc thủ công.
  - **Antigravity:** miễn phí
- **Chi phí vận hành sau bàn giao** (tách khỏi trần token): mục tiêu dưới 1.000.000 đ/tháng. Phương án cơ sở Render Starter (7 USD) + Supabase Pro (25 USD) = 32 USD/tháng, khoảng 832.000 đ với tỷ giá giả định 26.000 đ/USD (giá tra ngày 19/10/2026), chưa gồm tên miền và phí phát sinh. Chỉ thuê sau khi đạt kiểm thử; chưa phát sinh chi phí hạ tầng.

### 1.5. Tiêu chí thành công đã làm rõ

Định nghĩa thành công của đề bài là "chiến dịch chạy được và người không rành công nghệ vẫn tự vận hành được sau khi nhóm rút". Nhóm đo bằng:

| # | Tiêu chí | Cách đo | Ngưỡng |
|---|---|---|---|
| S1 | Chiến dịch chạy được | Luồng công bố → tra cứu → đăng ký → điểm danh → báo cáo chạy trên bản phát hành bằng dữ liệu tổng hợp | Đủ F01–F07; tối thiểu 4 tính năng có hành vi thật ở Gói 6 |
| S2 | Không sai chỗ | Ca T01 (hai người tranh chỗ cuối) và T02 (một người đăng ký hai ca trùng giờ) | 0 trường hợp vượt sức chứa hoặc trùng lịch |
| S3 | Người không chuyên tự vận hành | Người tiếp nhận làm theo cẩm nang: sửa nội dung chiến dịch, xuất danh sách | Mỗi tác vụ dưới 3 phút, không sửa mã, không cần quyền quản trị nền tảng |
| S4 | Chi phí duy trì thấp | Tổng hóa đơn tháng của phương án được chọn | Dưới 1.000.000 đ/tháng |

## 2. Các bên liên quan

| Bên liên quan | Quyền lực | Quan tâm | Điều họ cần | Cách làm việc |
|---|---|---|---|---|
| Giảng viên | Cao | Cao | Quy trình đúng, bằng chứng thật | Nộp đúng thẻ, hỏi tại TH1/TH2 |
| Chủ sản phẩm (N02-B) | Cao | Cao | Ưu tiên backlog, nghiệm thu theo tiêu chí | Chốt cam kết đầu sprint, nghiệm thu từng hạng mục |
| Điều phối viên chiến dịch (persona) | Cao | Cao | Ít thời gian, không rành công nghệ: tạo ca, xem/xuất danh sách nhanh | Thử giao diện từ Sprint 1, thử cẩm nang ở Sprint 3 |
| Tình nguyện viên (persona) | Thấp | Cao | Tìm ca, đăng ký chắc chắn có chỗ, đổi/hủy dễ | Kiểm thử luồng đăng ký và F05 |
| Nhà tài trợ (persona) | Trung bình | Thấp | Xem số liệu tác động đã công bố, không cần tài khoản | Thông báo khi có báo cáo F07 |
| Người tiếp nhận vận hành | Trung bình | Cao | Tự làm tác vụ thường ngày, biết đầu mối khi sự cố | Diễn tập bàn giao tuần 11–12 |
| Nhóm review chéo (nhóm liền sau trong cụm) | Thấp | Trung bình | Đọc được mã và tài liệu | Cấp quyền đọc, trả lời từng phát hiện ở Gói 5 |

**Ma trận quyền lực – quan tâm**

| | Quan tâm thấp | Quan tâm cao |
|---|---|---|
| **Quyền lực cao** | Giữ hài lòng: — | Quản lý chặt: Giảng viên, Chủ sản phẩm, Điều phối viên |
| **Quyền lực thấp–trung bình** | Theo dõi: Nhà tài trợ, Nhóm review chéo | Thông báo đầy đủ: Tình nguyện viên, Người tiếp nhận vận hành |

## 3. Cách tiếp cận

**Quy trình:** Scrum, ba sprint hai tuần. Chọn cách thích ứng vì một số quy tắc nghiệp vụ (hạn đổi/hủy, ma trận quyền, định nghĩa chỉ số) chưa chốt và còn ba đợt phiếu sự cố có thể đổi phạm vi; làm F04 sớm ở Sprint 1 để lộ rủi ro lõi trước.

**Giải pháp kỹ thuật:** cân nhắc ba phương án theo ba ràng buộc của E3 (tiền ít, phải chạy trước ngày phát động, không có người vận hành chuyên trách).

| Phương án | Được | Mất | Kết luận |
|---|---|---|---|
| A. CMS/biểu mẫu có sẵn (WordPress + plugin, Google Forms + Sheets) | Rẻ, nhanh, giao diện quản trị sẵn | Không bảo đảm chống vượt chỗ/trùng lịch khi đăng ký đồng thời; quyền theo chiến dịch và điểm danh phải vá bằng plugin | Loại: không đáp ứng F04 |
| B. Supabase thuần, frontend gọi thẳng DB/RPC với RLS | Ít mã, chi phí thấp | Quy tắc khóa, chống gửi lặp nằm trong hàm SQL/RLS, khó kiểm thử tự động; RLS sai là lộ dữ liệu cá nhân | Loại |
| C. Mua dịch vụ quản lý cho DB/Auth, tự xây API nghiệp vụ | Không tự xây mật khẩu/phiên; nghiệp vụ F04 nằm trong transaction kiểm thử được | Thêm chi phí hosting Java (khoảng 7 USD/tháng) và một thành phần phải bàn giao | **Chọn** |

Phương án C: React + TypeScript + Vite (giao diện) → Java 21 + Spring Boot REST API (quyền, trạng thái, transaction, Idempotency-Key) → PostgreSQL trên Supabase, Supabase Auth cho đăng nhập; Flyway quản lý schema. Căn cứ: dịch vụ quản lý giảm việc vận hành cho người tiếp nhận; khóa và constraint của PostgreSQL trong một transaction bảo vệ chỗ kể cả khi chạy nhiều tiến trình; kiểm thử được bằng JUnit/Testcontainers. Rủi ro còn lại là ai giữ tài khoản và thanh toán sau bàn giao, được theo dõi trong sổ rủi ro Gói 4.

## 4. Định nghĩa Hoàn thành

Một hạng mục chỉ được đóng khi đạt đủ:

| # | Điều kiện | Cách kiểm |
|---|---|---|
| D1 | Đạt mọi tiêu chí Cho trước – Khi – Thì của hạng mục | Chủ sản phẩm chạy thử từng tiêu chí trước khi đóng Issue |
| D2 | Giao diện gọi API Java và PostgreSQL thật trên môi trường thử, dữ liệu tổng hợp; mock không thay tích hợp | Người review chạy theo README |
| D3 | Backend kiểm đầu vào, quyền và trạng thái; lỗi trả mã rõ ràng | Có ca kiểm thử cho truy cập trái quyền và đầu vào sai |
| D4 | Thay đổi schema qua migration Flyway; có constraint tương ứng | Migration chạy được trên DB rỗng |
| D5 | Lệnh ghi nhạy cảm (đăng ký, đổi ca, điểm danh) dùng Idempotency-Key; luồng tranh chỗ kiểm bằng nhiều kết nối PostgreSQL đồng thời | Ca T01–T03 đạt |
| D6 | Không còn lỗi đã biết làm vượt chỗ, mất đăng ký, sửa dữ liệu đã chốt trái quy tắc hoặc lộ dữ liệu cá nhân | Không có Issue lỗi mức nghiêm trọng đang mở cho hạng mục |
| D7 | Làm trên nhánh riêng; PR theo mẫu có ba thông tin, `Đóng #`, số liệu thực tế và log tác tử; `kiem-pr` đạt | Kiểm tra tự động trên PR |
| D8 | Thành viên khác người điều khiển đọc diff, chạy thử và duyệt; con người merge | Lịch sử duyệt trên PR |
| D9 | README và một lệnh kiểm thử in số ca đạt/hỏng được cập nhật | Người review chạy lệnh |

## 5. Kế hoạch Sprint 1

**Mục tiêu (tuần 5–6):** điều phối viên tạo và công bố ca, tình nguyện viên tra cứu và đăng ký được ca có giới hạn chỗ an toàn, chạy thật qua API Java và PostgreSQL.

| Thứ tự | Hạng mục | Ước lượng thấp/khả năng nhất/cao (giờ) | Phụ trách | Review |
|---|---|---|---|---|
| 1 | #2 HM1 Đăng ký và đăng nhập (F01) | 3 / 5 / 8 | N02-A | N02-B |
| 2 | #3 HM2 Phân quyền tình nguyện viên và điều phối viên (F01) | 4 / 6 / 10 | N02-A | N02-B |
| 3 | #4 HM3 Quản lý chiến dịch và hoạt động (F02) | 4 / 6 / 9 | N02-E | N02-D |
| 4 | #5 HM4 Quản lý và công bố ca hoạt động (F02) | 4 / 6 / 10 | N02-E | N02-D |
| 5 | #6 HM5 Tra cứu và lọc cơ hội tình nguyện (F03) | 3 / 5 / 7 | N02-D | N02-E |
| 6 | #7 HM6 Đăng ký ca và xác nhận chỗ an toàn (F04) | 6 / 9 / 14 | N02-E | N02-A |
| | **Tổng** | **24 / 37 / 58** | | |

Thứ tự ưu tiên theo phụ thuộc: F01 (danh tính, quyền) → F02 (chiến dịch, ca) → F03 → F04. F04 là rủi ro lớn nhất nên thử tranh chỗ ngay từ tuần 5 trên dữ liệu tổng hợp, không chờ xong giao diện F03. Xuất danh sách đăng ký (#8) để Sprint 2.

- **Tuần 5:** #2, #3 và #4 xong trước giữa tuần để mở đường cho #5; chạy phiếu sự cố đợt 1 ngay khi có mã đợt.
- **Tuần 6:** #6, #7; kiểm T01–T04, T08, T10–T11, T13; bản chạy được cuối sprint, nghiệm thu, retro.

Một phần mã HM1–HM6 đã được làm trước (PR #15–#20) rồi được gỡ khỏi `main` ở PR #22 để nộp Gói 2 trước; mã còn ở nhánh `archive/sprint1-before-goi2`. Trong Sprint 1, mỗi hạng mục được tích hợp lại qua PR mới, review và nghiệm thu theo Mục 4.

Quản trị dự án luân phiên: Sprint 1 (Gói 3) N02-A; Sprint 2 (Gói 4) N02-B; Sprint 3 (Gói 5) N02-C. N02-E phụ trách Quản trị dự án Gói 2 (Sprint 0).

## 6. Bằng chứng Sprint 0

- **Khung chạy được:** PR #14 (Set up, đóng #1) dựng monorepo `src/fe` (React + TypeScript + Vite + Tailwind CSS), `src/be` (Java 21, Spring Boot 3.3, Flyway) và `docker-compose.yml` (PostgreSQL 16 + backend); PR #24 hoàn thiện `README.md`, dữ liệu mẫu và tài liệu Gói 2. Cây tệp trên `main` hiện trùng mốc Sprint 0 `61fe17b` (log [`log-tac-tu/PR-22.md`](../log-tac-tu/PR-22.md), [`log-tac-tu/PR-24.md`](../log-tac-tu/PR-24.md)).
- **Lệnh chạy theo README:** `docker compose up -d --build` (PostgreSQL cổng `5436`, Backend API cổng `8080`), `curl http://localhost:8080/api/v1/public/campaigns`, `npm --prefix src/fe ci`, `npm --prefix src/fe run lint`, `npm run fe:build` và `npm run dev` (giao diện tại `http://localhost:5173`).
- **Kết quả kiểm trong nhóm và chạy thử README (`N02-D`, ngày 01/11/2026):** bắt đầu từ commit `2279acc` (bản `README.md` đầu tiên của nhóm ghép trên nền `main` `69e2bf7`) với volume rỗng (`docker compose down -v`):

| Lần chạy | `docker compose up -d --build` | `GET http://localhost:8080/api/v1/public/campaigns` | Frontend `npm ci` + `lint` + `fe:build` + `dev` |
|---|---|---|---|
| 1. Bản đầu `2279acc` (trên nền `main` `69e2bf7`) | **Không đạt**: container `summer-campaign-backend` rơi vào vòng lặp `Restarting (1)`, Postgres báo lỗi khi nạp `mock_data.sql` | **Không gọi được**: Backend dừng ngay sau khi khởi chạy Flyway V2 | **Đạt**: `lint` và `fe:build` đạt (`exit 0`), `http://localhost:5173` lên HTTP 200 |
| 2. Bản sau khi sửa lỗi (PR #24) | **Đạt**: `summer-campaign-postgres` `Up (healthy)` ở cổng `5436`, Flyway chạy xong V1 & V2, `summer-campaign-backend` `Up` ở cổng `8080` | **Đạt (HTTP 200)**: trả về JSON 2 chiến dịch đã công bố (`TSMT-2026`, `MHX-2026`) | **Đạt**: `lint` và `fe:build` đạt (`exit 0`), `http://localhost:5173` hiển thị trang khung `"Cổng thông tin tình nguyện"` |

  - **Các vướng mắc phát hiện khi chạy thử bản đầu (`2279acc`):**
    1. *Chưa bật Docker Engine:* chạy `docker compose` khi Docker Desktop chưa khởi động xong báo lỗi `open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified`.
    2. *Lỗi cú pháp UUID trong dữ liệu mẫu:* `src/be/src/main/resources/db/migration/V2__seed_mock_data.sql` và `database/mock_data.sql` dùng mã UUID bắt đầu bằng `s0000000-...` (bảng `shifts`) và `r0000000-...` (bảng `registrations`, `attendances`). Do `s` và `r` không thuộc hệ thập lục phân (`0-9`, `a-f`), PostgreSQL và Flyway V2 ném ngoại lệ `PSQLException: ERROR: invalid input syntax for type uuid: "s0000000-0000-0000-0000-000000000001"`, làm container `summer-campaign-backend` khởi động lại liên tục.
    3. *Hành vi đường dẫn gốc Backend và trang khung Frontend:* mở trực tiếp `http://localhost:8080/` trên trình duyệt trả về `HTTP 500` (`No static resource .`) vì Backend chỉ phục vụ `/api/v1/...`; giao diện tại `http://localhost:5173` ở mốc Sprint 0 là trang khung tĩnh (`Cổng thông tin tình nguyện` với hai nút `Xem chiến dịch` và `Đăng nhập`), chưa nối luồng gọi `/api/`.
    4. *Rà soát tự động `kiem_goi.py` và tài liệu CSDL:* `V2__seed_mock_data.sql`, `database/mock_data.sql` và `.env.example` chứa email mẫu đuôi `@uit.edu.vn`/cấu hình thừa bị `scripts/kiem_goi.py` chặn; `database/README.md` chứa liên kết tệp cục bộ hỏng (`file:///c:/Users/...`) và tên bảng cũ.
  - **Cách xử lý trong PR #24:**
    1. Chuẩn hóa tiền tố UUID `s0000000` → `f0000000` và `r0000000` → `e0000000`, đồng thời đổi toàn bộ email mẫu sang `@example.com` trong cả `V2__seed_mock_data.sql` và `database/mock_data.sql`; rút gọn `.env.example` chỉ giữ biến dùng thật.
    2. Cập nhật `README.md` bổ sung lưu ý bật Docker Desktop, giải thích rõ hành vi `HTTP 500` tại `/` so với `GET /api/v1/public/campaigns`, bổ sung bảng các endpoint API hiện có ở khung Sprint 0 và lệnh `docker compose down -v && docker compose up -d --build` khi cần tạo lại volume.
    3. Cập nhật `database/README.md` khớp đúng 10 bảng của `database/schema.sql` và xoá các liên kết cục bộ hỏng.
  - **Chạy thử khung bằng tác tử (chưa phải người ngoài nhóm, ngày 01/11/2026):** máy Windows có Docker Desktop, Java 21, Node.js 24.4.1, bắt đầu từ volume rỗng. Cổng 8080 của máy này bị IIS chiếm nên backend được ánh xạ tạm sang cổng 18080 bằng tệp override ngoài kho. Với bản sửa UUID: `docker compose up -d --build` xong sau 71 giây, Flyway lên phiên bản 2, `GET /api/v1/public/campaigns` trả HTTP 200 với 2 chiến dịch (DB có 3 chiến dịch, 3 ca, 5 hồ sơ; API công khai chỉ trả chiến dịch đã công bố); `npm --prefix src/fe ci`, `npm --prefix src/fe run build` đạt; `GET http://localhost:5173/` trả HTTP 200. Nhật ký lệnh: [`bao-cao/hinh/goi2-chay-thu-20261101.txt`](hinh/goi2-chay-thu-20261101.txt).
  - **Kiểm thử giao diện trên trình duyệt (ngày 01/11/2026, Vite dev server cổng 5173):** dùng Playwright 1.64.1 điều khiển Microsoft Edge 156 (headless), ở hai cỡ màn hình 1280×800 và 375×812. Cả hai cỡ đều đạt 6/6 kiểm tra: trang tải HTTP 200, tiêu đề "Cổng thông tin tình nguyện" hiển thị, hai nút "Xem chiến dịch" và "Đăng nhập" hiển thị, không cuộn ngang, không có lỗi console hay lỗi mạng. Nhật ký: [`goi2-kiem-thu-giao-dien-20261101.txt`](hinh/goi2-kiem-thu-giao-dien-20261101.txt); ảnh chụp: [`desktop`](hinh/goi2-giao-dien-desktop-20261101.png), [`mobile`](hinh/goi2-giao-dien-mobile-20261101.png). Kịch bản kiểm thử chạy một lần, không nằm trong kho.
- **Kiểm thử tự động:** tại mốc Sprint 0 kiểm tra bằng `npm --prefix src/fe run lint` (0 lỗi) và `npm run fe:build` (thành công); từ Sprint 1 mỗi hạng mục bổ sung ca kiểm thử JUnit/Testcontainers chạy bằng `mvn -f src/be/pom.xml test` theo D9.
- **Người ngoài nhóm thử README:** `N01-A` chạy thử độc lập theo `README.md` ngày `01/11/2026` trên máy sạch. Ở lần chạy đầu trên bản `README.md` chưa chỉnh (`2279acc`), người thử gặp đúng hai vướng mắc là lỗi kết nối pipe khi Docker Desktop chưa khởi chạy xong và container `summer-campaign-backend` khởi động lại liên tục do lỗi UUID `s000.../r000...` trong dữ liệu seed cùng thắc mắc khi mở `http://localhost:8080/` báo `HTTP 500`. Sau khi nhóm cập nhật bản sửa ở PR #24 và hướng dẫn chạy lại từ volume rỗng (`docker compose down -v && docker compose up -d --build`), người thử hoàn tất toàn bộ quy trình trong khoảng 6 phút: `summer-campaign-postgres` (`healthy`, cổng `5436`) và `summer-campaign-backend` (`running`, cổng `8080`) lên xanh, `curl http://localhost:8080/api/v1/public/campaigns` trả về `HTTP 200` với 2 chiến dịch công khai, và `npm --prefix src/fe ci && npm run dev` mở được giao diện cổng thông tin tại `http://localhost:5173`.

## Phụ lục. Đặc tả dịch vụ giả lập

Không áp dụng: ĐT-E3 thuộc loại E, không có dịch vụ giả lập bên thứ ba.
