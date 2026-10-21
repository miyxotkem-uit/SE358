import { useId } from "react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SelectShiftHandler } from "@/types/ui";

export interface ShiftCardProps {
  campaignId: string;
  shiftId: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  meetingPoint: string;
  capacityLabel: string;
  statusLabel: string;
  statusTone?: BadgeTone;
  actionLabel?: string;
  actionHint?: string;
  canSelect?: boolean;
  pending?: boolean;
  onSelectShift?: SelectShiftHandler;
}

/** Nhận khả năng thao tác từ snapshot/capability; không tính quyền bằng đồng hồ máy. */
export function ShiftCard({
  campaignId,
  shiftId,
  title,
  dateLabel,
  timeLabel,
  meetingPoint,
  capacityLabel,
  statusLabel,
  statusTone = "neutral",
  actionLabel = "Chọn ca",
  actionHint,
  canSelect = false,
  pending = false,
  onSelectShift,
}: ShiftCardProps) {
  const hintId = useId();
  return (
    <article className="grid min-w-0 gap-5 rounded-2xl border bg-card p-5 sm:grid-cols-[minmax(0,1fr)_180px]">
      <div className="min-w-0 space-y-3">
        <h3 className="text-lg font-bold wrap-anywhere">{title}</h3>
        <Badge tone={statusTone}>{statusLabel}</Badge>
        <p>
          {dateLabel} · {timeLabel}
        </p>
        <p className="text-muted-foreground">{meetingPoint}</p>
        <p className="text-muted-foreground">{capacityLabel}</p>
      </div>
      <div className="space-y-3 self-center">
        <Button
          type="button"
          className="w-full"
          disabled={!canSelect || !onSelectShift}
          loading={pending}
          aria-label={`${actionLabel} – ${title}`}
          aria-describedby={actionHint ? hintId : undefined}
          onClick={() => onSelectShift?.({ campaignId, shiftId })}
        >
          {actionLabel}
        </Button>
        {actionHint && (
          <p id={hintId} className="text-xs text-muted-foreground">
            {actionHint}
          </p>
        )}
      </div>
    </article>
  );
}
