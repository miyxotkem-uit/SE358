import { campaignManagePath, shiftsPath } from "../../../routes/paths.ts";

export const DRAFT_VISIBILITY_LABEL = "Nháp – tình nguyện viên chưa thấy";

export const CLOSE_REGISTRATION_COPY = {
  subtitle:
    "Chiến dịch vẫn hiển thị công khai, đăng ký đã có được giữ nguyên, chỉ chặn đăng ký mới (không hủy chiến dịch).",
  consequences: [
    "Chiến dịch vẫn hiển thị công khai với trạng thái Đã đóng đăng ký.",
    "Các ca tình nguyện, đăng ký đã có và dữ liệu quản lý được giữ nguyên.",
    "Chỉ chặn đăng ký mới trên toàn chiến dịch; không hủy ca và không hủy chiến dịch.",
  ],
} as const;

export function closeRegistrationDescription(campaignTitle: string): string {
  return `Đóng nhận đăng ký mới cho chiến dịch ${campaignTitle}. Chiến dịch vẫn hiển thị, các ca và đăng ký đã có được giữ nguyên, chỉ chặn đăng ký mới; đây không phải hủy chiến dịch.`;
}

export function shiftFormPath(
  campaignId: string,
  activityId: string | null,
  shiftId?: string,
) {
  // Sentinel trong param hiện có cho ca không gắn hoạt động; không phải ID nghiệp vụ.
  const base = `${campaignManagePath(campaignId)}/hoat-dong/${encodeURIComponent(activityId ?? "_")}/ca`;
  return shiftId
    ? `${base}/${encodeURIComponent(shiftId)}/chinh-sua`
    : `${base}/tao-moi`;
}
export function shiftCancelPath(
  campaignId: string,
  activityId: string | null,
  shiftId: string,
) {
  return shiftFormPath(campaignId, activityId, shiftId).replace(
    /chinh-sua$/,
    "huy",
  );
}
export function listReturn(value: unknown, campaignId: string) {
  const base = shiftsPath(campaignId);
  return typeof value === "string" &&
    (value === base || value.startsWith(base + "?"))
    ? value
    : base;
}
export function dateTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}
export function dateOnly(value: string | null) {
  return value ? value.split("-").reverse().join("/") : "Chưa xác định";
}
export function toVietnamInput(value: string) {
  if (!value || Number.isNaN(Date.parse(value))) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(value));
  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}`;
}
export const campaignLabels = {
  DRAFT: "Nháp",
  PUBLISHED: "Đã công bố",
  CLOSED: "Đã đóng đăng ký",
} as const;
export const shiftLabels = {
  SCHEDULED: "Đã lên lịch",
  CANCELLED: "Đã hủy",
  COMPLETED: "Đã kết thúc",
} as const;
export const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
