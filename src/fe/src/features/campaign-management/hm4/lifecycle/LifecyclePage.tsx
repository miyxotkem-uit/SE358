import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import type {
  Hm4Command,
  Hm4Result,
  Hm4Service,
  Hm4Snapshot,
  ManagedShift,
} from "../contracts";
import {
  ActionLink,
  CommandFeedback,
  FieldInput,
  Heading,
  LeaveDialog,
  SnapshotTime,
} from "../Hm4UI";
import { dateOnly, dateTime, shiftLabels } from "../presentation";
import { useCommand } from "../use-command";

export default function LifecyclePage({
  kind,
  snapshot,
  shift,
  service,
  from,
  onConfirmed,
  reload,
}: {
  kind: "publish" | "close" | "cancel";
  snapshot: Hm4Snapshot;
  shift?: ManagedShift;
  service: Hm4Service;
  from: string;
  onConfirmed: (result: Hm4Result) => void;
  reload: () => void;
}) {
  const { campaign } = snapshot;
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [open, setOpen] = useState(false);
  const [reloadOpen, setReloadOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const command = useCommand(
    service,
    (result) => {
      setOpen(false);
      setReason("");
      onConfirmed(result);
    },
    kind === "cancel" && !!reason,
  );
  const permission =
    kind === "cancel" ? shift!.actions.cancel : campaign.actions[kind];
  const title =
    kind === "publish"
      ? "Xem trước & công bố"
      : kind === "close"
        ? "Đóng nhận đăng ký"
        : "Rà soát hủy ca";
  const confirmLabel =
    kind === "publish"
      ? "Công bố chiến dịch"
      : kind === "close"
        ? "Đóng nhận đăng ký"
        : "Hủy ca";
  const description =
    kind === "publish"
      ? `Công bố ${campaign.title} để tình nguyện viên có thể tra cứu và chọn ca. Chỉ có hiệu lực sau khi hệ thống xác nhận.`
      : kind === "close"
        ? `Đóng nhận đăng ký toàn chiến dịch ${campaign.title}. Các ca và đăng ký hiện có được giữ nguyên; đây không phải hủy chiến dịch.`
        : `Hủy ca ${shift!.name} sẽ hủy ${shift!.registeredCount} đăng ký hiệu lực của ca. Chiến dịch và các ca khác không thay đổi.`;
  const payload = (): Hm4Command =>
    kind === "cancel"
      ? {
          kind,
          campaignId: campaign.id,
          expectedCampaignVersion: campaign.version,
          shiftId: shift!.id,
          activityId: shift!.activityId,
          expectedVersion: shift!.version,
          reason: reason.trim(),
        }
      : {
          kind,
          campaignId: campaign.id,
          expectedCampaignVersion: campaign.version,
        };
  function review() {
    if (!permission.allowed || command.locked) return;
    if (kind === "cancel" && !reason.trim()) {
      setReasonError("Nhập lý do hủy ca.");
      return;
    }
    setReasonError("");
    setOpen(true);
  }
  return (
    <section className="space-y-6">
      <ActionLink to={from}>Quay lại danh sách ca</ActionLink>
      <Heading
        title={title}
        subtitle={
          kind === "publish"
            ? "Bản xem trước nội dung sẽ hiển thị cho tình nguyện viên."
            : kind === "close"
              ? "Chỉ ngừng tiếp nhận đăng ký mới, không hủy chiến dịch."
              : "Kiểm tra thời gian, lý do và số người bị ảnh hưởng trước khi xác nhận."
        }
      />
      {kind === "publish" && (
        <>
          <div className="rounded-xl border border-info/20 bg-info-surface p-5 text-info">
            <p className="font-bold">
              {campaign.status === "DRAFT"
                ? "Bản nháp · Chưa công khai"
                : "Nội dung chiến dịch"}
            </p>
            <p>
              Chiến dịch chỉ công khai sau khi công bố thành công. Ảnh không
              phải điều kiện bắt buộc để công bố.
            </p>
          </div>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <article className="space-y-5 rounded-xl border bg-background p-6">
              <h2 className="text-2xl font-bold wrap-anywhere">
                {campaign.title}
              </h2>
              <p>{campaign.description ?? "Chưa bổ sung mô tả."}</p>
              <p className="text-muted-foreground">
                {campaign.location ?? "Chưa bổ sung địa điểm."}
              </p>
              <p>
                {dateOnly(campaign.startDate)} – {dateOnly(campaign.endDate)} ·{" "}
                {campaign.code}
              </p>
              <hr />
              <h3 className="text-lg font-bold">Ca dự kiến công khai</h3>
              {snapshot.shifts
                .filter((row) => row.status === "SCHEDULED")
                .map((row) => (
                  <section
                    key={row.id}
                    className="space-y-2 rounded-lg border p-4"
                  >
                    <h4 className="font-semibold">{row.name}</h4>
                    <p>
                      {dateTime(row.startsAt)} – {dateTime(row.endsAt)}
                    </p>
                    <p>
                      {row.location} · Sức chứa {row.capacity}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Hạn đăng ký: {dateTime(row.registrationClosesAt)} · Hạn
                      đổi/hủy: {dateTime(row.transferCancelDeadline)}
                    </p>
                  </section>
                ))}
              {snapshot.shifts.length === 0 && <p>Chưa có ca để công bố.</p>}
            </article>
            <aside className="space-y-4 rounded-xl border bg-background p-6">
              <h2 className="text-lg font-bold">
                {campaign.publicationChecks.every((item) => item.passed)
                  ? "Sẵn sàng công bố"
                  : "Cần bổ sung điều kiện"}
              </h2>
              <ul className="space-y-4">
                {campaign.publicationChecks.map((item) => (
                  <li
                    key={item.id}
                    className={
                      item.passed ? "text-brand-strong" : "text-destructive"
                    }
                  >
                    <span aria-hidden="true">{item.passed ? "✓" : "!"} </span>
                    {item.passed ? "Đạt" : "Chưa đạt"}: {item.label}
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </>
      )}
      {kind === "close" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article className="space-y-5 rounded-xl border bg-background p-6">
            <h2 className="text-xl font-bold">{campaign.title}</h2>
            <p>
              {campaign.location} · {dateOnly(campaign.startDate)} –{" "}
              {dateOnly(campaign.endDate)}
            </p>
            <h3 className="font-bold">Điều gì sẽ thay đổi?</h3>
            <p>
              Sau khi đóng, chiến dịch không còn trong danh sách/tìm kiếm công
              khai mặc định. Các ca, đăng ký hiện có và dữ liệu quản lý được giữ
              nguyên.
            </p>
            <p className="text-muted-foreground">
              Không hủy ca, không xóa chiến dịch. Chính sách truy cập link chi
              tiết cũ còn chờ thống nhất.
            </p>
          </article>
          <aside className="space-y-3 rounded-xl border bg-warning-surface p-6">
            <h2 className="font-bold">Phạm vi thao tác</h2>
            <p>Đóng nhận đăng ký toàn chiến dịch</p>
            <p>Hãy kiểm tra tên chiến dịch trước khi xác nhận.</p>
          </aside>
        </div>
      )}
      {kind === "cancel" && shift && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            <article className="space-y-3 rounded-xl border bg-background p-6">
              <h2 className="text-xl font-bold">{shift.name}</h2>
              <p>{campaign.title}</p>
              <p>
                {dateTime(shift.startsAt)} – {dateTime(shift.endsAt)}
              </p>
              <p>{shift.location}</p>
              <p className="font-semibold">
                {shift.registeredCount} người bị ảnh hưởng
              </p>
              <p>{shiftLabels[shift.status]}</p>
              {shift.cancellationReason && (
                <p>Lý do đã hủy: {shift.cancellationReason}</p>
              )}
            </article>
            <div className="rounded-xl border bg-background p-6">
              <FieldInput
                name="reason"
                label="Lý do hủy ca"
                multiline
                value={reason}
                onChange={setReason}
                error={reasonError || command.fields.reason}
                disabled={!permission.allowed || command.locked}
                hint="Lý do được gửi cùng lệnh hủy ca; không hủy từng đăng ký từ giao diện."
              />
            </div>
          </div>
          <aside className="space-y-4 rounded-xl border border-destructive/20 bg-danger-surface p-6">
            <h2 className="font-bold">Hậu quả khi xác nhận</h2>
            <p>
              Hủy {shift.registeredCount} đăng ký hiệu lực của ca này. Chỉ cập
              nhật sau khi hệ thống xác nhận kết quả.
            </p>
            <p>Chỉ được hủy khi còn ít nhất 48 giờ trước bắt đầu ca.</p>
            {permission.deadlineAt && (
              <p>Hạn hủy ca: {dateTime(permission.deadlineAt)} (GMT+7).</p>
            )}
            <p className="text-xs text-muted-foreground">
              Đây không phải hạn đổi/hủy đăng ký tình nguyện viên và không phải
              hạn sửa trước bắt đầu chiến dịch.
            </p>
          </aside>
        </div>
      )}
      <SnapshotTime value={snapshot.serverTime} />
      {!permission.allowed && (
        <p
          role="status"
          className="rounded-lg border border-warning/20 bg-warning-surface p-4 text-warning"
        >
          {permission.reason}
        </p>
      )}
      {!open && <CommandFeedback command={command} />}
      <div className="flex flex-wrap gap-3 border-t pt-5">
        <Button
          ref={trigger}
          variant={kind === "cancel" ? "destructive" : "default"}
          disabled={!permission.allowed || command.locked}
          onClick={review}
        >
          {kind === "cancel" ? "Rà soát và xác nhận hủy" : confirmLabel}
        </Button>
        <Button
          variant="outline"
          disabled={command.locked}
          onClick={() => setReloadOpen(true)}
        >
          Tải trạng thái mới
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Kiểm tra lại dữ liệu và quyền khi gửi. Trạng thái chỉ thay đổi sau kết
        quả xác nhận.
      </p>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!command.locked) setOpen(value);
        }}
      >
        <DialogContent showCloseButton={!command.locked} finalFocus={trigger}>
          <DialogTitle className="pr-7 text-xl font-bold">
            {command.state === "unknown"
              ? "Chưa rõ kết quả"
              : command.state === "pending"
                ? "Yêu cầu đang được xử lý"
                : command.state === "sending"
                  ? "Đang xử lý…"
                  : kind === "cancel"
                    ? "Xác nhận hủy ca?"
                    : kind === "publish"
                      ? "Xác nhận công bố chiến dịch?"
                      : "Xác nhận đóng nhận đăng ký?"}
          </DialogTitle>
          <DialogDescription className="mt-3 text-muted-foreground">
            {description}
          </DialogDescription>
          {kind === "cancel" && (
            <p className="mt-4 rounded-lg bg-muted p-3 wrap-anywhere">
              Lý do: {reason}
            </p>
          )}
          <div className="mt-4">
            <CommandFeedback command={command} />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={command.locked}
              onClick={() => setOpen(false)}
            >
              Quay lại
            </Button>
            {!["unknown", "pending"].includes(command.state) && (
              <Button
                variant={kind === "cancel" ? "destructive" : "default"}
                disabled={command.locked || !permission.allowed}
                loading={command.state === "sending"}
                loadingText="Đang xử lý…"
                onClick={() => void command.run(payload())}
              >
                {confirmLabel}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <LeaveDialog guard={command.guard} />
      <ConfirmDialog
        open={reloadOpen}
        onOpenChange={setReloadOpen}
        title="Tải trạng thái mới?"
        description="Rà soát lại điều kiện và số người bị ảnh hưởng. Lý do đang nhập sẽ được thay bằng dữ liệu mới."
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
