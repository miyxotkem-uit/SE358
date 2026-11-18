import assert from "node:assert/strict";
import test from "node:test";
import { read, utils } from "xlsx";
import { ApiError } from "../../../services/http/client.ts";
import { workbookBytes } from "../../../lib/xlsx-export.ts";
import { decodeRegistrationList } from "./http-service.ts";
import { registrationSheet } from "./export.ts";
import { createHm7Demo } from "./demo.ts";

const signal = new AbortController().signal;
const row = {
  registrationId: "r1",
  shiftId: "s1",
  shiftName: "Ca sáng",
  shiftStartTime: "2027-07-06T00:00:00Z",
  shiftEndTime: "2027-07-06T04:00:00Z",
  volunteerName: "=1+1",
  email: "a@example.com",
  phone: null,
  status: "CONFIRMED",
  registeredAt: "2027-06-01T00:00:00Z",
};
const body = (items: unknown[], total = items.length) => ({
  campaignId: "c1",
  shiftId: null,
  dataAsOf: "2027-07-01T00:00:00Z",
  total,
  limit: 500,
  items,
});

test("AC01: chỉ giữ trường trong allowlist", () => {
  const list = decodeRegistrationList(
    body([{ ...row, userId: "u1", role: "VOLUNTEER", note: "x" }]),
  );
  assert.deepEqual(Object.keys(list.items[0]).sort(), Object.keys(row).sort());
});

test("AC02/AC06: số hàng không khớp tổng bị từ chối, không coi là đủ", () => {
  assert.throws(() => decodeRegistrationList(body([row], 2)), /không khớp/);
});

test("AC02/AC05: tệp có phạm vi, thời điểm, đủ hàng; tên dạng công thức vẫn là chữ", async () => {
  const demo = createHm7Demo(() => "2027-07-01T01:00:00.000Z");
  const scope = await demo.scope("can-gio", signal);
  const list = await demo.list("can-gio", "cg-sang", signal);
  const rows = registrationSheet(scope, list);
  const sheet = read(workbookBytes([{ name: "DS", rows }]), { type: "array" })
    .Sheets.DS;
  const aoa = utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    blankrows: true,
  });
  assert.equal(aoa[1][1], "Ca: Ca sáng trồng cây");
  assert.equal(aoa[3][1], "2027-07-01T01:00:00.000Z");
  assert.equal(aoa[4][1], list.items.length);
  assert.equal(aoa.length - 7, list.items.length);
  const formulaName = Object.values(sheet).find(
    (cell) =>
      typeof cell === "object" &&
      cell &&
      "v" in cell &&
      String(cell.v).startsWith("=HYPERLINK"),
  ) as { t: string; f?: string };
  assert.equal(formulaName.t, "s");
  assert.equal(formulaName.f, undefined);
});

test("AC04/AC06: ca của chiến dịch khác bị chặn; vượt giới hạn báo lỗi, không cắt", async () => {
  const demo = createHm7Demo();
  await assert.rejects(
    demo.list("tra-vinh", "cg-sang", signal),
    (e) => e instanceof ApiError && e.status === 404,
  );
  await assert.rejects(
    demo.list("can-gio", null, signal),
    (e) => e instanceof ApiError && e.code === "EXPORT_LIMIT_EXCEEDED",
  );
  const empty = await demo.list("tra-vinh", null, signal);
  assert.equal(empty.total, 0);
});
