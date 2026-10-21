import type { ReactNode } from "react";
import SiteLayout from "./SiteLayout";
import type {
  CoordinatorHeaderSession,
  CoordinatorNavigationItem,
} from "./layout-types";

export interface CoordinatorLayoutProps {
  session: CoordinatorHeaderSession;
  navigation: readonly CoordinatorNavigationItem[];
  onLogout?: () => void;
  logoutPending?: boolean;
  children: ReactNode;
}
/** Chỉ hiển thị menu đã được bên gọi lọc theo quyền. */
export function CoordinatorLayout({
  session,
  navigation,
  children,
  ...props
}: CoordinatorLayoutProps) {
  return (
    <SiteLayout
      surface
      coordinatorBrand
      session={{
        status: "active",
        displayName: session.displayName,
        roleLabel: session.description,
      }}
      navigation={navigation}
      {...props}
    >
      {children}
    </SiteLayout>
  );
}
