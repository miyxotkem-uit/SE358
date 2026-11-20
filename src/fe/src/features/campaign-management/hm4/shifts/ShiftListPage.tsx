import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FilterBar } from "@/components/shared/FilterBar";
import { Pagination } from "@/components/shared/Pagination";
import { ShiftCard } from "@/components/shared/ShiftCard";
import { ResourceState } from "@/components/shared/ResourceState";
import {
  campaignManagePath,
  campaignReportPath,
  coordinatorRegistrationsPath,
  shiftAttendancePath,
} from "@/routes/paths";
import type { Hm4Snapshot } from "../contracts";
import { ActionLink, Heading, SnapshotTime } from "../Hm4UI";
import {
  dateTime,
  toVietnamInput,
  normalize,
  shiftCancelPath,
  shiftFormPath,
  shiftLabels,
} from "../presentation";

export default function ShiftListPage({
  snapshot,
  reload,
}: {
  snapshot: Hm4Snapshot;
  reload: () => void;
}) {
  const { campaign, shifts } = snapshot;
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const status = params.get("status") ?? "all";
  const activity = params.get("activity") ?? "all";
  const rawPage = Number(params.get("page") ?? 1);
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const pageSize = 3;
  const filtered = !!query || status !== "all" || activity !== "all";
  const rows = shifts.filter(
    (row) =>
      normalize(row.name + " " + row.location).includes(normalize(query)) &&
      (status === "all" || row.status === status) &&
      (activity === "all" || (row.activityId ?? "_") === activity),
  );
  const visible = rows.slice((page - 1) * pageSize, page * pageSize);
  const from = location.pathname + location.search;
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === "all" || (key === "page" && value === "1"))
      next.delete(key);
    else next.set(key, value);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: key !== "page" });
  };
  const reset = () => setParams({}, { replace: true });
  return (
    <section className="space-y-6">
      <Heading
        title="Ca tình nguyện"
        subtitle={`${campaign.title} · Thời gian theo giờ Việt Nam (GMT+7).`}
        action={
          <>
            {campaign.actions.createShift.allowed && (
              <ActionLink
                to={shiftFormPath(campaign.id, null)}
                state={{ from }}
                primary
              >
                Tạo ca
              </ActionLink>
            )}
            <ActionLink to={coordinatorRegistrationsPath(campaign.id)}>
              Danh sách đăng ký
            </ActionLink>
            <ActionLink to={campaignReportPath(campaign.id)}>
              Báo cáo
            </ActionLink>
            {campaign.status === "DRAFT" && (
              <ActionLink
                to={`${campaignManagePath(campaign.id)}/cong-bo`}
                state={{ from }}
              >
                Xem trước & công bố
              </ActionLink>
            )}
            {campaign.status === "PUBLISHED" && (
              <ActionLink
                to={`${campaignManagePath(campaign.id)}/dong-dang-ky`}
                state={{ from }}
              >
                Đóng nhận đăng ký
              </ActionLink>
            )}
          </>
        }
      />
      {!campaign.actions.createShift.allowed && (
        <p className="text-muted-foreground">
          {campaign.actions.createShift.reason}
        </p>
      )}
      <FilterBar
        label="Tìm ca tình nguyện"
        query={query}
        onQueryChange={(value) => update("q", value)}
        onReset={reset}
        placeholder="Tên ca hoặc địa điểm"
      >
        <div className="grid gap-2 md:w-44">
          <label htmlFor="hm4-status">Trạng thái ca</label>
          <Select
            id="hm4-status"
            value={status}
            aria-label="Trạng thái ca"
            onValueChange={(value) => update("status", value ?? "all")}
            options={[
              { value: "all", label: "Tất cả trạng thái" },
              ...Object.entries(shiftLabels).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
        </div>
        <div className="grid gap-2 md:w-52">
          <label htmlFor="hm4-activity">Hoạt động</label>
          <Select
            id="hm4-activity"
            value={activity}
            aria-label="Lọc hoạt động"
            onValueChange={(value) => update("activity", value ?? "all")}
            options={[
              { value: "all", label: "Tất cả hoạt động" },
              { value: "_", label: "Không gắn hoạt động" },
              ...campaign.activities.map((row) => ({
                value: row.id,
                label: row.name,
              })),
            ]}
          />
        </div>
      </FilterBar>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status">Có {rows.length} ca phù hợp</p>
        <Button variant="outline" onClick={reload}>
          Tải trạng thái mới
        </Button>
      </div>
      <SnapshotTime value={snapshot.serverTime} />
      {rows.length === 0 ? (
        <ResourceState
          status={filtered ? "no-results" : "empty"}
          onReset={reset}
        />
      ) : (
        <ul aria-label="Danh sách ca tình nguyện" className="space-y-6">
          {visible.map((row) => (
            <li key={row.id} className="space-y-3">
              <ShiftCard
                campaignId={campaign.id}
                shiftId={row.id}
                title={row.name}
                dateLabel={new Intl.DateTimeFormat("vi-VN", {
                  timeZone: "Asia/Ho_Chi_Minh",
                  dateStyle: "short",
                }).format(new Date(row.startsAt))}
                timeLabel={`${toVietnamInput(row.startsAt).slice(11)}–${toVietnamInput(row.endsAt).slice(11)}`}
                meetingPoint={row.location}
                capacityLabel={`${row.registeredCount} đăng ký hiệu lực · Sức chứa ${row.capacity}`}
                statusLabel={shiftLabels[row.status]}
                statusTone={
                  row.status === "CANCELLED"
                    ? "danger"
                    : row.status === "COMPLETED"
                      ? "neutral"
                      : "success"
                }
                actionLabel="Chỉnh sửa"
                canSelect={row.actions.edit.allowed}
                actionHint={
                  row.actions.edit.reason ??
                  `Còn ${row.capacity - row.registeredCount}/${row.capacity} chỗ · Đóng đăng ký: ${dateTime(row.registrationClosesAt)}`
                }
                onSelectShift={() =>
                  navigate(shiftFormPath(campaign.id, row.activityId, row.id), {
                    state: { from },
                  })
                }
              />
              <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>
                    {campaign.activities.find(
                      (item) => item.id === row.activityId,
                    )?.name ?? "Không gắn hoạt động"}
                  </p>
                  {row.cancellationReason && (
                    <p className="text-destructive">
                      Không nhận đăng ký · {row.cancellationReason}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-3">
                  <ActionLink
                    to={shiftAttendancePath(campaign.id, row.id)}
                    state={{ from }}
                    label={`Điểm danh ca ${row.name}`}
                  >
                    Điểm danh
                  </ActionLink>
                  <ActionLink
                    to={shiftCancelPath(campaign.id, row.activityId, row.id)}
                    state={{ from }}
                    label={`Rà soát hủy ca ${row.name}`}
                  >
                    Rà soát hủy
                  </ActionLink>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination
        page={page}
        pageSize={pageSize}
        totalItems={rows.length}
        onPageChange={(value) => update("page", String(value))}
      />
    </section>
  );
}
