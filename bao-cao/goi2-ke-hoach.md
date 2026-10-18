# Kế hoạch dự án

N02 · ĐT-E3 · N02-A Quản trị dự án, N02-B Chủ sản phẩm, N02-C Vận hành và chi phí, N02-D Phụ trách chất lượng, N02-E Phụ trách chất lượng 

## 1. Điều lệ dự án

### 1.1. Mục tiêu
Phát triển và triển khai thành công một cổng thông tin trực tuyến trong 9 tuần, cho phép tình nguyện viên đăng ký, điều phối viên quản lý thông tin dễ dàng và nhà tài trợ theo dõi được các số liệu tác động của chiến dịch.

### 1.2. Phạm vi sơ bộ
- **Trang đích:** Giới thiệu chiến dịch, cung cấp thông tin và nút kêu gọi hành động.
- **Hệ thống đăng ký:** Biểu mẫu thu thập thông tin tình nguyện viên.
- **Hệ thống quản trị:** Giao diện đơn giản dành cho Điều phối viên để cập nhật nội dung bài viết/hình ảnh và xuất danh sách tình nguyện viên (tệp Excel/CSV).
- **Trang số liệu:** Dashboard hiển thị tiến độ và các con số thống kê (số lượt đăng ký, số quỹ huy động, mốc thời gian) dành cho Nhà tài trợ.
- **Tài liệu chuyển giao:** Video hoặc cẩm nang hướng dẫn sử dụng không đòi hỏi kiến thức chuyên sâu về công nghệ thông tin.

### 1.3. Mốc chính

| Mốc | Thời gian | Kết quả dự kiến |
|---|---|---|
| Hoàn tất Sprint 0 | Cuối tuần 4 | Khung chạy được, README đã được thử, backlog và kế hoạch Sprint 1 |
| Hoàn tất Sprint 1 | Cuối tuần 6 | Luồng công bố chiến dịch và nhận đăng ký chạy được |
| Hoàn tất Sprint 2 | Cuối tuần 8 | Quản lý, duyệt và phân công tình nguyện viên |
| Hoàn tất Sprint 3 | Cuối tuần 10 | Báo cáo, thống kê và sản phẩm ổn định |
| Hoàn thiện bàn giao | Tuần 11–12 | Kiểm thử, hướng dẫn vận hành, backlog còn lại |
| Bàn giao cuối | Đầu tuần 13 | Gói 6 và sản phẩm cuối |

### 1.4. Trần ngân sách và trần token
- **Trần ngân sách:** 110.000.000 VNĐ. Phần lớn ngân sách tập trung vào thiết kế, tích hợp và triển khai. Tối thiểu hóa chi phí hạ tầng (hosting/domain) ở mức dưới 1.000.000 VNĐ/tháng.
- **Trần token:** 5.500.000 VNĐ (tương đương 5% trần ngân sách) / 100.000 API requests/tháng cho các dịch vụ Backend-as-a-Service (BaaS) và Database (như Supabase hoặc Firebase) thuộc gói miễn phí hoặc chi phí thấp.

### 1.5. Tiêu chí thành công đã làm rõ
- Cổng thông tin đi vào hoạt động ổn định và không gặp sự cố sập server trước hoặc trong ngày phát động chiến dịch.
- Điều phối viên (người không rành công nghệ) tự thay đổi được văn bản/hình ảnh và xuất được danh sách tình nguyện viên trong vòng dưới 3 phút mà không cần can thiệp mã nguồn.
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
Sử dụng mô hình Agile/Scrum kết hợp chiến lược Buy-vs-Build thiên về sử dụng các nền tảng BaaS (Backend-as-a-Service) hoặc Headless CMS (như WordPress API, Strapi, hoặc Supabase).

### 3.2. Căn cứ chọn
- **Ngân sách & Thời gian eo hẹp (110.000.000 VNĐ, 9 tuần):** Không đủ thời gian và tiền bạc để tự lập trình toàn bộ hệ thống từ đầu (từ database, authentication đến admin panel). Sử dụng BaaS/CMS có sẵn giúp cắt giảm khoảng 60% thời gian làm backend và admin panel, tập trung vào Frontend và trải nghiệm người dùng.
- **Yêu cầu của Điều phối viên:** Điều phối viên không rành công nghệ và không có nhân sự IT hỗ trợ sau chuyển giao. Một hệ thống CMS có sẵn giao diện quản trị trực quan là lựa chọn an toàn và khả thi nhất để họ tự vận hành.
- **Yêu cầu bảo trì:** Các giải pháp BaaS/Platform tự động xử lý các vấn đề về bảo mật và máy chủ, đáp ứng hoàn hảo tiêu chí "không có người vận hành chuyên trách".

## 4. Định nghĩa Hoàn thành

Để một tính năng hoặc một Sprint được coi là hoàn thành (Definition of Done), các tiêu chí sau phải được đáp ứng:
- Giao diện React phải kết nối thành công với API Java và cơ sở dữ liệu thật trên môi trường thử nghiệm bằng tài khoản/dữ liệu tổng hợp.
- Server backend phải thực hiện việc kiểm tra đầu vào, kiểm tra quyền và xác thực trạng thái.
- Phải có script migration, ràng buộc dữ liệu (constraint), hợp đồng lỗi rõ ràng và các ca kiểm thử tương ứng cho phần thay đổi.
- Các luồng đồng thời (như tranh chỗ ca tình nguyện) phải được kiểm chứng chạy bằng nhiều transaction/kết nối PostgreSQL với đồng bộ thời điểm.
- Không còn các lỗi nghiêm trọng đã biết như: làm vượt số chỗ quy định, mất đăng ký, sửa dữ liệu trái quy tắc hoặc làm lộ thông tin cá nhân.
- Mỗi thành viên phải làm việc trên nhánh riêng, qua review chéo và do con người merge sau khi kiểm tra. Chủ sản phẩm phải nghiệm thu bằng kết quả thực tế.
- Tài liệu README/API được cập nhật đầy đủ và có một lệnh kiểm thử in ra được số ca đạt/hỏng.

## 5. Kế hoạch Sprint 1

### 5.1. Mục tiêu Sprint 1
Nằm trong tuần 5 và tuần 6 của môn học, Sprint 1 tập trung vào luồng công bố đến nhận đăng ký. Hoàn thành các tính năng từ F01 đến F04 (từ quản lý tài khoản, tạo ca, công bố chiến dịch, đến đăng ký tranh chỗ và xuất danh sách cho điều phối).
- Các tính năng F01–F04 phải có hành vi chạy thật qua API Java và database.
- Hệ thống không để lộ dữ liệu nháp trái quyền.
- Vượt qua các ca kiểm thử trọng tâm (T01–T04, T08, T10–T11, T13).

### 5.2. Lộ trình thực hiện
- **Tuần 5:** Hoàn thiện module tài khoản (F01), ma trận quyền và quản lý chiến dịch (F02). Dựng module tra cứu (F03) trên API công khai và phát triển tính năng đăng ký (F04) dựa trên kết quả khung Sprint 0. Đồng thời định nghĩa các DTO, mã lỗi và cấu trúc dữ liệu dùng chung.
- **Tuần 6:** Tích hợp F03 vào F04 và hoàn thiện danh sách xuất XLSX cho điều phối viên. Kiểm thử các ca tranh chỗ, trùng lịch, lỗi nháp/IDOR và chuẩn bị một bản chạy được vào cuối sprint.

### 5.3. Hạng mục và phân công phụ trách

| Mã hạng mục | Hạng mục công việc | Mô tả và tiêu chí chấp nhận | Người phụ trách | Người review |
|---|---|---|---|---|
| F01 | Quản lý tài khoản và phân quyền | Quản lý phiên đăng nhập tình nguyện viên / điều phối viên, ma trận quyền và phân vai bảo mật | N02-A | N02-B |
| F02 | Quản lý chiến dịch và tạo ca | Tạo chiến dịch, quản lý ca đăng ký, công bố chiến dịch công khai | N02-C | N02-D |
| F03 | Tra cứu chiến dịch công khai | Trang chủ tìm kiếm chiến dịch, danh sách ca và thông tin chi tiết qua API | N02-D | N02-E |
| F04 | Đăng ký tranh chỗ và xuất danh sách | Ghi danh ca tình nguyện, kiểm soát tranh chỗ đồng thời qua DB constraint/transaction, xuất file XLSX cho điều phối viên | N02-E | N02-A |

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
