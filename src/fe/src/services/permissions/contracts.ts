import type { CommandIdentity, CommandOutcome } from "../../contracts/ports.ts";

/** Projection quản trị; không tạo bản sao ProfileDTO/AuthPort của HM1. */
export interface ManagedAccountDTO {
  id: string;
  fullName: string;
  email: string;
  role: "VOLUNTEER" | "COORDINATOR" | "PRIMARY_COORDINATOR";
  status: "ACTIVE" | "INACTIVE";
}
export type AccountRole = ManagedAccountDTO["role"];
export type AccountStatus = ManagedAccountDTO["status"];
export const roleLabels: Record<AccountRole, string> = {
  VOLUNTEER: "Tình nguyện viên",
  COORDINATOR: "Điều phối viên",
  PRIMARY_COORDINATOR: "Điều phối viên chính",
};

export interface AssignmentDTO {
  id: string;
  campaignId: string;
  coordinatorId: string;
}
export interface CampaignChoice {
  id: string;
  title: string;
}
export interface PermissionCapabilities {
  viewAdministration: boolean;
  changeRoles: boolean;
  changeAccountStatus: boolean;
  assignmentCampaignIds: readonly string[];
  managedCampaignIds: readonly string[];
  createCampaign: boolean;
}
export interface PermissionContext {
  account: Pick<ManagedAccountDTO, "id" | "fullName" | "role" | "status">;
  capabilities: PermissionCapabilities;
}
/** Host inject từ HM1; chỉ là projection của session, không phải store Auth mới. */
export type PermissionSession =
  | { status: "active"; accountId: string }
  | {
      status:
        "checking" | "guest" | "inactive" | "expired" | "forbidden" | "error";
    };

export interface AdministrationSnapshot {
  /** Revision của snapshot mock/đề xuất API, không phải cột version có sẵn trong schema. */
  revision: string;
  accounts: readonly ManagedAccountDTO[];
  campaigns: readonly CampaignChoice[];
  assignments: readonly AssignmentDTO[];
  activePrimaryCount: number;
}
export type PermissionCommand =
  | {
      type: "change-role";
      accountId: string;
      role: AccountRole;
      expectedRevision: string;
    }
  | {
      type: "change-status";
      accountId: string;
      status: AccountStatus;
      expectedRevision: string;
    }
  | {
      type: "assign";
      campaignId: string;
      coordinatorId: string;
      expectedRevision: string;
    }
  | {
      type: "revoke";
      campaignId: string;
      assignmentId: string;
      expectedRevision: string;
    };

export type PermissionOutcome = CommandOutcome<{ revision: string }>;
export interface PermissionService {
  readonly mode: "mock" | "http";
  getContext(): Promise<PermissionContext>;
  getAdministration(): Promise<AdministrationSnapshot>;
  execute(
    command: CommandIdentity<PermissionCommand>,
  ): Promise<PermissionOutcome>;
  check(
    command: CommandIdentity<PermissionCommand>,
  ): Promise<PermissionOutcome>;
  subscribe?(listener: () => void): () => void;
}

export class PermissionError extends Error {
  code:
    | "UNAUTHENTICATED"
    | "FORBIDDEN"
    | "INACTIVE"
    | "NOT_FOUND"
    | "STALE"
    | "LAST_PRIMARY"
    | "INVALID"
    | "DUPLICATE"
    | "NETWORK";
  constructor(code: PermissionError["code"], message: string) {
    super(message);
    this.name = "PermissionError";
    this.code = code;
  }
}
export function permissionMessage(error: unknown): string {
  return error instanceof PermissionError
    ? error.message
    : "Chưa tải được dữ liệu quyền. Vui lòng thử lại.";
}

export function protectsLastPrimary(
  account: ManagedAccountDTO,
  count: number,
): boolean {
  return (
    account.role === "PRIMARY_COORDINATOR" &&
    account.status === "ACTIVE" &&
    count <= 1
  );
}
