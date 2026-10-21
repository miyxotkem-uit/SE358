import { lazy, Suspense } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import AuthLayout from "@/components/layout/AuthLayout";
import { paths } from "./paths";
import { routeContracts } from "./route-contract";
import { RoutePlaceholder } from "./RoutePlaceholder";

const FoundationPage = import.meta.env.DEV
  ? lazy(() => import("@/dev/FoundationPage"))
  : null;
const publicNavigation = [
  { id: "home", label: "Trang chủ", to: paths.home, end: true },
  { id: "campaigns", label: "Chiến dịch", to: paths.campaigns },
];

export function AppRoutes() {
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
              element={<RoutePlaceholder contract={contract} />}
            />
          ))}
      </Route>
      <Route
        element={
          <SiteLayout navigation={publicNavigation} loginTo={paths.login} />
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
            surface
            navigation={publicNavigation}
            loginTo={paths.login}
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
