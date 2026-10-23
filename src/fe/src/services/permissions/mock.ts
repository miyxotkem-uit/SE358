import type { CommandIdentity } from "../../contracts/ports.ts";
import {
  PermissionError,
  type AdministrationSnapshot,
  type PermissionCommand,
  type PermissionContext,
  type PermissionOutcome,
  type PermissionService,
  type PermissionSession,
} from "./contracts.ts";
import {
  createPermissionFixture,
  type PermissionDatabase,
} from "./fixtures.ts";

export const PERMISSION_MOCK_KEY = "mhx.hm2.permissions.v1";
export type PermissionScenario =
  "normal" | "network-before" | "reject" | "unknown-after" | "pending";
type Ledger = {
  actorId: string;
  command: CommandIdentity<PermissionCommand>;
  result: PermissionOutcome;
};

export function createMockPermissionRepository(
  options: {
    storage?: Pick<Storage, "getItem" | "setItem">;
    seed?: () => PermissionDatabase;
    wait?: () => Promise<void>;
  } = {},
) {
  let memory = (options.seed ?? createPermissionFixture)();
  let scenario: PermissionScenario = "normal";
  let readFailure = false;
  let queue: Promise<unknown> = Promise.resolve();
  const ledger = new Map<string, Ledger>();
  const listeners = new Set<() => void>();
  const wait =
    options.wait ??
    (() => new Promise<void>((resolve) => setTimeout(resolve, 300)));
  const read = (): PermissionDatabase => {
    const raw = options.storage?.getItem(PERMISSION_MOCK_KEY);
    if (raw) {
      try {
        const value = JSON.parse(raw) as PermissionDatabase & {
          operationLedger?: [string, Ledger][];
        };
        if (
          Number.isInteger(value.revision) &&
          Array.isArray(value.accounts) &&
          Array.isArray(value.assignments) &&
          Array.isArray(value.campaigns) &&
          value.grants
        ) {
          if (Array.isArray(value.operationLedger))
            for (const [key, entry] of value.operationLedger) {
              const current = ledger.get(key);
              if (
                !current ||
                (current.result.status === "pending" &&
                  entry.result.status !== "pending")
              )
                ledger.set(key, entry);
            }
          return value;
        }
      } catch {
        /* Không dùng dữ liệu hỏng làm nguồn quyền. */
      }
      throw new PermissionError(
        "NETWORK",
        "Dữ liệu mock bị hỏng. Xóa dữ liệu thử HM2 rồi tải lại.",
      );
    }
    return structuredClone(memory);
  };
  const write = (db: PermissionDatabase) => {
    options.storage?.setItem(
      PERMISSION_MOCK_KEY,
      JSON.stringify({ ...db, operationLedger: [...ledger.entries()] }),
    );
    memory = structuredClone(db);
  };
  function atomic<T>(fn: () => Promise<T>): Promise<T> {
    const next = queue.then(fn);
    queue = next.catch(() => undefined);
    return next;
  }
  function actor(db: PermissionDatabase, session: PermissionSession) {
    if (session.status !== "active")
      throw new PermissionError(
        session.status === "inactive" ? "INACTIVE" : "UNAUTHENTICATED",
        "Cần phiên đăng nhập hợp lệ.",
      );
    const account = db.accounts.find((item) => item.id === session.accountId);
    if (!account)
      throw new PermissionError(
        "UNAUTHENTICATED",
        "Không tìm thấy tài khoản của phiên hiện tại.",
      );
    if (account.status !== "ACTIVE")
      throw new PermissionError("INACTIVE", "Tài khoản đã bị tạm khóa.");
    const capabilities = db.grants[account.id];
    if (!capabilities)
      throw new PermissionError("FORBIDDEN", "Chưa được cấp quyền thao tác.");
    return { account, capabilities };
  }
  function administration(
    db: PermissionDatabase,
    session: PermissionSession,
  ): AdministrationSnapshot {
    const current = actor(db, session);
    if (!current.capabilities.viewAdministration)
      throw new PermissionError(
        "FORBIDDEN",
        "Phiên hiện tại không có quyền mở Quản trị điều phối.",
      );
    const scope = new Set(current.capabilities.assignmentCampaignIds);
    return structuredClone({
      revision: String(db.revision),
      accounts: db.accounts,
      campaigns: db.campaigns.filter((item) => scope.has(item.id)),
      assignments: db.assignments.filter((item) => scope.has(item.campaignId)),
      activePrimaryCount: db.accounts.filter(
        (item) =>
          item.role === "PRIMARY_COORDINATOR" && item.status === "ACTIVE",
      ).length,
    });
  }
  function apply(
    db: PermissionDatabase,
    session: PermissionSession,
    payload: PermissionCommand,
  ): PermissionOutcome {
    const current = actor(db, session);
    const rights = current.capabilities;
    if (!rights.viewAdministration)
      throw new PermissionError("FORBIDDEN", "Không có quyền quản trị.");
    if (payload.expectedRevision !== String(db.revision))
      throw new PermissionError(
        "STALE",
        "Dữ liệu đã thay đổi. Tải lại và xác nhận trên dữ liệu mới.",
      );
    if (payload.type === "change-role" || payload.type === "change-status") {
      if (
        !(payload.type === "change-role"
          ? rights.changeRoles
          : rights.changeAccountStatus)
      )
        throw new PermissionError(
          "FORBIDDEN",
          "Bạn không được cấp quyền thay đổi tài khoản.",
        );
      const target = db.accounts.find((item) => item.id === payload.accountId);
      if (!target)
        throw new PermissionError("NOT_FOUND", "Không tìm thấy tài khoản.");
      const removesPrimary =
        target.role === "PRIMARY_COORDINATOR" &&
        target.status === "ACTIVE" &&
        (payload.type === "change-role"
          ? payload.role !== "PRIMARY_COORDINATOR"
          : payload.status !== "ACTIVE");
      if (
        removesPrimary &&
        db.accounts.filter(
          (item) =>
            item.role === "PRIMARY_COORDINATOR" && item.status === "ACTIVE",
        ).length <= 1
      )
        throw new PermissionError(
          "LAST_PRIMARY",
          "Không thể thay đổi Điều phối viên chính ACTIVE cuối cùng của toàn hệ thống.",
        );
      if (payload.type === "change-role") {
        if (
          !["VOLUNTEER", "COORDINATOR", "PRIMARY_COORDINATOR"].includes(
            payload.role,
          )
        )
          throw new PermissionError("INVALID", "Vai trò không hợp lệ.");
        if (target.role === payload.role)
          throw new PermissionError("INVALID", "Vai trò không thay đổi.");
        target.role = payload.role;
        // Thu hồi grant nhạy cảm khi đổi role; không tự cấp grant mới từ tên role.
        const previousGrant = db.grants[target.id];
        db.grants[target.id] = {
          viewAdministration: false,
          changeRoles: false,
          changeAccountStatus: false,
          assignmentCampaignIds: [],
          managedCampaignIds:
            payload.role === "VOLUNTEER"
              ? []
              : (previousGrant?.managedCampaignIds ?? []),
          createCampaign:
            payload.role === "VOLUNTEER"
              ? false
              : (previousGrant?.createCampaign ?? false),
        };
      } else {
        if (
          !["ACTIVE", "INACTIVE"].includes(payload.status) ||
          target.status === payload.status
        )
          throw new PermissionError(
            "INVALID",
            "Trạng thái không thay đổi hoặc không hợp lệ.",
          );
        target.status = payload.status;
      }
    } else {
      if (!rights.assignmentCampaignIds.includes(payload.campaignId))
        throw new PermissionError(
          "FORBIDDEN",
          "Không có quyền phân công trong chiến dịch này.",
        );
      if (!db.campaigns.some((item) => item.id === payload.campaignId))
        throw new PermissionError("NOT_FOUND", "Không tìm thấy chiến dịch.");
      if (payload.type === "assign") {
        const target = db.accounts.find(
          (item) => item.id === payload.coordinatorId,
        );
        if (
          !target ||
          target.status !== "ACTIVE" ||
          target.role === "VOLUNTEER"
        )
          throw new PermissionError(
            "INVALID",
            "Chỉ phân công tài khoản điều phối đang hoạt động.",
          );
        if (
          db.assignments.some(
            (item) =>
              item.campaignId === payload.campaignId &&
              item.coordinatorId === target.id,
          )
        )
          throw new PermissionError(
            "DUPLICATE",
            "Tài khoản đã được phân công trong chiến dịch này.",
          );
        db.assignments.push({
          id: crypto.randomUUID(),
          campaignId: payload.campaignId,
          coordinatorId: target.id,
        });
        const targetGrant = db.grants[target.id];
        if (targetGrant)
          targetGrant.managedCampaignIds = [
            ...new Set([...targetGrant.managedCampaignIds, payload.campaignId]),
          ];
      } else {
        const target = db.assignments.find(
          (item) =>
            item.id === payload.assignmentId &&
            item.campaignId === payload.campaignId,
        );
        if (!target)
          throw new PermissionError(
            "NOT_FOUND",
            "Phân công đã bị thu hồi hoặc không tồn tại.",
          );
        db.assignments = db.assignments.filter((item) => item.id !== target.id);
        const targetGrant = db.grants[target.coordinatorId];
        if (targetGrant)
          targetGrant.managedCampaignIds =
            targetGrant.managedCampaignIds.filter(
              (id) => id !== payload.campaignId,
            );
        // Không dùng guard LAST_PRIMARY hoặc sửa global role khi revoke.
      }
    }
    db.revision++;
    write(db);
    return { status: "confirmed", snapshot: { revision: String(db.revision) } };
  }
  function validatedApply(
    db: PermissionDatabase,
    session: PermissionSession,
    payload: PermissionCommand,
  ): PermissionOutcome {
    try {
      return apply(db, session, payload);
    } catch (error) {
      if (error instanceof PermissionError)
        return { status: "rejected", code: error.code, message: error.message };
      throw error;
    }
  }
  function findEntry(
    session: PermissionSession,
    command: CommandIdentity<PermissionCommand>,
  ) {
    const entry = ledger.get(command.idempotencyKey);
    if (
      entry &&
      (session.status !== "active" ||
        entry.actorId !== session.accountId ||
        JSON.stringify(entry.command.payload) !==
          JSON.stringify(command.payload))
    )
      throw new PermissionError(
        "FORBIDDEN",
        "Không thể dùng lại key với phiên hoặc nội dung khác.",
      );
    return entry;
  }
  function forSession(getSession: () => PermissionSession): PermissionService {
    return {
      mode: "mock",
      async getContext(): Promise<PermissionContext> {
        await wait();
        if (readFailure) {
          readFailure = false;
          throw new PermissionError(
            "NETWORK",
            "Chưa tải được quyền. Vui lòng thử lại.",
          );
        }
        const current = actor(read(), getSession());
        return structuredClone({
          account: {
            id: current.account.id,
            fullName: current.account.fullName,
            role: current.account.role,
            status: current.account.status,
          },
          capabilities: current.capabilities,
        });
      },
      async getAdministration() {
        await wait();
        return administration(read(), getSession());
      },
      execute(command) {
        const session = getSession();
        return atomic(async () => {
          await wait();
          actor(read(), session);
          const previous = findEntry(session, command);
          if (previous) return structuredClone(previous.result);
          const outcome = scenario;
          scenario = "normal";
          if (outcome === "network-before")
            throw new PermissionError(
              "NETWORK",
              "Chưa gửi được thao tác. Hãy kiểm tra kết quả trước khi thử lại.",
            );
          const result: PermissionOutcome =
            outcome === "reject"
              ? {
                  status: "rejected",
                  code: "FORBIDDEN",
                  message: "Quyền đã bị thu hồi. Thao tác bị từ chối (mock).",
                }
              : outcome === "pending"
                ? { status: "pending", operationId: command.idempotencyKey }
                : validatedApply(read(), session, command.payload);
          ledger.set(command.idempotencyKey, {
            actorId: session.status === "active" ? session.accountId : "",
            command: structuredClone(command),
            result: structuredClone(result),
          });
          write(read());
          return outcome === "unknown-after"
            ? { status: "unknown", operationId: command.idempotencyKey }
            : structuredClone(result);
        });
      },
      check(command) {
        const session = getSession();
        return atomic(async () => {
          await wait();
          actor(read(), session);
          const entry = findEntry(session, command);
          if (!entry) return { status: "unknown" };
          if (entry.result.status === "pending")
            entry.result = validatedApply(
              read(),
              session,
              entry.command.payload,
            );
          write(read());
          return structuredClone(entry.result);
        });
      },
      subscribe(listener) {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
    };
  }
  return {
    forSession,
    setScenario(value: PermissionScenario) {
      scenario = value;
    },
    failNextRead() {
      readFailure = true;
    },
    invalidate() {
      listeners.forEach((listener) => listener());
    },
    reset() {
      memory = (options.seed ?? createPermissionFixture)();
      ledger.clear();
      write(memory);
      listeners.forEach((listener) => listener());
    },
  };
}
