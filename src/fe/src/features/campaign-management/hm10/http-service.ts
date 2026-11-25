import type { ApiClient } from "../../../services/http/client.ts";
import type {
  CurrentReport,
  Hm10Service,
  PublicReport,
  PublicReportService,
  Ratio,
  ReportPayload,
  Snapshot,
} from "./contracts.ts";

type Json = Record<string, unknown>;
const object = (value: unknown): Json => {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Phản hồi không phải object.");
  return value as Json;
};
const text = (row: Json, key: string): string => {
  if (typeof row[key] !== "string") throw new Error(`Thiếu trường ${key}.`);
  return row[key] as string;
};
const optional = (row: Json, key: string) =>
  typeof row[key] === "string" ? (row[key] as string) : null;
const count = (row: Json, key: string): number => {
  const value = row[key];
  if (!Number.isSafeInteger(value) || (value as number) < 0)
    throw new Error(`Trường ${key} không phải số đếm.`);
  return value as number;
};
const ratio = (value: unknown): Ratio => {
  const row = object(value);
  const percent = row.percent;
  if (percent !== null && (typeof percent !== "number" || !isFinite(percent)))
    throw new Error("percent không hợp lệ.");
  return {
    numerator: count(row, "numerator"),
    denominator: count(row, "denominator"),
    // Mẫu số 0 luôn là "chưa có dữ liệu", kể cả khi máy chủ lỡ gửi số.
    percent:
      count(row, "denominator") === 0 ? null : (percent as number | null),
  };
};

/** Allowlist: chỉ giữ trường tổng hợp đã biết, bỏ mọi trường thừa (không lộ dữ liệu cá nhân nếu BE lỡ gửi). */
export function decodePayload(value: unknown): ReportPayload {
  const body = object(value);
  const scope = object(body.scope);
  const metrics = object(body.metrics);
  return {
    scope: {
      type: text(scope, "type"),
      campaignId: text(scope, "campaignId"),
      campaignCode: text(scope, "campaignCode"),
      campaignTitle: text(scope, "campaignTitle"),
    },
    metrics: {
      uniqueVolunteers: count(metrics, "uniqueVolunteers"),
      validRegistrations: count(metrics, "validRegistrations"),
      presentCount: count(metrics, "presentCount"),
      participationRate: ratio(metrics.participationRate),
      attendanceCompletion: ratio(metrics.attendanceCompletion),
    },
  };
}

export function decodeCurrent(value: unknown): CurrentReport {
  const body = object(value);
  return {
    campaignId: text(body, "campaignId"),
    dataAsOf: text(body, "dataAsOf"),
    ...decodePayload({ scope: body.scope, metrics: body.metrics }),
  };
}

export function decodeSnapshot(value: unknown): Snapshot {
  const row = object(value);
  const status = text(row, "status");
  if (status !== "DRAFT" && status !== "PUBLISHED" && status !== "WITHDRAWN")
    throw new Error(`Trạng thái ${status} lạ.`);
  return {
    id: text(row, "id"),
    campaignId: text(row, "campaignId"),
    schemaVersion: count(row, "schemaVersion"),
    status,
    dataAsOf: text(row, "dataAsOf"),
    publishedAt: optional(row, "publishedAt"),
    withdrawalReason: optional(row, "withdrawalReason"),
    version: count(row, "version"),
    createdAt: text(row, "createdAt"),
    payload: decodePayload(row.payload),
  };
}

export const decodeSnapshots = (value: unknown): Snapshot[] => {
  if (!Array.isArray(value))
    throw new Error("Danh sách snapshot không hợp lệ.");
  return value.map(decodeSnapshot);
};

/** Công khai: bỏ hẳn version, status, lý do thu hồi dù máy chủ có gửi (AC06). */
export function decodePublicReport(value: unknown): PublicReport {
  const row = object(value);
  return {
    id: text(row, "id"),
    campaignId: text(row, "campaignId"),
    schemaVersion: count(row, "schemaVersion"),
    dataAsOf: text(row, "dataAsOf"),
    publishedAt: text(row, "publishedAt"),
    payload: decodePayload(row.payload),
  };
}

const ignore = () => undefined;

export function createHttpHm10Service(api: ApiClient): Hm10Service {
  const campaign = (id: string) => `campaigns/${encodeURIComponent(id)}`;
  const snapshot = (id: string) => `report-snapshots/${encodeURIComponent(id)}`;
  return {
    current: (campaignId, signal) =>
      api.request(`${campaign(campaignId)}/report`, decodeCurrent, { signal }),
    snapshots: (campaignId, signal) =>
      api.request(`${campaign(campaignId)}/report-snapshots`, decodeSnapshots, {
        signal,
      }),
    // AC01/AC03: không gửi body; số liệu do máy chủ tổng hợp.
    createDraft: (campaignId, idempotencyKey) =>
      api.request(`${campaign(campaignId)}/report-snapshots`, ignore, {
        method: "POST",
        idempotencyKey,
      }),
    publish: (snapshotId, expectedVersion, idempotencyKey) =>
      api.request(`${snapshot(snapshotId)}/publish`, ignore, {
        method: "POST",
        idempotencyKey,
        body: { expectedVersion },
      }),
    withdraw: (snapshotId, reason, expectedVersion, idempotencyKey) =>
      api.request(`${snapshot(snapshotId)}/withdraw`, ignore, {
        method: "POST",
        idempotencyKey,
        body: { reason, expectedVersion },
      }),
  };
}

/** Truyền ApiClient không gắn token: trang công khai không cần đăng nhập. */
export function createHttpPublicReportService(
  api: ApiClient,
): PublicReportService {
  return {
    published: (campaignId, signal) =>
      api.request(
        `public/campaigns/${encodeURIComponent(campaignId)}/reports`,
        decodePublicReport,
        { signal },
      ),
  };
}
