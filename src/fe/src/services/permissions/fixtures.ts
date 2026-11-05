import type {
  AssignmentDTO,
  CampaignChoice,
  ManagedAccountDTO,
  PermissionCapabilities,
} from "./contracts.ts";

export const permissionIds = {
  primary: "00000000-0000-4000-8000-000000000001",
  coordinator: "00000000-0000-4000-8000-000000000002",
  volunteer: "00000000-0000-4000-8000-000000000003",
  limited: "00000000-0000-4000-8000-000000000004",
  inactive: "00000000-0000-4000-8000-000000000005",
  campaignA: "10000000-0000-4000-8000-000000000001",
  campaignB: "10000000-0000-4000-8000-000000000002",
} as const;
export const permissionActors = [
  { value: "guest", label: "Khách" },
  { value: permissionIds.primary, label: "ĐPV chính · Đủ quyền (mock)" },
  {
    value: permissionIds.coordinator,
    label: "ĐPV · Chiến dịch được giao (mock)",
  },
  { value: permissionIds.volunteer, label: "Tình nguyện viên (mock)" },
  { value: permissionIds.limited, label: "ĐPV chính · Quyền giới hạn (mock)" },
  { value: permissionIds.inactive, label: "Tài khoản khóa (mock)" },
] as const;

export interface PermissionDatabase {
  revision: number;
  accounts: ManagedAccountDTO[];
  campaigns: CampaignChoice[];
  assignments: AssignmentDTO[];
  grants: Record<string, PermissionCapabilities>;
}
export function createPermissionFixture(): PermissionDatabase {
  const ids = permissionIds;
  const none: PermissionCapabilities = {
    viewAdministration: false,
    changeRoles: false,
    changeAccountStatus: false,
    assignmentCampaignIds: [],
    managedCampaignIds: [],
    createCampaign: false,
  };
  return {
    revision: 1,
    accounts: [
      {
        id: ids.primary,
        fullName: "ĐPV chính demo",
        email: "primary@example.test",
        role: "PRIMARY_COORDINATOR",
        status: "ACTIVE",
      },
      {
        id: ids.coordinator,
        fullName: "Điều phối demo",
        email: "coordinator@example.test",
        role: "COORDINATOR",
        status: "ACTIVE",
      },
      {
        id: ids.volunteer,
        fullName: "TNV demo",
        email: "volunteer@example.test",
        role: "VOLUNTEER",
        status: "ACTIVE",
      },
      {
        id: ids.limited,
        fullName: "ĐPV chính giới hạn",
        email: "limited@example.test",
        role: "PRIMARY_COORDINATOR",
        status: "INACTIVE",
      },
      {
        id: ids.inactive,
        fullName: "Tài khoản tạm khóa",
        email: "inactive@example.test",
        role: "COORDINATOR",
        status: "INACTIVE",
      },
    ],
    campaigns: [
      { id: ids.campaignA, title: "Cần Giờ xanh 2027" },
      { id: ids.campaignB, title: "Tiếp sức mùa thi 2027" },
    ],
    assignments: [
      {
        id: "20000000-0000-4000-8000-000000000001",
        campaignId: ids.campaignA,
        coordinatorId: ids.primary,
      },
      {
        id: "20000000-0000-4000-8000-000000000002",
        campaignId: ids.campaignA,
        coordinatorId: ids.coordinator,
      },
      {
        id: "20000000-0000-4000-8000-000000000003",
        campaignId: ids.campaignB,
        coordinatorId: ids.coordinator,
      },
    ],
    // Capability demo ghi rõ từng grant; không dùng bảng suy role -> quyền.
    grants: {
      [ids.primary]: {
        viewAdministration: true,
        changeRoles: true,
        changeAccountStatus: true,
        assignmentCampaignIds: [ids.campaignA, ids.campaignB],
        managedCampaignIds: [ids.campaignA],
        createCampaign: true,
      },
      [ids.coordinator]: {
        ...none,
        managedCampaignIds: [ids.campaignA, ids.campaignB],
        createCampaign: true,
      },
      [ids.volunteer]: { ...none },
      [ids.limited]: {
        ...none,
        viewAdministration: true,
        assignmentCampaignIds: [ids.campaignB],
      },
      [ids.inactive]: { ...none },
    },
  };
}
