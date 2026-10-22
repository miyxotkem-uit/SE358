import { matchPath } from "react-router-dom";
import { paths } from "../routes/paths.ts";
import { routeContracts } from "../routes/route-contract.ts";

/** Chỉ giữ điểm quay về thuộc route sản phẩm đã khai báo; không cấp quyền. */
export function safeReturnTo(
  value: string | null | undefined,
  fallback = paths.home,
): string {
  if (
    !value ||
    value.includes("\\") ||
    [...value].some((char) => char.charCodeAt(0) <= 32)
  )
    return fallback;
  try {
    const url = new URL(value, "https://volunteer.invalid");
    if (
      url.origin !== "https://volunteer.invalid" ||
      !value.startsWith("/") ||
      value.startsWith("//")
    )
      return fallback;
    const known =
      url.pathname === paths.coordinator ||
      routeContracts.some(
        (route) =>
          route.group !== "auth" &&
          matchPath({ path: route.path, end: true }, url.pathname),
      );
    if (!known) return fallback;
    const hash = /^#ca-[a-zA-Z0-9_-]+$/.test(url.hash) ? url.hash : "";
    return `${url.pathname}${url.search}${hash}`;
  } catch {
    return fallback;
  }
}
