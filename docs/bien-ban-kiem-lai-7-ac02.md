# Biên bản kiểm lại #7 AC02 trên `main`

| Mục | Nội dung |
|---|---|
| Việc | TL-03 (Gói 4): kiểm lại #7 HM6 AC02, giành chỗ cuối (ca kiểm thử T01, HM6-05) |
| Người kiểm | N02-B (tác tử chạy lệnh, người kiểm đọc kết quả) |
| Ngày | 18/11/2026 |
| Mã nguồn | `origin/main` `3409a6e` (đã gồm PR #45 sửa L-21/#44), worktree sạch, tách khỏi nhánh làm việc |
| Môi trường | Windows 11, OpenJDK 21.0.12.1, PostgreSQL nhúng (zonky `embedded-postgres` 2.2.2), không dùng CSDL thật hay CSDL dev |

## Tiêu chí

- **Cho trước:** ca còn đúng 1 chỗ; hai TNV ACTIVE cùng gửi đăng ký.
- **Khi:** hai yêu cầu đến gần như cùng lúc.
- **Thì:** đúng một yêu cầu `confirmed`; yêu cầu còn lại nhận `rejected` mã `FULL` (không phải HTTP 500); số đăng ký không vượt sức chứa.

## Cách kiểm

Chạy `RegistrationRaceIntegrationTest` từ `src/be`:

```
mvnw.cmd -Dtest=RegistrationRaceIntegrationTest -Dtest.supabaseSchema=true -Dnet.bytebuddy.experimental=true -Dcommons-lang3.version=3.18.0 test
```

Tham số `commons-lang3` chỉ để PostgreSQL nhúng khởi động được (cùng lệnh trong `log-tac-tu/PR-45.md`). Chạy thiếu tham số này thì test lỗi lúc nạp ngữ cảnh (`NoSuchMethodError` ở `commons-compress`), không phải lỗi nghiệp vụ.

Test gồm 6 vòng. Mỗi vòng tạo một ca sức chứa 1, hai luồng chờ cùng một chốt rồi gửi `POST /api/v1/registrations` với hai TNV và hai Idempotency-Key khác nhau. Mỗi vòng kiểm:

1. Cả hai phản hồi HTTP 200; kết quả là đúng một `confirmed` và một `rejected:FULL`.
2. Ca có đúng 1 đăng ký CONFIRMED.
3. Bên thua gửi lại cùng Idempotency-Key: phát lại `FULL`, ca vẫn chỉ 1 đăng ký và 1 Attendance.

## Kết quả

| Kiểm tra | Kết quả |
|---|---|
| `RegistrationRaceIntegrationTest.lastSeatRaceReturnsFullInsteadOfServerError` | **Đạt**: Tests run 1, Failures 0, Errors 0, Skipped 0 (1,2 s; cả lớp 17,2 s) |

### Kiểm tay trên giao diện

N02-B tự kiểm tay và báo kết quả; tác tử không quan sát lần chạy này.

| Mục | Nội dung |
|---|---|
| Cách làm | Hai trình duyệt, hai tài khoản TNV cùng bấm xác nhận đăng ký một ca còn 1 chỗ |
| Ngày | 20/11/2026 |
| BE | Chạy từ `main` (SHA chưa ghi) |
| Số lần thử | 2 |
| Kết quả | **Đạt** cả 2 lần: một bên `confirmed`, bên còn lại `rejected` mã `FULL`; không có lỗi 500 |
| CSDL, tài khoản, ca | Chưa ghi |

Bấm tay ở hai trình duyệt thường lệch nhau hàng trăm ms nên hai yêu cầu có thể đến tuần tự, chưa chắc là tranh chỗ thật. Vì vậy chạy thêm lần gửi đồng thời dưới đây.

### Gửi đồng thời qua API trên CSDL dev

| Mục | Nội dung |
|---|---|
| Ngày | 20/11/2026, 10:56 (+07) |
| BE | `main` `ff2bfb6` (worktree sạch), cổng 8081, CSDL dev theo `.env.local` |
| Tài khoản | Hai TNV ACTIVE khác nhau (token lấy từ phiên đăng nhập trên trình duyệt) |
| Ca | Chiến dịch `KT44105426`; ca `KT-T01-A` (`b3baf8f8…`) và `KT-T01-B` (`01d55622…`), sức chứa 1, do ĐPV chính tạo qua API ngay trước khi thử, trạng thái trước khi thử `OPEN` |
| Cách làm | Mỗi ca: hai lệnh `curl` `POST /api/v1/registrations` chạy song song (`&` rồi `wait`), mỗi TNV một Idempotency-Key |

| Lần | Ca | TNV 1 | TNV 2 |
|---|---|---|---|
| 1 | `KT-T01-A` | HTTP 200 `confirmed` | HTTP 200 `rejected` `FULL` "Ca đã đủ số lượng tình nguyện viên." |
| 2 | `KT-T01-B` | HTTP 200 `confirmed` | HTTP 200 `rejected` `FULL` "Ca đã đủ số lượng tình nguyện viên." |

Phản hồi `confirmed` có `confirmedCount: 1` bằng `capacity: 1`. Không có lỗi 500.

Bản ghi tạo ra trên CSDL dev (để dọn sau): ca `b3baf8f8-31fc-4897-bed8-375ebc765d85`, `01d55622-5c63-4d66-a957-12affde19e42`; đăng ký `a8a54681-d0f9-4223-8a52-84efff130595`, `851afdd9-e48b-40c6-86f1-797df8af28c4`.

**Kết luận:** #7 AC02 đạt trên `main`: test tích hợp tự động (`3409a6e`) và gửi đồng thời qua API trên CSDL dev (`ff2bfb6`, 2/2 lần). Lỗi L-21 (người thua nhận 500) không còn tái hiện.

Ngày 20/11/2026 `main` đã lên `ff2bfb6`; từ `3409a6e` đến `ff2bfb6` không đổi `ParticipationService.java`, `ParticipationRepository.java` và `database/` (`git diff --stat` rỗng), nên kết quả trên vẫn áp dụng. Chưa chạy lại test trên `ff2bfb6`.

### Kiểm lại khi review (22/11/2026)

N02-A chạy lại độc lập khi review PR #56; kết quả lấy từ comment review của N02-A, N02-B không quan sát lượt chạy này.

| Mục | Nội dung |
|---|---|
| Người chạy | N02-A (dùng tác tử Codex) |
| Mã nguồn | `main` `a4b0339` |
| Kiểm tra | `RegistrationRaceIntegrationTest` |
| Kết quả | **Đạt**: 1 test, 0 lỗi, 0 bỏ qua, gồm 6 vòng tranh chỗ. Mỗi vòng đúng một đăng ký `confirmed`, bên còn lại `FULL`, không có 500; gửi lại cùng Idempotency-Key của bên thua vẫn trả `FULL`, không thêm đăng ký hay Attendance |
| Không chạy lại | Lượt gửi đồng thời trên CSDL dev |

## Giới hạn

- Kiểm tay hai trình duyệt chưa ghi SHA của `main`, CSDL, tài khoản và ca đã dùng.
- Cả 2 lần gửi đồng thời, TNV 1 đều thắng; chưa thử đảo thứ tự gửi. Không đo được hai yêu cầu có thực sự chồng nhau ở máy chủ hay không.
- Chỉ chạy lớp test này, chưa chạy toàn bộ test BE trên `3409a6e`.
- Test dùng MockMvc trong cùng tiến trình, không đi qua mạng hay Supabase thật.
