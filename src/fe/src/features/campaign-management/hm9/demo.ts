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
  type Sheet = AttendanceSheet["shift"];
  /** ID và tên ca khớp demo HM4 để nút "Điểm danh" ở trang Ca tình nguyện mở được. */
  const shift = (
    id: string,
    name: string,
    start: number,
    rows: AttendanceRow[],
    extra: Partial<Sheet> = {},
  ): [string, { sheet: Sheet; rows: AttendanceRow[] }] => [
    id,
    {
      sheet: {
        id,
        campaignId: "can-gio",
        name,
        startTime: iso(start),
        endTime: iso(start + 4 * HOUR),
        status: "SCHEDULED",
        attendanceClosedAt: null,
        ...extra,
      },
      rows,
    },
  ];
  const shifts = new Map([
    // Đang diễn ra, có một đăng ký thiếu hàng Attendance (AC01).
    shift(
      "bo-song",
      "Làm sạch bờ sông",
      -HOUR,
      people("bs", ["UNMARKED", "UNMARKED", null, "UNMARKED"]),
    ),
    // Đã kết thúc, đủ kết quả: chốt được.
    shift(
      "bai-bien",
      "Vệ sinh bãi biển",
      -5 * HOUR,
      people("bb", ["PRESENT", "PRESENT", "PRESENT", "ABSENT"]),
    ),
    shift(
      "khao-sat",
      "Khảo sát chuẩn bị",
      -30 * HOUR,
      people("ks", ["PRESENT", "ABSENT", "PRESENT"]),
      { status: "COMPLETED", attendanceClosedAt: iso(-25 * HOUR) },
    ),
    shift(
      "trong-cay",
      "Trồng cây ven đường",
      -HOUR,
      people("tc", ["UNMARKED", "UNMARKED"]),
      { status: "CANCELLED" },
    ),
    ...(
      [
        ["sach", "Tủ sách mùa hè"],
        ["tuyen-truyen", "Tuyên truyền môi trường"],
        ["sinh-hoat", "Sinh hoạt cộng đồng"],
        ["thu-gom", "Thu gom rác tái chế"],
      ] as const
    ).map(([id, name], i) =>
      shift(
        id,
        name,
        (24 + 24 * i) * HOUR,
        people(id, ["UNMARKED", "UNMARKED"]),
      ),
    ),
    shift("lop-hoc", "Lớp học mùa hè", 24 * HOUR, [], {
      campaignId: "tra-vinh",
    }),
  ]);
  /** Cùng key ⇒ phát lại đúng kết quả đã lưu (thành công hoặc lỗi), không chạy lần hai (AC07). */
  const done = new Map<string, unknown>();
  const OK = Symbol("ok");
  const find = (shiftId: string) => {
    const shift = shifts.get(shiftId);
    if (!shift) throw reject(404, "NOT_FOUND", "Không tìm thấy ca.");
    return shift;
  };
  const once = (key: string, run: () => void) => {
    if (!done.has(key)) {
      try {
        run();
        done.set(key, OK);
      } catch (error) {
        done.set(key, error);
      }
    }
    const result = done.get(key);
    if (result !== OK) throw result;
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
        if (shift.sheet.status === "CANCELLED")
          throw reject(
            409,
            "ATTENDANCE_NOT_OPEN",
            "Ca đã hủy, không điểm danh.",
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
        if (shift.sheet.status === "CANCELLED")
          throw reject(409, "ATTENDANCE_NOT_OPEN", "Ca đã hủy, không chốt.");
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
        // Hoàn tác close(): ca trở lại trạng thái đang chờ chốt.
        shift.sheet.status = "SCHEDULED";
      });
    },
  };
}
