import { lazy, Suspense, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import AuthLayout from "@/components/layout/AuthLayout";
import { paths } from "./paths";
import { routeContracts } from "./route-contract";
import { RoutePlaceholder } from "./RoutePlaceholder";
import "@/features/campaign-management/hm3/navigation-guard";
import type { Hm3DemoComposition } from "@/features/campaign-management/hm3/demo/Hm3DemoScope";
import { useSessionHeader } from "@/features/auth/use-session-header";
import LoginPage from "@/features/auth/LoginPage";
import RegisterPage from "@/features/auth/RegisterPage";
import VerifyEmailPage from "@/features/auth/VerifyEmailPage";
import AuthCallbackPage from "@/features/auth/AuthCallbackPage";
import {
  ForgotPasswordPage,
  ResetPasswordPage,
} from "@/features/auth/RecoveryPages";

const DemoScope =
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCK !== "false"
    ? lazy(() => import("@/features/campaign-management/hm3/demo/Hm3DemoScope"))
    : null;

const FoundationPage = import.meta.env.DEV
  ? lazy(() => import("@/dev/FoundationPage"))
  : null;

const Hm3Route = lazy(
  () => import("@/features/campaign-management/hm3/Hm3Route"),
);

const publicNavigation = [
  { id: "home", label: "Trang chủ", to: paths.home, end: true },
  { id: "campaigns", label: "Chiến dịch", to: paths.campaigns },
];

export function AppRoutes() {
  const { pathname } = useLocation();
  const [demoStarted, setDemoStarted] = useState(false);
  const enteringDemo =
    pathname === paths.coordinator ||
    pathname === paths.coordinatorCampaigns ||
    pathname.startsWith(paths.coordinatorCampaigns + "/");
  // Ghi nhận lần vào HM3 đầu tiên; scope tiếp tục sống khi rời sang public.
  // Trang public mở trực tiếp vẫn là khách. Production không nạp composition demo.
  if (DemoScope && enteringDemo && !demoStarted) setDemoStarted(true);
  if (DemoScope && (demoStarted || enteringDemo))
    return (
      <Suspense
        fallback={
          <p role="status" className="site-container py-10">
            Đang tải bản xem HM3…
          </p>
        }
      >
        <DemoScope>{(demo) => <RouteTree demo={demo} />}</DemoScope>
      </Suspense>
    );
  return <RouteTree />;
}

function RouteTree({ demo }: { demo?: Hm3DemoComposition }) {
  const sessionHeader = useSessionHeader();
  const headerProps = {
    ...sessionHeader,
    loginTo: paths.login,
    ...demo?.header,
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
      <Route
        element={
          <AuthLayout {...headerProps} navigation={publicNavigation} />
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
          <SiteLayout {...headerProps} navigation={publicNavigation} />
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
      {routeContracts
        .filter((contract) => contract.hm === "HM3")
        .map((contract) => (
          <Route
            key={contract.path}
            path={contract.path}
            element={
              <Suspense
                fallback={
                  <p role="status" className="site-container py-10">
                    Đang tải khu vực quản lý…
                  </p>
                }
              >
                {demo?.hm3 ?? <Hm3Route />}
              </Suspense>
            }
          />
        ))}
      <Route
        element={
          <SiteLayout
            {...headerProps}
            surface
            navigation={publicNavigation}
          />
        }
      >
        {routeContracts
          .filter(
            (route) => route.group === "coordinator" && route.hm !== "HM3",
          )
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
