import { lazy, Suspense, useMemo, useState, type ReactNode } from "react";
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
import "@/features/campaign-management/hm4/navigation-guard";
import type { Hm3DemoComposition } from "@/features/campaign-management/hm3/demo/Hm3DemoScope";
import { useSessionHeader } from "@/features/auth/use-session-header";
import { PermissionGate } from "@/features/permissions/PermissionGate";
import { usePermissionHeader } from "@/features/permissions/use-permission-header";
import { usePermissions } from "@/features/permissions/permission-context";
import {
  managementAccess,
  managementRedirect,
} from "@/features/campaign-management/management-access";
import type { Hm3Service } from "@/features/campaign-management/hm3/contracts";
import type { Hm4Service } from "@/features/campaign-management/hm4/contracts";
import type { OperationsServices } from "@/features/campaign-management/operations";
import type { ScheduleService } from "@/services/schedule/contracts";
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
  useMock && import.meta.env.DEV
    ? lazy(() => import("@/features/campaign-management/hm3/demo/Hm3DemoScope"))
    : null;

const Hm4DemoScope =
  useMock && import.meta.env.DEV
    ? lazy(() => import("@/features/campaign-management/hm4/demo/Hm4DemoScope"))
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
const OperationsRoute = lazy(
  () => import("@/features/campaign-management/OperationsRoute"),
);
const RegistrationListPage = lazy(
  () => import("@/features/campaign-management/hm7/RegistrationListPage"),
);
const AttendancePage = lazy(
  () => import("@/features/campaign-management/hm9/AttendancePage"),
);
const ReportPage = lazy(
  () => import("@/features/campaign-management/hm10/ReportPage"),
);
const PublicReportRoute = lazy(
  () => import("@/features/campaign-management/hm10/PublicReportPage"),
);
const MySchedulePage = lazy(
  () => import("@/features/schedule/MySchedulePage"),
);

export function AppRoutes({
  campaignManagement = null,
  shiftManagement = null,
  operations = null,
  schedule = null,
}: {
  campaignManagement?: Hm3Service | null;
  shiftManagement?: Hm4Service | null;
  operations?: OperationsServices | null;
  schedule?: ScheduleService | null;
} = {}) {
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
              <RouteTree
                publicDemo={publicDemo}
                hm3Demo={hm3Demo}
                campaignManagement={campaignManagement}
                shiftManagement={shiftManagement}
                operations={operations}
                schedule={schedule}
              />
            )}
          </Hm3DemoScope>
        </Suspense>
      );
    }
    return (
      <RouteTree
        publicDemo={publicDemo}
        campaignManagement={campaignManagement}
        shiftManagement={shiftManagement}
        operations={operations}
        schedule={schedule}
      />
    );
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

/** Khách vào khu quản lý được chuyển sang đăng nhập; quyền thật do BE kiểm lại. */
function ManagementGuard({ children }: { children: ReactNode }) {
  const { access } = usePermissions();
  const { pathname, search } = useLocation();
  const redirect = managementRedirect(access, pathname + search);
  if (redirect) return <Navigate replace to={redirect} />;
  return children;
}

function RouteTree({
  publicDemo,
  hm3Demo,
  campaignManagement,
  shiftManagement,
  operations,
  schedule,
}: {
  publicDemo?: PublicDemoComposition;
  hm3Demo?: Hm3DemoComposition;
  campaignManagement: Hm3Service | null;
  shiftManagement: Hm4Service | null;
  operations: OperationsServices | null;
  schedule: ScheduleService | null;
}) {
  const navigate = useNavigate();
  const sessionHeader = useSessionHeader();
  const permissionHeader = usePermissionHeader();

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

  const publicNavigation = useMemo(() => {
    const base = permissionHeader.navigation;
    if (
      header.session.status === "active" &&
      !base.some((item) => item.to === paths.mySchedule)
    ) {
      return [
        ...base,
        { id: "my-schedule", label: "Lịch cá nhân", to: paths.mySchedule },
      ];
    }
    return base;
  }, [permissionHeader.navigation, header.session.status]);

  const demoHeader = hm3Demo?.header
    ? hm3Demo.header
    : header.session.status === "active"
      ? undefined
      : publicDemo?.header;

  const baseHeaderProps = {
    ...header,
    loginTo: paths.login,
    ...demoHeader,
  };
  const headerProps = {
    ...baseHeaderProps,
    scheduleTo:
      baseHeaderProps.session?.status === "active"
        ? paths.mySchedule
        : undefined,
  };
  const managementHeader = {
    ...headerProps,
    coordinatorBrand: true,
    navigation: headerProps.navigation ?? publicNavigation,
  };
  const { access } = usePermissions();
  const management = useMemo(() => managementAccess(access), [access]);
  const hm3Dependencies = useMemo(
    () =>
      campaignManagement
        ? {
            service: campaignManagement,
            listTitle: management.listTitle,
            access: {
              principalKey: management.principalKey,
              state: management.state,
              canCreate: management.canCreate,
            },
            shiftsAvailable: true,
            shiftService: shiftManagement ?? undefined,
          }
        : undefined,
    [campaignManagement, shiftManagement, management],
  );
  const hm4Dependencies = useMemo(
    () =>
      shiftManagement
        ? {
            service: shiftManagement,
            access: {
              principalKey: management.principalKey,
              state: management.state,
            },
            hm3Available: true,
          }
        : undefined,
    [shiftManagement, management],
  );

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
                  headerProps={{
                    ...headerProps,
                    navigation: headerProps.navigation ?? publicNavigation,
                  }}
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
                ) : contract.path === paths.campaignReportPublic ? (
                  <Suspense fallback={<p role="status">Đang tải báo cáo…</p>}>
                    <PublicReportRoute />
                  </Suspense>
                ) : contract.path === paths.mySchedule ? (
                  <Suspense
                    fallback={<p role="status">Đang tải lịch cá nhân…</p>}
                  >
                    <MySchedulePage service={schedule} />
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
                {hm3Demo?.hm3 ?? (
                  <ManagementGuard>
                    <Hm3Route
                      dependencies={hm3Dependencies}
                      header={managementHeader}
                    />
                  </ManagementGuard>
                )}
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
                {hm3Demo?.hm4 ??
                  (Hm4DemoScope ? (
                    <Hm4DemoScope>{(hm4Demo) => hm4Demo.hm4}</Hm4DemoScope>
                  ) : (
                    <ManagementGuard>
                      <Hm4Route
                        dependencies={hm4Dependencies}
                        header={managementHeader}
                      />
                    </ManagementGuard>
                  ))}
              </Suspense>
            }
          />
        ))}
      <Route
        path={paths.coordinatorRegistrations}
        element={
          <Suspense
            fallback={
              <p role="status" className="site-container py-10">
                Đang tải danh sách đăng ký…
              </p>
            }
          >
            <OperationsRoute
              services={operations}
              access={management}
              header={managementHeader}
              render={(services) => (
                <RegistrationListPage service={services.registrations} />
              )}
            />
          </Suspense>
        }
      />
      <Route
        path={paths.shiftAttendance}
        element={
          <Suspense
            fallback={
              <p role="status" className="site-container py-10">
                Đang tải điểm danh…
              </p>
            }
          >
            <OperationsRoute
              services={operations}
              access={management}
              header={managementHeader}
              render={(services) => (
                <AttendancePage service={services.attendance} />
              )}
            />
          </Suspense>
        }
      />
      <Route
        path={paths.campaignReport}
        element={
          <Suspense
            fallback={
              <p role="status" className="site-container py-10">
                Đang tải báo cáo…
              </p>
            }
          >
            <OperationsRoute
              services={operations}
              access={management}
              header={managementHeader}
              render={(services) => <ReportPage service={services.reports} />}
            />
          </Suspense>
        }
      />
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
              route.hm !== "HM4" &&
              route.hm !== "HM7" &&
              route.hm !== "HM9" &&
              route.hm !== "HM10",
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
