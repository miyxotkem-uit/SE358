import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ResourceState } from "@/components/shared/ResourceState";
import { Pagination } from "@/components/shared/Pagination";
import { CampaignSearchForm } from "./CampaignSearchForm";
import { CampaignGrid, CatalogLoadError } from "./CatalogUI";
import {
  CatalogError,
  type CampaignSearch,
  type PublicDependencies,
} from "./contracts";
import { readSearch, searchParams, validateSearch } from "./search";
import { useResource } from "./use-resource";

export default function CampaignListPage({
  dependencies,
}: {
  dependencies: PublicDependencies;
}) {
  const [params, setParams] = useSearchParams();
  const query = useMemo(() => readSearch(params), [params]);
  const update = (next: CampaignSearch) => setParams(searchParams(next));
  const filtered =
    !!query.q || !!query.from || !!query.to || query.availableOnly;
  return (
    <section className="site-container space-y-8 py-10 lg:py-14">
      <div className="space-y-3">
        <Badge tone="success">MÙA HÈ 2027</Badge>
        <h1 className="max-w-4xl text-[34px] leading-tight font-bold lg:text-[48px]">
          Khám phá chiến dịch tình nguyện
        </h1>
        <p className="text-base text-muted-foreground lg:text-lg">
          Chọn một nơi để đến. Tìm một việc có ý nghĩa để cùng làm.
        </p>
      </div>
      <CampaignSearchForm
        key={`search:${params}`}
        initialValues={query}
        showAvailability
      />
      {filtered && (
        <div
          className="flex flex-wrap items-center gap-2"
          aria-label="Bộ lọc đang áp dụng"
        >
          {query.q && <Badge>Từ khóa: {query.q}</Badge>}
          {query.from && <Badge>Từ ngày: {query.from}</Badge>}
          {query.to && <Badge>Đến ngày: {query.to}</Badge>}
          {query.availableOnly && <Badge>Còn chỗ, còn hạn</Badge>}
          <Button variant="ghost" onClick={() => setParams({})}>
            Đặt lại bộ lọc
          </Button>
        </div>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Tất cả thời gian theo giờ Việt Nam (GMT+7).
        </p>
        <div className="grid gap-2 sm:w-64">
          <label htmlFor="catalog-sort" className="text-sm">
            Sắp xếp chiến dịch
          </label>
          <Select
            id="catalog-sort"
            aria-label="Sắp xếp chiến dịch"
            value={query.sort}
            onValueChange={(value) =>
              update({
                ...query,
                sort: value === "start-desc" ? "start-desc" : "start-asc",
                page: 1,
              })
            }
            options={[
              { value: "start-asc", label: "Ngày bắt đầu: Sớm nhất" },
              { value: "start-desc", label: "Ngày bắt đầu: Muộn nhất" },
            ]}
          />
        </div>
      </div>
      <ListResults
        key={`results:${params}`}
        query={query}
        dependencies={dependencies}
        filtered={filtered}
        reset={() => setParams({})}
        onPage={(page) => update({ ...query, page })}
      />
    </section>
  );
}
function ListResults({
  query,
  dependencies,
  filtered,
  reset,
  onPage,
}: {
  query: CampaignSearch;
  dependencies: PublicDependencies;
  filtered: boolean;
  reset: () => void;
  onPage: (page: number) => void;
}) {
  const load = useCallback(
    (signal: AbortSignal) => {
      if (Object.keys(validateSearch(query)).length)
        return Promise.reject(
          new CatalogError("VALIDATION", "Kiểm tra lại khoảng ngày tìm kiếm."),
        );
      return dependencies.service.list(query, signal);
    },
    [dependencies.service, query],
  );
  const resource = useResource(load, dependencies.refreshKey);
  if (Object.keys(validateSearch(query)).length)
    return (
      <p
        role="alert"
        className="rounded-xl border border-destructive/20 bg-danger-surface p-5 text-destructive"
      >
        Khoảng ngày tìm kiếm chưa hợp lệ. Sửa ngày trong bộ lọc để tiếp tục.
      </p>
    );
  if (resource.status === "loading") return <ResourceState status="loading" />;
  if (resource.status === "error")
    return <CatalogLoadError error={resource.error} retry={resource.retry} />;
  const result = resource.value!;
  return (
    <div className="space-y-6">
      <p role="status" className="font-semibold">
        {result.totalItems} chiến dịch phù hợp
      </p>
      {result.totalItems === 0 ? (
        <ResourceState
          status={filtered ? "no-results" : "empty"}
          onReset={reset}
        />
      ) : (
        <CampaignGrid items={result.items} />
      )}
      <Pagination
        page={result.page}
        pageSize={result.pageSize}
        totalItems={result.totalItems}
        onPageChange={onPage}
      />
      <p className="text-xs text-muted-foreground">
        Số liệu tại lần tải gần nhất:{" "}
        {new Intl.DateTimeFormat("vi-VN", {
          timeZone: "Asia/Ho_Chi_Minh",
          dateStyle: "short",
          timeStyle: "short",
        }).format(new Date(result.serverTime))}{" "}
        (GMT+7).
      </p>
    </div>
  );
}
