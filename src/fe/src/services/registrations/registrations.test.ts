import assert from "node:assert/strict";
import test from "node:test";
import { createFixedClock } from "../../contracts/ports.ts";
import { createApiConfig } from "../config.ts";
import { createApiClient } from "../http/client.ts";
import {
  type RegistrationCommand,
  type RegistrationSession,
} from "./contracts.ts";
import {
  createRegistrationFixture,
  registrationIds as ids,
} from "./fixtures.ts";
import { createMockRegistrationRepository } from "./mock.ts";
import { createRegistrationJournal } from "./journal.ts";
import { createHttpRegistrationService } from "./http.ts";
import { decodeRegistrationShift } from "./decode.ts";

const active = (id: string = ids.volunteer): RegistrationSession => ({
  status: "active",
  account: { id, displayName: "TNV mock" },
});
const selection = { campaignId: ids.campaign, shiftId: ids.shift };
const command = (
  idempotencyKey = crypto.randomUUID(),
  shiftId: string = ids.shift,
): RegistrationCommand => ({
  idempotencyKey,
  payload: { campaignId: ids.campaign, shiftId },
});
const immediate = async () => undefined;
function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

test("HM6 chỉ tạo sau command, cùng key replay không chiếm thêm chỗ, projection không lộ userId", async () => {
  const repo = createMockRegistrationRepository({ wait: immediate });
  const service = repo.forSession(() => active());
  assert.equal((await service.getShift(selection)).confirmedCount, 28);
  const request = command();
  const result = await service.execute(request);
  assert.equal(result.status, "confirmed");
  assert.deepEqual(await service.execute(request), result);
  assert.deepEqual(await service.check(request), result);
  const after = await service.getShift(selection);
  assert.equal(after.confirmedCount, 29);
  assert.equal(after.ownRegistration?.status, "CONFIRMED");
  assert.ok(!JSON.stringify(result).includes("userId"));
  assert.ok(!JSON.stringify(result).includes("email"));
  const duplicate = await service.execute(command());
  assert.equal(duplicate.status, "rejected");
  if (duplicate.status === "rejected")
    assert.equal(duplicate.code, "DUPLICATE");
  assert.equal((await service.getShift(selection)).confirmedCount, 29);
});

test("HM6 mock tuần tự hóa tranh chỗ cuối trong cùng repository", async () => {
  const seed = () => {
    const db = createRegistrationFixture();
    db.shifts[0].capacity = 29;
    return db;
  };
  const repo = createMockRegistrationRepository({ seed, wait: immediate });
  const a = repo.forSession(() => active());
  const b = repo.forSession(() => active(ids.second));
  const results = await Promise.all([
    a.execute(command()),
    b.execute(command()),
  ]);
  assert.equal(
    results.filter((result) => result.status === "confirmed").length,
    1,
  );
  const rejected = results.find((result) => result.status === "rejected");
  assert.ok(rejected?.status === "rejected" && rejected.code === "FULL");
  assert.equal((await a.getShift(selection)).confirmedCount, 29);
});

test("HM6 overlap xuyên chiến dịch bị từ chối, hai ca tiếp giáp không trùng", async () => {
  const repo = createMockRegistrationRepository({ wait: immediate });
  const service = repo.forSession(() => active());
  const result = await service.execute(command(undefined, ids.conflict));
  assert.ok(result.status === "rejected" && result.code === "CONFLICT");
  const adjacent = createMockRegistrationRepository({
    wait: immediate,
    seed: () => {
      const db = createRegistrationFixture();
      db.shifts[2].startTime = "2027-07-08T11:00:00+07:00";
      db.shifts[2].endTime = "2027-07-08T12:00:00+07:00";
      return db;
    },
  });
  assert.equal(
    (
      await adjacent
        .forSession(() => active())
        .execute(command(undefined, ids.conflict))
    ).status,
    "confirmed",
  );
});

test("HM6 cutoff dùng clock inject: đúng hạn đóng bị từ chối, trước giờ mở không đăng ký", async () => {
  for (const [instant, code] of [
    ["2027-07-02T18:00:00+07:00", "CLOSED"],
    ["2027-06-18T07:59:59+07:00", "NOT_OPEN"],
  ]) {
    const service = createMockRegistrationRepository({
      wait: immediate,
      clock: createFixedClock(instant),
    }).forSession(() => active());
    assert.equal((await service.getShift(selection)).availability, code);
    const result = await service.execute(command());
    assert.ok(result.status === "rejected" && result.code === code);
    assert.equal((await service.getShift(selection)).confirmedCount, 28);
  }
});

test("HM6 guest/inactive không ghi, IDOR và DRAFT không trả ca công khai", async () => {
  const repo = createMockRegistrationRepository({ wait: immediate });
  for (const session of [
    { status: "guest" } as const,
    { status: "inactive" } as const,
    active(ids.inactive),
  ]) {
    await assert.rejects(repo.forSession(() => session).execute(command()));
  }
  const service = repo.forSession(() => active());
  await assert.rejects(
    service.getShift({ campaignId: ids.otherCampaign, shiftId: ids.shift }),
  );
  await assert.rejects(
    service.getShift({ campaignId: "draft-private", shiftId: ids.draft }),
  );
  for (const [shiftId, code] of [
    [ids.cancelled, "CANCELLED"],
    [ids.full, "FULL"],
    [ids.closed, "CLOSED"],
  ]) {
    const result = await service.execute(command(undefined, shiftId));
    assert.ok(result.status === "rejected" && result.code === code);
  }
});

test("HM6 unknown sau commit qua reload đối soát cùng receipt, không replay sang actor/payload khác", async () => {
  const storage = memoryStorage();
  const repo = createMockRegistrationRepository({ storage, wait: immediate });
  const service = repo.forSession(() => active());
  repo.setScenario("unknown-after");
  const request = command();
  assert.equal((await service.execute(request)).status, "unknown");
  const reloaded = createMockRegistrationRepository({
    storage,
    wait: immediate,
  }).forSession(() => active());
  const receipt = await reloaded.check(request);
  assert.equal(receipt.status, "confirmed");
  assert.deepEqual(await reloaded.execute(request), receipt);
  assert.equal((await reloaded.getShift(selection)).confirmedCount, 29);
  await assert.rejects(
    repo.forSession(() => active(ids.second)).check(request),
  );
  await assert.rejects(
    reloaded.execute({
      ...request,
      payload: { campaignId: ids.campaign, shiftId: ids.conflict },
    }),
  );
});

test("HM6 pending không ghi sớm; network-before đối soát unknown rồi retry cùng key", async () => {
  const repo = createMockRegistrationRepository({ wait: immediate });
  const service = repo.forSession(() => active());
  repo.setScenario("network-before");
  const request = command();
  await assert.rejects(service.execute(request));
  assert.equal((await service.check(request)).status, "unknown");
  assert.equal((await service.getShift(selection)).confirmedCount, 28);
  repo.setScenario("pending");
  assert.equal((await service.execute(request)).status, "pending");
  assert.equal((await service.getShift(selection)).confirmedCount, 28);
  assert.equal((await service.check(request)).status, "confirmed");
  assert.equal((await service.getShift(selection)).confirmedCount, 29);
});

test("HM6 campaign CLOSED và completed bị từ chối bằng snapshot nguồn", async () => {
  for (const kind of ["CLOSED", "COMPLETED"]) {
    const service = createMockRegistrationRepository({
      wait: immediate,
      seed: () => {
        const db = createRegistrationFixture();
        if (kind === "CLOSED") db.shifts[0].campaignStatus = "CLOSED";
        else db.shifts[0].status = "COMPLETED";
        return db;
      },
    }).forSession(() => active());
    const result = await service.execute(command());
    assert.equal(result.status, "rejected");
  }
});

test("HM6 journal giữ key/payload/snapshot, phân tách actor và chặn dữ liệu hỏng", async () => {
  const storage = memoryStorage();
  const journal = createRegistrationJournal(storage);
  const service = createMockRegistrationRepository({
    wait: immediate,
  }).forSession(() => active());
  const entry = {
    command: command(),
    before: await service.getShift(selection),
  };
  journal.write(ids.volunteer, entry);
  assert.deepEqual(journal.read(ids.volunteer), entry);
  assert.equal(journal.read(ids.second), null);
  storage.setItem(`mhx.hm6.operation.${ids.volunteer}`, "broken");
  assert.throws(() => journal.read(ids.volunteer));
  journal.clear(ids.volunteer);
  assert.equal(journal.read(ids.volunteer), null);
});

test("HM6 decoder whitelist, timestamp có múi giờ và receipt phải khớp ca", async () => {
  const service = createMockRegistrationRepository({
    wait: immediate,
  }).forSession(() => active());
  const shift = await service.getShift(selection);
  const decoded = decodeRegistrationShift({
    ...shift,
    email: "private@example.test",
    contacts: ["secret"],
  });
  assert.ok(!("email" in decoded));
  assert.ok(!("contacts" in decoded));
  assert.throws(() =>
    decodeRegistrationShift({ ...shift, startTime: "2027-07-06T07:00:00" }),
  );
  assert.throws(() =>
    decodeRegistrationShift({ ...shift, confirmedCount: 41 }),
  );
});

test("HM6 HTTP dùng đúng key/body không userId, 204/5xx/malformed không thành success, không tự retry", async () => {
  const mock = createMockRegistrationRepository({ wait: immediate }).forSession(
    () => active(),
  );
  const receipt = await mock.execute(command());
  let response = new Response(JSON.stringify(receipt), { status: 201 });
  const calls: { url: string; init?: RequestInit }[] = [];
  const client = createApiClient(createApiConfig(), {
    getAccessToken: async () => "mock-access-test",
    fetcher: async (url, init) => {
      calls.push({ url: String(url), init });
      return response.clone();
    },
  });
  const service = createHttpRegistrationService(client);
  const request = command();
  assert.equal((await service.execute(request)).status, "confirmed");
  assert.equal(
    new Headers(calls[0].init?.headers).get("Idempotency-Key"),
    request.idempotencyKey,
  );
  assert.deepEqual(JSON.parse(String(calls[0].init?.body)), selection);
  assert.equal(calls[0].url, "https://api.example.test/api/v1/registrations");
  for (const next of [
    new Response(null, { status: 204 }),
    new Response("error", { status: 500 }),
    new Response('{"ok":true}', { status: 200 }),
  ]) {
    response = next;
    const count = calls.length;
    assert.equal((await service.execute(request)).status, "unknown");
    assert.equal(calls.length, count + 1);
  }
  response = new Response(JSON.stringify(receipt), { status: 200 });
  assert.equal(
    (await service.execute(command(undefined, ids.full))).status,
    "unknown",
  );
  response = new Response("", { status: 401 });
  await assert.rejects(service.check(request));
});
