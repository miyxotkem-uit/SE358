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

**Kết luận:** trên `main` `3409a6e`, #7 AC02 đạt ở mức test tích hợp tự động và kiểm tay hai trình duyệt. Lỗi L-21 (người thua nhận 500) không còn tái hiện.

Ngày 20/11/2026 `main` đã lên `ff2bfb6`; từ `3409a6e` đến `ff2bfb6` không đổi `ParticipationService.java`, `ParticipationRepository.java` và `database/` (`git diff --stat` rỗng), nên kết quả trên vẫn áp dụng. Chưa chạy lại test trên `ff2bfb6`.

## Giới hạn

- Kiểm tay chưa ghi SHA của `main`, CSDL, tài khoản và ca đã dùng.
- Chỉ chạy lớp test này, chưa chạy toàn bộ test BE trên `3409a6e`.
- Test dùng MockMvc trong cùng tiến trình, không đi qua mạng hay Supabase thật.
