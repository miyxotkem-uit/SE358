import { useState } from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { ChevronDown, LogOut } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Brand } from "./Brand";
import {
  guestHeaderSession,
  type HeaderNavigationItem,
  type HeaderSession,
} from "./layout-types";

export interface SiteHeaderProps {
  session?: HeaderSession;
  /** Menu do bên gọi lọc theo capability; header không tự cấp quyền từ role. */
  navigation?: readonly HeaderNavigationItem[];
  coordinatorBrand?: boolean;
  loginTo?: string;
  profileTo?: string;
  onLogout?: () => void;
  logoutPending?: boolean;
}
const sessionMessages = {
  checking: "Đang kiểm tra phiên…",
  error: "Chưa tải được phiên",
  inactive: "Tài khoản chưa hoạt động",
  expired: "Phiên đã hết hạn",
  forbidden: "Không có quyền truy cập",
} as const;
const linkStyle = (active: boolean) =>
  cn(
    "flex min-h-11 items-center rounded-[6px] px-3.5 py-2.5 text-[13px] leading-5 wrap-anywhere outline-none data-highlighted:bg-secondary",
    active
      ? "bg-secondary font-bold text-brand-strong"
      : "font-normal text-foreground hover:bg-muted",
  );

/** Nguồn .fig 21/10: desktop 88px, mobile 76px; cùng profile mở menu website/session. */
export function SiteHeader({
  session = guestHeaderSession,
  navigation = [],
  coordinatorBrand = false,
  loginTo,
  profileTo,
  onLogout,
  logoutPending = false,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const active = session.status === "active";
  const itemActive = (item: HeaderNavigationItem) =>
    item.active ??
    (pathname === item.to ||
      (!item.end && pathname.startsWith(item.to.replace(/\/$/, "") + "/")));
  const close = () => setMenuOpen(false);
  return (
    <header className="border-b bg-background">
      <div className="flex min-h-[75px] items-center justify-between gap-3 pr-4 pl-5 lg:min-h-[87px] lg:gap-8 lg:pr-6 lg:pl-[max(24px,calc((100vw-1200px)/2))]">
        <Brand coordinator={coordinatorBrand} />
        <div className="flex min-w-0 items-center gap-2">
          {navigation.length > 0 && (
            <nav
              aria-label="Điều hướng chính"
              className="hidden items-center gap-2 lg:flex"
            >
              {navigation.map((item) => (
                <NavLink
                  key={item.id}
                  to={item.to}
                  end={item.end}
                  onClick={close}
                  aria-current={
                    item.active === undefined
                      ? undefined
                      : item.active
                        ? "page"
                        : false
                  }
                  className={({ isActive }) =>
                    linkStyle(item.active ?? isActive)
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}
          <MenuPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
            <MenuPrimitive.Trigger
              disabled={logoutPending}
              aria-label={
                active ? "Tài khoản " + session.displayName : "Mở menu"
              }
              className={cn(
                "flex min-h-[58px] max-w-[calc(100vw-215px)] min-w-[105px] flex-col items-end justify-center py-[3px] text-right text-foreground outline-none disabled:opacity-50 lg:min-h-[51px] lg:max-w-64 lg:gap-0.5 lg:px-3 lg:py-1.5",
                !active && "lg:hidden",
              )}
            >
              {active ? (
                <>
                  <span className="block max-w-full truncate text-xs leading-[18px] font-bold lg:text-[13px] lg:leading-5">
                    {session.displayName}
                  </span>
                  {session.roleLabel && (
                    <span className="block max-w-full truncate text-[11px] leading-[17px]">
                      {session.roleLabel}
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-[11px] leading-[17px] lg:hidden">
                    Tài khoản
                    <ChevronDown aria-hidden="true" className="size-3" />
                  </span>
                </>
              ) : (
                <span className="flex items-center gap-1 text-[13px] leading-5 font-bold">
                  {session.status === "guest"
                    ? loginTo
                      ? "Đăng nhập"
                      : "Khách"
                    : sessionMessages[session.status]}
                  <ChevronDown aria-hidden="true" className="size-3" />
                </span>
              )}
            </MenuPrimitive.Trigger>
            <MenuPrimitive.Portal>
              <MenuPrimitive.Positioner
                align="end"
                sideOffset={9}
                className="z-50 max-lg:-translate-x-1"
              >
                <MenuPrimitive.Popup
                  aria-label="Menu website và tài khoản"
                  className="w-[calc(100vw-40px)] max-w-[calc(100vw-40px)] rounded-[10px] border bg-background p-2 shadow-lg outline-none lg:w-64"
                >
                  {navigation.length > 0 && (
                    <div
                      role="group"
                      aria-label="Điều hướng di động"
                      className="lg:hidden"
                    >
                      {navigation.map((item) => (
                        <MenuPrimitive.Item
                          key={item.id}
                          render={<Link to={item.to} />}
                          onClick={close}
                          aria-current={itemActive(item) ? "page" : undefined}
                          className={linkStyle(itemActive(item))}
                        >
                          {item.label}
                        </MenuPrimitive.Item>
                      ))}
                    </div>
                  )}
                  {(active && (profileTo || onLogout)) ||
                  (!active && loginTo) ? (
                    <div
                      className={cn(
                        navigation.length > 0 &&
                          "mt-2 border-t pt-2 lg:mt-0 lg:border-0 lg:pt-0",
                      )}
                    >
                      {active && (
                        <>
                          <p className="px-3.5 py-2 text-[13px] font-bold wrap-anywhere">
                            {session.displayName}
                          </p>
                          {session.roleLabel && (
                            <p className="px-3.5 pb-2 text-[11px]">
                              {session.roleLabel}
                            </p>
                          )}
                        </>
                      )}
                      {active && profileTo && (
                        <MenuPrimitive.Item
                          render={<Link to={profileTo} />}
                          onClick={close}
                          className={linkStyle(false)}
                        >
                          Hồ sơ
                        </MenuPrimitive.Item>
                      )}
                      {active && onLogout && (
                        <MenuPrimitive.Item
                          disabled={logoutPending}
                          onClick={() => {
                            close();
                            onLogout();
                          }}
                          className={cn(linkStyle(false), "gap-2")}
                        >
                          <LogOut aria-hidden="true" className="size-4" />
                          Đăng xuất
                        </MenuPrimitive.Item>
                      )}
                      {!active && loginTo && (
                        <MenuPrimitive.Item
                          render={<Link to={loginTo} />}
                          onClick={close}
                          className={linkStyle(false)}
                        >
                          Đăng nhập
                        </MenuPrimitive.Item>
                      )}
                    </div>
                  ) : (
                    <p className="hidden px-3.5 py-2 text-[13px] lg:block">
                      {active ? session.displayName : "Khách"}
                    </p>
                  )}
                </MenuPrimitive.Popup>
              </MenuPrimitive.Positioner>
            </MenuPrimitive.Portal>
          </MenuPrimitive.Root>
          {!active && (
            <div className="hidden lg:block">
              {session.status === "guest" ? (
                loginTo ? (
                  <Button
                    nativeButton={false}
                    role="link"
                    render={<Link to={loginTo} />}
                    onClick={close}
                  >
                    Đăng nhập
                  </Button>
                ) : (
                  <span className="text-[13px]">Khách</span>
                )
              ) : (
                <span
                  role="status"
                  className="max-w-40 text-xs text-muted-foreground"
                >
                  {sessionMessages[session.status]}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
