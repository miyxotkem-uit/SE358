import { createContext, useContext } from "react";
import type {
  PermissionContext as AccessContext,
  PermissionService,
  PermissionSession,
} from "@/services/permissions/contracts";

export type PermissionLoad =
  | { status: "checking" }
  | { status: "guest" | "inactive" | "expired" | "forbidden" }
  | { status: "error"; message: string }
  | { status: "ready"; context: AccessContext };
export const PermissionContext = createContext<{
  session: PermissionSession;
  access: PermissionLoad;
  service: PermissionService;
  refresh(): Promise<void>;
  logout(): void;
} | null>(null);
export function usePermissions() {
  const value = useContext(PermissionContext);
  if (!value)
    throw new Error("Cần inject PermissionProvider ở composition root.");
  return value;
}
