import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { Brand } from "./Brand";
import { SiteFooter } from "./SiteFooter";

/** Khung cho B; nội dung form, ảnh và state được truyền bằng children/Outlet. */
export default function AuthLayout({ children }: { children?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#auth-content" className="sr-only focus:not-sr-only focus:p-4">
        Bỏ qua điều hướng
      </a>
      <header className="border-b">
        <div className="site-container flex min-h-20 items-center lg:h-[88px]">
          <Brand />
        </div>
      </header>
      <main
        id="auth-content"
        tabIndex={-1}
        className="site-container flex-1 py-8 lg:py-12"
      >
        {children ?? <Outlet />}
      </main>
      <SiteFooter compact />
    </div>
  );
}
