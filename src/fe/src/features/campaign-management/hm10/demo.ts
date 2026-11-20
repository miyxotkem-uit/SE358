import { ApiError } from "../../../services/http/client.ts";
import type {
  Hm10Service,
  PublicReportService,
  ReportPayload,
  Snapshot,
} from "./contracts.ts";

const reject = (status: number, code: string, message: string) =>
  new ApiError("http", message, status, code, { serverMessage: message });

/**
 * Bản demo trong bộ nhớ (chỉ dev): mô phỏng quy tắc BE-HM10 để thử giao diện, không thay kiểm tra ở Java.
 * "can-gio" công bố được; "tra-vinh" chưa có ca chốt nên mẫu số 0 và công bố bị chặn.
 */
export function createHm10Demo(
  now: () => number = Date.now,
): Hm10Service & PublicReportService {
  const campaigns = new Map<
    string,
    { publishable: boolean; payload: ReportPayload }
  >([
    [
      "can-gio",
      {
        publishable: true,
        payload: {
          scope: {
            type: "CAMPAIGN",
            campaignId: "can-gio",
            campaignCode: "CG-2027",
            campaignTitle: "Phủ xanh rừng ngập mặn Cần Giờ",
          },
          metrics: {
            uniqueVolunteers: 7,
            validRegistrations: 9,
            presentCount: 6,
            participationRate: { numerator: 5, denominator: 6, percent: 83.3 },
            attendanceCompletion: {
              numerator: 1,
              denominator: 2,
              percent: 50,
            },
          },
        },
      },
    ],
    [
      "tra-vinh",
      {
        publishable: false,
        payload: {
          scope: {
            type: "CAMPAIGN",
            campaignId: "tra-vinh",
            campaignCode: "TV-2027",
            campaignTitle: "Lớp học hè Trà Vinh",
          },
          metrics: {
            uniqueVolunteers: 2,
            validRegistrations: 2,
            presentCount: 0,
            participationRate: { numerator: 0, denominator: 0, percent: null },
            attendanceCompletion: {
              numerator: 0,
              denominator: 0,
              percent: null,
            },
          },
        },
      },
    ],
  ]);
  const snapshots: Snapshot[] = [];
  const done = new Set<string>();
  let sequence = 0;
  const stamp = () => new Date(now()).toISOString();
  const campaign = (id: string) => {
    const found = campaigns.get(id);
    if (!found) throw reject(404, "NOT_FOUND", "Không tìm thấy chiến dịch.");
    return found;
  };
  const snapshot = (id: string) => {
    const found = snapshots.find((row) => row.id === id);
    if (!found) throw reject(404, "NOT_FOUND", "Không tìm thấy bản báo cáo.");
    return found;
  };
  /** Mỗi lần cập nhật tăng version như trigger touch_versioned_row. */
  const update = (row: Snapshot, patch: Partial<Snapshot>) =>
    Object.assign(row, patch, { version: row.version + 1 });
  /** Cùng key ⇒ phát lại, không ghi lần hai. */
  const once = (key: string, run: () => void) => {
    if (done.has(key)) return;
    run();
    done.add(key);
  };
  const copy = (row: Snapshot): Snapshot => structuredClone(row);
  return {
    async current(campaignId) {
      return {
        campaignId,
        dataAsOf: stamp(),
        ...structuredClone(campaign(campaignId).payload),
      };
    },
    async snapshots(campaignId) {
      campaign(campaignId);
      return snapshots
        .filter((row) => row.campaignId === campaignId)
        .map(copy)
        .reverse();
    },
    async createDraft(campaignId, key) {
      once(key, () => {
        const payload = structuredClone(campaign(campaignId).payload);
        sequence += 1;
        snapshots.push({
          id: `demo-snapshot-${String(sequence).padStart(4, "0")}`,
          campaignId,
          schemaVersion: 1,
          status: "DRAFT",
          dataAsOf: stamp(),
          publishedAt: null,
          withdrawalReason: null,
          version: 0,
          createdAt: stamp(),
          payload,
        });
      });
    },
    async publish(snapshotId, expectedVersion, key) {
      once(key, () => {
        const row = snapshot(snapshotId);
        if (row.status !== "DRAFT")
          throw reject(
            409,
            "INVALID_REPORT_STATE",
            "Chỉ công bố được bản nháp (DRAFT).",
          );
        if (row.version !== expectedVersion)
          throw reject(
            409,
            "STALE_VERSION",
            "Bản nháp đã thay đổi so với bản bạn xem; tải lại rồi thử lại.",
          );
        if (!campaign(row.campaignId).publishable)
          throw reject(
            409,
            "INVALID_REPORT_STATE",
            "Chỉ công bố báo cáo của chiến dịch đã công bố và có ít nhất một ca đã chốt điểm danh.",
          );
        for (const old of snapshots)
          if (old.campaignId === row.campaignId && old.status === "PUBLISHED")
            update(old, {
              status: "WITHDRAWN",
              withdrawalReason: `Được thay bằng bản công bố ${row.id}`,
            });
        update(row, { status: "PUBLISHED", publishedAt: stamp() });
      });
    },
    async withdraw(snapshotId, reason, expectedVersion, key) {
      once(key, () => {
        if (!reason.trim())
          throw reject(400, "VALIDATION_ERROR", "Thu hồi cần nêu lý do.");
        const row = snapshot(snapshotId);
        if (row.status !== "PUBLISHED")
          throw reject(
            409,
            "INVALID_REPORT_STATE",
            "Chỉ thu hồi được bản đang công bố.",
          );
        if (row.version !== expectedVersion)
          throw reject(
            409,
            "STALE_VERSION",
            "Bản công bố đã thay đổi; tải lại rồi thử lại.",
          );
        update(row, { status: "WITHDRAWN", withdrawalReason: reason.trim() });
      });
    },
    async published(campaignId) {
      const row = snapshots.find(
        (s) => s.campaignId === campaignId && s.status === "PUBLISHED",
      );
      if (!row)
        throw reject(
          404,
          "NOT_FOUND",
          "Chiến dịch chưa có báo cáo được công bố.",
        );
      return {
        id: row.id,
        campaignId: row.campaignId,
        schemaVersion: row.schemaVersion,
        dataAsOf: row.dataAsOf,
        publishedAt: row.publishedAt!,
        payload: structuredClone(row.payload),
      };
    },
  };
}
