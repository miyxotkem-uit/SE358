import { lazy, Suspense, useState } from "react";
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import AuthLayout from "@/components/layout/AuthLayout";
import { paths, shiftRegistrationPath } from "./paths";
import { routeContracts } from "./route-contract";
import { RoutePlaceholder } from "./RoutePlaceholder";
import "@/features/campaign-management/hm3/navigation-guard";
import type { Hm3DemoComposition } from "@/features/campaign-management/hm3/demo/Hm3DemoScope";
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
const RegistrationPage = lazy(
  () => import("@/features/registrations/RegistrationPage"),
);
const useMock = import.meta.env.VITE_USE_MOCK === "true";
const PublicDemoScope =
  useMock && import.meta.env.DEV
    ? lazy(() => import("@/features/campaigns/demo/PublicDemoScope"))
    : null;

const Hm3DemoScope =
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCK !== "false"
    ? lazy(() => import("@/features/campaign-management/hm3/demo/Hm3DemoScope"))
    : null;

const FoundationPage = import.meta.env.DEV
  ? lazy(() => import("@/dev/FoundationPage"))
  : null;

const PermissionsPage = lazy(
  () => import("@/features/permissions/PermissionsPage"),
);
const Hm3Route = lazy(
  () => import("@/features/campaign-management/hm3/Hm3Route"),
);
const Hm4Route = lazy(
  () => import("@/features/campaign-management/hm4/Hm4Route"),
);

export function AppRoutes() {
  const { pathname } = useLocation();
  const [demoStarted, setDemoStarted] = useState(false);
  const enteringHm3Demo =
    pathname === paths.coordinator ||
    pathname === paths.coordinatorCampaigns ||
    pathname.startsWith(paths.coordinatorCampaigns + "/");
  if (Hm3DemoScope && enteringHm3Demo && !demoStarted) setDemoStarted(true);

  const renderTree = (publicDemo?: PublicDemoComposition) => {
    if (Hm3DemoScope && (demoStarted || enteringHm3Demo)) {
      return (
        <Suspense
          fallback={
            <p role="status" className="site-container py-10">
              Đang tải bản xem HM3…
            </p>
          }
        >
          <Hm3DemoScope>
            {(hm3Demo) => (
              <RouteTree publicDemo={publicDemo} hm3Demo={hm3Demo} />
            )}
          </Hm3DemoScope>
        </Suspense>
      );
    }
    return <RouteTree publicDemo={publicDemo} />;
  };

  if (PublicDemoScope) {
    return (
      <Suspense
        fallback={
          <p role="status" className="site-container py-10">
            Đang tải tra cứu công khai…
          </p>
        }
      >
        <PublicDemoScope>
          {(publicDemo) => renderTree(publicDemo)}
        </PublicDemoScope>
      </Suspense>
    );
  }
  return renderTree();
}

const defaultCatalogService = createHttpCatalogService();

function RouteTree({
  publicDemo,
  hm3Demo,
}: {
  publicDemo?: PublicDemoComposition;
  hm3Demo?: Hm3DemoComposition;
}) {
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
    ...(hm3Demo?.header ?? publicDemo?.header),
  };

  const defaultDependencies = {
    service: defaultCatalogService,
    header: headerProps,
    onSelectShift: async (selected: {
      campaignId: string;
      shiftId: string;
    }) => {
      const target = shiftRegistrationPath(
        selected.campaignId,
        selected.shiftId,
      );
      if (headerProps.session?.status === "active") {
        navigate(target);
      } else {
        navigate(`${paths.login}?returnTo=${encodeURIComponent(target)}`);
      }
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
          <AuthLayout
            {...headerProps}
            navigation={headerProps.navigation ?? publicNavigation}
          />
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
                  dependencies={publicDemo?.dependencies ?? defaultDependencies}
                  previewControls={publicDemo?.controls}
                  headerProps={headerProps}
                />
              </Suspense>
            }
          />
        ))}
      <Route
        element={
          <SiteLayout
            {...headerProps}
            navigation={headerProps.navigation ?? publicNavigation}
          />
        }
      >
        {routeContracts
          .filter((route) => route.group === "public" && route.hm !== "HM5")
          .map((contract) => (
            <Route
              key={contract.path}
              path={contract.path}
              element={
                contract.path === paths.shiftRegistration ? (
                  <Suspense
                    fallback={<p role="status">Đang tải đăng ký ca…</p>}
                  >
                    <RegistrationPage />
                  </Suspense>
                ) : (
                  <>
                    {publicDemo?.handoffNotice}
                    <RoutePlaceholder contract={contract} />
                  </>
                )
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
                {hm3Demo?.hm3 ?? <Hm3Route />}
              </Suspense>
            }
          />
        ))}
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
                    Đang tải khu vực quản lý ca…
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
            navigation={headerProps.navigation ?? publicNavigation}
          />
        }
      >
        {routeContracts
          .filter(
            (route) =>
              route.group === "coordinator" &&
              route.hm !== "HM3" &&
              route.hm !== "HM4",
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
