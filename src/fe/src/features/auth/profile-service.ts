import type { ApiClient } from "../../services/http/client.ts";
import type { ProfileDTO } from "./contracts.ts";

export interface ProfilePort {
  getMe(): Promise<ProfileDTO>;
  /** Danh tính do Auth/server xác minh; client chỉ gửi tên hiển thị. */
  onboard(displayName: string): Promise<ProfileDTO>;
}

export function decodeProfile(value: unknown): ProfileDTO {
  if (typeof value !== "object" || !value) throw new Error("Thiếu profile.");
  const row = value as Record<string, unknown>;
  if (
    typeof row.id !== "string" ||
    !row.id ||
    typeof row.email !== "string" ||
    typeof row.fullName !== "string" ||
    !row.fullName.trim() ||
    !(row.phone === null || typeof row.phone === "string") ||
    !["VOLUNTEER", "COORDINATOR", "PRIMARY_COORDINATOR"].includes(
      String(row.role),
    ) ||
    !["ACTIVE", "INACTIVE"].includes(String(row.status))
  )
    throw new Error("Profile chưa đúng hợp đồng.");
  // Whitelist, không đưa các field nội bộ BE mở rộng vào context/UI.
  return {
    id: row.id,
    email: row.email,
    fullName: row.fullName,
    phone: row.phone as string | null,
    role: row.role as ProfileDTO["role"],
    status: row.status as ProfileDTO["status"],
  };
}

/** Spring Boot contract: JWT determines identity; onboarding only changes the display name. */
export function createProfileService(client: ApiClient): ProfilePort {
  return {
    getMe: () => client.request("me", decodeProfile),
    onboard: (displayName) =>
      client.request("me/onboarding", decodeProfile, {
        method: "POST",
        body: { displayName: displayName.trim() },
      }),
  };
}
