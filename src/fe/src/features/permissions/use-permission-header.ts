import type { HeaderSession } from "@/components/layout/layout-types";
import { useLocation } from "react-router-dom";
import { safeReturnTo } from "@/lib/navigation";
import { paths } from "@/routes/paths";
import { usePermissions } from "./permission-context";
import { permissionHeader, permissionNavigation } from "./navigation";

export function usePermissionHeader() {
  const { access, logout } = usePermissions();
  const { pathname, search, hash } = useLocation();
  const context = access.status === "ready" ? access.context : null;
  const session: HeaderSession = context
    ? permissionHeader(context)
    : { status: access.status === "ready" ? "guest" : access.status };
  return {
    session,
    navigation: permissionNavigation(context),
    onLogout: logout,
    loginTo: `${paths.login}?returnTo=${encodeURIComponent(safeReturnTo(pathname + search + hash))}`,
  };
}
