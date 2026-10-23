import { lazy, Suspense } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import AuthLayout from "@/components/layout/AuthLayout";
import { paths, shiftRegistrationPath } from "./paths";
import { routeContracts } from "./route-contract";
import { RoutePlaceholder } from "./RoutePlaceholder";
import type { PublicDemoComposition } from "@/features/campaigns/demo/PublicDemoScope";
import { createHttpCatalogService } from "@/features/campaigns/services/http-catalog-service";

const PublicRoute = lazy(() => import("@/features/campaigns/PublicRoute"));
const useMock = import.meta.env.VITE_USE_MOCK === "true";
const PublicDemoScope = useMock && import.meta.env.DEV
  ? lazy(() => import("@/features/campaigns/demo/PublicDemoScope"))
  : null;

const FoundationPage = import.meta.env.DEV
  ? lazy(() => import("@/dev/FoundationPage"))
  : null;
const publicNavigation = [
  { id: "home", label: "Trang chủ", to: paths.home, end: true },
  { id: "campaigns", label: "Chiến dịch", to: paths.campaigns },
];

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
  const defaultDependencies = {
    service: createHttpCatalogService(),
    onSelectShift: async (selected: { campaignId: string; shiftId: string }) => {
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
      <Route element={<AuthLayout />}>
        {routeContracts
          .filter((route) => route.group === "auth")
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
      </Route>
      {routeContracts
        .filter((route) => route.hm === "HM5")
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
          <SiteLayout
            navigation={publicNavigation}
            loginTo={paths.login}
            {...demo?.header}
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
      <Route
        element={
          <SiteLayout
            surface
            navigation={publicNavigation}
            loginTo={paths.login}
            {...demo?.header}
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
