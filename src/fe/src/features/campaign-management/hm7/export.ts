import type { CellValue } from "../../../lib/xlsx-export.ts";
import {
  registrationStatusLabels,
  type CampaignScope,
  type RegistrationList,
} from "./contracts.ts";

export const vietnamTime = (value: string) =>
  new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));

export function scopeLabel(scope: CampaignScope, shiftId: string | null) {
  if (!shiftId) return "Tất cả ca của chiến dịch";
  return `Ca: ${scope.shifts.find((row) => row.id === shiftId)?.name ?? shiftId}`;
}

/** Xuất đúng bộ dữ liệu đang xem (một lần đọc); phần đầu ghi phạm vi, thời điểm và số hàng để đối chiếu. */
export function registrationSheet(
  scope: CampaignScope,
  list: RegistrationList,
): CellValue[][] {
  return [
    ["Danh sách đăng ký", `${scope.code} · ${scope.title}`],
    ["Phạm vi", scopeLabel(scope, list.shiftId)],
    ["Thời điểm dữ liệu (GMT+7)", vietnamTime(list.dataAsOf)],
    ["Thời điểm dữ liệu (ISO)", list.dataAsOf],
    ["Số hàng", list.items.length],
    [],
    [
      "STT",
      "Mã đăng ký",
      "Ca",
      "Bắt đầu",
      "Kết thúc",
      "Họ tên",
      "Email",
      "Số điện thoại",
      "Trạng thái",
      "Thời điểm đăng ký",
    ],
    ...list.items.map((row, index) => [
      index + 1,
      row.registrationId,
      row.shiftName,
      vietnamTime(row.shiftStartTime),
      vietnamTime(row.shiftEndTime),
      row.volunteerName,
      row.email,
      row.phone,
      registrationStatusLabels[row.status],
      vietnamTime(row.registeredAt),
    ]),
  ];
}
