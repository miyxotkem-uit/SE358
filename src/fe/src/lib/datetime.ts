export const DISPLAY_TIME_ZONE = "Asia/Ho_Chi_Minh";

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: DISPLAY_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

export function formatTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: DISPLAY_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value));
}

export function formatDateRange(startsAt: string, endsAt: string) {
  const start = formatDate(startsAt);
  const end = formatDate(endsAt);
  const [day, month, year] = start.split("/");
  const [endDay, endMonth, endYear] = end.split("/");
  return month === endMonth && year === endYear
    ? `${day} – ${endDay}/${month}/${year}`
    : `${start} – ${end}`;
}
