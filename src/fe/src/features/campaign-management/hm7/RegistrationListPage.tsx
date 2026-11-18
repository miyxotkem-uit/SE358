import { useCallback } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/shared/Pagination";
import { ResourceState } from "@/components/shared/ResourceState";
import { ResponsiveDataTable } from "@/components/shared/ResponsiveDataTable";
import { ApiError } from "@/services/http/client";
import { shiftsPath } from "@/routes/paths";
import { downloadWorkbook, exportFilename } from "@/lib/xlsx-export";
import { useResource } from "../hm4/use-resource";
import { ApiLoadError } from "../CoordinatorArea";
import {
  registrationStatusLabels,
  type Hm7Service,
  type RegistrationRow,
} from "./contracts";
import { registrationSheet, scopeLabel, vietnamTime } from "./export";

const PAGE_SIZE = 20;

export default function RegistrationListPage({
  service,
}: {
  service: Hm7Service;
}) {
  const { campaignId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const shiftId = params.get("ca");
  const rawPage = Number(params.get("trang") ?? 1);
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const scope = useResource(
    useCallback(
      (signal: AbortSignal) => service.scope(campaignId, signal),
      [service, campaignId],
    ),
  );
  const list = useResource(
    useCallback(
      (signal: AbortSignal) => service.list(campaignId, shiftId, signal),
      [service, campaignId, shiftId],
    ),
  );
  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "trang") next.delete("trang");
    setParams(next, { replace: key !== "trang" });
  };

  if (scope.status === "loading") return <ResourceState status="loading" />;
  if (scope.status === "error" || !scope.value)
    return <ApiLoadError error={scope.error} onRetry={scope.retry} />;
  const campaign = scope.value;
  const data = list.status === "ready" ? list.value : undefined;
  const limitError =
    list.status === "error" &&
    list.error instanceof ApiError &&
    list.error.code === "EXPORT_LIMIT_EXCEEDED"
      ? list.error
      : null;
  const rows = data?.items ?? [];
  const visible = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <section className="space-y-6">
      <p className="text-sm text-muted-foreground">
        <Link to={shiftsPath(campaign.id)} className="underline">
          {campaign.title}
        </Link>{" "}
        / Danh sách đăng ký
      </p>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div className="min-w-0 space-y-2">
          <h1 className="text-2xl font-bold wrap-anywhere sm:text-3xl">
            Danh sách đăng ký
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            {campaign.code} · {campaign.title}. Chỉ gồm trường được phép dùng
            cho hậu cần; thời gian theo giờ Việt Nam (GMT+7).
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Button variant="outline" onClick={list.retry}>
            <RefreshCw aria-hidden="true" /> Tải lại
          </Button>
          <Button
            disabled={!data || rows.length === 0}
            onClick={() =>
              data &&
              downloadWorkbook(
                exportFilename(`dang-ky_${campaign.code}`, data.dataAsOf),
                [{ name: "Dang ky", rows: registrationSheet(campaign, data) }],
              )
            }
          >
            <Download aria-hidden="true" /> Xuất .xlsx
          </Button>
        </div>
      </div>

      <div className="grid gap-2 md:w-80">
        <label htmlFor="hm7-shift">Phạm vi</label>
        <Select
          id="hm7-shift"
          aria-label="Chọn ca"
          value={shiftId ?? "all"}
          onValueChange={(value) =>
            setParam("ca", value && value !== "all" ? value : null)
          }
          options={[
            { value: "all", label: "Tất cả ca của chiến dịch" },
            ...campaign.shifts.map((row) => ({
              value: row.id,
              label: `${row.name} · ${vietnamTime(row.startTime)}`,
            })),
          ]}
        />
      </div>

      {data && (
        <p role="status" className="flex flex-wrap items-center gap-2">
          <strong>{data.total} đăng ký</strong>
          <span className="text-muted-foreground">
            · {scopeLabel(campaign, data.shiftId)} · Dữ liệu lúc{" "}
            {vietnamTime(data.dataAsOf)} · Giới hạn xuất {data.limit} hàng
          </span>
        </p>
      )}

      {limitError ? (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-destructive/40 bg-background p-5"
        >
          <p className="font-semibold">Phạm vi vượt giới hạn xuất</p>
          <p>
            {limitError.serverMessage ??
              `Phạm vi có ${String(limitError.details?.total ?? "nhiều")} đăng ký, vượt giới hạn ${String(limitError.details?.limit ?? "")}.`}{" "}
            Hệ thống không cắt bớt hàng; hãy chọn một ca để thu hẹp phạm vi.
          </p>
        </div>
      ) : list.status === "error" ? (
        <ApiLoadError error={list.error} onRetry={list.retry} />
      ) : list.status === "ready" && rows.length === 0 ? (
        <ResourceState
          status="empty"
          message="Chưa có đăng ký nào trong phạm vi này, nên không có tệp để xuất."
        />
      ) : (
        <ResponsiveDataTable<RegistrationRow>
          caption="Danh sách đăng ký"
          status={list.status === "ready" ? "ready" : "loading"}
          rows={visible}
          getRowKey={(row) => row.registrationId}
          columns={[
            {
              key: "name",
              title: "Họ tên",
              render: (row) => row.volunteerName,
            },
            {
              key: "contact",
              title: "Liên hệ",
              render: (row) => (
                <span className="wrap-anywhere">
                  {row.email}
                  {row.phone && (
                    <>
                      <br />
                      {row.phone}
                    </>
                  )}
                </span>
              ),
            },
            {
              key: "shift",
              title: "Ca",
              render: (row) => (
                <>
                  {row.shiftName}
                  <br />
                  <span className="text-muted-foreground">
                    {vietnamTime(row.shiftStartTime)}
                  </span>
                </>
              ),
            },
            {
              key: "status",
              title: "Trạng thái",
              render: (row) => <StatusBadge row={row} />,
            },
            {
              key: "at",
              title: "Đăng ký lúc",
              render: (row) => vietnamTime(row.registeredAt),
            },
          ]}
          renderCard={(row) => (
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{row.volunteerName}</p>
                <StatusBadge row={row} />
              </div>
              <p>
                {row.shiftName} · {vietnamTime(row.shiftStartTime)}
              </p>
              <p className="text-muted-foreground">
                {row.email}
                {row.phone && ` · ${row.phone}`}
              </p>
            </div>
          )}
        />
      )}
      {rows.length > PAGE_SIZE && (
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          totalItems={rows.length}
          onPageChange={(value) =>
            setParam("trang", value > 1 ? String(value) : null)
          }
        />
      )}
    </section>
  );
}

function StatusBadge({ row }: { row: RegistrationRow }) {
  return (
    <Badge tone={row.status === "CONFIRMED" ? "success" : "neutral"}>
      {registrationStatusLabels[row.status]}
    </Badge>
  );
}
