import { ApiError, type ApiClient } from "../http/client.ts";
import {
  scheduleErrorMessage,
  type CancelReceipt,
  type ScheduleActionOutcome,
  type ScheduleService,
  type TransferReceipt,
} from "./contracts.ts";
import {
  decodeCampaignShifts,
  decodeCancelReceipt,
  decodeMyRegistrations,
  decodeTransferReceipt,
} from "./decode.ts";

function mapMutationError<Receipt>(
  error: unknown,
  unknownMessage: string,
): ScheduleActionOutcome<Receipt> {
  if (
    error instanceof ApiError &&
    error.kind === "http" &&
    [400, 401, 403, 404, 409, 422].includes(error.status ?? 0)
  ) {
    const code =
      error.code ??
      (error.status === 404
        ? "NOT_FOUND"
        : error.status === 401
          ? "UNAUTHENTICATED"
          : error.status === 403
            ? "FORBIDDEN"
            : error.status === 409
              ? "CONFLICT"
              : "VALIDATION_ERROR");
    return {
      status: "rejected",
      httpStatus: error.status!,
      code,
      message: scheduleErrorMessage(code, error.serverMessage, error.status),
    };
  }
  return { status: "unknown", message: unknownMessage };
}

/** Kết nối BE-HM8 (ParticipationController): Bearer JWT + Idempotency-Key qua ApiClient. */
export function createHttpScheduleService(client: ApiClient): ScheduleService {
  return {
    mode: "http",
    listMine(signal) {
      return client.request("me/registrations", decodeMyRegistrations, {
        signal,
      });
    },
    listCampaignShifts(campaignId, signal) {
      return client.request(
        `public/campaigns/${encodeURIComponent(campaignId)}`,
        (raw) => decodeCampaignShifts(raw, campaignId),
        { signal },
      );
    },
    async transfer({ registrationId, targetShiftId, idempotencyKey }) {
      try {
        const receipt: TransferReceipt = await client.request(
          `registrations/${encodeURIComponent(registrationId)}/transfer`,
          decodeTransferReceipt,
          {
            method: "POST",
            idempotencyKey,
            body: { targetShiftId },
          },
        );
        return { status: "confirmed", receipt };
      } catch (error) {
        return mapMutationError<TransferReceipt>(
          error,
          "Chưa xác định được kết quả đổi ca do mất phản hồi. Giữ nguyên lựa chọn và bấm \"Gửi lại cùng mã yêu cầu\" để đối soát an toàn.",
        );
      }
    },
    async cancel({ registrationId, reason, idempotencyKey }) {
      try {
        const trimmed = reason?.trim();
        const receipt: CancelReceipt = await client.request(
          `registrations/${encodeURIComponent(registrationId)}/cancel`,
          (raw) => decodeCancelReceipt(raw, registrationId),
          {
            method: "POST",
            idempotencyKey,
            body: trimmed ? { reason: trimmed } : {},
          },
        );
        return { status: "confirmed", receipt };
      } catch (error) {
        return mapMutationError<CancelReceipt>(
          error,
          "Chưa xác định được kết quả hủy ca do mất phản hồi. Bấm \"Gửi lại cùng mã yêu cầu\" để đối soát mà không hủy trùng.",
        );
      }
    },
  };
}
