import { useId, useState } from "react";
import { RefreshCw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  isInactiveSourceCode,
  type CancelReceipt,
  type MyRegistrationDTO,
  type PendingCancelAction,
  type ScheduleService,
} from "@/services/schedule/contracts";
import { formatShiftRange, formatVietnamDateTime } from "./format";

export function CancelDialog({
  registration,
  service,
  pending = null,
  onPendingChange,
  onStaleState,
  onClose,
  onSuccess,
}: {
  registration: MyRegistrationDTO;
  service: ScheduleService;
  pending?: PendingCancelAction | null;
  onPendingChange?: (pending: PendingCancelAction | null) => void;
  onStaleState?: () => void;
  onClose: () => void;
  onSuccess: (receipt: CancelReceipt, message: string) => void;
}) {
  const reasonId = useId();
  const [reason, setReason] = useState(() => pending?.reason ?? "");
  const [idempotencyKey, setIdempotencyKey] = useState<string>(
    () => pending?.idempotencyKey ?? crypto.randomUUID(),
  );
  const [phase, setPhase] = useState<"idle" | "sending" | "rejected" | "unknown">(
    () => (pending ? "unknown" : "idle"),
  );
  const [sourceInactive, setSourceInactive] = useState(false);
  const [errorCode, setErrorCode] = useState("");
  const [errorMessage, setErrorMessage] = useState(
    () => pending?.message ?? "",
  );

  function updateReason(value: string) {
    if (phase === "sending" || phase === "unknown" || sourceInactive) return;
    setReason(value);
    if (phase === "rejected") {
      setIdempotencyKey(crypto.randomUUID());
      setPhase("idle");
      setErrorCode("");
      setErrorMessage("");
    }
  }

  async function submit(reuseKey: boolean) {
    if (phase === "sending" || (!reuseKey && sourceInactive)) return;
    let key = reuseKey ? pending?.idempotencyKey || idempotencyKey : idempotencyKey;
    const effectiveReason = reuseKey && pending ? pending.reason : reason;
    if (!reuseKey && phase === "rejected") {
      key = crypto.randomUUID();
      setIdempotencyKey(key);
    }
    setPhase("sending");
    setErrorCode("");
    setErrorMessage("");
    setIdempotencyKey(key);

    const outcome = await service.cancel({
      registrationId: registration.id,
      reason: effectiveReason,
      idempotencyKey: key,
    });
    if (outcome.status === "confirmed") {
      onPendingChange?.(null);
      onSuccess(
        outcome.receipt,
        `Đã hủy đăng ký ca "${registration.shiftName}". Chỗ trống đã được trả lại hệ thống.`,
      );
      return;
    }
    if (outcome.status === "rejected") {
      onPendingChange?.(null);
      setPhase("rejected");
      setErrorCode(outcome.code);
      setErrorMessage(outcome.message);
      if (isInactiveSourceCode(outcome.code)) {
        setSourceInactive(true);
        onStaleState?.();
      }
      return;
    }
    setPhase("unknown");
    setErrorMessage(outcome.message);
    onPendingChange?.({
      kind: "cancel",
      registrationId: registration.id,
      reason: effectiveReason,
      idempotencyKey: key,
      message: outcome.message,
    });
  }

  const locked = phase === "sending";
  const controlsDisabled = locked || phase === "unknown" || sourceInactive;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !locked) onClose();
      }}
    >
      <DialogContent
        showCloseButton={!locked}
        aria-describedby="cancel-dialog-desc"
      >
        <DialogTitle className="pr-8 text-xl font-bold">
          Xác nhận hủy đăng ký ca?
        </DialogTitle>
        <DialogDescription
          id="cancel-dialog-desc"
          className="mt-2 text-sm text-muted-foreground"
        >
          Sau khi hủy, đăng ký chuyển sang trạng thái{" "}
          <strong className="text-foreground">Đã hủy</strong> và trả lại 1 chỗ
          trống cho tình nguyện viên khác.
        </DialogDescription>

        <div className="mt-4 rounded-lg border bg-muted/40 p-3.5 text-sm">
          <p className="font-semibold">{registration.shiftName}</p>
          <p className="text-muted-foreground">{registration.campaignTitle}</p>
          <p className="mt-1 text-muted-foreground">
            {formatShiftRange(registration.startTime, registration.endTime)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Hạn hủy: {formatVietnamDateTime(registration.transferCancelDeadline)}
          </p>
        </div>

        <div className="mt-4 space-y-2">
          <label htmlFor={reasonId} className="block text-sm font-semibold">
            Lý do hủy (không bắt buộc)
          </label>
          <textarea
            id={reasonId}
            rows={3}
            value={reason}
            disabled={controlsDisabled}
            onChange={(event) => updateReason(event.target.value)}
            placeholder="Ví dụ: Trùng lịch thi, bận việc gia đình…"
            className="w-full rounded-lg border bg-background p-3 text-sm disabled:opacity-60"
          />
        </div>

        {phase === "rejected" && (
          <div
            role="alert"
            className="mt-4 space-y-1 rounded-lg border border-destructive/30 bg-danger-surface p-3.5 text-sm text-destructive"
          >
            <p className="font-semibold">
              Không thể hủy đăng ký ({errorCode || "409"})
            </p>
            <p>{errorMessage}</p>
            {sourceInactive && (
              <p className="text-xs">
                Đăng ký nguồn không còn ở trạng thái hiệu lực. Lịch cá nhân đã
                được tải lại để cập nhật trạng thái hiện tại.
              </p>
            )}
          </div>
        )}

        {phase === "unknown" && (
          <div
            role="alert"
            className="mt-4 space-y-2 rounded-lg border border-warning/30 bg-warning-surface p-3.5 text-sm text-warning"
          >
            <p className="font-semibold">Chưa xác định được kết quả hủy ca</p>
            <p>{errorMessage}</p>
            <p className="text-xs">
              Mã yêu cầu (Idempotency-Key) và lý do hủy vẫn được giữ nguyên kể
              cả khi đóng hộp thoại:{" "}
              <code className="font-mono">{idempotencyKey.slice(0, 12)}…</code>
            </p>
          </div>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={locked}
            onClick={onClose}
          >
            Quay lại
          </Button>
          {phase === "unknown" ? (
            <Button
              type="button"
              disabled={locked}
              onClick={() => void submit(true)}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Gửi lại cùng mã yêu cầu
            </Button>
          ) : (
            <Button
              type="button"
              variant="destructive"
              disabled={locked || sourceInactive}
              loading={locked}
              loadingText="Đang hủy ca…"
              onClick={() => void submit(false)}
            >
              <XCircle className="size-4" aria-hidden="true" />
              Xác nhận hủy ca
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
