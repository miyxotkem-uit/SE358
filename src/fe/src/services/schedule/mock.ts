import {
  scheduleErrorMessage,
  type CancelReceipt,
  type MyRegistrationDTO,
  type ScheduleActionOutcome,
  type ScheduleService,
  type TransferCandidateShift,
  type TransferReceipt,
} from "./contracts.ts";

export type ScheduleMockFault =
  | "normal"
  | "unknown-after"
  | "unknown-after-hide-target"
  | "unknown-before"
  | "deadline-passed"
  | "registration-not-active"
  | "full"
  | "conflict"
  | "not-found"
  | "key-reused";

interface StoredReceipt {
  action: "transfer" | "cancel";
  registrationId: string;
  payloadHash: string;
  outcome: ScheduleActionOutcome<TransferReceipt | CancelReceipt>;
}

const CAMP_CAN_GIO = "11111111-1111-4111-8111-111111111101";
const CAMP_MUA_THI = "11111111-1111-4111-8111-111111111102";

export const scheduleMockIds = {
  campaignCanGio: CAMP_CAN_GIO,
  campaignMuaThi: CAMP_MUA_THI,
  regConfirmedBeach: "b2222222-2222-4222-8222-222222222201",
  regConfirmedTrees: "b2222222-2222-4222-8222-222222222202",
  regTransferredFrom: "b2222222-2222-4222-8222-222222222203",
  regTransferredTo: "b2222222-2222-4222-8222-222222222204",
  regCancelled: "b2222222-2222-4222-8222-222222222205",
  shiftBeach: "33333333-3333-4333-8333-333333333301",
  shiftTrees: "33333333-3333-4333-8333-333333333302",
  shiftPropaganda: "33333333-3333-4333-8333-333333333304",
  shiftFull: "33333333-3333-4333-8333-333333333305",
  shiftConflict: "33333333-3333-4333-8333-333333333306",
} as const;

function createSeedRegistrations(): MyRegistrationDTO[] {
  return [
    {
      id: scheduleMockIds.regConfirmedBeach,
      shiftId: scheduleMockIds.shiftBeach,
      campaignId: CAMP_CAN_GIO,
      campaignTitle: "Mùa hè xanh Cần Giờ 2027",
      shiftName: "Dọn rác bãi biển sáng Thứ 7",
      location: "Bãi biển 30/4, Cần Giờ",
      startTime: "2027-07-10T07:00:00+07:00",
      endTime: "2027-07-10T11:00:00+07:00",
      transferCancelDeadline: "2027-07-08T07:00:00+07:00",
      status: "CONFIRMED",
      attendanceStatus: "UNMARKED",
      createdAt: "2027-06-20T09:15:00+07:00",
      transferredFromId: null,
      transferredToId: null,
      cancellationReason: null,
    },
    {
      id: scheduleMockIds.regConfirmedTrees,
      shiftId: scheduleMockIds.shiftTrees,
      campaignId: CAMP_CAN_GIO,
      campaignTitle: "Mùa hè xanh Cần Giờ 2027",
      shiftName: "Trồng cây đước sáng Chủ nhật",
      location: "Khu dự trữ sinh quyển Cần Giờ",
      startTime: "2027-07-11T07:30:00+07:00",
      endTime: "2027-07-11T11:30:00+07:00",
      transferCancelDeadline: "2027-07-09T07:30:00+07:00",
      status: "CONFIRMED",
      attendanceStatus: "UNMARKED",
      createdAt: "2027-06-21T14:20:00+07:00",
      transferredFromId: null,
      transferredToId: null,
      cancellationReason: null,
    },
    {
      id: scheduleMockIds.regTransferredTo,
      shiftId: "33333333-3333-4333-8333-333333333312",
      campaignId: CAMP_MUA_THI,
      campaignTitle: "Tiếp sức mùa thi 2027",
      shiftName: "Hỗ trợ phòng thi buổi chiều",
      location: "Điểm thi THPT Thủ Đức",
      startTime: "2027-06-28T13:00:00+07:00",
      endTime: "2027-06-28T17:00:00+07:00",
      transferCancelDeadline: "2027-06-26T13:00:00+07:00",
      status: "CONFIRMED",
      attendanceStatus: "PRESENT",
      createdAt: "2027-06-15T10:05:00+07:00",
      transferredFromId: scheduleMockIds.regTransferredFrom,
      transferredToId: null,
      cancellationReason: null,
    },
    {
      id: scheduleMockIds.regTransferredFrom,
      shiftId: "33333333-3333-4333-8333-333333333311",
      campaignId: CAMP_MUA_THI,
      campaignTitle: "Tiếp sức mùa thi 2027",
      shiftName: "Trực cổng trường buổi sáng",
      location: "Điểm thi THPT Thủ Đức",
      startTime: "2027-06-28T06:30:00+07:00",
      endTime: "2027-06-28T10:30:00+07:00",
      transferCancelDeadline: "2027-06-26T06:30:00+07:00",
      status: "TRANSFERRED",
      attendanceStatus: "UNMARKED",
      createdAt: "2027-06-12T08:00:00+07:00",
      transferredFromId: null,
      transferredToId: scheduleMockIds.regTransferredTo,
      cancellationReason: null,
    },
    {
      id: scheduleMockIds.regCancelled,
      shiftId: "33333333-3333-4333-8333-333333333303",
      campaignId: CAMP_CAN_GIO,
      campaignTitle: "Mùa hè xanh Cần Giờ 2027",
      shiftName: "Tập huấn kỹ năng sơ cấp cứu",
      location: "Hội trường A, ĐHQG TP.HCM",
      startTime: "2027-07-05T14:00:00+07:00",
      endTime: "2027-07-05T16:30:00+07:00",
      transferCancelDeadline: "2027-07-03T14:00:00+07:00",
      status: "CANCELLED",
      attendanceStatus: "UNMARKED",
      createdAt: "2027-06-18T11:30:00+07:00",
      transferredFromId: null,
      transferredToId: null,
      cancellationReason: "Trùng lịch thi cuối kỳ",
    },
  ];
}

function createSeedShifts(): Record<string, TransferCandidateShift[]> {
  return {
    [CAMP_CAN_GIO]: [
      {
        id: scheduleMockIds.shiftBeach,
        campaignId: CAMP_CAN_GIO,
        name: "Dọn rác bãi biển sáng Thứ 7",
        location: "Bãi biển 30/4, Cần Giờ",
        startTime: "2027-07-10T07:00:00+07:00",
        endTime: "2027-07-10T11:00:00+07:00",
        capacity: 30,
        registeredCount: 18,
        status: "SCHEDULED",
        availability: "AVAILABLE",
      },
      {
        id: scheduleMockIds.shiftPropaganda,
        campaignId: CAMP_CAN_GIO,
        name: "Tuyên truyền bảo vệ môi trường chiều Thứ 7",
        location: "Chợ Hàng Dương, Cần Giờ",
        startTime: "2027-07-10T14:00:00+07:00",
        endTime: "2027-07-10T17:00:00+07:00",
        capacity: 30,
        registeredCount: 18,
        status: "SCHEDULED",
        availability: "AVAILABLE",
      },
      {
        id: scheduleMockIds.shiftFull,
        campaignId: CAMP_CAN_GIO,
        name: "Khảo sát hộ dân buổi chiều",
        location: "Xã Long Hòa, Cần Giờ",
        startTime: "2027-07-10T13:30:00+07:00",
        endTime: "2027-07-10T16:30:00+07:00",
        capacity: 20,
        registeredCount: 20,
        status: "SCHEDULED",
        availability: "FULL",
      },
      {
        id: scheduleMockIds.shiftConflict,
        campaignId: CAMP_CAN_GIO,
        name: "Phát nước điểm tập kết sáng Chủ nhật",
        location: "UBND xã Cần Thạnh",
        startTime: "2027-07-11T08:00:00+07:00",
        endTime: "2027-07-11T10:30:00+07:00",
        capacity: 25,
        registeredCount: 10,
        status: "SCHEDULED",
        availability: "AVAILABLE",
      },
      {
        id: scheduleMockIds.shiftTrees,
        campaignId: CAMP_CAN_GIO,
        name: "Trồng cây đước sáng Chủ nhật",
        location: "Khu dự trữ sinh quyển Cần Giờ",
        startTime: "2027-07-11T07:30:00+07:00",
        endTime: "2027-07-11T11:30:00+07:00",
        capacity: 40,
        registeredCount: 24,
        status: "SCHEDULED",
        availability: "AVAILABLE",
      },
    ],
    [CAMP_MUA_THI]: [
      {
        id: "33333333-3333-4333-8333-333333333312",
        campaignId: CAMP_MUA_THI,
        name: "Hỗ trợ phòng thi buổi chiều",
        location: "Điểm thi THPT Thủ Đức",
        startTime: "2027-06-28T13:00:00+07:00",
        endTime: "2027-06-28T17:00:00+07:00",
        capacity: 20,
        registeredCount: 15,
        status: "SCHEDULED",
        availability: "AVAILABLE",
      },
      {
        id: "33333333-3333-4333-8333-333333333313",
        campaignId: CAMP_MUA_THI,
        name: "Phát nước ngoài cổng chiều ngày 2",
        location: "Điểm thi THPT Thủ Đức",
        startTime: "2027-06-29T13:00:00+07:00",
        endTime: "2027-06-29T17:00:00+07:00",
        capacity: 25,
        registeredCount: 12,
        status: "SCHEDULED",
        availability: "AVAILABLE",
      },
    ],
  };
}

function overlaps(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  return Date.parse(aStart) < Date.parse(bEnd) && Date.parse(bStart) < Date.parse(aEnd);
}

/** Kho mô phỏng trạng thái thật của BE-HM8 (gồm Idempotency-Key replay, 409, 404 và mất phản hồi). */
export function createMockScheduleRepository(options: { delayMs?: number } = {}) {
  let registrations = createSeedRegistrations();
  let shiftsByCampaign = createSeedShifts();
  const hiddenShiftIds = new Set<string>();
  const receipts = new Map<string, StoredReceipt>();
  let fault: ScheduleMockFault = "normal";
  let seq = 1;
  const delayMs = options.delayMs ?? 40;

  const wait = () =>
    delayMs > 0
      ? new Promise<void>((resolve) => setTimeout(resolve, delayMs))
      : Promise.resolve();

  function consumeFault(): ScheduleMockFault {
    const current = fault;
    fault = "normal";
    return current;
  }

  function findShift(campaignId: string, shiftId: string) {
    return (shiftsByCampaign[campaignId] ?? []).find((s) => s.id === shiftId);
  }

  const service: ScheduleService = {
    mode: "mock",
    async listMine(signal) {
      await wait();
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      return structuredClone(registrations).sort(
        (a, b) => Date.parse(b.startTime) - Date.parse(a.startTime),
      );
    },
    async listCampaignShifts(campaignId, signal) {
      await wait();
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      return structuredClone(
        (shiftsByCampaign[campaignId] ?? []).filter(
          (shift) => !hiddenShiftIds.has(shift.id),
        ),
      );
    },
    async transfer({ registrationId, targetShiftId, idempotencyKey }) {
      await wait();
      const payloadHash = `transfer:${registrationId}:${targetShiftId}`;
      const existing = receipts.get(idempotencyKey);
      if (existing) {
        if (
          existing.action !== "transfer" ||
          existing.registrationId !== registrationId ||
          existing.payloadHash !== payloadHash
        ) {
          return {
            status: "rejected",
            httpStatus: 409,
            code: "KEY_REUSED",
            message: scheduleErrorMessage("KEY_REUSED"),
          };
        }
        return structuredClone(
          existing.outcome,
        ) as ScheduleActionOutcome<TransferReceipt>;
      }

      const activeFault = consumeFault();
      if (activeFault === "unknown-before") {
        return {
          status: "unknown",
          message:
            "Chưa xác định được kết quả đổi ca do mất phản hồi trước khi máy chủ nhận lệnh. Bấm \"Gửi lại cùng mã yêu cầu\" để thử lại an toàn.",
        };
      }
      if (activeFault === "not-found") {
        return {
          status: "rejected",
          httpStatus: 404,
          code: "NOT_FOUND",
          message: "Không tìm thấy đăng ký của bạn.",
        };
      }
      if (activeFault === "key-reused") {
        return {
          status: "rejected",
          httpStatus: 409,
          code: "KEY_REUSED",
          message: scheduleErrorMessage("KEY_REUSED"),
        };
      }

      const source = registrations.find((r) => r.id === registrationId);
      if (!source) {
        return {
          status: "rejected",
          httpStatus: 404,
          code: "NOT_FOUND",
          message: "Không tìm thấy đăng ký của bạn.",
        };
      }

      let outcome: ScheduleActionOutcome<TransferReceipt>;
      if (activeFault === "registration-not-active") {
        source.status = "CANCELLED";
        source.cancellationReason = "Đã hủy từ phiên đăng nhập khác.";
      }
      if (source.status !== "CONFIRMED") {
        outcome = {
          status: "rejected",
          httpStatus: 409,
          code: "REGISTRATION_NOT_ACTIVE",
          message: "Đăng ký không còn hiệu lực.",
        };
      } else if (activeFault === "deadline-passed") {
        outcome = {
          status: "rejected",
          httpStatus: 409,
          code: "DEADLINE_PASSED",
          message: "Đã đến hạn đổi hoặc hủy ca.",
        };
      } else if (targetShiftId === source.shiftId) {
        outcome = {
          status: "confirmed",
          receipt: {
            status: "CONFIRMED",
            registrationId: source.id,
            transferredToId: null,
            targetShiftId: source.shiftId,
          },
        };
      } else {
        const dest = findShift(source.campaignId, targetShiftId);
        if (!dest) {
          outcome = {
            status: "rejected",
            httpStatus: 409,
            code: "INVALID_TARGET",
            message: "Ca đích không thuộc chiến dịch.",
          };
        } else if (
          activeFault === "full" ||
          dest.availability === "FULL" ||
          dest.registeredCount >= dest.capacity
        ) {
          outcome = {
            status: "rejected",
            httpStatus: 409,
            code: "FULL",
            message: "Ca đích đã đủ người.",
          };
        } else if (dest.availability !== "AVAILABLE") {
          outcome = {
            status: "rejected",
            httpStatus: 409,
            code: dest.availability,
            message: scheduleErrorMessage(dest.availability),
          };
        } else if (
          activeFault === "conflict" ||
          registrations.some(
            (r) =>
              r.status === "CONFIRMED" &&
              r.id !== source.id &&
              overlaps(r.startTime, r.endTime, dest.startTime, dest.endTime),
          )
        ) {
          outcome = {
            status: "rejected",
            httpStatus: 409,
            code: "CONFLICT",
            message: "Ca đích trùng lịch đã đăng ký.",
          };
        } else {
          const newId = `b2222222-2222-4222-8222-9999999999${String(seq++).padStart(2, "0")}`;
          const sourceShift = findShift(source.campaignId, source.shiftId);
          if (sourceShift && sourceShift.registeredCount > 0)
            sourceShift.registeredCount -= 1;
          dest.registeredCount += 1;
          if (dest.registeredCount >= dest.capacity) dest.availability = "FULL";

          source.status = "TRANSFERRED";
          source.transferredToId = newId;

          registrations = [
            {
              id: newId,
              shiftId: dest.id,
              campaignId: source.campaignId,
              campaignTitle: source.campaignTitle,
              shiftName: dest.name,
              location: dest.location,
              startTime: dest.startTime,
              endTime: dest.endTime,
              transferCancelDeadline: source.transferCancelDeadline,
              status: "CONFIRMED",
              attendanceStatus: "UNMARKED",
              createdAt: new Date().toISOString(),
              transferredFromId: source.id,
              transferredToId: null,
              cancellationReason: null,
            },
            ...registrations,
          ];

          outcome = {
            status: "confirmed",
            receipt: {
              status: "TRANSFERRED",
              registrationId: source.id,
              transferredToId: newId,
              targetShiftId: dest.id,
            },
          };
        }
      }

      receipts.set(idempotencyKey, {
        action: "transfer",
        registrationId,
        payloadHash,
        outcome,
      });

      if (
        activeFault === "unknown-after" ||
        activeFault === "unknown-after-hide-target"
      ) {
        if (activeFault === "unknown-after-hide-target") {
          hiddenShiftIds.add(targetShiftId);
        }
        return {
          status: "unknown",
          message:
            "Chưa xác định được kết quả đổi ca do mất phản hồi. Bấm \"Gửi lại cùng mã yêu cầu\" để đối soát kết quả cũ mà không đổi trùng.",
        };
      }
      return structuredClone(outcome);
    },
    async cancel({ registrationId, reason, idempotencyKey }) {
      await wait();
      const trimmed = reason?.trim() ?? "";
      const payloadHash = `cancel:${registrationId}:${trimmed}`;
      const existing = receipts.get(idempotencyKey);
      if (existing) {
        if (
          existing.action !== "cancel" ||
          existing.registrationId !== registrationId ||
          existing.payloadHash !== payloadHash
        ) {
          return {
            status: "rejected",
            httpStatus: 409,
            code: "KEY_REUSED",
            message: scheduleErrorMessage("KEY_REUSED"),
          };
        }
        return structuredClone(
          existing.outcome,
        ) as ScheduleActionOutcome<CancelReceipt>;
      }

      const activeFault = consumeFault();
      if (activeFault === "unknown-before") {
        return {
          status: "unknown",
          message:
            "Chưa xác định được kết quả hủy ca do mất phản hồi. Bấm \"Gửi lại cùng mã yêu cầu\" để đối soát.",
        };
      }
      if (activeFault === "not-found") {
        return {
          status: "rejected",
          httpStatus: 404,
          code: "NOT_FOUND",
          message: "Không tìm thấy đăng ký của bạn.",
        };
      }
      if (activeFault === "key-reused") {
        return {
          status: "rejected",
          httpStatus: 409,
          code: "KEY_REUSED",
          message: scheduleErrorMessage("KEY_REUSED"),
        };
      }

      const source = registrations.find((r) => r.id === registrationId);
      if (!source) {
        return {
          status: "rejected",
          httpStatus: 404,
          code: "NOT_FOUND",
          message: "Không tìm thấy đăng ký của bạn.",
        };
      }

      let outcome: ScheduleActionOutcome<CancelReceipt>;
      if (activeFault === "registration-not-active") {
        source.status = "CANCELLED";
        source.cancellationReason = "Đã hủy từ phiên đăng nhập khác.";
      }
      if (source.status !== "CONFIRMED") {
        outcome = {
          status: "rejected",
          httpStatus: 409,
          code: "REGISTRATION_NOT_ACTIVE",
          message: "Đăng ký không còn hiệu lực.",
        };
      } else if (activeFault === "deadline-passed") {
        outcome = {
          status: "rejected",
          httpStatus: 409,
          code: "DEADLINE_PASSED",
          message: "Đã đến hạn đổi hoặc hủy ca.",
        };
      } else {
        const sourceShift = findShift(source.campaignId, source.shiftId);
        if (sourceShift && sourceShift.registeredCount > 0) {
          sourceShift.registeredCount -= 1;
          if (sourceShift.availability === "FULL")
            sourceShift.availability = "AVAILABLE";
        }
        source.status = "CANCELLED";
        source.cancellationReason = trimmed || null;
        outcome = {
          status: "confirmed",
          receipt: {
            status: "CANCELLED",
            registrationId: source.id,
            message: "Hủy đăng ký thành công.",
          },
        };
      }

      receipts.set(idempotencyKey, {
        action: "cancel",
        registrationId,
        payloadHash,
        outcome,
      });

      if (activeFault === "unknown-after") {
        return {
          status: "unknown",
          message:
            "Chưa xác định được kết quả hủy ca do mất phản hồi. Bấm \"Gửi lại cùng mã yêu cầu\" để đối soát mà không hủy trùng.",
        };
      }
      return structuredClone(outcome);
    },
  };

  return {
    service,
    setFault(next: ScheduleMockFault) {
      fault = next;
    },
    hideShift(shiftId: string) {
      hiddenShiftIds.add(shiftId);
    },
    reset() {
      registrations = createSeedRegistrations();
      shiftsByCampaign = createSeedShifts();
      hiddenShiftIds.clear();
      receipts.clear();
      fault = "normal";
      seq = 1;
    },
    inspect() {
      return {
        registrations: structuredClone(registrations),
        shiftsByCampaign: structuredClone(shiftsByCampaign),
      };
    },
  };
}
