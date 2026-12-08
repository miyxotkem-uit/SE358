import type {
  CampaignSearch,
  CatalogHome,
  CatalogPage,
  CatalogService,
  PublicCampaign,
  PublicDetail,
  PublicShift,
} from "../contracts";
import { CatalogError } from "../contracts";
import { demoImages } from "../assets";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";

function resolveImages(code?: string, id?: string): PublicCampaign["images"] {
  const normalized = `${code || ""} ${id || ""}`.toLowerCase();
  if (normalized.includes("can-gio")) return demoImages["can-gio"];
  if (normalized.includes("tsmt") || normalized.includes("mua-thi"))
    return demoImages["mua-thi"];
  if (normalized.includes("mhx") || normalized.includes("ben-tre"))
    return demoImages["ben-tre"];
  return { home: null, listing: null, cover: null };
}

interface RawPublicCampaign {
  id: string | number;
  code?: string;
  title: string;
  summary?: string;
  description?: string;
  location: string;
  startDate: string;
  endDate: string;
  status: string;
  categoryLabel?: string;
  images?: {
    home?: PublicCampaign["images"]["home"];
    listing?: PublicCampaign["images"]["listing"];
    cover?: PublicCampaign["images"]["cover"];
  };
  version?: number;
  imageUpdatedAt?: string | null;
}

interface RawPublicActivity {
  id: string | number;
  label?: string;
  name?: string;
}

interface RawPublicShift {
  id: string | number;
  campaignId: string | number;
  activityId?: string | number | null;
  title?: string;
  name?: string;
  startsAt?: string;
  startTime?: string;
  endsAt?: string;
  endTime?: string;
  meetingPoint?: string;
  location?: string;
  capacity: number;
  registeredCount?: number;
  confirmedCount?: number;
  status: PublicShift["status"];
  registrationOpensAt?: string;
  registrationOpenAt?: string;
  registrationClosesAt?: string;
  registrationCloseAt?: string;
  transferCancelDeadline: string;
  version?: number;
  availability: PublicShift["availability"];
}

function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === "AbortError";
}

/** Ảnh điều phối viên đã lưu (HM12 AC02); ?v= đổi theo lần lưu để trình duyệt không giữ ảnh cũ. */
function storedImages(raw: RawPublicCampaign, baseUrl: string): PublicCampaign["images"] | null {
  if (!raw.imageUpdatedAt) return null;
  const url = `${baseUrl}/public/campaigns/${encodeURIComponent(String(raw.id))}/image?v=${encodeURIComponent(raw.imageUpdatedAt)}`;
  const image = { desktop: url, mobile: url, alt: raw.title };
  return { home: image, listing: image, cover: image };
}

function mapCampaign(raw: RawPublicCampaign, baseUrl: string): PublicCampaign {
  const images = storedImages(raw, baseUrl) ?? resolveImages(raw.code, String(raw.id));
  return {
    id: String(raw.id),
    title: raw.title,
    summary: raw.summary || raw.description || "",
    location: raw.location,
    startDate: raw.startDate,
    endDate: raw.endDate,
    status: raw.status as "OPEN" | "CLOSED" | "COMPLETED",
    categoryLabel: raw.categoryLabel || "Chiến dịch tình nguyện",
    images: {
      home: raw.images?.home?.desktop ? raw.images.home : images.home,
      listing: raw.images?.listing?.desktop ? raw.images.listing : images.listing,
      cover: raw.images?.cover?.desktop ? raw.images.cover : images.cover,
    },
    version: raw.version ?? 0,
  };
}

export function createHttpCatalogService(baseUrl = API_BASE): CatalogService {
  return {
    async home(signal: AbortSignal): Promise<CatalogHome> {
      try {
        const res = await fetch(`${baseUrl}/public/campaigns?page=1&size=2&sort=start-asc`, {
          signal,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) {
          throw new CatalogError("NETWORK", "Không thể tải danh sách chiến dịch nổi bật.");
        }
        const data = await res.json();
        return {
          featured: (data.items || []).map((raw: RawPublicCampaign) => mapCampaign(raw, baseUrl)),
          totalOpen: Number(data.totalItems) || 0,
          serverTime: data.serverTime || new Date().toISOString(),
        };
      } catch (err: unknown) {
        if (isAbortError(err)) throw err;
        throw new CatalogError("NETWORK", "Chưa nhận được phản hồi từ máy chủ.");
      }
    },

    async list(query: CampaignSearch, signal: AbortSignal): Promise<CatalogPage> {
      try {
        const params = new URLSearchParams();
        if (query.q) params.set("q", query.q);
        if (query.from) params.set("fromDate", query.from);
        if (query.to) params.set("toDate", query.to);
        if (query.availableOnly) params.set("hasSlots", "true");
        if (query.sort) params.set("sort", query.sort);
        if (query.page) params.set("page", String(query.page));
        params.set("size", "6");

        const res = await fetch(`${baseUrl}/public/campaigns?${params.toString()}`, {
          signal,
          headers: { Accept: "application/json" },
        });

        if (res.status === 400) {
          throw new CatalogError("VALIDATION", "Kiểm tra lại khoảng ngày hoặc thông tin tìm kiếm.");
        }
        if (!res.ok) {
          throw new CatalogError("NETWORK", `Lỗi tải dữ liệu (${res.status}). Vui lòng thử lại.`);
        }

        const data = await res.json();
        return {
          items: (data.items || []).map((raw: RawPublicCampaign) => mapCampaign(raw, baseUrl)),
          page: data.page || 1,
          pageSize: data.pageSize || 6,
          totalItems: data.totalItems || 0,
          serverTime: data.serverTime || new Date().toISOString(),
        };
      } catch (err: unknown) {
        if (isAbortError(err) || err instanceof CatalogError) throw err;
        throw new CatalogError("NETWORK", "Kết nối bị gián đoạn. Thử tải lại; bộ lọc được giữ nguyên.");
      }
    },

    async detail(campaignId: string, signal: AbortSignal): Promise<PublicDetail> {
      try {
        const res = await fetch(`${baseUrl}/public/campaigns/${encodeURIComponent(campaignId)}`, {
          signal,
          headers: { Accept: "application/json" },
        });

        if (res.status === 404) {
          throw new CatalogError("NOT_FOUND", "Chiến dịch không tồn tại hoặc chưa được công khai.");
        }
        if (!res.ok) {
          throw new CatalogError("NETWORK", "Không thể tải chi tiết chiến dịch.");
        }

        const data = await res.json();
        return {
          campaign: mapCampaign(data.campaign, baseUrl),
          tagline: data.tagline || null,
          story: data.story || null,
          audience: data.audience || null,
          tags: data.tags || [],
          preparation: data.preparation || [],
          activities: (data.activities || []).map((a: RawPublicActivity) => ({
            id: String(a.id),
            label: a.label || a.name || "",
          })),
          shifts: (data.shifts || []).map((s: RawPublicShift): PublicShift => ({
            id: String(s.id),
            campaignId: String(s.campaignId),
            activityId: s.activityId ? String(s.activityId) : null,
            title: s.title || s.name || "",
            startsAt: s.startsAt || s.startTime || "",
            endsAt: s.endsAt || s.endTime || "",
            meetingPoint: s.meetingPoint || s.location || "",
            capacity: s.capacity,
            registeredCount: s.registeredCount ?? s.confirmedCount ?? 0,
            status: s.status,
            registrationOpensAt: s.registrationOpensAt || s.registrationOpenAt || "",
            registrationClosesAt: s.registrationClosesAt || s.registrationCloseAt || "",
            transferCancelDeadline: s.transferCancelDeadline,
            version: s.version ?? 0,
            availability: s.availability,
          })),
          serverTime: data.serverTime || new Date().toISOString(),
        };
      } catch (err: unknown) {
        if (isAbortError(err) || err instanceof CatalogError) throw err;
        throw new CatalogError("NETWORK", "Chưa nhận được phản hồi từ máy chủ.");
      }
    },
  };
}
