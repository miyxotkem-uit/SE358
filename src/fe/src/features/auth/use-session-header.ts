import type { HeaderSession } from "@/components/layout/layout-types";
import { useLocation, useNavigate } from "react-router-dom";
import { paths } from "@/routes/paths";
import { loginForLocation } from "./navigation";
import { roleLabels } from "./mock-auth";
import { useVolunteerSession } from "./session-context";

export function useSessionHeader() {
  const { session, logout, logoutPending } = useVolunteerSession();
  const location = useLocation();
  const navigate = useNavigate();
  const headerSession: HeaderSession =
    session.status === "active"
      ? {
          status: "active",
          displayName: session.profile.fullName,
          roleLabel: roleLabels[session.profile.role],
        }
      : { status: session.status };
  return {
    session: headerSession,
    loginTo: loginForLocation(location),
    logoutPending,
    onLogout: () => {
      void logout().then(() => navigate(paths.home, { replace: true }));
    },
  };
}
