import type { SupabaseClient } from "@supabase/supabase-js";
import { ApiError, type ApiClient } from "../../services/http/client.ts";
import { createProfileService } from "./profile-service.ts";
import {
  AuthError,
  normalizeEmail,
  validEmail,
  validDemoPassword,
  type AuthPort,
  type SessionSnapshot,
} from "./contracts.ts";

export type SupabaseAuthApi = Pick<
  SupabaseClient["auth"],
  | "getSession"
  | "getUser"
  | "signInWithPassword"
  | "signUp"
  | "resend"
  | "exchangeCodeForSession"
  | "resetPasswordForEmail"
  | "updateUser"
  | "signOut"
  | "onAuthStateChange"
  | "setSession"
  | "verifyOtp"
>;

function providerError(
  error: { code?: string; status?: number } | null,
): never {
  if (error?.code === "email_not_confirmed")
    throw new AuthError(
      "EMAIL_UNVERIFIED",
      "Hãy xác thực email trước khi đăng nhập.",
    );
  if (error?.code === "invalid_credentials")
    throw new AuthError(
      "INVALID_CREDENTIALS",
      "Email hoặc mật khẩu không đúng.",
    );
  if (error?.status === 429 || error?.code?.includes("rate_limit"))
    throw new AuthError(
      "RATE_LIMITED",
      "Bạn thao tác quá nhanh. Hãy chờ rồi thử lại.",
    );
  if (
    ["weak_password", "same_password", "validation_failed"].includes(
      error?.code ?? "",
    )
  )
    throw new AuthError(
      "INVALID_INPUT",
      "Thông tin hoặc mật khẩu chưa đáp ứng chính sách tài khoản.",
    );
  if (error?.status === 0 || (error?.status ?? 0) >= 500)
    throw new AuthError(
      "NETWORK",
      "Chưa kết nối được dịch vụ tài khoản. Vui lòng thử lại.",
    );
  throw new AuthError(
    "UNKNOWN",
    "Chưa hoàn tất thao tác tài khoản. Vui lòng kiểm tra và thử lại.",
  );
}

/** Supabase handles credentials; Spring Boot is the only source of business profile/role. */
export function createSupabaseAuth(options: {
  auth: SupabaseAuthApi;
  api: ApiClient;
  callbackUrl: string;
}): AuthPort {
  const { auth, callbackUrl } = options;
  const profiles = createProfileService(options.api);
  let recovery = false;
  let actionPending = 0;
  const listeners = new Set<() => void>();
  const receipt = () => ({
    retryAt: new Date(Date.now() + 60_000).toISOString(),
  });
  // Never call the SDK from its auth-event callback: it holds the session lock.
  // Explicit actions update React state themselves; suppress duplicate events during those actions.
  auth.onAuthStateChange((event) => {
    if (event === "PASSWORD_RECOVERY") recovery = true;
    if (event === "SIGNED_OUT") recovery = false;
    if (actionPending || event === "INITIAL_SESSION") return;
    setTimeout(() => {
      for (const listener of listeners) listener();
    }, 0);
  });
  async function action<T>(work: () => Promise<T>): Promise<T> {
    actionPending++;
    try {
      return await work();
    } finally {
      actionPending--;
    }
  }
  async function restore(): Promise<SessionSnapshot> {
    const { data, error } = await auth.getSession();
    if (error) {
      if (
        error.status === 401 ||
        [
          "refresh_token_not_found",
          "refresh_token_already_used",
          "session_not_found",
          "session_expired",
        ].includes(error.code ?? "")
      )
        return { status: "expired" };
      providerError(error);
    }
    if (!data.session) return { status: "guest" };
    try {
      const profile = await profiles.getMe();
      if (profile.status !== "ACTIVE") return { status: "inactive" };
      return {
        status: "active",
        profile,
        expiresAt: new Date(
          (data.session.expires_at ?? 0) * 1000,
        ).toISOString(),
      };
    } catch (error) {
      if (error instanceof ApiError && error.status === 401)
        return { status: "expired" };
      if (error instanceof ApiError && error.status === 403)
        return {
          status: error.code === "ACCOUNT_INACTIVE" ? "inactive" : "forbidden",
        };
      if (error instanceof ApiError && error.status === 404)
        throw new AuthError(
          "UNKNOWN",
          "Chưa có hồ sơ liên kết Auth. Cần kiểm tra trigger tạo profiles trong DB.",
        );
      throw new AuthError(
        "NETWORK",
        "Chưa lấy được hồ sơ từ backend. Kiểm tra kết nối và thử lại.",
      );
    }
  }
  return {
    mode: "provider",
    restore,
    login: (input) =>
      action(async () => {
        const { error } = await auth.signInWithPassword({
          email: normalizeEmail(input.email),
          password: input.password,
        });
        if (error) providerError(error);
        recovery = false;
        return restore();
      }),
    register: (input) =>
      action(async () => {
        const email = normalizeEmail(input.email);
        if (
          !validEmail(email) ||
          email.length > 255 ||
          !input.fullName.trim() ||
          input.fullName.trim().length > 150 ||
          !validDemoPassword(input.password)
        )
          throw new AuthError(
            "INVALID_INPUT",
            "Vui lòng kiểm tra thông tin tài khoản.",
          );
        const { data, error } = await auth.signUp({
          email,
          password: input.password,
          options: {
            data: { full_name: input.fullName.trim() },
            emailRedirectTo: callbackUrl,
          },
        });
        if (error) providerError(error);
        // Supabase may hide duplicate-email status; do not turn this into an account lookup.
        return { ...receipt(), verified: Boolean(data.session) };
      }),
    resendVerification: (email) =>
      action(async () => {
        const { error } = await auth.resend({
          type: "signup",
          email: normalizeEmail(email),
          options: { emailRedirectTo: callbackUrl },
        });
        if (error) providerError(error);
        return receipt();
      }),
    verificationStatus: async (email) => {
      const { data, error } = await auth.getUser();
      if (error?.name === "AuthSessionMissingError") return false;
      if (error) providerError(error);
      return Boolean(
        data.user?.email_confirmed_at &&
        normalizeEmail(data.user.email ?? "") === normalizeEmail(email),
      );
    },
    completeCallback: (input) =>
      action(async () => {
        recovery = false;
        if (
          !input.code &&
          !input.tokenHash &&
          !(input.accessToken && input.refreshToken)
        )
          throw new AuthError(
            "LINK_INVALID",
            "Liên kết thiếu thông tin xác thực.",
          );
        const { data, error } = input.tokenHash
          ? await auth.verifyOtp({ token_hash: input.tokenHash, type: "email" })
          : input.accessToken && input.refreshToken
            ? await auth.setSession({
                access_token: input.accessToken,
                refresh_token: input.refreshToken,
              })
            : await auth.exchangeCodeForSession(input.code!);
        if (error) {
          // Email confirmation happens on Auth before the PKCE code reaches us.
          // A failed exchange describes the session, not the email's status.
          if (
            error.status === 0 ||
            (error.status ?? 0) >= 500 ||
            error.status === 429
          )
            providerError(error);
          if (
            (error.status != null &&
              error.status >= 400 &&
              error.status < 500) ||
            [
              "otp_expired",
              "flow_state_expired",
              "flow_state_not_found",
              "bad_code_verifier",
              "pkce_code_verifier_not_found",
            ].includes(error.code ?? "")
          )
            throw new AuthError(
              "CALLBACK_SESSION_UNAVAILABLE",
              "Không nhận được phiên đăng nhập từ liên kết. Hãy đăng nhập để tiếp tục.",
            );
          providerError(error);
        }
        if (!data.session)
          throw new AuthError(
            "CALLBACK_SESSION_UNAVAILABLE",
            "Liên kết không cấp phiên đăng nhập. Hãy đăng nhập để tiếp tục.",
          );
        // For implicit links, setSession verifies the tokens with Auth before any URL type is used.
        if (input.accessToken) recovery = input.type === "recovery";
        return { kind: recovery ? "recovery" : "verified" };
      }),
    requestRecovery: (email) =>
      action(async () => {
        const { error } = await auth.resetPasswordForEmail(
          normalizeEmail(email),
          { redirectTo: callbackUrl },
        );
        if (error) providerError(error);
        return receipt();
      }),
    canResetPassword: async () => {
      const { data, error } = await auth.getSession();
      if (error) providerError(error);
      return recovery && Boolean(data.session);
    },
    resetPassword: (password) =>
      action(async () => {
        if (!recovery)
          throw new AuthError(
            "LINK_INVALID",
            "Hãy mở liên kết khôi phục hợp lệ trước khi đổi mật khẩu.",
          );
        if (!validDemoPassword(password))
          throw new AuthError(
            "INVALID_INPUT",
            "Mật khẩu cần ít nhất 8 ký tự, gồm chữ và số.",
          );
        const { error } = await auth.updateUser({ password });
        if (error) providerError(error);
        recovery = false;
        const signedOut = await auth.signOut({ scope: "global" });
        if (signedOut.error) providerError(signedOut.error);
      }),
    logout: () =>
      action(async () => {
        const { error } = await auth.signOut({ scope: "local" });
        if (error) providerError(error);
        recovery = false;
      }),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
