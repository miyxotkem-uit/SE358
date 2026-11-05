import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ResourceState } from "@/components/shared/ResourceState";
import { paths } from "@/routes/paths";
import { safeReturnTo } from "@/lib/navigation";
import { usePermissions } from "./permission-context";
import { OperationRecovery } from "./OperationRecovery";

export function PermissionGate({ children }: { children: ReactNode }) {
  const { access, refresh } = usePermissions();
  const location = useLocation();
  if (access.status === "checking")
    return (
      <ResourceState
        status="loading"
        message="Đang kiểm tra phiên và quyền truy cập…"
      />
    );
  if (access.status === "error")
    return (
      <ResourceState
        status="error"
        message={access.message}
        onRetry={() => {
          void refresh();
        }}
      />
    );
  if (access.status === "guest" || access.status === "expired")
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-bold">
          {access.status === "expired" ? "Phiên đã hết hạn" : "Cần đăng nhập"}
        </h1>
        <p>Đăng nhập bằng tài khoản có quyền quản trị điều phối.</p>
        <Link
          className="inline-block py-3 font-bold text-brand-strong underline"
          to={`${paths.login}?returnTo=${encodeURIComponent(safeReturnTo(location.pathname + location.search))}`}
        >
          Đăng nhập
        </Link>
      </section>
    );
  if (
    access.status !== "ready" ||
    !access.context.capabilities.viewAdministration
  )
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-bold">
          {access.status === "inactive"
            ? "Tài khoản đã bị tạm khóa"
            : "Không đủ quyền truy cập"}
        </h1>
        <p>
          Phiên hiện tại không có quyền mở Quản trị điều phối. Dữ liệu quản trị
          không hiển thị phía sau thông báo.
        </p>
        <Link
          className="inline-block py-3 font-bold text-brand-strong underline"
          to={
            access.status === "ready" &&
            access.context.capabilities.managedCampaignIds.length
              ? paths.coordinatorCampaigns
              : paths.home
          }
        >
          Quay lại
        </Link>
        <OperationRecovery />
      </section>
    );
  return children;
}
