import { safeReturnTo } from "../../lib/navigation.ts";
import { paths } from "../../routes/paths.ts";
import { routeContracts } from "../../routes/route-contract.ts";

/** Query chỉ giữ đích quay lại; không suy ra tài khoản/quyền từ URL. */
export function authPath(
  path: string,
  returnTo: string,
  email?: string,
): string {
  const query = new URLSearchParams({ returnTo: safeReturnTo(returnTo) });
  if (email) query.set("email", email);
  return `${path}?${query}`;
}

export function readReturnTo(search: string): string {
  return safeReturnTo(new URLSearchParams(search).get("returnTo"));
}

export function loginForLocation(location: {
  pathname: string;
  search: string;
  hash: string;
}): string {
  if (
    routeContracts.some(
      (route) => route.group === "auth" && route.path === location.pathname,
    )
  )
    return authPath(paths.login, readReturnTo(location.search));
  return authPath(
    paths.login,
    location.pathname + location.search + location.hash,
  );
}
