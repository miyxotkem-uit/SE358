import type {
  RegistrationDTO,
  RegistrationOutcome,
  RegistrationShiftDTO,
} from "./contracts.ts";

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Cần object.");
  return value as Record<string, unknown>;
}
function text(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new Error("Cần chuỗi.");
  return value;
}
function integer(value: unknown, minimum = 0): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < minimum
  )
    throw new Error("Cần số nguyên.");
  return value;
}
function timestamp(value: unknown): string {
  const result = text(value);
  if (
    !/T.*(?:Z|[+-]\d{2}:\d{2})$/.test(result) ||
    Number.isNaN(Date.parse(result))
  )
    throw new Error("Cần timestamp có offset.");
  return result;
}
function oneOf<T extends string>(value: unknown, options: readonly T[]): T {
  if (!options.includes(value as T)) throw new Error("Enum không hợp lệ.");
  return value as T;
}
export function decodeRegistration(value: unknown): RegistrationDTO {
  const v = object(value);
  return {
    id: text(v.id),
    campaignId: text(v.campaignId),
    shiftId: text(v.shiftId),
    status: oneOf(v.status, ["CONFIRMED"]),
    createdAt: timestamp(v.createdAt),
  };
}
export function decodeRegistrationShift(value: unknown): RegistrationShiftDTO {
  const v = object(value);
  const shift: RegistrationShiftDTO = {
    id: text(v.id),
    campaignId: text(v.campaignId),
    campaignTitle: text(v.campaignTitle),
    activityId: v.activityId === null ? null : text(v.activityId),
    name: text(v.name),
    location: text(v.location),
    startTime: timestamp(v.startTime),
    endTime: timestamp(v.endTime),
    registrationOpenAt: timestamp(v.registrationOpenAt),
    registrationCloseAt: timestamp(v.registrationCloseAt),
    transferCancelDeadline: timestamp(v.transferCancelDeadline),
    capacity: integer(v.capacity, 1),
    confirmedCount: integer(v.confirmedCount),
    version: integer(v.version),
    status: oneOf(v.status, ["SCHEDULED", "CANCELLED", "COMPLETED"]),
    availability: oneOf(v.availability, [
      "AVAILABLE",
      "FULL",
      "NOT_OPEN",
      "CLOSED",
      "CANCELLED",
      "COMPLETED",
      "CAMPAIGN_CLOSED",
    ]),
    ownRegistration:
      v.ownRegistration === null ? null : decodeRegistration(v.ownRegistration),
    asOf: timestamp(v.asOf),
  };
  if (
    shift.confirmedCount > shift.capacity ||
    Date.parse(shift.startTime) >= Date.parse(shift.endTime) ||
    Date.parse(shift.registrationOpenAt) >=
      Date.parse(shift.registrationCloseAt) ||
    Date.parse(shift.registrationCloseAt) > Date.parse(shift.startTime) ||
    Date.parse(shift.transferCancelDeadline) <
      Date.parse(shift.registrationOpenAt) ||
    Date.parse(shift.transferCancelDeadline) > Date.parse(shift.startTime)
  )
    throw new Error("Snapshot ca không hợp lệ.");
  if (
    shift.ownRegistration &&
    (shift.ownRegistration.shiftId !== shift.id ||
      shift.ownRegistration.campaignId !== shift.campaignId)
  )
    throw new Error("Đăng ký sai ca.");
  return shift;
}
export function decodeRegistrationOutcome(value: unknown): RegistrationOutcome {
  const v = object(value);
  if (v.status === "confirmed") {
    const snapshot = object(v.snapshot);
    const registration = decodeRegistration(snapshot.registration);
    const shift = decodeRegistrationShift(snapshot.shift);
    if (
      registration.shiftId !== shift.id ||
      registration.campaignId !== shift.campaignId ||
      shift.ownRegistration?.id !== registration.id
    )
      throw new Error("Receipt không khớp snapshot.");
    return { status: "confirmed", snapshot: { registration, shift } };
  }
  if (v.status === "rejected")
    return { status: "rejected", code: text(v.code), message: text(v.message) };
  const status = oneOf(v.status, ["pending", "unknown"]);
  return v.operationId === undefined
    ? { status }
    : { status, operationId: text(v.operationId) };
}
