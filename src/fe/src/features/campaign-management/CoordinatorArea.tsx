import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import { ResourceState } from "@/components/shared/ResourceState";
import { ApiError } from "@/services/http/client";
import { paths } from "@/routes/paths";
import type { ManagementAccess } from "./management-access";

/** Khung chung cho màn vận hành HM7/HM9/HM10: chặn theo quyền đã tải, BE vẫn kiểm lại mỗi request. */
export function CoordinatorArea({
  ready,
  access,
  header,
  children,
}: {
  ready: boolean;
  access: Pick<ManagementAccess, "state">;
  header?: SiteHeaderProps;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  let body = children;
  if (!ready)
    body = (
      <ResourceState
        status="error"
        message="Khu vực này chưa sẵn sàng. Vui lòng quay lại sau."
      />
    );
  else if (access.state === "checking")
    body = <ResourceState status="loading" />;
  else if (access.state !== "ready")
    body = (
      <ResourceState
        status="forbidden"
        message={
          access.state === "expired"
            ? "Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại."
            : "Bạn chưa được cấp quyền vào khu vực này."
        }
        onBack={() => navigate(paths.home)}
      />
    );
  return (
    <SiteLayout surface {...header}>
      {body}
    </SiteLayout>
  );
}

/** Lỗi tải dữ liệu dùng chung: phân biệt trái quyền, không tìm thấy và lỗi mạng. */
export function ApiLoadError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  if (error instanceof ApiError && error.status === 404)
    return (
      <ResourceState
        status="error"
        message={
          error.serverMessage ??
          "Không tìm thấy dữ liệu hoặc bạn không có quyền xem."
        }
      />
    );
  if (
    error instanceof ApiError &&
    (error.status === 401 || error.status === 403)
  )
    return (
      <ResourceState
        status="forbidden"
        message={error.serverMessage ?? "Bạn không có quyền xem dữ liệu này."}
      />
    );
  return (
    <ResourceState
      status="error"
      message={
        error instanceof ApiError
          ? (error.serverMessage ?? error.message)
          : error instanceof Error
            ? error.message
            : "Chưa tải được dữ liệu."
      }
      onRetry={onRetry}
    />
  );
}
