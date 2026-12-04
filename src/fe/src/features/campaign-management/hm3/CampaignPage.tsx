import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Pencil, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ImagePicker } from "@/components/shared/ImagePicker";
import { ResourceState } from "@/components/shared/ResourceState";
import { formatDate, formatTime } from "@/lib/datetime";
import { campaignClosePath, campaignManagePath } from "@/routes/paths";
import type { Hm4Snapshot } from "../hm4/contracts";
import {
  CAMPAIGN_IMAGE_MAX_BYTES,
  CAMPAIGN_IMAGE_TYPES,
  type CampaignDraft,
  type Hm3Dependencies,
  type ManagedCampaign,
} from "./contracts";
import {
  buildCampaignWorkflow,
  dateLabel,
  draftSaveNotice,
  saveImageAfterConfirm,
} from "./presentation";
import {
  CampaignContext,
  Hm3Field,
  Hm3Heading,
  Hm3Link,
  Hm3LoadError,
} from "./Hm3UI";
import { campaignErrors } from "./validation";
import { useResource } from "./use-resource";
import { useCommand } from "./use-command";

export default function CampaignPage({
  id,
  editing,
  dependencies,
  from,
}: {
  id?: string;
  editing: boolean;
  dependencies: Hm3Dependencies;
  from: string;
}) {
  return id ? (
    <ExistingCampaign
      id={id}
      editing={editing}
      dependencies={dependencies}
      from={from}
    />
  ) : (
    <CampaignEditor dependencies={dependencies} from={from} />
  );
}
function ExistingCampaign({
  id,
  editing,
  dependencies,
  from,
}: {
  id: string;
  editing: boolean;
  dependencies: Hm3Dependencies;
  from: string;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const load = useCallback(
    async (signal: AbortSignal) => {
      if (editing || !dependencies.shiftService) {
        return {
          campaign: await dependencies.service.campaign(id, signal),
          hm4Snapshot: null as Hm4Snapshot | null,
        };
      }
      const [campaign, hm4Snapshot] = await Promise.all([
        dependencies.service.campaign(id, signal),
        dependencies.shiftService.load(id, signal).catch((err) => {
          if (
            signal.aborted ||
            (err instanceof DOMException && err.name === "AbortError")
          )
            throw err;
          return null;
        }),
      ]);
      return { campaign, hm4Snapshot };
    },
    [dependencies.service, dependencies.shiftService, id, editing],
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
  const { campaign, hm4Snapshot } = resource.value!;
  const effectiveShiftCount = hm4Snapshot
    ? hm4Snapshot.shifts.length
    : campaign.shiftCount;
  if (editing)
    return campaign.canEdit ? (
      <CampaignEditor
        key={`${campaign.id}-${campaign.version}`}
        campaign={campaign}
        dependencies={dependencies}
        from={from}
        reload={resource.retry}
      />
    ) : (
      <ResourceState
        status="forbidden"
        message="Bạn chỉ có quyền xem chiến dịch này."
        onBack={() => navigate(campaignManagePath(id), { state: { from } })}
      />
    );
  return (
    <div className="space-y-7">
      <CampaignContext
        campaign={campaign}
        active="info"
        from={from}
        shiftsAvailable={dependencies.shiftsAvailable}
      />
      {location.state?.notice && (
        <p
          role="status"
          className="rounded-lg border border-brand-strong/20 bg-secondary p-4 font-medium text-brand-strong"
        >
          {location.state.notice}
        </p>
      )}
      {campaign.status === "DRAFT" &&
        (() => {
          const workflow = buildCampaignWorkflow(campaign, hm4Snapshot);
          const primaryStepId = workflow.steps[2].ready
            ? "publish"
            : workflow.steps[0].missing
              ? "activities"
              : workflow.steps[1].missing
                ? "shifts"
                : null;
          return (
            <section
              aria-label="Luồng chuẩn bị và công bố chiến dịch"
              className="space-y-4 rounded-xl border bg-background p-5 sm:p-6"
            >
              <div className="space-y-1">
                <p className="text-sm font-semibold text-warning">
                  Trạng thái hiện tại: {workflow.visibilityLabel}
                </p>
                <p className="font-semibold">{workflow.nextStepText}</p>
              </div>
              <ol className="grid gap-4 lg:grid-cols-3">
                {workflow.steps.map((step) => {
                  const primary = step.id === primaryStepId;
                  return (
                    <li
                      key={step.id}
                      className={`flex flex-col justify-between gap-4 rounded-lg border p-4 ${step.missing ? "border-warning/40 bg-warning-surface/40" : "border-brand-strong/20 bg-secondary/40"}`}
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-bold">{step.title}</h3>
                          <Badge tone={step.missing ? "warning" : "success"}>
                            {step.statusLabel}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {step.description}
                        </p>
                      </div>
                      {campaign.canEdit && (
                        <div>
                          <Hm3Link
                            primary={primary}
                            to={step.to}
                            state={{ from }}
                          >
                            {step.actionLabel}
                          </Hm3Link>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })()}
      {campaign.status === "PUBLISHED" && campaign.canEdit && (
        <section
          aria-label="Trạng thái nhận đăng ký"
          className="flex flex-col justify-between gap-4 rounded-xl border bg-background p-5 sm:flex-row sm:items-center sm:p-6"
        >
          <p className="text-sm text-muted-foreground">
            Chiến dịch đang mở nhận đăng ký. Khi chọn Đóng nhận đăng ký: chiến
            dịch vẫn hiển thị, đăng ký đã có được giữ nguyên, chỉ chặn đăng ký
            mới (không hủy chiến dịch).
          </p>
          <div className="shrink-0">
            <Hm3Link to={campaignClosePath(id)} state={{ from }}>
              Đóng nhận đăng ký
            </Hm3Link>
          </div>
        </section>
      )}
      <Hm3Heading
        title="Thông tin chiến dịch"
        subtitle="Thông tin hiện tại của chiến dịch đang chọn."
        action={
          campaign.canEdit && (
            <Hm3Link
              to={`${campaignManagePath(id)}/chinh-sua`}
              state={{ from }}
            >
              <Pencil aria-hidden="true" />
              Chỉnh sửa thông tin
            </Hm3Link>
          )
        }
      />
      <section className="rounded-xl border bg-background p-5 sm:p-7">
        <dl className="grid gap-6 sm:grid-cols-2">
          {[
            ["Mã chiến dịch", campaign.code],
            ["Tên chiến dịch", campaign.title],
            ["Ngày bắt đầu", dateLabel(campaign.startDate)],
            ["Ngày kết thúc", dateLabel(campaign.endDate)],
            ["Địa điểm", campaign.location || "Chưa bổ sung"],
            [
              "Quy mô",
              `${campaign.activityCount} hoạt động · ${effectiveShiftCount} ca tình nguyện`,
            ],
          ].map(([label, value]) => (
            <div key={label} className="space-y-1">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="font-semibold wrap-anywhere whitespace-pre-wrap">
                {value}
              </dd>
            </div>
          ))}
          <div className="space-y-2 sm:col-span-2">
            <dt className="text-sm text-muted-foreground">Mô tả chiến dịch</dt>
            <dd className="wrap-anywhere whitespace-pre-wrap">
              {campaign.description || "Chưa bổ sung mô tả."}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
function readDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Không đọc được tệp ảnh."));
    reader.readAsDataURL(file);
  });
}
function CampaignEditor({
  campaign,
  dependencies,
  from,
  reload,
}: {
  campaign?: ManagedCampaign;
  dependencies: Hm3Dependencies;
  from: string;
  reload?: () => void;
}) {
  const navigate = useNavigate();
  const initial: CampaignDraft = campaign
    ? {
        code: campaign.code,
        title: campaign.title,
        description: campaign.description,
        location: campaign.location,
        startDate: campaign.startDate,
        endDate: campaign.endDate,
      }
    : {
        code: "",
        title: "",
        description: null,
        location: null,
        startDate: null,
        endDate: null,
      };
  const [draft, setDraft] = useState(initial);
  const [image, setImage] = useState<File | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const imageFailure = useRef("");
  const [validation, setValidation] = useState<Record<string, string>>({});
  const [reloadOpen, setReloadOpen] = useState(false);
  const dirty =
    JSON.stringify(initial) !== JSON.stringify(draft) || !!image || removeImage;
  const imageKey = campaign?.imageUpdatedAt ? campaign.id : null;
  useEffect(() => {
    if (!imageKey) return;
    const controller = new AbortController();
    dependencies.service
      .campaignImage(imageKey, controller.signal)
      .then(setCurrentImage)
      .catch(() => {
        if (!controller.signal.aborted)
          setImageError("Chưa tải được ảnh hiện tại.");
      });
    return () => controller.abort();
  }, [dependencies.service, imageKey]);
  const pickImage = (file: File | null) => {
    if (
      file &&
      (!CAMPAIGN_IMAGE_TYPES.includes(file.type) ||
        file.size > CAMPAIGN_IMAGE_MAX_BYTES)
    ) {
      setImageError("Chọn ảnh JPEG, PNG hoặc WebP, tối đa 1 MB.");
      return;
    }
    setImageError("");
    setImage(file);
  };
  /** Ảnh lưu sau khi thông tin đã lưu; lỗi ảnh không làm mất phần thông tin đã lưu. */
  const saveImage = async (id: string) => {
    imageFailure.current = "";
    try {
      if (image)
        await dependencies.service.saveCampaignImage(
          id,
          await readDataUrl(image),
        );
      else if (removeImage) await dependencies.service.removeCampaignImage(id);
    } catch (cause) {
      imageFailure.current = ` Ảnh chưa được lưu (${cause instanceof Error ? cause.message : "lỗi kết nối"}); mở Chỉnh sửa thông tin để chọn lại ảnh.`;
    }
  };
  const command = useCommand(
    {
      ...dependencies.service,
      check: async (key) =>
        saveImageAfterConfirm(await dependencies.service.check(key), saveImage),
    },
    (record) => {
      if (!("status" in record)) return;
      const notice =
        draftSaveNotice(Boolean(campaign), record.status) +
        imageFailure.current;
      navigate(campaignManagePath(record.id), {
        replace: true,
        state: { from, notice },
      });
    },
    dirty,
  );
  const guard = command.guard;
  const errors = { ...command.fields, ...validation };
  const change = (key: keyof CampaignDraft, value: string) =>
    setDraft((current) => ({
      ...current,
      [key]: key === "code" || key === "title" ? value : value || null,
    }));
  const returnPath = campaign ? campaignManagePath(campaign.id) : from;
  const scheduleLocked = campaign ? !campaign.scheduleEdit.allowed : false;
  if (
    ["FORBIDDEN", "UNAUTHENTICATED"].includes(command.code) ||
    (!campaign && !dependencies.access.canCreate)
  )
    return (
      <ResourceState
        status="forbidden"
        message="Bạn không có quyền lưu chiến dịch này."
        onBack={() => navigate(from)}
      />
    );
  return (
    <div className="space-y-7">
      {campaign ? (
        <CampaignContext
          campaign={campaign}
          active="info"
          from={from}
          shiftsAvailable={dependencies.shiftsAvailable}
        />
      ) : (
        <Link
          to={from}
          className="inline-flex min-h-11 items-center font-semibold text-muted-foreground"
        >
          ← Quay lại danh sách
        </Link>
      )}
      <Hm3Heading
        title={campaign ? "Chỉnh sửa chiến dịch" : "Tạo chiến dịch"}
        subtitle={
          campaign
            ? "Cập nhật thông tin của chiến dịch. Các thay đổi chỉ được áp dụng sau khi lưu thành công."
            : "Bắt đầu với bản nháp, sau đó bổ sung hoạt động và ca tình nguyện."
        }
      />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const next = campaignErrors(draft);
          setValidation(next);
          if (Object.keys(next).length) {
            requestAnimationFrame(() =>
              document
                .querySelector<HTMLElement>('[aria-invalid="true"]')
                ?.focus(),
            );
            return;
          }
          const payload = {
            id: campaign?.id,
            version: campaign?.version,
            draft: structuredClone(draft),
          };
          void command.run(async (idempotencyKey) => {
            return saveImageAfterConfirm(
              await dependencies.service.saveCampaign({
                idempotencyKey,
                payload,
              }),
              saveImage,
            );
          });
        }}
        className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]"
      >
        <section
          aria-labelledby="campaign-fields"
          className="space-y-6 rounded-xl border bg-background p-5 sm:p-7"
        >
          <h2 id="campaign-fields" className="text-lg font-bold">
            Thông tin cơ bản
          </h2>
          <p className="text-sm text-muted-foreground">
            Các trường có dấu * cần điền để lưu nháp. Bạn có thể bổ sung các
            thông tin còn lại sau.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <Hm3Field
              name="code"
              label="Mã chiến dịch"
              required
              value={draft.code ?? ""}
              onChange={(value) => change("code", value)}
              error={errors.code}
              disabled={command.locked}
              hint="Ví dụ: CG2027"
            />
            <Hm3Field
              name="title"
              label="Tên chiến dịch"
              required
              value={draft.title ?? ""}
              onChange={(value) => change("title", value)}
              error={errors.title}
              disabled={command.locked}
            />
          </div>
          <Hm3Field
            name="description"
            label="Mô tả chiến dịch"
            multiline
            value={draft.description ?? ""}
            onChange={(value) => change("description", value)}
            error={errors.description}
            disabled={command.locked}
            hint="Giới thiệu mục tiêu, nội dung và đối tượng tham gia."
          />
          <div
            className={`space-y-5 rounded-lg p-4 ${scheduleLocked ? "border bg-muted/50" : "border border-border"}`}
          >
            <h3 className="font-semibold">Thời gian và địa điểm</h3>
            {campaign?.scheduleEdit.deadlineAt && (
              <p className="text-sm text-muted-foreground">
                Hạn sửa: {formatTime(campaign.scheduleEdit.deadlineAt)} ngày{" "}
                {formatDate(campaign.scheduleEdit.deadlineAt)} (giờ Việt Nam).
              </p>
            )}
            {scheduleLocked && (
              <p className="text-sm text-warning">
                {campaign?.scheduleEdit.reason ||
                  "Thời gian và địa điểm đã khóa."}{" "}
                Bạn vẫn có thể cập nhật tên và mô tả.
              </p>
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              <Hm3Field
                name="startDate"
                label="Ngày bắt đầu"
                type="date"
                value={draft.startDate ?? ""}
                onChange={(value) => change("startDate", value)}
                error={errors.startDate}
                disabled={command.locked || scheduleLocked}
              />
              <Hm3Field
                name="endDate"
                label="Ngày kết thúc"
                type="date"
                value={draft.endDate ?? ""}
                onChange={(value) => change("endDate", value)}
                error={errors.endDate}
                disabled={command.locked || scheduleLocked}
              />
            </div>
            <Hm3Field
              name="location"
              label="Địa điểm"
              value={draft.location ?? ""}
              onChange={(value) => change("location", value)}
              error={errors.location}
              disabled={command.locked || scheduleLocked}
            />
          </div>
        </section>
        <aside className="space-y-5 rounded-xl border bg-background p-5 sm:p-6">
          <h2 className="text-lg font-bold">Ảnh chiến dịch</h2>
          <ImagePicker
            currentImage={removeImage ? null : currentImage}
            selectedFile={image}
            onFileChange={pickImage}
            onRemoveCurrentImage={() => setRemoveImage(true)}
            disabled={command.locked}
            error={imageError}
          />
          <p className="text-sm text-muted-foreground">
            Ảnh không bắt buộc khi lưu nháp.
          </p>
        </aside>
        <div className="space-y-4 lg:col-span-2">
          {command.error && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/20 bg-danger-surface p-4 text-destructive"
            >
              {command.error}
            </div>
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
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background p-4">
            {(!campaign || campaign.status === "DRAFT") && (
              <p className="max-w-2xl text-sm text-muted-foreground">
                Lưu nháp giúp giữ lại thông tin đang soạn ở trạng thái Nháp –
                tình nguyện viên chưa thấy. Sau khi lưu nháp, bạn tiếp tục thêm
                hoạt động, tạo ca và xem trước &amp; công bố.
              </p>
            )}
            <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={command.locked}
                onClick={() =>
                  guard.ask(() => navigate(returnPath, { state: { from } }))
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
                {campaign ? "Lưu thay đổi" : "Lưu nháp"}
              </Button>
            </div>
          </div>
        </div>
      </form>
      <ConfirmDialog
        open={guard.open}
        onOpenChange={guard.setOpen}
        title="Bỏ thay đổi chưa lưu?"
        description={
          command.locked
            ? "Kết quả lưu chưa được xác định. Rời trang có thể khiến bạn không theo dõi được yêu cầu đang xử lý."
            : "Những thay đổi vừa nhập sẽ không được lưu."
        }
        confirmLabel="Bỏ thay đổi"
        cancelLabel="Tiếp tục chỉnh sửa"
        destructive
        onConfirm={guard.leave}
      />
      <ConfirmDialog
        open={reloadOpen}
        onOpenChange={setReloadOpen}
        title="Tải lại phiên bản mới nhất?"
        description="Nội dung đang nhập sẽ được thay bằng dữ liệu mới nhất của chiến dịch."
        confirmLabel="Tải lại dữ liệu"
        onConfirm={() => {
          guard.allow();
          setReloadOpen(false);
          reload?.();
        }}
      />
    </div>
  );
}
