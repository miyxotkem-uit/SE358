import assert from "node:assert/strict";
import test from "node:test";
import { Hm4Error, type Hm4Command, type ShiftInput } from "../contracts.ts";
import { validateShift, vietnamInstant } from "../validation.ts";
import { HM4_DEMO_NOW } from "./fixtures.ts";
import {
  CLOSE_REGISTRATION_COPY,
  DRAFT_VISIBILITY_LABEL,
  closeRegistrationDescription,
} from "../presentation.ts";
import { createHm4Demo, type DemoAccess } from "./service.ts";

function setup(instant = HM4_DEMO_NOW, delay = 0) {
  let now = instant;
  let access: DemoAccess = {
    principalKey: "demo",
    state: "ready",
    campaignIds: ["can-gio", "tra-vinh", "thieu-noi-dung"],
  };
  const demo = createHm4Demo({
    clock: { now: () => now },
    getAccess: () => access,
    delay,
    advanceClock: (value) => {
      now = value;
    },
  });
  const load = (id = "can-gio") =>
    demo.service.load(id, new AbortController().signal);
  const execute = (payload: Hm4Command, key = crypto.randomUUID()) =>
    demo.service.execute({ idempotencyKey: key, payload });
  const updateAccess = (value: Partial<DemoAccess>) => {
    access = { ...access, ...value };
  };
  return {
    ...demo,
    load,
    execute,
    updateAccess,
    setNow: (value: string) => {
      now = value;
    },
  };
}
function input(): ShiftInput {
  return {
    name: "Ca mới",
    location: "Điểm hẹn mô phỏng",
    startsAt: "2027-07-07T07:00:00+07:00",
    endsAt: "2027-07-07T11:00:00+07:00",
    registrationOpensAt: "2027-06-01T08:00:00+07:00",
    registrationClosesAt: "2027-07-02T18:00:00+07:00",
    transferCancelDeadline: "2027-07-04T18:00:00+07:00",
    capacity: 40,
  };
}
const save = (
  value: ShiftInput = input(),
): Extract<Hm4Command, { kind: "save-shift" }> => ({
  kind: "save-shift",
  campaignId: "can-gio",
  expectedCampaignVersion: 1,
  activityId: null,
  input: value,
});
const cancel = (): Extract<Hm4Command, { kind: "cancel" }> => ({
  kind: "cancel",
  campaignId: "can-gio",
  expectedCampaignVersion: 1,
  shiftId: "bo-song",
  activityId: "moi-truong",
  expectedVersion: 1,
  reason: "Điều chỉnh phương án an toàn",
});

test("ngày giờ GMT+7, ngày không tồn tại, hạn dùng chung và sức chứa", () => {
  assert.equal(vietnamInstant("2027-02-31T09:00"), "");
  assert.equal(vietnamInstant("2027-07-07T07:00"), "2027-07-07T07:00:00+07:00");
  const campaign = { startDate: "2027-07-07", endDate: "2027-07-07" };
  assert.deepEqual(
    validateShift({ ...input(), startsAt: "2027-07-06T17:00:00Z" }, campaign),
    {},
  );
  for (const capacity of [0, -1, 2.5, Number.NaN])
    assert.ok(validateShift({ ...input(), capacity }, campaign).capacity);
  assert.ok(validateShift({ ...input(), capacity: 27 }, campaign, 28).capacity);
  assert.equal(
    validateShift({ ...input(), capacity: 28 }, campaign, 28).capacity,
    undefined,
  );
  assert.ok(
    validateShift({ ...input(), endsAt: input().startsAt }, campaign).endsAt,
  );
  assert.ok(
    validateShift(
      { ...input(), registrationClosesAt: input().registrationOpensAt },
      campaign,
    ).registrationClosesAt,
  );
  assert.ok(
    validateShift(
      { ...input(), transferCancelDeadline: "2027-05-01T08:00:00+07:00" },
      campaign,
    ).transferCancelDeadline,
  );
  assert.ok(
    validateShift(
      { ...input(), startsAt: "2027-02-31T07:00:00+07:00" },
      { startDate: null, endDate: null },
    ).startsAt,
  );
});
test("tạo ca nullable, whitelist và lưu không tự công bố", async () => {
  const demo = setup();
  const value = { ...input(), status: "CANCELLED", registeredCount: 900 };
  const result = await demo.execute(save(value));
  assert.equal(result.status, "confirmed");
  if (result.status !== "confirmed") return;
  const row = result.snapshot.snapshot.shifts.find(
    (item) => item.id === result.snapshot.savedShiftId,
  )!;
  assert.equal(row.status, "SCHEDULED");
  assert.equal(row.registeredCount, 0);
  assert.equal(row.activityId, null);
  assert.equal(result.snapshot.snapshot.campaign.status, "PUBLISHED");
  const draft = await demo.execute({ ...save(), campaignId: "tra-vinh" });
  assert.equal(draft.status, "confirmed");
  assert.equal((await demo.load("tra-vinh")).campaign.status, "DRAFT");
});
test("sức chứa không thấp hơn đăng ký; stale và sai campaign không ghi", async () => {
  const demo = setup();
  const snapshot = await demo.load();
  const row = snapshot.shifts.find((item) => item.id === "bo-song")!;
  const payload = {
    ...save({ ...row, capacity: 27 }),
    shiftId: row.id,
    expectedVersion: row.version,
  };
  const before = demo.inspect();
  await assert.rejects(
    demo.execute(payload),
    (error: unknown) => error instanceof Hm4Error && !!error.fields.capacity,
  );
  assert.deepEqual(demo.inspect(), before);
  demo.control.conflict("can-gio", row.id);
  await assert.rejects(
    demo.execute({ ...payload, input: { ...row, capacity: 50 } }),
    (error: unknown) => error instanceof Hm4Error && error.code === "STALE",
  );
  await assert.rejects(
    demo.execute({ ...cancel(), activityId: "cong-dong" }),
    (error: unknown) => error instanceof Hm4Error && error.code === "NOT_FOUND",
  );
});
test("hai cutoff độc lập, đúng 48h vẫn được hủy, sát sau mốc bị chặn", async () => {
  const demo = setup("2027-07-03T12:00:00+07:00");
  let snapshot = await demo.load();
  assert.equal(snapshot.campaign.scheduleEdit.allowed, false);
  assert.equal(
    snapshot.shifts.find((item) => item.id === "bo-song")!.actions.cancel
      .allowed,
    true,
  );
  demo.setNow("2027-07-04T07:00:00+07:00");
  assert.equal((await demo.load()).shifts[0].actions.cancel.allowed, true);
  demo.setNow("2027-07-04T07:00:01+07:00");
  snapshot = await demo.load();
  assert.equal(snapshot.shifts[0].actions.cancel.allowed, false);
  assert.ok(
    Date.parse(snapshot.shifts[0].transferCancelDeadline) >
      Date.parse(snapshot.serverTime),
  );
  await assert.rejects(
    demo.execute(cancel()),
    (error: unknown) =>
      error instanceof Hm4Error && error.code === "NOT_ALLOWED",
  );
  const current = snapshot.shifts[0];
  assert.equal(
    (
      await demo.execute({
        ...save({ ...current, name: "Nội dung vẫn sửa được" }),
        shiftId: current.id,
        expectedVersion: current.version,
      })
    ).status,
    "confirmed",
  );
  await assert.rejects(
    demo.execute({
      ...save({ ...current, startsAt: "2027-07-06T08:00:00+07:00" }),
      shiftId: current.id,
      expectedVersion: current.version + 1,
    }),
    (error: unknown) =>
      error instanceof Hm4Error && error.code === "SCHEDULE_LOCKED",
  );
});
test("hủy ca và đăng ký cùng snapshot, replay không hủy lần hai hoặc tác động ca khác", async () => {
  const demo = setup();
  const before = demo.inspect();
  const key = crypto.randomUUID();
  await assert.rejects(demo.execute({ ...cancel(), reason: "   " }));
  assert.deepEqual(demo.inspect(), before);
  const result = await demo.execute(cancel(), key);
  assert.equal(result.status, "confirmed");
  if (result.status !== "confirmed") return;
  assert.equal(result.snapshot.affectedRegistrations, 28);
  const after = demo.inspect();
  assert.equal(
    after.registrations.filter(
      (row) => row.shiftId === "bo-song" && row.status === "CONFIRMED",
    ).length,
    0,
  );
  assert.deepEqual(
    after.shifts.filter((row) => row.id !== "bo-song"),
    before.shifts.filter((row) => row.id !== "bo-song"),
  );
  assert.deepEqual(
    after.registrations.filter((row) => row.shiftId !== "bo-song"),
    before.registrations.filter((row) => row.shiftId !== "bo-song"),
  );
  assert.deepEqual(after.campaigns, before.campaigns);
  assert.deepEqual(await demo.execute(cancel(), key), result);
  assert.deepEqual(demo.inspect(), after);
  assert.equal(
    (await demo.execute({ ...cancel(), reason: "Khác nội dung" }, key)).status,
    "rejected",
  );
});
test("công bố kiểm nội dung/ca, không yêu cầu ảnh; đóng giữ ca và đăng ký", async () => {
  const demo = setup();
  await assert.rejects(
    demo.execute({
      kind: "publish",
      campaignId: "thieu-noi-dung",
      expectedCampaignVersion: 1,
    }),
  );
  const result = await demo.execute({
    kind: "publish",
    campaignId: "tra-vinh",
    expectedCampaignVersion: 1,
  });
  assert.equal(result.status, "confirmed");
  assert.equal((await demo.load("tra-vinh")).campaign.status, "PUBLISHED");
  const before = demo.inspect();
  assert.equal(
    (
      await demo.execute({
        kind: "close",
        campaignId: "tra-vinh",
        expectedCampaignVersion: 2,
      })
    ).status,
    "confirmed",
  );
  const after = demo.inspect();
  assert.deepEqual(after.shifts, before.shifts);
  assert.deepEqual(after.registrations, before.registrations);
  assert.equal((await demo.load("tra-vinh")).campaign.status, "CLOSED");
});
test("unknown-before/after và pending giữ key, đối soát không nhân đôi", async () => {
  for (const fault of ["unknown-before", "unknown-after", "pending"] as const) {
    const demo = setup();
    const key = crypto.randomUUID();
    demo.control.nextCommand(fault);
    assert.equal(
      (await demo.execute(cancel(), key)).status,
      fault === "pending" ? "pending" : "unknown",
    );
    const result = await demo.service.check(key);
    assert.equal(
      result.status,
      fault === "unknown-before" ? "rejected" : "confirmed",
    );
    const once = demo.inspect();
    assert.deepEqual(await demo.service.check(key), result);
    assert.deepEqual(demo.inspect(), once);
    assert.equal(
      (await demo.load()).shifts[0].registeredCount,
      fault === "unknown-before" ? 28 : 0,
    );
  }
});
test("hết hạn khi dialog/form đang mở không thay dữ liệu", async () => {
  const demo = setup("2027-07-04T06:59:00+07:00");
  const before = demo.inspect();
  assert.equal((await demo.load()).shifts[0].actions.cancel.allowed, true);
  demo.control.nextCommand("cancel-race");
  await assert.rejects(demo.execute(cancel()));
  assert.deepEqual(demo.inspect(), before);
  const edit = setup("2027-07-03T06:59:00+07:00");
  const current = (await edit.load()).shifts[0];
  edit.control.nextCommand("edit-race");
  await assert.rejects(
    edit.execute({
      ...save({ ...current, location: "Địa điểm mới" }),
      shiftId: current.id,
      expectedVersion: current.version,
    }),
    (error: unknown) =>
      error instanceof Hm4Error && error.code === "SCHEDULE_LOCKED",
  );
  assert.deepEqual(edit.inspect(), before);
});
test("scope, readOnly, đổi principal khi pending và đọc receipt đều kiểm quyền", async () => {
  const demo = setup(HM4_DEMO_NOW, 10);
  demo.updateAccess({ campaignIds: ["tra-vinh"] });
  await assert.rejects(demo.load());
  demo.updateAccess({ campaignIds: ["can-gio"], readOnly: true });
  assert.equal((await demo.load()).campaign.actions.createShift.allowed, false);
  await assert.rejects(demo.execute(cancel()));
  demo.updateAccess({ readOnly: false });
  const before = demo.inspect();
  const running = demo.execute(cancel());
  demo.updateAccess({ principalKey: "another-principal" });
  await assert.rejects(running);
  assert.deepEqual(demo.inspect(), before);
  const key = crypto.randomUUID();
  await demo.execute(cancel(), key);
  demo.updateAccess({ principalKey: "third-principal" });
  await assert.rejects(demo.service.check(key));
  demo.updateAccess({ state: "expired" });
  await assert.rejects(demo.load());
});
test("abort và lỗi read không thành snapshot rỗng; retry đọc lại được", async () => {
  const demo = setup();
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(demo.service.load("can-gio", controller.signal), {
    name: "AbortError",
  });
  demo.control.failNextRead();
  await assert.rejects(demo.load());
  assert.equal((await demo.load()).shifts.length, 8);
});

test("nhãn đóng nhận đăng ký và hộp xác nhận nêu rõ không hủy chiến dịch (SC-08 AC01, AC04)", () => {
  assert.equal(DRAFT_VISIBILITY_LABEL, "Nháp – tình nguyện viên chưa thấy");
  const fullCopy = `${CLOSE_REGISTRATION_COPY.subtitle} ${CLOSE_REGISTRATION_COPY.consequences.join(" ")}`;
  assert.match(fullCopy, /vẫn hiển thị/);
  assert.match(fullCopy, /đăng ký đã có/);
  assert.match(fullCopy, /giữ nguyên/);
  assert.match(fullCopy, /chỉ chặn đăng ký mới/i);
  assert.match(fullCopy, /không hủy chiến dịch/i);

  const dialogCopy = closeRegistrationDescription("Mùa hè xanh");
  assert.match(dialogCopy, /Mùa hè xanh/);
  assert.match(dialogCopy, /vẫn hiển thị/);
  assert.match(dialogCopy, /giữ nguyên/);
  assert.match(dialogCopy, /chỉ chặn đăng ký mới/i);
  assert.match(dialogCopy, /không phải hủy chiến dịch/i);
});
