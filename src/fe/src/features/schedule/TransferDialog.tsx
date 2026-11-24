import { useEffect, useRef, useState } from "react";
import { ArrowRightLeft, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { ResourceState } from "@/components/shared/ResourceState";
import {
  candidateAvailabilityLabels,
  isInactiveSourceCode,
  type MyRegistrationDTO,
  type PendingTransferAction,
  type ScheduleService,
  type TransferCandidateShift,
  type TransferReceipt,
} from "@/services/schedule/contracts";
import { formatShiftRange, formatVietnamDateTime } from "./format";

export function TransferDialog({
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
  pending?: PendingTransferAction | null;
  onPendingChange?: (pending: PendingTransferAction | null) => void;
  onStaleState?: () => void;
  onClose: () => void;
  onSuccess: (receipt: TransferReceipt, message: string) => void;
}) {
  const [shifts, setShifts] = useState<readonly TransferCandidateShift[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [loadError, setLoadError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const [selectedShiftId, setSelectedShiftId] = useState<string>(
    () => pending?.targetShiftId ?? "",
  );
  const [pendingShiftName, setPendingShiftName] = useState<string>(
    () => pending?.targetShiftName ?? "",
  );
  const [idempotencyKey, setIdempotencyKey] = useState<string>(
    () => pending?.idempotencyKey ?? crypto.randomUUID(),
  );
  const [phase, setPhase] = useState<"idle" | "sending" | "rejected" | "unknown">(
    () => (pending ? "unknown" : "idle"),
  );
  const [sourceInactive, setSourceInactive] = useState(false);
  const [errorCode, setErrorCode] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>(
    () => pending?.message ?? "",
  );
  const lockSelectionRef = useRef<boolean>(Boolean(pending));

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    Promise.resolve().then(async () => {
      if (!active || controller.signal.aborted) return;
      setLoadState("loading");
      setLoadError("");
      try {
        const rows = await service.listCampaignShifts(
          registration.campaignId,
          controller.signal,
        );
        if (!active || controller.signal.aborted) return;
        setShifts(rows);
        setLoadState("ready");
        setSelectedShiftId((current) => {
          if (pending?.targetShiftId) return pending.targetShiftId;
          if (lockSelectionRef.current) return current;
          if (current && rows.some((item) => item.id === current))
            return current;
          const preferred = rows.find(
            (item) =>
              item.id !== registration.shiftId &&
              item.availability === "AVAILABLE" &&
              item.status === "SCHEDULED",
          );
          return (
            preferred?.id ??
            rows.find((item) => item.id !== registration.shiftId)?.id ??
            ""
          );
        });
      } catch (error: unknown) {
        if (!active || controller.signal.aborted) return;
        setLoadState("error");
        setLoadError(
          error instanceof Error
            ? error.message
            : "Chưa tải được danh sách ca cùng chiến dịch.",
        );
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [
    service,
    registration.campaignId,
    registration.shiftId,
    pending?.targetShiftId,
    reloadTick,
  ]);

  function selectShift(shiftId: string) {
    if (phase === "sending" || phase === "unknown" || sourceInactive) return;
    if (shiftId !== selectedShiftId) {
      setSelectedShiftId(shiftId);
      setIdempotencyKey(crypto.randomUUID());
      setPhase("idle");
      setErrorCode("");
      setErrorMessage("");
    }
  }

  async function submit(reuseKey: boolean) {
    if (phase === "sending" || (!reuseKey && sourceInactive)) return;
    const targetId = reuseKey
      ? pending?.targetShiftId || selectedShiftId
      : selectedShiftId;
    if (!targetId) return;
    const key = reuseKey
      ? pending?.idempotencyKey || idempotencyKey
      : idempotencyKey || crypto.randomUUID();
    if (!reuseKey && phase === "rejected") {
      const freshKey = crypto.randomUUID();
      setIdempotencyKey(freshKey);
      await executeTransfer(freshKey, targetId);
      return;
    }
    await executeTransfer(key, targetId);
  }

  async function executeTransfer(key: string, targetId: string) {
    lockSelectionRef.current = true;
    setPhase("sending");
    setErrorCode("");
    setErrorMessage("");
    setSelectedShiftId(targetId);
    setIdempotencyKey(key);
    const matchedName =
      shifts.find((row) => row.id === targetId)?.name ||
      pending?.targetShiftName ||
      pendingShiftName;
    if (matchedName) setPendingShiftName(matchedName);

    const outcome = await service.transfer({
      registrationId: registration.id,
      targetShiftId: targetId,
      idempotencyKey: key,
    });
    if (outcome.status === "confirmed") {
      onPendingChange?.(null);
      const targetLabel = matchedName || "mới";
      const notice =
        outcome.receipt.status === "CONFIRMED"
          ? `Bạn vẫn giữ nguyên đăng ký ở ca "${registration.shiftName}".`
          : `Đã đổi sang ca "${targetLabel}". Bản ghi nguồn đã chuyển sang Đã đổi ca và liên kết với đăng ký mới.`;
      onSuccess(outcome.receipt, notice);
      return;
    }
    if (outcome.status === "rejected") {
      onPendingChange?.(null);
      setPhase("rejected");
      setErrorCode(outcome.code);
      setErrorMessage(outcome.message);
      if (isInactiveSourceCode(outcome.code)) {
        lockSelectionRef.current = true;
        setSourceInactive(true);
        onStaleState?.();
      } else {
        lockSelectionRef.current = false;
      }
      return;
    }
    lockSelectionRef.current = true;
    setPhase("unknown");
    setErrorMessage(outcome.message);
    onPendingChange?.({
      kind: "transfer",
      registrationId: registration.id,
      targetShiftId: targetId,
      targetShiftName: matchedName || undefined,
      idempotencyKey: key,
      message: outcome.message,
    });
  }

  const locked = phase === "sending";
  const controlsDisabled = locked || phase === "unknown" || sourceInactive;
  const lockedTargetId = pending?.targetShiftId || selectedShiftId;
  const lockedTargetName =
    pending?.targetShiftName ||
    pendingShiftName ||
    shifts.find((row) => row.id === lockedTargetId)?.name ||
    lockedTargetId;
  const otherShifts = shifts.filter((row) => row.id !== registration.shiftId);
  const missingLockedTarget =
    phase === "unknown" &&
    Boolean(lockedTargetId) &&
    !otherShifts.some((row) => row.id === lockedTargetId);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !locked) onClose();
      }}
    >
      <DialogContent
        className="max-w-xl"
        showCloseButton={!locked}
        aria-describedby="transfer-dialog-desc"
      >
        <DialogTitle className="pr-8 text-xl font-bold">
          Đổi ca tình nguyện
        </DialogTitle>
        <DialogDescription
          id="transfer-dialog-desc"
          className="mt-2 text-sm text-muted-foreground"
        >
          Chọn một ca khác trong cùng chiến dịch{" "}
          <strong className="text-foreground">
            {registration.campaignTitle}
          </strong>
          . Nếu ca đích hết chỗ, trùng lịch hoặc xảy ra lỗi, đăng ký hiện tại
          vẫn được giữ nguyên.
        </DialogDescription>

        <div className="mt-4 rounded-lg border bg-muted/40 p-3.5 text-sm">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Ca hiện tại
          </p>
          <p className="mt-1 font-semibold">{registration.shiftName}</p>
          <p className="text-muted-foreground">
            {formatShiftRange(registration.startTime, registration.endTime)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Hạn đổi/hủy: {formatVietnamDateTime(registration.transferCancelDeadline)}
          </p>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">
              Chọn ca đích cùng chiến dịch
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={controlsDisabled}
              onClick={() => setReloadTick((value) => value + 1)}
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Tải lại ca
            </Button>
          </div>

          {missingLockedTarget && (
            <div className="rounded-lg border border-brand-strong bg-secondary/50 p-3.5 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold wrap-anywhere">
                  {lockedTargetName}
                </span>
                <Badge tone="warning">Ca đích đang chờ đối soát</Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Ca này hiện không còn trong danh sách tải mới, nhưng hệ thống vẫn
                giữ đúng ca đích đã chọn để đối soát kết quả của mã yêu cầu ban
                đầu.
              </p>
            </div>
          )}

          {loadState === "loading" ? (
            <ResourceState
              status="loading"
              message="Đang tải danh sách ca cùng chiến dịch…"
            />
          ) : loadState === "error" ? (
            <ResourceState
              status="error"
              message={loadError}
              onRetry={() => setReloadTick((value) => value + 1)}
            />
          ) : otherShifts.length === 0 ? (
            <ResourceState
              status="empty"
              message="Chiến dịch hiện chưa có ca khác để đổi."
            />
          ) : (
            <fieldset
              disabled={controlsDisabled}
              className="space-y-2.5"
            >
              <legend className="sr-only">Danh sách ca đích</legend>
              {otherShifts.map((shift) => {
                const remaining = Math.max(
                  0,
                  shift.capacity - shift.registeredCount,
                );
                const checked = selectedShiftId === shift.id;
                const availLabel =
                  candidateAvailabilityLabels[shift.availability] ??
                  shift.availability;
                return (
                  <label
                    key={shift.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 text-sm transition-colors ${
                      checked
                        ? "border-brand-strong bg-secondary/50"
                        : "border-border hover:bg-muted/40"
                    } ${controlsDisabled ? "cursor-not-allowed opacity-70" : ""}`}
                  >
                    <input
                      type="radio"
                      name="targetShiftId"
                      value={shift.id}
                      checked={checked}
                      onChange={() => selectShift(shift.id)}
                      className="mt-1 size-4 accent-brand-strong"
                    />
                    <span className="min-w-0 flex-1 space-y-1">
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold wrap-anywhere">
                          {shift.name}
                        </span>
                        <Badge
                          tone={
                            shift.availability === "AVAILABLE"
                              ? "success"
                              : "warning"
                          }
                        >
                          {availLabel}
                        </Badge>
                      </span>
                      <span className="block text-muted-foreground">
                        {formatShiftRange(shift.startTime, shift.endTime)}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {shift.location || "Chưa có địa điểm"} · Còn{" "}
                        {remaining}/{shift.capacity} chỗ
                      </span>
                    </span>
                  </label>
                );
              })}
            </fieldset>
          )}
        </div>

        {phase === "rejected" && (
          <div
            role="alert"
            className="mt-4 space-y-1 rounded-lg border border-destructive/30 bg-danger-surface p-3.5 text-sm text-destructive"
          >
            <p className="font-semibold">
              Không thể đổi ca ({errorCode || "409"})
            </p>
            <p>{errorMessage}</p>
            <p className="text-xs">
              {sourceInactive
                ? "Đăng ký nguồn không còn ở trạng thái hiệu lực. Lịch cá nhân đã được tải lại để cập nhật trạng thái hiện tại."
                : "Đăng ký nguồn của bạn vẫn giữ nguyên trạng thái Đang hiệu lực."}
            </p>
          </div>
        )}

        {phase === "unknown" && (
          <div
            role="alert"
            className="mt-4 space-y-2 rounded-lg border border-warning/30 bg-warning-surface p-3.5 text-sm text-warning"
          >
            <p className="font-semibold">Chưa xác định được kết quả đổi ca</p>
            <p>{errorMessage}</p>
            <p className="text-xs">
              Mã yêu cầu (Idempotency-Key) và ca đích đã chọn vẫn được giữ
              nguyên kể cả khi đóng hộp thoại:{" "}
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
            Đóng
          </Button>
          {phase === "unknown" ? (
            <Button
              type="button"
              disabled={locked}
              loading={phase === "unknown" && locked}
              onClick={() => void submit(true)}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Gửi lại cùng mã yêu cầu
            </Button>
          ) : (
            <Button
              type="button"
              disabled={
                locked ||
                loadState !== "ready" ||
                !selectedShiftId ||
                sourceInactive
              }
              loading={locked}
              loadingText="Đang đổi ca…"
              onClick={() => void submit(false)}
            >
              <ArrowRightLeft className="size-4" aria-hidden="true" />
              Xác nhận đổi ca
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
