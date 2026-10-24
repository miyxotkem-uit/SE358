const date = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const time = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
export const dateLabel = (value: string) => date.format(new Date(value));
export const timeLabel = (value: string) => time.format(new Date(value));
export const dateTimeLabel = (value: string) =>
  `${dateLabel(value)} · ${timeLabel(value)} (GMT+7)`;
export const intervalLabel = (start: string, end: string) =>
  `${dateLabel(start)} · ${timeLabel(start)} – ${dateLabel(start) === dateLabel(end) ? "" : dateLabel(end) + " · "}${timeLabel(end)}`;
