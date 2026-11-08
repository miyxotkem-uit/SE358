import { useCallback, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { FilterBar } from "@/components/shared/FilterBar";
import { Pagination } from "@/components/shared/Pagination";
import { ResourceState } from "@/components/shared/ResourceState";
import { ResponsiveDataTable } from "@/components/shared/ResponsiveDataTable";
import { activityPath } from "@/routes/paths";
import type {
  ActivityDraft,
  Hm3Dependencies,
  ManagedActivity,
  ManagedCampaign,
} from "./contracts";
import {
  CampaignContext,
  Hm3Field,
  Hm3Heading,
  Hm3Link,
  Hm3LoadError,
} from "./Hm3UI";
import { activityErrors, normalizeSearch } from "./validation";
import { useResource } from "./use-resource";
import { useCommand } from "./use-command";

export default function ActivitiesPage({
  campaignId,
  activityId,
  editing,
  dependencies,
  from,
}: {
  campaignId: string;
  activityId?: string;
  editing: boolean;
  dependencies: Hm3Dependencies;
  from: string;
}) {
  const navigate = useNavigate();
  const load = useCallback(
    async (signal: AbortSignal) => {
      const [campaign, activities] = await Promise.all([
        dependencies.service.campaign(campaignId, signal),
        dependencies.service.activities(campaignId, signal),
      ]);
      return { campaign, activities };
    },
    [dependencies.service, campaignId],
  );
  const resource = useResource(load);
  if (resource.status === "loading") return <ResourceState status="loading" />;
  if (resource.status === "error")
    return (
      <Hm3LoadError
        error={resource.error}
        retry={resource.retry}
        back={() => navigate(from)}
      />
    );
  const { campaign, activities } = resource.value!;
  if (editing) {
    if (!campaign.canEdit)
      return (
        <ResourceState
          status="forbidden"
          message="Bạn chỉ có quyền xem hoạt động."
          onBack={() =>
            navigate(activityPath(campaign.id), { state: { from } })
          }
        />
      );
    const activity = activityId
      ? activities.find((row) => row.id === activityId)
      : undefined;
    if (activityId && !activity)
      return (
        <section className="space-y-4">
          <h1 className="text-2xl font-bold">Không tìm thấy hoạt động</h1>
          <Hm3Link to={activityPath(campaign.id)} state={{ from }}>
            Về danh sách hoạt động
          </Hm3Link>
        </section>
      );
    return (
      <ActivityEditor
        key={`${activity?.id ?? "new"}-${activity?.version ?? 0}`}
        dependencies={dependencies}
        campaign={campaign}
        activity={activity}
        from={from}
        reload={resource.retry}
      />
    );
  }
  return (
    <ActivityList
      campaign={campaign}
      activities={activities}
      dependencies={dependencies}
      from={from}
    />
  );
}
function ActivityList({
  campaign,
  activities,
  dependencies,
  from,
}: {
  campaign: ManagedCampaign;
  activities: readonly ManagedActivity[];
  dependencies: Hm3Dependencies;
  from: string;
}) {
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const rawPage = Number(params.get("page") ?? 1);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const filtered = activities.filter((row) =>
    normalizeSearch(`${row.name} ${row.description ?? ""}`).includes(
      normalizeSearch(q),
    ),
  );
  const state = { from, activitySearch: location.search };
  const edit = (row: ManagedActivity) =>
    campaign.canEdit ? (
      <Hm3Link
        to={`${activityPath(campaign.id)}/${encodeURIComponent(row.id)}/chinh-sua`}
        state={state}
      >
        Chỉnh sửa
      </Hm3Link>
    ) : (
      <span className="text-muted-foreground">Chỉ xem</span>
    );
  return (
    <div className="space-y-7">
      <CampaignContext
        campaign={campaign}
        active="activities"
        from={from}
        shiftsAvailable={dependencies.shiftsAvailable}
      />
      <Hm3Heading
        title="Hoạt động của chiến dịch"
        subtitle="Tổ chức nội dung và theo dõi số ca trong từng hoạt động."
        action={
          campaign.canEdit && (
            <Hm3Link
              primary
              to={`${activityPath(campaign.id)}/tao-moi`}
              state={state}
            >
              <Plus aria-hidden="true" />
              Tạo hoạt động
            </Hm3Link>
          )
        }
      />
      {location.state?.notice && (
        <p
          role="status"
          className="rounded-lg border border-brand-strong/20 bg-secondary p-4 text-brand-strong"
        >
          {location.state.notice}
        </p>
      )}
      <FilterBar
        query={q}
        onQueryChange={(value) =>
          setParams(value ? { q: value } : {}, { replace: true })
        }
        onReset={() => setParams({}, { replace: true })}
        label="Tìm hoạt động"
        placeholder="Tên hoặc mô tả hoạt động"
      />
      <ResponsiveDataTable
        caption="Danh sách hoạt động"
        rows={filtered.slice((page - 1) * 5, page * 5)}
        status="ready"
        filtered={!!q}
        onReset={() => setParams({})}
        getRowKey={(row) => row.id}
        columns={[
          {
            key: "name",
            title: "Tên hoạt động",
            render: (row) => (
              <span className="font-semibold wrap-anywhere">{row.name}</span>
            ),
          },
          {
            key: "description",
            title: "Mô tả",
            render: (row) => (
              <p className="max-w-md wrap-anywhere whitespace-pre-wrap text-muted-foreground">
                {row.description || "Chưa có mô tả"}
              </p>
            ),
          },
          { key: "shifts", title: "Số ca", render: (row) => row.shiftCount },
          { key: "action", title: "Thao tác", render: edit },
        ]}
        renderCard={(row) => (
          <div className="space-y-3">
            <h2 className="font-bold">{row.name}</h2>
            <p className="wrap-anywhere whitespace-pre-wrap text-muted-foreground">
              {row.description || "Chưa có mô tả"}
            </p>
            <p>{row.shiftCount} ca tình nguyện</p>
            {edit(row)}
          </div>
        )}
      />
      <Pagination
        page={page}
        pageSize={5}
        totalItems={filtered.length}
        onPageChange={(value) => {
          const next = new URLSearchParams(params);
          next.set("page", String(value));
          setParams(next, { replace: true });
        }}
        label="Phân trang hoạt động"
      />
    </div>
  );
}
function ActivityEditor({
  campaign,
  activity,
  dependencies,
  from,
  reload,
}: {
  campaign: ManagedCampaign;
  activity?: ManagedActivity;
  dependencies: Hm3Dependencies;
  from: string;
  reload: () => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const initial: ActivityDraft = {
    name: activity?.name ?? "",
    description: activity?.description ?? null,
  };
  const [draft, setDraft] = useState(initial);
  const [validation, setValidation] = useState<Record<string, string>>({});
  const [reloadOpen, setReloadOpen] = useState(false);
  const activitySearch =
    typeof location.state?.activitySearch === "string" &&
    location.state.activitySearch.startsWith("?")
      ? location.state.activitySearch
      : "";
  const listTo = activityPath(campaign.id) + activitySearch;
  const command = useCommand(
    dependencies.service,
    () => {
      navigate(listTo, {
        replace: true,
        state: {
          from,
          notice: activity ? "Đã lưu thay đổi hoạt động." : "Đã tạo hoạt động.",
        },
      });
    },
    JSON.stringify(initial) !== JSON.stringify(draft),
  );
  const guard = command.guard;
  const errors = { ...command.fields, ...validation };
  if (["FORBIDDEN", "UNAUTHENTICATED"].includes(command.code))
    return (
      <ResourceState
        status="forbidden"
        message="Quyền sửa hoạt động không còn hiệu lực."
        onBack={() => navigate(from)}
      />
    );
  return (
    <div className="space-y-7">
      <CampaignContext
        campaign={campaign}
        active="activities"
        from={from}
        shiftsAvailable={dependencies.shiftsAvailable}
      />
      <Hm3Heading
        title={activity ? "Chỉnh sửa hoạt động" : "Tạo hoạt động"}
        subtitle={`Nội dung hoạt động thuộc chiến dịch ${campaign.title}.`}
      />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const errors = activityErrors(draft);
          setValidation(errors);
          if (Object.keys(errors).length) {
            requestAnimationFrame(() =>
              document
                .querySelector<HTMLElement>('[aria-invalid="true"]')
                ?.focus(),
            );
            return;
          }
          const payload = {
            campaignId: campaign.id,
            id: activity?.id,
            version: activity?.version,
            draft: structuredClone(draft),
          };
          void command.run((idempotencyKey) =>
            dependencies.service.saveActivity({ idempotencyKey, payload }),
          );
        }}
        className="max-w-3xl space-y-6 rounded-xl border bg-background p-5 sm:p-7"
      >
        <Hm3Field
          name="name"
          label="Tên hoạt động"
          required
          value={draft.name}
          onChange={(name) => setDraft((value) => ({ ...value, name }))}
          error={errors.name}
          disabled={command.locked}
          hint="Tên ngắn gọn, dễ nhận biết trong danh sách hoạt động."
        />
        <Hm3Field
          name="description"
          label="Mô tả hoạt động"
          multiline
          value={draft.description ?? ""}
          onChange={(description) =>
            setDraft((value) => ({
              ...value,
              description: description || null,
            }))
          }
          error={errors.description}
          disabled={command.locked}
          hint="Có thể để trống và bổ sung sau."
        />
        {command.error && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/20 bg-danger-surface p-4 text-destructive"
          >
            {command.error}
          </p>
        )}
        {command.code === "STALE_VERSION" && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setReloadOpen(true)}
          >
            Tải bản mới
          </Button>
        )}
        {command.state === "unknown" && (
          <Button
            type="button"
            variant="outline"
            onClick={() => void command.check()}
          >
            Kiểm tra kết quả
          </Button>
        )}
        <div className="flex flex-wrap justify-end gap-3 border-t pt-5">
          <Button
            type="button"
            variant="outline"
            disabled={command.locked}
            onClick={() =>
              guard.ask(() => navigate(listTo, { state: { from } }))
            }
          >
            Hủy thay đổi
          </Button>
          <Button
            type="submit"
            disabled={command.locked}
            loading={command.state === "pending"}
            loadingText="Đang lưu…"
          >
            <Save aria-hidden="true" />
            {activity ? "Lưu thay đổi" : "Tạo hoạt động"}
          </Button>
        </div>
      </form>
      <ConfirmDialog
        open={guard.open}
        onOpenChange={guard.setOpen}
        title="Bỏ thay đổi chưa lưu?"
        description="Những thay đổi vừa nhập sẽ không được lưu. Nếu kết quả đang chờ xác định, hãy kiểm tra trước khi rời trang."
        confirmLabel="Bỏ thay đổi"
        cancelLabel="Tiếp tục chỉnh sửa"
        destructive
        onConfirm={guard.leave}
      />
      <ConfirmDialog
        open={reloadOpen}
        onOpenChange={setReloadOpen}
        title="Tải lại phiên bản mới nhất?"
        description="Nội dung bạn đang nhập sẽ được thay bằng dữ liệu mới nhất của hoạt động."
        confirmLabel="Tải lại dữ liệu"
        onConfirm={() => {
          guard.allow();
          setReloadOpen(false);
          reload();
        }}
      />
    </div>
  );
}
