import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightLeft,
  CalendarDays,
  Clock,
  Link2,
  MapPin,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { ResourceState } from "@/components/shared/ResourceState";
import { useVolunteerSession } from "@/features/auth/session-context";
import { usePermissions } from "@/features/permissions/permission-context";
import { ApiError } from "@/services/http/client";
import {
  attendanceStatusLabels,
  registrationStatusLabels,
  type MyRegistrationDTO,
  type PendingScheduleAction,
  type RegistrationStatus,
  type ScheduleService,
} from "@/services/schedule/contracts";
import {
  createMockScheduleRepository,
  type ScheduleMockFault,
} from "@/services/schedule/mock";
import { campaignPath, paths } from "@/routes/paths";
import { CancelDialog } from "./CancelDialog";
import { TransferDialog } from "./TransferDialog";
import { formatShiftRange, formatVietnamDateTime } from "./format";

type StatusFilter = "ALL" | RegistrationStatus;

const statusTone: Record<RegistrationStatus, BadgeTone> = {
  CONFIRMED: "success",
  TRANSFERRED: "info",
  CANCELLED: "neutral",
};

const devMockEnabled =
  import.meta.env.DEV &&
  (import.meta.env.VITE_USE_MOCK === "true" ||
    import.meta.env.VITE_SCHEDULE_MODE === "mock");

const faultOptions: { value: ScheduleMockFault; label: string }[] = [
  { value: "normal", label: "Bình thường (theo dữ liệu ca)" },
  { value: "unknown-after", label: "Mất phản hồi sau khi BE ghi (AC05)" },
  {
    value: "unknown-after-hide-target",
    label: "Mất phản hồi & ẩn ca đích khi tải lại (AC05)",
  },
  { value: "unknown-before", label: "Mất phản hồi trước khi BE nhận" },
  { value: "deadline-passed", label: "409 DEADLINE_PASSED (quá hạn)" },
  {
    value: "registration-not-active",
    label: "409 REGISTRATION_NOT_ACTIVE (đã đổi/hủy ở tab khác)",
  },
  { value: "full", label: "409 FULL (ca đích đầy)" },
  { value: "conflict", label: "409 CONFLICT (trùng lịch)" },
  { value: "key-reused", label: "409 KEY_REUSED (trùng key khác nội dung)" },
  { value: "not-found", label: "404 NOT_FOUND (không thuộc chủ sở hữu)" },
];

export default function MySchedulePage({
  service: suppliedService,
}: {
  service?: ScheduleService | null;
}) {
  const { session } = useVolunteerSession();
  const { access } = usePermissions();
  const [mockRepo] = useState(() =>
    devMockEnabled ? createMockScheduleRepository() : null,
  );
  const [fault, setFault] = useState<ScheduleMockFault>("normal");
  const [mockNotice, setMockNotice] = useState("");
  const [resetTick, setResetTick] = useState(0);

  const activeAccount = useMemo(() => {
    if (session.status === "active")
      return {
        id: session.profile.id,
        displayName: session.profile.fullName,
      };
    if (access.status === "ready" && access.context)
      return {
        id: access.context.account.id,
        displayName: access.context.account.fullName,
      };
    return null;
  }, [session, access]);

  const checking =
    !activeAccount &&
    (session.status === "checking" || access.status === "checking");

  const effectiveService = suppliedService ?? mockRepo?.service ?? null;

  if (checking) {
    return (
      <ResourceState
        status="loading"
        message="Đang kiểm tra phiên đăng nhập…"
      />
    );
  }

  if (session.status === "inactive") {
    return (
      <ResourceState
        status="forbidden"
        message="Tài khoản đang tạm khóa nên không thể xem hoặc thay đổi lịch cá nhân."
      />
    );
  }

  if (!activeAccount) {
    return (
      <section className="mx-auto max-w-2xl space-y-5 rounded-xl border bg-background p-6 sm:p-8">
        <h1 className="text-2xl font-bold sm:text-3xl">Lịch cá nhân</h1>
        <p className="text-muted-foreground">
          Bạn cần đăng nhập để xem lịch đăng ký ca, đổi ca hoặc hủy ca của tài
          khoản mình.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            nativeButton={false}
            role="link"
            render={
              <Link
                to={`${paths.login}?returnTo=${encodeURIComponent(paths.mySchedule)}`}
              />
            }
          >
            Đăng nhập để xem lịch cá nhân
          </Button>
          <Button
            nativeButton={false}
            role="link"
            variant="outline"
            render={<Link to={paths.campaigns} />}
          >
            Xem danh sách chiến dịch
          </Button>
        </div>
      </section>
    );
  }

  if (!effectiveService || effectiveService.mode === "unconfigured") {
    return (
      <ResourceState
        status="error"
        message="Dịch vụ lịch cá nhân chưa được cấu hình máy chủ API."
      />
    );
  }

  return (
    <div className="space-y-6">
      {mockRepo && !suppliedService && (
        <details
          data-testid="hm8-preview-controls"
          className="space-y-4 rounded-xl border border-warning/30 bg-warning-surface p-4 text-sm"
        >
          <summary className="cursor-pointer font-semibold text-warning">
            Công cụ mô phỏng HM8 · Dữ liệu giả lập kiểm thử UI &amp; lỗi 409/AC05
          </summary>
          <p className="text-muted-foreground">
            Dùng để kiểm thử luồng lịch cá nhân, đổi ca, hủy ca, mã lỗi 409 và
            mất phản hồi mạng giữ nguyên Idempotency-Key. Khi kết nối BE-HM8
            thật, thanh này tự ẩn.
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-64 space-y-1.5">
              <label htmlFor="hm8-fault-select" className="font-semibold">
                Kịch bản cho lệnh đổi/hủy tiếp theo
              </label>
              <Select
                id="hm8-fault-select"
                aria-label="Kịch bản mô phỏng HM8"
                value={fault}
                options={faultOptions}
                onValueChange={(value) =>
                  setFault((value ?? "normal") as ScheduleMockFault)
                }
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                mockRepo.setFault(fault);
                const label =
                  faultOptions.find((item) => item.value === fault)?.label ??
                  fault;
                setMockNotice(
                  `Đã áp dụng kịch bản "${label}" cho lần bấm Xác nhận tiếp theo.`,
                );
              }}
            >
              Áp dụng kịch bản
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                mockRepo.reset();
                setFault("normal");
                setResetTick((v) => v + 1);
                setMockNotice("Đã đặt lại dữ liệu mock HM8 về ban đầu.");
              }}
            >
              Đặt lại dữ liệu mock
            </Button>
          </div>
          {mockNotice && (
            <p role="status" className="font-medium text-brand-strong">
              {mockNotice}
            </p>
          )}
        </details>
      )}
      <MyScheduleBoard
        key={`${activeAccount.id}:${resetTick}`}
        accountName={activeAccount.displayName}
        service={effectiveService}
      />
    </div>
  );
}

function MyScheduleBoard({
  accountName,
  service,
}: {
  accountName: string;
  service: ScheduleService;
}) {
  const [items, setItems] = useState<readonly MyRegistrationDTO[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [loadError, setLoadError] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [notice, setNotice] = useState("");
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [transferTarget, setTransferTarget] =
    useState<MyRegistrationDTO | null>(null);
  const [cancelTarget, setCancelTarget] = useState<MyRegistrationDTO | null>(
    null,
  );
  const [pendingByRegId, setPendingByRegId] = useState<
    Record<string, PendingScheduleAction>
  >({});
  const [reloadTick, setReloadTick] = useState(0);

  const setPendingAction = useCallback(
    (registrationId: string, pending: PendingScheduleAction | null) => {
      setPendingByRegId((current) => {
        if (!pending) {
          if (!(registrationId in current)) return current;
          const next = { ...current };
          delete next[registrationId];
          return next;
        }
        return { ...current, [registrationId]: pending };
      });
    },
    [],
  );

  const load = useCallback(() => {
    setReloadTick((v) => v + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    Promise.resolve().then(async () => {
      if (!active || controller.signal.aborted) return;
      setStatus("loading");
      setLoadError("");
      try {
        const rows = await service.listMine(controller.signal);
        if (!active || controller.signal.aborted) return;
        setItems(rows);
        setStatus("ready");
      } catch (error: unknown) {
        if (!active || controller.signal.aborted) return;
        setStatus("error");
        if (error instanceof ApiError && error.status === 401) {
          setLoadError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
        } else if (error instanceof ApiError && error.serverMessage) {
          setLoadError(error.serverMessage);
        } else {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Chưa tải được lịch cá nhân.",
          );
        }
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [service, reloadTick]);

  const byId = useMemo(
    () => new Map(items.map((item) => [item.id, item])),
    [items],
  );

  const counts = useMemo(
    () => ({
      ALL: items.length,
      CONFIRMED: items.filter((item) => item.status === "CONFIRMED").length,
      TRANSFERRED: items.filter((item) => item.status === "TRANSFERRED").length,
      CANCELLED: items.filter((item) => item.status === "CANCELLED").length,
    }),
    [items],
  );

  const visible = useMemo(
    () =>
      filter === "ALL"
        ? items
        : items.filter((item) => item.status === filter),
    [items, filter],
  );

  function jumpToRegistration(targetId: string) {
    setFilter("ALL");
    setHighlightedId(targetId);
    requestAnimationFrame(() => {
      const element = document.getElementById(`reg-${targetId}`);
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
      element?.focus({ preventScroll: true });
    });
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold sm:text-3xl">Lịch cá nhân</h1>
          <p className="max-w-2xl text-muted-foreground">
            Lịch ca đang hiệu lực và lịch sử đổi/hủy của{" "}
            <strong className="text-foreground">{accountName}</strong>. Thời
            gian hiển thị theo giờ Việt Nam (GMT+7); điều kiện đổi và hủy được
            kiểm tra theo giờ máy chủ.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Button type="button" variant="outline" onClick={load}>
            <RefreshCw className="size-4" aria-hidden="true" />
            Tải lại lịch
          </Button>
          <Button
            nativeButton={false}
            role="link"
            render={<Link to={paths.campaigns} />}
          >
            Tìm thêm chiến dịch
          </Button>
        </div>
      </header>

      {notice && (
        <p
          role="status"
          className="rounded-xl border border-brand-strong/20 bg-secondary p-4 text-sm font-medium text-brand-strong"
        >
          {notice}
        </p>
      )}

      <div
        role="tablist"
        aria-label="Lọc trạng thái đăng ký"
        className="flex flex-wrap gap-2 border-b pb-3"
      >
        {(
          [
            { id: "ALL", label: "Tất cả" },
            { id: "CONFIRMED", label: "Đang hiệu lực" },
            { id: "TRANSFERRED", label: "Đã đổi ca" },
            { id: "CANCELLED", label: "Đã hủy" },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
                active
                  ? "bg-secondary text-brand-strong"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span>{tab.label}</span>
              <span className="rounded-full bg-background/80 px-2 py-0.5 text-xs">
                {counts[tab.id]}
              </span>
            </button>
          );
        })}
      </div>

      {status === "loading" ? (
        <ResourceState status="loading" message="Đang tải lịch cá nhân…" />
      ) : status === "error" ? (
        <ResourceState status="error" message={loadError} onRetry={load} />
      ) : visible.length === 0 ? (
        <ResourceState
          status={filter === "ALL" ? "empty" : "no-results"}
          message={
            filter === "ALL"
              ? "Bạn chưa có đăng ký ca tình nguyện nào."
              : "Không có đăng ký nào thuộc trạng thái đang lọc."
          }
          onReset={filter === "ALL" ? undefined : () => setFilter("ALL")}
        />
      ) : (
        <ul aria-label="Danh sách lịch đăng ký ca" className="space-y-4">
          {visible.map((item) => {
            const transferredTo = item.transferredToId
              ? byId.get(item.transferredToId)
              : undefined;
            const transferredFrom = item.transferredFromId
              ? byId.get(item.transferredFromId)
              : undefined;
            const pendingAction = pendingByRegId[item.id];
            const isHighlighted = highlightedId === item.id;
            return (
              <li
                key={item.id}
                id={`reg-${item.id}`}
                tabIndex={-1}
                data-registration-id={item.id}
                data-status={item.status}
                className={`rounded-xl border bg-background p-5 transition-shadow outline-none sm:p-6 ${
                  isHighlighted
                    ? "border-brand-strong ring-2 ring-brand-strong/30"
                    : "border-border"
                }`}
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={statusTone[item.status]}>
                        {registrationStatusLabels[item.status]}
                      </Badge>
                      <Badge tone="neutral">
                        Điểm danh:{" "}
                        {attendanceStatusLabels[item.attendanceStatus]}
                      </Badge>
                    </div>
                    <h2 className="text-lg font-bold wrap-anywhere sm:text-xl">
                      {item.shiftName}
                    </h2>
                    <p className="text-sm font-medium text-brand-strong">
                      <Link
                        to={campaignPath(item.campaignId)}
                        className="underline-offset-2 hover:underline"
                      >
                        {item.campaignTitle}
                      </Link>
                    </p>
                  </div>

                  {item.status === "CONFIRMED" && (
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={pendingAction?.kind === "cancel"}
                        aria-label={`Đổi ca – ${item.shiftName}`}
                        onClick={() => setTransferTarget(item)}
                      >
                        <ArrowRightLeft
                          className="size-4"
                          aria-hidden="true"
                        />
                        {pendingAction?.kind === "transfer"
                          ? "Tiếp tục đối soát đổi ca"
                          : "Đổi ca"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={pendingAction?.kind === "transfer"}
                        aria-label={`Hủy ca – ${item.shiftName}`}
                        className="border-destructive/30 text-destructive hover:bg-danger-surface"
                        onClick={() => setCancelTarget(item)}
                      >
                        <XCircle className="size-4" aria-hidden="true" />
                        {pendingAction?.kind === "cancel"
                          ? "Tiếp tục đối soát hủy ca"
                          : "Hủy ca"}
                      </Button>
                    </div>
                  )}
                </div>

                {pendingAction && (
                  <div
                    role="status"
                    className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning-surface px-3.5 py-2.5 text-sm text-warning"
                  >
                    <span>
                      Yêu cầu{" "}
                      <strong>
                        {pendingAction.kind === "transfer" ? "đổi ca" : "hủy ca"}
                      </strong>{" "}
                      đang chờ đối soát (mã yêu cầu{" "}
                      <code className="font-mono">
                        {pendingAction.idempotencyKey.slice(0, 12)}…
                      </code>{" "}
                      được giữ nguyên).
                    </span>
                    <button
                      type="button"
                      className="font-semibold underline underline-offset-2"
                      onClick={() => {
                        if (pendingAction.kind === "transfer") {
                          setTransferTarget(item);
                        } else {
                          setCancelTarget(item);
                        }
                      }}
                    >
                      Mở lại để gửi cùng mã yêu cầu
                    </button>
                  </div>
                )}

                <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <CalendarDays
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{formatShiftRange(item.startTime, item.endTime)}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item.location || "Chưa cập nhật địa điểm"}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Hạn đổi/hủy:{" "}
                      {formatVietnamDateTime(item.transferCancelDeadline)}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm">
                    Đăng ký lúc: {formatVietnamDateTime(item.createdAt)}
                  </div>
                </div>

                {(item.transferredToId || item.transferredFromId) && (
                  <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-info/25 bg-info-surface/70 px-3.5 py-2.5 text-sm text-info">
                    <Link2 className="size-4 shrink-0" aria-hidden="true" />
                    {item.transferredToId && (
                      <span className="flex flex-wrap items-center gap-2">
                        <span>
                          Đã đổi sang ca:{" "}
                          <strong>
                            {transferredTo?.shiftName ?? item.transferredToId}
                          </strong>
                        </span>
                        <button
                          type="button"
                          className="font-semibold underline underline-offset-2"
                          onClick={() =>
                            jumpToRegistration(item.transferredToId!)
                          }
                        >
                          Xem đăng ký đích
                        </button>
                      </span>
                    )}
                    {item.transferredFromId && (
                      <span className="flex flex-wrap items-center gap-2">
                        <span>
                          Đổi từ ca:{" "}
                          <strong>
                            {transferredFrom?.shiftName ??
                              item.transferredFromId}
                          </strong>
                        </span>
                        <button
                          type="button"
                          className="font-semibold underline underline-offset-2"
                          onClick={() =>
                            jumpToRegistration(item.transferredFromId!)
                          }
                        >
                          Xem đăng ký nguồn
                        </button>
                      </span>
                    )}
                  </div>
                )}

                {item.status === "CANCELLED" && (
                  <p className="mt-3 rounded-lg bg-muted/60 px-3.5 py-2.5 text-sm text-muted-foreground">
                    <strong className="text-foreground">Lý do hủy:</strong>{" "}
                    {item.cancellationReason || "Không ghi lý do."}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {transferTarget && (
        <TransferDialog
          registration={transferTarget}
          service={service}
          pending={
            pendingByRegId[transferTarget.id]?.kind === "transfer"
              ? (pendingByRegId[transferTarget.id] as Extract<
                  PendingScheduleAction,
                  { kind: "transfer" }
                >)
              : null
          }
          onPendingChange={(pending) =>
            setPendingAction(transferTarget.id, pending)
          }
          onStaleState={load}
          onClose={() => setTransferTarget(null)}
          onSuccess={(receipt, message) => {
            setPendingAction(transferTarget.id, null);
            setTransferTarget(null);
            setNotice(message);
            if (receipt.transferredToId)
              setHighlightedId(receipt.transferredToId);
            load();
          }}
        />
      )}

      {cancelTarget && (
        <CancelDialog
          registration={cancelTarget}
          service={service}
          pending={
            pendingByRegId[cancelTarget.id]?.kind === "cancel"
              ? (pendingByRegId[cancelTarget.id] as Extract<
                  PendingScheduleAction,
                  { kind: "cancel" }
                >)
              : null
          }
          onPendingChange={(pending) =>
            setPendingAction(cancelTarget.id, pending)
          }
          onStaleState={load}
          onClose={() => setCancelTarget(null)}
          onSuccess={(receipt, message) => {
            setPendingAction(cancelTarget.id, null);
            setCancelTarget(null);
            setNotice(message);
            setHighlightedId(receipt.registrationId);
            load();
          }}
        />
      )}
    </section>
  );
}
