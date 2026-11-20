import { paths } from "./paths.ts";

export type RouteGroup = "public" | "auth" | "coordinator";
export type Hm =
  | "HM1"
  | "HM2"
  | "HM3"
  | "HM4"
  | "HM5"
  | "HM6"
  | "HM7"
  | "HM8"
  | "HM9"
  | "HM10";

export interface RouteContract {
  path: string;
  title: string;
  hm: Hm;
  group: RouteGroup;
  /** Yêu cầu để ghép guard sau, chưa phải ma trận quyền server đã duyệt. */
  access: "public" | "session" | "capability";
}

export const routeContracts: readonly RouteContract[] = [
  {
    path: paths.home,
    title: "Trang chủ",
    hm: "HM5",
    group: "public",
    access: "public",
  },
  {
    path: paths.campaigns,
    title: "Danh sách chiến dịch",
    hm: "HM5",
    group: "public",
    access: "public",
  },
  {
    path: paths.campaignDetail,
    title: "Chi tiết chiến dịch",
    hm: "HM5",
    group: "public",
    access: "public",
  },
  {
    path: paths.shiftRegistration,
    title: "Xác nhận đăng ký ca",
    hm: "HM6",
    group: "public",
    access: "session",
  },
  {
    path: paths.mySchedule,
    title: "Lịch cá nhân",
    hm: "HM8",
    group: "public",
    access: "session",
  },
  {
    path: paths.login,
    title: "Đăng nhập",
    hm: "HM1",
    group: "auth",
    access: "public",
  },
  {
    path: paths.register,
    title: "Đăng ký tài khoản",
    hm: "HM1",
    group: "auth",
    access: "public",
  },
  {
    path: paths.verifyEmail,
    title: "Xác thực email",
    hm: "HM1",
    group: "auth",
    access: "public",
  },
  {
    path: paths.authCallback,
    title: "Khôi phục phiên đăng nhập",
    hm: "HM1",
    group: "auth",
    access: "public",
  },
  {
    path: paths.forgotPassword,
    title: "Quên mật khẩu",
    hm: "HM1",
    group: "auth",
    access: "public",
  },
  {
    path: paths.resetPassword,
    title: "Đặt mật khẩu mới",
    hm: "HM1",
    group: "auth",
    access: "public",
  },
  {
    path: paths.permissions,
    title: "Quản trị điều phối",
    hm: "HM2",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.coordinatorCampaigns,
    title: "Chiến dịch quản lý",
    hm: "HM3",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.campaignCreate,
    title: "Tạo chiến dịch",
    hm: "HM3",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.campaignManage,
    title: "Thông tin chiến dịch quản lý",
    hm: "HM3",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.campaignEdit,
    title: "Chỉnh sửa chiến dịch",
    hm: "HM3",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.activities,
    title: "Hoạt động của chiến dịch",
    hm: "HM3",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.activityCreate,
    title: "Tạo hoạt động",
    hm: "HM3",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.activityEdit,
    title: "Chỉnh sửa hoạt động",
    hm: "HM3",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.shifts,
    title: "Ca tình nguyện",
    hm: "HM4",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.shiftCreate,
    title: "Tạo ca",
    hm: "HM4",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.shiftEdit,
    title: "Chỉnh sửa ca",
    hm: "HM4",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.campaignPublish,
    title: "Xác nhận công bố chiến dịch",
    hm: "HM4",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.campaignClose,
    title: "Xác nhận đóng nhận đăng ký",
    hm: "HM4",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.shiftCancel,
    title: "Xác nhận hủy ca",
    hm: "HM4",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.coordinatorRegistrations,
    title: "Danh sách đăng ký",
    hm: "HM7",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.shiftAttendance,
    title: "Điểm danh ca",
    hm: "HM9",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.campaignReport,
    title: "Báo cáo chiến dịch",
    hm: "HM10",
    group: "coordinator",
    access: "capability",
  },
  {
    path: paths.campaignReportPublic,
    title: "Báo cáo công khai",
    hm: "HM10",
    group: "public",
    access: "public",
  },
];

/** Chỉ dùng cho link kiểm router, không phải fixture nghiệp vụ hoặc ID thật. */
export function routeSamplePath(pattern: string): string {
  return pattern
    .replace(":campaignId", "demo-campaign")
    .replace(":activityId", "demo-activity")
    .replace(":shiftId", "demo-shift");
}
