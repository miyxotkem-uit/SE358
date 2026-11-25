const TZ = "Asia/Ho_Chi_Minh";

export function formatVietnamDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: TZ,
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatVietnamTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatVietnamDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${formatVietnamTime(iso)} · ${formatVietnamDate(iso)} (GMT+7)`;
}

export function formatShiftRange(startTime: string, endTime: string): string {
  const startDate = formatVietnamDate(startTime);
  const endDate = formatVietnamDate(endTime);
  if (startDate !== endDate) {
    return `${formatVietnamTime(startTime)}, ${startDate} – ${formatVietnamTime(endTime)}, ${endDate} (GMT+7)`;
  }
  return `${formatVietnamTime(startTime)} – ${formatVietnamTime(endTime)}, ${startDate} (GMT+7)`;
}
