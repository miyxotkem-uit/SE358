import { useCallback, useEffect, useRef, useState } from "react";
import {
  matchPath,
  useLocation,
  useNavigate,
  useOutletContext,
} from "react-router-dom";
import { ResourceState } from "@/components/shared/ResourceState";
import { paths } from "@/routes/paths";
import type { Hm4Dependencies, Hm4Result, Hm4Snapshot } from "./contracts";
import { CampaignHeader, LoadError } from "./Hm4UI";
import { listReturn } from "./presentation";
import { useResource } from "./use-resource";
import ShiftListPage from "./shifts/ShiftListPage";
import ShiftFormPage from "./shifts/ShiftFormPage";
import LifecyclePage from "./lifecycle/LifecyclePage";

export default function Hm4Page({
  dependencies: supplied,
}: {
  dependencies?: Hm4Dependencies;
}) {
  const context = useOutletContext<{ hm4?: Hm4Dependencies } | undefined>();
  const dependencies = supplied ?? context?.hm4;
  const location = useLocation();
  const navigate = useNavigate();
  if (!dependencies)
    return (
      <ResourceState
        status="error"
        message="Khu vực quản lý ca chưa sẵn sàng. Vui lòng quay lại sau."
      />
    );
  if (dependencies.access.state === "checking")
    return <ResourceState status="loading" />;
  if (dependencies.access.state !== "ready")
    return (
      <ResourceState
        status="forbidden"
        message={
          dependencies.access.state === "expired"
            ? "Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại."
            : "Bạn chưa được cấp quyền vào khu vực này."
        }
        onBack={() => navigate(paths.home)}
      />
    );
  return (
    <Hm4Content
      key={`${dependencies.access.principalKey}:${location.pathname}`}
      dependencies={dependencies}
    />
  );
}
function Hm4Content({ dependencies }: { dependencies: Hm4Dependencies }) {
  const location = useLocation();
  const match = [
    paths.shifts,
    paths.shiftCreate,
    paths.shiftEdit,
    paths.campaignPublish,
    paths.campaignClose,
    paths.shiftCancel,
  ]
    .map((path) => ({
      path,
      match: matchPath<string>(path, location.pathname),
    }))
    .find((item) => item.match);
  const campaignId = match?.match?.params.campaignId ?? "";
  const load = useCallback(
    (signal: AbortSignal) => dependencies.service.load(campaignId, signal),
    [dependencies.service, campaignId],
  );
  const resource = useResource(load);
  const [confirmed, setConfirmed] = useState<Hm4Snapshot | null>(null);
  const [notice, setNotice] = useState<string>(() =>
    typeof location.state?.notice === "string" ? location.state.notice : "",
  );
  const success = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (notice) success.current?.focus();
  }, [notice, resource.status]);
  if (resource.status === "loading") return <ResourceState status="loading" />;
  if (resource.status === "error")
    return <LoadError error={resource.error} retry={resource.retry} />;
  const snapshot = confirmed ?? resource.value!;
  const params = match!.match!.params;
  const activityId =
    params.activityId === "_" || params.activityId === undefined
      ? null
      : params.activityId;
  const shift = params.shiftId
    ? snapshot.shifts.find(
        (row) => row.id === params.shiftId && row.activityId === activityId,
      )
    : undefined;
  if (
    (params.shiftId && !shift) ||
    (activityId !== null &&
      !snapshot.campaign.activities.some((row) => row.id === activityId))
  )
    return (
      <section>
        <h1 className="text-2xl font-bold">Không tìm thấy dữ liệu</h1>
        <p>Ca hoặc hoạt động không thuộc chiến dịch trong đường dẫn.</p>
      </section>
    );
  const from = listReturn(location.state?.from, campaignId);
  const reload = () => {
    setConfirmed(null);
    setNotice("");
    resource.retry();
  };
  const onConfirmed = (result: Hm4Result) => {
    setConfirmed(result.snapshot);
    setNotice(result.notice);
  };
  const kind =
    match!.path === paths.campaignPublish
      ? "publish"
      : match!.path === paths.campaignClose
        ? "close"
        : "cancel";
  return (
    <div className="space-y-8">
      <CampaignHeader
        snapshot={snapshot}
        hm3Available={dependencies.hm3Available}
        active={
          kind !== "cancel" &&
          [paths.campaignPublish, paths.campaignClose].some(
            (path) => path === match!.path,
          )
            ? "info"
            : "shifts"
        }
      />
      {notice && (
        <p
          ref={success}
          tabIndex={-1}
          role="status"
          className="rounded-lg border bg-secondary p-4 text-brand-strong"
        >
          {notice}
        </p>
      )}
      {match!.path === paths.shifts ? (
        <ShiftListPage snapshot={snapshot} reload={reload} />
      ) : match!.path === paths.shiftCreate ||
        match!.path === paths.shiftEdit ? (
        <ShiftFormPage
          key={resource.value!.revision}
          snapshot={snapshot}
          shift={shift}
          activityId={activityId}
          service={dependencies.service}
          from={from}
          reload={reload}
        />
      ) : (
        <LifecyclePage
          key={resource.value!.revision}
          kind={kind}
          snapshot={snapshot}
          shift={shift}
          service={dependencies.service}
          from={from}
          onConfirmed={onConfirmed}
          reload={reload}
        />
      )}
    </div>
  );
}
