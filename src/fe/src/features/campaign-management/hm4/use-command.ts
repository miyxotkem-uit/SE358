import { useEffect, useRef, useState } from "react";
import type { CommandIdentity, CommandOutcome } from "@/contracts/ports";
import {
  Hm4Error,
  type Hm4Command,
  type Hm4Result,
  type Hm4Service,
} from "./contracts";
import { useDirtyGuard } from "./use-dirty-guard";

export function useCommand(
  service: Hm4Service,
  onConfirmed: (result: Hm4Result) => void,
  dirty = false,
) {
  const [state, setState] = useState<
    "idle" | "sending" | "pending" | "unknown"
  >("idle");
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const identity = useRef<CommandIdentity<Hm4Command> | null>(null);
  const busy = useRef(false);
  const checking = useRef(false);
  const alive = useRef(true);
  const guard = useDirtyGuard(dirty || state !== "idle", state !== "idle");
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  function receive(outcome: CommandOutcome<Hm4Result>) {
    if (!alive.current) return;
    if (outcome.status === "confirmed") {
      busy.current = false;
      setState("idle");
      guard.allow();
      onConfirmed(outcome.snapshot);
    } else if (outcome.status === "rejected") {
      busy.current = false;
      setState("idle");
      setCode(outcome.code);
      setError(outcome.message);
    } else {
      setState(outcome.status);
      setError(
        outcome.status === "pending"
          ? "Yêu cầu đang được xử lý. Kiểm tra kết quả trước khi tiếp tục."
          : "Chưa rõ kết quả. Không gửi lại; kiểm tra kết quả trước khi rời màn.",
      );
    }
  }
  async function run(payload: Hm4Command) {
    if (busy.current) return;
    busy.current = true;
    identity.current = {
      idempotencyKey: crypto.randomUUID(),
      payload: structuredClone(payload),
    };
    setState("sending");
    setError("");
    setCode("");
    setFields({});
    try {
      receive(await service.execute(identity.current));
    } catch (cause) {
      if (!alive.current) return;
      if (cause instanceof Hm4Error) {
        busy.current = false;
        setState("idle");
        setCode(cause.code);
        setFields(cause.fields);
        setError(cause.message);
      } else {
        setState("unknown");
        setError(
          "Kết nối bị gián đoạn. Kiểm tra kết quả để tránh thao tác lặp.",
        );
      }
    }
  }
  async function check() {
    if (
      !identity.current ||
      checking.current ||
      !["unknown", "pending"].includes(state)
    )
      return;
    checking.current = true;
    setState("sending");
    setError("");
    try {
      receive(await service.check(identity.current.idempotencyKey));
    } catch (cause) {
      if (alive.current) {
        setState("unknown");
        setError(
          cause instanceof Error
            ? cause.message
            : "Chưa kiểm tra được kết quả.",
        );
      }
    } finally {
      checking.current = false;
    }
  }
  return {
    state,
    locked: state !== "idle",
    error,
    code,
    fields,
    run,
    check,
    guard,
  };
}
