import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  authMessage,
  type AuthPort,
  type Credentials,
  type SessionSnapshot,
  type SessionState,
} from "./contracts";
import { AuthContext } from "./session-context";

export function VolunteerSessionProvider({
  port,
  children,
}: {
  port: AuthPort;
  children: ReactNode;
}) {
  const [session, setSession] = useState<SessionState>({ status: "checking" });
  const [logoutPending, setLogoutPending] = useState(false);
  const generation = useRef(0);
  const logoutLock = useRef(false);
  const current = useRef<SessionState>(session);
  useEffect(() => {
    current.current = session;
  }, [session]);

  const refresh = useCallback(async (): Promise<SessionSnapshot | null> => {
    const own = ++generation.current;
    setSession({ status: "checking" });
    try {
      const next = await port.restore();
      if (generation.current === own) setSession(next);
      return generation.current === own ? next : null;
    } catch (error) {
      if (generation.current === own)
        setSession({ status: "error", message: authMessage(error) });
      return null;
    }
  }, [port]);

  /**
   * Kiểm lại phiên nền (focus, sự kiện SDK, hết hạn): giữ phiên đang hiển thị tới khi có kết quả,
   * không về "checking" để màn hình đang nhập (form, ảnh chọn) không bị gỡ rồi dựng lại.
   * Lỗi tạm thời (mạng) khi đang có phiên thì giữ phiên hiện tại; hết hạn thật sẽ do API trả 401.
   */
  const revalidate = useCallback(async () => {
    const own = ++generation.current;
    try {
      const next = await port.restore();
      if (generation.current === own) setSession(next);
    } catch (error) {
      if (generation.current === own && current.current.status !== "active")
        setSession({ status: "error", message: authMessage(error) });
    }
  }, [port]);

  useEffect(() => {
    const version = generation;
    const own = ++version.current;
    void port
      .restore()
      .then((next) => {
        if (version.current === own) setSession(next);
      })
      .catch((error) => {
        if (version.current === own)
          setSession({ status: "error", message: authMessage(error) });
      });
    const unsubscribe = port.subscribe?.(() => {
      void revalidate();
    });
    return () => {
      version.current++;
      unsubscribe?.();
    };
  }, [port, revalidate]);

  useEffect(() => {
    if (session.status !== "active") return;
    const remaining = new Date(session.expiresAt).getTime() - Date.now();
    const timeout = window.setTimeout(
      () => {
        void revalidate();
      },
      Math.min(Math.max(remaining, 0), 2_147_483_647),
    );
    const onFocus = () => {
      void revalidate();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("focus", onFocus);
    };
  }, [session, revalidate]);

  const login = async (input: Credentials) => {
    const own = ++generation.current;
    setSession({ status: "checking" });
    try {
      const next = await port.login(input);
      if (generation.current === own) setSession(next);
      return generation.current === own ? next : { status: "guest" as const };
    } catch (error) {
      if (generation.current === own) setSession({ status: "guest" });
      throw error;
    }
  };

  const logout = async () => {
    if (logoutLock.current) return;
    logoutLock.current = true;
    const own = ++generation.current;
    setLogoutPending(true);
    // Gỡ dữ liệu riêng ngay; lỗi logout không khôi phục phiên hiển thị cũ.
    setSession({ status: "checking" });
    try {
      await port.logout();
      if (generation.current === own) setSession({ status: "guest" });
    } catch (error) {
      if (generation.current === own)
        setSession({ status: "error", message: authMessage(error) });
    } finally {
      logoutLock.current = false;
      setLogoutPending(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        port,
        session,
        logoutPending,
        refresh,
        revalidate,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
