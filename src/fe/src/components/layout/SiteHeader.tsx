import { useId, useRef, useState } from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { ChevronDown, LogOut, Menu, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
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
  /** Chỉ truyền các điểm đến đã có và được phép hiển thị. */
  navigation?: readonly HeaderNavigationItem[];
  coordinatorBrand?: boolean;
  loginTo?: string;
  scheduleTo?: string;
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

export function SiteHeader({
  session = guestHeaderSession,
  navigation = [],
  coordinatorBrand = false,
  loginTo,
  scheduleTo,
  profileTo,
  onLogout,
  logoutPending = false,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const closeNavigation = () => setMenuOpen(false);

  function links() {
    return navigation.map((item) => (
      <NavLink
        key={item.id}
        to={item.to}
        end={item.end}
        onClick={closeNavigation}
        aria-current={
          item.active === undefined ? undefined : item.active ? "page" : false
        }
        className={({ isActive }) =>
          cn(
            "flex min-h-11 items-center rounded-md px-3 text-sm wrap-anywhere",
            (item.active ?? isActive)
              ? "bg-secondary font-bold text-brand-strong"
              : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
          )
        }
      >
        {item.label}
      </NavLink>
    ));
  }

  function account() {
    if (session.status === "active")
      return (
        <MenuPrimitive.Root>
          <MenuPrimitive.Trigger
            disabled={logoutPending}
            aria-label={`Tài khoản ${session.displayName}`}
            className="flex min-h-11 max-w-28 min-w-0 items-center gap-2 rounded-lg border px-3 text-left text-sm disabled:opacity-50 sm:max-w-48"
          >
            <span className="min-w-0">
              <span className="block truncate font-semibold">
                {session.displayName}
              </span>
              {session.roleLabel && (
                <span className="hidden truncate text-xs text-muted-foreground sm:block">
                  {session.roleLabel}
                </span>
              )}
            </span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
          </MenuPrimitive.Trigger>
          <MenuPrimitive.Portal>
            <MenuPrimitive.Positioner
              align="end"
              sideOffset={8}
              className="z-50"
            >
              <MenuPrimitive.Popup className="w-64 max-w-[calc(100vw-40px)] rounded-xl border bg-background p-2 shadow-lg outline-none">
                <p className="px-3 py-2 font-semibold wrap-anywhere">
                  {session.displayName}
                </p>
                {session.roleLabel && (
                  <p className="px-3 pb-2 text-xs text-muted-foreground">
                    {session.roleLabel}
                  </p>
                )}
                {scheduleTo && (
                  <MenuPrimitive.Item
                    render={<Link to={scheduleTo} />}
                    onClick={closeNavigation}
                    className="flex min-h-11 items-center rounded-md px-3 text-sm outline-none data-highlighted:bg-secondary"
                  >
                    Lịch cá nhân
                  </MenuPrimitive.Item>
                )}
                {profileTo && (
                  <MenuPrimitive.Item
                    render={<Link to={profileTo} />}
                    className="flex min-h-11 items-center rounded-md px-3 text-sm outline-none data-highlighted:bg-secondary"
                  >
                    Hồ sơ
                  </MenuPrimitive.Item>
                )}
                {onLogout && (
                  <MenuPrimitive.Item
                    disabled={logoutPending}
                    onClick={() => {
                      closeNavigation();
                      onLogout();
                    }}
                    className="flex min-h-11 items-center gap-2 rounded-md px-3 text-sm outline-none data-highlighted:bg-secondary data-disabled:opacity-50"
                  >
                    <LogOut aria-hidden="true" className="size-4" />
                    Đăng xuất
                  </MenuPrimitive.Item>
                )}
              </MenuPrimitive.Popup>
            </MenuPrimitive.Positioner>
          </MenuPrimitive.Portal>
        </MenuPrimitive.Root>
      );
    if (session.status !== "guest")
      return (
        <span role="status" className="max-w-40 text-xs text-muted-foreground">
          {sessionMessages[session.status]}
        </span>
      );
    return loginTo ? (
      <Button
        nativeButton={false}
        role="link"
        render={<Link to={loginTo} />}
        onClick={closeNavigation}
      >
        Đăng nhập
      </Button>
    ) : (
      <span className="text-sm text-muted-foreground">Khách</span>
    );
  }

  return (
    <header className="border-b bg-background">
      <div className="site-container flex min-h-[88px] items-center justify-between gap-3 py-3">
        <Brand coordinator={coordinatorBrand} />
        {navigation.length > 0 && (
          <nav
            aria-label="Điều hướng chính"
            className="ml-auto hidden min-w-0 flex-wrap items-center gap-1 lg:flex"
          >
            {links()}
          </nav>
        )}
        <div className="flex min-w-0 shrink-0 items-center gap-2">
          {account()}
          {navigation.length > 0 && (
            <Button
              ref={triggerRef}
              type="button"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
              aria-controls={menuId}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setMenuOpen(false);
              }}
            >
              {menuOpen ? (
                <X aria-hidden="true" />
              ) : (
                <Menu aria-hidden="true" />
              )}
            </Button>
          )}
        </div>
      </div>
      {menuOpen && (
        <nav
          id={menuId}
          aria-label="Điều hướng di động"
          className="site-container flex flex-col gap-1 border-t py-3 lg:hidden"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              setMenuOpen(false);
              triggerRef.current?.focus();
            }
          }}
        >
          {links()}
        </nav>
      )}
    </header>
  );
}
