import assert from "node:assert/strict";
import test from "node:test";
import { ApiError } from "../../../services/http/client.ts";
import { summarize } from "./contracts.ts";
import { decodeAttendanceSheet } from "./http-service.ts";
import { createHm9Demo } from "./demo.ts";

const signal = new AbortController().signal;
const code = (expected: string) => (error: unknown) =>
  error instanceof ApiError && error.code === expected;

test("AC01: hàng thiếu Attendance vẫn trong tổng, tính là chưa điểm danh và chặn chốt", () => {
  const sheet = decodeAttendanceSheet({
    shift: {
      id: "s",
      campaignId: "c",
      name: "Ca",
      startTime: "2027-01-01T00:00:00Z",
      endTime: "2027-01-01T04:00:00Z",
      status: "SCHEDULED",
      attendanceClosedAt: null,
    },
    serverTime: "2027-01-01T05:00:00Z",
    items: [
      {
        registrationId: "r1",
        volunteerName: "A",
        email: "a@example.com",
        status: "PRESENT",
        version: 1,
      },
      {
        registrationId: "r2",
        volunteerName: "B",
        email: "b@example.com",
        status: null,
        version: null,
      },
    ],
  });
  const summary = summarize(sheet);
  assert.equal(sheet.items[1].missing, true);
  assert.equal(sheet.items[1].status, "UNMARKED");
  assert.deepEqual(
    [summary.total, summary.unmarked, summary.missing],
    [2, 1, 1],
  );
  assert.equal(summary.canClose, false);
  assert.match(summary.closeBlocker ?? "", /thiếu hàng/);
});

test("AC02/AC03: ghi tăng version; version cũ bị từ chối STALE_VERSION, không ghi đè", async () => {
  const demo = createHm9Demo();
  const before = (await demo.load("dd-dang-dien-ra", signal)).items[0];
  await demo.mark(
    {
      registrationId: before.registrationId,
      status: "PRESENT",
      expectedVersion: before.version,
    },
    "k1",
  );
  await assert.rejects(
    demo.mark(
      {
        registrationId: before.registrationId,
        status: "ABSENT",
        expectedVersion: before.version,
        reason: "x",
      },
      "k2",
    ),
    code("STALE_VERSION"),
  );
  const after = (await demo.load("dd-dang-dien-ra", signal)).items[0];
  assert.deepEqual([after.status, after.version], ["PRESENT", 1]);
});

test("AC02: trước giờ bắt đầu bị từ chối; sửa kết quả đã có phải có lý do", async () => {
  const demo = createHm9Demo();
  const future = (await demo.load("dd-sap-toi", signal)).items[0];
  await assert.rejects(
    demo.mark(
      {
        registrationId: future.registrationId,
        status: "PRESENT",
        expectedVersion: 0,
      },
      "f",
    ),
    code("ATTENDANCE_NOT_OPEN"),
  );
  const ended = (await demo.load("dd-da-ket-thuc", signal)).items[0];
  await assert.rejects(
    demo.mark(
      {
        registrationId: ended.registrationId,
        status: "ABSENT",
        expectedVersion: 0,
      },
      "e",
    ),
    code("VALIDATION_ERROR"),
  );
});

test("AC04/AC05/AC06: chốt bị chặn khi chưa xong; chốt rồi ghi bị chặn; mở lại cần lý do", async () => {
  const demo = createHm9Demo();
  await assert.rejects(
    demo.close("dd-dang-dien-ra", "c1"),
    code("SHIFT_NOT_ENDED"),
  );
  await demo.close("dd-da-ket-thuc", "c2");
  const closed = await demo.load("dd-da-ket-thuc", signal);
  assert.equal(summarize(closed).canMark, false);
  await assert.rejects(
    demo.mark(
      {
        registrationId: closed.items[0].registrationId,
        status: "ABSENT",
        expectedVersion: 0,
        reason: "x",
      },
      "c3",
    ),
    code("ATTENDANCE_CLOSED"),
  );
  await assert.rejects(
    demo.reopen("dd-da-ket-thuc", " ", "c4"),
    code("VALIDATION_ERROR"),
  );
  await demo.reopen("dd-da-ket-thuc", "Nhập nhầm", "c5");
  assert.equal(
    summarize(await demo.load("dd-da-ket-thuc", signal)).closed,
    false,
  );
});

test("AC07: gửi lặp cùng key không nhân đôi hiệu ứng", async () => {
  const demo = createHm9Demo();
  const row = (await demo.load("dd-dang-dien-ra", signal)).items[1];
  const input = {
    registrationId: row.registrationId,
    status: "PRESENT" as const,
    expectedVersion: row.version,
  };
  await demo.mark(input, "same");
  await demo.mark(input, "same");
  assert.equal(
    (await demo.load("dd-dang-dien-ra", signal)).items[1].version,
    1,
  );
});
