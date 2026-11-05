import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { paths } from "@/routes/paths";
import { AuthNotice, AuthSurface } from "./AuthSurface";
import { AuthError, authMessage } from "./contracts";
import { readCallback } from "./callback";
import { authPath, readReturnTo } from "./navigation";
import { useVolunteerSession } from "./session-context";
import { Button } from "@/components/ui/button";

export default function AuthCallbackPage() {
  const { search, hash } = useLocation();
  const navigate = useNavigate();
  const { port, refresh } = useVolunteerSession();
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const requiresConsent =
    port.mode === "provider" &&
    (new URLSearchParams(search).has("token_hash") ||
      new URLSearchParams(hash.replace(/^#/, "")).has("token_hash"));
  const work = useRef<Promise<
    "verified" | "recovery" | "restored" | "login-required"
  > | null>(null);
  const returnTo = readReturnTo(search);
  useEffect(() => {
    // Merely opening/prefetching the email page must not consume the one-use token.
    if (requiresConsent && !confirmed) return;
    let live = true;
    work.current ??= (async () => {
      const credential = readCallback(search, hash, port.mode);
      if (credential) return (await port.completeCallback(credential)).kind;
      const restored = await port.restore();
      if (restored.status !== "active") return "login-required" as const;
      await refresh();
      return "restored" as const;
    })();
    void work.current
      .then(async (kind) => {
        if (!live) return;
        const next =
          kind === "recovery" || port.mode === "provider"
            ? await refresh()
            : null;
        if (!live) return;
        // replace loại credential dùng một lần khỏi URL và lịch sử hiện tại.
        navigate(
          kind === "login-required" ||
            (kind === "verified" &&
              !(port.mode === "provider" && next?.status === "active"))
            ? authPath(paths.login, returnTo)
            : kind === "recovery"
              ? authPath(paths.resetPassword, returnTo)
              : returnTo,
          {
            replace: true,
            state:
              kind === "verified"
                ? { verified: true }
                : kind === "login-required"
                  ? { callbackNotice: true }
                  : null,
          },
        );
      })
      .catch((cause) => {
        if (live) {
          // A used link cannot tell us whether the account's email is confirmed.
          // Continue through login without claiming success or granting a session.
          if (
            port.mode === "provider" &&
            cause instanceof AuthError &&
            (cause.code === "LINK_EXPIRED" ||
              cause.code === "CALLBACK_SESSION_UNAVAILABLE")
          ) {
            navigate(authPath(paths.login, returnTo), {
              replace: true,
              state: { callbackSessionUnavailable: true },
            });
            return;
          }
          setError(
            cause instanceof Error && cause.name === "AuthError"
              ? authMessage(cause)
              : "Không thể xác thực liên kết hoặc khôi phục phiên. Hãy đăng nhập hoặc yêu cầu liên kết mới.",
          );
          // Không giữ code/state trong thanh địa chỉ khi thất bại.
          window.history.replaceState(
            window.history.state,
            "",
            authPath(paths.authCallback, returnTo),
          );
        }
      });
    return () => {
      live = false;
    };
  }, [
    navigate,
    port,
    refresh,
    returnTo,
    search,
    hash,
    requiresConsent,
    confirmed,
  ]);
  return (
    <AuthSurface
      title={requiresConsent ? "Xác nhận email" : "Kiểm tra liên kết tài khoản"}
    >
      {error ? (
        <>
          <AuthNotice error>{error}</AuthNotice>
          <Link
            to={authPath(paths.login, returnTo)}
            className="block py-2 font-bold text-brand-strong underline"
          >
            Về đăng nhập
          </Link>
          <Link
            to={authPath(paths.verifyEmail, returnTo)}
            className="block py-2 font-bold text-brand-strong underline"
          >
            Yêu cầu xác thực email
          </Link>
          <Link
            to={authPath(paths.forgotPassword, returnTo)}
            className="block py-2 font-bold text-brand-strong underline"
          >
            Khôi phục mật khẩu
          </Link>
        </>
      ) : requiresConsent && !confirmed ? (
        <>
          <AuthNotice>
            Bấm nút bên dưới để xác nhận email cho tài khoản bạn đã đăng ký.
          </AuthNotice>
          <Button className="w-full" onClick={() => setConfirmed(true)}>
            Xác nhận email
          </Button>
        </>
      ) : (
        <p role="status">Đang kiểm tra liên kết và phiên…</p>
      )}
    </AuthSurface>
  );
}
