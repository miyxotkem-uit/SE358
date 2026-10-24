import type { BadgeTone } from "@/components/ui/badge";
import type { CampaignStatus } from "./contracts";
export const campaignStatus: Record<
  CampaignStatus,
  { label: string; tone: BadgeTone }
> = {
  DRAFT: { label: "Nháp", tone: "neutral" },
  PUBLISHED: { label: "Đã công bố", tone: "success" },
  CLOSED: { label: "Đã đóng", tone: "warning" },
};
export const dateLabel = (date: string | null) =>
  date ? date.split("-").reverse().join("/") : "Chưa xác định";
export function listReturn(value: unknown): string {
  if (typeof value !== "string") return "/dieu-phoi/chien-dich";
  const url = new URL(value, "https://hm3.example.test");
  return url.origin === "https://hm3.example.test" &&
    url.pathname === "/dieu-phoi/chien-dich"
    ? `${url.pathname}${url.search}`
    : "/dieu-phoi/chien-dich";
}
