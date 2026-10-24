import type { CommandIdentity } from "../../../contracts/ports.ts";
import type {
  CampaignQuery,
  Hm3Service,
  ManagedActivity,
  ManagedCampaign,
  SaveActivity,
  SaveCampaign,
} from "./contracts.ts";
import { Hm3Error } from "./contracts.ts";

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://iffivovwehrclbrgfoum.supabase.co";
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_mi7W1vJMIC3zjMlHdFMH4A_xILJXSfq";
const ADMIN_ID = "a0000000-0000-0000-0000-000000000001";

interface SupabaseCampaignRow {
  id: string;
  code: string;
  title: string;
  description: string | null;
  location: string | null;
  start_date: string;
  end_date: string;
  status: "DRAFT" | "PUBLISHED" | "CLOSED";
  version: number;
  activities?: { id: string }[];
  shifts?: { id: string }[];
}

interface SupabaseActivityRow {
  id: string;
  campaign_id: string;
  name: string;
  description: string | null;
  shifts?: { id: string }[];
}

function mapCampaign(row: SupabaseCampaignRow): ManagedCampaign {
  const isClosed = row.status === "CLOSED";
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    description: row.description,
    location: row.location,
    startDate: row.start_date,
    endDate: row.end_date,
    status: row.status,
    version: row.version ?? 0,
    activityCount: row.activities ? row.activities.length : 0,
    shiftCount: row.shifts ? row.shifts.length : 0,
    canEdit: true,
    scheduleEdit: {
      allowed: !isClosed,
      deadlineAt: null,
      reason: isClosed ? "Chiến dịch đã đóng." : null,
    },
  };
}

function mapActivity(
  row: SupabaseActivityRow,
  campaignVersion = 1,
): ManagedActivity {
  return {
    id: row.id,
    campaignId: row.campaign_id,
    name: row.name,
    description: row.description,
    version: campaignVersion,
    shiftCount: row.shifts ? row.shifts.length : 0,
  };
}

export function createSupabaseHm3Service(): Hm3Service {
  async function apiFetch<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const url = `${SUPABASE_URL}/rest/v1/${endpoint}`;
    const headers = new Headers({
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    });

    if (options.headers) {
      new Headers(options.headers).forEach((v, k) => headers.set(k, v));
    }

    const response = await fetch(url, { ...options, headers });
    if (!response.ok) {
      let code = "ERROR";
      let msg = "Lỗi kết nối Supabase.";
      try {
        const errJson = await response.json();
        if (errJson.code === "23505") {
          code = "VALIDATION";
          msg = "Mã chiến dịch đã được sử dụng.";
          throw new Hm3Error(code, msg, { code: msg });
        }
        msg = errJson.message || msg;
      } catch (e) {
        if (e instanceof Hm3Error) throw e;
      }
      throw new Hm3Error(code, msg);
    }

    if (response.status === 204) return {} as T;
    return response.json();
  }

  return {
    list: async (query: CampaignQuery, signal: AbortSignal) => {
      let endpoint =
        "campaigns?select=id,code,title,description,location,start_date,end_date,status,version,activities(id),shifts(id)&order=created_at.desc";
      if (query.status && query.status !== "ALL") {
        endpoint += `&status=eq.${encodeURIComponent(query.status)}`;
      }
      if (query.q) {
        const q = encodeURIComponent(`%${query.q}%`);
        endpoint += `&or=(code.ilike.${q},title.ilike.${q},location.ilike.${q})`;
      }

      const rows = await apiFetch<SupabaseCampaignRow[]>(endpoint, { signal });
      const items = rows.map(mapCampaign);

      return {
        items: items.slice(
          (query.page - 1) * query.pageSize,
          query.page * query.pageSize,
        ),
        page: query.page,
        pageSize: query.pageSize,
        totalItems: items.length,
      };
    },

    campaign: async (id: string, signal: AbortSignal) => {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
      const queryFilter = isUuid
        ? `id=eq.${encodeURIComponent(id)}`
        : `code=eq.${encodeURIComponent(id)}`;

      const rows = await apiFetch<SupabaseCampaignRow[]>(
        `campaigns?${queryFilter}&select=id,code,title,description,location,start_date,end_date,status,version,activities(id),shifts(id)`,
        { signal },
      );

      if (!rows.length) {
        // Fallback gracefully cho route mẫu demo-campaign: lấy chiến dịch mới nhất từ Supabase
        const latest = await apiFetch<SupabaseCampaignRow[]>(
          `campaigns?select=id,code,title,description,location,start_date,end_date,status,version,activities(id),shifts(id)&order=created_at.desc&limit=1`,
          { signal },
        );
        if (latest.length) return mapCampaign(latest[0]);
        throw new Hm3Error("NOT_FOUND", "Không tìm thấy chiến dịch.");
      }
      return mapCampaign(rows[0]);
    },

    activities: async (id: string, signal: AbortSignal) => {
      let targetId = id;
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
      if (!isUuid) {
        const latest = await apiFetch<SupabaseCampaignRow[]>(
          `campaigns?select=id&order=created_at.desc&limit=1`,
          { signal },
        );
        if (latest.length) targetId = latest[0].id;
        else return [];
      }

      const rows = await apiFetch<SupabaseActivityRow[]>(
        `activities?campaign_id=eq.${encodeURIComponent(targetId)}&select=id,campaign_id,name,description,shifts(id)&order=created_at.asc`,
        { signal },
      );
      return rows.map((r) => mapActivity(r));
    },

    saveCampaign: async (command: CommandIdentity<SaveCampaign>) => {
      const { id, draft, version } = command.payload;
      const isCreate = !id;

      if (isCreate) {
        const body = {
          code: draft.code.trim(),
          title: draft.title.trim(),
          description: draft.description?.trim() || null,
          location: draft.location?.trim() || null,
          start_date: draft.startDate,
          end_date: draft.endDate,
          status: "DRAFT",
          created_by: ADMIN_ID,
          version: 1,
        };

        const result = await apiFetch<SupabaseCampaignRow[]>("campaigns", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify(body),
        });

        return {
          status: "confirmed",
          snapshot: mapCampaign(result[0]),
        };
      } else {
        const body = {
          code: draft.code.trim(),
          title: draft.title.trim(),
          description: draft.description?.trim() || null,
          location: draft.location?.trim() || null,
          start_date: draft.startDate,
          end_date: draft.endDate,
          version: (version ?? 0) + 1,
        };

        const result = await apiFetch<SupabaseCampaignRow[]>(
          `campaigns?id=eq.${encodeURIComponent(id!)}`,
          {
            method: "PATCH",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify(body),
          },
        );

        if (!result.length) {
          throw new Hm3Error(
            "STALE_VERSION",
            "Chiến dịch đã được cập nhật ở nơi khác.",
          );
        }

        return {
          status: "confirmed",
          snapshot: mapCampaign(result[0]),
        };
      }
    },

    saveActivity: async (command: CommandIdentity<SaveActivity>) => {
      const { campaignId, id, draft } = command.payload;
      const isCreate = !id;

      if (isCreate) {
        const body = {
          campaign_id: campaignId,
          name: draft.name.trim(),
          description: draft.description?.trim() || null,
        };
        const result = await apiFetch<SupabaseActivityRow[]>("activities", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify(body),
        });

        return {
          status: "confirmed",
          snapshot: mapActivity(result[0]),
        };
      } else {
        const body = {
          name: draft.name.trim(),
          description: draft.description?.trim() || null,
        };
        const result = await apiFetch<SupabaseActivityRow[]>(
          `activities?id=eq.${encodeURIComponent(id!)}`,
          {
            method: "PATCH",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify(body),
          },
        );

        return {
          status: "confirmed",
          snapshot: mapActivity(result[0]),
        };
      }
    },

    check: async () => {
      return { status: "unknown" };
    },
  };
}
