import { use, useCallback, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ResourceState } from "@/components/shared/ResourceState";
import { ApiError, createApiClient } from "@/services/http/client";
import { createApiConfig } from "@/services/config";
import { campaignPath } from "@/routes/paths";
import { useResource } from "../hm4/use-resource";
import type { PublicReportService } from "./contracts";
import { createHttpPublicReportService } from "./http-service";
import { AsOf, MetricGrid } from "./ReportPage";

export const NOT_PUBLISHED = "Chiến dịch chưa có báo cáo được công bố";

const demo =
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === "true"
    ? import("../operations-demo")
    : null;

/** Khách không cần token: client riêng, không gắn bearer (AC06). Dev bật VITE_USE_MOCK thì dùng chung runtime demo. */
export default function PublicReportRoute() {
  const demoService = demo ? use(demo).operationsDemo.reports : null;
  const service = useMemo(
    () =>
      demoService ??
      createHttpPublicReportService(
        createApiClient(
          createApiConfig(
            import.meta.env.VITE_API_BASE_URL ||
              `${window.location.origin}/api/v1`,
          ),
        ),
      ),
    [demoService],
  );
  return <PublicReportPage service={service} />;
}

export function PublicReportPage({
  service,
}: {
  service: PublicReportService;
}) {
  const { campaignId = "" } = useParams();
  const resource = useResource(
    useCallback(
      (signal: AbortSignal) => service.published(campaignId, signal),
      [service, campaignId],
    ),
  );
  if (resource.status === "loading") return <ResourceState status="loading" />;
  if (resource.status === "error" || !resource.value) {
    const missing =
      resource.error instanceof ApiError && resource.error.status === 404;
    return (
      <div className="space-y-4">
        <ResourceState
          status={missing ? "empty" : "error"}
          message={
            missing ? NOT_PUBLISHED : "Chưa tải được báo cáo. Vui lòng thử lại."
          }
          onRetry={missing ? undefined : resource.retry}
        />
        <Link
          to={campaignPath(campaignId)}
          className="text-brand-strong underline"
        >
          Về trang chiến dịch
        </Link>
      </div>
    );
  }
  const report = resource.value;
  // Chỉ trường tổng hợp; không hiển thị version, trạng thái hay lý do thu hồi.
  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold wrap-anywhere sm:text-3xl">
          Báo cáo · {report.payload.scope.campaignTitle}
        </h1>
        <p className="wrap-anywhere text-muted-foreground">
          Mã chiến dịch {report.payload.scope.campaignCode} · Số liệu tính đến{" "}
          <AsOf value={report.dataAsOf} />
        </p>
        <p className="text-sm wrap-anywhere text-muted-foreground">
          Mã bản báo cáo: <span className="font-mono">{report.id}</span>
        </p>
      </div>
      <MetricGrid metrics={report.payload.metrics} />
      <Link
        to={campaignPath(campaignId)}
        className="text-brand-strong underline"
      >
        Về trang chiến dịch
      </Link>
    </section>
  );
}
