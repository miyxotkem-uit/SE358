import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CampaignCard } from "@/components/shared/CampaignCard";
import { ResourceState } from "@/components/shared/ResourceState";
import { campaignPath, paths } from "@/routes/paths";
import { CatalogError, type PublicCampaign } from "./contracts";

export function CatalogLink({
  to,
  children,
  outline = false,
}: {
  to: string;
  children: React.ReactNode;
  outline?: boolean;
}) {
  return (
    <Button
      nativeButton={false}
      role="link"
      variant={outline ? "outline" : "default"}
      render={<Link to={to} />}
    >
      <ArrowRight aria-hidden="true" className="size-4" />
      {children}
    </Button>
  );
}
export function CampaignGrid({
  items,
  home = false,
}: {
  items: readonly PublicCampaign[];
  home?: boolean;
}) {
  const location = useLocation();
  return (
    <div
      data-testid="campaign-grid"
      className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {items.map((campaign) => (
        <CampaignCard
          key={campaign.id}
          to={campaignPath(campaign.id)}
          state={{ from: location.pathname + location.search }}
          title={campaign.title}
          summary={campaign.summary}
          location={campaign.location}
          dateLabel={`${campaign.startDate.split("-").reverse().join("/")} – ${campaign.endDate.split("-").reverse().join("/")}`}
          statusLabel={
            campaign.status === "OPEN"
              ? "Đang nhận đăng ký"
              : campaign.status === "CLOSED"
                ? "Đã đóng đăng ký"
                : "Đã kết thúc"
          }
          statusTone={campaign.status === "OPEN" ? "success" : "neutral"}
          categoryLabel={campaign.categoryLabel}
          image={
            (home
              ? (campaign.images.home ?? campaign.images.listing)
              : campaign.images.listing) ?? undefined
          }
          imageClassName={home ? "h-56" : "h-[205px]"}
          showImagePlaceholder
        />
      ))}
    </div>
  );
}
export function CatalogLoadError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  if (error instanceof CatalogError && error.code === "NOT_FOUND")
    return (
      <section className="site-container space-y-5 py-16">
        <h1 className="text-3xl font-bold">Không tìm thấy chiến dịch</h1>
        <p>{error.message}</p>
        <CatalogLink to={paths.campaigns}>Khám phá chiến dịch</CatalogLink>
      </section>
    );
  return (
    <ResourceState
      status="error"
      message={
        error instanceof Error
          ? error.message
          : "Chưa tải được dữ liệu công khai."
      }
      onRetry={retry}
    />
  );
}
