import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { SiteHeader, type SiteHeaderProps } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

/** Khung cho B; nội dung form, ảnh và state được truyền bằng children/Outlet. */
export default function AuthLayout({
  children,
  ...headerProps
}: SiteHeaderProps & { children?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#auth-content" className="sr-only focus:not-sr-only focus:p-4">
        Bỏ qua điều hướng
      </a>
      <SiteHeader {...headerProps} />
      <main
        id="auth-content"
        tabIndex={-1}
        className="site-container flex-1 py-5 lg:py-12"
      >
        {children ?? <Outlet />}
      </main>
      <SiteFooter compact />
    </div>
  );
}
