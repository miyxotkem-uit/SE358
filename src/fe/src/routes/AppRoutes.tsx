import { lazy, Suspense } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import AuthLayout from "@/components/layout/AuthLayout";
import { paths, shiftRegistrationPath } from "./paths";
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
import type { PublicDemoComposition } from "@/features/campaigns/demo/PublicDemoScope";
import { createHttpCatalogService } from "@/features/campaigns/services/http-catalog-service";

const PublicRoute = lazy(() => import("@/features/campaigns/PublicRoute"));
const useMock = import.meta.env.VITE_USE_MOCK === "true";
const PublicDemoScope =
  useMock && import.meta.env.DEV
    ? lazy(() => import("@/features/campaigns/demo/PublicDemoScope"))
    : null;

const FoundationPage = import.meta.env.DEV
  ? lazy(() => import("@/dev/FoundationPage"))
  : null;
const PermissionsPage = lazy(
  () => import("@/features/permissions/PermissionsPage"),
);
const Hm4Route = lazy(
  () => import("@/features/campaign-management/hm4/Hm4Route"),
);

export function AppRoutes() {
  if (PublicDemoScope)
    return (
      <Suspense
        fallback={
          <p role="status" className="site-container py-10">
            Đang tải tra cứu công khai…
          </p>
        }
      >
        <PublicDemoScope>{(demo) => <RouteTree demo={demo} />}</PublicDemoScope>
      </Suspense>
    );
  return <RouteTree />;
}

function RouteTree({ demo }: { demo?: PublicDemoComposition }) {
  const navigate = useNavigate();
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

  const headerProps = {
    ...header,
    loginTo: paths.login,
    ...demo?.header,
  };

  const defaultDependencies = {
    service: createHttpCatalogService(),
    onSelectShift: async (selected: {
      campaignId: string;
      shiftId: string;
    }) => {
      const returnTo = shiftRegistrationPath(
        selected.campaignId,
        selected.shiftId,
      );
      navigate(`${paths.login}?returnTo=${encodeURIComponent(returnTo)}`);
    },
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
      {routeContracts
        .filter((contract) => contract.hm === "HM5")
        .map((contract) => (
          <Route
            key={contract.path}
            path={contract.path}
            element={
              <Suspense
                fallback={
                  <p role="status" className="site-container py-10">
                    Đang tải trang…
                  </p>
                }
              >
                <PublicRoute
                  dependencies={demo?.dependencies ?? defaultDependencies}
                  previewControls={demo?.controls}
                />
              </Suspense>
            }
          />
        ))}
      <Route
        element={
          <SiteLayout {...headerProps} navigation={publicNavigation} />
        }
      >
        {routeContracts
          .filter((route) => route.group === "public" && route.hm !== "HM5")
          .map((contract) => (
            <Route
              key={contract.path}
              path={contract.path}
              element={
                <>
                  {demo?.handoffNotice}
                  <RoutePlaceholder contract={contract} />
                </>
              }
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
        .filter((contract) => contract.hm === "HM4")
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
                <Hm4Route />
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
            (route) => route.group === "coordinator" && route.hm !== "HM4",
          )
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
