import { useCallback, useId, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ResourceState } from "@/components/shared/ResourceState";
import { downloadWorkbook } from "@/lib/xlsx-export";
import { campaignReportPublicPath, shiftsPath } from "@/routes/paths";
import { useResource } from "../hm4/use-resource";
import { ApiLoadError } from "../CoordinatorArea";
import { useOperation } from "../use-operation";
import { vietnamTime } from "../hm7/export";
import {
  percentText,
  snapshotLabels,
  withdrawalReasonError,
  type Hm10Service,
  type ReportMetrics,
  type Snapshot,
} from "./contracts";
import { snapshotFilename, snapshotSheet } from "./export";

const tones = {
  DRAFT: "warning",
  PUBLISHED: "success",
  WITHDRAWN: "neutral",
} as const;

/** Năm chỉ số; tỷ lệ mẫu số 0 hiện "Chưa có dữ liệu" kèm tử/mẫu (AC02). */
export function MetricGrid({ metrics }: { metrics: ReportMetrics }) {
  const ratio = (r: ReportMetrics["participationRate"]) => (
    <>
      {percentText(r)}
      <span className="block text-sm font-normal text-muted-foreground">
        {r.numerator}/{r.denominator}
      </span>
    </>
  );
  const items = [
    ["TNV duy nhất", metrics.uniqueVolunteers],
    ["Đăng ký hợp lệ", metrics.validRegistrations],
    ["Lượt có mặt", metrics.presentCount],
    ["Tỷ lệ tham gia (ca đã chốt)", ratio(metrics.participationRate)],
    ["Mức hoàn tất điểm danh", ratio(metrics.attendanceCompletion)],
  ] as const;
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-xl border bg-background p-4">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="text-2xl font-bold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export const AsOf = ({ value }: { value: string }) => (
  <>
    {vietnamTime(value)} (GMT+7) ·{" "}
    <time dateTime={value} className="wrap-anywhere">
      {value}
    </time>
  </>
);

export default function ReportPage({ service }: { service: Hm10Service }) {
  const { campaignId = "" } = useParams();
  const resource = useResource(
    useCallback(
      async (signal: AbortSignal) => {
        const [current, snapshots] = await Promise.all([
          service.current(campaignId, signal),
          service.snapshots(campaignId, signal),
        ]);
        return { current, snapshots };
      },
      [service, campaignId],
    ),
  );
  const operation = useOperation(resource.retry);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<"publish" | "withdraw" | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const reasonId = useId();

  if (resource.status === "loading" && !resource.value)
    return <ResourceState status="loading" />;
  if (resource.status === "error" || !resource.value)
    return <ApiLoadError error={resource.error} onRetry={resource.retry} />;
  const { current, snapshots } = resource.value;
  const selected: Snapshot | undefined = snapshots.find(
    (row) => row.id === selectedId,
  );
  const busy = operation.state.pending || resource.status === "loading";

  const openDialog = (kind: "publish" | "withdraw") => {
    setReason("");
    setReasonError("");
    operation.clear();
    setDialog(kind);
  };
  const confirm = async () => {
    if (!selected || !dialog) return;
    if (dialog === "withdraw") {
      const error = withdrawalReasonError(reason);
      setReasonError(error);
      if (error) return;
    }
    // Gửi đúng version của bản đang xem; STALE_VERSION thì useOperation tải lại và báo, không tự gửi lại (AC04).
    const ok =
      dialog === "publish"
        ? await operation.execute(
            (key) => service.publish(selected.id, selected.version, key),
            "Đã công bố bản báo cáo. Bản công bố trước (nếu có) đã chuyển sang thu hồi.",
          )
        : await operation.execute(
            (key) =>
              service.withdraw(
                selected.id,
                reason.trim(),
                selected.version,
                key,
              ),
            "Đã thu hồi bản báo cáo; trang công khai không còn hiển thị bản này.",
          );
    if (ok) setDialog(null);
  };

  return (
    <section className="space-y-6">
      <p className="text-sm text-muted-foreground">
        <Link to={shiftsPath(campaignId)} className="underline">
          Ca tình nguyện
        </Link>{" "}
        / Báo cáo
      </p>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div className="min-w-0 space-y-2">
          <h1 className="text-2xl font-bold wrap-anywhere sm:text-3xl">
            Báo cáo · {current.scope.campaignTitle}
          </h1>
          <p className="wrap-anywhere text-muted-foreground">
            Phạm vi: toàn chiến dịch {current.scope.campaignCode} · Số liệu hiện
            hành tính đến <AsOf value={current.dataAsOf} />
          </p>
          <Link
            to={campaignReportPublicPath(campaignId)}
            className="text-sm text-brand-strong underline"
          >
            Xem trang báo cáo công khai
          </Link>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Button variant="outline" disabled={busy} onClick={resource.retry}>
            <RefreshCw aria-hidden="true" /> Làm mới
          </Button>
          <Button
            disabled={busy}
            onClick={() =>
              void operation.execute(
                (key) => service.createDraft(campaignId, key),
                "Đã tạo bản nháp từ số liệu máy chủ. Chọn “Xem trước” để kiểm rồi công bố.",
              )
            }
          >
            Tạo bản nháp
          </Button>
        </div>
      </div>

      <MetricGrid metrics={current.metrics} />
      <p className="text-sm text-muted-foreground">
        Số liệu do máy chủ tính. Tỷ lệ tham gia chỉ tính ca đã chốt; ca mở lại
        điểm danh bị loại cho tới khi chốt lại.
      </p>

      <div aria-live="polite">
        {operation.state.notice && (
          <p role="status" className="text-brand-strong">
            {operation.state.notice}
          </p>
        )}
        {operation.state.error && !dialog && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 text-destructive"
          >
            <span>{operation.state.error}</span>
            {operation.state.unknown && (
              <Button variant="outline" onClick={operation.retry}>
                Gửi lại
              </Button>
            )}
          </div>
        )}
      </div>

      <h2 className="text-xl font-bold">Các bản báo cáo</h2>
      {snapshots.length === 0 ? (
        <ResourceState
          status="empty"
          message="Chưa có bản báo cáo nào. Bấm “Tạo bản nháp” để chốt số liệu hiện hành."
        />
      ) : (
        <ul aria-label="Các bản báo cáo" className="grid gap-3">
          {snapshots.map((row) => (
            <li
              key={row.id}
              className="flex flex-col gap-3 rounded-xl border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <p className="flex flex-wrap items-center gap-2">
                  <Badge tone={tones[row.status]}>
                    {snapshotLabels[row.status]}
                  </Badge>
                  <span className="font-mono text-sm wrap-anywhere">
                    {row.id}
                  </span>
                </p>
                <p className="text-sm text-muted-foreground">
                  Dữ liệu đến {vietnamTime(row.dataAsOf)} · version{" "}
                  {row.version}
                </p>
              </div>
              <Button
                variant={row.id === selectedId ? "default" : "outline"}
                aria-pressed={row.id === selectedId}
                onClick={() => setSelectedId(row.id)}
              >
                Xem trước
              </Button>
            </li>
          ))}
        </ul>
      )}

      {selected && (
        <section
          aria-labelledby={`${reasonId}-preview`}
          className="space-y-4 rounded-xl border bg-background p-4 sm:p-6"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="min-w-0 space-y-1">
              <h2 id={`${reasonId}-preview`} className="text-xl font-bold">
                Xem trước bản{" "}
                <span className="font-mono wrap-anywhere">{selected.id}</span>
              </h2>
              <p className="text-sm text-muted-foreground">
                <Badge tone={tones[selected.status]}>
                  {snapshotLabels[selected.status]}
                </Badge>{" "}
                · schema v{selected.schemaVersion} · version {selected.version}{" "}
                · {selected.payload.scope.campaignCode}
              </p>
              <p className="text-sm text-muted-foreground">
                Dữ liệu tính đến <AsOf value={selected.dataAsOf} />
              </p>
              {selected.publishedAt && (
                <p className="text-sm text-muted-foreground">
                  Công bố lúc {vietnamTime(selected.publishedAt)} (GMT+7)
                </p>
              )}
              {selected.withdrawalReason && (
                <p className="text-sm wrap-anywhere">
                  Lý do thu hồi: {selected.withdrawalReason}
                </p>
              )}
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() =>
                  downloadWorkbook(snapshotFilename(selected), [
                    { name: "Bao cao", rows: snapshotSheet(selected) },
                  ])
                }
              >
                <Download aria-hidden="true" /> Xuất .xlsx
              </Button>
              {selected.status === "DRAFT" && (
                <Button disabled={busy} onClick={() => openDialog("publish")}>
                  Công bố
                </Button>
              )}
              {selected.status === "PUBLISHED" && (
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => openDialog("withdraw")}
                >
                  Thu hồi
                </Button>
              )}
            </div>
          </div>
          <MetricGrid metrics={selected.payload.metrics} />
        </section>
      )}

      <ConfirmDialog
        open={dialog !== null}
        onOpenChange={(open) => !open && setDialog(null)}
        pending={operation.state.pending}
        title={
          dialog === "publish"
            ? "Công bố bản báo cáo này?"
            : "Thu hồi bản báo cáo?"
        }
        description={
          dialog === "publish"
            ? `Công bố đúng bản ${selected?.id} (version ${selected?.version}) bạn đang xem. Nếu đã có bản công bố, bản đó sẽ tự chuyển sang thu hồi.`
            : "Trang công khai sẽ ngừng hiển thị bản này. Tệp người nhận đã tải về không thể bị thu hồi. Thao tác được ghi nhật ký."
        }
        confirmLabel={dialog === "publish" ? "Công bố" : "Thu hồi"}
        error={reasonError || (dialog ? operation.state.error : "")}
        onConfirm={() => void confirm()}
      >
        {dialog === "withdraw" && (
          <div className="mt-4 grid gap-2">
            <label htmlFor={reasonId} className="font-semibold">
              Lý do thu hồi (bắt buộc)
            </label>
            <textarea
              id={reasonId}
              rows={3}
              value={reason}
              aria-invalid={!!reasonError}
              onChange={(event) => setReason(event.target.value)}
              className="w-full min-w-0 rounded-lg border bg-background p-3"
            />
          </div>
        )}
      </ConfirmDialog>
    </section>
  );
}
