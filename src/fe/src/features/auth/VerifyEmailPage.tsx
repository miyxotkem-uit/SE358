import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";
import { AuthNotice, AuthSurface } from "./AuthSurface";
import { validEmail } from "./contracts";
import { DemoMail } from "./DemoMail";
import { authPath, readReturnTo } from "./navigation";
import { useVolunteerSession } from "./session-context";
import { useAuthAction } from "./use-auth-action";

export default function VerifyEmailPage() {
  const location = useLocation();
  const email = new URLSearchParams(location.search).get("email") ?? "";
  const returnTo = readReturnTo(location.search);
  const { port } = useVolunteerSession();
  const action = useAuthAction();
  const [verified, setVerified] = useState(false);
  const [message, setMessage] = useState(
    location.state?.unknown
      ? "Chưa rõ kết quả gửi email. Kiểm tra hộp thư và trạng thái trước khi gửi lại."
      : "Mở email và chọn liên kết xác thực; kiểm tra cả thư mục Thư rác.",
  );
  const [retryAt, setRetryAt] = useState(
    () => Date.parse(location.state?.retryAt ?? "") || 0,
  );
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((retryAt - now) / 1000));
  if (!validEmail(email))
    return (
      <AuthSurface title="Xác thực email">
        <AuthNotice>
          Hãy nhập email ở bước đăng ký hoặc đăng nhập trước khi kiểm tra xác
          thực.
        </AuthNotice>
        <Link
          to={authPath(paths.register, returnTo)}
          className="font-bold text-brand-strong underline"
        >
          Tạo tài khoản
        </Link>
      </AuthSurface>
    );
  async function resend() {
    const result = await action.run(() => port.resendVerification(email));
    if (result) {
      setRetryAt(Date.parse(result.value.retryAt));
      setMessage(
        port.mode === "mock"
          ? "Đã tiếp nhận yêu cầu gửi email xác thực (mock không gửi thư thật)."
          : "Đã tiếp nhận yêu cầu. Kiểm tra hộp thư và thư mục Thư rác.",
      );
    }
  }
  async function check() {
    const result = await action.run(() => port.verificationStatus(email));
    if (result) {
      setVerified(result.value);
      setMessage(
        result.value
          ? "Email đã xác thực. Hãy đăng nhập để tiếp tục."
          : port.mode === "mock"
            ? "Email chưa được xác thực. Hãy mở liên kết trong hộp thư."
            : "Chưa có phiên xác thực cho email này trên trình duyệt. Hãy mở liên kết trong hộp thư hoặc thử đăng nhập.",
      );
    }
  }
  return (
    <AuthSurface
      title={verified ? "Email đã xác thực" : "Kiểm tra hộp thư nhé"}
    >
      <div className="flex size-16 items-center justify-center rounded-2xl bg-secondary text-brand-strong">
        <MailCheck aria-hidden="true" className="size-[30px]" />
      </div>
      <p className="font-bold wrap-anywhere">{email}</p>
      <AuthNotice>{message}</AuthNotice>
      {action.error && <AuthNotice error>{action.error.message}</AuthNotice>}
      {verified ? (
        <Link
          to={authPath(paths.login, returnTo, email)}
          className="block py-3 text-center font-bold text-brand-strong underline"
        >
          Đăng nhập
        </Link>
      ) : (
        <>
          <Button
            variant="secondary"
            className="w-full"
            disabled={action.pending || seconds > 0}
            onClick={() => {
              void resend();
            }}
          >
            {seconds > 0 ? `Gửi lại sau ${seconds}s` : "Gửi lại email xác thực"}
          </Button>
          <p className="text-xs text-muted-foreground">
            {port.mode === "mock"
              ? "Demo: liên kết hiệu lực 24 giờ, gửi lại sau 60 giây."
              : "Thời hạn liên kết và giới hạn gửi lại do dịch vụ xác thực quyết định."}
          </p>
          <Button
            variant="outline"
            className="w-full"
            loading={action.pending}
            loadingText="Đang kiểm tra…"
            onClick={() => {
              void check();
            }}
          >
            Kiểm tra xác thực
          </Button>
          <Link
            className="block py-2 text-center font-bold text-brand-strong"
            to={authPath(paths.register, returnTo)}
          >
            Đổi địa chỉ email
          </Link>
          <DemoMail email={email} kind="verified" returnTo={returnTo} />
        </>
      )}
    </AuthSurface>
  );
}
