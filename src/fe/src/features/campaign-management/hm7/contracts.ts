/**
 * HM7 (#8) · Hợp đồng đề xuất cho `GET /api/v1/coordinator/campaigns/{id}/registrations?shiftId=`.
 * BE trả toàn bộ hàng trong một lần đọc nhất quán (một transaction), kèm `dataAsOf`, `total`, `limit`;
 * vượt giới hạn trả 409 `EXPORT_LIMIT_EXCEEDED` với `details.total`/`details.limit`, không cắt hàng.
 */
export type RegistrationStatus = "CONFIRMED" | "CANCELLED" | "TRANSFERRED";

/** Chỉ các trường được phép dùng cho hậu cần; không có ghi chú hồ sơ, vai trò hay ID người dùng. */
export interface RegistrationRow {
  registrationId: string;
  shiftId: string;
  shiftName: string;
  shiftStartTime: string;
  shiftEndTime: string;
  volunteerName: string;
  email: string;
  phone: string | null;
  status: RegistrationStatus;
  registeredAt: string;
}

export interface RegistrationList {
  campaignId: string;
  shiftId: string | null;
  dataAsOf: string;
  total: number;
  limit: number;
  items: readonly RegistrationRow[];
}

export interface CampaignScope {
  id: string;
  code: string;
  title: string;
  shifts: readonly { id: string; name: string; startTime: string }[];
}

export interface Hm7Service {
  scope: (campaignId: string, signal: AbortSignal) => Promise<CampaignScope>;
  list: (
    campaignId: string,
    shiftId: string | null,
    signal: AbortSignal,
  ) => Promise<RegistrationList>;
}

export const registrationStatusLabels: Record<RegistrationStatus, string> = {
  CONFIRMED: "Đã xác nhận",
  CANCELLED: "Đã hủy",
  TRANSFERRED: "Đã đổi ca",
};
