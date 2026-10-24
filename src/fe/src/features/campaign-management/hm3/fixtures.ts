import type { ManagedActivity, ManagedCampaign } from "./contracts.ts";

export const HM3_DEMO_NOW = "2027-06-18T09:00:00+07:00";
export function createHm3Fixture() {
  const campaigns: ManagedCampaign[] = [
    {
      id: "can-gio",
      code: "CG2027",
      title: "Cần Giờ xanh",
      description:
        "Cùng làm sạch bờ biển, trồng cây và lan tỏa lối sống xanh tại Cần Giờ.",
      location: "Cần Giờ, TP. Hồ Chí Minh",
      startDate: "2027-07-05",
      endDate: "2027-07-18",
      status: "PUBLISHED",
      version: 1,
      activityCount: 2,
      shiftCount: 3,
      canEdit: true,
      scheduleEdit: {
        allowed: true,
        deadlineAt: "2027-07-03T07:00:00+07:00",
        reason: null,
      },
    },
    {
      id: "tra-vinh",
      code: "TV2027",
      title: "Mùa hè yêu thương tại Trà Vinh",
      description: "Đồng hành cùng trẻ em và cộng đồng địa phương.",
      location: "Trà Vinh",
      startDate: "2027-07-12",
      endDate: "2027-07-25",
      status: "DRAFT",
      version: 1,
      activityCount: 1,
      shiftCount: 0,
      canEdit: true,
      scheduleEdit: { allowed: true, deadlineAt: null, reason: null },
    },
    {
      id: "mua-thi",
      code: "TSMT2027",
      title: "Tiếp sức mùa thi",
      description: null,
      location: "TP. Hồ Chí Minh",
      startDate: "2027-06-20",
      endDate: "2027-06-25",
      status: "PUBLISHED",
      version: 1,
      activityCount: 1,
      shiftCount: 2,
      canEdit: true,
      scheduleEdit: {
        allowed: false,
        deadlineAt: "2027-06-18T07:00:00+07:00",
        reason:
          "Đã qua hạn thay đổi thời gian và địa điểm, trước khi chiến dịch bắt đầu 48 giờ.",
      },
    },
    {
      id: "ben-tre",
      code: "BT2027",
      title: "Sắc xanh Bến Tre",
      description: null,
      location: "Bến Tre",
      startDate: "2027-06-01",
      endDate: "2027-06-14",
      status: "CLOSED",
      version: 1,
      activityCount: 0,
      shiftCount: 0,
      canEdit: true,
      scheduleEdit: {
        allowed: false,
        deadlineAt: "2027-05-30T07:00:00+07:00",
        reason: "Đã qua hạn thay đổi thời gian và địa điểm.",
      },
    },
  ];
  const activities: ManagedActivity[] = [
    {
      id: "bo-bien",
      campaignId: "can-gio",
      name: "Làm sạch bờ biển",
      description: "Thu gom, phân loại rác và làm sạch khu vực bờ biển.",
      version: 1,
      shiftCount: 2,
    },
    {
      id: "trong-cay",
      campaignId: "can-gio",
      name: "Trồng cây xanh",
      description: null,
      version: 1,
      shiftCount: 1,
    },
    {
      id: "lop-hoc",
      campaignId: "tra-vinh",
      name: "Lớp học mùa hè",
      description: null,
      version: 1,
      shiftCount: 0,
    },
    {
      id: "ho-tro",
      campaignId: "mua-thi",
      name: "Hỗ trợ thí sinh",
      description: null,
      version: 1,
      shiftCount: 2,
    },
  ];
  return { campaigns, activities };
}
