import { lazy, Suspense } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import AuthLayout from "@/components/layout/AuthLayout";
import { paths } from "./paths";
import { routeContracts } from "./route-contract";
import { RoutePlaceholder } from "./RoutePlaceholder";
import { useSessionHeader } from "@/features/auth/use-session-header";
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
const publicNavigation = [
  { id: "home", label: "Trang chủ", to: paths.home, end: true },
  { id: "campaigns", label: "Chiến dịch", to: paths.campaigns },
];

export function AppRoutes() {
  const sessionHeader = useSessionHeader();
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
      <Route
        element={
          <AuthLayout {...sessionHeader} navigation={publicNavigation} />
        }
      >
        <Route path={paths.login} element={<LoginPage />} />
        <Route path={paths.register} element={<RegisterPage />} />
        <Route path={paths.verifyEmail} element={<VerifyEmailPage />} />
        <Route path={paths.authCallback} element={<AuthCallbackPage />} />
        <Route path={paths.forgotPassword} element={<ForgotPasswordPage />} />
        <Route path={paths.resetPassword} element={<ResetPasswordPage />} />
      </Route>
      <Route
        element={
          <SiteLayout {...sessionHeader} navigation={publicNavigation} />
        }
      >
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
          <SiteLayout
            {...sessionHeader}
            surface
            navigation={publicNavigation}
          />
        }
      >
        {routeContracts
          .filter((route) => route.group === "coordinator")
          .map((contract) => (
            <Route
              key={contract.path}
              path={contract.path}
              element={<RoutePlaceholder contract={contract} />}
            />
          ))}
      </Route>
    </Routes>
  );
}
