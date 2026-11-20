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
  const before = (await demo.load("bo-song", signal)).items[0];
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
  const after = (await demo.load("bo-song", signal)).items[0];
  assert.deepEqual([after.status, after.version], ["PRESENT", 1]);
});

test("AC02: trước giờ bắt đầu bị từ chối; sửa kết quả đã có phải có lý do", async () => {
  const demo = createHm9Demo();
  const future = (await demo.load("sach", signal)).items[0];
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
  const ended = (await demo.load("bai-bien", signal)).items[0];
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
  await assert.rejects(demo.close("bo-song", "c1"), code("SHIFT_NOT_ENDED"));
  await demo.close("bai-bien", "c2");
  const closed = await demo.load("bai-bien", signal);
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
    demo.reopen("bai-bien", " ", "c4"),
    code("VALIDATION_ERROR"),
  );
  await demo.reopen("bai-bien", "Nhập nhầm", "c5");
  assert.equal(summarize(await demo.load("bai-bien", signal)).closed, false);
});

test("AC07: gửi lặp cùng key không nhân đôi hiệu ứng", async () => {
  const demo = createHm9Demo();
  const row = (await demo.load("bo-song", signal)).items[1];
  const input = {
    registrationId: row.registrationId,
    status: "PRESENT" as const,
    expectedVersion: row.version,
  };
  await demo.mark(input, "same");
  await demo.mark(input, "same");
  assert.equal((await demo.load("bo-song", signal)).items[1].version, 1);
});

test("AC07: lệnh lỗi gửi lại cùng key phát lại đúng lỗi cũ, không chạy lại", async () => {
  const demo = createHm9Demo();
  const row = (await demo.load("bai-bien", signal)).items[0];
  const input = {
    registrationId: row.registrationId,
    status: "ABSENT" as const,
    expectedVersion: row.version,
  };
  await assert.rejects(demo.mark(input, "k"), code("VALIDATION_ERROR"));
  await assert.rejects(
    demo.mark({ ...input, reason: "Nhập nhầm" }, "k"),
    code("VALIDATION_ERROR"),
  );
  assert.equal(
    (await demo.load("bai-bien", signal)).items[0].status,
    "PRESENT",
  );
});

test("ca đã hủy không cho điểm danh hay chốt; mở lại trả ca về SCHEDULED", async () => {
  const demo = createHm9Demo();
  const cancelled = await demo.load("trong-cay", signal);
  assert.equal(summarize(cancelled).canMark, false);
  await assert.rejects(
    demo.mark(
      {
        registrationId: cancelled.items[0].registrationId,
        status: "PRESENT",
        expectedVersion: 0,
      },
      "h1",
    ),
    code("ATTENDANCE_NOT_OPEN"),
  );
  await assert.rejects(
    demo.close("trong-cay", "h2"),
    code("ATTENDANCE_NOT_OPEN"),
  );
  await demo.reopen("khao-sat", "Nhập nhầm", "h3");
  assert.equal((await demo.load("khao-sat", signal)).shift.status, "SCHEDULED");
});

test("decode từ chối mốc thời gian không hợp lệ thay vì khóa im lặng", () => {
  assert.throws(
    () =>
      decodeAttendanceSheet({
        shift: {
          id: "s",
          campaignId: "c",
          name: "Ca",
          startTime: "không phải giờ",
          endTime: "2027-01-01T04:00:00Z",
          status: "SCHEDULED",
          attendanceClosedAt: null,
        },
        serverTime: "2027-01-01T05:00:00Z",
        items: [],
      }),
    /startTime/,
  );
});
