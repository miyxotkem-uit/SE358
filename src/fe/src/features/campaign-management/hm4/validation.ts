import type { CampaignContext, ShiftInput } from "./contracts.ts";

export type ShiftDraft = Omit<ShiftInput, "capacity"> & {
  capacity: string;
  activityId: string | null;
};
export const emptyShift: ShiftDraft = {
  name: "",
  location: "",
  startsAt: "",
  endsAt: "",
  registrationOpensAt: "",
  registrationClosesAt: "",
  transferCancelDeadline: "",
  capacity: "",
  activityId: null,
};
export function vietnamInstant(value: string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)) return "";
  const stamp = value + ":00+07:00";
  const parsed = new Date(stamp);
  // Date.parse tự chuẩn hóa 31/02; so sánh ngược để từ chối ngày không tồn tại.
  if (
    Number.isNaN(parsed.getTime()) ||
    new Date(parsed.getTime() + 7 * 3600_000).toISOString().slice(0, 16) !==
      value
  )
    return "";
  return stamp;
}
function validInstant(value: string) {
  const match =
    /^(\d{4}-\d\d-\d\d)T(\d\d):(\d\d)(?::(\d\d)(?:\.\d{1,3})?)?(Z|[+-]\d\d:\d\d)$/.exec(
      value,
    );
  if (!match || Number.isNaN(Date.parse(value))) return false;
  const day = new Date(match[1] + "T00:00:00Z");
  return (
    !Number.isNaN(day.getTime()) &&
    day.toISOString().slice(0, 10) === match[1] &&
    Number(match[2]) < 24 &&
    Number(match[3]) < 60 &&
    Number(match[4] ?? 0) < 60
  );
}
export function validateShift(
  input: ShiftInput,
  campaign: Pick<CampaignContext, "startDate" | "endDate">,
  count = 0,
) {
  const fields: Record<string, string> = {};
  if (!input.name.trim()) fields.name = "Nhập tên ca tình nguyện.";
  if (!input.location.trim()) fields.location = "Nhập địa điểm / điểm hẹn.";
  const times = [
    "startsAt",
    "endsAt",
    "registrationOpensAt",
    "registrationClosesAt",
    "transferCancelDeadline",
  ] as const;
  for (const field of times) {
    const value = input[field];
    if (!validInstant(value))
      fields[field] = "Nhập thời điểm hợp lệ theo giờ Việt Nam.";
  }
  if (!Number.isSafeInteger(input.capacity) || input.capacity <= 0)
    fields.capacity = "Sức chứa phải là số nguyên lớn hơn 0.";
  else if (input.capacity < count)
    fields.capacity = `Không thể giảm dưới ${count} đăng ký hiệu lực.`;
  const t = (key: (typeof times)[number]) => Date.parse(input[key]);
  if (t("endsAt") <= t("startsAt"))
    fields.endsAt = "Kết thúc phải sau bắt đầu ca.";
  if (t("registrationOpensAt") >= t("registrationClosesAt"))
    fields.registrationClosesAt = "Đóng đăng ký phải sau mở đăng ký.";
  if (t("registrationClosesAt") > t("startsAt"))
    fields.registrationClosesAt = "Đóng đăng ký không được sau bắt đầu ca.";
  if (
    t("transferCancelDeadline") < t("registrationOpensAt") ||
    t("transferCancelDeadline") > t("startsAt")
  )
    fields.transferCancelDeadline =
      "Hạn đổi/hủy phải từ lúc mở đăng ký đến bắt đầu ca.";
  // So ngày ca tại GMT+7 với DATE campaign, không chọn 00:00 làm instant bắt đầu thật.
  const dayAtVietnam = (value: string) =>
    new Date(Date.parse(value) + 7 * 3600_000).toISOString().slice(0, 10);
  if (
    campaign.startDate &&
    validInstant(input.startsAt) &&
    dayAtVietnam(input.startsAt) < campaign.startDate
  )
    fields.startsAt = "Ca phải nằm trong khoảng ngày chiến dịch.";
  if (
    campaign.endDate &&
    validInstant(input.endsAt) &&
    dayAtVietnam(input.endsAt) > campaign.endDate
  )
    fields.endsAt = "Ca phải nằm trong khoảng ngày chiến dịch.";
  return fields;
}
