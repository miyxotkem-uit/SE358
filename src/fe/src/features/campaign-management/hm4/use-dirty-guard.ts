import { useCallback, useEffect, useRef, useState } from "react";
import { registerHm4PopGuard } from "./navigation-guard";

/** Chặn rời form trong BrowserRouter chung; không tạo router/history riêng. */
export function useDirtyGuard(dirty: boolean, locked = false) {
  const [open, setOpen] = useState(false);
  const next = useRef<(() => void) | null>(null);
  const permitted = useRef(false);
  const ask = useCallback(
    (action: () => void) => {
      // Lệnh đang chờ/unknown phải được đối soát tại màn hiện tại trước khi rời.
      if (locked) return;
      if (!dirty || permitted.current) action();
      else {
        next.current = action;
        setOpen(true);
      }
    },
    [dirty, locked],
  );
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (!permitted.current) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    const click = (event: MouseEvent) => {
      if (
        permitted.current ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const element =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (
        !(element instanceof HTMLAnchorElement) ||
        element.target === "_blank" ||
        element.hasAttribute("download")
      )
        return;
      const url = new URL(element.href);
      if (
        url.origin === location.origin &&
        url.pathname === location.pathname &&
        url.search === location.search
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      // Phát lại Link gốc để giữ state (đặc biệt bộ lọc danh sách), sau xác nhận.
      ask(() => element.click());
    };
    const initialIndex: number | undefined = history.state?.idx;
    let restoring = false;
    let delta = 0;
    const pop = (event: PopStateEvent) => {
      if (permitted.current) return;
      if (restoring) {
        event.stopImmediatePropagation();
        restoring = false;
        ask(() => history.go(delta));
        return;
      }
      const index: number | undefined = event.state?.idx;
      if (
        initialIndex === undefined ||
        index === undefined ||
        index === initialIndex
      )
        return;
      event.stopImmediatePropagation();
      delta = index - initialIndex;
      restoring = true;
      history.go(-delta);
    };
    window.addEventListener("beforeunload", beforeUnload);
    const unregister = registerHm4PopGuard(pop);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      unregister();
      document.removeEventListener("click", click, true);
    };
  }, [dirty, ask]);
  return {
    open,
    setOpen,
    ask,
    allow: () => {
      permitted.current = true;
    },
    leave: () => {
      permitted.current = true;
      setOpen(false);
      next.current?.();
    },
  };
}
