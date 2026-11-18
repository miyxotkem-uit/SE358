import { ApiError } from "../../../services/http/client.ts";
import type {
  AttendanceRow,
  AttendanceSheet,
  Hm9Service,
} from "./contracts.ts";

const HOUR = 3_600_000;
const reject = (
  status: number,
  code: string,
  message: string,
  details?: Record<string, unknown>,
) =>
  new ApiError("http", message, status, code, {
    serverMessage: message,
    details,
  });

/**
 * Bản demo trong bộ nhớ (chỉ dev): mô phỏng quy tắc BE để thử giao diện, không thay kiểm tra ở Java.
 * Giờ ca tính theo `now()` lúc tạo để luôn có ca đang diễn ra / đã kết thúc / đã chốt / sắp tới.
 */
export function createHm9Demo(now: () => number = Date.now): Hm9Service {
  const base = now();
  const iso = (offset: number) => new Date(base + offset).toISOString();
  const people = (
    prefix: string,
    statuses: (AttendanceRow["status"] | null)[],
  ) =>
    statuses.map((status, i): AttendanceRow => ({
      registrationId: `${prefix}-${i + 1}`,
      volunteerName: ["Nguyễn An", "Trần Bình", "Lê Chi", "Phạm Dũng", "Võ Hà"][
        i % 5
      ],
      email: `tnv${i + 1}.${prefix}@example.com`,
      status: status ?? "UNMARKED",
      reason: null,
      version: status === null ? null : 0,
      missing: status === null,
    }));
  const shifts = new Map<
    string,
    { sheet: AttendanceSheet["shift"]; rows: ReturnType<typeof people> }
  >([
    [
      "dd-dang-dien-ra",
      {
        sheet: {
          id: "dd-dang-dien-ra",
          campaignId: "can-gio",
          name: "Ca đang diễn ra",
          startTime: iso(-HOUR),
          endTime: iso(2 * HOUR),
          status: "SCHEDULED",
          attendanceClosedAt: null,
        },
        rows: people("dr", ["UNMARKED", "UNMARKED", null, "UNMARKED"]),
      },
    ],
    [
      "dd-da-ket-thuc",
      {
        sheet: {
          id: "dd-da-ket-thuc",
          campaignId: "can-gio",
          name: "Ca đã kết thúc",
          startTime: iso(-5 * HOUR),
          endTime: iso(-HOUR),
          status: "SCHEDULED",
          attendanceClosedAt: null,
        },
        rows: people("kt", ["PRESENT", "PRESENT", "PRESENT", "ABSENT"]),
      },
    ],
    [
      "dd-da-chot",
      {
        sheet: {
          id: "dd-da-chot",
          campaignId: "can-gio",
          name: "Ca đã chốt",
          startTime: iso(-30 * HOUR),
          endTime: iso(-26 * HOUR),
          status: "COMPLETED",
          attendanceClosedAt: iso(-25 * HOUR),
        },
        rows: people("ch", ["PRESENT", "ABSENT", "PRESENT"]),
      },
    ],
    [
      "dd-sap-toi",
      {
        sheet: {
          id: "dd-sap-toi",
          campaignId: "can-gio",
          name: "Ca sắp tới",
          startTime: iso(24 * HOUR),
          endTime: iso(28 * HOUR),
          status: "SCHEDULED",
          attendanceClosedAt: null,
        },
        rows: people("st", ["UNMARKED", "UNMARKED"]),
      },
    ],
  ]);
  const done = new Set<string>();
  const find = (shiftId: string) => {
    const shift = shifts.get(shiftId);
    if (!shift) throw reject(404, "NOT_FOUND", "Không tìm thấy ca.");
    return shift;
  };
  /** Cùng key ⇒ phát lại kết quả, không ghi lần hai (AC07). */
  const once = (key: string, run: () => void) => {
    if (done.has(key)) return;
    run();
    done.add(key);
  };
  return {
    async load(shiftId) {
      const shift = find(shiftId);
      return {
        shift: { ...shift.sheet },
        serverTime: new Date(now()).toISOString(),
        items: shift.rows.map((row) => ({ ...row })),
      };
    },
    async mark(input, key) {
      once(key, () => {
        const shift = [...shifts.values()].find((s) =>
          s.rows.some((r) => r.registrationId === input.registrationId),
        );
        const row = shift?.rows.find(
          (r) => r.registrationId === input.registrationId,
        );
        if (!shift || !row)
          throw reject(404, "NOT_FOUND", "Không tìm thấy đăng ký.");
        if (shift.sheet.attendanceClosedAt)
          throw reject(
            409,
            "ATTENDANCE_CLOSED",
            "Ca đã chốt điểm danh; cần mở lại có lý do.",
          );
        if (now() < Date.parse(shift.sheet.startTime))
          throw reject(409, "ATTENDANCE_NOT_OPEN", "Chưa đến giờ bắt đầu ca.");
        if (row.version !== input.expectedVersion)
          throw reject(
            409,
            "STALE_VERSION",
            "Kết quả đã được người khác cập nhật.",
          );
        if (
          row.status !== "UNMARKED" &&
          row.status !== input.status &&
          !input.reason?.trim()
        )
          throw reject(
            400,
            "VALIDATION_ERROR",
            "Sửa kết quả đã có cần nhập lý do.",
            { reason: "Bắt buộc" },
          );
        row.status = input.status;
        row.reason = input.reason?.trim() || row.reason;
        row.version = (row.version ?? -1) + 1;
        row.missing = false;
      });
    },
    async close(shiftId, key) {
      once(key, () => {
        const shift = find(shiftId);
        if (shift.sheet.attendanceClosedAt)
          throw reject(409, "ATTENDANCE_CLOSED", "Ca đã chốt.");
        if (now() < Date.parse(shift.sheet.endTime))
          throw reject(409, "SHIFT_NOT_ENDED", "Chưa đến giờ kết thúc ca.");
        const pending = shift.rows.filter(
          (r) => r.status === "UNMARKED",
        ).length;
        if (pending)
          throw reject(
            409,
            "ATTENDANCE_INCOMPLETE",
            `Còn ${pending} người chưa điểm danh.`,
            { unmarked: pending },
          );
        shift.sheet.attendanceClosedAt = new Date(now()).toISOString();
        shift.sheet.status = "COMPLETED";
      });
    },
    async reopen(shiftId, reason, key) {
      once(key, () => {
        const shift = find(shiftId);
        if (!reason.trim())
          throw reject(400, "VALIDATION_ERROR", "Mở lại cần lý do.", {
            reason: "Bắt buộc",
          });
        if (!shift.sheet.attendanceClosedAt)
          throw reject(409, "INVALID_STATE", "Ca chưa chốt.");
        shift.sheet.attendanceClosedAt = null;
      });
    },
  };
}
