import type { PermissionLoad } from "@/features/permissions/permission-context";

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
  return {
    principalKey: `${account.id}:${account.role}`,
    state: account.status === "ACTIVE" && coordinator ? "ready" : "forbidden",
    canCreate: capabilities.createCampaign,
    listTitle:
      account.role === "PRIMARY_COORDINATOR"
        ? "Chiến dịch quản lý"
        : "Chiến dịch được giao",
  };
}
