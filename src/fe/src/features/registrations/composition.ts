import type {
  RegistrationService,
  RegistrationSession,
} from "@/services/registrations/contracts";
import { RegistrationError } from "@/services/registrations/contracts";

/** Mapping HM1 projection; không tự cấp quyền hoặc chuyển đổi ID tài khoản. */
export function registrationSessionFromAuth(value: {
  status: string;
  profile?: { id: string; fullName: string } | null;
}): RegistrationSession {
  if (value.status === "active")
    return value.profile?.id
      ? {
          status: "active",
          account: {
            id: value.profile.id,
            displayName: value.profile.fullName,
          },
        }
      : { status: "error" };
  if (
    ["checking", "guest", "inactive", "expired", "forbidden", "error"].includes(
      value.status,
    )
  )
    return {
      status: value.status as Exclude<RegistrationSession["status"], "active">,
    };
  return { status: "error" };
}
const unavailable = async (): Promise<never> => {
  throw new RegistrationError(
    "UNCONFIGURED",
    "Chưa kết nối API đăng ký ca. Không có yêu cầu nào được gửi.",
  );
};
export const unconfiguredRegistrationService: RegistrationService = {
  mode: "unconfigured",
  getShift: unavailable,
  execute: unavailable,
  check: unavailable,
};
