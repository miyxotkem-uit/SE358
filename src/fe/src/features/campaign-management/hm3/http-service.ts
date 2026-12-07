import type {
  CommandIdentity,
  CommandOutcome,
  PageResult,
} from "../../../contracts/ports.ts";
import type {
  CampaignQuery,
  Hm3Service,
  ManagedActivity,
  ManagedCampaign,
  SaveActivity,
  SaveCampaign,
  SavedRecord,
} from "./contracts.ts";
import { Hm3Error } from "./contracts.ts";
import {
  createApiClient,
  type ApiClient,
  ApiError,
} from "../../../services/http/client.ts";
import { createApiConfig } from "../../../services/config.ts";

export function createHttpHm3Service(
  baseUrl =
    (import.meta as unknown as { env?: Record<string, string | undefined> })
      .env?.VITE_API_URL || "http://localhost:8080/api/v1",
  getAccessToken?: () => Promise<string | null>,
): Hm3Service {
  const client: ApiClient = createApiClient(createApiConfig(baseUrl), {
    getAccessToken,
  });

  async function handleHttp<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        let code = "ERROR";
        let message = err.serverMessage ?? err.message;
        // Lỗi theo trường từ máy chủ (vd. trùng mã) gắn vào đúng ô; "date" là lỗi định dạng ngày.
        const fields: Record<string, string> = {};
        for (const [key, value] of Object.entries(err.details ?? {}))
          if (typeof value === "string")
            fields[key === "date" ? "startDate" : key] = value;

        // Chỉ STALE_VERSION mới là xung đột phiên bản; 409 khác (DATA_CONFLICT, khoá trùng) phải hiện đúng lỗi.
        if (err.status === 409 && err.code === "STALE_VERSION") {
          code = "STALE_VERSION";
          message =
            "Chiến dịch đã được cập nhật ở nơi khác. Dữ liệu bạn nhập vẫn được giữ lại.";
        } else if (err.status === 409) {
          code = err.code ?? "CONFLICT";
          // Giữ lời nhắn cụ thể của máy chủ (vd. khoá idempotency bị dùng lại); chỉ dùng câu chung khi thiếu.
          message =
            err.serverMessage ??
            "Dữ liệu bị trùng hoặc không thỏa ràng buộc. Vui lòng kiểm tra lại.";
        } else if (err.status === 403) {
          code = "FORBIDDEN";
          message = "Bạn không có quyền thực hiện thao tác này.";
        } else if (err.status === 404) {
          code = "NOT_FOUND";
          message = "Không tìm thấy dữ liệu yêu cầu.";
        } else if (err.status === 400) {
          code = "VALIDATION";
        }

        throw new Hm3Error(code, message, fields);
      }
      throw err;
    }
  }

  return {
    list: (query: CampaignQuery, signal: AbortSignal) => {
      const params = new URLSearchParams();
      if (query.q) params.set("q", query.q);
      if (query.status && query.status !== "ALL")
        params.set("status", query.status);
      params.set("page", String(query.page));
      params.set("pageSize", String(query.pageSize));

      return handleHttp(() =>
        client.request<PageResult<ManagedCampaign>>(
          `coordinator/campaigns?${params.toString()}`,
          (data) => data as PageResult<ManagedCampaign>,
          { method: "GET", signal },
        ),
      );
    },

    campaign: (id: string, signal: AbortSignal) => {
      return handleHttp(() =>
        client.request<ManagedCampaign>(
          `coordinator/campaigns/${encodeURIComponent(id)}`,
          (data) => data as ManagedCampaign,
          { method: "GET", signal },
        ),
      );
    },

    activities: (id: string, signal: AbortSignal) => {
      return handleHttp(() =>
        client.request<readonly ManagedActivity[]>(
          `coordinator/campaigns/${encodeURIComponent(id)}/activities`,
          (data) => data as readonly ManagedActivity[],
          { method: "GET", signal },
        ),
      );
    },

    saveCampaign: (command: CommandIdentity<SaveCampaign>) => {
      const isCreate = !command.payload.id;
      const path = isCreate
        ? "coordinator/campaigns"
        : `coordinator/campaigns/${encodeURIComponent(command.payload.id!)}`;
      const method = isCreate ? "POST" : "PUT";

      return handleHttp(() =>
        client.request<CommandOutcome<SavedRecord>>(
          path,
          (data) => data as CommandOutcome<SavedRecord>,
          {
            method,
            body: command.payload,
            idempotencyKey: command.idempotencyKey,
          },
        ),
      );
    },

    saveActivity: (command: CommandIdentity<SaveActivity>) => {
      const { campaignId, id } = command.payload;
      const isCreate = !id;
      const path = isCreate
        ? `coordinator/campaigns/${encodeURIComponent(campaignId)}/activities`
        : `coordinator/campaigns/${encodeURIComponent(campaignId)}/activities/${encodeURIComponent(id!)}`;
      const method = isCreate ? "POST" : "PUT";

      return handleHttp(() =>
        client.request<CommandOutcome<SavedRecord>>(
          path,
          (data) => data as CommandOutcome<SavedRecord>,
          {
            method,
            body: command.payload,
            idempotencyKey: command.idempotencyKey,
          },
        ),
      );
    },

    campaignImage: async (id: string, signal: AbortSignal) => {
      try {
        const image = await handleHttp(() =>
          client.request<{ dataUrl: string }>(
            `coordinator/campaigns/${encodeURIComponent(id)}/image`,
            (data) => data as { dataUrl: string },
            { method: "GET", signal },
          ),
        );
        return image.dataUrl;
      } catch (err) {
        if (err instanceof Hm3Error && err.code === "NOT_FOUND") return null;
        throw err;
      }
    },

    saveCampaignImage: (id: string, dataUrl: string) =>
      handleHttp(async () => {
        await client.request(
          `coordinator/campaigns/${encodeURIComponent(id)}/image`,
          () => undefined,
          { method: "PUT", body: { dataUrl } },
        );
      }),

    removeCampaignImage: (id: string) =>
      handleHttp(async () => {
        await client.request(
          `coordinator/campaigns/${encodeURIComponent(id)}/image`,
          () => undefined,
          { method: "DELETE" },
        );
      }),

    check: (key: string) => {
      return handleHttp(() =>
        client.request<CommandOutcome<SavedRecord>>(
          `coordinator/requests/${encodeURIComponent(key)}`,
          (data) => data as CommandOutcome<SavedRecord>,
          { method: "GET" },
        ),
      );
    },
  };
}
