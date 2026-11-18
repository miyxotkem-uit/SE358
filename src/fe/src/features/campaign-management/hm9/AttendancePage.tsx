import { useCallback, useEffect, useId, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ResourceState } from "@/components/shared/ResourceState";
import { listReturn } from "../hm4/presentation";
import { useResource } from "../hm4/use-resource";
import { ApiLoadError } from "../CoordinatorArea";
import { useOperation } from "../use-operation";
import { vietnamTime } from "../hm7/export";
import {
  attendanceLabels,
  summarize,
  type AttendanceRow,
  type Hm9Service,
} from "./contracts";

type Dialog =
  /** Chỉ giữ registrationId: hàng (status, version) luôn lấy từ lần tải mới nhất, kể cả sau STALE_VERSION. */
  | { kind: "edit"; registrationId: string; status: "PRESENT" | "ABSENT" }
  | { kind: "close" }
  | { kind: "reopen" }
  | null;

/** Lệch thêm 1 giây để chắc máy chủ đã qua mốc khi tải lại. */
const BOUNDARY_SLACK_MS = 1_000;

export default function AttendancePage({ service }: { service: Hm9Service }) {
  const { campaignId = "", shiftId = "" } = useParams();
  const location = useLocation();
  const resource = useResource(
    useCallback(
      (signal: AbortSignal) => service.load(shiftId, signal),
      [service, shiftId],
    ),
  );
  const operation = useOperation(resource.retry);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const reasonId = useId();

  // Quyền chấm/chốt tính theo serverTime lúc tải; tự tải lại khi tới giờ bắt đầu hoặc kết thúc ca.
  const loadedSheet = resource.value;
  const { retry } = resource;
  useEffect(() => {
    if (!loadedSheet || loadedSheet.shift.attendanceClosedAt) return;
    const now = Date.parse(loadedSheet.serverTime);
    const next = [loadedSheet.shift.startTime, loadedSheet.shift.endTime]
      .map(Date.parse)
      .find((time) => time > now);
    if (next === undefined) return;
    const timer = setTimeout(retry, next - now + BOUNDARY_SLACK_MS);
    return () => clearTimeout(timer);
    // retry đổi mỗi lần render; chỉ hẹn lại khi có bản tải mới.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedSheet]);

  if (resource.status === "loading" && !resource.value)
    return <ResourceState status="loading" />;
  if (resource.status === "error" || !resource.value)
    return <ApiLoadError error={resource.error} onRetry={resource.retry} />;
  const sheet = resource.value;
  if (sheet.shift.campaignId !== campaignId)
    return (
      <ResourceState
        status="error"
        message="Ca này không thuộc chiến dịch đang xem."
      />
    );
  const summary = summarize(sheet);
  const busy = operation.state.pending || resource.status === "loading";
  const backTo = listReturn(location.state?.from, campaignId);
  const editRow =
    dialog?.kind === "edit"
      ? sheet.items.find((row) => row.registrationId === dialog.registrationId)
      : undefined;

  const openDialog = (next: Dialog) => {
    setReason("");
    setReasonError("");
    operation.clear();
    setDialog(next);
  };
  const mark = (row: AttendanceRow, status: "PRESENT" | "ABSENT") => {
    if (row.status === status) return;
    if (row.status !== "UNMARKED")
      return openDialog({
        kind: "edit",
        registrationId: row.registrationId,
        status,
      });
    void operation.execute(
      (key) =>
        service.mark(
          {
            registrationId: row.registrationId,
            status,
            expectedVersion: row.version,
          },
          key,
        ),
      `Đã ghi ${row.volunteerName}: ${attendanceLabels[status]}.`,
    );
  };
  const confirm = async () => {
    if (!dialog) return;
    setReasonError("");
    // Mất phản hồi: gửi lại đúng lệnh cũ với cùng Idempotency-Key, không tạo lệnh mới (AC07).
    if (operation.state.unknown) {
      if (await operation.retry()) setDialog(null);
      return;
    }
    if (
      dialog.kind === "edit" &&
      (!editRow || editRow.status === dialog.status)
    ) {
      // Sau khi tải lại, hàng đã có đúng kết quả cần đổi hoặc không còn: không cần ghi.
      setDialog(null);
      return;
    }
    if (dialog.kind !== "close" && !reason.trim()) {
      setReasonError("Vui lòng nhập lý do.");
      return;
    }
    const ok =
      dialog.kind === "edit" && editRow
        ? await operation.execute(
            (key) =>
              service.mark(
                {
                  registrationId: editRow.registrationId,
                  status: dialog.status,
                  expectedVersion: editRow.version,
                  reason: reason.trim(),
                },
                key,
              ),
            `Đã sửa kết quả của ${editRow.volunteerName}.`,
          )
        : dialog.kind === "close"
          ? await operation.execute(
              (key) => service.close(sheet.shift.id, key),
              "Đã chốt điểm danh ca.",
            )
          : await operation.execute(
              (key) => service.reopen(sheet.shift.id, reason.trim(), key),
              "Đã mở lại điểm danh. Ca không được tính vào tỷ lệ cho tới khi chốt lại.",
            );
    if (ok) setDialog(null);
  };

  return (
    <section className="space-y-6">
      <p className="text-sm text-muted-foreground">
        <Link to={backTo} className="underline">
          Ca tình nguyện
        </Link>{" "}
        / Điểm danh
      </p>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div className="min-w-0 space-y-2">
          <h1 className="text-2xl font-bold wrap-anywhere sm:text-3xl">
            Điểm danh · {sheet.shift.name}
          </h1>
          <p className="text-muted-foreground">
            {vietnamTime(sheet.shift.startTime)} –{" "}
            {vietnamTime(sheet.shift.endTime)} (GMT+7)
          </p>
          <p>
            {summary.closed ? (
              <Badge tone="neutral">
                Đã chốt lúc {vietnamTime(sheet.shift.attendanceClosedAt!)}
              </Badge>
            ) : (
              <Badge tone="success">Đang mở điểm danh</Badge>
            )}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Button variant="outline" disabled={busy} onClick={resource.retry}>
            <RefreshCw aria-hidden="true" /> Làm mới
          </Button>
          {summary.closed ? (
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => openDialog({ kind: "reopen" })}
            >
              Mở lại điểm danh
            </Button>
          ) : (
            <Button
              disabled={busy || !summary.canClose}
              aria-describedby={
                summary.closeBlocker ? `${reasonId}-close` : undefined
              }
              onClick={() => openDialog({ kind: "close" })}
            >
              Chốt điểm danh
            </Button>
          )}
        </div>
      </div>
      {summary.closeBlocker && !summary.closed && (
        <p id={`${reasonId}-close`} className="text-sm text-muted-foreground">
          Chưa chốt được: {summary.closeBlocker}
        </p>
      )}

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Phải điểm danh", summary.total],
          ["Có mặt", summary.present],
          ["Vắng", summary.absent],
          ["Chưa điểm danh", summary.unmarked],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-background p-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      {(summary.unmarked > 0 || summary.missing > 0) && (
        <div
          role="alert"
          className="flex gap-3 rounded-xl border border-warning/40 bg-background p-4"
        >
          <AlertTriangle
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-warning"
          />
          <p>
            Điểm danh chưa hoàn tất: còn {summary.unmarked} người chưa có kết
            quả
            {summary.missing > 0 &&
              `, trong đó ${summary.missing} đăng ký thiếu hàng điểm danh (cần xử lý, vẫn được tính vào tổng)`}
            .
          </p>
        </div>
      )}
      {summary.markBlocker && (
        <p className="text-muted-foreground">{summary.markBlocker}</p>
      )}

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

      {sheet.items.length === 0 ? (
        <ResourceState
          status="empty"
          message="Ca chưa có đăng ký hiệu lực nào."
        />
      ) : (
        <ul aria-label="Danh sách điểm danh" className="grid gap-3">
          {sheet.items.map((row) => (
            <li
              key={row.registrationId}
              className="flex flex-col gap-3 rounded-xl border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-semibold wrap-anywhere">
                  {row.volunteerName}
                </p>
                <p className="text-sm wrap-anywhere text-muted-foreground">
                  {row.email}
                </p>
                <p className="flex flex-wrap gap-2">
                  <Badge
                    tone={
                      row.status === "PRESENT"
                        ? "success"
                        : row.status === "ABSENT"
                          ? "danger"
                          : "neutral"
                    }
                  >
                    {attendanceLabels[row.status]}
                  </Badge>
                  {row.missing && (
                    <Badge tone="warning">Thiếu hàng điểm danh</Badge>
                  )}
                </p>
                {row.reason && (
                  <p className="text-sm text-muted-foreground">
                    Lý do sửa: {row.reason}
                  </p>
                )}
              </div>
              <div
                role="group"
                aria-label={`Kết quả của ${row.volunteerName}`}
                className="flex gap-2"
              >
                {(["PRESENT", "ABSENT"] as const).map((status) => (
                  <Button
                    key={status}
                    variant={row.status === status ? "default" : "outline"}
                    aria-pressed={row.status === status}
                    disabled={busy || !summary.canMark}
                    onClick={() => mark(row, status)}
                  >
                    {attendanceLabels[status]}
                  </Button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={dialog !== null}
        onOpenChange={(open) => !open && setDialog(null)}
        pending={operation.state.pending}
        title={
          dialog?.kind === "edit"
            ? `Sửa kết quả của ${editRow?.volunteerName ?? ""}`
            : dialog?.kind === "close"
              ? "Chốt điểm danh ca?"
              : "Mở lại điểm danh?"
        }
        description={
          dialog?.kind === "edit"
            ? `Đổi từ “${editRow ? attendanceLabels[editRow.status] : ""}” sang “${attendanceLabels[dialog.status]}”. Thay đổi được ghi nhật ký.`
            : dialog?.kind === "close"
              ? `Chốt kết quả ${summary.present} có mặt, ${summary.absent} vắng. Sau khi chốt, muốn sửa phải mở lại có lý do.`
              : "Ca sẽ không được tính vào tỷ lệ tham gia cho tới khi chốt lại. Thao tác được ghi nhật ký."
        }
        confirmLabel={
          operation.state.unknown
            ? "Gửi lại"
            : dialog?.kind === "close"
              ? "Chốt điểm danh"
              : dialog?.kind === "reopen"
                ? "Mở lại"
                : "Lưu thay đổi"
        }
        error={reasonError || (dialog ? operation.state.error : "")}
        onConfirm={() => void confirm()}
      >
        {dialog && dialog.kind !== "close" && (
          <div className="mt-4 grid gap-2">
            <label htmlFor={reasonId} className="font-semibold">
              Lý do (bắt buộc)
            </label>
            <textarea
              id={reasonId}
              rows={3}
              value={reason}
              aria-invalid={!!reasonError}
              // Đang chờ gửi lại cùng key thì phải giữ nguyên nội dung lệnh cũ.
              readOnly={operation.state.unknown}
              onChange={(event) => {
                setReason(event.target.value);
                setReasonError("");
              }}
              className="w-full min-w-0 rounded-lg border bg-background p-3"
            />
          </div>
        )}
      </ConfirmDialog>
    </section>
  );
}
