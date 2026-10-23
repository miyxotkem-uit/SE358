import type { CommandIdentity } from "../../contracts/ports.ts";
import { ApiError, type ApiClient } from "../http/client.ts";
import {
  PermissionError,
  type AdministrationSnapshot,
  type AssignmentDTO,
  type ManagedAccountDTO,
  type PermissionCapabilities,
  type PermissionCommand,
  type PermissionContext,
  type PermissionOutcome,
  type PermissionService,
} from "./contracts.ts";

function row(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Sai object DTO.");
  return value as Record<string, unknown>;
}
function string(value: unknown): string {
  if (typeof value !== "string" || !value) throw new Error("Thiếu chuỗi DTO.");
  return value;
}
function boolean(value: unknown): boolean {
  if (typeof value !== "boolean") throw new Error("Sai capability.");
  return value;
}
function array<T>(value: unknown, decode: (item: unknown) => T): T[] {
  if (!Array.isArray(value)) throw new Error("Sai danh sách DTO.");
  return value.map(decode);
}
function account(value: unknown): ManagedAccountDTO {
  const item = row(value);
  if (
    !["VOLUNTEER", "COORDINATOR", "PRIMARY_COORDINATOR"].includes(
      string(item.role),
    ) ||
    !["ACTIVE", "INACTIVE"].includes(string(item.status))
  )
    throw new Error("Sai enum tài khoản.");
  return {
    id: string(item.id),
    fullName: string(item.fullName),
    email: string(item.email),
    role: item.role as ManagedAccountDTO["role"],
    status: item.status as ManagedAccountDTO["status"],
  };
}
function capabilities(value: unknown): PermissionCapabilities {
  const item = row(value);
  return {
    viewAdministration: boolean(item.viewAdministration),
    changeRoles: boolean(item.changeRoles),
    changeAccountStatus: boolean(item.changeAccountStatus),
    createCampaign: boolean(item.createCampaign),
    assignmentCampaignIds: array(item.assignmentCampaignIds, string),
    managedCampaignIds: array(item.managedCampaignIds, string),
  };
}
export function decodePermissionContext(value: unknown): PermissionContext {
  const item = row(value);
  const who = row(item.account);
  if (
    !["VOLUNTEER", "COORDINATOR", "PRIMARY_COORDINATOR"].includes(
      string(who.role),
    ) ||
    !["ACTIVE", "INACTIVE"].includes(string(who.status))
  )
    throw new Error("Sai enum tài khoản phiên.");
  return {
    account: {
      id: string(who.id),
      fullName: string(who.fullName),
      role: who.role as ManagedAccountDTO["role"],
      status: who.status as ManagedAccountDTO["status"],
    },
    capabilities: capabilities(item.capabilities),
  };
}
export function decodeAdministration(value: unknown): AdministrationSnapshot {
  const item = row(value);
  if (
    !Number.isInteger(item.activePrimaryCount) ||
    Number(item.activePrimaryCount) < 0
  )
    throw new Error("Sai số tài khoản chính.");
  return {
    revision: string(item.revision),
    accounts: array(item.accounts, account),
    campaigns: array(item.campaigns, (value) => {
      const choice = row(value);
      return { id: string(choice.id), title: string(choice.title) };
    }),
    assignments: array(item.assignments, (value): AssignmentDTO => {
      const assignment = row(value);
      return {
        id: string(assignment.id),
        campaignId: string(assignment.campaignId),
        coordinatorId: string(assignment.coordinatorId),
      };
    }),
    activePrimaryCount: Number(item.activePrimaryCount),
  };
}
export function decodePermissionOutcome(value: unknown): PermissionOutcome {
  const item = row(value);
  if (item.status === "confirmed")
    return {
      status: "confirmed",
      snapshot: { revision: string(row(item.snapshot).revision) },
    };
  if (item.status === "rejected")
    return {
      status: "rejected",
      code: string(item.code),
      message: string(item.message),
    };
  if (item.status === "pending" || item.status === "unknown")
    return {
      status: item.status,
      operationId:
        item.operationId === undefined ? undefined : string(item.operationId),
    };
  throw new Error("Thiếu kết quả xác nhận command.");
}

/** HM2 HTTP contract implemented by PermissionController in Spring Boot. */
export function createHttpPermissionService(
  client: ApiClient,
  endpoints = {
    context: "coordinator/permissions/context",
    administration: "coordinator/permissions/snapshot",
    operation: (key: string) =>
      `coordinator/permission-operations/${encodeURIComponent(key)}`,
  },
): PermissionService {
  async function load<T>(path: string, decode: (value: unknown) => T) {
    try {
      return await client.request(path, decode);
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 401 || error.status === 403)
      )
        throw new PermissionError(
          error.status === 401
            ? "UNAUTHENTICATED"
            : error.code === "ACCOUNT_INACTIVE"
              ? "INACTIVE"
              : "FORBIDDEN",
          error.status === 401
            ? "Phiên đã hết hạn. Vui lòng đăng nhập lại."
            : "Bạn không được cấp quyền truy cập.",
        );
      throw error;
    }
  }
  return {
    mode: "http",
    getContext: () => load(endpoints.context, decodePermissionContext),
    getAdministration: () =>
      load(endpoints.administration, decodeAdministration),
    async execute(command: CommandIdentity<PermissionCommand>) {
      const payload = command.payload;
      const version = { expectedRevision: payload.expectedRevision };
      const id = (value: string) => encodeURIComponent(value);
      const request =
        payload.type === "change-role"
          ? {
              path: `coordinator/users/${id(payload.accountId)}/role`,
              body: { role: payload.role, ...version },
            }
          : payload.type === "change-status"
            ? {
                path: `coordinator/users/${id(payload.accountId)}/status`,
                body: { status: payload.status, ...version },
              }
            : payload.type === "assign"
              ? {
                  path: `coordinator/campaigns/${id(payload.campaignId)}/assignments`,
                  body: { coordinatorId: payload.coordinatorId, ...version },
                }
              : {
                  path: `coordinator/assignments/${id(payload.assignmentId)}/revoke`,
                  body: version,
                };
      try {
        return await client.request(request.path, decodePermissionOutcome, {
          method: "POST",
          body: request.body,
          idempotencyKey: command.idempotencyKey,
        });
      } catch (error) {
        if (
          error instanceof ApiError &&
          error.kind === "http" &&
          [400, 401, 403, 404, 409, 422].includes(error.status ?? 0)
        )
          return {
            status: "rejected",
            code:
              error.code ??
              (error.status === 409
                ? "STALE"
                : error.status === 403
                  ? "FORBIDDEN"
                  : `HTTP_${error.status}`),
            message:
              error.status === 409
                ? "Dữ liệu đã thay đổi. Tải lại trước khi xác nhận."
                : "Máy chủ đã từ chối thao tác. Kiểm tra phiên và quyền truy cập.",
          };
        // Timeout/decode/5xx có thể xảy ra sau commit; không coi là rejected hoặc retry tự động.
        return { status: "unknown", operationId: command.idempotencyKey };
      }
    },
    check: (command) =>
      load(
        endpoints.operation(command.idempotencyKey),
        decodePermissionOutcome,
      ),
  };
}
