import { lazy, Suspense, useCallback, useMemo, type ReactNode } from "react";
import { useVolunteerSession } from "@/features/auth/session-context";
import type { PermissionService } from "@/services/permissions/contracts";
import { permissionSessionFromAuth } from "./composition";
import { PermissionProvider } from "./PermissionProvider";

const Preview =
  import.meta.env.DEV && import.meta.env.VITE_PERMISSION_MODE === "mock"
    ? lazy(() => import("@/dev/PermissionDevHost"))
    : null;

export default function PermissionHost({
  service,
  children,
}: {
  service: PermissionService;
  children: ReactNode;
}) {
  const { session, logout, refresh } = useVolunteerSession();
  const accountId = session.status === "active" ? session.profile.id : null;
  const permissionSession = useMemo(
    () =>
      permissionSessionFromAuth({
        status: session.status,
        profile: accountId ? { id: accountId } : undefined,
      }),
    [session.status, accountId],
  );
  const beforeRefresh = useCallback(async () => {
    await refresh();
  }, [refresh]);
  if (Preview)
    return (
      <Suspense fallback={<p role="status">Đang tải bản thử HM2…</p>}>
        <Preview>{children}</Preview>
      </Suspense>
    );
  return (
    <PermissionProvider
      session={permissionSession}
      service={service}
      onLogout={() => {
        void logout();
      }}
      beforeRefresh={beforeRefresh}
    >
      {children}
    </PermissionProvider>
  );
}
