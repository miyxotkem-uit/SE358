import type { BadgeTone } from "@/components/ui/badge";
import {
  activityPath,
  campaignPublishPath,
  shiftsPath,
} from "../../../routes/paths.ts";
import type { CampaignStatus, ManagedCampaign } from "./contracts.ts";
import type { Hm4Snapshot } from "../hm4/contracts.ts";
import type { CommandOutcome } from "../../../contracts/ports.ts";

export const DRAFT_VISIBILITY_LABEL = "Nháp – tình nguyện viên chưa thấy";

export const campaignStatus: Record<
  CampaignStatus,
  { label: string; tone: BadgeTone }
> = {
  DRAFT: { label: "Nháp", tone: "neutral" },
  PUBLISHED: { label: "Đã công bố", tone: "success" },
  CLOSED: { label: "Đã đóng đăng ký", tone: "warning" },
};

export function draftSaveNotice(
  isEditingExisting: boolean,
  status: CampaignStatus,
): string {
  if (!isEditingExisting)
    return "Đã lưu nháp chiến dịch. Trạng thái hiện tại: Nháp – tình nguyện viên chưa thấy. Bước tiếp theo: tạo hoạt động, thêm ca tình nguyện rồi xem trước & công bố.";
  if (status === "DRAFT")
    return "Đã lưu thay đổi. Chiến dịch vẫn ở trạng thái Nháp. Nháp – tình nguyện viên chưa thấy; hãy hoàn tất các bước bên dưới để xem trước & công bố.";
  return "Đã lưu thay đổi. Trạng thái chiến dịch được giữ nguyên.";
}

export interface CampaignWorkflowStep {
  id: "activities" | "shifts" | "publish";
  stepNumber: 1 | 2 | 3;
  title: string;
  missing: boolean;
  ready?: boolean;
  statusLabel: string;
  description: string;
  actionLabel: string;
  to: string;
}

export function buildCampaignWorkflow(
  campaign: Pick<
    ManagedCampaign,
    "id" | "status" | "activityCount" | "shiftCount" | "canEdit"
  >,
  hm4Snapshot?: Pick<Hm4Snapshot, "campaign" | "shifts"> | null,
): {
  visibilityLabel: string;
  nextStepText: string;
  steps: readonly [
    CampaignWorkflowStep,
    CampaignWorkflowStep,
    CampaignWorkflowStep,
  ];
} {
  const hasActivities = campaign.activityCount > 0;
  const totalShifts = hm4Snapshot
    ? hm4Snapshot.shifts.length
    : campaign.shiftCount;
  const checks = hm4Snapshot?.campaign.publicationChecks;
  const shiftsCheck = checks?.find((item) => item.id === "shifts");
  const shiftsPassed = shiftsCheck ? shiftsCheck.passed : totalShifts > 0;
  const failedCampaignChecks = checks
    ? checks
        .filter((item) => item.id !== "shifts" && !item.passed)
        .map((item) => item.label)
    : [];
  const publishReady = shiftsPassed && failedCampaignChecks.length === 0;
  const nextStepText =
    !hasActivities && !publishReady
      ? "Bước tiếp theo: Tạo hoạt động đầu tiên cho chiến dịch, sau đó thêm ca tình nguyện."
      : !shiftsPassed
        ? totalShifts > 0
          ? "Bước tiếp theo: Cập nhật hoặc thêm ít nhất 1 ca tình nguyện hợp lệ chưa bắt đầu để đủ điều kiện công bố."
          : "Bước tiếp theo: Thêm ít nhất 1 ca tình nguyện hợp lệ để đủ điều kiện công bố."
        : !publishReady
          ? `Bước tiếp theo: Bổ sung thông tin chiến dịch (${failedCampaignChecks.join(", ")}) để đủ điều kiện công bố.`
          : "Bước tiếp theo: Kiểm tra thông tin tại màn Xem trước & công bố để mở đăng ký cho tình nguyện viên.";
  const steps: readonly [
    CampaignWorkflowStep,
    CampaignWorkflowStep,
    CampaignWorkflowStep,
  ] = [
    {
      id: "activities",
      stepNumber: 1,
      title: "Bước 1 · Hoạt động",
      missing: !hasActivities,
      statusLabel: hasActivities
        ? `Đã có ${campaign.activityCount} hoạt động`
        : "Còn thiếu · Chưa có hoạt động",
      description:
        "Tạo hoạt động trước để nhóm các ca tình nguyện theo nội dung công việc.",
      actionLabel:
        !hasActivities && campaign.canEdit
          ? "Tạo hoạt động đầu tiên"
          : "Quản lý hoạt động",
      to:
        !hasActivities && campaign.canEdit
          ? `${activityPath(campaign.id)}/tao-moi`
          : activityPath(campaign.id),
    },
    {
      id: "shifts",
      stepNumber: 2,
      title: "Bước 2 · Ca tình nguyện",
      missing: !shiftsPassed,
      statusLabel: shiftsPassed
        ? `Đã có ${totalShifts} ca tình nguyện`
        : totalShifts > 0
          ? "Còn thiếu · Chưa có ca hợp lệ chưa bắt đầu"
          : "Còn thiếu · Chưa có ca tình nguyện",
      description:
        "Thêm ít nhất một ca hợp lệ (thời gian, địa điểm, sức chứa) để tình nguyện viên đăng ký.",
      actionLabel:
        totalShifts > 0 ? "Quản lý ca tình nguyện" : "Thêm ca tình nguyện",
      to: shiftsPath(campaign.id),
    },
    {
      id: "publish",
      stepNumber: 3,
      title: "Bước 3 · Xem trước & công bố",
      missing: !publishReady,
      ready: publishReady,
      statusLabel: publishReady
        ? "Sẵn sàng công bố"
        : !shiftsPassed
          ? "Còn thiếu · Cần ít nhất 1 ca hợp lệ chưa bắt đầu"
          : `Còn thiếu · ${failedCampaignChecks.join(", ")}`,
      description:
        "Mở màn hình xem trước và công bố chiến dịch để bắt đầu nhận đăng ký mà không cần qua trang danh sách ca.",
      actionLabel: "Xem trước & công bố",
      to: campaignPublishPath(campaign.id),
    },
  ];
  return {
    visibilityLabel: DRAFT_VISIBILITY_LABEL,
    nextStepText,
    steps,
  };
}
export const dateLabel = (date: string | null) =>
  date ? date.split("-").reverse().join("/") : "Chưa xác định";
export function listReturn(value: unknown): string {
  if (typeof value !== "string") return "/dieu-phoi/chien-dich";
  const url = new URL(value, "https://hm3.example.test");
  return url.origin === "https://hm3.example.test" &&
    url.pathname === "/dieu-phoi/chien-dich"
    ? `${url.pathname}${url.search}`
    : "/dieu-phoi/chien-dich";
}

/**
 * HM12 AC02: ảnh chỉ lưu khi thông tin chiến dịch đã chắc chắn lưu, kể cả khi kết quả
 * đến qua "Kiểm tra kết quả" sau lỗi mạng; nếu không, ảnh bị bỏ qua mà không báo.
 */
export async function saveImageAfterConfirm<T extends { id: string }>(
  outcome: CommandOutcome<T>,
  saveImage: (id: string) => Promise<void>,
): Promise<CommandOutcome<T>> {
  if (outcome.status === "confirmed") await saveImage(outcome.snapshot.id);
  return outcome;
}
