import type {
  CommandIdentity,
  CommandOutcome,
  PageResult,
} from "@/contracts/ports";
import type { Hm4Service } from "../hm4/contracts.ts";

/** Contract riêng HM3 để B/BE nối adapter; không phải API đã được duyệt. */
export type CampaignStatus = "DRAFT" | "PUBLISHED" | "CLOSED";
export interface CampaignDraft {
  code: string;
  title: string;
  description: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
}
export interface ManagedCampaign extends CampaignDraft {
  id: string;
  status: CampaignStatus;
  version: number;
  activityCount: number;
  shiftCount: number;
  canEdit: boolean;
  /** Do adapter/server cấp; tuyệt đối không suy instant từ DATE ở component. */
  scheduleEdit: {
    allowed: boolean;
    deadlineAt: string | null;
    reason: string | null;
  };
  /** Thời điểm lưu ảnh gần nhất; null khi chiến dịch chưa có ảnh. */
  imageUpdatedAt?: string | null;
}
export interface ActivityDraft {
  name: string;
  description: string | null;
}
export interface ManagedActivity extends ActivityDraft {
  id: string;
  campaignId: string;
  version: number;
  shiftCount: number;
}
export interface CampaignQuery {
  q: string;
  status: CampaignStatus | "ALL";
  page: number;
  pageSize: number;
}
export interface SaveCampaign {
  id?: string;
  version?: number;
  draft: CampaignDraft;
}
export interface SaveActivity {
  campaignId: string;
  id?: string;
  version?: number;
  draft: ActivityDraft;
}
export type SavedRecord = ManagedCampaign | ManagedActivity;
export interface Hm3Service {
  list: (
    query: CampaignQuery,
    signal: AbortSignal,
  ) => Promise<PageResult<ManagedCampaign>>;
  campaign: (id: string, signal: AbortSignal) => Promise<ManagedCampaign>;
  activities: (
    id: string,
    signal: AbortSignal,
  ) => Promise<readonly ManagedActivity[]>;
  saveCampaign: (
    command: CommandIdentity<SaveCampaign>,
  ) => Promise<CommandOutcome<SavedRecord>>;
  saveActivity: (
    command: CommandIdentity<SaveActivity>,
  ) => Promise<CommandOutcome<SavedRecord>>;
  check: (key: string) => Promise<CommandOutcome<SavedRecord>>;
  /** HM12 AC02: ảnh lưu riêng sau khi lưu thông tin; trả data URL hoặc null nếu chưa có ảnh. */
  campaignImage: (id: string, signal: AbortSignal) => Promise<string | null>;
  saveCampaignImage: (id: string, dataUrl: string) => Promise<void>;
  removeCampaignImage: (id: string) => Promise<void>;
}

/** Giới hạn khớp backend (CoordinatorCampaignController.decodeImage). */
export const CAMPAIGN_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const CAMPAIGN_IMAGE_MAX_BYTES = 1024 * 1024;
export interface Hm3Dependencies {
  service: Hm3Service;
  listTitle?: "Chiến dịch được giao" | "Chiến dịch quản lý";
  /** Thay principalKey khi đăng xuất/đổi user/thu hồi quyền để hủy UI cũ. */
  access: {
    principalKey: string;
    state: "ready" | "checking" | "forbidden" | "expired";
    canCreate: boolean;
  };
  /** Chỉ bật khi HM4 đã được ghép; không giả nút ca hoạt động trên nền trống. */
  shiftsAvailable?: boolean;
  /** Nguồn kiểm tra điều kiện ca và công bố của HM4 để đồng bộ Bước 2–3 với màn xem trước & công bố. */
  shiftService?: Hm4Service;
}
export class Hm3Error extends Error {
  code: string;
  fields: Record<string, string>;
  constructor(
    code: string,
    message: string,
    fields: Record<string, string> = {},
  ) {
    super(message);
    this.code = code;
    this.fields = fields;
  }
}
