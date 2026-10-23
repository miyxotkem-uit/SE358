import { expect, test, type Page } from "@playwright/test";

const coordinatorId = "a0000000-0000-0000-0000-000000000002";
const campaignId = "b0000000-0000-0000-0000-000000000001";
async function login(page: Page, email: string) {
  await page.goto("/dang-nhap");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill("LocalBridge123!");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page).toHaveURL("http://127.0.0.1:5189/");
}
async function selectAccount(page: Page, email: string, name: string) {
  await page.getByLabel("Tên hoặc email", { exact: true }).fill(email);
  await page
    .getByRole("button", { name: "Tìm người dùng", exact: true })
    .click();
  await page.getByRole("button", { name: `Chọn ${name}`, exact: true }).click();
}
async function accessFromSession(page: Page, path: string) {
  return page.evaluate(async (apiPath) => {
    const key = Object.keys(localStorage).find(
      (key) => key.startsWith("sb-") && key.endsWith("-auth-token"),
    );
    if (!key) throw new Error("No SDK session");
    const token = JSON.parse(localStorage.getItem(key)!).access_token as string;
    const response = await fetch(`http://127.0.0.1:8089/api/v1/${apiPath}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.status;
  }, path);
}

test("HM2 real login grants and revokes campaign access for an unchanged signed JWT", async ({
  page,
  browser,
}) => {
  await login(page, "admin@example.test");
  await page
    .getByRole("link", { name: "Quản trị điều phối", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Tìm người dùng", exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Công cụ thử HM2")).toHaveCount(0);
  const secondary = await browser.newContext();
  try {
    const coordinator = await secondary.newPage();
    await login(coordinator, "coordinator@example.test");
    expect(
      await accessFromSession(
        coordinator,
        `coordinator/campaigns/${campaignId}/access`,
      ),
    ).toBe(403);
    await selectAccount(page, "coordinator@example.test", "Test coordinator");
    const grant = page.waitForResponse(
      (response) =>
        response.url().endsWith(`/campaigns/${campaignId}/assignments`) &&
        response.request().method() === "POST",
    );
    await page
      .getByRole("button", { name: "Giao phân công", exact: true })
      .click();
    await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
    const response = await grant;
    expect(response.request().headers().authorization).toMatch(/^Bearer ey/);
    expect(response.request().postDataJSON()).toMatchObject({ coordinatorId });
    expect((await response.json()).status).toBe("confirmed");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(
      await accessFromSession(
        coordinator,
        `coordinator/campaigns/${campaignId}/access`,
      ),
    ).toBe(200);
    expect(
      await accessFromSession(coordinator, "coordinator/permissions/snapshot"),
    ).toBe(403);
    await page
      .getByRole("button", {
        name: "Thu hồi phân công Test coordinator",
        exact: true,
      })
      .click();
    await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(
      await accessFromSession(
        coordinator,
        `coordinator/campaigns/${campaignId}/access`,
      ),
    ).toBe(403);
    await selectAccount(page, "admin@example.test", "Test primary");
    await expect(
      page.getByRole("button", { name: "Tạm khóa tài khoản", exact: true }),
    ).toBeDisabled();
    await expect(
      page.getByRole("button", {
        name: "Đổi vai trò toàn hệ thống",
        exact: true,
      }),
    ).toBeDisabled();
    await page.screenshot({
      path: "test-results/hm2-provider.png",
      fullPage: true,
    });
  } finally {
    await secondary.close();
  }
});

test("HM2 volunteer never receives administration data with forged primary metadata", async ({
  page,
}) => {
  await login(page, "user@example.test");
  await page.goto("/dieu-phoi/phan-quyen");
  await expect(
    page.getByRole("heading", { name: "Không đủ quyền truy cập", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Tìm người dùng", exact: true }),
  ).toHaveCount(0);
  expect(
    await accessFromSession(page, "coordinator/permissions/snapshot"),
  ).toBe(403);
});
