import { useEffect, useState } from "react";
export function useResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [attempt, retry] = useState(0);
  const [resource, setResource] = useState<{
    status: "loading" | "ready" | "error";
    value?: T;
    error?: unknown;
  }>({ status: "loading" });
  useEffect(() => {
    const controller = new AbortController();
    Promise.resolve().then(async () => {
      if (controller.signal.aborted) return;
      setResource({ status: "loading" });
      try {
        const value = await load(controller.signal);
        if (!controller.signal.aborted) setResource({ status: "ready", value });
      } catch (error) {
        if (!controller.signal.aborted) setResource({ status: "error", error });
      }
    });
    return () => controller.abort();
  }, [load, attempt]);
  return { ...resource, retry: () => retry((n) => n + 1) };
}
