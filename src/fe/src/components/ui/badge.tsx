import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const tones = {
  success: "bg-accent text-brand-strong",
  neutral: "bg-muted text-muted-foreground",
  info: "bg-info-surface text-info",
  warning: "bg-warning-surface text-warning",
  danger: "bg-danger-surface text-destructive",
};
export type BadgeTone = keyof typeof tones;
export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: BadgeTone }) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
