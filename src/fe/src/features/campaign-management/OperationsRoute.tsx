import { use, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import { usePermissions } from "@/features/permissions/permission-context";
import { CoordinatorArea } from "./CoordinatorArea";
import { managementRedirect, type ManagementAccess } from "./management-access";
import type { OperationsServices } from "./operations";

const demo =
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === "true"
    ? import("./operations-demo")
    : null;

/** Router inject service HTTP; chỉ khi dev bật VITE_USE_MOCK mới dùng bản demo trong bộ nhớ. */
export default function OperationsRoute({
  services,
  access,
  header,
  render,
}: {
  services: OperationsServices | null;
  access: Pick<ManagementAccess, "state">;
  header?: SiteHeaderProps;
  render: (services: OperationsServices) => ReactNode;
}) {
  const { access: load } = usePermissions();
  const { pathname, search } = useLocation();
  const demoServices = !services && demo ? use(demo).operationsDemo : null;
  const active = services ?? demoServices;
  if (services) {
    const redirect = managementRedirect(load, pathname + search);
    if (redirect) return <Navigate replace to={redirect} />;
  }
  return (
    <CoordinatorArea
      ready={!!active}
      access={services ? access : { state: "ready" }}
      header={header}
    >
      {active && render(active)}
    </CoordinatorArea>
  );
}
