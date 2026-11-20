import type {
  HeaderNavigationItem,
  HeaderSession,
} from "@/components/layout/layout-types";
import {
  roleLabels,
  type PermissionContext,
} from "@/services/permissions/contracts";
import { paths } from "@/routes/paths";

export function permissionNavigation(
  context: PermissionContext | null,
): HeaderNavigationItem[] {
  const items: HeaderNavigationItem[] = [
    { id: "home", label: "Trang chủ", to: paths.home, end: true },
    { id: "campaigns", label: "Chiến dịch", to: paths.campaigns, end: false },
  ];
  if (!context) return items;
  items.push({
    id: "my-schedule",
    label: "Lịch cá nhân",
    to: paths.mySchedule,
  });
  if (
    context.capabilities.managedCampaignIds.length > 0 ||
    context.capabilities.createCampaign
  )
    items.push({
      id: "managed",
      label:
        context.account.role === "PRIMARY_COORDINATOR"
          ? "Chiến dịch quản lý"
          : "Chiến dịch được giao",
      to: paths.coordinatorCampaigns,
    });
  if (context.capabilities.viewAdministration)
    items.push({
      id: "permissions",
      label: "Quản trị điều phối",
      to: paths.permissions,
    });
  return items;
}
export function permissionHeader(context: PermissionContext): HeaderSession {
  return {
    status: "active",
    displayName: context.account.fullName,
    roleLabel: roleLabels[context.account.role],
  };
}
export function canManageCampaign(
  context: PermissionContext,
  campaignId: string,
): boolean {
  return (
    context.account.status === "ACTIVE" &&
    context.capabilities.managedCampaignIds.includes(campaignId)
  );
}
