import assert from "node:assert/strict";
import test from "node:test";
import { createSupabaseAuth, type SupabaseAuthApi } from "./supabase-auth.ts";
import { createApiClient } from "../../services/http/client.ts";
import { createApiConfig } from "../../services/config.ts";
import { readCallback } from "./callback.ts";

const profile = {
  id: "a0000000-0000-0000-0000-000000000003",
  email: "user@example.test",
  fullName: "Test volunteer",
  phone: null,
  role: "VOLUNTEER",
  status: "ACTIVE",
};
function setup(response = () => new Response(JSON.stringify(profile))) {
  let session: { access_token: string; expires_at: number } | null = null;
  let handler: ((event: string) => void) | undefined;
  const requests: RequestInit[] = [];
  const calls: { name: string; value: unknown }[] = [];
  let recoveryCallback = false;
  const methods = {
    getSession: async () => ({ data: { session }, error: null }),
    getUser: async () => ({
      data: {
        user: session
          ? { email: profile.email, email_confirmed_at: "2026-10-22T00:00:00Z" }
          : null,
      },
      error: null,
    }),
    signInWithPassword: async (value: unknown) => {
      calls.push({ name: "login", value });
      session = {
        access_token: "signed-user-token",
        expires_at: Math.floor(Date.now() / 1000) + 3600,
      };
      handler?.("SIGNED_IN");
      return { data: { session }, error: null };
    },
    signUp: async (value: unknown) => {
      calls.push({ name: "signup", value });
      return { data: { session: null }, error: null };
    },
    resend: async (value: unknown) => {
      calls.push({ name: "resend", value });
      return { data: {}, error: null };
    },
    resetPasswordForEmail: async (email: string, value: unknown) => {
      calls.push({ name: "recovery", value: { email, value } });
      return { data: {}, error: null };
    },
    exchangeCodeForSession: async (code: string) => {
      calls.push({ name: "exchange", value: code });
      if (code !== "valid-once")
        return {
          data: { session: null },
          error: { code: "flow_state_expired" },
        };
      session = {
        access_token: "callback-token",
        expires_at: Math.floor(Date.now() / 1000) + 3600,
      };
      handler?.(recoveryCallback ? "PASSWORD_RECOVERY" : "SIGNED_IN");
      return { data: { session }, error: null };
    },
    setSession: async (value: {
      access_token: string;
      refresh_token: string;
    }) => {
      calls.push({ name: "setSession", value });
      if (value.access_token !== "implicit-valid" || !value.refresh_token)
        return { data: { session: null }, error: { code: "invalid_token" } };
      session = {
        access_token: value.access_token,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
      };
      handler?.("SIGNED_IN");
      return { data: { session }, error: null };
    },
    verifyOtp: async (value: { token_hash: string; type: string }) => {
      calls.push({ name: "verifyOtp", value });
      if (value.token_hash !== "verify-valid" || value.type !== "email")
        return { data: { session: null }, error: { code: "otp_expired" } };
      session = {
        access_token: "verified-token",
        expires_at: Math.floor(Date.now() / 1000) + 3600,
      };
      handler?.("SIGNED_IN");
      return { data: { session }, error: null };
    },
    updateUser: async (value: unknown) => {
      calls.push({ name: "password", value });
      return { data: {}, error: null };
    },
    signOut: async (value: unknown) => {
      calls.push({ name: "logout", value });
      session = null;
      handler?.("SIGNED_OUT");
      return { error: null };
    },
    onAuthStateChange: (listener: (event: string) => void) => {
      handler = listener;
      return { data: { subscription: { unsubscribe() {} } } };
    },
  };
  const api = createApiClient(createApiConfig("http://localhost:8080/api/v1"), {
    getAccessToken: async () => session?.access_token ?? null,
    fetcher: async (url, init) => {
      assert.equal(String(url), "http://localhost:8080/api/v1/me");
      requests.push(init ?? {});
      return response();
    },
  });
  const port = createSupabaseAuth({
    auth: methods as unknown as SupabaseAuthApi,
    api,
    callbackUrl: "http://localhost:5173/tai-khoan/callback",
  });
  return {
    port,
    calls,
    requests,
    methods,
    emit: (event: string) => handler?.(event),
    recovery: () => {
      recoveryCallback = true;
    },
  };
}

test("provider login gets business role from BE using the bearer token", async () => {
  const { port, calls, requests } = setup();
  assert.deepEqual(await port.restore(), { status: "guest" });
  const next = await port.login({
    email: " USER@example.test ",
    password: "Password123",
  });
  assert.equal(next.status, "active");
  if (next.status === "active") assert.deepEqual(next.profile, profile);
  assert.deepEqual(calls[0].value, {
    email: "user@example.test",
    password: "Password123",
  });
  const headers = new Headers(requests[0].headers);
  assert.equal(headers.get("Authorization"), "Bearer signed-user-token");
  assert.equal(headers.has("X-User-Id"), false);
});

test("provider signup whitelists metadata and never creates a business session itself", async () => {
  const { port, calls, requests } = setup();
  const receipt = await port.register({
    email: " USER@example.test ",
    password: "Password123",
    fullName: " User ",
    ...{ role: "PRIMARY_COORDINATOR" },
  });
  assert.equal(receipt.verified, false);
  assert.deepEqual(calls[0].value, {
    email: "user@example.test",
    password: "Password123",
    options: {
      data: { full_name: "User" },
      emailRedirectTo: "http://localhost:5173/tai-khoan/callback",
    },
  });
  assert.equal(requests.length, 0);
  assert.deepEqual(await port.restore(), { status: "guest" });
});

test("provider PKCE uses SDK code exchange without a fabricated state parameter", async () => {
  const { port, calls } = setup();
  assert.deepEqual(await port.completeCallback({ code: "valid-once" }), {
    kind: "verified",
  });
  assert.equal(calls[0].value, "valid-once");
  await assert.rejects(port.completeCallback({ code: "expired" }), {
    code: "CALLBACK_SESSION_UNAVAILABLE",
  });
});

test("callback session failures never claim email failure or grant recovery; network errors remain separate", async () => {
  for (const [error, expected] of [
    [{ code: "pkce_code_verifier_not_found" }, "CALLBACK_SESSION_UNAVAILABLE"],
    [
      { code: "bad_code_verifier", status: 400 },
      "CALLBACK_SESSION_UNAVAILABLE",
    ],
    [
      { code: "flow_state_not_found", status: 404 },
      "CALLBACK_SESSION_UNAVAILABLE",
    ],
    [{ code: "otp_expired", status: 403 }, "CALLBACK_SESSION_UNAVAILABLE"],
    [{ code: "unexpected_failure", status: 503 }, "NETWORK"],
    [{ code: "fetch_error", status: 0 }, "NETWORK"],
    [{ code: "over_request_rate_limit", status: 429 }, "RATE_LIMITED"],
  ] as const) {
    const { port, methods, requests } = setup();
    methods.exchangeCodeForSession = async () => ({
      data: { session: null },
      error,
    });
    await assert.rejects(port.completeCallback({ code: "test-code" }), {
      code: expected,
    });
    assert.equal((await port.restore()).status, "guest");
    assert.equal(await port.canResetPassword(), false);
    assert.equal(requests.length, 0);
  }
});

test("callback parser handles PKCE and complete implicit fragments, rejecting incomplete or forged flags", () => {
  assert.deepEqual(readCallback("?code=valid-once", "", "provider"), {
    code: "valid-once",
    state: undefined,
  });
  assert.deepEqual(
    readCallback(
      "",
      "#access_token=implicit-valid&refresh_token=refresh&type=signup",
      "provider",
    ),
    { accessToken: "implicit-valid", refreshToken: "refresh", type: "signup" },
  );
  for (const [search, hash] of [
    ["?verified=true&role=PRIMARY_COORDINATOR", ""],
    ["", "#access_token=only-half"],
    ["?code=x", "#access_token=a&refresh_token=r"],
  ])
    assert.throws(() => readCallback(search, hash, "provider"));
  assert.throws(() =>
    readCallback("", "#access_token=a&refresh_token=r", "mock"),
  );
  assert.equal(readCallback("?returnTo=%2F", "", "provider"), null);
});

test("callback surfaces Supabase error in query or fragment without reflecting raw descriptions", () => {
  for (const [search, hash] of [
    ["?error=access_denied&error_code=otp_expired", ""],
    [
      "",
      "#error=access_denied&error_code=otp_expired&error_description=do-not-reflect",
    ],
  ])
    assert.throws(
      () => readCallback(search, hash, "provider"),
      (error) =>
        error instanceof Error &&
        error.message.includes("hết hạn") &&
        !error.message.includes("do-not-reflect"),
    );
});

test("two-step email credential is parsed without verification; SDK verifies it only on explicit completion", async () => {
  const { port, calls } = setup();
  const credential = readCallback(
    "?token_hash=verify-valid&type=email",
    "",
    "provider",
  );
  assert.deepEqual(credential, { tokenHash: "verify-valid", type: "email" });
  assert.deepEqual(
    readCallback(
      "?flow_id=local",
      "#token_hash=verify-valid&type=email",
      "provider",
    ),
    credential,
  );
  assert.equal(calls.length, 0);
  assert.equal((await port.restore()).status, "guest");
  assert.deepEqual(await port.completeCallback(credential!), {
    kind: "verified",
  });
  assert.deepEqual(calls[0], {
    name: "verifyOtp",
    value: { token_hash: "verify-valid", type: "email" },
  });
  assert.equal((await port.restore()).status, "active");
  assert.equal(await port.canResetPassword(), false);
  assert.throws(() =>
    readCallback("?token_hash=verify-valid&type=recovery", "", "provider"),
  );
  assert.throws(() =>
    readCallback(
      "?token_hash=verify-valid&type=email&code=other",
      "",
      "provider",
    ),
  );
  assert.throws(() =>
    readCallback("?token_hash=verify-valid&type=email", "", "mock"),
  );
});

test("implicit callback validates token pair with the SDK before enabling a session", async () => {
  const { port, calls } = setup();
  assert.deepEqual(
    await port.completeCallback({
      accessToken: "implicit-valid",
      refreshToken: "refresh",
      type: "signup",
    }),
    { kind: "verified" },
  );
  assert.equal((await port.restore()).status, "active");
  assert.equal(calls[0].name, "setSession");
  await assert.rejects(
    port.completeCallback({
      accessToken: "invalid",
      refreshToken: "refresh",
      type: "recovery",
    }),
  );
  assert.equal(await port.canResetPassword(), false);
});

test("password reset requires SDK recovery event and then signs out globally", async () => {
  const { port, calls, recovery } = setup();
  await port.login({ email: profile.email, password: "Password123" });
  assert.equal(await port.canResetPassword(), false);
  await assert.rejects(port.resetPassword("NewPassword123"), /liên kết/);
  recovery();
  assert.deepEqual(await port.completeCallback({ code: "valid-once" }), {
    kind: "recovery",
  });
  assert.equal(await port.canResetPassword(), true);
  await port.resetPassword("NewPassword123");
  assert.deepEqual(calls.find((c) => c.name === "password")?.value, {
    password: "NewPassword123",
  });
  assert.deepEqual(calls.find((c) => c.name === "logout")?.value, {
    scope: "global",
  });
  assert.equal(await port.canResetPassword(), false);
});

test("HTTP status and account state are not converted into an active session", async () => {
  for (const [status, code, expected] of [
    [401, "UNAUTHENTICATED", "expired"],
    [403, "ACCOUNT_INACTIVE", "inactive"],
    [403, "FORBIDDEN", "forbidden"],
  ] as const) {
    const { port } = setup(
      () => new Response(JSON.stringify({ error: code }), { status }),
    );
    assert.equal(
      (await port.login({ email: profile.email, password: "Password123" }))
        .status,
      expected,
    );
  }
});

test("backend failure or missing Auth profile is visible and never falls back to mock", async () => {
  for (const status of [404, 500]) {
    const { port } = setup(() => new Response("{}", { status }));
    await assert.rejects(
      port.login({ email: profile.email, password: "Password123" }),
    );
    assert.equal(port.mode, "provider");
  }
});

test("email confirmation check only reflects the current authenticated identity", async () => {
  const { port } = setup();
  assert.equal(await port.verificationStatus(profile.email), false);
  await port.login({ email: profile.email, password: "Password123" });
  assert.equal(await port.verificationStatus(profile.email), true);
  assert.equal(
    await port.verificationStatus("someone-else@example.test"),
    false,
  );
});

test("auth notifications do not race explicit login state updates", async () => {
  const { port, emit } = setup();
  let notifications = 0;
  const unsubscribe = port.subscribe?.(() => {
    notifications++;
  });
  await port.login({ email: profile.email, password: "Password123" });
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(notifications, 0);
  emit("TOKEN_REFRESHED");
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(notifications, 1);
  unsubscribe?.();
});

test("provider logout removes session and invalid input never reaches signup", async () => {
  const { port, calls } = setup();
  await assert.rejects(
    port.register({ email: "invalid", password: "a", fullName: "" }),
  );
  assert.equal(calls.length, 0);
  await port.login({ email: profile.email, password: "Password123" });
  await port.logout();
  assert.deepEqual(await port.restore(), { status: "guest" });
  assert.deepEqual(calls.at(-1)?.value, { scope: "local" });
});
