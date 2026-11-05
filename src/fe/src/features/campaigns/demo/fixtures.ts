import type {
  PublicCampaign,
  PublicDetail,
  PublicShift,
} from "../contracts.ts";

export const HM5_DEMO_NOW = "2027-06-18T09:30:00+07:00";
export type CampaignRecord = Omit<PublicCampaign, "status" | "images"> & {
  lifecycle: "DRAFT" | "PUBLISHED" | "CLOSED";
  featuredRank?: number;
  photoKey: string | null;
  detail: Pick<
    PublicDetail,
    "tagline" | "story" | "audience" | "tags" | "preparation" | "activities"
  >;
};
export type ShiftRecord = Omit<PublicShift, "availability">;
export interface CatalogData {
  campaigns: CampaignRecord[];
  shifts: ShiftRecord[];
}
const detail: CampaignRecord["detail"] = {
  tagline: null,
  story: null,
  audience: null,
  tags: [],
  preparation: [],
  activities: [],
};
function campaign(
  id: string,
  title: string,
  location: string,
  startDate: string,
  endDate: string,
  categoryLabel: string,
  summary: string,
): CampaignRecord {
  return {
    id,
    title,
    location,
    startDate,
    endDate,
    categoryLabel,
    summary,
    lifecycle: "PUBLISHED",
    version: 1,
    photoKey: id,
    detail: structuredClone(detail),
  };
}
function shift(
  id: string,
  title: string,
  day: string,
  starts = "07:00",
  ends = "11:00",
  capacity = 40,
  registeredCount = 28,
  activityId = "moi-truong",
): ShiftRecord {
  return {
    id,
    campaignId: "can-gio",
    activityId,
    title,
    startsAt: `2027-07-${day}T${starts}:00+07:00`,
    endsAt: `2027-07-${day}T${ends}:00+07:00`,
    meetingPoint: "Điểm hẹn UBND xã Bình Khánh",
    capacity,
    registeredCount,
    status: "SCHEDULED",
    registrationOpensAt: "2027-06-01T08:00:00+07:00",
    registrationClosesAt: "2027-07-02T18:00:00+07:00",
    transferCancelDeadline: "2027-07-04T18:00:00+07:00",
    version: 1,
  };
}
export function createCatalogFixtures(
  variant: "normal" | "pagination" | "empty" | "missing" = "normal",
): CatalogData {
  const canGio = campaign(
    "can-gio",
    "Cần Giờ xanh 2027",
    "Bình Khánh, TP. Hồ Chí Minh",
    "2027-07-05",
    "2027-07-18",
    "Môi trường · Giáo dục",
    "Góp một bàn tay cho bờ sông sạch hơn, lớp học đẹp hơn và những ngày hè đầy tiếng cười.",
  );
  canGio.featuredRank = 1;
  canGio.detail = {
    tagline: "Góp sức trẻ, vun một tương lai xanh.",
    story: {
      title: "Một mùa hè ở Cần Giờ",
      paragraphs: [
        "Từ những buổi làm sạch bờ sông đến góc đọc sách cho trẻ em, mỗi ca tình nguyện là một cơ hội để bạn đóng góp bằng những việc thiết thực.",
        "Chiến dịch dành cho sinh viên các trường đại học. Bạn được hướng dẫn công việc, phối hợp theo nhóm và lựa chọn ca phù hợp với lịch cá nhân. Không yêu cầu kinh nghiệm tình nguyện trước đó.",
      ],
    },
    audience: "Dành cho sinh viên đại học",
    tags: ["Môi trường", "Giáo dục", "Sinh viên"],
    preparation: [
      "Mang giày kín, nón, bình nước cá nhân và trang phục thoải mái.",
      "Có mặt trước giờ bắt đầu 15 phút tại điểm hẹn của ca.",
      "Làm theo hướng dẫn an toàn của nhóm phụ trách.",
    ],
    activities: [
      { id: "moi-truong", label: "Môi trường" },
      { id: "giao-duc", label: "Giáo dục" },
    ],
  };
  const exam = campaign(
    "mua-thi",
    "Tiếp sức mùa thi 2027",
    "Thủ Đức, TP. Hồ Chí Minh",
    "2027-06-25",
    "2027-06-28",
    "Hỗ trợ cộng đồng",
    "Cùng tiếp thêm sự tự tin cho sĩ tử trong những ngày thi quan trọng.",
  );
  exam.featuredRank = 2;
  const library = campaign(
    "ben-tre",
    "Kết nối tri thức Bến Tre",
    "Giồng Trôm, Bến Tre",
    "2027-07-15",
    "2027-07-28",
    "Giáo dục",
    "Sắp xếp tủ sách, tổ chức giờ đọc và mở thêm những cánh cửa khám phá.",
  );
  const draft = campaign(
    "tra-vinh",
    "Mùa hè yêu thương tại Trà Vinh",
    "Trà Vinh",
    "2027-07-01",
    "2027-07-15",
    "Cộng đồng",
    "Bản nháp không có trong tra cứu công khai.",
  );
  draft.lifecycle = "DRAFT";
  const closed = campaign(
    "an-giang",
    "Cầu nối xanh An Giang",
    "An Giang",
    "2027-07-01",
    "2027-07-15",
    "Cộng đồng",
    "Chiến dịch đã đóng nhận đăng ký.",
  );
  closed.lifecycle = "CLOSED";
  closed.photoKey = null;
  const completed = campaign(
    "da-nang",
    "Biển xanh Đà Nẵng",
    "Đà Nẵng",
    "2027-06-01",
    "2027-06-10",
    "Môi trường",
    "Chiến dịch đã kết thúc.",
  );
  completed.photoKey = null;
  const afternoon = shift(
    "bo-song-chieu",
    "Làm sạch bờ sông",
    "06",
    "13:30",
    "17:00",
    30,
    22,
  );
  afternoon.registrationClosesAt = "2027-07-03T18:00:00+07:00";
  const study = shift(
    "goc-hoc-tap",
    "Góc học tập cho em",
    "08",
    "08:00",
    "11:00",
    25,
    19,
    "giao-duc",
  );
  study.meetingPoint = "Trường Tiểu học Bình Khánh";
  study.registrationClosesAt = "2027-07-05T18:00:00+07:00";
  const full = shift(
    "son-lop",
    "Sơn sửa lớp học",
    "07",
    "07:30",
    "11:30",
    20,
    20,
    "giao-duc",
  );
  full.meetingPoint = study.meetingPoint;
  full.registrationClosesAt = "2027-07-04T18:00:00+07:00";
  const expired = shift(
    "khao-sat",
    "Khảo sát địa bàn",
    "05",
    "08:00",
    "10:00",
    15,
    12,
  );
  expired.registrationClosesAt = "2027-06-17T18:00:00+07:00";
  expired.transferCancelDeadline = "2027-06-17T18:00:00+07:00";
  const cancelled = shift(
    "trong-cay",
    "Trồng cây ven đường",
    "10",
    "07:00",
    "10:00",
    30,
    0,
  );
  cancelled.status = "CANCELLED";
  cancelled.registrationClosesAt = "2027-07-07T18:00:00+07:00";
  const playground = shift(
    "san-choi",
    "Sân chơi thiếu nhi",
    "08",
    "09:00",
    "11:00",
    25,
    16,
    "giao-duc",
  );
  playground.meetingPoint = "Nhà văn hóa xã Bình Khánh";
  playground.registrationClosesAt = "2027-07-05T18:00:00+07:00";
  const recycling = shift(
    "tai-che",
    "Phân loại rác tái chế",
    "09",
    "08:00",
    "11:00",
    20,
    13,
  );
  recycling.meetingPoint = playground.meetingPoint;
  recycling.registrationClosesAt = "2027-07-06T18:00:00+07:00";
  const examShift = {
    ...shift("cong-truong", "Đồng hành cùng sĩ tử", "06"),
    campaignId: "mua-thi",
    activityId: null,
    startsAt: "2027-06-25T07:00:00+07:00",
    endsAt: "2027-06-25T11:00:00+07:00",
    meetingPoint: "Cổng trường tại Thủ Đức",
    registrationClosesAt: "2027-06-24T18:00:00+07:00",
    transferCancelDeadline: "2027-06-24T18:00:00+07:00",
  };
  const libraryShift = {
    ...shift("tu-sach", "Sắp xếp tủ sách", "16", "08:00", "11:00", 20, 20),
    campaignId: "ben-tre",
    activityId: null,
    meetingPoint: "Thư viện cộng đồng Giồng Trôm",
  };
  const data: CatalogData = {
    campaigns: [canGio, exam, library, draft, closed, completed],
    shifts: [
      shift("bo-song-sang", "Làm sạch bờ sông", "06"),
      afternoon,
      study,
      full,
      expired,
      cancelled,
      playground,
      recycling,
      examShift,
      libraryShift,
    ],
  };
  if (variant === "pagination")
    for (let i = 1; i <= 4; i++)
      data.campaigns.push({
        ...campaign(
          `demo-${i}`,
          `Chiến dịch mô phỏng ${i}`,
          "Địa điểm mô phỏng",
          `2027-07-${19 + i}`,
          `2027-07-${20 + i}`,
          "Cộng đồng",
          "Dữ liệu bổ sung để kiểm tra phân trang.",
        ),
        photoKey: null,
      });
  if (variant === "missing") {
    canGio.photoKey = null;
    canGio.detail = structuredClone(detail);
    data.shifts = data.shifts.filter((row) => row.campaignId !== "can-gio");
  }
  if (variant === "empty") return { campaigns: [], shifts: [] };
  return data;
}
