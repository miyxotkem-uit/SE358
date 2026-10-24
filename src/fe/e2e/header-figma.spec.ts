import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("header .fig mới: kích thước, profile không viền, thương hiệu không bị cắt", async ({
  page,
}, info) => {
  await page.goto("/dieu-phoi/chien-dich");
  await expect(
    page.getByRole("heading", { name: "Chiến dịch được giao", exact: true }),
  ).toBeVisible();
  const desktop = info.project.name === "desktop";
  const header = page.getByRole("banner");
  const brand = header.getByRole("link", {
    name: "Mùa Hè Xanh — Trang chủ",
    exact: true,
  });
  const account = header.getByRole("button", {
    name: "Tài khoản N02-C Demo",
    exact: true,
  });
  const box = await header.boundingBox();
  expect(box!.height).toBe(desktop ? 88 : 76);
  const brandBox = await brand.boundingBox();
  expect(brandBox!.x).toBe(desktop ? 120 : 20);
  const accountBox = await account.boundingBox();
  expect(accountBox!.x + accountBox!.width).toBe(
    page.viewportSize()!.width - (desktop ? 24 : 16),
  );
  await expect(account).toHaveCSS("border-top-width", "0px");
  await expect(
    account.getByText("Điều phối viên", { exact: true }),
  ).toBeVisible();
  const title = brand.getByText("Mùa Hè Xanh", { exact: true });
  expect(
    await title.evaluate(
      (element) => element.scrollWidth <= element.clientWidth,
    ),
  ).toBe(true);
  await expect(title).toHaveCSS("font-size", desktop ? "19px" : "17px");
  await expect(
    header.getByRole("button", { name: "Mở menu", exact: true }),
  ).toHaveCount(0);
  if (desktop) {
    const nav = header.getByRole("navigation", {
      name: "Điều hướng chính",
      exact: true,
    });
    await expect(
      nav.getByRole("link", { name: "Trang chủ", exact: true }),
    ).toBeVisible();
    await expect(
      nav.getByRole("link", { name: "Chiến dịch", exact: true }),
    ).toBeVisible();
    const active = nav.getByRole("link", {
      name: "Chiến dịch được giao",
      exact: true,
    });
    await expect(active).toHaveCSS("background-color", "rgb(240, 253, 244)");
    await expect(active).toHaveCSS("border-radius", "6px");
    await expect(active).toHaveCSS("font-size", "13px");
    await expect(active).toHaveCSS("font-weight", "700");
  } else {
    await expect(
      brand.getByText("KHÔNG GIAN ĐIỀU PHỐI", { exact: true }),
    ).toBeVisible();
    await expect(account.getByText("Tài khoản", { exact: true })).toBeVisible();
  }
  await header.screenshot({ path: info.outputPath("header-closed.png") });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("menu mobile mở từ tài khoản, active theo quyền, Escape và axe", async ({
  page,
}, info) => {
  await page.goto("/dieu-phoi/chien-dich");
  const controls = page.getByTestId("hm3-preview-controls");
  await controls.locator("summary").click();
  await page
    .getByRole("combobox", { name: "Bối cảnh kiểm thử", exact: true })
    .click();
  await page
    .getByRole("option", {
      name: "ĐPV chính – cùng phạm vi được cấp",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: "Chiến dịch quản lý", exact: true }),
  ).toBeVisible();
  await controls.locator("summary").click();
  const desktop = info.project.name === "desktop";
  const account = page.getByRole("button", {
    name: "Tài khoản N02-C Demo",
    exact: true,
  });
  if (!desktop) {
    await account.click();
    const menu = page.getByRole("menu", {
      name: "Menu website và tài khoản",
      exact: true,
    });
    await expect(menu).toBeVisible();
    const box = await menu.boundingBox();
    expect(box!.width).toBe(page.viewportSize()!.width - 40);
    await expect(
      menu.getByRole("menuitem", { name: "Chiến dịch quản lý", exact: true }),
    ).toHaveAttribute("aria-current", "page");
    await expect(
      menu.getByRole("menuitem", { name: "Quản trị điều phối", exact: true }),
    ).toBeVisible();
    await page.screenshot({ path: info.outputPath("header-menu-open.png") });
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(audit.violations).toEqual([]);
    await menu
      .getByRole("menuitem", { name: "Quản trị điều phối", exact: true })
      .focus();
    await page.keyboard.press("Escape");
    await expect(account).toBeFocused();
    await expect(menu).toHaveCount(0);
    await account.click();
    await page
      .getByRole("menuitem", { name: "Chiến dịch quản lý", exact: true })
      .click();
    await expect(menu).toHaveCount(0);
  } else {
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(audit.violations).toEqual([]);
  }
});
