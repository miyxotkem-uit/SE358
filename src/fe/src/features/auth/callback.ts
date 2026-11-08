import { AuthError, type CallbackCredential } from "./contracts.ts";

/** Parse protocol fields only. Neither URL flags nor error descriptions grant a session. */
export function readCallback(
  search: string,
  hash: string,
  mode: "mock" | "provider",
): CallbackCredential | null {
  const query = new URLSearchParams(search);
  const fragment = new URLSearchParams(hash.replace(/^#/, ""));
  for (const params of [query, fragment]) {
    if (params.has("error") || params.has("error_code")) {
      const expired =
        params.get("error_code") === "otp_expired" ||
        params.get("error_code") === "flow_state_expired";
      throw new AuthError(
        expired ? "LINK_EXPIRED" : "LINK_INVALID",
        expired
          ? "Liên kết đã hết hạn hoặc đã được sử dụng. Nếu email đã xác nhận, hãy đăng nhập; nếu chưa, yêu cầu liên kết mới."
          : "Dịch vụ xác thực từ chối liên kết. Hãy đăng nhập hoặc yêu cầu liên kết mới.",
      );
    }
  }
  const code = query.get("code");
  const state = query.get("state");
  const accessToken = fragment.get("access_token");
  const refreshToken = fragment.get("refresh_token");
  const tokenParams = query.has("token_hash") ? query : fragment;
  const tokenHash = tokenParams.get("token_hash");
  if (query.has("token_hash") || fragment.has("token_hash")) {
    if (
      mode !== "provider" ||
      !tokenHash ||
      tokenParams.get("type") !== "email" ||
      (query.has("token_hash") && fragment.has("token_hash")) ||
      code ||
      state ||
      accessToken ||
      refreshToken
    )
      throw new AuthError(
        "LINK_INVALID",
        "Liên kết xác nhận email không hợp lệ. Hãy yêu cầu liên kết mới.",
      );
    return { tokenHash, type: "email" };
  }
  if (code && (accessToken || refreshToken))
    throw new AuthError(
      "LINK_INVALID",
      "Liên kết chứa thông tin xác thực không nhất quán.",
    );
  if (code && (state || mode === "provider"))
    return { code, state: state ?? undefined };
  if (mode === "provider" && accessToken && refreshToken)
    return {
      accessToken,
      refreshToken,
      type: fragment.get("type") ?? undefined,
    };
  if (
    code ||
    state ||
    accessToken ||
    refreshToken ||
    query.has("verified") ||
    query.has("role")
  )
    throw new AuthError(
      "LINK_INVALID",
      "Liên kết thiếu thông tin xác thực hợp lệ. Hãy đăng nhập hoặc yêu cầu liên kết mới.",
    );
  return null;
}
