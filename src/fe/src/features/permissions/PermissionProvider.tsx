import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  permissionMessage,
  PermissionError,
  type PermissionService,
  type PermissionSession,
} from "@/services/permissions/contracts";
import { PermissionContext, type PermissionLoad } from "./permission-context";

interface PermissionProviderProps {
  session: PermissionSession;
  service: PermissionService;
  onLogout: () => void;
  beforeRefresh?: () => Promise<void>;
  children: ReactNode;
}

/** Đổi danh tính phải bỏ context và nội dung riêng trước lần đọc bất đồng bộ tiếp theo. */
export function PermissionProvider(props: PermissionProviderProps) {
  // Auth routes must survive checking -> active; remounting them repeats one-use callbacks.
  return <PermissionState {...props} />;
}

/** Session do host/HM1 cấp; provider chỉ tải quyền, không đăng nhập hay giữ token. */
function PermissionState({
  session,
  service,
  onLogout,
  beforeRefresh,
  children,
}: PermissionProviderProps) {
  const identity =
    session.status === "active" ? session.accountId : session.status;
  const [loaded, setLoaded] = useState<{
    identity: string;
    access: PermissionLoad;
  }>({
    identity,
    access: { status: "checking" },
  });
  // Hide the previous actor's context synchronously without remounting Auth children.
  const access: PermissionLoad =
    loaded.identity === identity ? loaded.access : { status: "checking" };
  const setAccess = useCallback(
    (next: PermissionLoad) => {
      setLoaded({ identity, access: next });
    },
    [identity],
  );
  const generation = useRef(0);
  const fetchAccess = useCallback(async () => {
    const own = ++generation.current;
    if (session.status !== "active") {
      setAccess(
        session.status === "error"
          ? { status: "error", message: "Chưa khôi phục được phiên." }
          : { status: session.status },
      );
      return;
    }
    try {
      const context = await service.getContext();
      if (generation.current === own)
        setAccess(
          context.account.status === "ACTIVE"
            ? { status: "ready", context }
            : { status: "inactive" },
        );
    } catch (error) {
      if (generation.current === own)
        setAccess(
          error instanceof PermissionError &&
            ["UNAUTHENTICATED", "FORBIDDEN", "INACTIVE"].includes(error.code)
            ? {
                status:
                  error.code === "INACTIVE"
                    ? "inactive"
                    : error.code === "FORBIDDEN"
                      ? "forbidden"
                      : "expired",
              }
            : { status: "error", message: permissionMessage(error) },
        );
    }
  }, [service, session, setAccess]);
  const refresh = useCallback(async () => {
    setAccess({ status: "checking" });
    try {
      await beforeRefresh?.();
    } catch (error) {
      setAccess({ status: "error", message: permissionMessage(error) });
      return;
    }
    await fetchAccess();
  }, [beforeRefresh, fetchAccess, setAccess]);
  useEffect(() => {
    const version = generation;
    // Bắt đầu từ checking; tải bất đồng bộ để không setState đồng bộ trong effect.
    let live = true;
    void Promise.resolve().then(() => {
      if (live) return fetchAccess();
    });
    const unsubscribe = service.subscribe?.(() => {
      void refresh();
    });
    const onFocus = () => {
      void fetchAccess();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      live = false;
      version.current++;
      unsubscribe?.();
      window.removeEventListener("focus", onFocus);
    };
  }, [fetchAccess, refresh, service]);
  return (
    <PermissionContext.Provider
      value={{ session, access, service, refresh, logout: onLogout }}
    >
      {children}
    </PermissionContext.Provider>
  );
}
