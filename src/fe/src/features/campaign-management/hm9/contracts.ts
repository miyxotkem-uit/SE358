/**
 * HM9 (#10) · Hợp đồng đề xuất cho API điểm danh (BE-HM9):
 * - GET  /shifts/{id}/attendance → AttendanceSheet (mọi đăng ký CONFIRMED, kể cả thiếu hàng Attendance)
 * - PUT  /registrations/{id}/attendance {status, expectedVersion, reason?} + Idempotency-Key
 * - POST /shifts/{id}/attendance/close + Idempotency-Key
 * - POST /shifts/{id}/attendance/reopen {reason} + Idempotency-Key
 * Lỗi 409: STALE_VERSION, ATTENDANCE_NOT_OPEN, ATTENDANCE_CLOSED, SHIFT_NOT_ENDED, ATTENDANCE_INCOMPLETE.
 */
export type AttendanceStatus = "UNMARKED" | "PRESENT" | "ABSENT";

export interface AttendanceRow {
  registrationId: string;
  volunteerName: string;
  email: string;
  status: AttendanceStatus;
  reason: string | null;
  /** null khi thiếu hàng Attendance: vẫn tính là chưa điểm danh. */
  version: number | null;
  missing: boolean;
}

export interface AttendanceSheet {
  shift: {
    id: string;
    campaignId: string;
    name: string;
    startTime: string;
    endTime: string;
    status: "SCHEDULED" | "CANCELLED" | "COMPLETED";
    attendanceClosedAt: string | null;
  };
  serverTime: string;
  items: readonly AttendanceRow[];
}

export interface MarkInput {
  registrationId: string;
  status: "PRESENT" | "ABSENT";
  expectedVersion: number | null;
  reason?: string;
}

export interface Hm9Service {
  load: (shiftId: string, signal: AbortSignal) => Promise<AttendanceSheet>;
  mark: (input: MarkInput, idempotencyKey: string) => Promise<void>;
  close: (shiftId: string, idempotencyKey: string) => Promise<void>;
  reopen: (
    shiftId: string,
    reason: string,
    idempotencyKey: string,
  ) => Promise<void>;
}

export const attendanceLabels: Record<AttendanceStatus, string> = {
  UNMARKED: "Chưa điểm danh",
  PRESENT: "Có mặt",
  ABSENT: "Vắng",
};

/** Tổng hợp từ danh sách; hàng thiếu Attendance vẫn nằm trong tổng và trong số chưa hoàn tất. */
export function summarize(sheet: AttendanceSheet) {
  const count = (status: AttendanceStatus) =>
    sheet.items.filter((row) => row.status === status).length;
  const missing = sheet.items.filter((row) => row.missing).length;
  const unmarked = count("UNMARKED");
  const now = Date.parse(sheet.serverTime);
  const closed = !!sheet.shift.attendanceClosedAt;
  const cancelled = sheet.shift.status === "CANCELLED";
  const started = now >= Date.parse(sheet.shift.startTime);
  const ended = now >= Date.parse(sheet.shift.endTime);
  return {
    total: sheet.items.length,
    present: count("PRESENT"),
    absent: count("ABSENT"),
    unmarked,
    missing,
    closed,
    canMark: !closed && !cancelled && started,
    canClose: !closed && !cancelled && ended && unmarked === 0,
    closeBlocker: closed
      ? "Ca đã chốt điểm danh."
      : cancelled
        ? "Ca đã hủy."
        : !ended
          ? "Chỉ chốt được sau giờ kết thúc ca."
          : unmarked > 0
            ? `Còn ${unmarked} người chưa điểm danh${missing ? ` (${missing} thiếu hàng điểm danh)` : ""}.`
            : null,
    markBlocker: closed
      ? "Ca đã chốt; mở lại điểm danh (có lý do) để sửa."
      : cancelled
        ? "Ca đã hủy, không điểm danh."
        : !started
          ? "Chưa đến giờ bắt đầu ca, chưa thể điểm danh."
          : null,
  };
}
