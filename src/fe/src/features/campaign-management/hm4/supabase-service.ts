import type { CommandIdentity, CommandOutcome } from "@/contracts/ports";
import {
  Hm4Error,
  type Availability,
  type CampaignContext,
  type Hm4Command,
  type Hm4Dependencies,
  type Hm4Result,
  type Hm4Service,
  type Hm4Snapshot,
  type ManagedShift,
} from "./contracts";
import { validateShift } from "./validation";
import { createHm4Demo } from "./demo/service";

const SUPABASE_URL =
  (import.meta as unknown as { env?: Record<string, string | undefined> })?.env
    ?.VITE_SUPABASE_URL || "https://iffivovwehrclbrgfoum.supabase.co";

const SUPABASE_ANON_KEY =
  (import.meta as unknown as { env?: Record<string, string | undefined> })?.env
    ?.VITE_SUPABASE_ANON_KEY || "sb_publishable_mi7W1vJMIC3zjMlHdFMH4A_xILJXSfq";

function isUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    id,
  );
}

function getSupabaseHeaders(extra?: Record<string, string>): HeadersInit {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    Accept: "application/json",
    "Content-Type": "application/json",
    ...extra,
  };
}

const HOUR = 3600_000;
const allowed = (
  condition: boolean,
  reason: string,
  deadlineAt?: string,
): Availability => ({
  allowed: condition,
  reason: condition ? undefined : reason,
  deadlineAt,
});

interface SupabaseCampaignRow {
  id: string;
  code: string;
  title: string;
  description: string | null;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  status: "DRAFT" | "PUBLISHED" | "CLOSED";
  version: number;
}

interface SupabaseActivityRow {
  id: string;
  campaign_id: string;
  name: string;
}

interface SupabaseShiftRow {
  id: string;
  campaign_id: string;
  activity_id: string | null;
  name: string;
  location: string;
  start_time: string;
  end_time: string;
  registration_open_at: string;
  registration_close_at: string;
  transfer_cancel_deadline: string;
  capacity: number;
  status: "SCHEDULED" | "CANCELLED" | "COMPLETED";
  cancellation_reason: string | null;
  version: number;
}

export function createSupabaseHm4Service(): Hm4Service {
  let cachedLatestCampaignId: string | null = null;
  const receipts = new Map<string, CommandOutcome<Hm4Result>>();

  // Fallback demo in case of network issues or demo IDs
  const fallbackDemo = createHm4Demo({
    clock: { now: () => new Date().toISOString() },
    getAccess: () => ({
      principalKey: "coordinator-real",
      state: "ready",
      campaignIds: ["can-gio", "tra-vinh"],
    }),
  });

  async function resolveCampaignId(requestedId: string): Promise<string> {
    if (isUuid(requestedId)) return requestedId;
    if (cachedLatestCampaignId) return cachedLatestCampaignId;

    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/campaigns?select=id&order=start_date.desc&limit=1`,
        { headers: getSupabaseHeaders() },
      );
      if (res.ok) {
        const list = (await res.json()) as { id: string }[];
        if (list.length > 0) {
          cachedLatestCampaignId = list[0].id;
          return list[0].id;
        }
      }
    } catch {
      // Fallback
    }
    return requestedId;
  }

  async function loadSnapshot(
    campaignId: string,
    signal?: AbortSignal,
  ): Promise<Hm4Snapshot> {
    const realId = await resolveCampaignId(campaignId);

    if (!isUuid(realId)) {
      return fallbackDemo.service.load(campaignId, signal ?? new AbortController().signal);
    }

    try {
      const [campRes, actRes, shiftRes] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/campaigns?id=eq.${encodeURIComponent(realId)}&select=*`, {
          headers: getSupabaseHeaders(),
          signal,
        }),
        fetch(`${SUPABASE_URL}/rest/v1/activities?campaign_id=eq.${encodeURIComponent(realId)}&select=id,name`, {
          headers: getSupabaseHeaders(),
          signal,
        }),
        fetch(`${SUPABASE_URL}/rest/v1/shifts?campaign_id=eq.${encodeURIComponent(realId)}&select=*&order=start_time.asc`, {
          headers: getSupabaseHeaders(),
          signal,
        }),
      ]);

      if (!campRes.ok) {
        throw new Hm4Error("NOT_FOUND", "Không tìm thấy chiến dịch trên CSDL.");
      }

      const campaigns = (await campRes.json()) as SupabaseCampaignRow[];
      if (campaigns.length === 0) {
        throw new Hm4Error("NOT_FOUND", "Chiến dịch không tồn tại.");
      }

      const campRow = campaigns[0];
      const activities = actRes.ok
        ? ((await actRes.json()) as SupabaseActivityRow[]).map((a) => ({
            id: a.id,
            name: a.name,
          }))
        : [];
      const shiftRows = shiftRes.ok
        ? ((await shiftRes.json()) as SupabaseShiftRow[])
        : [];

      const now = Date.now();
      const campaignStartInstant = campRow.start_date
        ? `${campRow.start_date}T07:00:00+07:00`
        : new Date(now + 7 * 24 * HOUR).toISOString();
      const editDeadline = new Date(
        Date.parse(campaignStartInstant) - 48 * HOUR,
      ).toISOString();

      const shifts: ManagedShift[] = shiftRows.map((row) => {
        const count = 0; // Confirmed count
        const status =
          row.status === "SCHEDULED" && Date.parse(row.end_time) <= now
            ? ("COMPLETED" as const)
            : row.status;
        // Issue #5: hủy được tới trước giờ bắt đầu ca.
        const deadlineAt = new Date(Date.parse(row.start_time)).toISOString();

        return {
          id: row.id,
          campaignId: row.campaign_id,
          activityId: row.activity_id,
          name: row.name,
          location: row.location,
          startsAt: row.start_time,
          endsAt: row.end_time,
          registrationOpensAt: row.registration_open_at,
          registrationClosesAt: row.registration_close_at,
          transferCancelDeadline: row.transfer_cancel_deadline,
          capacity: row.capacity,
          version: row.version ?? 1,
          registeredCount: count,
          status,
          cancellationReason: row.cancellation_reason,
          actions: {
            edit: allowed(
              status === "SCHEDULED",
              "Ca đã hủy hoặc kết thúc, không thể sửa.",
            ),
            cancel: allowed(
              status === "SCHEDULED" && now < Date.parse(deadlineAt),
              status !== "SCHEDULED"
                ? "Ca đã hủy hoặc kết thúc."
                : "Ca đã bắt đầu; không thể hủy, giữ nguyên ca và đăng ký.",
              deadlineAt,
            ),
          },
        };
      });

      const campaignContext: CampaignContext = {
        id: campRow.id,
        code: campRow.code || "CD2026",
        title: campRow.title,
        description: campRow.description,
        location: campRow.location,
        startDate: campRow.start_date,
        endDate: campRow.end_date,
        status: campRow.status,
        version: campRow.version ?? 1,
        activities,
        scheduleEdit: allowed(
          now <= Date.parse(editDeadline),
          "Ngày/giờ/địa điểm bị khóa vì còn dưới 48 giờ trước bắt đầu chiến dịch.",
          editDeadline,
        ),
        publicationChecks: [],
        actions: {
          createShift: allowed(
            campRow.status !== "CLOSED",
            "Chiến dịch đã đóng nhận đăng ký.",
          ),
          publish: allowed(
            campRow.status === "DRAFT",
            campRow.status !== "DRAFT"
              ? "Chỉ công bố chiến dịch đang ở trạng thái Nháp."
              : "Cần đủ thông tin và ít nhất 1 ca hợp lệ.",
          ),
          close: allowed(
            campRow.status === "PUBLISHED",
            "Chỉ đóng nhận đăng ký của chiến dịch đã công bố.",
          ),
        },
      };

      const checks = [
        {
          id: "identity",
          label: "Tên và mã chiến dịch đầy đủ",
          passed: !!campaignContext.title?.trim() && !!campaignContext.code?.trim(),
        },
        {
          id: "content",
          label: "Mô tả và địa điểm đầy đủ",
          passed:
            !!campaignContext.description?.trim() &&
            !!campaignContext.location?.trim(),
        },
        {
          id: "dates",
          label: "Khoảng ngày hợp lệ",
          passed:
            !!campaignContext.startDate &&
            !!campaignContext.endDate &&
            campaignContext.startDate <= campaignContext.endDate,
        },
        {
          id: "shifts",
          label: "Có ít nhất 1 ca hợp lệ",
          passed: shifts.some(
            (row) =>
              row.status === "SCHEDULED" &&
              Date.parse(row.startsAt) > now &&
              Object.keys(
                validateShift(row, campaignContext, row.registeredCount),
              ).length === 0,
          ),
        },
      ];

      campaignContext.publicationChecks = checks;
      campaignContext.actions.publish = allowed(
        campRow.status === "DRAFT" && checks.every((c) => c.passed),
        campRow.status !== "DRAFT"
          ? "Chỉ công bố chiến dịch đang ở trạng thái Nháp."
          : "Bổ sung các điều kiện còn thiếu trước khi công bố.",
      );

      return {
        campaign: campaignContext,
        shifts,
        serverTime: new Date().toISOString(),
        revision: Date.now(),
      };
    } catch (err: unknown) {
      if (err instanceof Hm4Error) throw err;
      return fallbackDemo.service.load(campaignId, signal ?? new AbortController().signal);
    }
  }

  return {
    async load(campaignId: string, signal: AbortSignal): Promise<Hm4Snapshot> {
      return loadSnapshot(campaignId, signal);
    },

    async execute(
      identity: CommandIdentity<Hm4Command>,
    ): Promise<CommandOutcome<Hm4Result>> {
      const { payload } = identity;
      const realCampaignId = await resolveCampaignId(payload.campaignId);

      if (!isUuid(realCampaignId)) {
        return fallbackDemo.service.execute(identity);
      }

      try {
        let notice = "";
        let savedShiftId: string | undefined;
        const affectedRegistrations = 0;

        if (payload.kind === "save-shift") {
          const actId =
            payload.activityId && payload.activityId !== "_"
              ? payload.activityId
              : null;

          const shiftBody = {
            campaign_id: realCampaignId,
            activity_id: actId,
            name: payload.input.name.trim(),
            location: payload.input.location.trim(),
            start_time: payload.input.startsAt,
            end_time: payload.input.endsAt,
            registration_open_at: payload.input.registrationOpensAt,
            registration_close_at: payload.input.registrationClosesAt,
            transfer_cancel_deadline: payload.input.transferCancelDeadline,
            capacity: Number(payload.input.capacity),
            status: "SCHEDULED",
          };

          if (payload.shiftId && isUuid(payload.shiftId)) {
            const res = await fetch(
              `${SUPABASE_URL}/rest/v1/shifts?id=eq.${encodeURIComponent(payload.shiftId)}`,
              {
                method: "PATCH",
                headers: getSupabaseHeaders({ Prefer: "return=representation" }),
                body: JSON.stringify({
                  ...shiftBody,
                  version: (payload.expectedVersion ?? 0) + 1,
                }),
              },
            );

            if (!res.ok) {
              const err = (await res.json().catch(() => ({}))) as { message?: string };
              return {
                status: "rejected",
                code: "SUPABASE_ERROR",
                message: err.message || "Không thể cập nhật ca trên CSDL.",
              };
            }
            savedShiftId = payload.shiftId;
            notice = "Đã cập nhật thông tin ca tình nguyện.";
          } else {
            const res = await fetch(`${SUPABASE_URL}/rest/v1/shifts`, {
              method: "POST",
              headers: getSupabaseHeaders({ Prefer: "return=representation" }),
              body: JSON.stringify(shiftBody),
            });

            if (!res.ok) {
              const err = (await res.json().catch(() => ({}))) as { message?: string };
              return {
                status: "rejected",
                code: "SUPABASE_ERROR",
                message: err.message || "Không thể tạo ca mới trên CSDL.",
              };
            }

            const created = (await res.json()) as SupabaseShiftRow[];
            savedShiftId = created[0]?.id;
            notice = "Đã tạo ca tình nguyện mới thành công trên CSDL.";
          }
        } else if (payload.kind === "publish") {
          const res = await fetch(
            `${SUPABASE_URL}/rest/v1/campaigns?id=eq.${encodeURIComponent(realCampaignId)}`,
            {
              method: "PATCH",
              headers: getSupabaseHeaders({ Prefer: "return=representation" }),
              body: JSON.stringify({ status: "PUBLISHED" }),
            },
          );

          if (!res.ok) {
            const err = (await res.json().catch(() => ({}))) as { message?: string };
            return {
              status: "rejected",
              code: "SUPABASE_ERROR",
              message: err.message || "Không thể công bố chiến dịch trên CSDL.",
            };
          }
          notice = "Đã công bố chiến dịch thành công.";
        } else if (payload.kind === "close") {
          const res = await fetch(
            `${SUPABASE_URL}/rest/v1/campaigns?id=eq.${encodeURIComponent(realCampaignId)}`,
            {
              method: "PATCH",
              headers: getSupabaseHeaders({ Prefer: "return=representation" }),
              body: JSON.stringify({ status: "CLOSED" }),
            },
          );

          if (!res.ok) {
            const err = (await res.json().catch(() => ({}))) as { message?: string };
            return {
              status: "rejected",
              code: "SUPABASE_ERROR",
              message: err.message || "Không thể đóng nhận đăng ký chiến dịch trên CSDL.",
            };
          }
          notice = "Đã đóng nhận đăng ký chiến dịch.";
        } else if (payload.kind === "cancel") {
          const res = await fetch(
            `${SUPABASE_URL}/rest/v1/shifts?id=eq.${encodeURIComponent(payload.shiftId)}`,
            {
              method: "PATCH",
              headers: getSupabaseHeaders({ Prefer: "return=representation" }),
              body: JSON.stringify({
                status: "CANCELLED",
                cancellation_reason: payload.reason,
              }),
            },
          );

          if (!res.ok) {
            const err = (await res.json().catch(() => ({}))) as { message?: string };
            return {
              status: "rejected",
              code: "SUPABASE_ERROR",
              message: err.message || "Không thể hủy ca trên CSDL.",
            };
          }
          notice = "Ca đã được hủy thành công.";
        }

        const freshSnapshot = await loadSnapshot(realCampaignId);
        const result: Hm4Result = {
          snapshot: freshSnapshot,
          notice,
          savedShiftId,
          affectedRegistrations,
        };

        const outcome: CommandOutcome<Hm4Result> = {
          status: "confirmed",
          snapshot: result,
        };
        receipts.set(identity.idempotencyKey, outcome);
        return outcome;
      } catch (err: unknown) {
        return {
          status: "rejected",
          code: "NETWORK_ERROR",
          message: err instanceof Error ? err.message : "Lỗi hệ thống.",
        };
      }
    },

    async check(idempotencyKey: string): Promise<CommandOutcome<Hm4Result>> {
      const existing = receipts.get(idempotencyKey);
      if (existing) return existing;
      return { status: "unknown" };
    },
  };
}

export function createSupabaseHm4Dependencies(): Hm4Dependencies {
  return {
    service: createSupabaseHm4Service(),
    access: {
      principalKey: "coordinator-real",
      state: "ready",
    },
    hm3Available: true,
  };
}
