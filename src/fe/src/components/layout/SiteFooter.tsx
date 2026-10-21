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
        <div className="site-container grid gap-8 py-10 md:grid-cols-[2fr_1fr_1fr]">
          <div className="max-w-md space-y-4">
            <Brand />
            <p className="text-muted-foreground">
              Một mùa hè để sẻ chia. Một hành trình để trưởng thành. Kết nối
              sinh viên với những hoạt động cộng đồng ý nghĩa.
            </p>
          </div>
          {links.length > 0 && (
            <nav aria-label="Liên kết chân trang" className="space-y-2">
              <p className="font-bold">Đồng hành cùng bạn</p>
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
          <div className="space-y-4 text-sm">
            <p className="font-bold">Bạn cần hỗ trợ?</p>
            <p className="text-muted-foreground">Câu hỏi thường gặp</p>
            <p className="text-muted-foreground">Điều khoản sử dụng</p>
            <p className="text-muted-foreground">Chính sách bảo mật</p>
          </div>
        </div>
      )}
      <p className="site-container py-6 text-center text-xs text-muted-foreground">
        {copyright}
      </p>
    </footer>
  );
}
