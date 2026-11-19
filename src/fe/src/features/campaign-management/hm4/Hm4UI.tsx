import { useId, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ResourceState } from "@/components/shared/ResourceState";
import { activityPath, campaignManagePath, shiftsPath } from "@/routes/paths";
import { Hm4Error, type Hm4Snapshot } from "./contracts";
import {
  campaignLabels,
  dateTime,
  DRAFT_VISIBILITY_LABEL,
} from "./presentation";
import type { useCommand } from "./use-command";

export function ActionLink({
  to,
  children,
  state,
  primary = false,
  label,
}: {
  to: string;
  children: ReactNode;
  state?: unknown;
  primary?: boolean;
  label?: string;
}) {
  return (
    <Button
      nativeButton={false}
      role="link"
      aria-label={label}
      variant={primary ? "default" : "outline"}
      render={<Link to={to} state={state} />}
    >
      {children}
    </Button>
  );
}
export function Heading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
      <div className="min-w-0 space-y-2">
        <h1 className="text-2xl font-bold wrap-anywhere sm:text-3xl">
          {title}
        </h1>
        <p className="max-w-2xl text-muted-foreground">{subtitle}</p>
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-3">{action}</div>}
    </div>
  );
}
export function CampaignHeader({
  snapshot,
  hm3Available = true,
  active = "shifts",
}: {
  snapshot: Hm4Snapshot;
  hm3Available?: boolean;
  active?: "info" | "shifts";
}) {
  const campaign = snapshot.campaign;
  const tabs = [
    { id: "info", label: "Thông tin", to: campaignManagePath(campaign.id) },
    { id: "activities", label: "Hoạt động", to: activityPath(campaign.id) },
    { id: "shifts", label: "Ca tình nguyện", to: shiftsPath(campaign.id) },
  ];
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Điều phối / {campaign.title} /{" "}
        {active === "shifts" ? "Ca tình nguyện" : "Thông tin"}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-bold wrap-anywhere">{campaign.title}</h2>
        <Badge tone={campaign.status === "PUBLISHED" ? "success" : "neutral"}>
          {campaignLabels[campaign.status]}
        </Badge>
        {campaign.status === "DRAFT" && (
          <Badge tone="warning">{DRAFT_VISIBILITY_LABEL}</Badge>
        )}
        <span className="text-sm text-muted-foreground">{campaign.code}</span>
      </div>
      <nav
        aria-label="Nội dung chiến dịch"
        className="flex max-w-full gap-1 overflow-x-auto border-b pb-2"
      >
        {tabs.map((tab) =>
          tab.id === "shifts" || hm3Available ? (
            <Link
              key={tab.id}
              to={tab.to}
              aria-current={active === tab.id ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-md px-4 font-semibold ${active === tab.id ? "bg-secondary text-brand-strong" : "text-muted-foreground hover:bg-muted"}`}
            >
              {tab.label}
            </Link>
          ) : (
            <span
              key={tab.id}
              aria-disabled="true"
              aria-current={active === tab.id ? "page" : undefined}
              title="Màn HM3 chưa được ghép trên nhánh này"
              className={`inline-flex min-h-11 shrink-0 items-center rounded-md px-4 ${active === tab.id ? "bg-secondary font-semibold text-brand-strong" : "text-muted-foreground"}`}
            >
              {tab.label}
            </span>
          ),
        )}
      </nav>
    </div>
  );
}
export function FieldInput({
  name,
  label,
  value,
  onChange,
  error,
  hint,
  disabled,
  type = "text",
  multiline,
  required = true,
  min,
  max,
}: {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  disabled?: boolean;
  type?: "text" | "number" | "datetime-local";
  multiline?: boolean;
  required?: boolean;
  min?: string;
  max?: string;
}) {
  const id = useId();
  const aria = {
    id,
    name,
    disabled,
    "aria-invalid": !!error,
    "aria-required": required,
    "aria-describedby": `${id}-hint${error ? ` ${id}-error` : ""}`,
  };
  return (
    <Field>
      <FieldLabel htmlFor={id}>
        {label}
        {required && (
          <span aria-hidden="true" className="text-destructive">
            {" "}
            *
          </span>
        )}
      </FieldLabel>
      {multiline ? (
        <textarea
          {...aria}
          rows={4}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full min-w-0 rounded-lg border bg-background p-4 disabled:opacity-50 aria-invalid:border-destructive"
        />
      ) : (
        <Input
          {...aria}
          type={type}
          step={type === "number" ? "1" : undefined}
          min={min}
          max={max}
          value={value}
          onValueChange={onChange}
        />
      )}
      <p id={`${id}-hint`} className="text-xs text-muted-foreground">
        {hint}
      </p>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </Field>
  );
}
export function LoadError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  if (error instanceof Hm4Error && error.code === "NOT_FOUND")
    return (
      <section className="space-y-3 rounded-xl border bg-background p-8">
        <h1 className="text-2xl font-bold">Không tìm thấy dữ liệu</h1>
        <p>{error.message}</p>
      </section>
    );
  return (
    <ResourceState
      status={
        error instanceof Hm4Error &&
        ["FORBIDDEN", "UNAUTHENTICATED"].includes(error.code)
          ? "forbidden"
          : "error"
      }
      message={
        error instanceof Error ? error.message : "Chưa tải được dữ liệu."
      }
      onRetry={retry}
    />
  );
}
export function SnapshotTime({ value }: { value: string }) {
  return (
    <p className="text-xs text-muted-foreground">
      Số liệu từ hệ thống · Cập nhật {dateTime(value)} · Giờ Việt Nam (GMT+7)
    </p>
  );
}
export function CommandFeedback({
  command,
}: {
  command: ReturnType<typeof useCommand>;
}) {
  return (
    <div className="space-y-3" data-command-state={command.state}>
      {command.state === "sending" && (
        <p role="status">Đang xử lý… Chưa xác nhận thay đổi.</p>
      )}
      {command.error && (
        <p
          role={command.state === "pending" ? "status" : "alert"}
          className="rounded-lg border border-warning/20 bg-warning-surface p-4 text-warning"
        >
          {command.error}
        </p>
      )}
      {["pending", "unknown"].includes(command.state) && (
        <Button type="button" variant="outline" onClick={command.check}>
          Kiểm tra kết quả
        </Button>
      )}
    </div>
  );
}
export function LeaveDialog({
  guard,
}: {
  guard: ReturnType<typeof useCommand>["guard"];
}) {
  return (
    <ConfirmDialog
      open={guard.open}
      onOpenChange={guard.setOpen}
      title="Bỏ thay đổi chưa lưu?"
      description="Dữ liệu đang nhập chưa được lưu. Bạn có thể quay lại để tiếp tục chỉnh sửa."
      confirmLabel="Bỏ thay đổi"
      cancelLabel="Tiếp tục chỉnh sửa"
      destructive
      onConfirm={guard.leave}
    />
  );
}
