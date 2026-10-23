import { useState, type SubmitEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";
import { AuthField } from "./AuthField";
import { AuthNotice, AuthSurface } from "./AuthSurface";
import { normalizeEmail, validEmail, validDemoPassword } from "./contracts";
import { authPath, readReturnTo } from "./navigation";
import { useVolunteerSession } from "./session-context";
import { useAuthAction } from "./use-auth-action";

export default function RegisterPage() {
  const { search } = useLocation();
  const navigate = useNavigate();
  const returnTo = readReturnTo(search);
  const { port, refresh } = useVolunteerSession();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(
    new URLSearchParams(search).get("email") ?? "",
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const action = useAuthAction();
  const errors = {
    fullName:
      !fullName.trim() || fullName.trim().length > 150
        ? "Nhập tên hiển thị từ 1 đến 150 ký tự."
        : undefined,
    email: !validEmail(email.trim()) ? "Nhập email hợp lệ." : undefined,
    password: !validDemoPassword(password)
      ? "Mật khẩu cần ít nhất 8 ký tự, gồm chữ và số."
      : undefined,
    confirm:
      !confirm || password !== confirm
        ? "Mật khẩu xác nhận chưa khớp."
        : undefined,
  };
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;
    // UNKNOWN có thể đã tạo tài khoản: sang kiểm trạng thái, không tự gửi lại đăng ký.
    let unknown = false;
    const result = await action.run(async () => {
      try {
        return await port.register({
          fullName: fullName.trim(),
          email: normalizeEmail(email),
          password,
        });
      } catch (error) {
        if (
          error instanceof Error &&
          "code" in error &&
          error.code === "UNKNOWN"
        ) {
          unknown = true;
          return null;
        }
        throw error;
      }
    });
    if (result) {
      setPassword("");
      setConfirm("");
      if (result.value?.verified) {
        await refresh();
        navigate(returnTo, { replace: true });
        return;
      }
      navigate(authPath(paths.verifyEmail, returnTo, normalizeEmail(email)), {
        replace: true,
        state: { unknown, retryAt: result.value?.retryAt },
      });
    }
  }
  return (
    <AuthSurface
      title="Tạo tài khoản"
      subtitle="Tạo tài khoản để bắt đầu hành trình tình nguyện của bạn."
    >
      <form noValidate onSubmit={submit} className="space-y-[18px]">
        <fieldset disabled={action.pending} className="space-y-[18px]">
          <AuthField
            label="Tên hiển thị"
            autoComplete="name"
            placeholder="Ví dụ: Nguyễn Minh Anh"
            maxLength={150}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            error={submitted ? errors.fullName : undefined}
          />
          <AuthField
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="Nhập email của bạn"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={submitted ? errors.email : undefined}
          />
          <AuthField
            label="Mật khẩu"
            type="password"
            autoComplete="new-password"
            placeholder="Tạo mật khẩu"
            hint="Ít nhất 8 ký tự, gồm chữ và số."
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={submitted ? errors.password : undefined}
          />
          <AuthField
            label="Xác nhận mật khẩu"
            type="password"
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            error={submitted ? errors.confirm : undefined}
          />
          <p className="text-xs text-muted-foreground">
            Khi tạo tài khoản, bạn đồng ý với Điều khoản sử dụng và Chính sách
            bảo mật.
          </p>
          {action.error && (
            <AuthNotice error>{action.error.message}</AuthNotice>
          )}
          <Button
            type="submit"
            className="w-full font-bold"
            loading={action.pending}
            loadingText="Đang tạo tài khoản…"
          >
            Tạo tài khoản
          </Button>
        </fieldset>
        <Link
          className="block text-center font-bold text-brand-strong"
          to={authPath(paths.login, returnTo, email)}
        >
          Đã có tài khoản? Đăng nhập
        </Link>
      </form>
    </AuthSurface>
  );
}
