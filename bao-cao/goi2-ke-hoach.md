# Kế hoạch dự án

N02 · ĐT-E3 · N02-A Vận hành và chi phí, N02-B Chủ sản phẩm, N02-C Vận hành và chi phí, N02-D Phụ trách chất lượng, N02-E Phụ trách chất lượng + Quản trị dự án

## 1. Điều lệ dự án

### 1.1. Mục tiêu
Phát triển và triển khai thành công một cổng thông tin trực tuyến trong 9 tuần, cho phép tình nguyện viên đăng ký, điều phối viên quản lý thông tin dễ dàng và nhà tài trợ theo dõi được các số liệu tác động của chiến dịch.

### 1.2. Phạm vi sơ bộ
Hệ thống gồm 6 module và 7 tính năng trọng tâm (F01–F07) thuộc phạm vi sản phẩm khả thi tối thiểu (MVP):
- **M1 — Tài khoản & Phân quyền (F01):** Đăng ký, đăng nhập, khôi phục tài khoản qua email; phân quyền Điều phối viên chính, Điều phối viên thường và Tình nguyện viên; bảo vệ phiên qua JWT.
- **M2 — Quản lý Chiến dịch & Ca tình nguyện (F02):** Tạo, chỉnh sửa chiến dịch, hoạt động và các ca; quản lý trạng thái nháp (DRAFT), công bố (PUBLISHED), đóng nhận đăng ký và hủy ca kèm thông báo lý do.
- **M2 — Cổng tra cứu công khai (F03):** Trang chủ giới thiệu chiến dịch, xem thông tin chi tiết và bộ lọc ca theo ngày/tình trạng chỗ trống qua API công khai mà không đòi hỏi đăng nhập.
- **M3 — Đăng ký ca tình nguyện (F04):** Đăng ký giới hạn sức chứa, chống tranh chỗ đồng thời, kiểm tra xung đột trùng lịch; xuất danh sách tình nguyện viên ra file Excel/CSV cho điều phối viên.
- **M4 — Lịch cá nhân & Điều chỉnh ca (F05):** Tình nguyện viên xem lịch ca đã đăng ký, thực hiện đổi ca (trong cùng chiến dịch) và hủy ca theo thời hạn quy định.
- **M5 — Điểm danh theo ca (F06):** Điều phối viên ghi nhận điểm danh (có mặt / vắng), cập nhật kết quả có lưu lý do, chốt và mở lại điểm danh theo ca.
- **M6 — Báo cáo & Thống kê tác động (F07):** Dashboard trực quan hiển thị tiến độ và chỉ số (lượt đăng ký, tỷ lệ hoàn tất), tạo bản chụp số liệu (snapshot tĩnh), xuất file XLSX và công bố báo cáo cho Nhà tài trợ.
- **Tài liệu chuyển giao:** Video hoặc cẩm nang hướng dẫn sử dụng không đòi hỏi kiến thức IT chuyên sâu.

**Ranh giới ngoài phạm vi (Ngoài MVP):** Không triển khai quyên góp/thanh toán trực tuyến, chứng nhận điện tử, danh sách chờ tự động (waitlist), quét mã QR điểm danh, tin nhắn SMS/email marketing hàng loạt và ứng dụng di động riêng.

### 1.3. Mốc chính

| Mốc | Thời gian | Kết quả dự kiến |
|---|---|---|
| Hoàn tất Sprint 0 | Cuối tuần 4 | Khung chạy được (Spring Boot + React + Supabase), README đã được thử, backlog và kế hoạch Sprint 1 |
| Hoàn tất Sprint 1 | Cuối tuần 6 | Hoàn thành luồng F01–F04: công bố chiến dịch, nhận đăng ký tranh chỗ và xuất danh sách |
| Hoàn tất Sprint 2 | Cuối tuần 8 | Hoàn thành luồng F05–F07: đổi/hủy ca, điểm danh, tạo snapshot và công bố báo cáo |
| Hoàn tất Sprint 3 | Cuối tuần 10 | Ổn định toàn bộ F01–F07, chạy bộ hồi quy T01–T18, xử lý phiếu sự cố và diễn tập bàn giao |
| Hoàn thiện bàn giao | Tuần 11–12 | Kiểm thử tổng thể, hoàn thiện tài liệu và hướng dẫn vận hành cho người tiếp nhận |
| Bàn giao cuối | Đầu tuần 13 | Nghiệm thu Gói 6 và bàn giao sản phẩm cuối cùng |

### 1.4. Trần ngân sách và trần token
- **Trần ngân sách:** 110.000.000 VNĐ. Phần lớn ngân sách tập trung vào thiết kế, tích hợp và triển khai. Tối thiểu hóa chi phí hạ tầng (hosting/domain) ở mức dưới 1.000.000 VNĐ/tháng.
- **Trần token:** 100.000 API requests/tháng cho các dịch vụ backend as a service (BaaS) và Database (như Supabase hoặc Firebase) thuộc gói miễn phí/giá rẻ (nằm trong định mức trần 5% tương đương 5.500.000 VNĐ).

### 1.5. Tiêu chí thành công đã làm rõ
- Cổng thông tin đi vào hoạt động ổn định và không gặp sự cố sập server trước hoặc trong ngày phát động.
- Điều phối viên (người không rành công nghệ) tự thay đổi được text/hình ảnh và xuất được danh sách TNV trong vòng dưới 3 phút mà không cần can thiệp code.
- Chi phí duy trì hạ tầng sau khi dự án kết thúc không vượt quá mức ngân sách phi lợi nhuận cho phép (đã định tuyến dùng các dịch vụ miễn phí hoặc chi phí cực thấp).

## 2. Các bên liên quan

### 2.1. Danh sách các bên liên quan
- **Chủ sản phẩm / Giảng viên** (Quyền lực Cao, Quan tâm Cao): Người quyết định xét duyệt phạm vi dự án, nghiệm thu sản phẩm cuối cùng và đánh giá quá trình làm việc.
- **Điều phối viên chính / Điều phối viên** (Quyền lực Cao, Quan tâm Cao): Nhóm người trực tiếp sử dụng hệ thống để tạo chiến dịch, quản lý ca đăng ký, duyệt điểm danh, xuất danh sách và công bố báo cáo số liệu.
- **Tình nguyện viên** (Quyền lực Thấp, Quan tâm Cao): Người dùng cuối thao tác đăng ký tài khoản, tìm kiếm chiến dịch, ghi danh vào các ca, theo dõi và hủy/đổi lịch cá nhân.
- **Nhà tài trợ** (Quyền lực Vừa, Quan tâm Thấp/Vừa): Những người truy cập cổng thông tin để xem báo cáo thống kê, tỷ lệ hoàn tất và các số liệu chiến dịch đã được công bố.
- **Người tiếp nhận vận hành** (Quyền lực Vừa, Quan tâm Cao): Cá nhân hoặc đội ngũ (không chuyên IT) sẽ nhận bàn giao hệ thống và duy trì các công việc quản trị sau khi dự án kết thúc.
- **Nhóm phát triển** (Quyền lực Vừa, Quan tâm Cao): Những thành viên trực tiếp thực thi mã nguồn, kiểm thử, tích hợp các module quản lý chiến dịch và triển khai hệ thống.

### 2.2. Ma trận Quyền lực – Quan tâm

| Quyền lực \ Quan tâm | Quan tâm Thấp / Vừa | Quan tâm Cao |
|---|---|---|
| **Quyền lực Cao** | *(Không có)* | Chủ sản phẩm / Giảng viên<br>Điều phối viên chính / Điều phối viên |
| **Quyền lực Vừa** | Nhà tài trợ | Người tiếp nhận vận hành<br>Nhóm phát triển |
| **Quyền lực Thấp** | *(Không có)* | Tình nguyện viên |

## 3. Cách tiếp cận

### 3.1. Cách tiếp cận đã chọn
Sử dụng mô hình Agile/Scrum kết hợp chiến lược Buy-vs-Build:
- **Tận dụng nền tảng có sẵn (Buy):** Sử dụng Supabase PostgreSQL và Supabase Auth (xác thực email, khôi phục tài khoản qua SMTP) để giảm thiểu công sức xây dựng hạ tầng cơ sở dữ liệu và quản lý người dùng cơ bản.
- **Tự phát triển theo nghiệp vụ lõi (Build):** Xây dựng REST API backend bằng Java (Spring Boot) để kiểm soát chặt chẽ toàn bộ logic nghiệp vụ, ma trận quyền theo profile/chiến dịch, kiểm soát giao dịch (transaction) với thứ tự khóa nghiêm ngặt `profile → campaign → shift → registration` chống deadlock, kiểm soát tranh chỗ và chống gửi lặp bằng `Idempotency-Key`. Giao diện phía client xây dựng bằng React + TypeScript + Vite.

### 3.2. Căn cứ chọn
- **Ngân sách & Thời gian eo hẹp (110 triệu, 9 tuần):** Không đủ thời gian và tiền bạc để tự code toàn bộ hệ thống từ đầu. Tận dụng BaaS/DB có sẵn giúp cắt giảm 60% thời gian làm hạ tầng dữ liệu và admin panel, cho phép nhóm tập trung vào Frontend (Trải nghiệm người dùng) và xử lý tranh chấp nghiệp vụ trên Java API.
- **Yêu cầu của Điều phối viên:** Không rành công nghệ và không có IT hỗ trợ sau chuyển giao. Hệ thống có sẵn giao diện trực quan, thao tác xuất danh sách rõ ràng là lựa chọn an toàn và khả thi nhất để họ tự vận hành.
- **Bảo trì & Toàn vẹn dữ liệu:** Tự động hóa kiểm tra dữ liệu và bảo mật phiên, đồng thời các quy tắc tranh chỗ được khóa chặt ở tầng DB, đáp ứng hoàn hảo tiêu chí "không có người vận hành chuyên trách".

## 4. Định nghĩa Hoàn thành

Để một tính năng hoặc một Sprint được coi là hoàn thành (Definition of Done), các tiêu chí sau phải được đáp ứng:
- Giao diện React phải kết nối thành công với API Java và database thật trên môi trường thử nghiệm bằng tài khoản/dữ liệu tổng hợp.
- Server backend phải thực hiện việc kiểm tra đầu vào, kiểm tra quyền và xác thực trạng thái.
- Phải có migration (Flyway), constraint, hợp đồng lỗi rõ ràng và các ca kiểm thử tương ứng cho phần thay đổi.
- Cơ chế chống gửi lặp: Các thao tác ghi nhạy cảm (đăng ký, đổi ca, điểm danh) phải hỗ trợ `Idempotency-Key` và bảng `RequestRecord` để tránh tạo trùng khi mạng gián đoạn.
- Các luồng đồng thời (như tranh chỗ ca tình nguyện) phải được kiểm chứng chạy bằng nhiều transaction/kết nối PostgreSQL với đồng bộ thời điểm.
- Không còn các lỗi nghiêm trọng đã biết: làm vượt số chỗ, mất đăng ký, sửa dữ liệu trái quy tắc hoặc làm lộ dữ liệu cá nhân (PII), lỗi IDOR.
- Mỗi thành viên phải làm việc trên nhánh riêng, qua review chéo và do con người merge sau khi kiểm tra. Chủ sản phẩm phải nghiệm thu bằng kết quả thực tế.
- Tài liệu README/API được cập nhật đầy đủ và có một lệnh kiểm thử in ra được số ca đạt/hỏng.

## 5. Kế hoạch Sprint 1

### 5.1. Lộ trình ba sprint phát triển
- **Sprint 1 (Tuần 5–6):** Triển khai F01–F04: Từ tài khoản, tạo ca, công bố chiến dịch đến đăng ký tranh chỗ và xuất danh sách cho điều phối.
- **Sprint 2 (Tuần 7–8):** Triển khai F05–F07: Đổi/hủy ca, điểm danh theo ca, tạo snapshot và công bố báo cáo số liệu chiến dịch.
- **Sprint 3 (Tuần 9–10):** Ổn định toàn bộ F01–F07, chạy bộ hồi quy T01–T18, xử lý phiếu sự cố và kiểm chứng bàn giao.

### 5.2. Mục tiêu và kế hoạch chi tiết Sprint 1
Nằm trong tuần 5 và tuần 6 của môn học, Sprint 1 tập trung vào luồng công bố đến nhận đăng ký:
- **Phạm vi đề xuất:** Hoàn thành các tính năng từ F01 đến F04.
- **Kế hoạch Tuần 5:** Hoàn thiện module tài khoản (F01), ma trận quyền và quản lý chiến dịch (F02). Dựng module tra cứu (F03) trên API công khai và phát triển tính năng đăng ký (F04) dựa trên kết quả khung Sprint 0. Định nghĩa các DTO/lỗi và dữ liệu dùng chung.
- **Kế hoạch Tuần 6:** Tích hợp F03 vào F04 và hoàn thiện danh sách xuất XLSX cho điều phối viên. Kiểm thử các ca tranh chỗ, trùng lịch, lỗi nháp/IDOR và chuẩn bị một bản chạy được vào cuối sprint.
- **Tiêu chí mục tiêu:** Các tính năng F01–F04 phải có hành vi chạy thật qua API Java/DB. Hệ thống không lộ dữ liệu nháp trái quyền và vượt qua các ca kiểm thử trọng tâm (T01–T04, T08, T10–T11, T13).

### 5.3. Phân vai và phân công hạng mục

Phân vai thành viên nhóm N02:

| Mã thành viên | Tài khoản GitHub | Vai trò đảm nhiệm |
|---|---|---|
| N02-A | innguyen | Vận hành và chi phí |
| N02-B | nha-blip | Chủ sản phẩm |
| N02-C | PeterBrr | Vận hành và chi phí |
| N02-D | akdark2xx6 | Phụ trách chất lượng |
| N02-E | miyxotkem | Phụ trách chất lượng + Quản trị dự án |

Phân công các hạng mục trong Sprint 1:

| Mã hạng mục | Tên hạng mục | Mô tả và tiêu chí chấp nhận | Người phụ trách | Người review |
|---|---|---|---|---|
| F01 | Quản lý tài khoản và phân quyền | Quản lý phiên đăng nhập tình nguyện viên / điều phối viên, ma trận quyền và phân vai bảo mật | N02-A | N02-B |
| F02 | Quản lý chiến dịch và tạo ca | Tạo chiến dịch, quản lý ca đăng ký, xuất bản công bố chiến dịch | N02-C | N02-D |
| F03 | Tra cứu chiến dịch công khai | Trang chủ tìm kiếm chiến dịch, danh sách ca và thông tin chi tiết qua API | N02-D | N02-E |
| F04 | Đăng ký tranh chỗ và xuất danh sách | Ghi danh ca tình nguyện, kiểm soát tranh chỗ đồng thời qua DB lock/transaction, xuất file XLSX cho điều phối | N02-E | N02-A |

## 6. Bằng chứng Sprint 0

- **Khung chạy được:**
  - *Frontend:* Ứng dụng React + TypeScript + Vite + Tailwind CSS với các luồng công khai và tình nguyện viên (mock fixtures). Chạy bằng lệnh `cd frontend && npm install && npm run dev` tại `http://localhost:5173`.
  - *Backend & Cơ sở dữ liệu:* Khung Spring Boot 3 + Java 17 + PostgreSQL, thiết lập qua Docker Compose. Chạy bằng `docker-compose up -d` và `./mvnw spring-boot:run`.
  - *Kiểm thử tự động:* Bộ kiểm thử tích hợp chạy bằng lệnh `node --experimental-strip-types --test src/features/registrations/volunteer-store.test.ts` trong thư mục `frontend`, kết quả 17/17 ca đạt (0 lỗi).
- **PR và nhánh liên quan:**
  - Nhánh frontend: `feat/public-volunteer-integration` (commit `b6bd0f7`), `feat/frontend-setup`.
  - Nhánh backend: `be/ha-tang` (commit `85d353d`).
- **Thử nghiệm độc lập:**
  - Thành viên nhóm ngoài `N01-A` đã thử nghiệm clone kho, làm theo hướng dẫn trong `README.md`, khởi chạy thành công môi trường trên máy cục bộ và kiểm tra phản hồi từ giao diện và API.

## Phụ lục. Đặc tả dịch vụ giả lập

*(Không áp dụng: Đề tài ĐT-E3 là đề tài loại E theo quy định môn học, không sử dụng dịch vụ giả lập bên thứ ba loại A).*
