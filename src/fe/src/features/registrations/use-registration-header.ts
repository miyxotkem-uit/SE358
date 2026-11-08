import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import { paths } from "@/routes/paths";
import { useRegistrationContext } from "./registration-context";
export function useRegistrationHeader(): SiteHeaderProps {
  const { session, onLogout } = useRegistrationContext();
  return {
    navigation: [
      { id: "home", label: "Trang chủ", to: paths.home, end: true },
      { id: "campaigns", label: "Chiến dịch", to: paths.campaigns },
    ],
    session:
      session.status === "active"
        ? { status: "active", displayName: session.account.displayName }
        : session,
    loginTo: paths.login,
    onLogout,
  };
}
