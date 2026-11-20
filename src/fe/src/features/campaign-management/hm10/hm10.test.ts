import assert from "node:assert/strict";
import test from "node:test";
import { read, utils } from "xlsx";
import { ApiError, createApiClient } from "../../../services/http/client.ts";
import { createApiConfig } from "../../../services/config.ts";
import { workbookBytes } from "../../../lib/xlsx-export.ts";
import {
  NO_DATA,
  percentText,
  withdrawalReasonError,
  type Snapshot,
} from "./contracts.ts";
import {
  createHttpHm10Service,
  createHttpPublicReportService,
  decodeCurrent,
  decodePublicReport,
  decodeSnapshot,
} from "./http-service.ts";
import { createHm10Demo } from "./demo.ts";
import { snapshotFilename, snapshotSheet } from "./export.ts";

const signal = new AbortController().signal;
const code = (expected: string) => (error: unknown) =>
  error instanceof ApiError && error.code === expected;

const payload = (title = "Cần Giờ") => ({
  scope: {
    type: "CAMPAIGN",
    campaignId: "c1",
    campaignCode: "CG",
    campaignTitle: title,
  },
  metrics: {
    uniqueVolunteers: 3,
    validRegistrations: 4,
    presentCount: 2,
    participationRate: { numerator: 0, denominator: 0, percent: null },
    attendanceCompletion: { numerator: 1, denominator: 2, percent: 50 },
  },
});
const rawSnapshot = (extra: Record<string, unknown> = {}) => ({
  id: "11111111-aaaa",
  campaignId: "c1",
  schemaVersion: 1,
  status: "DRAFT",
  dataAsOf: "2027-01-01T03:00:00Z",
  publishedAt: null,
  withdrawalReason: null,
  version: 0,
  createdAt: "2027-01-01T03:00:00Z",
  payload: payload(),
  ...extra,
});

/** Ghi lại request để kiểm body/header mà không cần BE. */
function recorder(response: unknown = {}, status = 200) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetcher = (async (url: URL, init: RequestInit) => {
    calls.push({ url: String(url), init });
    return new Response(JSON.stringify(response), { status });
  }) as unknown as typeof fetch;
  return {
    calls,
    api: createApiClient(createApiConfig("https://api.test/api/v1"), {
      fetcher,
      getAccessToken: async () => "token",
    }),
    publicApi: createApiClient(createApiConfig("https://api.test/api/v1"), {
      fetcher,
    }),
  };
}

test("AC02: mẫu số 0 hiển thị Chưa có dữ liệu, không phải 0%", () => {
  const current = decodeCurrent({
    campaignId: "c1",
    dataAsOf: "2027-01-01T03:00:00Z",
    ...payload(),
  });
  assert.equal(current.metrics.participationRate.percent, null);
  assert.equal(percentText(current.metrics.participationRate), NO_DATA);
  // Máy chủ lỡ gửi 0 với mẫu số 0 vẫn không thành 0%.
  assert.equal(
    percentText({ numerator: 0, denominator: 0, percent: 0 }),
    NO_DATA,
  );
  assert.match(percentText(current.metrics.attendanceCompletion), /^50%$/);
});

test("decode theo allowlist bỏ trường thừa (kể cả dữ liệu cá nhân)", () => {
  const snapshot = decodeSnapshot(
    rawSnapshot({
      secret: "x",
      payload: {
        ...payload(),
        volunteers: [{ email: "a@example.com" }],
        scope: { ...payload().scope, extra: 1 },
      },
    }),
  );
  assert.equal("secret" in snapshot, false);
  assert.equal("volunteers" in snapshot.payload, false);
  assert.equal("extra" in snapshot.payload.scope, false);
  const pub = decodePublicReport({
    ...rawSnapshot({
      status: "PUBLISHED",
      publishedAt: "2027-01-02T00:00:00Z",
    }),
    withdrawalReason: "lý do nội bộ",
  });
  assert.deepEqual(Object.keys(pub).sort(), [
    "campaignId",
    "dataAsOf",
    "id",
    "payload",
    "publishedAt",
    "schemaVersion",
  ]);
  assert.throws(() => decodeSnapshot(rawSnapshot({ status: "DELETED" })));
});

test("AC01/AC03: tạo nháp gửi body rỗng kèm Idempotency-Key", async () => {
  const { api, calls } = recorder();
  await createHttpHm10Service(api).createDraft("c1", "key-1");
  assert.equal(
    calls[0].url,
    "https://api.test/api/v1/campaigns/c1/report-snapshots",
  );
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.body, undefined);
  assert.equal(
    new Headers(calls[0].init.headers).get("Idempotency-Key"),
    "key-1",
  );
});

test("AC04: công bố gửi đúng expectedVersion của bản đã xem", async () => {
  const { api, calls } = recorder();
  await createHttpHm10Service(api).publish("s1", 3, "key-2");
  assert.equal(
    calls[0].url,
    "https://api.test/api/v1/report-snapshots/s1/publish",
  );
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
    expectedVersion: 3,
  });
  assert.equal(
    new Headers(calls[0].init.headers).get("Idempotency-Key"),
    "key-2",
  );
});

test("AC04: version cũ bị STALE_VERSION, bản nháp giữ nguyên DRAFT", async () => {
  const demo = createHm10Demo();
  await demo.createDraft("can-gio", "k1");
  const [draft] = await demo.snapshots("can-gio", signal);
  await assert.rejects(
    demo.publish(draft.id, draft.version + 1, "k2"),
    code("STALE_VERSION"),
  );
  assert.equal((await demo.snapshots("can-gio", signal))[0].status, "DRAFT");
  await demo.publish(draft.id, draft.version, "k3");
  const [published] = await demo.snapshots("can-gio", signal);
  assert.equal(published.status, "PUBLISHED");
  // Bản thứ hai công bố ⇒ bản cũ tự chuyển WITHDRAWN.
  await demo.createDraft("can-gio", "k4");
  const second = (await demo.snapshots("can-gio", signal))[0];
  await demo.publish(second.id, second.version, "k5");
  const after = await demo.snapshots("can-gio", signal);
  assert.deepEqual(
    after.map((row) => row.status),
    ["PUBLISHED", "WITHDRAWN"],
  );
  // Chiến dịch chưa có ca chốt ⇒ INVALID_REPORT_STATE.
  await demo.createDraft("tra-vinh", "k6");
  const tv = (await demo.snapshots("tra-vinh", signal))[0];
  await assert.rejects(
    demo.publish(tv.id, tv.version, "k7"),
    code("INVALID_REPORT_STATE"),
  );
});

test("AC07: thu hồi thiếu lý do bị chặn; có lý do thì gửi reason + expectedVersion", async () => {
  assert.notEqual(withdrawalReasonError("   "), "");
  assert.equal(withdrawalReasonError("Sai số liệu"), "");
  const demo = createHm10Demo();
  await demo.createDraft("can-gio", "k1");
  const [draft] = await demo.snapshots("can-gio", signal);
  await demo.publish(draft.id, draft.version, "k2");
  const [published] = await demo.snapshots("can-gio", signal);
  await assert.rejects(
    demo.withdraw(published.id, " ", published.version, "k3"),
    code("VALIDATION_ERROR"),
  );
  await demo.withdraw(published.id, "Sai số liệu", published.version, "k4");
  await assert.rejects(
    demo.published("can-gio", signal),
    (e: unknown) => e instanceof ApiError && e.status === 404,
  );
  const { api, calls } = recorder();
  await createHttpHm10Service(api).withdraw("s1", "Sai", 2, "k5");
  assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
    reason: "Sai",
    expectedVersion: 2,
  });
});

test("AC05: XLSX lấy từ payload snapshot, chữ bắt đầu bằng = vẫn là văn bản", () => {
  const snapshot: Snapshot = decodeSnapshot(
    rawSnapshot({ payload: payload('=HYPERLINK("x")') }),
  );
  const rows = snapshotSheet(snapshot);
  const book = read(workbookBytes([{ name: "Bao cao", rows }]), {
    type: "array",
  });
  const sheet = book.Sheets["Bao cao"];
  const cells = utils.sheet_to_json<unknown[]>(sheet, { header: 1 });
  assert.equal(cells[1][1], snapshot.id);
  assert.equal(cells[2][1], 1);
  assert.equal(cells[6][1], snapshot.dataAsOf);
  assert.equal(sheet.B1.t, "s");
  assert.equal(sheet.B1.f, undefined);
  assert.match(String(sheet.B1.v), /^CG · =HYPERLINK/);
  // Hàng chỉ số khớp đúng payload; mẫu số 0 ghi "Chưa có dữ liệu".
  assert.deepEqual(cells[10], ["TNV duy nhất", 3]);
  assert.deepEqual(cells[13], ["Tỷ lệ tham gia (ca đã chốt)", NO_DATA, 0, 0]);
  assert.match(snapshotFilename(snapshot), /^bao-cao_CG_11111111_.*\.xlsx$/);
});

test("AC06: public không gửi token; 404 khi chưa công bố", async () => {
  const { publicApi, calls } = recorder(
    { error: "NOT_FOUND", message: "Chiến dịch chưa có báo cáo được công bố." },
    404,
  );
  await assert.rejects(
    createHttpPublicReportService(publicApi).published("c1", signal),
    (e: unknown) => e instanceof ApiError && e.status === 404,
  );
  assert.equal(
    calls[0].url,
    "https://api.test/api/v1/public/campaigns/c1/reports",
  );
  assert.equal(new Headers(calls[0].init.headers).get("Authorization"), null);
  const demo = createHm10Demo();
  await assert.rejects(
    demo.published("can-gio", signal),
    (e: unknown) => e instanceof ApiError && e.status === 404,
  );
});
