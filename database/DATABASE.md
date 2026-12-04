# Thiết kế cơ sở dữ liệu ĐT E3

PostgreSQL cho cổng thông tin chiến dịch tình nguyện mùa hè, hỗ trợ F01–F07. Schema gồm 11 bảng nghiệp vụ (bảng thứ 11 `campaign_images` thêm ở V8) và tham chiếu `auth.users` do Supabase quản lý. SQL tại `database/migrations/` là nguồn chính; `database/schema.sql` và `database/mock_data.sql` được sinh từ migration để dùng riêng với DB phát triển trống.

## Tài liệu làm căn cứ

| Nguồn | Nội dung áp dụng |
|---|---|
| thiết kế FR01 local (chưa phát hành cùng nhánh DB) | Ba vai trò, phạm vi điều phối theo chiến dịch và giữ điều phối viên chính cuối cùng; xác thực chuyển sang Supabase Auth theo kiến trúc nhóm |
| `Huong_dan_ThucHanh_DoAn_SE358_2026.docx`, mục XI, ĐT-E3 | Chiến dịch tình nguyện; persona điều phối viên, tình nguyện viên và nhà tài trợ; ngân sách 110 triệu đồng, 9 tuần, không có người vận hành chuyên trách |
| `SE358_Huong_dan_vao_kho_nhom_2026.docx`, README và quy trình kho | Làm trên nhánh riêng, review bằng PR; không sửa bộ kiểm tra môn học hoặc ghi vào hạ tầng thật |
| V1–V3, code và kiểm thử hiện có | Chiến dịch/hoạt động/ca, đăng ký/đổi/hủy, điểm danh, bản công bố và chống gửi lặp |

Tại lúc thực hiện, `origin/main` ở commit `61fe17b`; đã chạy `git pull --ff-only origin main`. `docs` chỉ có `FR01.md`, không có tài liệu đặc tả chi tiết F02–F07 khác. Vì vậy các quyết định dưới đây mô tả hợp đồng của bản tích hợp hiện tại, cần đối chiếu lại nếu nhóm bổ sung yêu cầu nghiệp vụ. Không tự thêm nghiệp vụ thu chi, nhà tài trợ, tin tức hoặc AI chỉ từ tên đề tài.

## Sơ đồ quan hệ

```mermaid
erDiagram
    auth_users ||--o| profiles : "danh tính Supabase Auth"
    profiles ||--o{ coordinator_assignments : "được phân công"
    campaigns ||--o{ coordinator_assignments : "phân công điều phối"
    profiles ||--o{ campaigns : "tạo chiến dịch"
    campaigns ||--o{ activities : "có hoạt động"
    campaigns ||--o{ shifts : "có ca"
    activities o|--o{ shifts : "ca thuộc hoạt động"
    profiles ||--o{ registrations : "đăng ký"
    shifts ||--o{ registrations : "nhận đăng ký"
    registrations ||--o| attendances : "điểm danh"
    registrations o|--o| registrations : "chuyển sang"
    campaigns ||--o{ report_snapshots : "công bố số liệu"
    profiles ||--o{ request_records : "gửi lệnh"
    profiles o|--o{ audit_logs : "thực hiện"
```

Sơ đồ là tổng quan. `coordinator_assignments.assigned_by` cũng tham chiếu `profiles`. Đăng ký còn hiệu lực bắt buộc có đúng một bản ghi điểm danh khi transaction kết thúc; lịch sử đã hủy/chuyển có thể không có bản điểm danh sau quy trình lưu trữ riêng. Mỗi hồ sơ phải liên kết với một người dùng Supabase Auth; trigger tạo hồ sơ từ Auth, kể cả backfill các người dùng có email đã tồn tại khi cài schema.

## Từ điển dữ liệu

Các khóa định danh dùng UUID. Thời điểm dùng `TIMESTAMPTZ`, ngày chiến dịch dùng `DATE`. Múi giờ nghiệp vụ để kiểm tra ngày ca là `Asia/Ho_Chi_Minh`. `created_at`/`updated_at` dùng thời điểm tuyệt đối `CURRENT_TIMESTAMP`; không chuyển sang giờ Việt Nam trước khi lưu.

| Bảng | Khóa và trường chính | Ràng buộc quan trọng |
|---|---|---|
| `profiles` | PK `id`; `email`, `full_name`, `phone`, `role`, `status`, thời điểm tạo/sửa | PK/FK tới `auth.users.id`; email đồng bộ từ Auth, chuẩn hóa lower/trim và duy nhất; tên không rỗng; ba vai trò và hai trạng thái |
| `coordinator_assignments` | PK `id`; FK `campaign_id`, `coordinator_id`, `assigned_by`; `created_at` | Duy nhất cặp chiến dịch/điều phối; chỉ gán cho coordinator đang hoạt động; người gán là hồ sơ có thật, quyền người gọi được API kiểm tra trước transaction |
| `campaigns` | PK `id`; `code`, `title`, `description`, `location`, `start_date`, `end_date`, `status`, `created_by`, `version`, thời điểm tạo/sửa | Mã duy nhất; ngày bắt đầu ≤ kết thúc; đổi ngày không được loại các ca hiện có ra ngoài chiến dịch |
| `activities` | PK `id`; FK `campaign_id`; `name`, `description`, `created_at` | Tên không rỗng; cặp `(id,campaign_id)` là khóa tham chiếu của ca |
| `shifts` | PK `id`; `campaign_id`, `activity_id`; tên/địa điểm; giờ bắt đầu/kết thúc, cửa sổ đăng ký, hạn đổi/hủy; sức chứa, trạng thái, lý do hủy, thời điểm chốt, version, thời điểm tạo/sửa | Hoạt động phải cùng chiến dịch; thời gian hợp lệ; ngày nằm trong chiến dịch; capacity > 0 và không giảm dưới số đăng ký hiệu lực; không đổi giờ khi đã có người |
| `registrations` | PK `id`; `shift_id`, `campaign_id`, `user_id`; `status`, `transferred_to_id`, `cancellation_reason`, version, thời điểm tạo/sửa | Ca phải cùng chiến dịch; một đăng ký hiệu lực/người/ca; không vượt sức chứa hoặc trùng lịch; đích chuyển cùng người/cùng chiến dịch/khác ca; không tự trỏ hoặc tạo chu trình |
| `attendances` | PK `id`; `registration_id`, `shift_id`, `user_id`; `status`, `reason`, version, thời điểm tạo/sửa | Unique đăng ký; bộ ba định danh phải khớp registration; không sửa/xóa khi đã chốt |
| `report_snapshots` | PK `id`; FK `campaign_id`; `schema_version`, `status`, `data_as_of`, `published_at`, `withdrawal_reason`, `payload`, version, thời điểm tạo/sửa | JSON object; tối đa một bản PUBLISHED/chiến dịch; công bố phải có ca chốt; thu hồi có lý do; số liệu đã công bố không bị ghi đè |
| `request_records` | PK `id`; FK `actor_id`; `request_key`, `action_type`, `target_id`, `payload_hash`, `response_status`, `response_body`, `created_at` | Unique actor/request_key; HTTP status hợp lệ; không ghi đè kết quả đã lưu |
| `audit_logs` | PK `id`; FK nullable `actor_id`; `action`, `target_type`, `target_id`, `details`, `created_at` | Nhật ký thêm mới, không sửa/xóa bằng DML thường; index theo thời điểm, đối tượng và người thực hiện |

`campaign_id` ở registration và `shift_id`/`user_id` ở attendance được giữ để tương thích API và hỗ trợ truy vấn. Đây là dữ liệu lặp có kiểm soát: khóa ngoại ghép bắt buộc chúng khớp bản ghi cha, thay vì chỉ dựa vào service.

## Quy tắc theo luồng

| Luồng | Bảo đảm ở DB | Bảo đảm ở backend |
|---|---|---|
| F01 | Hồ sơ liên kết Auth; không lưu mật khẩu; tự tạo VOLUNTEER; đồng bộ email; RLS và quyền bảng chặn truy cập trực tiếp từ client; phân công đúng vai và giữ primary cuối | Supabase Auth quản lý mật khẩu/phiên; BE xác minh JWT, status và quyền hiện hành; gán vai qua backend đáng tin cậy |
| F02 | Hoạt động/ca cùng chiến dịch; kiểm tra thời gian và ngày chiến dịch; không giảm capacity dưới số người; tự tăng version và cập nhật updated_at | Người được phép quản lý; expectedVersion; thao tác hủy ca và hủy đăng ký trong cùng transaction |
| F03 | Index truy vấn, quan hệ nhất quán | Chỉ đọc chiến dịch công khai, lọc ngày/còn chỗ và không trả dữ liệu cá nhân |
| F04 | Unique đăng ký hiệu lực, khóa hàng chống vượt chỗ, chặn đăng ký trùng lịch, một attendance cho đăng ký hiệu lực, kết quả request không bị ghi đè | Danh tính người gọi, Idempotency-Key, phát lại đúng lệnh, thông báo lỗi và xuất danh sách đúng phạm vi |
| F05 | Đích chuyển cùng người/chiến dịch; lịch sử không tái kích hoạt; kiểm tra cuối transaction cho phép thay thế ca cũ bằng ca mới bị trùng với chính ca cũ | Hạn đổi/hủy, chọn ca đích, transaction nguyên tử, khóa theo thứ tự |
| F06 | Chốt khi tất cả người còn hiệu lực đã điểm danh; cấm sửa điểm danh đã chốt; trạng thái hủy không được giữ đăng ký hiệu lực | Chỉ primary mở lại, lý do và audit; quyền theo chiến dịch; expectedVersion |
| F07 | Unique bản công khai hiện hành; trạng thái và thời điểm hợp lệ; giữ lịch sử công bố/thu hồi | Tính chỉ số theo định nghĩa, loại dữ liệu cá nhân khỏi payload, phạm vi quản lý và nội dung công khai |

Không coi trigger vai trò là cơ chế xác thực người gọi SQL. Frontend không truy vấn trực tiếp bảng nghiệp vụ; toàn bộ đọc/ghi đi qua backend dùng tài khoản kỹ thuật. Backend bắt buộc xác thực JWT và quyền hiện hành trước khi thực hiện lệnh đặc quyền. Chủ DB/superuser có thể thay schema, tắt trigger hoặc truncate; append-only ở đây bảo vệ DML thông thường, không phải bằng chứng chống sửa đổi bởi quản trị DB.

## Quyết định thiết kế cần nhóm biết

- Một hồ sơ chỉ có một vai trò hiện hành; primary có quyền toàn hệ thống, coordinator chỉ có chiến dịch được phân công.
- Khi đặt INACTIVE hoặc đổi khỏi vai coordinator, các phân công bị xóa; backend phải đọc quyền hiện hành, không dùng role trong metadata. Thao tác này không tự thu hồi JWT hoặc ban tài khoản Supabase Auth; backend cần kiểm tra quyền mỗi request. Lịch sử nghiệp vụ vẫn giữ.
- Không xóa dây chuyền chiến dịch/ca/đăng ký/điểm danh/bản công bố. Dùng trạng thái để hủy/thu hồi; chính sách lưu trữ hoặc xóa dữ liệu cá nhân cần một quy trình riêng khi có yêu cầu cụ thể.
- Mỗi lần chuyển tạo registration mới; bản cũ chuyển trạng thái và trỏ tới bản mới. Không sửa khóa người/ca/chiến dịch của registration cũ.
- Hai khoảng thời gian chỉ chạm nhau ở ranh giới được phép; điều kiện trùng là `startA < endB AND startB < endA`.
- Chốt ca sau khi đánh dấu đủ là quy tắc bản demo; chưa tự suy ra điều kiện phải đợi hết giờ ca từ tài liệu chung ĐT-E3. Mở lại điểm danh giữ trạng thái COMPLETED và không mở đăng ký trở lại.
- Một bản công bố là snapshot, không tự cập nhật theo điểm danh mới. Thu hồi không xóa số liệu cũ; công bố lại tạo bản mới.
- DB không tự gán actor của audit từ session HTTP. Quyền thực hiện, lý do mở lại và ghi nhận người thao tác do backend cung cấp.

## Migration và vận hành

| Migration | Vai trò |
|---|---|
| V1 | Cấu trúc ban đầu có sẵn trên Git |
| V2 | Giữ chỗ, seed được tách thành bước phát triển tùy chọn |
| V3 | Liên kết Supabase Auth, tạo hồ sơ, đồng bộ email và backfill |
| V4 | Khóa ngoại ghép, CHECK/unique/index, chính sách xóa, default thời gian và trigger version/updated_at |
| V5 | Các quy tắc nhiều bảng, khóa cạnh tranh, kiểm tra cuối transaction và bảo vệ lịch sử |
| V6 | RLS và quyền bảng/hàm: khóa Data API, chuẩn bị cho backend |
| V7 | Kiểm tra giờ mở và đóng đăng ký sau khi lấy khóa ca |
| V8 | Bảng `campaign_images`: một ảnh chiến dịch (JPEG/PNG/WebP, tối đa 1 MB), RLS như V6 (HM12 AC02) |

Nhánh DB đóng gói V1–V8 tại `database/migrations/`, độc lập với backend. Project mới dùng `schema.sql`. Project đã có đúng V1 với 42 constraint, 23 index và chưa có trigger ứng dụng/Auth dùng `upgrade_from_v1.sql`. Script kiểm tra bản nền trước khi thay đổi.

Với Supabase đã cài đến V6 bằng SQL Editor, chạy [migration V7](migrations/V7__registration_window_after_lock.sql) một lần. Với Supabase đã có V7, chạy [migration V8](migrations/V8__campaign_images.sql) một lần **trước** khi triển khai backend có tính năng lưu ảnh; thiếu bảng này thì danh sách chiến dịch trả lỗi 500. Backend mặc định tắt Flyway. Với môi trường do Flyway quản lý, V7 nằm trong `src/be/src/main/resources/db/migration/`.

Các bản nền khác cần kế hoạch chuyển đổi riêng. Không chạy đè schema, repair, clean hoặc xóa volume. Xem [hướng dẫn](README.md).

V4/V5 nâng cấp trong transaction. Nếu dữ liệu cũ mâu thuẫn, migration dừng và rollback; không tự xóa hoặc đoán dữ liệu đúng. Các thời điểm cũ không được cộng/trừ 7 giờ hàng loạt vì không thể biết timezone của phiên đã tạo chúng.

Luồng đăng ký và điểm danh phải nằm trong một transaction. Các constraint trigger được hoãn đến commit để một transaction có thể: tạo registration rồi attendance; chuyển đăng ký mới rồi kết thúc bản cũ; hoặc hủy ca rồi hủy các đăng ký. Có thể dùng `SET CONSTRAINTS ALL IMMEDIATE` sau khi đã hoàn thành các bước để kiểm sớm. Không thực hiện từng lệnh của các luồng này bằng autocommit tách rời.

## Sử dụng nhánh DB độc lập

Xem [README](README.md) để cài trên Supabase SQL Editor và đồng bộ schema từ `database/migrations/`. Không cần npm hoặc mã backend.

Bộ kiểm thử `database/tests/test_supabase.py` chạy PostgreSQL tạm với Auth schema/roles mô phỏng, kiểm tra liên kết danh tính, tạo hồ sơ, chống nâng quyền và chặn Data API trực tiếp. Không coi đây là kiểm thử dịch vụ Supabase Auth hoặc JWT thật.

## Tài liệu kỹ thuật tham khảo

- [PostgreSQL 16 Constraints](https://www.postgresql.org/docs/16/ddl-constraints.html): khóa ngoại ghép, unique/check, giới hạn CHECK khi liên quan nhiều hàng.
- [PostgreSQL 16 CREATE TRIGGER](https://www.postgresql.org/docs/16/sql-createtrigger.html): BEFORE/AFTER và constraint trigger hoãn đến cuối transaction.
- [PostgreSQL 16 Date and Time Functions](https://www.postgresql.org/docs/16/functions-datetime.html): CURRENT_TIMESTAMP, TIMESTAMPTZ và chuyển múi giờ.

- [Supabase User Management](https://supabase.com/docs/guides/auth/managing-user-data): bảng hồ sơ liên kết Auth và trigger tạo hồ sơ.
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security): policy, auth.uid và quyền truy cập.
