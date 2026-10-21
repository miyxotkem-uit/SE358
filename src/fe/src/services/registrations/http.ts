import { ApiError, type ApiClient } from "../http/client.ts";
import {
  RegistrationError,
  type RegistrationCommand,
  type RegistrationOutcome,
  type RegistrationService,
} from "./contracts.ts";
import {
  decodeRegistrationOutcome,
  decodeRegistrationShift,
} from "./decode.ts";

/** Endpoint tạm; BE cần duyệt wire contract và gắn token bằng ApiClient của host. */
export function createHttpRegistrationService(
  client: ApiClient,
): RegistrationService {
  async function outcome(
    command: RegistrationCommand,
    check: boolean,
  ): Promise<RegistrationOutcome> {
    const base = `registrations`;
    try {
      const result = await client.request(
        check
          ? `${base}/operations/${encodeURIComponent(command.idempotencyKey)}`
          : base,
        decodeRegistrationOutcome,
        check
          ? {}
          : {
              method: "POST",
              idempotencyKey: command.idempotencyKey,
              body: {
                campaignId: command.payload.campaignId,
                shiftId: command.payload.shiftId,
              },
            },
      );
      if (
        result.status === "confirmed" &&
        (result.snapshot.registration.shiftId !== command.payload.shiftId ||
          result.snapshot.registration.campaignId !==
            command.payload.campaignId)
      )
        return { status: "unknown" };
      return result;
    } catch (error) {
      if (error instanceof ApiError && error.kind === "http") {
        if (check) {
          if (error.status === 401 || error.status === 403)
            throw new RegistrationError(
              error.status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN",
              "Cần đăng nhập lại bằng tài khoản đã gửi yêu cầu để kiểm tra kết quả.",
            );
          return { status: "unknown" };
        }
        if ([400, 401, 403, 404, 409, 422].includes(error.status ?? 0))
          return {
            status: "rejected",
            code:
              error.status === 409
                ? "CONFLICT"
                : error.status === 401
                  ? "UNAUTHENTICATED"
                  : error.status === 403
                    ? "FORBIDDEN"
                    : "REJECTED",
            message: `Máy chủ từ chối đăng ký (${error.status}). Đăng ký chưa được xác nhận; tải lại điều kiện của ca.`,
          };
      }
      // Timeout, 5xx, abort, response lỗi: không tự suy ra command chưa được áp dụng.
      return { status: "unknown" };
    }
  }
  return {
    mode: "http",
    async getShift(selection) {
      const result = await client.request(
        `public/campaigns/${encodeURIComponent(selection.campaignId)}/shifts/${encodeURIComponent(selection.shiftId)}/registration`,
        decodeRegistrationShift,
      );
      if (
        result.id !== selection.shiftId ||
        result.campaignId !== selection.campaignId
      )
        throw new RegistrationError(
          "NOT_FOUND",
          "Phản hồi không khớp ca đã chọn.",
        );
      return result;
    },
    execute: (command) => outcome(command, false),
    check: (command) => outcome(command, true),
  };
}
