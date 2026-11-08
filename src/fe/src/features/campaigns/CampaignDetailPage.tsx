import { useCallback, useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowDown,
  CalendarDays,
  Check,
  Info,
  MapPin,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ResponsiveImage } from "@/components/shared/ResponsiveImage";
import { ResourceState } from "@/components/shared/ResourceState";
import { ShiftCard } from "@/components/shared/ShiftCard";
import { formatDate, formatTime } from "@/lib/datetime";
import { paths } from "@/routes/paths";
import { CatalogLoadError, CatalogLink } from "./CatalogUI";
import type { PublicDependencies, PublicShift } from "./contracts";
import { useResource } from "./use-resource";

export default function CampaignDetailPage({
  dependencies,
}: {
  dependencies: PublicDependencies;
}) {
  const { campaignId = "" } = useParams();
  return (
    <Detail
      key={campaignId}
      campaignId={campaignId}
      dependencies={dependencies}
    />
  );
}
function Detail({
  campaignId,
  dependencies,
}: {
  campaignId: string;
  dependencies: PublicDependencies;
}) {
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const load = useCallback(
    (signal: AbortSignal) => dependencies.service.detail(campaignId, signal),
    [dependencies.service, campaignId],
  );
  const resource = useResource(load, dependencies.refreshKey);
  const [selecting, setSelecting] = useState<string | null>(null);
  const [selectionError, setSelectionError] = useState("");
  const busy = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (resource.status !== "ready" || !location.hash) return;
    const frame = requestAnimationFrame(() => {
      let id: string;
      try {
        id = decodeURIComponent(location.hash.slice(1));
      } catch {
        return;
      }
      if (
        id !== "campaign-shifts" &&
        !resource.value?.shifts.some((row) => id === `ca-${row.id}`)
      )
        return;
      const target = document.getElementById(id);
      target?.scrollIntoView();
      target?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [resource.status, resource.value, location.hash]);
  if (resource.status === "loading")
    return (
      <div className="site-container py-12">
        <ResourceState status="loading" />
      </div>
    );
  if (resource.status === "error")
    return (
      <div className="site-container py-12">
        <CatalogLoadError error={resource.error} retry={resource.retry} />
      </div>
    );
  const detail = resource.value!;
  const { campaign } = detail;
  const activity = params.get("activity") ?? "all";
  const visible = detail.shifts.filter(
    (row) => activity === "all" || row.activityId === activity,
  );
  const session = dependencies.header?.session ?? { status: "guest" };
  const sessionBlocked = [
    "checking",
    "error",
    "inactive",
    "forbidden",
  ].includes(session.status);
  const label =
    session.status === "active"
      ? "Chọn ca"
      : session.status === "checking"
        ? "Đang kiểm tra phiên…"
        : "Đăng nhập để đăng ký";
  const suppliedFrom: unknown = location.state?.from;
  const from =
    typeof suppliedFrom === "string" &&
    (suppliedFrom === paths.home ||
      suppliedFrom.startsWith(paths.home + "?") ||
      suppliedFrom === paths.campaigns ||
      suppliedFrom.startsWith(paths.campaigns + "?"))
      ? suppliedFrom
      : paths.campaigns;
  async function select(row: PublicShift) {
    if (
      busy.current ||
      !row.availability.allowed ||
      sessionBlocked ||
      !dependencies.onSelectShift
    )
      return;
    busy.current = true;
    setSelecting(row.id);
    setSelectionError("");
    try {
      await dependencies.onSelectShift(
        { campaignId, shiftId: row.id },
        { campaign, shift: row, serverTime: detail.serverTime },
      );
    } catch (cause) {
      if (alive.current)
        setSelectionError(
          cause instanceof Error
            ? cause.message
            : "Chưa chuyển được sang bước đăng ký. Vui lòng thử lại.",
        );
    } finally {
      busy.current = false;
      if (alive.current) setSelecting(null);
    }
  }
  const filter = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === "all") next.delete("activity");
    else next.set("activity", value);
    setParams(next, { preventScrollReset: true, state: location.state });
  };
  const campaignStatus =
    campaign.status === "OPEN"
      ? "Đang nhận đăng ký"
      : campaign.status === "CLOSED"
        ? "Đã đóng đăng ký"
        : "Đã kết thúc";
  return (
    <>
      <div className="site-container space-y-5 pt-6">
        <nav
          aria-label="Đường dẫn"
          className="flex flex-wrap gap-x-2 text-[13px] text-muted-foreground"
        >
          <Link to={paths.home}>Trang chủ</Link>
          <span aria-hidden="true">/</span>
          <Link to={from}>Chiến dịch</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{campaign.title}</span>
        </nav>
        <div
          className={`relative overflow-hidden rounded-2xl ${campaign.images.cover ? "" : "bg-surface"}`}
        >
          {campaign.images.cover && (
            <>
              <ResponsiveImage
                image={campaign.images.cover}
                loading="eager"
                fetchPriority="high"
                className="h-[360px] w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent"
              />
            </>
          )}
          <div
            className={`space-y-3 p-6 lg:px-9 lg:pb-8 ${campaign.images.cover ? "absolute inset-x-0 bottom-0 text-white" : ""}`}
          >
            <Badge tone={campaign.status === "OPEN" ? "success" : "neutral"}>
              {campaignStatus}
            </Badge>
            <h1 className="text-[32px] leading-[1.15] font-bold wrap-anywhere lg:text-5xl">
              {campaign.title}
            </h1>
            {detail.tagline && <p>{detail.tagline}</p>}
          </div>
        </div>
      </div>
      <section aria-labelledby="campaign-story" className="py-8 lg:py-12">
        <div className="site-container grid gap-6 lg:grid-cols-[minmax(0,1fr)_384px]">
          <div className="space-y-6">
            <h2
              id="campaign-story"
              className="text-[26px] font-bold lg:text-[30px]"
            >
              {detail.story?.title ?? "Giới thiệu chiến dịch"}
            </h2>
            <p className="text-base text-muted-foreground">
              {campaign.summary}
            </p>
            {detail.story?.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-base text-muted-foreground">
                {paragraph}
              </p>
            ))}
            <div className="flex flex-wrap gap-2">
              {detail.tags.map((tag) => (
                <Badge key={tag} tone="info">
                  {tag}
                </Badge>
              ))}
            </div>
            <div className="flex gap-2.5 rounded-xl bg-info-surface p-4 text-info">
              <Info className="size-5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <h3 className="font-bold">Tham gia có trách nhiệm</h3>
                <p className="text-[13px]">
                  Đọc kỹ lịch và địa điểm trước khi đăng ký. Chỉ đăng ký những
                  ca bạn có thể có mặt đúng giờ.
                </p>
              </div>
            </div>
          </div>
          <aside
            aria-label="Thông tin chiến dịch"
            className="space-y-[18px] self-start rounded-2xl bg-surface p-6"
          >
            <h2 className="text-xl font-bold">Thông tin chiến dịch</h2>
            <p className="flex gap-2 text-muted-foreground">
              <MapPin
                className="mt-0.5 size-[18px] shrink-0"
                aria-hidden="true"
              />
              {campaign.location}
            </p>
            <p className="flex gap-2 text-muted-foreground">
              <CalendarDays
                className="mt-0.5 size-[18px] shrink-0"
                aria-hidden="true"
              />
              {campaign.startDate.split("-").reverse().join("/")} –{" "}
              {campaign.endDate.split("-").reverse().join("/")}
            </p>
            {detail.audience && (
              <p className="flex gap-2 text-muted-foreground">
                <Users
                  className="mt-0.5 size-[18px] shrink-0"
                  aria-hidden="true"
                />
                {detail.audience}
              </p>
            )}
            <p className="text-brand-strong">{campaignStatus}</p>
            <p className="text-xs text-muted-foreground">
              Tất cả thời gian theo giờ Việt Nam (GMT+7).
            </p>
            <Button
              className="w-full"
              onClick={() => {
                const target = document.getElementById("campaign-shifts");
                target?.scrollIntoView();
                target?.focus({ preventScroll: true });
              }}
            >
              <ArrowDown className="size-[18px]" aria-hidden="true" />
              Xem ca tình nguyện
            </Button>
          </aside>
        </div>
      </section>
      <section
        id="campaign-shifts"
        tabIndex={-1}
        aria-labelledby="shift-title"
        className="bg-surface py-8 outline-none lg:py-12"
      >
        <div className="site-container space-y-6">
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-brand-strong">
              CHỌN CA PHÙ HỢP VỚI BẠN
            </p>
            <h2
              id="shift-title"
              className="text-[28px] font-bold lg:text-[34px]"
            >
              Hoạt động &amp; ca tình nguyện
            </h2>
            <p role="status" className="text-base text-muted-foreground">
              {visible.length} ca ·{" "}
              {visible.filter((row) => row.availability.allowed).length} ca còn
              chỗ · Cập nhật ngày {formatDate(detail.serverTime)}
            </p>
          </div>
          <div
            role="group"
            aria-label="Lọc hoạt động"
            className="flex flex-wrap gap-2"
          >
            {[
              { id: "all", label: "Tất cả hoạt động" },
              ...detail.activities,
            ].map((item) => (
              <Button
                key={item.id}
                variant={activity === item.id ? "secondary" : "outline"}
                aria-pressed={activity === item.id}
                onClick={() => filter(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
          {selectionError && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/20 bg-danger-surface p-4 text-destructive"
            >
              {selectionError}
            </p>
          )}
          {visible.length ? (
            visible.map((row) => (
              <div
                id={`ca-${row.id}`}
                tabIndex={-1}
                key={row.id}
                className="scroll-mt-6 outline-none"
                data-shift-id={row.id}
              >
                <ShiftCard
                  campaignId={campaignId}
                  shiftId={row.id}
                  title={row.title}
                  dateLabel={formatDate(row.startsAt)}
                  timeLabel={`${formatTime(row.startsAt)} – ${formatTime(row.endsAt)}`}
                  meetingPoint={row.meetingPoint}
                  capacityLabel={
                    row.status === "CANCELLED"
                      ? `Không nhận đăng ký · Tổng ${row.capacity} chỗ`
                      : `Còn ${row.capacity - row.registeredCount} chỗ · Tổng ${row.capacity} chỗ`
                  }
                  statusLabel={row.availability.label}
                  statusTone={
                    row.availability.allowed
                      ? "success"
                      : row.status === "CANCELLED"
                        ? "danger"
                        : "neutral"
                  }
                  actionLabel={
                    row.availability.allowed
                      ? label
                      : row.availability.code === "CAMPAIGN_CLOSED"
                        ? "Đã đóng đăng ký"
                        : row.availability.label
                  }
                  actionHint={`${row.availability.reason ?? (sessionBlocked ? "Phiên hiện tại chưa sẵn sàng để chọn ca." : !dependencies.onSelectShift ? "Chức năng đăng ký chưa sẵn sàng." : "Chưa giữ chỗ; xác nhận đăng ký ở bước tiếp theo.")} Hạn đăng ký: ${formatDate(row.registrationClosesAt)} · ${formatTime(row.registrationClosesAt)}.`}
                  canSelect={
                    row.availability.allowed &&
                    !sessionBlocked &&
                    !!dependencies.onSelectShift &&
                    selecting === null
                  }
                  pending={selecting === row.id}
                  onSelectShift={() => void select(row)}
                />
              </div>
            ))
          ) : (
            <ResourceState
              status={activity === "all" ? "empty" : "no-results"}
              message={
                activity === "all"
                  ? "Chưa có ca tình nguyện được công bố. Bạn có thể quay lại sau."
                  : "Không có ca thuộc hoạt động đang chọn."
              }
              onReset={() => filter("all")}
            />
          )}
          <div className="flex gap-2.5 rounded-xl bg-info-surface p-4 text-info">
            <Info className="size-5 shrink-0" aria-hidden="true" />
            <div className="space-y-1">
              <h3 className="font-bold">
                Một đăng ký chỉ được xác nhận sau khi hệ thống kiểm tra
              </h3>
              <p className="text-[13px]">
                Hệ thống kiểm tra chỗ trống, thời hạn và lịch ở tất cả chiến
                dịch. Đăng ký chỉ có hiệu lực sau xác nhận từ máy chủ. Không có
                danh sách chờ tự động.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section aria-label="Chuẩn bị" className="py-12">
        <div className="site-container space-y-5">
          {detail.preparation.length > 0 && (
            <>
              <h2 className="text-[26px] font-bold">Bạn cần chuẩn bị gì?</h2>
              <ul className="space-y-3">
                {detail.preparation.map((item) => (
                  <li key={item} className="flex gap-2 text-muted-foreground">
                    <Check
                      aria-hidden="true"
                      className="mt-0.5 size-[18px] shrink-0 text-brand-strong"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </>
          )}
          <CatalogLink to={from} outline>
            Quay lại kết quả tìm kiếm
          </CatalogLink>
        </div>
      </section>
    </>
  );
}
