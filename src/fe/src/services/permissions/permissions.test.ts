import assert from "node:assert/strict";
import test from "node:test";
import type { CommandIdentity } from "../../contracts/ports.ts";
import { createApiClient } from "../http/client.ts";
import { createApiConfig } from "../config.ts";
import {
  PermissionError,
  type PermissionCommand,
  type PermissionSession,
} from "./contracts.ts";
import { createPermissionFixture, permissionIds as ids } from "./fixtures.ts";
import { createMockPermissionRepository } from "./mock.ts";
import { createPermissionJournal } from "./command-journal.ts";
import {
  createHttpPermissionService,
  decodeAdministration,
  decodePermissionContext,
  decodePermissionOutcome,
} from "./http.ts";

function setup() {
  const repository = createMockPermissionRepository({ wait: async () => {} });
  let session: PermissionSession = { status: "active", accountId: ids.primary };
  const service = repository.forSession(() => session);
  const setActor = (accountId: string) => {
    session = { status: "active", accountId };
  };
  const command = (
    payload: PermissionCommand,
  ): CommandIdentity<PermissionCommand> => ({
    idempotencyKey: crypto.randomUUID(),
    payload,
  });
  return { repository, service, setActor, command };
}

test("HM2 journal chia theo tài khoản, giữ nguyên key/payload qua reload và không lưu contact", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
  const journal = createPermissionJournal(storage);
  const entry = {
    phase: "unknown" as const,
    command: {
      idempotencyKey: "same-key",
      payload: {
        type: "change-role" as const,
        accountId: ids.coordinator,
        role: "PRIMARY_COORDINATOR" as const,
        expectedRevision: "1",
      },
    },
  };
  journal.write(ids.primary, entry);
  assert.deepEqual(createPermissionJournal(storage).read(ids.primary), entry);
  assert.equal(journal.read(ids.coordinator), null);
  assert.equal([...data.values()].join().includes("@"), false);
  journal.clear(ids.primary);
  assert.equal(journal.read(ids.primary), null);
});

test("HM2 receipt mock vẫn đối soát sau khi tạo lại repository, không double apply", async () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
  const repository = createMockPermissionRepository({
    storage,
    wait: async () => {},
  });
  const service = repository.forSession(() => ({
    status: "active",
    accountId: ids.primary,
  }));
  const snapshot = await service.getAdministration();
  const command: CommandIdentity<PermissionCommand> = {
    idempotencyKey: "durable-key",
    payload: {
      type: "assign",
      campaignId: ids.campaignB,
      coordinatorId: ids.primary,
      expectedRevision: snapshot.revision,
    },
  };
  repository.setScenario("unknown-after");
  assert.equal((await service.execute(command)).status, "unknown");
  const restored = createMockPermissionRepository({
    storage,
    wait: async () => {},
  }).forSession(() => ({ status: "active", accountId: ids.primary }));
  assert.equal((await restored.check(command)).status, "confirmed");
  assert.equal((await restored.execute(command)).status, "confirmed");
  assert.equal(
    (await restored.getAdministration()).assignments.filter(
      (item) =>
        item.coordinatorId === ids.primary && item.campaignId === ids.campaignB,
    ).length,
    1,
  );
});

test("HM2 thay role điều phối giữ scope quản lý cũ nhưng không tự cấp quyền quản trị", async () => {
  const { service, command, setActor } = setup();
  const before = await service.getAdministration();
  assert.equal(
    (
      await service.execute(
        command({
          type: "change-role",
          accountId: ids.coordinator,
          role: "PRIMARY_COORDINATOR",
          expectedRevision: before.revision,
        }),
      )
    ).status,
    "confirmed",
  );
  assert.deepEqual(
    (await service.getAdministration()).assignments,
    before.assignments,
  );
  setActor(ids.coordinator);
  const context = await service.getContext();
  assert.deepEqual(context.capabilities.managedCampaignIds, [
    ids.campaignA,
    ids.campaignB,
  ]);
  assert.equal(context.capabilities.viewAdministration, false);
});

test("HM2 last PRIMARY ACTIVE được bảo vệ cho cả đổi role và khóa account", async () => {
  const { service, command } = setup();
  const before = await service.getAdministration();
  assert.equal(before.activePrimaryCount, 1); // PRIMARY inactive không tính.
  for (const payload of [
    {
      type: "change-role",
      accountId: ids.primary,
      role: "VOLUNTEER",
      expectedRevision: before.revision,
    },
    {
      type: "change-status",
      accountId: ids.primary,
      status: "INACTIVE",
      expectedRevision: before.revision,
    },
  ] as PermissionCommand[]) {
    const result = await service.execute(command(payload));
    assert.equal(result.status, "rejected");
    if (result.status === "rejected") assert.equal(result.code, "LAST_PRIMARY");
  }
  assert.deepEqual(await service.getAdministration(), before);
});

test("HM2 revoke last PRIMARY assignment không đổi role hay phân công chiến dịch khác", async () => {
  const { service, command } = setup();
  const before = await service.getAdministration();
  const assignment = before.assignments.find(
    (item) => item.coordinatorId === ids.primary,
  )!;
  const result = await service.execute(
    command({
      type: "revoke",
      campaignId: assignment.campaignId,
      assignmentId: assignment.id,
      expectedRevision: before.revision,
    }),
  );
  assert.equal(result.status, "confirmed");
  const after = await service.getAdministration();
  assert.deepEqual(after.accounts, before.accounts);
  assert.equal(after.assignments.length, before.assignments.length - 1);
  assert.deepEqual(
    after.assignments.filter((item) => item.campaignId === ids.campaignB),
    before.assignments.filter((item) => item.campaignId === ids.campaignB),
  );
  assert.equal(
    (await service.getContext()).capabilities.viewAdministration,
    true,
  );
  assert.equal(
    (await service.getContext()).capabilities.managedCampaignIds.includes(
      ids.campaignA,
    ),
    false,
  );
});

test("HM2 grant kiểm ACTIVE/role, chống trùng và không tự nâng vai trò", async () => {
  const { service, command } = setup();
  const before = await service.getAdministration();
  const invalid = await service.execute(
    command({
      type: "assign",
      campaignId: ids.campaignA,
      coordinatorId: ids.volunteer,
      expectedRevision: before.revision,
    }),
  );
  assert.equal(invalid.status, "rejected");
  const duplicate = await service.execute(
    command({
      type: "assign",
      campaignId: ids.campaignA,
      coordinatorId: ids.coordinator,
      expectedRevision: before.revision,
    }),
  );
  assert.equal(duplicate.status, "rejected");
  if (duplicate.status === "rejected")
    assert.equal(duplicate.code, "DUPLICATE");
  assert.equal(
    (await service.getAdministration()).accounts.find(
      (item) => item.id === ids.volunteer,
    )?.role,
    "VOLUNTEER",
  );
  const grant = command({
    type: "assign",
    campaignId: ids.campaignB,
    coordinatorId: ids.primary,
    expectedRevision: before.revision,
  });
  assert.equal((await service.execute(grant)).status, "confirmed");
  assert.equal((await service.execute(grant)).status, "confirmed"); // replay không double apply
  assert.equal(
    (await service.getAdministration()).assignments.filter(
      (item) =>
        item.campaignId === ids.campaignB && item.coordinatorId === ids.primary,
    ).length,
    1,
  );
});

test("HM2 không suy quyền theo tên PRIMARY, scope phân công và context không chứa email private", async () => {
  const { service, setActor, command } = setup();
  const before = await service.getAdministration();
  await service.execute(
    command({
      type: "change-status",
      accountId: ids.limited,
      status: "ACTIVE",
      expectedRevision: before.revision,
    }),
  );
  setActor(ids.limited);
  const context = await service.getContext();
  assert.equal(context.account.role, "PRIMARY_COORDINATOR");
  assert.equal(context.capabilities.changeRoles, false);
  assert.equal("email" in context.account, false);
  const snapshot = await service.getAdministration();
  assert.deepEqual(
    snapshot.campaigns.map((item) => item.id),
    [ids.campaignB],
  );
  const role = await service.execute(
    command({
      type: "change-role",
      accountId: ids.coordinator,
      role: "PRIMARY_COORDINATOR",
      expectedRevision: snapshot.revision,
    }),
  );
  assert.equal(role.status, "rejected");
  const revoke = await service.execute(
    command({
      type: "revoke",
      campaignId: ids.campaignA,
      assignmentId: before.assignments[0].id,
      expectedRevision: snapshot.revision,
    }),
  );
  assert.equal(revoke.status, "rejected");
  setActor(ids.coordinator);
  await assert.rejects(
    service.getAdministration(),
    (error: unknown) =>
      error instanceof PermissionError && error.code === "FORBIDDEN",
  );
  setActor(ids.inactive);
  await assert.rejects(
    service.getContext(),
    (error: unknown) =>
      error instanceof PermissionError && error.code === "INACTIVE",
  );
});

test("HM2 hai request khóa PRIMARY cạnh tranh vẫn để lại ít nhất một ACTIVE; stale không tự retry", async () => {
  const { service, repository, setActor, command } = setup();
  let snapshot = await service.getAdministration();
  await service.execute(
    command({
      type: "change-status",
      accountId: ids.limited,
      status: "ACTIVE",
      expectedRevision: snapshot.revision,
    }),
  );
  snapshot = await service.getAdministration();
  const secondService = repository.forSession(() => ({
    status: "active",
    accountId: ids.limited,
  }));
  const outcomes = await Promise.allSettled([
    service.execute(
      command({
        type: "change-status",
        accountId: ids.limited,
        status: "INACTIVE",
        expectedRevision: snapshot.revision,
      }),
    ),
    secondService.execute(
      command({
        type: "change-status",
        accountId: ids.primary,
        status: "INACTIVE",
        expectedRevision: snapshot.revision,
      }),
    ),
  ]);
  assert.equal(
    outcomes.filter(
      (item) =>
        item.status === "fulfilled" && item.value.status === "confirmed",
    ).length,
    1,
  );
  for (const item of outcomes) {
    if (item.status === "rejected")
      assert.ok(
        item.reason instanceof PermissionError &&
          item.reason.code === "INACTIVE",
      );
    else if (item.value.status === "rejected")
      assert.ok(
        ["STALE", "FORBIDDEN", "LAST_PRIMARY"].includes(item.value.code),
      );
  }
  // Người thứ hai đã INACTIVE nên command có thể bị từ chối ngay trước apply.
  setActor(ids.primary);
  assert.equal((await service.getAdministration()).activePrimaryCount, 1);
});

test("HM2 unknown sau commit và pending đối soát bằng cùng key/payload, không ghi trùng", async () => {
  const { service, repository, command } = setup();
  let snapshot = await service.getAdministration();
  const request = command({
    type: "assign",
    campaignId: ids.campaignB,
    coordinatorId: ids.primary,
    expectedRevision: snapshot.revision,
  });
  repository.setScenario("unknown-after");
  assert.equal((await service.execute(request)).status, "unknown");
  assert.equal((await service.check(request)).status, "confirmed");
  assert.equal((await service.execute(request)).status, "confirmed");
  await assert.rejects(
    service.execute({
      ...request,
      payload: { ...request.payload, expectedRevision: "changed" },
    }),
    /nội dung khác/,
  );
  snapshot = await service.getAdministration();
  assert.equal(
    snapshot.assignments.filter(
      (item) =>
        item.campaignId === ids.campaignB && item.coordinatorId === ids.primary,
    ).length,
    1,
  );
  const pending = command({
    type: "change-status",
    accountId: ids.volunteer,
    status: "INACTIVE",
    expectedRevision: snapshot.revision,
  });
  repository.setScenario("pending");
  assert.equal((await service.execute(pending)).status, "pending");
  assert.equal(
    (await service.getAdministration()).accounts.find(
      (item) => item.id === ids.volunteer,
    )?.status,
    "ACTIVE",
  );
  assert.equal((await service.check(pending)).status, "confirmed");
});

test("HM2 lỗi trước gửi không tự áp dụng; revision cũ bị từ chối; cache không lộ cho phiên khác", async () => {
  const { service, repository, setActor, command } = setup();
  const snapshot = await service.getAdministration();
  const request = command({
    type: "change-status",
    accountId: ids.volunteer,
    status: "INACTIVE",
    expectedRevision: snapshot.revision,
  });
  repository.setScenario("network-before");
  await assert.rejects(service.execute(request), /Chưa gửi được/);
  assert.equal((await service.check(request)).status, "unknown");
  assert.equal((await service.getAdministration()).revision, snapshot.revision);
  await service.execute(request);
  const stale = await service.execute(
    command({
      type: "change-status",
      accountId: ids.coordinator,
      status: "INACTIVE",
      expectedRevision: snapshot.revision,
    }),
  );
  assert.equal(stale.status, "rejected");
  if (stale.status === "rejected") assert.equal(stale.code, "STALE");
  setActor(ids.coordinator);
  await assert.rejects(service.check(request), /phiên hoặc nội dung khác/);
});

test("HM2 decoder whitelist role/nullable-independent assignment, không nhận capability sai hay success không rõ", async () => {
  const db = createPermissionFixture();
  const snapshot = decodeAdministration({
    ...db,
    revision: "1",
    activePrimaryCount: 1,
    secret: "never",
    assignments: db.assignments.map((item) => ({ ...item, role: "ADMIN" })),
  });
  assert.equal("secret" in snapshot, false);
  assert.equal("role" in snapshot.assignments[0], false);
  const context = decodePermissionContext({
    account: db.accounts[0],
    capabilities: db.grants[ids.primary],
  });
  assert.equal("email" in context.account, false);
  assert.throws(() =>
    decodePermissionContext({
      account: db.accounts[0],
      capabilities: { ...db.grants[ids.primary], changeRoles: "true" },
    }),
  );
  assert.throws(() => decodePermissionOutcome({ ok: true }));
  assert.throws(() =>
    decodeAdministration({
      ...db,
      revision: "1",
      activePrimaryCount: 1,
      accounts: [{ ...db.accounts[0], role: "ADMIN" }],
    }),
  );
});

test("HM2 HTTP whitelist command, giữ key, mạng/decode không bị coi là confirmed", async () => {
  const requests: { url: string; body: unknown; key: string | null }[] = [];
  const client = createApiClient(createApiConfig(), {
    fetcher: async (url, init) => {
      requests.push({
        url: String(url),
        body: JSON.parse(String(init?.body)),
        key: new Headers(init?.headers).get("Idempotency-Key"),
      });
      return Response.json({
        status: "confirmed",
        snapshot: { revision: "2" },
      });
    },
  });
  const service = createHttpPermissionService(client);
  const request: CommandIdentity<PermissionCommand> = {
    idempotencyKey: "same-key",
    payload: {
      type: "change-role",
      accountId: "id/escaped",
      role: "COORDINATOR",
      expectedRevision: "1",
      secret: "drop",
    } as PermissionCommand,
  };
  assert.equal((await service.execute(request)).status, "confirmed");
  assert.deepEqual(requests, [
    {
      url: "https://api.example.test/api/v1/coordinator/users/id%2Fescaped/role",
      body: { role: "COORDINATOR", expectedRevision: "1" },
      key: "same-key",
    },
  ]);
  for (const fetcher of [
    async () => {
      throw new Error("lost");
    },
    async () => Response.json({ ok: true }),
    async () => new Response(null, { status: 500 }),
  ]) {
    const failing = createHttpPermissionService(
      createApiClient(createApiConfig(), { fetcher }),
    );
    assert.equal((await failing.execute(request)).status, "unknown");
  }
  const denied = createHttpPermissionService(
    createApiClient(createApiConfig(), {
      fetcher: async () => new Response(null, { status: 403 }),
    }),
  );
  assert.equal((await denied.execute(request)).status, "rejected");
  await assert.rejects(
    denied.getContext(),
    (error: unknown) =>
      error instanceof PermissionError && error.code === "FORBIDDEN",
  );
});
