import type {
  PermissionService,
  PermissionSession,
} from "@/services/permissions/contracts";
import { PermissionError } from "@/services/permissions/contracts";

export const guestPermissionSession: PermissionSession = { status: "guest" };
const missing = async (): Promise<never> => {
  throw new PermissionError(
    "UNAUTHENTICATED",
    "Chưa ghép adapter Auth/capability. Cần session HM1 và dịch vụ quyền do BE cung cấp.",
  );
};
export const unconfiguredPermissionService: PermissionService = {
  mode: "http",
  getContext: missing,
  getAdministration: missing,
  execute: missing,
  check: missing,
};

/** Nhận trực tiếp snapshot từ useVolunteerSession của HM1 khi ghép, không tạo phiên mới. */
export function permissionSessionFromAuth(session: {
  status: string;
  profile?: { id: string };
}): PermissionSession {
  if (session.status === "active" && session.profile?.id)
    return { status: "active", accountId: session.profile.id };
  if (
    ["checking", "guest", "inactive", "expired", "forbidden", "error"].includes(
      session.status,
    )
  )
    return {
      status: session.status as Exclude<PermissionSession["status"], "active">,
    };
  return { status: "error" };
}
