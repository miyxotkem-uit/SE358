import { useEffect, useRef, useState } from "react";
import { AuthError, authMessage } from "./contracts";

export function useAuthAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(
    null,
  );
  const locked = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function run<T>(
    action: () => Promise<T>,
  ): Promise<{ value: T } | null> {
    if (locked.current) return null;
    locked.current = true;
    setPending(true);
    setError(null);
    try {
      const value = await action();
      return mounted.current ? { value } : null;
    } catch (cause) {
      if (mounted.current)
        setError({
          message: authMessage(cause),
          code: cause instanceof AuthError ? cause.code : undefined,
        });
      return null;
    } finally {
      locked.current = false;
      if (mounted.current) setPending(false);
    }
  }
  return { pending, error, run };
}
