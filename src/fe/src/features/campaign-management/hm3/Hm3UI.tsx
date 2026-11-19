import { useId, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { ResourceState } from "@/components/shared/ResourceState";
import { Badge } from "@/components/ui/badge";
import { activityPath, campaignManagePath, shiftsPath } from "@/routes/paths";
import { Hm3Error, type ManagedCampaign } from "./contracts";
import { campaignStatus, DRAFT_VISIBILITY_LABEL } from "./presentation";

export function Hm3Link({
  to,
  children,
  state,
  primary = false,
}: {
  to: string;
  children: ReactNode;
  state?: unknown;
  primary?: boolean;
}) {
  return (
    <Button
      nativeButton={false}
      role="link"
      variant={primary ? "default" : "outline"}
      render={<Link to={to} state={state} />}
    >
      {children}
    </Button>
  );
}
export function Hm3Heading({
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
export function CampaignContext({
  campaign,
  active,
  from,
  shiftsAvailable = true,
}: {
  campaign: ManagedCampaign;
  active: "info" | "activities";
  from: string;
  shiftsAvailable?: boolean;
}) {
  const status = campaignStatus[campaign.status];
  return (
    <div className="space-y-5">
      <Link
        to={from}
        className="inline-flex min-h-11 items-center gap-2 font-medium text-muted-foreground hover:text-brand-strong"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Quay lại danh sách
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm font-semibold tracking-wide text-muted-foreground">
          {campaign.code}
        </p>
        <Badge tone={status.tone}>{status.label}</Badge>
        {campaign.status === "DRAFT" && (
          <Badge tone="warning">{DRAFT_VISIBILITY_LABEL}</Badge>
        )}
      </div>
      <h2 className="text-2xl font-bold wrap-anywhere">{campaign.title}</h2>
      <nav
        aria-label="Nội dung chiến dịch"
        className="flex max-w-full gap-1 overflow-x-auto border-b pb-2"
      >
        {[
          {
            id: "info",
            label: "Thông tin",
            to: campaignManagePath(campaign.id),
          },
          {
            id: "activities",
            label: "Hoạt động",
            to: activityPath(campaign.id),
          },
        ].map((tab) => (
          <Link
            key={tab.id}
            to={tab.to}
            state={{ from }}
            aria-current={active === tab.id ? "page" : undefined}
            className={`inline-flex min-h-11 shrink-0 items-center rounded-md px-4 font-semibold ${active === tab.id ? "bg-secondary text-brand-strong" : "text-muted-foreground hover:bg-muted"}`}
          >
            {tab.label}
          </Link>
        ))}
        {shiftsAvailable ? (
          <Link
            to={shiftsPath(campaign.id)}
            state={{ from }}
            className="inline-flex min-h-11 shrink-0 items-center rounded-md px-4 font-semibold text-muted-foreground"
          >
            Ca tình nguyện
          </Link>
        ) : (
          <span
            aria-disabled="true"
            title="Ca tình nguyện chưa sẵn sàng"
            className="inline-flex min-h-11 shrink-0 items-center px-4 text-muted-foreground"
          >
            Ca tình nguyện
          </span>
        )}
      </nav>
    </div>
  );
}
export function Hm3Field({
  name,
  label,
  value,
  onChange,
  error,
  hint,
  required,
  disabled,
  multiline,
  type = "text",
}: {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  multiline?: boolean;
  type?: "text" | "date";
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
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={5}
          className="w-full min-w-0 resize-y rounded-lg border bg-background p-4 disabled:opacity-50 aria-invalid:border-destructive"
        />
      ) : (
        <Input {...aria} type={type} value={value} onValueChange={onChange} />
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
export function Hm3LoadError({
  error,
  retry,
  back,
}: {
  error: unknown;
  retry: () => void;
  back?: () => void;
}) {
  const forbidden =
    error instanceof Hm3Error &&
    ["FORBIDDEN", "UNAUTHENTICATED"].includes(error.code);
  if (error instanceof Hm3Error && error.code === "NOT_FOUND")
    return (
      <section className="space-y-3 rounded-xl border bg-background p-8">
        <h1 className="text-2xl font-bold">Không tìm thấy nội dung</h1>
        <p>{error.message}</p>
        {back && (
          <Button variant="outline" onClick={back}>
            Quay lại
          </Button>
        )}
      </section>
    );
  return (
    <ResourceState
      status={forbidden ? "forbidden" : "error"}
      message={
        error instanceof Error ? error.message : "Chưa tải được dữ liệu."
      }
      onRetry={retry}
      onBack={back}
    />
  );
}
