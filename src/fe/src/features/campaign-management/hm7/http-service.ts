import type { ApiClient } from "../../../services/http/client.ts";
import type {
  CampaignScope,
  Hm7Service,
  RegistrationList,
  RegistrationRow,
} from "./contracts.ts";

type Json = Record<string, unknown>;
const object = (value: unknown): Json => {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Phản hồi không phải object.");
  return value as Json;
};
const text = (row: Json, key: string): string => {
  const value = row[key];
  if (typeof value !== "string") throw new Error(`Thiếu trường ${key}.`);
  return value;
};
const count = (row: Json, key: string): number => {
  const value = row[key];
  if (!Number.isSafeInteger(value) || (value as number) < 0)
    throw new Error(`Trường ${key} không hợp lệ.`);
  return value as number;
};
const STATUSES = new Set(["CONFIRMED", "CANCELLED", "TRANSFERRED"]);

/** Chỉ giữ trường trong allowlist, kể cả khi BE lỡ trả thêm. */
export function decodeRegistrationList(value: unknown): RegistrationList {
  const body = object(value);
  if (!Array.isArray(body.items)) throw new Error("Thiếu items.");
  const items = body.items.map((raw): RegistrationRow => {
    const row = object(raw);
    const status = text(row, "status");
    if (!STATUSES.has(status)) throw new Error("Trạng thái không hợp lệ.");
    return {
      registrationId: text(row, "registrationId"),
      shiftId: text(row, "shiftId"),
      shiftName: text(row, "shiftName"),
      shiftStartTime: text(row, "shiftStartTime"),
      shiftEndTime: text(row, "shiftEndTime"),
      volunteerName: text(row, "volunteerName"),
      email: text(row, "email"),
      phone: typeof row.phone === "string" ? row.phone : null,
      status: status as RegistrationRow["status"],
      registeredAt: text(row, "registeredAt"),
    };
  });
  const list: RegistrationList = {
    campaignId: text(body, "campaignId"),
    shiftId: typeof body.shiftId === "string" ? body.shiftId : null,
    dataAsOf: text(body, "dataAsOf"),
    total: count(body, "total"),
    limit: count(body, "limit"),
    items,
  };
  // AC02/AC06: không chấp nhận danh sách bị cắt ngầm.
  if (list.items.length !== list.total)
    throw new Error("Số hàng nhận được không khớp tổng của máy chủ.");
  return list;
}

export function createHttpHm7Service(api: ApiClient): Hm7Service {
  return {
    async scope(campaignId, signal): Promise<CampaignScope> {
      const id = encodeURIComponent(campaignId);
      const [campaign, shifts] = await Promise.all([
        api.request(`coordinator/campaigns/${id}`, object, { signal }),
        api.request(
          `coordinator/campaigns/${id}/shifts`,
          (value) => {
            if (!Array.isArray(value)) throw new Error("Thiếu danh sách ca.");
            return value.map(object);
          },
          { signal },
        ),
      ]);
      return {
        id: text(campaign, "id"),
        code: text(campaign, "code"),
        title: text(campaign, "title"),
        shifts: shifts.map((row) => ({
          id: text(row, "id"),
          name: text(row, "name"),
          startTime: text(row, "startTime"),
        })),
      };
    },
    list(campaignId, shiftId, signal) {
      const query = shiftId ? `?shiftId=${encodeURIComponent(shiftId)}` : "";
      return api.request(
        `coordinator/campaigns/${encodeURIComponent(campaignId)}/registrations${query}`,
        decodeRegistrationList,
        { signal },
      );
    },
  };
}
