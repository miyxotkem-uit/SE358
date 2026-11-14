import type { PermissionLoad } from "@/features/permissions/permission-context";
import { safeReturnTo } from "../../lib/navigation.ts";
import { paths } from "../../routes/paths.ts";

/** Khách vào khu điều phối bị chuyển sang đăng nhập; vai trò sai do trang HM3/HM4 chặn bằng `managementAccess`. */
export function managementRedirect(
  access: PermissionLoad,
  location: string,
): string | null {
  if (access.status !== "guest") return null;
  return `${paths.login}?returnTo=${encodeURIComponent(safeReturnTo(location))}`;
}

export interface ManagementAccess {
  principalKey: string;
  state: "ready" | "checking" | "forbidden" | "expired";
  canCreate: boolean;
  listTitle: "Chiến dịch được giao" | "Chiến dịch quản lý";
}

/** Quyền vào HM3/HM4 lấy từ context BE đã xác minh; BE vẫn kiểm lại trên mọi request. */
export function managementAccess(access: PermissionLoad): ManagementAccess {
  const closed = {
    canCreate: false,
    listTitle: "Chiến dịch được giao",
  } as const;
  if (access.status === "checking")
    return { ...closed, principalKey: "checking", state: "checking" };
  if (access.status === "guest" || access.status === "expired")
    return { ...closed, principalKey: access.status, state: "expired" };
  if (access.status !== "ready")
    return { ...closed, principalKey: access.status, state: "forbidden" };
  const { account, capabilities } = access.context;
  const coordinator =
    account.role === "PRIMARY_COORDINATOR" || account.role === "COORDINATOR";
  const allowed = account.status === "ACTIVE" && coordinator;
  return {
    principalKey: `${account.id}:${account.role}`,
    state: allowed ? "ready" : "forbidden",
    canCreate: allowed && capabilities.createCampaign,
    listTitle:
      account.role === "PRIMARY_COORDINATOR"
        ? "Chiến dịch quản lý"
        : "Chiến dịch được giao",
  };
}
