import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { paths } from "@/routes/paths";
import { authPath, readReturnTo } from "./navigation";
import { useVolunteerSession } from "./session-context";
import desktopImage from "@/assets/auth/story-desktop.png";
import mobileImage from "@/assets/auth/story-mobile.png";

export function AuthNotice({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <div
      role={error ? "alert" : "status"}
      className={`rounded-xl p-4 text-sm wrap-anywhere ${error ? "bg-danger-surface text-destructive" : "bg-info-surface text-info"}`}
    >
      {children}
    </div>
  );
}

export function MockLabel() {
  const { port } = useVolunteerSession();
  return port.mode === "mock" ? (
    <p className="rounded-lg bg-warning-surface px-3 py-2 text-xs text-warning">
      Chế độ demo · Dữ liệu giả, không gửi email thật.
    </p>
  ) : null;
}

export function AuthSurface({
  title,
  subtitle,
  login = false,
  children,
}: {
  title: string;
  subtitle?: string;
  login?: boolean;
  children: ReactNode;
}) {
  const { search } = useLocation();
  const returnTo = readReturnTo(search);
  const selected = /\/ca\/[^/]+\/dang-ky|#ca-/.test(returnTo);
  if (login)
    return (
      <div className="grid items-center gap-6 lg:grid-cols-2">
        <div className="relative h-[180px] overflow-hidden rounded-2xl lg:h-[740px]">
          <picture>
            <source media="(max-width: 1023px)" srcSet={mobileImage} />
            <img
              src={desktopImage}
              alt="Tình nguyện viên cùng các em nhỏ trong lớp học"
              className="size-full object-cover"
              fetchPriority="high"
            />
          </picture>
          <div className="absolute inset-0 bg-linear-to-b from-transparent to-foreground/75" />
          <div className="absolute inset-x-6 bottom-6 text-white lg:inset-x-11 lg:bottom-11">
            <p className="text-[25px] leading-tight font-bold lg:text-[38px]">
              Đi để sẻ chia. Về để trưởng thành.
            </p>
            <p className="mt-4 hidden text-base lg:block">
              Mỗi người một điều nhỏ. Cùng nhau, mình làm nên một mùa hè ý
              nghĩa.
            </p>
          </div>
        </div>
        <div className="space-y-6 lg:px-[54px]">
          <div>
            <h1 className="text-[32px] leading-normal font-bold">{title}</h1>
            <p className="mt-2.5 text-base text-muted-foreground">{subtitle}</p>
          </div>
          {selected && (
            <AuthNotice>
              Ca đã chọn vẫn được ghi nhớ. Sau đăng nhập, hãy kiểm tra lại và
              xác nhận đăng ký; hiện chưa giữ chỗ.
            </AuthNotice>
          )}
          {children}
          <p className="text-center text-xs text-muted-foreground">
            Bằng việc tiếp tục, bạn đồng ý với Điều khoản sử dụng và Chính sách
            bảo mật.
          </p>
          <MockLabel />
        </div>
      </div>
    );
  return (
    <section className="mx-auto max-w-[464px] space-y-5 rounded-2xl border bg-background p-5 shadow-sm sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-[22px] font-bold">{title}</h1>
        <Link
          to={authPath(paths.login, returnTo)}
          className="rounded-md p-2 text-muted-foreground"
          aria-label="Về đăng nhập"
        >
          <X className="size-5" />
        </Link>
      </div>
      {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
      {selected && (
        <AuthNotice>
          Ca đã chọn vẫn được ghi nhớ. Bạn cần xác nhận lại sau đăng nhập.
        </AuthNotice>
      )}
      {children}
      <MockLabel />
    </section>
  );
}
