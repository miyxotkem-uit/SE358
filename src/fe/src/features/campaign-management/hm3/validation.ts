import type { ActivityDraft, CampaignDraft } from "./contracts.ts";

const validDate = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(Date.parse(date)) &&
  new Date(date).toISOString().slice(0, 10) === date;
/** Giả định demo: mã/tên là tối thiểu để lưu nháp. BE/PO chưa chốt bộ trường. */
export function campaignErrors(draft: CampaignDraft): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!draft.code.trim()) errors.code = "Nhập mã chiến dịch.";
  else if (!/^[A-Za-z0-9_-]{1,40}$/.test(draft.code.trim()))
    errors.code = "Dùng tối đa 40 chữ, số, dấu gạch ngang hoặc gạch dưới.";
  if (!draft.title.trim()) errors.title = "Nhập tên chiến dịch.";
  else if (draft.title.trim().length > 200)
    errors.title = "Tên tối đa 200 ký tự.";
  for (const field of ["startDate", "endDate"] as const)
    if (draft[field] && !validDate(draft[field]))
      errors[field] = "Ngày không hợp lệ.";
  if (
    !errors.startDate &&
    !errors.endDate &&
    draft.startDate &&
    draft.endDate &&
    draft.endDate < draft.startDate
  )
    errors.endDate = "Ngày kết thúc phải từ ngày bắt đầu trở đi.";
  return errors;
}
export function activityErrors(draft: ActivityDraft): Record<string, string> {
  if (!draft.name.trim()) return { name: "Nhập tên hoạt động." };
  if (draft.name.trim().length > 200) return { name: "Tên tối đa 200 ký tự." };
  return {};
}
export const normalizeSearch = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase("vi")
    .trim();
