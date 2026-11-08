import type { RegistrationDTO, RegistrationShiftDTO } from "./contracts.ts";

export const registrationIds = {
  campaign: "10000000-0000-4000-8000-000000000001",
  otherCampaign: "10000000-0000-4000-8000-000000000002",
  volunteer: "00000000-0000-4000-8000-000000000003",
  second: "00000000-0000-4000-8000-000000000006",
  inactive: "00000000-0000-4000-8000-000000000005",
  shift: "30000000-0000-4000-8000-000000000001",
  full: "30000000-0000-4000-8000-000000000002",
  conflict: "30000000-0000-4000-8000-000000000003",
  existing: "30000000-0000-4000-8000-000000000004",
  closed: "30000000-0000-4000-8000-000000000005",
  cancelled: "30000000-0000-4000-8000-000000000006",
  draft: "30000000-0000-4000-8000-000000000007",
} as const;
export const registrationMockTime = "2027-06-25T09:00:00+07:00";
export interface StoredShift extends Omit<
  RegistrationShiftDTO,
  "availability" | "ownRegistration" | "asOf" | "confirmedCount"
> {
  campaignStatus: "DRAFT" | "PUBLISHED" | "CLOSED";
  /** Chỉ số tổng hợp seed, không chứa danh tính TNV khác. */
  seedConfirmed: number;
}
export interface RegistrationDatabase {
  shifts: StoredShift[];
  registrations: (RegistrationDTO & { userId: string })[];
}
export function createRegistrationFixture(): RegistrationDatabase {
  const base: StoredShift = {
    id: registrationIds.shift,
    campaignId: registrationIds.campaign,
    campaignTitle: "Cần Giờ xanh 2027",
    campaignStatus: "PUBLISHED",
    activityId: null,
    name: "Làm sạch bờ sông",
    location: "Điểm hẹn UBND xã Bình Khánh",
    startTime: "2027-07-06T07:00:00+07:00",
    endTime: "2027-07-06T11:00:00+07:00",
    registrationOpenAt: "2027-06-18T08:00:00+07:00",
    registrationCloseAt: "2027-07-02T18:00:00+07:00",
    transferCancelDeadline: "2027-07-04T18:00:00+07:00",
    capacity: 40,
    seedConfirmed: 28,
    version: 0,
    status: "SCHEDULED",
  };
  return {
    shifts: [
      base,
      {
        ...base,
        id: registrationIds.full,
        name: "Trồng cây xanh",
        seedConfirmed: 40,
      },
      {
        ...base,
        id: registrationIds.conflict,
        name: "Sân chơi thiếu nhi",
        startTime: "2027-07-08T09:00:00+07:00",
        endTime: "2027-07-08T11:00:00+07:00",
      },
      {
        ...base,
        id: registrationIds.existing,
        campaignId: registrationIds.otherCampaign,
        campaignTitle: "Tiếp sức mùa thi 2027",
        name: "Góc học tập cho em",
        startTime: "2027-07-08T08:00:00+07:00",
        endTime: "2027-07-08T11:00:00+07:00",
        seedConfirmed: 0,
      },
      {
        ...base,
        id: registrationIds.closed,
        name: "Khảo sát địa bàn",
        registrationCloseAt: "2027-06-24T18:00:00+07:00",
      },
      {
        ...base,
        id: registrationIds.cancelled,
        name: "Ca đã hủy do thời tiết",
        status: "CANCELLED",
      },
      {
        ...base,
        id: registrationIds.draft,
        campaignId: "draft-private",
        campaignStatus: "DRAFT",
        name: "Ca chưa công bố",
      },
    ],
    registrations: [
      {
        id: "40000000-0000-4000-8000-000000000001",
        campaignId: registrationIds.otherCampaign,
        shiftId: registrationIds.existing,
        userId: registrationIds.volunteer,
        status: "CONFIRMED",
        createdAt: "2027-06-20T09:00:00+07:00",
      },
    ],
  };
}
