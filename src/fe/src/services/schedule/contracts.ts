export type RegistrationStatus = "CONFIRMED" | "TRANSFERRED" | "CANCELLED";
export type AttendanceStatus = "UNMARKED" | "PRESENT" | "ABSENT";

export interface MyRegistrationDTO {
  id: string;
  shiftId: string;
  campaignId: string;
  campaignTitle: string;
  shiftName: string;
  location: string;
  startTime: string;
  endTime: string;
  transferCancelDeadline: string;
  status: RegistrationStatus;
  attendanceStatus: AttendanceStatus;
  createdAt: string;
  transferredFromId: string | null;
  transferredToId: string | null;
  cancellationReason: string | null;
}

export interface TransferCandidateShift {
  id: string;
  campaignId: string;
  name: string;
  location: string;
  startTime: string;
  endTime: string;
  capacity: number;
  registeredCount: number;
  status: "SCHEDULED" | "CANCELLED" | "COMPLETED";
  availability: string;
}

export interface TransferReceipt {
  status: "TRANSFERRED" | "CONFIRMED";
  registrationId: string;
  transferredToId: string | null;
  targetShiftId: string | null;
}

export interface CancelReceipt {
  status: "CANCELLED";
  registrationId: string;
  message: string;
}

export type ScheduleActionOutcome<Receipt> =
  | { status: "confirmed"; receipt: Receipt }
  | { status: "rejected"; httpStatus: number; code: string; message: string }
  | { status: "unknown"; message: string };

export interface PendingTransferAction {
  kind: "transfer";
  registrationId: string;
  targetShiftId: string;
  targetShiftName?: string;
  idempotencyKey: string;
  message: string;
}

export interface PendingCancelAction {
  kind: "cancel";
  registrationId: string;
  reason: string;
  idempotencyKey: string;
  message: string;
}

export type PendingScheduleAction =
  | PendingTransferAction
  | PendingCancelAction;

export function isInactiveSourceCode(code?: string): boolean {
  return code === "REGISTRATION_NOT_ACTIVE" || code === "NOT_FOUND";
}

export interface ScheduleService {
  mode: "http" | "mock" | "unconfigured";
  listMine: (signal?: AbortSignal) => Promise<readonly MyRegistrationDTO[]>;
  listCampaignShifts: (
    campaignId: string,
    signal?: AbortSignal,
  ) => Promise<readonly TransferCandidateShift[]>;
  transfer: (input: {
    registrationId: string;
    targetShiftId: string;
    idempotencyKey: string;
  }) => Promise<ScheduleActionOutcome<TransferReceipt>>;
  cancel: (input: {
    registrationId: string;
    reason?: string;
    idempotencyKey: string;
  }) => Promise<ScheduleActionOutcome<CancelReceipt>>;
}

export const registrationStatusLabels: Record<RegistrationStatus, string> = {
  CONFIRMED: "Đang hiệu lực",
  TRANSFERRED: "Đã đổi ca",
  CANCELLED: "Đã hủy",
};

export const attendanceStatusLabels: Record<AttendanceStatus, string> = {
  UNMARKED: "Chưa điểm danh",
  PRESENT: "Có mặt",
  ABSENT: "Vắng mặt",
};

export const candidateAvailabilityLabels: Record<string, string> = {
  AVAILABLE: "Còn chỗ",
  FULL: "Đã đủ người",
  NOT_OPEN: "Chưa mở đăng ký",
  CLOSED: "Đã đóng đăng ký",
  CANCELLED: "Ca đã hủy",
  COMPLETED: "Ca đã kết thúc",
  CAMPAIGN_CLOSED: "Chiến dịch đã đóng đăng ký",
};

const conflictFallbackMessages: Record<string, string> = {
  FULL: "Ca đích đã đủ người. Đăng ký hiện tại của bạn vẫn được giữ nguyên.",
  CONFLICT:
    "Ca đích trùng khung giờ với một ca hiệu lực khác bạn đã đăng ký. Đăng ký cũ vẫn được giữ nguyên.",
  INVALID_TARGET:
    "Ca đích không thuộc cùng chiến dịch với ca hiện tại. Vui lòng chọn ca khác cùng chiến dịch.",
  DEADLINE_PASSED:
    "Đã đến hoặc quá hạn đổi/hủy ca theo giờ máy chủ. Đăng ký không thể thay đổi.",
  REGISTRATION_NOT_ACTIVE:
    "Đăng ký này không còn ở trạng thái hiệu lực. Hãy tải lại lịch cá nhân.",
  KEY_REUSED:
    "Mã yêu cầu đã được sử dụng cho nội dung khác. Hãy chọn lại và gửi yêu cầu mới.",
  CLOSED: "Ca không còn mở để đổi hoặc hủy.",
  CANCELLED: "Ca đích đã bị hủy.",
  COMPLETED: "Ca đã kết thúc.",
  CAMPAIGN_CLOSED: "Chiến dịch đã đóng nhận đăng ký.",
  NOT_OPEN: "Ca đích chưa mở nhận đăng ký.",
};

export function scheduleErrorMessage(
  code?: string,
  serverMessage?: string,
  httpStatus?: number,
): string {
  if (serverMessage && serverMessage.trim()) return serverMessage.trim();
  if (code && conflictFallbackMessages[code])
    return conflictFallbackMessages[code];
  if (httpStatus === 404)
    return "Không tìm thấy đăng ký thuộc tài khoản của bạn.";
  if (httpStatus === 401)
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  if (httpStatus === 403) return "Bạn không có quyền thực hiện thao tác này.";
  if (httpStatus === 409)
    return "Không thể thực hiện do xung đột trạng thái. Vui lòng tải lại lịch.";
  return "Yêu cầu bị máy chủ từ chối. Vui lòng kiểm tra lại.";
}
