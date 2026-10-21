import { CalendarDays, MapPin } from "lucide-react";
import type { RegistrationShiftDTO } from "@/services/registrations/contracts";
import { intervalLabel } from "./format";

export function ShiftSummary({
  shift,
  label = "Ca đã chọn",
}: {
  shift: RegistrationShiftDTO;
  label?: string;
}) {
  return (
    <div className="space-y-2.5 rounded-xl border bg-surface p-[18px]">
      <p className="text-xs font-bold text-info">{label}</p>
      <p className="font-bold wrap-anywhere">{shift.name}</p>
      <p className="text-[13px] text-muted-foreground">{shift.campaignTitle}</p>
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <CalendarDays
          aria-hidden="true"
          className="mt-0.5 size-[18px] shrink-0"
        />
        <span>{intervalLabel(shift.startTime, shift.endTime)}</span>
      </p>
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <MapPin aria-hidden="true" className="mt-0.5 size-[18px] shrink-0" />
        <span className="wrap-anywhere">{shift.location}</span>
      </p>
    </div>
  );
}
