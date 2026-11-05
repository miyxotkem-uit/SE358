import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ResourceState } from "@/components/shared/ResourceState";
import type {
  Hm4Service,
  Hm4Snapshot,
  ManagedShift,
  ShiftInput,
} from "../contracts";
import {
  ActionLink,
  CommandFeedback,
  FieldInput,
  Heading,
  LeaveDialog,
  SnapshotTime,
} from "../Hm4UI";
import { dateOnly, dateTime, toVietnamInput } from "../presentation";
import {
  emptyShift,
  validateShift,
  vietnamInstant,
  type ShiftDraft,
} from "../validation";
import { useCommand } from "../use-command";

const timeFields = [
  "startsAt",
  "endsAt",
  "registrationOpensAt",
  "registrationClosesAt",
  "transferCancelDeadline",
] as const;
function initialDraft(
  shift: ManagedShift | undefined,
  activityId: string | null,
  campaign?: { startDate: string | null; endDate: string | null },
): ShiftDraft {
  if (!shift) {
    const defaultStart = campaign?.startDate ? `${campaign.startDate}T08:00` : "";
    const defaultEnd = campaign?.startDate ? `${campaign.startDate}T11:30` : "";
    const defaultRegOpen = campaign?.startDate ? `${campaign.startDate}T00:00` : "";
    const defaultRegClose = campaign?.startDate ? `${campaign.startDate}T07:00` : "";
    return {
      ...emptyShift,
      activityId,
      startsAt: defaultStart,
      endsAt: defaultEnd,
      registrationOpensAt: defaultRegOpen,
      registrationClosesAt: defaultRegClose,
      transferCancelDeadline: defaultRegClose,
    };
  }
  return {
    name: shift.name,
    location: shift.location,
    capacity: String(shift.capacity),
    activityId: shift.activityId,
    startsAt: toVietnamInput(shift.startsAt),
    endsAt: toVietnamInput(shift.endsAt),
    registrationOpensAt: toVietnamInput(shift.registrationOpensAt),
    registrationClosesAt: toVietnamInput(shift.registrationClosesAt),
    transferCancelDeadline: toVietnamInput(shift.transferCancelDeadline),
  };
}
export default function ShiftFormPage({
  snapshot,
  shift,
  activityId,
  service,
  from,
  reload,
}: {
  snapshot: Hm4Snapshot;
  shift?: ManagedShift;
  activityId: string | null;
  service: Hm4Service;
  from: string;
  reload: () => void;
}) {
  const { campaign } = snapshot;
  const navigate = useNavigate();
  const [original] = useState(() => initialDraft(shift, activityId, campaign));
  const [draft, setDraft] = useState(original);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reloadOpen, setReloadOpen] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(original);
  const command = useCommand(
    service,
    (result) =>
      navigate(from, { replace: true, state: { notice: result.notice } }),
    dirty,
  );
  const permission = shift ? shift.actions.edit : campaign.actions.createShift;
  if (!permission.allowed)
    return (
      <ResourceState
        status="forbidden"
        message={permission.reason}
        onBack={() => navigate(from)}
      />
    );
  const scheduleLocked = !!shift && !campaign.scheduleEdit.allowed;
  const update = (key: keyof ShiftDraft, value: string | null) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const fieldError = (name: string) => errors[name] ?? command.fields[name];

  const campaignMin = campaign.startDate
    ? `${campaign.startDate}T00:00`
    : undefined;
  const campaignMax = campaign.endDate
    ? `${campaign.endDate}T23:59`
    : undefined;

  function submit() {
    const values = Object.fromEntries(
      timeFields.map((key) => [
        key,
        shift && draft[key] === original[key]
          ? shift[key]
          : vietnamInstant(draft[key]),
      ]),
    ) as Pick<ShiftInput, (typeof timeFields)[number]>;
    const input: ShiftInput = {
      ...values,
      name: draft.name,
      location: scheduleLocked ? shift!.location : draft.location,
      capacity: draft.capacity.trim() ? Number(draft.capacity) : 0,
    };
    const fields = validateShift(input, campaign, shift?.registeredCount ?? 0);
    setErrors(fields);
    if (Object.keys(fields).length) {
      requestAnimationFrame(() =>
        form.current
          ?.querySelector<HTMLElement>("[aria-invalid=true]")
          ?.focus(),
      );
      return;
    }
    void command.run({
      kind: "save-shift",
      campaignId: campaign.id,
      expectedCampaignVersion: campaign.version,
      activityId: draft.activityId,
      shiftId: shift?.id,
      expectedVersion: shift?.version,
      input,
    });
  }
  const field = (
    key: keyof Omit<ShiftDraft, "activityId">,
    label: string,
    type: "text" | "number" | "datetime-local" = "text",
    hint?: string,
    min?: string,
    max?: string,
  ) => (
    <FieldInput
      name={key}
      label={label}
      type={type}
      value={draft[key]}
      onChange={(value) => update(key, value)}
      disabled={
        command.locked ||
        (scheduleLocked && ["startsAt", "endsAt", "location"].includes(key))
      }
      error={fieldError(key)}
      hint={hint}
      min={min}
      max={max}
    />
  );
  return (
    <section className="space-y-6">
      <ActionLink to={from}>Quay lại danh sách ca</ActionLink>
      <Heading
        title={shift ? "Sửa ca tình nguyện" : "Tạo ca tình nguyện"}
        subtitle={`${campaign.title} · Thời gian theo giờ Việt Nam (GMT+7).`}
      />
      {shift && (
        <p
          className={`rounded-lg border p-4 ${scheduleLocked ? "border-warning/20 bg-warning-surface text-warning" : "bg-secondary text-brand-strong"}`}
        >
          {scheduleLocked
            ? campaign.scheduleEdit.reason
            : "Ngày/giờ/địa điểm còn được sửa."}{" "}
          {campaign.scheduleEdit.deadlineAt &&
            `Hạn sửa theo bắt đầu chiến dịch: ${dateTime(campaign.scheduleEdit.deadlineAt)} (GMT+7).`}{" "}
          Các thông tin khác vẫn có thể chỉnh sửa.
        </p>
      )}
      <form
        ref={form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
      >
        <div className="min-w-0 space-y-6">
          <fieldset className="space-y-5 rounded-xl border bg-background p-5 sm:p-6">
            <legend className="px-2 text-lg font-bold">Thông tin ca</legend>
            {field("name", "Tên ca tình nguyện")}
            <div className="grid gap-2">
              <label className="font-medium" htmlFor="hm4-form-activity">
                Hoạt động liên quan (không bắt buộc)
              </label>
              <Select
                id="hm4-form-activity"
                aria-label="Hoạt động liên quan"
                value={draft.activityId ?? "_"}
                onValueChange={(value) =>
                  update("activityId", value === "_" ? null : value)
                }
                disabled={command.locked}
                options={[
                  { value: "_", label: "Không chọn hoạt động" },
                  ...campaign.activities.map((row) => ({
                    value: row.id,
                    label: row.name,
                  })),
                ]}
              />
            </div>
            <div className="grid min-w-0 gap-5 sm:grid-cols-2">
              {field(
                "startsAt",
                "Bắt đầu ca",
                "datetime-local",
                campaign.startDate && campaign.endDate
                  ? `Khung ngày chiến dịch: ${dateOnly(campaign.startDate)} - ${dateOnly(campaign.endDate)}`
                  : undefined,
                campaignMin,
                campaignMax,
              )}
              {field(
                "endsAt",
                "Kết thúc ca",
                "datetime-local",
                campaign.startDate && campaign.endDate
                  ? `Sau bắt đầu ca, trước ${dateOnly(campaign.endDate)}`
                  : undefined,
                draft.startsAt || campaignMin,
                campaignMax,
              )}
            </div>
            {field("location", "Địa điểm / điểm hẹn")}
          </fieldset>
          <fieldset className="space-y-5 rounded-xl border bg-background p-5 sm:p-6">
            <legend className="px-2 text-lg font-bold">
              Đăng ký và sức chứa
            </legend>
            <div className="grid min-w-0 gap-5 sm:grid-cols-2">
              {field(
                "registrationOpensAt",
                "Mở đăng ký",
                "datetime-local",
                undefined,
                undefined,
                draft.startsAt || campaignMax,
              )}
              {field(
                "registrationClosesAt",
                "Đóng đăng ký",
                "datetime-local",
                undefined,
                draft.registrationOpensAt || undefined,
                draft.startsAt || campaignMax,
              )}
            </div>
            {field(
              "transferCancelDeadline",
              "Hạn đổi/hủy đăng ký",
              "datetime-local",
              "Một thời hạn dùng chung cho đổi ca và hủy đăng ký của tình nguyện viên; khác hạn điều phối hủy ca.",
              draft.registrationOpensAt || undefined,
              draft.startsAt || campaignMax,
            )}
            {field(
              "capacity",
              "Sức chứa",
              "number",
              shift
                ? `Không thể giảm dưới ${shift.registeredCount} đăng ký hiệu lực.`
                : "Nhập một số nguyên lớn hơn 0.",
            )}
          </fieldset>
          {Object.keys(errors).length > 0 && (
            <p role="alert" className="text-destructive">
              Kiểm tra các trường được đánh dấu. Ca chưa được lưu.
            </p>
          )}
          <CommandFeedback command={command} />
          {["STALE", "SCHEDULE_LOCKED", "NOT_ALLOWED"].includes(
            command.code,
          ) && (
            <Button variant="outline" onClick={() => setReloadOpen(true)}>
              Rà soát trạng thái mới
            </Button>
          )}
          <div className="flex flex-wrap gap-3 border-t pt-5">
            <Button
              type="submit"
              disabled={command.locked}
              loading={command.state === "sending"}
              loadingText="Đang lưu…"
            >
              {shift ? "Lưu thay đổi" : "Tạo ca tình nguyện"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={command.locked}
              onClick={() => command.guard.ask(() => navigate(from))}
            >
              Hủy thay đổi
            </Button>
          </div>
        </div>
        <aside className="space-y-5 rounded-xl border bg-background p-5">
          <h2 className="text-lg font-bold">Số liệu từ hệ thống</h2>
          <p className="text-4xl font-bold text-brand-strong">
            {shift?.registeredCount ?? 0}
          </p>
          <p>Đăng ký hiệu lực</p>
          <p className="text-muted-foreground">
            {shift
              ? `${shift.capacity - shift.registeredCount} chỗ còn lại · Sức chứa ${shift.capacity}`
              : "Số chỗ còn sẽ cập nhật sau khi lưu sức chứa."}
          </p>
          <SnapshotTime value={snapshot.serverTime} />
          <hr />
          <h3 className="font-semibold">Kiểm tra trước khi lưu</h3>
          <p className="text-muted-foreground">
            Bắt đầu &lt; kết thúc. Mở đăng ký &lt; đóng đăng ký ≤ bắt đầu. Mở
            đăng ký ≤ hạn đổi/hủy ≤ bắt đầu.
          </p>
        </aside>
      </form>
      <LeaveDialog guard={command.guard} />
      <ConfirmDialog
        open={reloadOpen}
        onOpenChange={setReloadOpen}
        title="Tải lại trạng thái ca?"
        description="Dữ liệu đang nhập sẽ được thay bằng snapshot mới. Quay lại nếu bạn muốn giữ phần đang soạn."
        confirmLabel="Tải lại dữ liệu"
        onConfirm={() => {
          command.guard.allow();
          setReloadOpen(false);
          reload();
        }}
      />
    </section>
  );
}
