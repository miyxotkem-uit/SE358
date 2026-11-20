import type { ApiClient } from "../../../services/http/client.ts";
import type {
  AttendanceRow,
  AttendanceSheet,
  Hm9Service,
} from "./contracts.ts";
import { instant, object, oneOf, text, type Json } from "../json.ts";

const optional = (row: Json, key: string) =>
  typeof row[key] === "string" ? (row[key] as string) : null;

export function decodeAttendanceSheet(value: unknown): AttendanceSheet {
  const body = object(value);
  const shift = object(body.shift);
  if (!Array.isArray(body.items)) throw new Error("Thiếu items.");
  return {
    shift: {
      id: text(shift, "id"),
      campaignId: text(shift, "campaignId"),
      name: text(shift, "name"),
      startTime: instant(shift, "startTime"),
      endTime: instant(shift, "endTime"),
      status: oneOf(text(shift, "status"), [
        "SCHEDULED",
        "CANCELLED",
        "COMPLETED",
      ] as const),
      attendanceClosedAt: optional(shift, "attendanceClosedAt"),
    },
    serverTime: instant(body, "serverTime"),
    items: body.items.map((raw): AttendanceRow => {
      const row = object(raw);
      const version = Number.isSafeInteger(row.version)
        ? (row.version as number)
        : null;
      // Thiếu hàng Attendance ⇒ coi là chưa điểm danh, không bỏ khỏi tổng (AC01).
      const missing = row.missing === true || version === null;
      return {
        registrationId: text(row, "registrationId"),
        volunteerName: text(row, "volunteerName"),
        email: text(row, "email"),
        status: missing
          ? "UNMARKED"
          : oneOf(text(row, "status"), [
              "UNMARKED",
              "PRESENT",
              "ABSENT",
            ] as const),
        reason: optional(row, "reason"),
        version,
        missing,
      };
    }),
  };
}

const ignore = () => undefined;

export function createHttpHm9Service(api: ApiClient): Hm9Service {
  const shift = (id: string) => `shifts/${encodeURIComponent(id)}/attendance`;
  return {
    load: (shiftId, signal) =>
      api.request(shift(shiftId), decodeAttendanceSheet, { signal }),
    mark: (input, idempotencyKey) =>
      api.request(
        `registrations/${encodeURIComponent(input.registrationId)}/attendance`,
        ignore,
        {
          method: "PUT",
          idempotencyKey,
          body: {
            status: input.status,
            expectedVersion: input.expectedVersion,
            reason: input.reason ?? null,
          },
        },
      ),
    close: (shiftId, idempotencyKey) =>
      api.request(`${shift(shiftId)}/close`, ignore, {
        method: "POST",
        idempotencyKey,
      }),
    reopen: (shiftId, reason, idempotencyKey) =>
      api.request(`${shift(shiftId)}/reopen`, ignore, {
        method: "POST",
        idempotencyKey,
        body: { reason },
      }),
  };
}
