import type { CellValue } from "../../../lib/xlsx-export.ts";
import { exportFilename } from "../../../lib/xlsx-export.ts";
import { vietnamTime } from "../hm7/export.ts";
import {
  percentText,
  snapshotLabels,
  type Ratio,
  type Snapshot,
} from "./contracts.ts";

const ratioCells = (label: string, ratio: Ratio): CellValue[] => [
  label,
  percentText(ratio),
  ratio.numerator,
  ratio.denominator,
];

/** AC05: chỉ đọc từ snapshot đang xem (không gọi API), phần đầu có ID/schema/phạm vi/thời điểm để đối chiếu. */
export function snapshotSheet(snapshot: Snapshot): CellValue[][] {
  const { scope, metrics } = snapshot.payload;
  return [
    ["Báo cáo chiến dịch", `${scope.campaignCode} · ${scope.campaignTitle}`],
    ["ID snapshot", snapshot.id],
    ["Schema version", snapshot.schemaVersion],
    ["Trạng thái", snapshotLabels[snapshot.status]],
    ["Phạm vi", `${scope.type} · ${scope.campaignCode}`],
    ["Dữ liệu tính đến (GMT+7)", vietnamTime(snapshot.dataAsOf)],
    ["Dữ liệu tính đến (ISO)", snapshot.dataAsOf],
    [
      "Công bố lúc (GMT+7)",
      snapshot.publishedAt ? vietnamTime(snapshot.publishedAt) : "Chưa công bố",
    ],
    [],
    ["Chỉ số", "Giá trị", "Tử số", "Mẫu số"],
    ["TNV duy nhất", metrics.uniqueVolunteers],
    ["Đăng ký hợp lệ", metrics.validRegistrations],
    ["Lượt có mặt", metrics.presentCount],
    ratioCells("Tỷ lệ tham gia (ca đã chốt)", metrics.participationRate),
    ratioCells("Mức hoàn tất điểm danh", metrics.attendanceCompletion),
  ];
}

export const snapshotFilename = (snapshot: Snapshot) =>
  exportFilename(
    `bao-cao_${snapshot.payload.scope.campaignCode}_${snapshot.id.slice(0, 8)}`,
    snapshot.dataAsOf,
  );
