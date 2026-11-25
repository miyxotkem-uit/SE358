/**
 * HM10 (#11) · Hợp đồng theo BE-HM10 (PR #50):
 * - GET  /campaigns/{id}/report → CurrentReport (năm chỉ số do server tính)
 * - GET  /campaigns/{id}/report-snapshots → Snapshot[]
 * - POST /campaigns/{id}/report-snapshots (body rỗng) + Idempotency-Key
 * - POST /report-snapshots/{id}/publish {expectedVersion} + Idempotency-Key
 * - POST /report-snapshots/{id}/withdraw {reason, expectedVersion} + Idempotency-Key
 * - GET  /public/campaigns/{id}/reports (không token) → PublicReport, 404 khi chưa công bố
 * Lỗi 409: STALE_VERSION, INVALID_REPORT_STATE, KEY_REUSED.
 */
export type SnapshotStatus = "DRAFT" | "PUBLISHED" | "WITHDRAWN";

export interface Ratio {
  numerator: number;
  denominator: number;
  /** null khi mẫu số 0: "Chưa có dữ liệu", không phải 0%. */
  percent: number | null;
}

export interface ReportScope {
  type: string;
  campaignId: string;
  campaignCode: string;
  campaignTitle: string;
}

export interface ReportMetrics {
  uniqueVolunteers: number;
  validRegistrations: number;
  presentCount: number;
  participationRate: Ratio;
  attendanceCompletion: Ratio;
}

export interface ReportPayload {
  scope: ReportScope;
  metrics: ReportMetrics;
}

export interface CurrentReport extends ReportPayload {
  campaignId: string;
  dataAsOf: string;
}

export interface Snapshot {
  id: string;
  campaignId: string;
  schemaVersion: number;
  status: SnapshotStatus;
  dataAsOf: string;
  publishedAt: string | null;
  withdrawalReason: string | null;
  version: number;
  createdAt: string;
  payload: ReportPayload;
}

/** Bản công khai: không có version hay lý do thu hồi (AC06). */
export interface PublicReport {
  id: string;
  campaignId: string;
  schemaVersion: number;
  dataAsOf: string;
  publishedAt: string;
  payload: ReportPayload;
}

export interface Hm10Service {
  current: (campaignId: string, signal: AbortSignal) => Promise<CurrentReport>;
  snapshots: (campaignId: string, signal: AbortSignal) => Promise<Snapshot[]>;
  createDraft: (campaignId: string, idempotencyKey: string) => Promise<void>;
  publish: (
    snapshotId: string,
    expectedVersion: number,
    idempotencyKey: string,
  ) => Promise<void>;
  withdraw: (
    snapshotId: string,
    reason: string,
    expectedVersion: number,
    idempotencyKey: string,
  ) => Promise<void>;
}

export interface PublicReportService {
  published: (campaignId: string, signal: AbortSignal) => Promise<PublicReport>;
}

export const snapshotLabels: Record<SnapshotStatus, string> = {
  DRAFT: "Bản nháp",
  PUBLISHED: "Đã công bố",
  WITHDRAWN: "Đã thu hồi",
};

export const NO_DATA = "Chưa có dữ liệu";

/** AC07: chặn ngay ở FE khi thiếu lý do; BE vẫn kiểm lại. */
export const withdrawalReasonError = (reason: string) =>
  reason.trim() ? "" : "Vui lòng nhập lý do thu hồi.";

/** AC02: mẫu số 0 ⇒ "Chưa có dữ liệu", không bao giờ tự gán 0%. */
export const percentText = (ratio: Ratio) =>
  ratio.percent === null || ratio.denominator === 0
    ? NO_DATA
    : `${ratio.percent.toLocaleString("vi-VN")}%`;
