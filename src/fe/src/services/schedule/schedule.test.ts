import assert from "node:assert/strict";
import test from "node:test";
import { createApiConfig } from "../config.ts";
import { createApiClient } from "../http/client.ts";
import {
  decodeCampaignShifts,
  decodeCancelReceipt,
  decodeMyRegistrations,
} from "./decode.ts";
import { formatShiftRange } from "../../features/schedule/format.ts";
import { createHttpScheduleService } from "./http.ts";
import { createMockScheduleRepository, scheduleMockIds } from "./mock.ts";

test("HM8 decoder đọc đúng CONFIRMED/TRANSFERRED/CANCELLED kèm liên kết nguồn–đích và lý do hủy", () => {
  const rows = decodeMyRegistrations([
    {
      id: "reg-1",
      shiftId: "shift-1",
      campaignId: "camp-1",
      campaignTitle: "Mùa hè xanh",
      shiftName: "Ca sáng",
      location: "Cần Giờ",
      startTime: "2027-07-10T07:00:00+07:00",
      endTime: "2027-07-10T11:00:00+07:00",
      transferCancelDeadline: "2027-07-08T07:00:00+07:00",
      status: "TRANSFERRED",
      attendanceStatus: "UNMARKED",
      createdAt: "2027-06-20T08:00:00+07:00",
      transferredFromId: null,
      transferredToId: "reg-2",
      cancellationReason: null,
      extraInternalField: "must-be-dropped",
    },
    {
      id: "reg-2",
      shiftId: "shift-2",
      campaignId: "camp-1",
      campaignTitle: "Mùa hè xanh",
      shiftName: "Ca chiều",
      location: "Cần Giờ",
      startTime: "2027-07-10T14:00:00+07:00",
      endTime: "2027-07-10T17:00:00+07:00",
      transferCancelDeadline: "2027-07-08T14:00:00+07:00",
      status: "CONFIRMED",
      attendanceStatus: "PRESENT",
      createdAt: "2027-06-21T08:00:00+07:00",
      transferredFromId: "reg-1",
      transferredToId: null,
      cancellationReason: null,
    },
    {
      id: "reg-3",
      shiftId: "shift-3",
      campaignId: "camp-1",
      campaignTitle: "Mùa hè xanh",
      shiftName: "Ca tập huấn",
      location: "Thủ Đức",
      startTime: "2027-07-05T14:00:00+07:00",
      endTime: "2027-07-05T16:00:00+07:00",
      transferCancelDeadline: "2027-07-03T14:00:00+07:00",
      status: "CANCELLED",
      attendanceStatus: "UNMARKED",
      createdAt: "2027-06-18T08:00:00+07:00",
      transferredFromId: null,
      transferredToId: null,
      cancellationReason: "Bận thi",
    },
  ]);

  assert.equal(rows.length, 3);
  assert.equal(rows[0].transferredToId, "reg-2");
  assert.equal("extraInternalField" in rows[0], false);
  assert.equal(rows[1].transferredFromId, "reg-1");
  assert.equal(rows[2].cancellationReason, "Bận thi");
});

test("HM8 HTTP service gửi Bearer JWT, Idempotency-Key cho transfer/cancel và xử lý đủ mã lỗi 409/404/mất mạng", async () => {
  const captured: Array<{
    url: string;
    method: string;
    auth: string | null;
    key: string | null;
    body: string | null;
  }> = [];

  let nextResponder: (url: string) => Promise<Response> | Response = async () =>
    Response.json({
      status: "TRANSFERRED",
      registrationId: "reg-1",
      transferredToId: "reg-2",
      targetShiftId: "shift-2",
    });

  const client = createApiClient(createApiConfig("https://api.example.com/api/v1"), {
    getAccessToken: async () => "jwt-token-demo",
    fetcher: async (input, init) => {
      const headers = new Headers(init?.headers);
      captured.push({
        url: String(input),
        method: init?.method ?? "GET",
        auth: headers.get("Authorization"),
        key: headers.get("Idempotency-Key"),
        body: typeof init?.body === "string" ? init.body : null,
      });
      return nextResponder(String(input));
    },
  });

  const service = createHttpScheduleService(client);

  const okTransfer = await service.transfer({
    registrationId: "reg-1",
    targetShiftId: "shift-2",
    idempotencyKey: "key-transfer-1",
  });
  assert.equal(okTransfer.status, "confirmed");
  if (okTransfer.status === "confirmed") {
    assert.equal(okTransfer.receipt.status, "TRANSFERRED");
    assert.equal(okTransfer.receipt.transferredToId, "reg-2");
  }
  assert.equal(
    captured[0].url,
    "https://api.example.com/api/v1/registrations/reg-1/transfer",
  );
  assert.equal(captured[0].method, "POST");
  assert.equal(captured[0].auth, "Bearer jwt-token-demo");
  assert.equal(captured[0].key, "key-transfer-1");
  assert.deepEqual(JSON.parse(captured[0].body!), { targetShiftId: "shift-2" });

  for (const code of [
    "FULL",
    "CONFLICT",
    "INVALID_TARGET",
    "DEADLINE_PASSED",
    "REGISTRATION_NOT_ACTIVE",
    "KEY_REUSED",
    "CLOSED",
  ]) {
    nextResponder = () =>
      Response.json(
        { error: code, message: `Lỗi ${code}` },
        { status: 409 },
      );
    const rejected = await service.transfer({
      registrationId: "reg-1",
      targetShiftId: "shift-2",
      idempotencyKey: `key-${code}`,
    });
    assert.equal(rejected.status, "rejected");
    if (rejected.status === "rejected") {
      assert.equal(rejected.httpStatus, 409);
      assert.equal(rejected.code, code);
      assert.equal(rejected.message, `Lỗi ${code}`);
    }
  }

  nextResponder = () =>
    Response.json(
      { error: "NOT_FOUND", message: "Không tìm thấy đăng ký của bạn." },
      { status: 404 },
    );
  const notOwned = await service.cancel({
    registrationId: "reg-other-user",
    reason: "Thử hủy hộ",
    idempotencyKey: "key-404",
  });
  assert.equal(notOwned.status, "rejected");
  if (notOwned.status === "rejected") {
    assert.equal(notOwned.httpStatus, 404);
    assert.equal(notOwned.code, "NOT_FOUND");
  }

  nextResponder = () =>
    Response.json({
      status: "CANCELLED",
      registrationId: "reg-1",
      message: "Hủy đăng ký thành công.",
    });
  const okCancel = await service.cancel({
    registrationId: "reg-1",
    reason: "Bận việc gia đình",
    idempotencyKey: "key-cancel-1",
  });
  assert.equal(okCancel.status, "confirmed");
  const cancelCall = captured[captured.length - 1];
  assert.equal(
    cancelCall.url,
    "https://api.example.com/api/v1/registrations/reg-1/cancel",
  );
  assert.equal(cancelCall.key, "key-cancel-1");
  assert.deepEqual(JSON.parse(cancelCall.body!), {
    reason: "Bận việc gia đình",
  });

  nextResponder = () => {
    throw new TypeError("Failed to fetch");
  };
  const unknown = await service.transfer({
    registrationId: "reg-1",
    targetShiftId: "shift-2",
    idempotencyKey: "key-lost-1",
  });
  assert.equal(unknown.status, "unknown");
});

test("HM8 mock repo: đổi ca giữ nguyên nguồn khi 409, tạo liên kết nguồn–đích khi đạt, retry cùng key không đổi/hủy trùng (AC02–AC06)", async () => {
  const repo = createMockScheduleRepository({ delayMs: 0 });

  const sameShift = await repo.service.transfer({
    registrationId: scheduleMockIds.regConfirmedBeach,
    targetShiftId: scheduleMockIds.shiftBeach,
    idempotencyKey: "same-shift-key",
  });
  assert.equal(sameShift.status, "confirmed");
  if (sameShift.status === "confirmed")
    assert.equal(sameShift.receipt.status, "CONFIRMED");

  const fullAttempt = await repo.service.transfer({
    registrationId: scheduleMockIds.regConfirmedBeach,
    targetShiftId: scheduleMockIds.shiftFull,
    idempotencyKey: "full-key",
  });
  assert.equal(fullAttempt.status, "rejected");
  if (fullAttempt.status === "rejected") assert.equal(fullAttempt.code, "FULL");

  const conflictAttempt = await repo.service.transfer({
    registrationId: scheduleMockIds.regConfirmedBeach,
    targetShiftId: scheduleMockIds.shiftConflict,
    idempotencyKey: "conflict-key",
  });
  assert.equal(conflictAttempt.status, "rejected");
  if (conflictAttempt.status === "rejected")
    assert.equal(conflictAttempt.code, "CONFLICT");

  // Nguồn vẫn CONFIRMED sau khi gặp 409 FULL và CONFLICT
  const beforeTransfer = await repo.service.listMine();
  assert.equal(
    beforeTransfer.find((r) => r.id === scheduleMockIds.regConfirmedBeach)?.status,
    "CONFIRMED",
  );

  // Mô phỏng mất phản hồi sau khi BE ghi rồi retry cùng Idempotency-Key (AC05)
  repo.setFault("unknown-after");
  const lost = await repo.service.transfer({
    registrationId: scheduleMockIds.regConfirmedBeach,
    targetShiftId: scheduleMockIds.shiftPropaganda,
    idempotencyKey: "transfer-key-replay",
  });
  assert.equal(lost.status, "unknown");

  const replayed = await repo.service.transfer({
    registrationId: scheduleMockIds.regConfirmedBeach,
    targetShiftId: scheduleMockIds.shiftPropaganda,
    idempotencyKey: "transfer-key-replay",
  });
  assert.equal(replayed.status, "confirmed");
  assert.equal(
    (await repo.service.listMine()).filter((r) => r.status === "CONFIRMED")
      .length,
    3,
  );
  if (replayed.status === "confirmed") {
    const all = await repo.service.listMine();
    const src = all.find((r) => r.id === scheduleMockIds.regConfirmedBeach)!;
    const dst = all.find((r) => r.id === replayed.receipt.transferredToId)!;
    assert.equal(src.status, "TRANSFERRED");
    assert.equal(src.transferredToId, dst.id);
    assert.equal(dst.status, "CONFIRMED");
    assert.equal(dst.transferredFromId, src.id);
  }

  // Dùng lại cùng key nhưng đổi đích -> 409 KEY_REUSED
  const keyReused = await repo.service.transfer({
    registrationId: scheduleMockIds.regConfirmedBeach,
    targetShiftId: scheduleMockIds.shiftTrees,
    idempotencyKey: "transfer-key-replay",
  });
  assert.equal(keyReused.status, "rejected");
  if (keyReused.status === "rejected")
    assert.equal(keyReused.code, "KEY_REUSED");

  // Hủy ca kèm lý do + retry cùng key trả kết quả cũ không trả chỗ 2 lần (AC04, AC05)
  const slotsBeforeCancel = repo
    .inspect()
    .shiftsByCampaign[scheduleMockIds.campaignCanGio].find(
      (s) => s.id === scheduleMockIds.shiftTrees,
    )!.registeredCount;

  repo.setFault("unknown-after");
  const lostCancel = await repo.service.cancel({
    registrationId: scheduleMockIds.regConfirmedTrees,
    reason: "Bận đột xuất",
    idempotencyKey: "cancel-key-replay",
  });
  assert.equal(lostCancel.status, "unknown");

  const replayedCancel = await repo.service.cancel({
    registrationId: scheduleMockIds.regConfirmedTrees,
    reason: "Bận đột xuất",
    idempotencyKey: "cancel-key-replay",
  });
  assert.equal(replayedCancel.status, "confirmed");

  const slotsAfterCancel = repo
    .inspect()
    .shiftsByCampaign[scheduleMockIds.campaignCanGio].find(
      (s) => s.id === scheduleMockIds.shiftTrees,
    )!.registeredCount;
  assert.equal(slotsAfterCancel, slotsBeforeCancel - 1);

  const cancelledRow = (await repo.service.listMine()).find(
    (r) => r.id === scheduleMockIds.regConfirmedTrees,
  )!;
  assert.equal(cancelledRow.status, "CANCELLED");
  assert.equal(cancelledRow.cancellationReason, "Bận đột xuất");
});

test("HM8 decodeCampaignShifts giải mã đúng ShiftPublicView (availability dạng object từ BE)", () => {
  const shifts = decodeCampaignShifts(
    {
      shifts: [
        {
          id: "shift-open",
          campaignId: "camp-1",
          title: "Ca còn chỗ",
          startsAt: "2027-07-10T07:00:00+07:00",
          endsAt: "2027-07-10T11:00:00+07:00",
          meetingPoint: "Bến đò",
          capacity: 20,
          registeredCount: 5,
          status: "SCHEDULED",
          availability: { allowed: true, code: "OPEN", label: "Còn chỗ", reason: null },
        },
        {
          id: "shift-full",
          campaignId: "camp-1",
          title: "Ca đầy",
          startsAt: "2027-07-10T13:00:00+07:00",
          endsAt: "2027-07-10T17:00:00+07:00",
          meetingPoint: "Bến đò",
          capacity: 20,
          registeredCount: 20,
          status: "SCHEDULED",
          availability: { allowed: false, code: "FULL", label: "Đã đủ chỗ", reason: "Đủ người" },
        },
        {
          id: "shift-expired",
          campaignId: "camp-1",
          title: "Ca hết hạn",
          startsAt: "2027-07-11T07:00:00+07:00",
          endsAt: "2027-07-11T11:00:00+07:00",
          meetingPoint: "Bến đò",
          capacity: 20,
          registeredCount: 2,
          status: "SCHEDULED",
          availability: { allowed: false, code: "EXPIRED", label: "Hết hạn", reason: "Hết hạn" },
        },
      ],
    },
    "camp-1",
  );

  assert.equal(shifts.length, 3);
  assert.equal(shifts[0].availability, "AVAILABLE");
  assert.equal(shifts[1].availability, "FULL");
  assert.equal(shifts[2].availability, "CLOSED");
});

test("HM8 decodeCancelReceipt tương thích ngược khi BE chưa trả registrationId và formatShiftRange hiển thị đúng ca qua đêm", () => {
  const legacyReceipt = decodeCancelReceipt(
    { status: "CANCELLED", message: "Hủy đăng ký thành công." },
    "reg-fallback-1",
  );
  assert.equal(legacyReceipt.status, "CANCELLED");
  assert.equal(legacyReceipt.registrationId, "reg-fallback-1");
  assert.equal(legacyReceipt.message, "Hủy đăng ký thành công.");

  const sameDay = formatShiftRange(
    "2027-07-10T07:30:00+07:00",
    "2027-07-10T11:30:00+07:00",
  );
  assert.match(sameDay, /^07:30 – 11:30, /);

  const overnight = formatShiftRange(
    "2027-07-10T22:00:00+07:00",
    "2027-07-11T06:00:00+07:00",
  );
  assert.match(overnight, /^22:00, .+10\/07\/2027 – 06:00, .+11\/07\/2027 \(GMT\+7\)$/);
});

test("HM8 unknown-after-hide-target ẩn ca đích khỏi danh sách tải lại nhưng vẫn replay đúng ca đích đã lưu", async () => {
  const repo = createMockScheduleRepository({ delayMs: 0 });
  repo.setFault("unknown-after-hide-target");

  const first = await repo.service.transfer({
    registrationId: scheduleMockIds.regConfirmedBeach,
    targetShiftId: scheduleMockIds.shiftPropaganda,
    idempotencyKey: "key-shift-a",
  });
  assert.equal(first.status, "unknown");

  const reloadedShifts = await repo.service.listCampaignShifts(
    scheduleMockIds.campaignCanGio,
  );
  assert.equal(
    reloadedShifts.some((s) => s.id === scheduleMockIds.shiftPropaganda),
    false,
  );

  const replayed = await repo.service.transfer({
    registrationId: scheduleMockIds.regConfirmedBeach,
    targetShiftId: scheduleMockIds.shiftPropaganda,
    idempotencyKey: "key-shift-a",
  });
  assert.equal(replayed.status, "confirmed");
  if (replayed.status === "confirmed") {
    assert.equal(replayed.receipt.targetShiftId, scheduleMockIds.shiftPropaganda);
  }
});
