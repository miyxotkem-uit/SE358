import { useEffect, useState, type SubmitEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";
import { AuthField } from "./AuthField";
import { AuthNotice, AuthSurface } from "./AuthSurface";
import { validEmail, validDemoPassword } from "./contracts";
import { DemoMail } from "./DemoMail";
import { authPath, readReturnTo } from "./navigation";
import { useVolunteerSession } from "./session-context";
import { useAuthAction } from "./use-auth-action";

export function ForgotPasswordPage() {
  const { search } = useLocation();
  const returnTo = readReturnTo(search);
  const { port } = useVolunteerSession();
  const [email, setEmail] = useState(
    new URLSearchParams(search).get("email") ?? "",
  );
  const [submitted, setSubmitted] = useState(false);
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState("");
  const action = useAuthAction();
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!validEmail(email.trim())) return;
    const result = await action.run(() => port.requestRecovery(email));
    if (result) {
      setSent(true);
      setSentEmail(email.trim().toLowerCase());
    }
  }
  return (
    <AuthSurface
      title={sent ? "Kiểm tra hộp thư" : "Quên mật khẩu?"}
      subtitle="Nhập email để nhận hướng dẫn đặt lại mật khẩu."
    >
      {sent ? (
        <>
          <AuthNotice>
            Nếu địa chỉ email có tài khoản, bạn sẽ nhận được liên kết khôi phục.
            Kiểm tra cả thư mục Thư rác.
          </AuthNotice>
          <DemoMail email={sentEmail} kind="recovery" returnTo={returnTo} />
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setSent(false)}
          >
            Nhập email khác hoặc gửi lại
          </Button>
        </>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-5">
          <AuthField
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={action.pending}
            error={
              submitted && !validEmail(email.trim())
                ? "Nhập email hợp lệ."
                : undefined
            }
          />
          {action.error && (
            <AuthNotice error>{action.error.message}</AuthNotice>
          )}
          {action.error?.code === "UNKNOWN" && (
            <DemoMail email={email} kind="recovery" returnTo={returnTo} />
          )}
          <Button
            type="submit"
            className="w-full"
            loading={action.pending}
            loadingText="Đang gửi yêu cầu…"
          >
            Gửi hướng dẫn khôi phục
          </Button>
        </form>
      )}
      <Link
        to={authPath(paths.login, returnTo)}
        className="block py-2 text-center font-bold text-brand-strong"
      >
        Về đăng nhập
      </Link>
    </AuthSurface>
  );
}

export function ResetPasswordPage() {
  const { search } = useLocation();
  const returnTo = readReturnTo(search);
  const { port, refresh } = useVolunteerSession();
  const navigate = useNavigate();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [checkError, setCheckError] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const action = useAuthAction();
  useEffect(() => {
    let live = true;
    void port
      .canResetPassword()
      .then((value) => {
        if (live) setAllowed(value);
      })
      .catch(() => {
        if (live) setCheckError(true);
      });
    return () => {
      live = false;
    };
  }, [port]);
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!validDemoPassword(password) || !confirm || password !== confirm)
      return;
    const result = await action.run(() => port.resetPassword(password));
    if (result) {
      setPassword("");
      setConfirm("");
      await refresh();
      navigate(authPath(paths.login, returnTo), {
        replace: true,
        state: { passwordReset: true },
      });
    }
  }
  return (
    <AuthSurface title="Đặt mật khẩu mới">
      {checkError ? (
        <AuthNotice error>
          Chưa kiểm tra được liên kết. Hãy tải lại trang hoặc yêu cầu liên kết
          mới.
        </AuthNotice>
      ) : allowed === null ? (
        <p role="status">Đang kiểm tra liên kết…</p>
      ) : allowed ? (
        <form noValidate onSubmit={submit} className="space-y-5">
          <fieldset disabled={action.pending} className="space-y-5">
            <AuthField
              label="Mật khẩu mới"
              type="password"
              autoComplete="new-password"
              hint="Ít nhất 8 ký tự, gồm chữ và số."
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={
                submitted && !validDemoPassword(password)
                  ? "Mật khẩu cần ít nhất 8 ký tự, gồm chữ và số."
                  : undefined
              }
            />
            <AuthField
              label="Xác nhận mật khẩu mới"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              error={
                submitted && (!confirm || password !== confirm)
                  ? "Mật khẩu xác nhận chưa khớp."
                  : undefined
              }
            />
            {action.error && (
              <AuthNotice error>{action.error.message}</AuthNotice>
            )}
            <Button
              type="submit"
              className="w-full"
              loading={action.pending}
              loadingText="Đang lưu…"
            >
              Lưu mật khẩu mới
            </Button>
          </fieldset>
          <p className="text-xs text-muted-foreground">
            Sau khi lưu, bạn sẽ đăng nhập lại bằng mật khẩu mới.
          </p>
        </form>
      ) : (
        <AuthNotice error>
          Liên kết khôi phục không hợp lệ hoặc đã hết hạn.
        </AuthNotice>
      )}
      <Link
        className="block py-2 font-bold text-brand-strong underline"
        to={authPath(paths.forgotPassword, returnTo)}
      >
        Yêu cầu liên kết mới
      </Link>
    </AuthSurface>
  );
}
