import { useState, type SubmitEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";
import { AuthField } from "./AuthField";
import { AuthNotice, AuthSurface } from "./AuthSurface";
import { validEmail } from "./contracts";
import { authPath, readReturnTo } from "./navigation";
import { useVolunteerSession } from "./session-context";
import { useAuthAction } from "./use-auth-action";
import { MOCK_ACCOUNTS, MOCK_PASSWORD } from "./mock-auth";

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = readReturnTo(location.search);
  const { session, login, logout, port } = useVolunteerSession();
  const [email, setEmail] = useState(
    new URLSearchParams(location.search).get("email") ?? "",
  );
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const action = useAuthAction();
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (!validEmail(email.trim()) || !password) return;
    const result = await action.run(() => login({ email, password }));
    if (result?.value.status === "active") {
      setPassword("");
      navigate(returnTo, { replace: true });
    }
  }
  return (
    <AuthSurface
      login
      title="Chào bạn trở lại!"
      subtitle="Đăng nhập để tiếp tục theo quyền tài khoản."
    >
      {location.state?.verified && (
        <AuthNotice>
          Email đã được xác thực. Hãy đăng nhập để tiếp tục.
        </AuthNotice>
      )}
      {location.state?.callbackNotice && (
        <AuthNotice>
          Liên kết không kèm phiên đăng nhập. Hãy đăng nhập bằng email và mật
          khẩu đã đăng ký để kiểm tra trạng thái tài khoản.
        </AuthNotice>
      )}
      {location.state?.callbackSessionUnavailable && (
        <AuthNotice>
          Liên kết không cấp được phiên đăng nhập tự động. Hãy đăng nhập bằng
          email và mật khẩu đã đăng ký để tiếp tục. Nếu email chưa được xác
          nhận, bạn sẽ được hướng dẫn xác nhận khi đăng nhập.
        </AuthNotice>
      )}
      {location.state?.passwordReset && (
        <AuthNotice>Đã lưu mật khẩu mới. Hãy đăng nhập lại.</AuthNotice>
      )}
      {session.status === "active" ? (
        <div className="space-y-4">
          <AuthNotice>
            Bạn đang đăng nhập với {session.profile.fullName}.
          </AuthNotice>
          <Button onClick={() => navigate(returnTo)} className="w-full">
            Tiếp tục
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              void logout();
            }}
            className="w-full"
          >
            Đăng xuất để đổi tài khoản
          </Button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-5">
          <fieldset
            disabled={action.pending || session.status === "checking"}
            className="space-y-5"
          >
            <AuthField
              label="Email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="Nhập email của bạn"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={
                submitted && !validEmail(email.trim())
                  ? "Nhập email hợp lệ."
                  : undefined
              }
            />
            <AuthField
              label="Mật khẩu"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={submitted && !password ? "Nhập mật khẩu." : undefined}
            />
            <Link
              to={authPath(paths.forgotPassword, returnTo, email)}
              className="block text-right font-bold text-brand-strong lg:text-left"
            >
              Quên mật khẩu?
            </Link>
            {action.error && (
              <AuthNotice error>{action.error.message}</AuthNotice>
            )}
            {action.error?.code === "EMAIL_UNVERIFIED" && (
              <Link
                className="block font-semibold text-brand-strong underline"
                to={authPath(paths.verifyEmail, returnTo, email)}
              >
                Kiểm tra xác thực email
              </Link>
            )}
            {session.status === "checking" && (
              <p role="status">Đang kiểm tra phiên…</p>
            )}
            {session.status === "inactive" && (
              <AuthNotice error>
                Tài khoản đã bị tạm khóa. Vui lòng liên hệ người quản lý.
              </AuthNotice>
            )}
            {session.status === "expired" && (
              <AuthNotice>Phiên đã hết hạn. Vui lòng đăng nhập lại.</AuthNotice>
            )}
            {session.status === "forbidden" && (
              <AuthNotice error>Tài khoản không được phép truy cập.</AuthNotice>
            )}
            {session.status === "error" && (
              <AuthNotice error>{session.message}</AuthNotice>
            )}
            <Button
              type="submit"
              className="w-full font-bold"
              loading={action.pending}
              loadingText="Đang đăng nhập…"
            >
              <ArrowRight className="size-[18px]" aria-hidden="true" />
              Đăng nhập
            </Button>
          </fieldset>
          <div className="space-y-1.5 text-center">
            <p className="text-muted-foreground">Bạn chưa có tài khoản?</p>
            <Link
              className="font-bold text-brand-strong"
              to={authPath(paths.register, returnTo)}
            >
              Tạo tài khoản sinh viên
            </Link>
          </div>
        </form>
      )}
      {import.meta.env.DEV && port.mode === "mock" && (
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer py-2">
            Tài khoản thử nghiệm (mock)
          </summary>
          <p>
            Mật khẩu chung: <code>{MOCK_PASSWORD}</code>
          </p>
          <ul className="space-y-1 py-2">
            {MOCK_ACCOUNTS.map((account) => (
              <li key={account.email}>
                <button
                  type="button"
                  className="py-1 text-left text-brand-strong underline"
                  onClick={() => {
                    setEmail(account.email);
                    setPassword(MOCK_PASSWORD);
                  }}
                >
                  {account.email}
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </AuthSurface>
  );
}
