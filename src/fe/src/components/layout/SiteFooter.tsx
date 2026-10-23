import { Link } from "react-router-dom";
import type { HeaderNavigationItem } from "./layout-types";
import { Brand } from "./Brand";

export interface SiteFooterProps {
  compact?: boolean;
  links?: readonly HeaderNavigationItem[];
  copyright?: string;
}
export function SiteFooter({
  compact = false,
  links = [],
  copyright = "Mùa Hè Xanh · Cổng thông tin tình nguyện",
}: SiteFooterProps) {
  return (
    <footer className="border-t bg-surface">
      {!compact && (
        <div className="site-container flex flex-col justify-between gap-6 py-8 sm:flex-row">
          <Brand />
          {links.length > 0 && (
            <nav
              aria-label="Liên kết chân trang"
              className="flex flex-wrap gap-4"
            >
              {links.map((item) => (
                <Link
                  key={item.id}
                  to={item.to}
                  className="flex min-h-11 items-center text-sm text-muted-foreground hover:text-brand-strong"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      )}
      <p className="site-container py-6 text-center text-xs text-muted-foreground">
        {copyright}
      </p>
    </footer>
  );
}
