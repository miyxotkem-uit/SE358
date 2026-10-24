/** Đăng ký trước BrowserRouter: POP bị chặn trước khi route/form cũ bị tháo. */
let active: ((event: PopStateEvent) => void) | null = null;
const dispatch = (event: PopStateEvent) => active?.(event);
if (typeof window !== "undefined")
  window.addEventListener("popstate", dispatch, true);
export function registerHm3PopGuard(handler: (event: PopStateEvent) => void) {
  active = handler;
  return () => {
    if (active === handler) active = null;
  };
}
if (import.meta.hot)
  import.meta.hot.dispose(() =>
    window.removeEventListener("popstate", dispatch, true),
  );
