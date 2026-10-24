import type { PageResult } from "@/contracts/ports";
import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import type { ResponsiveImage, ShiftSelection } from "@/types/ui";

/** Projection riêng HM5 để inject adapter; chưa phải wire DTO được BE nghiệm thu. */
export interface PublicCampaign {
  id: string;
  title: string;
  summary: string;
  location: string;
  startDate: string;
  endDate: string;
  status: "OPEN" | "CLOSED" | "COMPLETED";
  categoryLabel: string;
  images: {
    home: ResponsiveImage | null;
    listing: ResponsiveImage | null;
    cover: ResponsiveImage | null;
  };
  version: number;
}
export interface PublicShift {
  id: string;
  campaignId: string;
  activityId: string | null;
  title: string;
  startsAt: string;
  endsAt: string;
  meetingPoint: string;
  capacity: number;
  registeredCount: number;
  status: "SCHEDULED" | "CANCELLED" | "COMPLETED";
  registrationOpensAt: string;
  registrationClosesAt: string;
  transferCancelDeadline: string;
  version: number;
  availability: {
    allowed: boolean;
    code:
      | "OPEN"
      | "FULL"
      | "NOT_OPEN"
      | "EXPIRED"
      | "CANCELLED"
      | "COMPLETED"
      | "CAMPAIGN_CLOSED";
    label: string;
    reason: string | null;
  };
}
export interface PublicDetail {
  campaign: PublicCampaign;
  tagline: string | null;
  story: { title: string; paragraphs: readonly string[] } | null;
  audience: string | null;
  tags: readonly string[];
  preparation: readonly string[];
  activities: readonly { id: string; label: string }[];
  shifts: readonly PublicShift[];
  serverTime: string;
}
export interface CampaignSearch {
  q: string;
  from: string;
  to: string;
  availableOnly: boolean;
  sort: "start-asc" | "start-desc";
  page: number;
}
export interface CatalogPage extends PageResult<PublicCampaign> {
  serverTime: string;
}
export interface CatalogHome {
  featured: readonly PublicCampaign[];
  totalOpen: number;
  serverTime: string;
}
export interface CatalogService {
  home: (signal: AbortSignal) => Promise<CatalogHome>;
  list: (query: CampaignSearch, signal: AbortSignal) => Promise<CatalogPage>;
  detail: (campaignId: string, signal: AbortSignal) => Promise<PublicDetail>;
}
export interface ShiftHandoff {
  campaign: PublicCampaign;
  shift: PublicShift;
  serverTime: string;
}
export interface PublicDependencies {
  service: CatalogService;
  header?: SiteHeaderProps;
  onSelectShift?: (
    selection: ShiftSelection,
    snapshot: ShiftHandoff,
  ) => void | Promise<void>;
  /** Composition demo dùng để kích hoạt tải lại, không phải nguồn Auth. */
  refreshKey?: string | number;
}
export class CatalogError extends Error {
  code: "NOT_FOUND" | "NETWORK" | "VALIDATION";
  constructor(code: CatalogError["code"], message: string) {
    super(message);
    this.name = "CatalogError";
    this.code = code;
  }
}
