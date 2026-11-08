import type { CampaignContext, ManagedShift } from "../contracts.ts";

export const HM4_DEMO_NOW = "2027-06-18T09:30:00+07:00";
export type CampaignRecord = Omit<
  CampaignContext,
  "actions" | "scheduleEdit" | "publicationChecks"
> & { campaignStartInstant: string };
export type ShiftRecord = Omit<ManagedShift, "actions" | "registeredCount">;
export interface DemoData {
  campaigns: CampaignRecord[];
  shifts: ShiftRecord[];
  registrations: {
    id: string;
    shiftId: string;
    status: "CONFIRMED" | "CANCELLED";
  }[];
  revision: number;
}
const campaign = (
  id: string,
  title: string,
  status: CampaignRecord["status"],
): CampaignRecord => ({
  id,
  code: id === "can-gio" ? "CGX2027" : "TV2027",
  title,
  status,
  version: 1,
  description:
    "Góp một bàn tay cho bờ sông sạch hơn, lớp học đẹp hơn và những ngày hè đầy tiếng cười.",
  location: "Xã Bình Khánh, TP. Hồ Chí Minh",
  startDate: "2027-07-05",
  endDate: "2027-07-18",
  campaignStartInstant: "2027-07-05T07:00:00+07:00",
  activities: [
    { id: "moi-truong", name: "Bảo vệ môi trường" },
    { id: "cong-dong", name: "Đồng hành cộng đồng" },
  ],
});
const shift = (
  id: string,
  name: string,
  day: string,
  activityId: string | null = "moi-truong",
): ShiftRecord => ({
  id,
  campaignId: "can-gio",
  activityId,
  name,
  location: "Điểm hẹn UBND xã Bình Khánh",
  startsAt: `2027-${day}T07:00:00+07:00`,
  endsAt: `2027-${day}T11:00:00+07:00`,
  registrationOpensAt: "2027-06-01T08:00:00+07:00",
  registrationClosesAt: "2027-07-02T18:00:00+07:00",
  transferCancelDeadline: "2027-07-04T18:00:00+07:00",
  capacity: 40,
  version: 1,
  status: "SCHEDULED",
  cancellationReason: null,
});
export function createFixtures(): DemoData {
  const survey = shift("khao-sat", "Khảo sát chuẩn bị", "06-15");
  survey.status = "COMPLETED";
  survey.capacity = 15;
  survey.registrationClosesAt = "2027-06-12T18:00:00+07:00";
  survey.transferCancelDeadline = "2027-06-13T18:00:00+07:00";
  const cancelled = shift("trong-cay", "Trồng cây ven đường", "07-10");
  cancelled.status = "CANCELLED";
  cancelled.cancellationReason = "Điều chỉnh phương án an toàn";
  const draft = shift("lop-hoc", "Lớp học mùa hè", "07-10", "cong-dong");
  draft.campaignId = "tra-vinh";
  const incomplete = campaign(
    "thieu-noi-dung",
    "Chiến dịch cần bổ sung",
    "DRAFT",
  );
  incomplete.description = null;
  incomplete.location = null;
  return {
    campaigns: [
      campaign("can-gio", "Cần Giờ xanh 2027", "PUBLISHED"),
      campaign("tra-vinh", "Mùa hè yêu thương tại Trà Vinh", "DRAFT"),
      incomplete,
    ],
    shifts: [
      shift("bo-song", "Làm sạch bờ sông", "07-06"),
      survey,
      cancelled,
      shift("sach", "Tủ sách mùa hè", "07-07", "cong-dong"),
      shift("bai-bien", "Vệ sinh bãi biển", "07-08"),
      shift("tuyen-truyen", "Tuyên truyền môi trường", "07-09", null),
      shift("sinh-hoat", "Sinh hoạt cộng đồng", "07-11", "cong-dong"),
      shift("thu-gom", "Thu gom rác tái chế", "07-12"),
      draft,
    ],
    registrations: [
      ...Array.from({ length: 28 }, (_, index) => ({
        id: `demo-river-${index}`,
        shiftId: "bo-song",
        status: "CONFIRMED" as const,
      })),
      ...Array.from({ length: 12 }, (_, index) => ({
        id: `demo-survey-${index}`,
        shiftId: "khao-sat",
        status: "CONFIRMED" as const,
      })),
    ],
    revision: 1,
  };
}
