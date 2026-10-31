import { lazy, Suspense } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import AuthLayout from "@/components/layout/AuthLayout";
import { paths } from "./paths";
import { routeContracts } from "./route-contract";
import { RoutePlaceholder } from "./RoutePlaceholder";
import { useSessionHeader } from "@/features/auth/use-session-header";
import { PermissionGate } from "@/features/permissions/PermissionGate";
import { usePermissionHeader } from "@/features/permissions/use-permission-header";
import LoginPage from "@/features/auth/LoginPage";
import RegisterPage from "@/features/auth/RegisterPage";
import VerifyEmailPage from "@/features/auth/VerifyEmailPage";
import AuthCallbackPage from "@/features/auth/AuthCallbackPage";
import {
  ForgotPasswordPage,
  ResetPasswordPage,
} from "@/features/auth/RecoveryPages";

const FoundationPage = import.meta.env.DEV
  ? lazy(() => import("@/dev/FoundationPage"))
  : null;
const PermissionsPage = lazy(
  () => import("@/features/permissions/PermissionsPage"),
);
export function AppRoutes() {
  const sessionHeader = useSessionHeader();
  const permissionHeader = usePermissionHeader();
  const publicNavigation = permissionHeader.navigation;
  const header =
    import.meta.env.DEV && import.meta.env.VITE_PERMISSION_MODE === "mock"
      ? permissionHeader
      : {
          ...sessionHeader,
          session:
            permissionHeader.session.status === "active"
              ? permissionHeader.session
              : sessionHeader.session,
        };
  return (
    <Routes>
      {FoundationPage && (
        <Route
          path={paths.components}
          element={
            <Suspense
              fallback={
                <p role="status" className="site-container py-10">
                  Đang tải bộ component…
                </p>
              }
            >
              <FoundationPage />
            </Suspense>
          }
        />
      )}
      <Route element={<AuthLayout {...header} navigation={publicNavigation} />}>
        <Route path={paths.login} element={<LoginPage />} />
        <Route path={paths.register} element={<RegisterPage />} />
        <Route path={paths.verifyEmail} element={<VerifyEmailPage />} />
        <Route path={paths.authCallback} element={<AuthCallbackPage />} />
        <Route path={paths.forgotPassword} element={<ForgotPasswordPage />} />
        <Route path={paths.resetPassword} element={<ResetPasswordPage />} />
      </Route>
      <Route element={<SiteLayout {...header} navigation={publicNavigation} />}>
        {routeContracts
          .filter((route) => route.group === "public")
          .map((contract) => (
            <Route
              key={contract.path}
              path={contract.path}
              element={<RoutePlaceholder contract={contract} />}
            />
          ))}
        <Route
          path="*"
          element={
            <div className="space-y-4">
              <h1 className="text-3xl font-bold">Không tìm thấy trang</h1>
              <Link to={paths.home} className="text-brand-strong underline">
                Về trang chủ
              </Link>
            </div>
          }
        />
      </Route>
      <Route
        path={paths.coordinator}
        element={<Navigate to={paths.coordinatorCampaigns} replace />}
      />
      <Route
        element={
          <SiteLayout {...header} surface navigation={publicNavigation} />
        }
      >
        {routeContracts
          .filter((route) => route.group === "coordinator")
          .map((contract) => (
            <Route
              key={contract.path}
              path={contract.path}
              element={
                contract.path === paths.permissions ? (
                  <PermissionGate>
                    <Suspense
                      fallback={<p role="status">Đang tải màn quản trị…</p>}
                    >
                      <PermissionsPage />
                    </Suspense>
                  </PermissionGate>
                ) : (
                  <RoutePlaceholder contract={contract} />
                )
              }
            />
          ))}
      </Route>
    </Routes>
  );
}
