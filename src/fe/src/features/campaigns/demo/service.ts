import type { Clock } from "../../../contracts/ports.ts";
import {
  CatalogError,
  type CatalogService,
  type PublicCampaign,
  type PublicShift,
} from "../contracts.ts";
import { normalize, validateSearch } from "../search.ts";
import {
  createCatalogFixtures,
  type CampaignRecord,
  type CatalogData,
  type ShiftRecord,
} from "./fixtures.ts";

export function createCatalogDemo({
  clock,
  data: initial,
  images = {},
  delay = 250,
}: {
  clock: Clock;
  data?: CatalogData;
  images?: Record<string, PublicCampaign["images"]>;
  delay?: number;
}) {
  const data = structuredClone(initial ?? createCatalogFixtures());
  let failRead = false;
  async function read(signal: AbortSignal) {
    await new Promise<void>((resolve, reject) => {
      if (signal.aborted) {
        reject(new DOMException("Đã hủy tải", "AbortError"));
        return;
      }
      const abort = () => {
        clearTimeout(timer);
        reject(new DOMException("Đã hủy tải", "AbortError"));
      };
      const timer = setTimeout(() => {
        signal.removeEventListener("abort", abort);
        resolve();
      }, delay);
      signal.addEventListener("abort", abort, { once: true });
    });
    if (signal.aborted) throw new DOMException("Đã hủy tải", "AbortError");
    if (failRead) {
      failRead = false;
      throw new CatalogError(
        "NETWORK",
        "Kết nối bị gián đoạn. Thử tải lại; bộ lọc được giữ nguyên.",
      );
    }
  }
  const today = () =>
    new Date(Date.parse(clock.now()) + 7 * 3600_000).toISOString().slice(0, 10);
  function status(record: CampaignRecord): PublicCampaign["status"] {
    if (record.endDate < today()) return "COMPLETED";
    return record.lifecycle === "CLOSED" ? "CLOSED" : "OPEN";
  }
  function campaign(record: CampaignRecord): PublicCampaign {
    // Whitelist projection; không spread record quản lý hoặc thông tin riêng vào public.
    return {
      id: record.id,
      title: record.title,
      summary: record.summary,
      location: record.location,
      startDate: record.startDate,
      endDate: record.endDate,
      categoryLabel: record.categoryLabel,
      status: status(record),
      version: record.version,
      images: structuredClone(
        record.photoKey && images[record.photoKey]
          ? images[record.photoKey]
          : { home: null, listing: null, cover: null },
      ),
    };
  }
  function shift(row: ShiftRecord, record: CampaignRecord): PublicShift {
    if (
      !Number.isSafeInteger(row.capacity) ||
      row.capacity <= 0 ||
      !Number.isSafeInteger(row.registeredCount) ||
      row.registeredCount < 0 ||
      row.registeredCount > row.capacity
    )
      throw new CatalogError(
        "VALIDATION",
        "Số liệu ca không hợp lệ; chưa thể hiển thị chỗ trống.",
      );
    const now = Date.parse(clock.now());
    const code =
      row.status === "CANCELLED"
        ? "CANCELLED"
        : row.status === "COMPLETED" || Date.parse(row.endsAt) <= now
          ? "COMPLETED"
          : status(record) !== "OPEN"
            ? "CAMPAIGN_CLOSED"
            : now >=
                Math.min(
                  Date.parse(row.registrationClosesAt),
                  Date.parse(row.startsAt),
                )
              ? "EXPIRED"
              : now < Date.parse(row.registrationOpensAt)
                ? "NOT_OPEN"
                : row.registeredCount >= row.capacity
                  ? "FULL"
                  : "OPEN";
    const labels = {
      OPEN: "Còn chỗ",
      FULL: "Đã đủ chỗ",
      NOT_OPEN: "Chưa mở đăng ký",
      EXPIRED: "Hết hạn đăng ký",
      CANCELLED: "Ca đã hủy",
      COMPLETED: "Đã kết thúc",
      CAMPAIGN_CLOSED: "Chiến dịch đã đóng đăng ký",
    };
    const reasons = {
      OPEN: null,
      FULL: `Đã đủ ${row.capacity} tình nguyện viên. Vui lòng chọn ca khác.`,
      NOT_OPEN: "Ca chưa đến thời điểm mở đăng ký.",
      EXPIRED: "Đã hết hạn đăng ký hoặc ca đã bắt đầu. Vui lòng chọn ca khác.",
      CANCELLED:
        "Ca đã hủy để điều chỉnh phương án an toàn. Không nhận đăng ký.",
      COMPLETED: "Ca đã kết thúc, không nhận đăng ký mới.",
      CAMPAIGN_CLOSED: "Chiến dịch không tiếp nhận đăng ký mới.",
    };
    return {
      id: row.id,
      campaignId: row.campaignId,
      activityId: row.activityId,
      title: row.title,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
      meetingPoint: row.meetingPoint,
      capacity: row.capacity,
      registeredCount: row.registeredCount,
      status: code === "COMPLETED" ? "COMPLETED" : row.status,
      registrationOpensAt: row.registrationOpensAt,
      registrationClosesAt: row.registrationClosesAt,
      transferCancelDeadline: row.transferCancelDeadline,
      version: row.version,
      availability: {
        allowed: code === "OPEN",
        code,
        label: labels[code],
        reason: reasons[code],
      },
    };
  }
  const active = () =>
    data.campaigns.filter(
      (record) => record.lifecycle === "PUBLISHED" && status(record) === "OPEN",
    );
  const service: CatalogService = {
    async home(signal) {
      await read(signal);
      const rows = active();
      return {
        featured: rows
          .filter((row) => row.featuredRank !== undefined)
          .sort((a, b) => a.featuredRank! - b.featuredRank!)
          .slice(0, 2)
          .map(campaign),
        totalOpen: rows.length,
        serverTime: clock.now(),
      };
    },
    async list(query, signal) {
      const request = structuredClone(query);
      if (Object.keys(validateSearch(request)).length)
        throw new CatalogError(
          "VALIDATION",
          "Kiểm tra lại khoảng ngày tìm kiếm.",
        );
      await read(signal);
      const rows = active().filter(
        (row) =>
          normalize(row.title + " " + row.location).includes(
            normalize(request.q.trim()),
          ) &&
          (!request.from || row.endDate >= request.from) &&
          (!request.to || row.startDate <= request.to) &&
          (!request.availableOnly ||
            data.shifts.some(
              (item) =>
                item.campaignId === row.id &&
                shift(item, row).availability.allowed,
            )),
      );
      rows.sort(
        (a, b) =>
          (a.startDate.localeCompare(b.startDate) || a.id.localeCompare(b.id)) *
          (request.sort === "start-desc" ? -1 : 1),
      );
      const page =
        Number.isSafeInteger(request.page) && request.page > 0
          ? request.page
          : 1;
      const pageSize = 3;
      return {
        items: rows.slice((page - 1) * pageSize, page * pageSize).map(campaign),
        page,
        pageSize,
        totalItems: rows.length,
        serverTime: clock.now(),
      };
    },
    async detail(id, signal) {
      await read(signal);
      const record = data.campaigns.find(
        (row) => row.id === id && row.lifecycle !== "DRAFT",
      );
      if (!record)
        throw new CatalogError(
          "NOT_FOUND",
          "Chiến dịch không tồn tại hoặc chưa được công khai.",
        );
      const info = record.detail;
      // Demo cho xem link cũ CLOSED/COMPLETED với thao tác bị khóa. Chính sách thật chờ BE.
      return {
        campaign: campaign(record),
        tagline: info.tagline,
        story: info.story
          ? { title: info.story.title, paragraphs: [...info.story.paragraphs] }
          : null,
        audience: info.audience,
        tags: [...info.tags],
        preparation: [...info.preparation],
        activities: info.activities.map((item) => ({
          id: item.id,
          label: item.label,
        })),
        shifts: data.shifts
          .filter((row) => row.campaignId === id)
          .map((row) => shift(row, record)),
        serverTime: clock.now(),
      };
    },
  };
  return {
    service,
    control: {
      failNextRead() {
        failRead = true;
      },
    },
  };
}
