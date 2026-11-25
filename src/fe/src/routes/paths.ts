/** Một nguồn URL cho sáu HM; route khung chưa cấp quyền hoặc gửi command. */
export const paths = {
  home: "/",
  campaigns: "/chien-dich",
  campaignDetail: "/chien-dich/:campaignId",
  login: "/dang-nhap",
  register: "/dang-ky",
  verifyEmail: "/xac-thuc-email",
  authCallback: "/tai-khoan/callback",
  forgotPassword: "/quen-mat-khau",
  resetPassword: "/dat-lai-mat-khau",
  coordinator: "/dieu-phoi",
  coordinatorCampaigns: "/dieu-phoi/chien-dich",
  permissions: "/dieu-phoi/phan-quyen",
  campaignCreate: "/dieu-phoi/chien-dich/tao-moi",
  campaignManage: "/dieu-phoi/chien-dich/:campaignId",
  campaignEdit: "/dieu-phoi/chien-dich/:campaignId/chinh-sua",
  activities: "/dieu-phoi/chien-dich/:campaignId/hoat-dong",
  activityCreate: "/dieu-phoi/chien-dich/:campaignId/hoat-dong/tao-moi",
  activityEdit:
    "/dieu-phoi/chien-dich/:campaignId/hoat-dong/:activityId/chinh-sua",
  shifts: "/dieu-phoi/chien-dich/:campaignId/ca",
  shiftCreate:
    "/dieu-phoi/chien-dich/:campaignId/hoat-dong/:activityId/ca/tao-moi",
  shiftEdit:
    "/dieu-phoi/chien-dich/:campaignId/hoat-dong/:activityId/ca/:shiftId/chinh-sua",
  campaignPublish: "/dieu-phoi/chien-dich/:campaignId/cong-bo",
  campaignClose: "/dieu-phoi/chien-dich/:campaignId/dong-dang-ky",
  shiftCancel:
    "/dieu-phoi/chien-dich/:campaignId/hoat-dong/:activityId/ca/:shiftId/huy",
  coordinatorRegistrations: "/dieu-phoi/chien-dich/:campaignId/dang-ky",
  shiftAttendance: "/dieu-phoi/chien-dich/:campaignId/ca/:shiftId/diem-danh",
  campaignReport: "/dieu-phoi/chien-dich/:campaignId/bao-cao",
  shiftRegistration: "/chien-dich/:campaignId/ca/:shiftId/dang-ky",
  campaignReportPublic: "/chien-dich/:campaignId/bao-cao",
  mySchedule: "/lich-ca-nhan",
  components: "/__dev/components",
} as const;

export const campaignPath = (id: string) =>
  `${paths.campaigns}/${encodeURIComponent(id)}`;

export const campaignManagePath = (campaignId: string) =>
  `${paths.coordinatorCampaigns}/${encodeURIComponent(campaignId)}`;

export const activityPath = (campaignId: string) =>
  `${campaignManagePath(campaignId)}/hoat-dong`;

export const shiftsPath = (campaignId: string) =>
  `${campaignManagePath(campaignId)}/ca`;

export const campaignPublishPath = (campaignId: string) =>
  paths.campaignPublish.replace(":campaignId", encodeURIComponent(campaignId));

export const campaignClosePath = (campaignId: string) =>
  paths.campaignClose.replace(":campaignId", encodeURIComponent(campaignId));

export const coordinatorRegistrationsPath = (campaignId: string) =>
  `${campaignManagePath(campaignId)}/dang-ky`;

export const campaignReportPath = (campaignId: string) =>
  `${campaignManagePath(campaignId)}/bao-cao`;

export const campaignReportPublicPath = (campaignId: string) =>
  `${campaignPath(campaignId)}/bao-cao`;

export const shiftAttendancePath = (campaignId: string, shiftId: string) =>
  `${shiftsPath(campaignId)}/${encodeURIComponent(shiftId)}/diem-danh`;

export const shiftRegistrationPath = (campaignId: string, shiftId: string) =>
  `${campaignPath(campaignId)}/ca/${encodeURIComponent(shiftId)}/dang-ky`;
