import type { CommandIdentity, CommandOutcome, Clock } from "@/contracts/ports";
import type {
  CampaignQuery,
  Hm3Service,
  ManagedActivity,
  ManagedCampaign,
  SavedRecord,
  SaveActivity,
  SaveCampaign,
} from "./contracts.ts";
import { Hm3Error } from "./contracts.ts";
import {
  activityErrors,
  campaignErrors,
  normalizeSearch,
} from "./validation.ts";
import { createHm3Fixture } from "./fixtures.ts";

export interface DemoAccess {
  principalKey: string;
  active: boolean;
  canCreate: boolean;
  campaignIds: readonly string[];
  readOnly?: boolean;
}
export type DemoFault = "reject" | "unknown-before" | "unknown-after";
/** Repository chỉ dùng cho preview/unit. Có thể inject cùng fixture, không là store ứng dụng/Auth. */
export function createHm3Demo(options: {
  clock: Clock;
  getAccess: () => DemoAccess;
  data?: ReturnType<typeof createHm3Fixture>;
  delay?: number;
  onMutate?: (campaignId: string, data: ReturnType<typeof createHm3Fixture>) => void;
}) {
  const data = structuredClone(options.data ?? createHm3Fixture());
  const receipts = new Map<
    string,
    { owner: string; payload: string; outcome: CommandOutcome<SavedRecord> }
  >();
  const grants = new Map<string, Set<string>>();
  // Ảnh demo chỉ nằm trong bộ nhớ phiên, giống phần dữ liệu mock còn lại.
  const images = new Map<string, string>();
  let readFailure = false;
  let nextFault: DemoFault | null = null;
  const pause = () =>
    new Promise<void>((resolve) => setTimeout(resolve, options.delay ?? 280));
  const access = () => {
    const actor = options.getAccess();
    if (!actor.active)
      throw new Hm3Error("UNAUTHENTICATED", "Phiên làm việc không còn hợp lệ.");
    return actor;
  };
  const allowed = (id: string) => {
    const actor = access();
    return (
      actor.campaignIds.includes(id) ||
      !!grants.get(actor.principalKey)?.has(id)
    );
  };
  const readCampaign = (id: string) => {
    if (!allowed(id))
      throw new Hm3Error("FORBIDDEN", "Bạn không có quyền với chiến dịch này.");
    const campaign = data.campaigns.find((row) => row.id === id);
    if (!campaign)
      throw new Hm3Error("NOT_FOUND", "Không tìm thấy chiến dịch.");
    return campaign;
  };
  const writableImage = (id: string) => {
    const campaign = readCampaign(id);
    if (access().readOnly || !campaign.canEdit)
      throw new Hm3Error("FORBIDDEN", "Bạn không có quyền lưu chiến dịch này.");
    return campaign;
  };
  const view = (row: ManagedCampaign): ManagedCampaign => {
    const campaign = structuredClone(row);
    campaign.canEdit = !access().readOnly && campaign.canEdit;
    // deadlineAt đã gắn explicit vào fixture, không dựng 00:00 từ DATE.
    if (
      campaign.scheduleEdit.deadlineAt &&
      Date.parse(options.clock.now()) >
        Date.parse(campaign.scheduleEdit.deadlineAt)
    ) {
      campaign.scheduleEdit.allowed = false;
      campaign.scheduleEdit.reason =
        "Đã qua hạn thay đổi thời gian và địa điểm, trước khi chiến dịch bắt đầu 48 giờ.";
    }
    return campaign;
  };
  async function read<T>(signal: AbortSignal, run: () => T) {
    const owner = access().principalKey;
    await pause();
    signal.throwIfAborted();
    if (access().principalKey !== owner)
      throw new Hm3Error("UNAUTHENTICATED", "Phiên làm việc đã thay đổi.");
    if (readFailure) {
      readFailure = false;
      throw new Hm3Error("NETWORK", "Chưa tải được dữ liệu. Vui lòng thử lại.");
    }
    return structuredClone(run());
  }
  async function command<T>(
    identity: CommandIdentity<T>,
    kind: string,
    run: (payload: T) => SavedRecord,
  ): Promise<CommandOutcome<SavedRecord>> {
    const owner = access().principalKey;
    const payload = structuredClone(identity.payload);
    const fingerprint = JSON.stringify({ kind, payload });
    const prior = receipts.get(identity.idempotencyKey);
    if (prior) {
      if (prior.owner !== owner || prior.payload !== fingerprint)
        throw new Hm3Error(
          "KEY_REUSED",
          "Yêu cầu không khớp với lần gửi trước.",
        );
      if (prior.outcome.status === "confirmed") {
        const record = prior.outcome.snapshot;
        readCampaign("campaignId" in record ? record.campaignId : record.id);
      }
      return structuredClone(prior.outcome);
    }
    const fault = nextFault;
    nextFault = null;
    receipts.set(identity.idempotencyKey, {
      owner,
      payload: fingerprint,
      outcome: { status: "pending", operationId: identity.idempotencyKey },
    });
    await pause();
    let result: CommandOutcome<SavedRecord>;
    try {
      if (access().principalKey !== owner)
        throw new Hm3Error("UNAUTHENTICATED", "Phiên làm việc đã thay đổi.");
      if (fault === "reject" || fault === "unknown-before")
        result = {
          status: "rejected",
          code: "NOT_SAVED",
          message: "Thay đổi chưa được lưu. Dữ liệu đã nhập vẫn được giữ lại.",
        };
      else
        result = {
          status: "confirmed",
          snapshot: structuredClone(run(payload)),
        };
      receipts.set(identity.idempotencyKey, {
        owner,
        payload: fingerprint,
        outcome: result,
      });
    } catch (error) {
      receipts.set(identity.idempotencyKey, {
        owner,
        payload: fingerprint,
        outcome: {
          status: "rejected",
          code: error instanceof Hm3Error ? error.code : "ERROR",
          message:
            error instanceof Error ? error.message : "Không thể lưu thay đổi.",
        },
      });
      throw error;
    }
    return fault?.startsWith("unknown")
      ? { status: "unknown", operationId: identity.idempotencyKey }
      : structuredClone(result);
  }
  const service: Hm3Service = {
    list: (query: CampaignQuery, signal) =>
      read(signal, () => {
        if (
          !Number.isInteger(query.page) ||
          query.page < 1 ||
          !Number.isInteger(query.pageSize) ||
          query.pageSize < 1 ||
          query.pageSize > 100
        )
          throw new Hm3Error("VALIDATION", "Phân trang không hợp lệ.");
        const rows = data.campaigns.filter(
          (row) =>
            allowed(row.id) &&
            (query.status === "ALL" || row.status === query.status) &&
            normalizeSearch(
              `${row.code} ${row.title} ${row.location ?? ""}`,
            ).includes(normalizeSearch(query.q)),
        );
        return {
          items: rows
            .slice(
              (query.page - 1) * query.pageSize,
              query.page * query.pageSize,
            )
            .map(view),
          page: query.page,
          pageSize: query.pageSize,
          totalItems: rows.length,
        };
      }),
    campaign: (id, signal) => read(signal, () => view(readCampaign(id))),
    activities: (id, signal) =>
      read(signal, () => {
        readCampaign(id);
        return data.activities.filter((row) => row.campaignId === id);
      }),
    saveCampaign: (identity) =>
      command<SaveCampaign>(identity, "campaign", ({ id, version, draft }) => {
        const fields = campaignErrors(draft);
        if (Object.keys(fields).length)
          throw new Hm3Error(
            "VALIDATION",
            "Kiểm tra các trường được đánh dấu.",
            fields,
          );
        const previous = id ? readCampaign(id) : undefined;
        if (
          access().readOnly ||
          (previous && !previous.canEdit) ||
          (!previous && !access().canCreate)
        )
          throw new Hm3Error(
            "FORBIDDEN",
            "Bạn không có quyền lưu chiến dịch này.",
          );
        if (previous && previous.version !== version)
          throw new Hm3Error(
            "STALE_VERSION",
            "Chiến dịch đã được cập nhật ở nơi khác. Dữ liệu bạn nhập vẫn được giữ lại.",
          );
        if (
          data.campaigns.some(
            (row) =>
              row.id !== id &&
              row.code.toLowerCase() === draft.code.trim().toLowerCase(),
          )
        )
          throw new Hm3Error("VALIDATION", "Mã chiến dịch đã được sử dụng.", {
            code: "Mã chiến dịch đã được sử dụng.",
          });
        if (
          previous &&
          !view(previous).scheduleEdit.allowed &&
          ["startDate", "endDate", "location"].some(
            (key) =>
              previous[key as keyof typeof draft] !==
              draft[key as keyof typeof draft],
          )
        )
          throw new Hm3Error(
            "CUTOFF",
            "Thời gian và địa điểm đã khóa. Hãy tải lại để kiểm tra hạn sửa.",
          );
        // Whitelist: không nhận status, capability hoặc role từ form.
        const record: ManagedCampaign = {
          id: id ?? `hm3-${crypto.randomUUID()}`,
          code: draft.code.trim(),
          title: draft.title.trim(),
          description: draft.description?.trim() || null,
          location: draft.location?.trim() || null,
          startDate: draft.startDate || null,
          endDate: draft.endDate || null,
          status: previous?.status ?? "DRAFT",
          version: (previous?.version ?? 0) + 1,
          activityCount: previous?.activityCount ?? 0,
          shiftCount: previous?.shiftCount ?? 0,
          canEdit: true,
          scheduleEdit: previous?.scheduleEdit ?? {
            allowed: true,
            deadlineAt: null,
            reason: null,
          },
        };
        if (previous) Object.assign(previous, record);
        else {
          data.campaigns.unshift(record);
          const actor = access();
          const owned = grants.get(actor.principalKey) ?? new Set<string>();
          owned.add(record.id);
          grants.set(actor.principalKey, owned);
        }
        options.onMutate?.(record.id, data);
        return view(record);
      }),
    saveActivity: (identity) =>
      command<SaveActivity>(
        identity,
        "activity",
        ({ campaignId, id, version, draft }) => {
          const campaign = readCampaign(campaignId);
          if (access().readOnly || !campaign.canEdit)
            throw new Hm3Error(
              "FORBIDDEN",
              "Bạn không có quyền sửa hoạt động.",
            );
          const fields = activityErrors(draft);
          if (Object.keys(fields).length)
            throw new Hm3Error(
              "VALIDATION",
              "Kiểm tra các trường được đánh dấu.",
              fields,
            );
          const previous = id
            ? data.activities.find(
                (row) => row.id === id && row.campaignId === campaignId,
              )
            : undefined;
          if (id && !previous)
            throw new Hm3Error(
              "NOT_FOUND",
              "Không tìm thấy hoạt động trong chiến dịch này.",
            );
          if (previous && previous.version !== version)
            throw new Hm3Error(
              "STALE_VERSION",
              "Hoạt động đã thay đổi. Dữ liệu bạn nhập vẫn được giữ lại.",
            );
          const activity: ManagedActivity = {
            id: id ?? `activity-${crypto.randomUUID()}`,
            campaignId,
            name: draft.name.trim(),
            description: draft.description?.trim() || null,
            version: (previous?.version ?? 0) + 1,
            shiftCount: previous?.shiftCount ?? 0,
          };
          if (previous) Object.assign(previous, activity);
          else {
            data.activities.push(activity);
            campaign.activityCount += 1;
            campaign.version += 1;
          }
          options.onMutate?.(campaignId, data);
          return activity;
        },
      ),
    campaignImage: (id, signal) =>
      read(signal, () => {
        readCampaign(id);
        return images.get(id) ?? null;
      }),
    saveCampaignImage: async (id, dataUrl) => {
      await pause();
      writableImage(id).imageUpdatedAt = options.clock.now();
      images.set(id, dataUrl);
      options.onMutate?.(id, data);
    },
    removeCampaignImage: async (id) => {
      await pause();
      writableImage(id).imageUpdatedAt = null;
      images.delete(id);
      options.onMutate?.(id, data);
    },
    check: async (key) => {
      const owner = access().principalKey;
      await pause();
      const receipt = receipts.get(key);
      if (
        access().principalKey !== owner ||
        !receipt ||
        receipt.owner !== owner
      )
        throw new Hm3Error("FORBIDDEN", "Không thể kiểm tra yêu cầu này.");
      if (receipt.outcome.status === "confirmed") {
        const record = receipt.outcome.snapshot;
        readCampaign("campaignId" in record ? record.campaignId : record.id);
      }
      return structuredClone(receipt.outcome);
    },
  };
  return {
    service,
    data,
    control: {
      failNextRead: () => {
        readFailure = true;
      },
      nextCommand: (fault: DemoFault) => {
        nextFault = fault;
      },
      simulateConflict: (campaignId?: string, activityId?: string) => {
        const campaign = campaignId
          ? data.campaigns.find((row) => row.id === campaignId)
          : undefined;
        const activity =
          campaignId && activityId
            ? data.activities.find(
                (row) => row.campaignId === campaignId && row.id === activityId,
              )
            : undefined;
        if (activity) {
          activity.version += 1;
          activity.name = "Hoạt động cập nhật từ phiên khác";
          if (campaign) options.onMutate?.(campaign.id, data);
          return true;
        }
        if (campaign) {
          campaign.version += 1;
          campaign.title = "Chiến dịch cập nhật từ phiên khác";
          options.onMutate?.(campaign.id, data);
          return true;
        }
        return false;
      },
    },
  };
}
