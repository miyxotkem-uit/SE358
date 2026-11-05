import assert from "node:assert/strict";
import test from "node:test";
import { AuthError } from "./contracts.ts";
import { createMockAuth, MOCK_AUTH_KEY, MOCK_PASSWORD } from "./mock-auth.ts";
import { createProfileService, decodeProfile } from "./profile-service.ts";
import { createApiClient } from "../../services/http/client.ts";
import { createApiConfig } from "../../services/config.ts";

function setup() {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
  let clock = Date.parse("2027-07-01T08:00:00+07:00");
  const port = createMockAuth({
    storage,
    now: () => clock,
    wait: async () => {},
  });
  return {
    port,
    data,
    advance: (ms: number) => {
      clock += ms;
    },
  };
}
const input = {
  email: "new@example.test",
  fullName: "TNV mới",
  password: MOCK_PASSWORD,
};
function credential(link: string | null) {
  assert.ok(link);
  const query = new URL(link, "https://demo.test").searchParams;
  return { code: query.get("code")!, state: query.get("state")! };
}

test("HM1 đăng ký không cấp role/phiên; callback kiểm state, dùng một lần; login mới cấp phiên", async () => {
  const { port, data } = setup();
  await port.register({
    ...input,
    role: "PRIMARY_COORDINATOR",
  } as typeof input);
  assert.deepEqual(await port.restore(), { status: "guest" });
  await assert.rejects(
    port.login(input),
    (error: unknown) =>
      error instanceof AuthError && error.code === "EMAIL_UNVERIFIED",
  );
  const ticket = credential(port.demoLink(input.email, "verified"));
  await assert.rejects(
    port.completeCallback({ ...ticket, state: "fake" }),
    /không hợp lệ/,
  );
  await port.completeCallback(ticket);
  await assert.rejects(port.completeCallback(ticket), /đã được sử dụng/);
  assert.equal(await port.verificationStatus(input.email), true);
  assert.equal((await port.restore()).status, "guest");
  const logged = await port.login(input);
  assert.equal(logged.status, "active");
  if (logged.status === "active")
    assert.equal(logged.profile.role, "VOLUNTEER");
  assert.equal(data.get(MOCK_AUTH_KEY)?.includes(MOCK_PASSWORD), false);
  assert.equal(data.get(MOCK_AUTH_KEY)?.includes("access_token"), false);
});

test("HM1 tài khoản khóa, sai mật khẩu, hết hạn và logout không để lại profile cũ", async () => {
  const { port, advance } = setup();
  await port.login({ email: "primary@example.test", password: MOCK_PASSWORD });
  await assert.rejects(
    port.login({ email: "volunteer@example.test", password: "wrong" }),
    /không đúng/,
  );
  assert.equal((await port.restore()).status, "guest");
  assert.equal(
    (
      await port.login({
        email: "inactive@example.test",
        password: MOCK_PASSWORD,
      })
    ).status,
    "inactive",
  );
  await port.login({
    email: "coordinator@example.test",
    password: MOCK_PASSWORD,
  });
  advance(3_600_001);
  assert.equal((await port.restore()).status, "expired");
  assert.equal((await port.restore()).status, "expired");
  await port.login({
    email: "volunteer@example.test",
    password: MOCK_PASSWORD,
  });
  await port.logout();
  assert.deepEqual(await port.restore(), { status: "guest" });
});

test("HM1 email unknown đã ghi nhận link; kiểm trạng thái, cooldown và link cũ hết hiệu lực sau gửi lại", async () => {
  const { port, advance } = setup();
  port.setNextDelivery("unknown");
  await assert.rejects(
    port.register(input),
    (error: unknown) => error instanceof AuthError && error.code === "UNKNOWN",
  );
  const old = credential(port.demoLink(input.email, "verified"));
  assert.equal(await port.verificationStatus(input.email), false);
  await assert.rejects(port.resendVerification(input.email), /60 giây/);
  advance(60_000);
  await port.resendVerification(input.email);
  await assert.rejects(port.completeCallback(old), /không hợp lệ/);
  advance(24 * 3_600_000 + 1);
  await assert.rejects(
    port.completeCallback(credential(port.demoLink(input.email, "verified"))),
    /hết hạn/,
  );
});

test("HM1 khôi phục cần credential hợp lệ; reset một lần, mật khẩu cũ và phiên trước bị loại", async () => {
  const { port, advance } = setup();
  await port.login({
    email: "volunteer@example.test",
    password: MOCK_PASSWORD,
  });
  await port.requestRecovery("volunteer@example.test");
  assert.equal(await port.canResetPassword(), false);
  await assert.rejects(port.resetPassword("NewDemo123!"), /hết hạn/);
  const ticket = credential(
    port.demoLink("volunteer@example.test", "recovery"),
  );
  await port.completeCallback(ticket);
  assert.equal((await port.restore()).status, "guest");
  assert.equal(await port.canResetPassword(), true);
  await port.resetPassword("NewDemo123!");
  await assert.rejects(port.resetPassword("Other123!"), /hết hạn/);
  await assert.rejects(
    port.login({ email: "volunteer@example.test", password: MOCK_PASSWORD }),
    /không đúng/,
  );
  assert.equal(
    (
      await port.login({
        email: "volunteer@example.test",
        password: "NewDemo123!",
      })
    ).status,
    "active",
  );
  advance(60_001);
  await port.requestRecovery("volunteer@example.test");
  advance(30 * 60_000 + 1);
  await assert.rejects(
    port.completeCallback(
      credential(port.demoLink("volunteer@example.test", "recovery")),
    ),
    /hết hạn/,
  );
});

test("HM1 email không có tài khoản nhận receipt trung tính; dữ liệu hỏng không thành phiên active", async () => {
  const { port, data } = setup();
  assert.ok((await port.requestRecovery("absent@example.test")).retryAt);
  assert.equal(port.demoLink("absent@example.test", "recovery"), null);
  data.set(MOCK_AUTH_KEY, "broken");
  await assert.rejects(port.restore(), /Dữ liệu mock bị hỏng/);
});

test("HM1 profile decoder giữ enum/nullable, whitelist mở rộng; onboarding chỉ gửi displayName", async () => {
  const profile = {
    id: "subject",
    email: "demo@example.test",
    fullName: "Demo",
    phone: null,
    role: "VOLUNTEER",
    status: "ACTIVE",
    privateNote: "hidden",
  };
  assert.equal("privateNote" in decodeProfile(profile), false);
  assert.throws(() => decodeProfile({ ...profile, role: "ADMIN" }));
  const requests: { path: string; body: unknown }[] = [];
  const client = createApiClient(createApiConfig(), {
    fetcher: async (url, options) => {
      requests.push({
        path: String(url),
        body: options?.body ? JSON.parse(String(options.body)) : null,
      });
      return Response.json(profile);
    },
  });
  const service = createProfileService(client);
  await service.getMe();
  await service.onboard(" Demo ");
  assert.deepEqual(requests, [
    { path: "https://api.example.test/api/v1/me", body: null },
    {
      path: "https://api.example.test/api/v1/me/onboarding",
      body: { displayName: "Demo" },
    },
  ]);
});
