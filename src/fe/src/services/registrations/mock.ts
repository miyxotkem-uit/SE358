import { createFixedClock, type Clock } from "../../contracts/ports.ts";
import type { ShiftSelection } from "../../types/ui.ts";
import {
  RegistrationError,
  type AvailabilityCode,
  type RegistrationCommand,
  type RegistrationOutcome,
  type RegistrationService,
  type RegistrationSession,
  type RegistrationShiftDTO,
} from "./contracts.ts";
import {
  createRegistrationFixture,
  registrationIds,
  registrationMockTime,
  type RegistrationDatabase,
  type StoredShift,
} from "./fixtures.ts";

export const REGISTRATION_MOCK_KEY = "mhx.hm6.repository.v1";
export type RegistrationScenario =
  | "normal"
  | "network-before"
  | "unknown-after"
  | "pending"
  | "full"
  | "conflict"
  | "closed"
  | "reject";
interface LedgerEntry {
  actorId: string;
  command: RegistrationCommand;
  result: RegistrationOutcome;
}
type StoredDatabase = RegistrationDatabase & {
  ledger: [string, LedgerEntry][];
};
/** Một nguồn mock cho snapshot, đăng ký và receipt. Không phải transaction DB. */
export function createMockRegistrationRepository(
  options: {
    storage?: Pick<Storage, "getItem" | "setItem">;
    seed?: () => RegistrationDatabase;
    clock?: Clock;
    wait?: () => Promise<void>;
  } = {},
) {
  const clock = options.clock ?? createFixedClock(registrationMockTime);
  let memory: StoredDatabase = {
    ...(options.seed ?? createRegistrationFixture)(),
    ledger: [],
  };
  let nextScenario: RegistrationScenario = "normal";
  let failRead = false;
  let queue = Promise.resolve();
  const wait =
    options.wait ??
    (() => new Promise<void>((resolve) => setTimeout(resolve, 400)));
  function read(): StoredDatabase {
    const raw = options.storage?.getItem(REGISTRATION_MOCK_KEY);
    if (!raw) return structuredClone(memory);
    try {
      const db = JSON.parse(raw) as StoredDatabase;
      if (
        !Array.isArray(db.shifts) ||
        !Array.isArray(db.registrations) ||
        !Array.isArray(db.ledger)
      )
        throw new Error();
      return db;
    } catch {
      throw new RegistrationError(
        "NETWORK",
        "Dữ liệu mock HM6 bị hỏng. Hãy đặt lại mock.",
      );
    }
  }
  function write(db: StoredDatabase) {
    options.storage?.setItem(REGISTRATION_MOCK_KEY, JSON.stringify(db));
    memory = structuredClone(db);
  }
  function atomic<T>(fn: () => Promise<T>) {
    const task = queue.then(fn);
    queue = task.then(
      () => undefined,
      () => undefined,
    );
    return task;
  }
  function getShift(db: RegistrationDatabase, selection: ShiftSelection) {
    const shift = db.shifts.find(
      (item) =>
        item.id === selection.shiftId &&
        item.campaignId === selection.campaignId &&
        item.campaignStatus !== "DRAFT",
    );
    if (!shift)
      throw new RegistrationError(
        "NOT_FOUND",
        "Không tìm thấy ca công khai trong chiến dịch này.",
      );
    return shift;
  }
  function availability(
    db: RegistrationDatabase,
    shift: StoredShift,
  ): AvailabilityCode {
    const now = Date.parse(clock.now());
    if (shift.status === "CANCELLED") return "CANCELLED";
    if (shift.status === "COMPLETED") return "COMPLETED";
    if (shift.campaignStatus !== "PUBLISHED") return "CAMPAIGN_CLOSED";
    if (now < Date.parse(shift.registrationOpenAt)) return "NOT_OPEN";
    if (
      now >= Date.parse(shift.registrationCloseAt) ||
      now >= Date.parse(shift.startTime)
    )
      return "CLOSED";
    if (
      shift.seedConfirmed +
        db.registrations.filter((r) => r.shiftId === shift.id).length >=
      shift.capacity
    )
      return "FULL";
    return "AVAILABLE";
  }
  function snapshot(
    db: RegistrationDatabase,
    shift: StoredShift,
    session: RegistrationSession,
  ): RegistrationShiftDTO {
    const own =
      session.status === "active"
        ? db.registrations.find(
            (r) => r.userId === session.account.id && r.shiftId === shift.id,
          )
        : undefined;
    // Whitelist projection: không đưa userId, ledger hoặc contact TNV khác vào UI.
    return {
      id: shift.id,
      campaignId: shift.campaignId,
      campaignTitle: shift.campaignTitle,
      activityId: shift.activityId,
      name: shift.name,
      location: shift.location,
      startTime: shift.startTime,
      endTime: shift.endTime,
      registrationOpenAt: shift.registrationOpenAt,
      registrationCloseAt: shift.registrationCloseAt,
      transferCancelDeadline: shift.transferCancelDeadline,
      capacity: shift.capacity,
      confirmedCount:
        shift.seedConfirmed +
        db.registrations.filter((r) => r.shiftId === shift.id).length,
      status: shift.status,
      version: shift.version,
      asOf: clock.now(),
      availability: availability(db, shift),
      ownRegistration: own
        ? {
            id: own.id,
            campaignId: own.campaignId,
            shiftId: own.shiftId,
            status: own.status,
            createdAt: own.createdAt,
          }
        : null,
    };
  }
  function actor(session: RegistrationSession) {
    if (session.status !== "active")
      throw new RegistrationError(
        session.status === "inactive" ? "INACTIVE" : "UNAUTHENTICATED",
        "Cần tài khoản hoạt động để đăng ký ca.",
      );
    if (session.account.id === registrationIds.inactive)
      throw new RegistrationError("INACTIVE", "Tài khoản đã bị tạm khóa.");
    return session.account.id;
  }
  function apply(
    db: StoredDatabase,
    session: RegistrationSession,
    command: RegistrationCommand,
  ): RegistrationOutcome {
    const userId = actor(session);
    const shift = getShift(db, command.payload);
    if (
      db.registrations.some(
        (r) => r.userId === userId && r.shiftId === shift.id,
      )
    )
      return {
        status: "rejected",
        code: "DUPLICATE",
        message: "Bạn đã có đăng ký được xác nhận trong ca này.",
      };
    const code = availability(db, shift);
    if (code !== "AVAILABLE")
      return {
        status: "rejected",
        code,
        message:
          code === "FULL"
            ? "Ca đã đủ người. Đăng ký chưa được tạo."
            : "Ca không còn nhận đăng ký. Đăng ký chưa được tạo.",
      };
    if (
      db.registrations.some((r) => {
        if (r.userId !== userId) return false;
        const existing = db.shifts.find((s) => s.id === r.shiftId);
        return (
          existing &&
          Date.parse(shift.startTime) < Date.parse(existing.endTime) &&
          Date.parse(existing.startTime) < Date.parse(shift.endTime)
        );
      })
    )
      return {
        status: "rejected",
        code: "CONFLICT",
        message:
          "Ca này trùng lịch của bạn, kể cả ở chiến dịch khác. Những đăng ký hiện tại được giữ nguyên.",
      };
    const registration = {
      id: crypto.randomUUID(),
      campaignId: shift.campaignId,
      shiftId: shift.id,
      status: "CONFIRMED" as const,
      createdAt: clock.now(),
    };
    db.registrations.push({ ...registration, userId });
    shift.version++;
    return {
      status: "confirmed",
      snapshot: { registration, shift: snapshot(db, shift, session) },
    };
  }
  function entry(
    db: StoredDatabase,
    actorId: string,
    command: RegistrationCommand,
  ) {
    const found = db.ledger.find(
      ([key]) => key === command.idempotencyKey,
    )?.[1];
    if (
      found &&
      (found.actorId !== actorId ||
        found.command.payload.campaignId !== command.payload.campaignId ||
        found.command.payload.shiftId !== command.payload.shiftId)
    )
      throw new RegistrationError(
        "FORBIDDEN",
        "Mã yêu cầu không thuộc tài khoản hoặc nội dung này.",
      );
    return found;
  }
  function forSession(
    getSession: () => RegistrationSession,
  ): RegistrationService {
    return {
      mode: "mock",
      async getShift(selection) {
        await wait();
        if (failRead) {
          failRead = false;
          throw new RegistrationError(
            "NETWORK",
            "Chưa tải được ca tình nguyện. Vui lòng thử lại.",
          );
        }
        const db = read();
        return snapshot(db, getShift(db, selection), getSession());
      },
      execute(command) {
        const session = getSession();
        return atomic(async () => {
          await wait();
          const actorId = actor(session);
          const db = read();
          const previous = entry(db, actorId, command);
          if (previous) return structuredClone(previous.result);
          const scenario = nextScenario;
          nextScenario = "normal";
          if (scenario === "network-before")
            throw new RegistrationError(
              "NETWORK",
              "Chưa nhận được phản hồi. Kiểm tra kết quả trước khi gửi lại cùng thao tác.",
            );
          const forced = {
            full: ["FULL", "Ca đã đủ người. Đăng ký chưa được tạo."],
            conflict: [
              "CONFLICT",
              "Ca này trùng lịch của bạn. Những đăng ký hiện tại được giữ nguyên.",
            ],
            closed: ["CLOSED", "Đã hết hạn đăng ký ca. Đăng ký chưa được tạo."],
            reject: ["FORBIDDEN", "Phiên hiện tại không được phép đăng ký ca."],
          }[scenario as "full" | "conflict" | "closed" | "reject"];
          const result: RegistrationOutcome = forced
            ? { status: "rejected", code: forced[0], message: forced[1] }
            : scenario === "pending"
              ? { status: "pending", operationId: command.idempotencyKey }
              : apply(db, session, command);
          db.ledger.push([
            command.idempotencyKey,
            { actorId, command: structuredClone(command), result },
          ]);
          write(db);
          return scenario === "unknown-after"
            ? { status: "unknown", operationId: command.idempotencyKey }
            : structuredClone(result);
        });
      },
      check(command) {
        const session = getSession();
        return atomic(async () => {
          await wait();
          const actorId = actor(session);
          const db = read();
          const previous = entry(db, actorId, command);
          if (!previous) return { status: "unknown" };
          if (previous.result.status === "pending") {
            previous.result = apply(db, session, previous.command);
            write(db);
          }
          return structuredClone(previous.result);
        });
      },
    };
  }
  return {
    forSession,
    setScenario: (value: RegistrationScenario) => {
      nextScenario = value;
    },
    failNextRead: () => {
      failRead = true;
    },
    reset: () => {
      nextScenario = "normal";
      write({ ...(options.seed ?? createRegistrationFixture)(), ledger: [] });
    },
  };
}
