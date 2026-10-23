import { useEffect, useId, type ReactNode } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { SiteHeader, type SiteHeaderProps } from "./SiteHeader";
import { SiteFooter, type SiteFooterProps } from "./SiteFooter";

export interface SiteLayoutProps extends SiteHeaderProps {
  children?: ReactNode;
  mainClassName?: string;
  fullWidth?: boolean;
  surface?: boolean;
  outletContext?: unknown;
  footerProps?: SiteFooterProps;
}
export default function SiteLayout({
  children,
  mainClassName,
  fullWidth = false,
  surface = false,
  outletContext,
  footerProps,
  ...headerProps
}: SiteLayoutProps) {
  const id = useId();
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const target = hash && document.getElementById(hash.slice(1));
      if (target) target.scrollIntoView();
      else window.scrollTo(0, 0);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash]);
  return (
    <div
      className={cn(
        "flex min-h-dvh flex-col text-foreground",
        surface ? "bg-surface" : "bg-background",
      )}
    >
      <a
        href={`#${id}-main`}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-5 focus:z-[70] focus:rounded-lg focus:bg-background focus:p-3"
      >
        Bỏ qua điều hướng
      </a>
      <SiteHeader key={pathname} {...headerProps} />
      <main
        id={`${id}-main`}
        tabIndex={-1}
        className={cn(
          "min-w-0 flex-1",
          !fullWidth && "site-container space-y-8 py-10",
          mainClassName,
        )}
      >
        {children ?? <Outlet context={outletContext} />}
      </main>
      <SiteFooter compact={footerProps?.compact ?? true} {...footerProps} />
    </div>
  );
}
