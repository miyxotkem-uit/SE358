import { useEffect, useRef, useState } from "react";
export function useResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [attempt, retry] = useState(0);
  const [resource, setResource] = useState<{
    status: "loading" | "ready" | "error";
    value?: T;
    error?: unknown;
  }>({ status: "loading" });
  const loaded = useRef<typeof load | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    Promise.resolve().then(async () => {
      if (controller.signal.aborted) return;
      // retry() giữ dữ liệu cũ trong lúc tải lại; đổi nguồn (load khác) thì bỏ để không hiện dữ liệu của đối tượng khác.
      const same = loaded.current === load;
      setResource((r) => ({
        status: "loading",
        value: same ? r.value : undefined,
      }));
      try {
        const value = await load(controller.signal);
        if (controller.signal.aborted) return;
        loaded.current = load;
        setResource({ status: "ready", value });
      } catch (error) {
        if (!controller.signal.aborted) setResource({ status: "error", error });
      }
    });
    return () => controller.abort();
  }, [load, attempt]);
  return { ...resource, retry: () => retry((n) => n + 1) };
}
