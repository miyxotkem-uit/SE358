import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";

for (const outcome of ["accepted", "rejected"] as const) {
  test(`signup callback with real SDK and PKCE: ${outcome}`, async ({
    page,
  }) => {
    const user = {
      id: "a0000000-0000-0000-0000-000000000003",
      email: "callback@example.test",
      aud: "authenticated",
      role: "authenticated",
      app_metadata: {},
      user_metadata: {},
      created_at: new Date().toISOString(),
    };
    let challenge = "";
    let exchanges = 0;
    await page.route("**/auth/v1/signup?**", async (route) => {
      const body = route.request().postDataJSON();
      expect(body.code_challenge_method).toBe("s256");
      challenge = body.code_challenge;
      await route.fulfill({ json: user });
    });
    await page.route("**/auth/v1/token?grant_type=pkce", async (route) => {
      exchanges++;
      const body = route.request().postDataJSON();
      expect(body.auth_code).toBe("one-use-callback-code");
      expect(
        createHash("sha256").update(body.code_verifier).digest("base64url"),
      ).toBe(challenge);
      if (outcome === "rejected") {
        await route.fulfill({
          status: 400,
          json: { code: "flow_state_not_found", msg: "Code already consumed" },
        });
        return;
      }
      const encode = (value: unknown) =>
        Buffer.from(JSON.stringify(value)).toString("base64url");
      const token = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 })}.dGVzdA`;
      await route.fulfill({
        json: {
          access_token: token,
          refresh_token: "local-callback-refresh",
          token_type: "bearer",
          expires_in: 3600,
          user,
        },
      });
    });
    await page.route("**/api/v1/me", async (route) => {
      expect(outcome).toBe("accepted");
      await route.fulfill({
        json: {
          id: user.id,
          email: user.email,
          fullName: "Callback volunteer",
          phone: null,
          role: "VOLUNTEER",
          status: "ACTIVE",
        },
      });
    });
    await page.goto("/dang-ky");
    await page
      .getByLabel("Tên hiển thị", { exact: true })
      .fill("Callback volunteer");
    await page.getByLabel("Email", { exact: true }).fill(user.email);
    await page
      .getByLabel("Mật khẩu", { exact: true })
      .fill("LocalCallback123!");
    await page
      .getByLabel("Xác nhận mật khẩu", { exact: true })
      .fill("LocalCallback123!");
    await page
      .getByRole("button", { name: "Tạo tài khoản", exact: true })
      .click();
    await expect(page).toHaveURL(/\/xac-thuc-email\?/);
    await page.goto("/tai-khoan/callback?code=one-use-callback-code");
    if (outcome === "accepted") {
      await expect(page).toHaveURL("http://127.0.0.1:5189/");
      await expect(
        page.getByRole("button", { name: /Callback volunteer/ }),
      ).toBeVisible();
    } else {
      await expect(page).toHaveURL(/\/dang-nhap\?/);
      await expect(page.getByRole("status")).toContainText(
        "Liên kết không cấp được phiên đăng nhập tự động",
      );
      await expect(
        page.getByText("Email đã được xác thực.", { exact: false }),
      ).toHaveCount(0);
    }
    await expect(page.getByRole("alert")).toHaveCount(0);
    expect(exchanges).toBe(1);
  });
}

test("PKCE callback without the signup browser's verifier continues to login", async ({
  page,
}) => {
  let authRequests = 0;
  await page.route("**/auth/v1/**", async (route) => {
    authRequests++;
    await route.abort();
  });
  await page.goto("/tai-khoan/callback?code=code-from-other-browser");
  await expect(page).toHaveURL(/\/dang-nhap\?/);
  await expect(page.getByRole("status")).toContainText(
    "Liên kết không cấp được phiên đăng nhập tự động",
  );
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(authRequests).toBe(0);
});

test("expired callback continues to login without claiming email confirmation", async ({
  page,
}) => {
  let authRequests = 0;
  await page.route("**/auth/v1/**", async (route) => {
    authRequests++;
    await route.abort();
  });
  await page.goto(
    "/tai-khoan/callback?returnTo=%2F#error=access_denied&error_code=otp_expired",
  );
  await expect(page).toHaveURL("http://127.0.0.1:5189/dang-nhap?returnTo=%2F");
  await expect(page.getByRole("status")).toContainText(
    "Liên kết không cấp được phiên đăng nhập tự động",
  );
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(
    page.getByText("Email đã được xác thực.", { exact: false }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Đăng nhập", exact: true }),
  ).toBeEnabled();
  expect(authRequests).toBe(0);
  await page.goto("/dat-lai-mat-khau");
  await expect(page.getByRole("heading", { name: /mật khẩu/i })).toBeVisible();
  await expect(page.getByLabel("Mật khẩu mới", { exact: true })).toHaveCount(0);
});

test("email confirmation waits for a user click and consumes the token once", async ({
  page,
}) => {
  let verifications = 0;
  await page.route("**/auth/v1/verify", async (route) => {
    verifications++;
    expect(route.request().method()).toBe("POST");
    expect(route.request().postDataJSON()).toMatchObject({
      token_hash: "test-email-token",
      type: "email",
    });
    await route.fulfill({
      status: 403,
      contentType: "application/json",
      body: JSON.stringify({ code: "otp_expired", msg: "Invalid or expired" }),
    });
  });
  await page.goto("/tai-khoan/callback#token_hash=test-email-token&type=email");
  await expect(
    page.getByRole("button", { name: "Xác nhận email", exact: true }),
  ).toBeVisible();
  expect(verifications).toBe(0);
  await page
    .getByRole("button", { name: "Xác nhận email", exact: true })
    .click();
  await expect(page).toHaveURL(/\/dang-nhap\?/);
  await expect(page.getByRole("status")).toContainText(
    "Liên kết không cấp được phiên đăng nhập tự động",
  );
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(verifications).toBe(1);
  await expect(page).not.toHaveURL(/test-email-token/);
});

test("HM1 browser → Supabase SDK → signed JWT → real Spring Boot → PostgreSQL", async ({
  page,
}) => {
  await page.goto("/dang-nhap");
  await expect(
    page.getByRole("button", { name: "Đăng nhập", exact: true }),
  ).toBeEnabled();
  await page.getByLabel("Email", { exact: true }).fill("user@example.test");
  await page.getByLabel("Mật khẩu", { exact: true }).fill("LocalBridge123!");
  const profileResponse = page.waitForResponse(
    (response) =>
      response.url() === "http://127.0.0.1:8089/api/v1/me" &&
      response.status() === 200,
  );
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  const response = await profileResponse;
  expect(response.request().headers().authorization).toMatch(/^Bearer ey/);
  expect(response.request().headers()["x-user-id"]).toBeUndefined();
  expect(await response.json()).toMatchObject({
    fullName: "Test volunteer",
    role: "VOLUNTEER",
  });
  await expect(page).toHaveURL("http://127.0.0.1:5189/");
  await expect(
    page.getByRole("button", { name: /Test volunteer/ }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: /Test volunteer/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Test volunteer/ }).click();
  await page.getByRole("menuitem", { name: "Đăng xuất" }).click();
  await expect(
    page.getByRole("button", { name: /Test volunteer/ }),
  ).toHaveCount(0);
  const storage = await page.evaluate(() => JSON.stringify(localStorage));
  expect(storage).not.toContain("LocalBridge123!");
  await page.screenshot({
    path: "test-results/hm1-provider-bridge.png",
    fullPage: true,
  });
});
