import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import type { ResponsiveImage as ImageSource } from "@/types/ui";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { ResponsiveImage } from "./ResponsiveImage";

export interface CampaignCardProps {
  title: string;
  summary: string;
  location: string;
  dateLabel: string;
  statusLabel: string;
  statusTone?: BadgeTone;
  image?: ImageSource;
  categoryLabel?: string;
  to: string;
}

/** Adapter của HM ánh xạ DTO sang các props này; card không tính trạng thái nghiệp vụ. */
export function CampaignCard({
  title,
  summary,
  location,
  dateLabel,
  statusLabel,
  statusTone = "neutral",
  image,
  categoryLabel,
  to,
}: CampaignCardProps) {
  return (
    <article className="min-w-0 overflow-hidden rounded-2xl border bg-card">
      {image && (
        <ResponsiveImage image={image} className="h-48 w-full object-cover" />
      )}
      <div className="space-y-3 p-5">
        <Badge tone={statusTone}>{statusLabel}</Badge>
        {categoryLabel && (
          <p className="text-xs font-bold text-info">{categoryLabel}</p>
        )}
        <h3 className="text-xl font-bold wrap-anywhere">{title}</h3>
        <p className="text-muted-foreground">{summary}</p>
        <p className="flex items-start gap-2 text-muted-foreground">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {location}
        </p>
        <p className="flex items-start gap-2 text-muted-foreground">
          <CalendarDays aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {dateLabel}
        </p>
        <Link
          to={to}
          aria-label={`Xem chi tiết ${title}`}
          className="flex min-h-11 items-center justify-between gap-2 border-t pt-3 font-semibold text-brand-strong"
        >
          Xem chi tiết
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </article>
  );
}
