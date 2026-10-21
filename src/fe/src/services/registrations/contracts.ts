import type { CommandIdentity, CommandOutcome } from "../../contracts/ports.ts";
import type { ShiftSelection } from "../../types/ui.ts";

/** Projection tối thiểu nhận từ HM1, không phải một Auth store khác. */
export type RegistrationSession =
  | { status: "active"; account: { id: string; displayName: string } }
  | {
      status:
        "checking" | "guest" | "inactive" | "expired" | "forbidden" | "error";
    };

export type AvailabilityCode =
  | "AVAILABLE"
  | "FULL"
  | "NOT_OPEN"
  | "CLOSED"
  | "CANCELLED"
  | "COMPLETED"
  | "CAMPAIGN_CLOSED";
export interface RegistrationDTO {
  id: string;
  campaignId: string;
  shiftId: string;
  status: "CONFIRMED";
  createdAt: string;
}
/** Snapshot do API/mock quyết định; FE không dùng giờ máy tính cutoff. */
export interface RegistrationShiftDTO {
  id: string;
  campaignId: string;
  campaignTitle: string;
  activityId: string | null;
  name: string;
  location: string;
  startTime: string;
  endTime: string;
  registrationOpenAt: string;
  registrationCloseAt: string;
  transferCancelDeadline: string;
  capacity: number;
  confirmedCount: number;
  version: number;
  status: "SCHEDULED" | "CANCELLED" | "COMPLETED";
  availability: AvailabilityCode;
  ownRegistration: RegistrationDTO | null;
  asOf: string;
}
export interface RegistrationReceipt {
  registration: RegistrationDTO;
  shift: RegistrationShiftDTO;
}
export type RegistrationCommand = CommandIdentity<ShiftSelection>;
export type RegistrationOutcome = CommandOutcome<RegistrationReceipt>;
export interface RegistrationService {
  mode: "mock" | "http" | "unconfigured";
  getShift: (selection: ShiftSelection) => Promise<RegistrationShiftDTO>;
  execute: (command: RegistrationCommand) => Promise<RegistrationOutcome>;
  check: (command: RegistrationCommand) => Promise<RegistrationOutcome>;
}
export class RegistrationError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "RegistrationError";
    this.code = code;
  }
}
export const availabilityLabels: Record<AvailabilityCode, string> = {
  AVAILABLE: "Đang nhận đăng ký",
  FULL: "Ca đã đủ người",
  NOT_OPEN: "Chưa mở đăng ký",
  CLOSED: "Đã hết hạn đăng ký",
  CANCELLED: "Ca đã hủy",
  COMPLETED: "Ca đã hoàn thành",
  CAMPAIGN_CLOSED: "Chiến dịch đã đóng đăng ký",
};
export const registrationMessage = (error: unknown) =>
  error instanceof Error
    ? error.message
    : "Chưa nhận được kết quả. Vui lòng kiểm tra lại.";
