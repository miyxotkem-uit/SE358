import { Link, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { paths } from "./paths";
import {
  routeContracts,
  routeSamplePath,
  type RouteContract,
} from "./route-contract";

/** Trang chờ để kiểm router; không thực thi Auth, quyền, tải dữ liệu hoặc command. */
export function RoutePlaceholder({ contract }: { contract: RouteContract }) {
  const params = useParams();
  return (
    <div className="space-y-6">
      <Badge tone="info">Khung điều hướng · Chưa triển khai chức năng</Badge>
      <h1 className="text-3xl font-bold">{contract.title}</h1>
      <p className="text-muted-foreground">Màn hình đang được chuẩn bị.</p>
      <div className="flex flex-wrap gap-3">
        <Button
          nativeButton={false}
          role="link"
          render={<Link to={paths.home} />}
        >
          Về trang chủ
        </Button>
        {contract.group === "auth" ? (
          <Button
            variant="outline"
            nativeButton={false}
            role="link"
            render={
              <Link
                to={
                  contract.path === paths.login ? paths.register : paths.login
                }
              />
            }
          >
            {contract.path === paths.login ? "Đăng ký tài khoản" : "Đăng nhập"}
          </Button>
        ) : (
          <Button
            variant="outline"
            nativeButton={false}
            role="link"
            render={
              <Link
                to={
                  contract.group === "coordinator"
                    ? paths.coordinatorCampaigns
                    : paths.campaigns
                }
              />
            }
          >
            {contract.group === "coordinator"
              ? "Về danh sách quản lý"
              : "Xem chiến dịch"}
          </Button>
        )}
      </div>
      {import.meta.env.DEV && (
        <section
          aria-labelledby="route-preview-title"
          className="space-y-4 rounded-xl border bg-surface p-5"
        >
          <h2 id="route-preview-title" className="text-xl font-semibold">
            Kiểm router cho người phát triển
          </h2>
          <p>
            {contract.hm} · Yêu cầu truy cập khi ghép chức năng:{" "}
            {contract.access}. Guard chưa được triển khai; trang hiện tại chỉ là
            placeholder, không có dữ liệu nghiệp vụ.
          </p>
          {Object.keys(params).length > 0 && (
            <dl className="space-y-2">
              {Object.entries(params).map(([key, value]) => (
                <div key={key} className="flex flex-wrap gap-2">
                  <dt className="font-semibold">{key}:</dt>
                  <dd className="wrap-anywhere">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <Link
            to={paths.components}
            className="inline-block py-2 font-semibold text-brand-strong underline"
          >
            Mở bộ component dùng chung
          </Link>
          <ul className="grid gap-3 sm:grid-cols-2">
            {routeContracts.map((route) => (
              <li key={route.path}>
                <Link
                  to={routeSamplePath(route.path)}
                  className="inline-block rounded-md py-2 text-brand-strong underline"
                >
                  {route.hm} · {route.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
