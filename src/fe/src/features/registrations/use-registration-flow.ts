import { useCallback, useEffect, useRef, useState } from "react";
import type { ShiftSelection } from "@/types/ui";
import {
  registrationMessage,
  type RegistrationOutcome,
  type RegistrationShiftDTO,
} from "@/services/registrations/contracts";
import type { RegistrationJournalEntry } from "@/services/registrations/journal";
import { useRegistrationContext } from "./registration-context";

export function useRegistrationFlow(selection: ShiftSelection) {
  const { campaignId, shiftId } = selection;
  const { session, service, journal, onConfirmed } = useRegistrationContext();
  const accountId = session.status === "active" ? session.account.id : null;
  const [initial] = useState(() => {
    try {
      return {
        operation: accountId ? journal.read(accountId) : null,
        error: "",
      };
    } catch (error) {
      return { operation: null, error: registrationMessage(error) };
    }
  });
  const otherOperation =
    initial.operation &&
    (initial.operation.command.payload.campaignId !== selection.campaignId ||
      initial.operation.command.payload.shiftId !== selection.shiftId)
      ? initial.operation
      : null;
  const recovered = otherOperation ? null : initial.operation;
  const [snapshot, setSnapshot] = useState<RegistrationShiftDTO | null>(
    recovered?.before ?? null,
  );
  const [loading, setLoading] = useState(!recovered);
  const [error, setError] = useState(initial.error);
  const [phase, setPhase] = useState<
    "ready" | "sending" | "pending" | "unknown" | "confirmed" | "rejected"
  >(recovered ? "unknown" : "ready");
  const [open, setOpen] = useState(Boolean(recovered));
  const [outcome, setOutcome] = useState<RegistrationOutcome | null>(null);
  const [warning, setWarning] = useState("");
  const [checked, setChecked] = useState(false);
  const operation = useRef<RegistrationJournalEntry | null>(recovered);
  const [operationKey, setOperationKey] = useState(
    recovered?.command.idempotencyKey,
  );
  const lock = useRef(false);
  const alive = useRef(true);
  const generation = useRef(0);
  const reload = useCallback(async () => {
    const own = ++generation.current;
    setLoading(true);
    try {
      const next = await service.getShift({ campaignId, shiftId });
      if (alive.current && own === generation.current) {
        setSnapshot(next);
        setError(initial.error);
      }
    } catch (failure) {
      if (alive.current && own === generation.current) {
        setSnapshot(null);
        setError(registrationMessage(failure));
      }
    } finally {
      if (alive.current && own === generation.current) setLoading(false);
    }
  }, [service, campaignId, shiftId, initial.error]);
  useEffect(() => {
    alive.current = true;
    const version = generation;
    let live = true;
    if (!recovered)
      void Promise.resolve().then(() => {
        if (live) return reload();
      });
    return () => {
      live = false;
      alive.current = false;
      version.current++;
    };
  }, [reload, recovered]);
  const unresolved =
    phase === "sending" || phase === "unknown" || phase === "pending";
  function changeOpen(next: boolean) {
    if (!next && unresolved) return;
    if (!next && (phase === "confirmed" || phase === "rejected")) {
      setPhase("ready");
      setOutcome(null);
      setChecked(false);
      operation.current = null;
      void reload();
    }
    setOpen(next);
  }
  async function run(check = false) {
    if (
      !accountId ||
      session.status !== "active" ||
      !snapshot ||
      lock.current ||
      initial.error ||
      otherOperation
    )
      return;
    if (!operation.current && phase !== "ready") return;
    if (
      !operation.current &&
      (snapshot.availability !== "AVAILABLE" || snapshot.ownRegistration)
    )
      return;
    lock.current = true;
    const request = operation.current ?? {
      command: {
        idempotencyKey: crypto.randomUUID(),
        payload: { campaignId: snapshot.campaignId, shiftId: snapshot.id },
      },
      before: snapshot,
    };
    try {
      // Ép lưu trước khi gửi. Không tiếp tục nếu không bảo toàn được key/payload.
      journal.write(accountId, request);
    } catch {
      lock.current = false;
      setError(
        "Không lưu được yêu cầu vào bộ nhớ phiên. Chưa gửi đăng ký; hãy cho phép lưu trữ rồi thử lại.",
      );
      return;
    }
    operation.current = request;
    setOperationKey(request.command.idempotencyKey);
    setPhase("sending");
    setError("");
    try {
      const result = await (check
        ? service.check(request.command)
        : service.execute(request.command));
      if (!alive.current) return;
      setChecked(check);
      setOutcome(result);
      setPhase(result.status);
      if (result.status === "confirmed" || result.status === "rejected") {
        try {
          journal.clear(accountId);
        } catch {
          setWarning(
            "Đã có kết quả; bộ nhớ phiên chưa được dọn. Nếu tải lại trang, kiểm tra lại cùng yêu cầu.",
          );
        }
        if (result.status === "confirmed") {
          setSnapshot(result.snapshot.shift);
          try {
            await onConfirmed?.(result.snapshot);
          } catch {
            if (alive.current)
              setWarning(
                "Đăng ký đã được xác nhận. Dữ liệu công khai chưa tải lại được, vui lòng tải lại trang sau.",
              );
          }
        }
      }
    } catch (failure) {
      if (alive.current) {
        setPhase("unknown");
        setError(registrationMessage(failure));
      }
    } finally {
      lock.current = false;
    }
  }
  return {
    snapshot,
    loading,
    error,
    phase,
    open,
    outcome,
    warning,
    otherOperation,
    operationKey,
    unresolved,
    canRetry: phase === "unknown" && checked,
    canStart: !initial.error && !otherOperation,
    reload,
    changeOpen,
    run,
  };
}
