import { useEffect, useRef, useState } from "react";
import type { CommandOutcome } from "@/contracts/ports";
import { Hm3Error, type Hm3Service, type SavedRecord } from "./contracts";
import { useDirtyGuard } from "./use-dirty-guard";
import { afterConfirmed } from "./after-confirmed";

export function useCommand(
  service: Hm3Service,
  onSuccess: (record: SavedRecord) => void,
  dirty = false,
  onConfirmed?: (record: SavedRecord) => Promise<void>,
) {
  const [state, setState] = useState<"idle" | "pending" | "unknown">("idle");
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const busy = useRef(false);
  const key = useRef("");
  const alive = useRef(true);
  const guard = useDirtyGuard(dirty || state !== "idle");
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  async function receive(received: CommandOutcome<SavedRecord>) {
    const outcome = await afterConfirmed(received, onConfirmed);
    if (!alive.current) return;
    if (outcome.status === "confirmed") {
      guard.allow();
      busy.current = false;
      setState("idle");
      onSuccess(outcome.snapshot);
    } else if (outcome.status === "rejected") {
      busy.current = false;
      setState("idle");
      setCode(outcome.code);
      setError(outcome.message);
    } else {
      setState("unknown");
      setError(
        "Chưa xác định được kết quả lưu. Kiểm tra kết quả trước khi tiếp tục.",
      );
    }
  }
  async function run(
    action: (idempotencyKey: string) => Promise<CommandOutcome<SavedRecord>>,
  ) {
    if (busy.current) return;
    busy.current = true;
    key.current = crypto.randomUUID();
    setState("pending");
    setError("");
    setCode("");
    setFields({});
    try {
      await receive(await action(key.current));
    } catch (cause) {
      if (!alive.current) return;
      if (cause instanceof Hm3Error) {
        busy.current = false;
        setState("idle");
        setCode(cause.code);
        setFields(cause.fields);
        setError(cause.message);
      } else {
        setState("unknown");
        setError("Kết nối bị gián đoạn. Kiểm tra kết quả để tránh lưu lặp.");
      }
    }
  }
  async function check() {
    if (state !== "unknown") return;
    setState("pending");
    setError("");
    try {
      await receive(await service.check(key.current));
    } catch (cause) {
      if (alive.current) {
        setState("unknown");
        setError(
          cause instanceof Error
            ? cause.message
            : "Chưa kiểm tra được kết quả.",
        );
      }
    }
  }
  return {
    guard,
    state,
    error,
    code,
    fields,
    run,
    check,
    locked: state !== "idle",
  };
}
