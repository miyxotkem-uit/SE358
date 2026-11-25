import { useCallback } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  Layers3,
  MapPin,
  Plus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { FilterBar } from "@/components/shared/FilterBar";
import { Pagination } from "@/components/shared/Pagination";
import { ResourceState } from "@/components/shared/ResourceState";
import { activityPath, campaignManagePath, paths } from "@/routes/paths";
import type { CampaignStatus, Hm3Dependencies } from "./contracts";
import {
  campaignStatus,
  dateLabel,
  DRAFT_VISIBILITY_LABEL,
} from "./presentation";
import { Hm3Heading, Hm3Link, Hm3LoadError } from "./Hm3UI";
import { useResource } from "./use-resource";

export default function CampaignListPage({
  dependencies,
}: {
  dependencies: Hm3Dependencies;
}) {
  const { service, access } = dependencies;
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const q = params.get("q") ?? "";
  const rawStatus = params.get("status");
  const status: CampaignStatus | "ALL" =
    rawStatus && Object.hasOwn(campaignStatus, rawStatus)
      ? (rawStatus as CampaignStatus)
      : "ALL";
  const rawPage = Number(params.get("page") ?? 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const pageSize = 3;
  const load = useCallback(
    (signal: AbortSignal) =>
      service.list({ q, status, page, pageSize }, signal),
    [service, q, status, page],
  );
  const resource = useResource(load);
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: true });
  };
  const from = `${location.pathname}${location.search}`;
  return (
    <div className="space-y-7">
      <Hm3Heading
        title={dependencies.listTitle ?? "Chiến dịch được giao"}
        subtitle="Theo dõi thông tin và hoạt động của các chiến dịch trong phạm vi quản lý."
        action={
          access.canCreate && (
            <Hm3Link primary to={paths.campaignCreate} state={{ from }}>
              <Plus aria-hidden="true" className="size-4" />
              Tạo chiến dịch
            </Hm3Link>
          )
        }
      />
      <FilterBar
        query={q}
        onQueryChange={(value) => update("q", value)}
        onReset={() => setParams({}, { replace: true })}
        label="Tìm chiến dịch"
        placeholder="Tên, mã hoặc địa điểm"
      >
        <div className="grid gap-2 md:w-48">
          <label htmlFor="hm3-status" className="text-sm font-semibold">
            Trạng thái
          </label>
          <Select
            id="hm3-status"
            aria-label="Trạng thái"
            value={status}
            onValueChange={(value) =>
              update("status", value === "ALL" ? "" : (value ?? ""))
            }
            options={[
              { value: "ALL", label: "Tất cả trạng thái" },
              ...Object.entries(campaignStatus).map(([value, item]) => ({
                value,
                label: item.label,
              })),
            ]}
          />
        </div>
      </FilterBar>
      {resource.status === "loading" ? (
        <ResourceState status="loading" />
      ) : resource.status === "error" ? (
        <Hm3LoadError error={resource.error} retry={resource.retry} />
      ) : (
        resource.value && (
          <>
            <p role="status" className="text-muted-foreground">
              Có{" "}
              <strong className="text-foreground">
                {resource.value.totalItems}
              </strong>{" "}
              chiến dịch phù hợp
            </p>
            {resource.value.items.length === 0 ? (
              <ResourceState
                status={q || status !== "ALL" ? "no-results" : "empty"}
                message={
                  q || status !== "ALL"
                    ? "Thử đổi từ khóa hoặc đặt lại bộ lọc."
                    : "Các chiến dịch được phân công sẽ xuất hiện tại đây."
                }
                onReset={() => setParams({})}
              />
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {resource.value.items.map((campaign) => (
                  <article
                    key={campaign.id}
                    className="flex min-w-0 flex-col rounded-xl border bg-background p-5 sm:p-6"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-bold tracking-wider text-muted-foreground">
                        {campaign.code}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={campaignStatus[campaign.status].tone}>
                          {campaignStatus[campaign.status].label}
                        </Badge>
                        {campaign.status === "DRAFT" && (
                          <Badge tone="warning">
                            {DRAFT_VISIBILITY_LABEL}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <h2 className="text-xl font-bold wrap-anywhere">
                      {campaign.title}
                    </h2>
                    <div className="my-5 space-y-3 text-sm text-muted-foreground">
                      <p className="flex items-start gap-2">
                        <MapPin
                          className="mt-0.5 size-4 shrink-0"
                          aria-hidden="true"
                        />
                        {campaign.location || "Chưa có địa điểm"}
                      </p>
                      <p className="flex items-start gap-2">
                        <CalendarDays
                          className="mt-0.5 size-4 shrink-0"
                          aria-hidden="true"
                        />
                        {dateLabel(campaign.startDate)} –{" "}
                        {dateLabel(campaign.endDate)}
                      </p>
                      <p className="flex items-start gap-2">
                        <Layers3
                          className="mt-0.5 size-4 shrink-0"
                          aria-hidden="true"
                        />
                        {campaign.activityCount} hoạt động ·{" "}
                        {campaign.shiftCount} ca tình nguyện
                      </p>
                    </div>
                    <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 border-t pt-4">
                      <Link
                        to={campaignManagePath(campaign.id)}
                        state={{ from }}
                        aria-label={`Thông tin ${campaign.title}`}
                        className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand-strong"
                      >
                        Thông tin
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </Link>
                      <Link
                        to={activityPath(campaign.id)}
                        state={{ from }}
                        aria-label={`Hoạt động ${campaign.title}`}
                        className="inline-flex min-h-11 items-center font-semibold text-muted-foreground"
                      >
                        Hoạt động
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
            <Pagination
              page={page}
              pageSize={pageSize}
              totalItems={resource.value.totalItems}
              onPageChange={(value) => update("page", String(value))}
            />
          </>
        )
      )}
    </div>
  );
}
