import type {
  AttendanceStatus,
  CancelReceipt,
  MyRegistrationDTO,
  RegistrationStatus,
  TransferCandidateShift,
  TransferReceipt,
} from "./contracts.ts";

function asRecord(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error(`${label} phải là đối tượng JSON.`);
  return value as Record<string, unknown>;
}

function asString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim())
    throw new Error(`Thiếu trường ${field}.`);
  return value;
}

function asNullableString(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string") throw new Error("Trường chuỗi không hợp lệ.");
  return value;
}

function asNumber(value: unknown, fallback = 0): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function asRegistrationStatus(value: unknown): RegistrationStatus {
  if (value === "CONFIRMED" || value === "TRANSFERRED" || value === "CANCELLED")
    return value;
  throw new Error(`Trạng thái đăng ký không hợp lệ: ${String(value)}`);
}

function asAttendanceStatus(value: unknown): AttendanceStatus {
  if (value === "UNMARKED" || value === "PRESENT" || value === "ABSENT")
    return value;
  return "UNMARKED";
}

/** Allowlist đầy đủ cho GET /api/v1/me/registrations (AC01). */
export function decodeMyRegistrations(raw: unknown): MyRegistrationDTO[] {
  if (!Array.isArray(raw))
    throw new Error("Danh sách lịch cá nhân phải là mảng.");
  return raw.map((entry, index) => {
    const row = asRecord(entry, `registrations[${index}]`);
    return {
      id: asString(row.id, "id"),
      shiftId: asString(row.shiftId, "shiftId"),
      campaignId: asString(row.campaignId, "campaignId"),
      campaignTitle: asString(row.campaignTitle, "campaignTitle"),
      shiftName: asString(row.shiftName, "shiftName"),
      location: typeof row.location === "string" ? row.location : "",
      startTime: asString(row.startTime, "startTime"),
      endTime: asString(row.endTime, "endTime"),
      transferCancelDeadline: asString(
        row.transferCancelDeadline,
        "transferCancelDeadline",
      ),
      status: asRegistrationStatus(row.status),
      attendanceStatus: asAttendanceStatus(row.attendanceStatus),
      createdAt: asString(row.createdAt, "createdAt"),
      transferredFromId: asNullableString(row.transferredFromId),
      transferredToId: asNullableString(row.transferredToId),
      cancellationReason: asNullableString(row.cancellationReason),
    };
  });
}

export function decodeTransferReceipt(raw: unknown): TransferReceipt {
  const row = asRecord(raw, "transferReceipt");
  const status = row.status;
  if (status !== "TRANSFERRED" && status !== "CONFIRMED")
    throw new Error(`Trạng thái phản hồi đổi ca không hợp lệ: ${String(status)}`);
  return {
    status,
    registrationId: asString(row.registrationId, "registrationId"),
    transferredToId: asNullableString(row.transferredToId),
    targetShiftId: asNullableString(row.targetShiftId),
  };
}

export function decodeCancelReceipt(
  raw: unknown,
  fallbackRegistrationId?: string,
): CancelReceipt {
  const row = asRecord(raw, "cancelReceipt");
  if (row.status !== "CANCELLED")
    throw new Error(`Trạng thái phản hồi hủy ca không hợp lệ: ${String(row.status)}`);
  const rawId = row.registrationId;
  let registrationId: string;
  if (rawId === undefined || rawId === null || rawId === "") {
    if (
      typeof fallbackRegistrationId === "string" &&
      fallbackRegistrationId.trim()
    ) {
      registrationId = fallbackRegistrationId.trim();
    } else {
      throw new Error("Thiếu trường registrationId.");
    }
  } else {
    registrationId = asString(rawId, "registrationId");
  }
  return {
    status: "CANCELLED",
    registrationId,
    message:
      typeof row.message === "string" && row.message.trim()
        ? row.message.trim()
        : "Hủy đăng ký thành công.",
  };
}

function decodeAvailability(value: unknown): string {
  let rawCode: string | null = null;
  if (typeof value === "string" && value.trim()) {
    rawCode = value.trim().toUpperCase();
  } else if (value && typeof value === "object" && !Array.isArray(value)) {
    const rec = value as Record<string, unknown>;
    if (typeof rec.code === "string" && rec.code.trim()) {
      rawCode = rec.code.trim().toUpperCase();
    } else if (typeof rec.allowed === "boolean") {
      rawCode = rec.allowed ? "AVAILABLE" : "CLOSED";
    }
  }
  if (!rawCode) return "AVAILABLE";
  if (rawCode === "OPEN") return "AVAILABLE";
  if (rawCode === "EXPIRED") return "CLOSED";
  return rawCode;
}

/** Giải mã danh sách ca cùng chiến dịch từ GET /api/v1/public/campaigns/{id}. */
export function decodeCampaignShifts(
  raw: unknown,
  campaignId: string,
): TransferCandidateShift[] {
  const container = asRecord(raw, "campaignDetail");
  const shifts = Array.isArray(container.shifts) ? container.shifts : [];
  return shifts.map((entry, index) => {
    const row = asRecord(entry, `shifts[${index}]`);
    const status =
      row.status === "CANCELLED" || row.status === "COMPLETED"
        ? row.status
        : "SCHEDULED";
    return {
      id: asString(row.id, "shift.id"),
      campaignId:
        typeof row.campaignId === "string" && row.campaignId.trim()
          ? row.campaignId
          : campaignId,
      name: asString(row.name ?? row.title, "shift.name"),
      location:
        typeof (row.location ?? row.meetingPoint) === "string"
          ? String(row.location ?? row.meetingPoint)
          : "",
      startTime: asString(row.startTime ?? row.startsAt, "shift.startTime"),
      endTime: asString(row.endTime ?? row.endsAt, "shift.endTime"),
      capacity: asNumber(row.capacity, 0),
      registeredCount: asNumber(row.registeredCount ?? row.confirmedCount, 0),
      status,
      availability: decodeAvailability(row.availability),
    };
  });
}
