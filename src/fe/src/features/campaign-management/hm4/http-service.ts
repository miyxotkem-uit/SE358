import type { CommandIdentity, CommandOutcome } from "@/contracts/ports";
import type { ManagedActivity, ManagedCampaign } from "../hm3/contracts";
import {
  Hm4Error,
  type Availability,
  type CampaignContext,
  type Hm4Command,
  type Hm4Result,
  type Hm4Service,
  type Hm4Snapshot,
  type ManagedShift,
} from "./contracts";
import { validateShift } from "./validation";

/** DTO `ShiftSummaryDto` của CoordinatorShiftController. */
interface ShiftDto {
  id: string;
  campaignId: string;
  activityId: string | null;
  name: string;
  location: string;
  startTime: string;
  endTime: string;
  registrationOpenAt: string;
  registrationCloseAt: string;
  transferCancelDeadline: string;
  capacity: number;
  confirmedCount: number;
  status: "SCHEDULED" | "CANCELLED" | "COMPLETED";
  cancellationReason: string | null;
  version: number;
  canEdit: boolean;
  canCancel: boolean;
}
interface CommandResponse {
  status: string;
  data?: { id?: string; affectedRegistrations?: number } | null;
  message?: string | null;
}

const allowed = (
  condition: boolean,
  reason: string,
  deadlineAt?: string,
): Availability => ({
  allowed: condition,
  reason: condition ? undefined : reason,
  deadlineAt,
});
/** Tên trường lỗi của backend (DTO) → tên ô trên form HM4. */
const FIELD_NAMES: Record<string, string> = {
  startTime: "startsAt",
  endTime: "endsAt",
  registrationOpenAt: "registrationOpensAt",
  registrationCloseAt: "registrationClosesAt",
};
/** Mã lỗi backend → mã form HM4 đang xử lý (form nhắc tải lại khi gặp "STALE"). */
const ERROR_CODES: Record<string, string> = { STALE_VERSION: "STALE" };
/** Đường dẫn HM4 dùng "_" cho ca không gắn hoạt động. */
const realActivity = (id: string | null) => (id && id !== "_" ? id : null);
const shiftBase = (campaignId: string, activityId: string | null) =>
  `coordinator/campaigns/${encodeURIComponent(campaignId)}/${
    activityId ? `activities/${encodeURIComponent(activityId)}/` : ""
  }shifts`;

/** HM4 đi qua REST Java: backend kiểm quyền, đếm đăng ký và hủy ca cùng đăng ký trong một giao dịch. */
export function createHttpHm4Service(
  baseUrl: string,
  getAccessToken: () => Promise<string | null>,
): Hm4Service {
  const base = baseUrl.replace(/\/+$/, "") + "/";
  const receipts = new Map<string, CommandOutcome<Hm4Result>>();
  /** Lệnh chưa có kết quả cuối, giữ để kiểm tra lại bằng đúng khoá idempotency. */
  const commands = new Map<string, Hm4Command>();
  /** Lệnh máy chủ đã nhận nhưng chưa tải lại được dữ liệu. */
  const sentResults = new Map<
    string,
    { notice: string; savedShiftId?: string; affected?: number }
  >();

  async function request<T>(
    path: string,
    init: {
      method?: string;
      body?: unknown;
      key?: string;
      signal?: AbortSignal;
    } = {},
  ): Promise<T> {
    const token = await getAccessToken();
    const headers: Record<string, string> = { Accept: "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (init.body !== undefined) headers["Content-Type"] = "application/json";
    if (init.key) headers["Idempotency-Key"] = init.key;
    const response = await fetch(base + path, {
      method: init.method ?? "GET",
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: init.signal,
    });
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        details?: Record<string, unknown>;
      };
      const fields = Object.fromEntries(
        Object.entries(body.details ?? {}).map(([k, v]) => [
          FIELD_NAMES[k] ?? k,
          String(v),
        ]),
      );
      throw new Hm4Error(
        response.status === 401
          ? "UNAUTHENTICATED"
          : response.status === 403
            ? "FORBIDDEN"
            : response.status === 404
              ? "NOT_FOUND"
              : body.error
                ? (ERROR_CODES[body.error] ?? body.error)
                : "REJECTED",
        body.message ??
          `Máy chủ từ chối yêu cầu (${response.status}). Tải lại và thử lại.`,
        fields,
      );
    }
    return (await response.json()) as T;
  }

  async function load(
    campaignId: string,
    signal?: AbortSignal,
  ): Promise<Hm4Snapshot> {
    const id = encodeURIComponent(campaignId);
    const [campaign, activities, rows] = await Promise.all([
      request<ManagedCampaign>(`coordinator/campaigns/${id}`, { signal }),
      request<ManagedActivity[]>(`coordinator/campaigns/${id}/activities`, {
        signal,
      }),
      request<ShiftDto[]>(`coordinator/campaigns/${id}/shifts`, { signal }),
    ]);
    const now = Date.now();
    const shifts: ManagedShift[] = rows.map((row) => {
      const status =
        row.status === "SCHEDULED" && Date.parse(row.endTime) <= now
          ? ("COMPLETED" as const)
          : row.status;
      // Issue #5: hủy được tới trước giờ bắt đầu ca; backend kiểm lại (canCancel).
      const deadlineAt = new Date(Date.parse(row.startTime)).toISOString();
      return {
        id: row.id,
        campaignId: row.campaignId,
        activityId: row.activityId,
        name: row.name,
        location: row.location,
        startsAt: row.startTime,
        endsAt: row.endTime,
        registrationOpensAt: row.registrationOpenAt,
        registrationClosesAt: row.registrationCloseAt,
        transferCancelDeadline: row.transferCancelDeadline,
        capacity: row.capacity,
        version: row.version,
        registeredCount: row.confirmedCount,
        status,
        cancellationReason: row.cancellationReason,
        actions: {
          edit: allowed(
            status === "SCHEDULED" && row.canEdit,
            "Ca đã hủy, kết thúc hoặc đóng điểm danh, không thể sửa.",
          ),
          cancel: allowed(
            status === "SCHEDULED" &&
              row.canCancel &&
              now < Date.parse(deadlineAt),
            status !== "SCHEDULED"
              ? "Ca đã hủy hoặc kết thúc."
              : "Ca đã bắt đầu; không thể hủy, giữ nguyên ca và đăng ký.",
            deadlineAt,
          ),
        },
      };
    });
    const context: CampaignContext = {
      id: campaign.id,
      code: campaign.code,
      title: campaign.title,
      description: campaign.description,
      location: campaign.location,
      startDate: campaign.startDate,
      endDate: campaign.endDate,
      status: campaign.status,
      version: campaign.version,
      activities: activities.map((a) => ({ id: a.id, name: a.name })),
      scheduleEdit: allowed(
        campaign.scheduleEdit.allowed,
        campaign.scheduleEdit.reason ?? "Thời gian và địa điểm đã khóa.",
        campaign.scheduleEdit.deadlineAt ?? undefined,
      ),
      publicationChecks: [],
      actions: {
        createShift: allowed(
          campaign.canEdit && campaign.status !== "CLOSED",
          campaign.canEdit
            ? "Chiến dịch đã đóng nhận đăng ký."
            : "Bạn chỉ có quyền xem chiến dịch này.",
        ),
        publish: allowed(false, ""),
        close: allowed(
          campaign.canEdit && campaign.status === "PUBLISHED",
          "Chỉ đóng nhận đăng ký của chiến dịch đã công bố.",
        ),
      },
    };
    const checks = [
      {
        id: "identity",
        label: "Tên và mã chiến dịch đầy đủ",
        passed: !!context.title?.trim() && !!context.code?.trim(),
      },
      {
        id: "content",
        label: "Mô tả và địa điểm đầy đủ",
        passed: !!context.description?.trim() && !!context.location?.trim(),
      },
      {
        id: "dates",
        label: "Khoảng ngày hợp lệ",
        passed:
          !!context.startDate &&
          !!context.endDate &&
          context.startDate <= context.endDate,
      },
      {
        id: "shifts",
        label: "Có ít nhất 1 ca hợp lệ",
        passed: shifts.some(
          (row) =>
            row.status === "SCHEDULED" &&
            Date.parse(row.startsAt) > now &&
            Object.keys(validateShift(row, context, row.registeredCount))
              .length === 0,
        ),
      },
    ];
    context.publicationChecks = checks;
    context.actions.publish = allowed(
      campaign.canEdit &&
        campaign.status === "DRAFT" &&
        checks.every((c) => c.passed),
      campaign.status !== "DRAFT"
        ? "Chỉ công bố chiến dịch đang ở trạng thái Nháp."
        : "Bổ sung các điều kiện còn thiếu trước khi công bố.",
    );
    return {
      campaign: context,
      shifts,
      serverTime: new Date().toISOString(),
      revision: campaign.version,
    };
  }

  async function send(
    command: Hm4Command,
    key: string,
  ): Promise<{ notice: string; savedShiftId?: string; affected?: number }> {
    if (command.kind === "save-shift") {
      const activityId = realActivity(command.activityId);
      const draft = {
        name: command.input.name.trim(),
        location: command.input.location.trim(),
        startTime: command.input.startsAt,
        endTime: command.input.endsAt,
        registrationOpenAt: command.input.registrationOpensAt,
        registrationCloseAt: command.input.registrationClosesAt,
        transferCancelDeadline: command.input.transferCancelDeadline,
        capacity: Number(command.input.capacity),
      };
      const path = shiftBase(command.campaignId, activityId);
      const result = await request<CommandResponse>(
        command.shiftId
          ? `${path}/${encodeURIComponent(command.shiftId)}`
          : path,
        {
          method: command.shiftId ? "PUT" : "POST",
          key,
          body: { version: command.expectedVersion ?? null, draft },
        },
      );
      return {
        notice: command.shiftId
          ? "Đã cập nhật thông tin ca tình nguyện."
          : "Đã tạo ca tình nguyện.",
        savedShiftId: result.data?.id ?? command.shiftId,
      };
    }
    if (command.kind === "cancel") {
      const result = await request<CommandResponse>(
        `coordinator/shifts/${encodeURIComponent(command.shiftId)}/cancel`,
        { method: "POST", key, body: { reason: command.reason } },
      );
      const affected = result.data?.affectedRegistrations ?? 0;
      return {
        notice: `Đã hủy ca và ${affected} đăng ký hiệu lực.`,
        affected,
      };
    }
    await request<CommandResponse>(
      `coordinator/campaigns/${encodeURIComponent(command.campaignId)}/${command.kind}`,
      { method: "POST", key },
    );
    return {
      notice:
        command.kind === "publish"
          ? "Đã công bố chiến dịch thành công."
          : "Đã đóng nhận đăng ký chiến dịch.",
    };
  }

  async function confirm(
    key: string,
    campaignId: string,
    sent: { notice: string; savedShiftId?: string; affected?: number },
  ): Promise<CommandOutcome<Hm4Result>> {
    const outcome: CommandOutcome<Hm4Result> = {
      status: "confirmed",
      snapshot: {
        snapshot: await load(campaignId),
        notice: sent.notice,
        savedShiftId: sent.savedShiftId,
        affectedRegistrations: sent.affected,
      },
    };
    receipts.set(key, outcome);
    commands.delete(key);
    sentResults.delete(key);
    return outcome;
  }

  return {
    load: (campaignId, signal) => load(campaignId, signal),
    async execute(
      identity: CommandIdentity<Hm4Command>,
    ): Promise<CommandOutcome<Hm4Result>> {
      const key = identity.idempotencyKey;
      commands.set(key, identity.payload);
      // Hm4Error (4xx) được ném để form hiện lỗi theo trường; lỗi mạng ném tiếp thành "chưa rõ".
      let sent;
      try {
        sent = await send(identity.payload, key);
      } catch (error) {
        if (error instanceof Hm4Error) commands.delete(key);
        throw error;
      }
      sentResults.set(key, sent);
      try {
        return await confirm(key, identity.payload.campaignId, sent);
      } catch {
        // Lệnh đã ghi xong; lỗi khi tải lại không được biến thành "bị từ chối" (người dùng sẽ lưu lại và tạo trùng).
        return { status: "unknown" };
      }
    },
    async check(idempotencyKey: string) {
      const receipt = receipts.get(idempotencyKey);
      if (receipt) return receipt;
      const command = commands.get(idempotencyKey);
      if (!command) return { status: "unknown" };
      let sent = sentResults.get(idempotencyKey);
      if (!sent) {
        // Gửi lại đúng lệnh với cùng khoá: backend phát lại kết quả đã lưu, không ghi lần hai.
        try {
          sent = await send(command, idempotencyKey);
        } catch (error) {
          if (error instanceof Hm4Error) {
            commands.delete(idempotencyKey);
            return {
              status: "rejected",
              code: error.code,
              message: error.message,
            };
          }
          throw error;
        }
        sentResults.set(idempotencyKey, sent);
      }
      return confirm(idempotencyKey, command.campaignId, sent);
    },
  };
}
