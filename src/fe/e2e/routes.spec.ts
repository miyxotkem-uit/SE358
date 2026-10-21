import { expect, test } from "@playwright/test";

test("đi public và Auth bằng link, giữ lịch sử và reload đúng màn", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: "Cùng nhau tạo nên một mùa hè ý nghĩa",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("main")
    .getByRole("link", { name: "Khám phá chiến dịch", exact: true })
    .click();
  await expect(page).toHaveURL(/\/chien-dich$/);
  await expect(
    page.getByRole("heading", {
      name: "Khám phá chiến dịch tình nguyện",
      exact: true,
    }),
  ).toBeVisible();
  if (page.viewportSize()!.width < 1024) {
    await page
      .getByRole("banner")
      .getByRole("button", { name: "Mở menu", exact: true })
      .click();
    await page
      .getByRole("menuitem", { name: "Đăng nhập", exact: true })
      .click();
  } else
    await page
      .getByRole("banner")
      .getByRole("link", { name: "Đăng nhập", exact: true })
      .click();
  await expect(
    page.getByRole("heading", { name: "Đăng nhập", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Đăng nhập", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Đăng ký tài khoản", exact: true })
    .click();
  await expect(page).toHaveURL(/\/dang-ky$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/dang-nhap$/);
});

test("route tĩnh tạo mới không bị hiểu là ID, route động giữ đủ tham số", async ({
  page,
}) => {
  await page.goto("/dieu-phoi/chien-dich/tao-moi");
  await expect(
    page.getByRole("heading", { name: "Tạo chiến dịch", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("term")).toHaveCount(0);
  await page.goto(
    "/dieu-phoi/chien-dich/campaign-a/hoat-dong/activity-b/ca/shift-c/chinh-sua",
  );
  await expect(
    page.getByRole("heading", { name: "Chỉnh sửa ca", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("definition")).toHaveText([
    "campaign-a",
    "activity-b",
    "shift-c",
  ]);
  await page.reload();
  await expect(page.getByRole("definition")).toHaveText([
    "campaign-a",
    "activity-b",
    "shift-c",
  ]);
  await page.goto("/chien-dich/campaign-a/ca/shift-c/dang-ky");
  await expect(
    page.getByRole("heading", { name: "Xác nhận đăng ký ca", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("definition")).toHaveText([
    "campaign-a",
    "shift-c",
  ]);
  await expect(
    page.getByRole("button", { name: "Xác nhận", exact: true }),
  ).toHaveCount(0);
});

test("điều phối có đích mặc định, link dev duyệt được sáu HM và URL lạ có 404", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (!["GET", "HEAD"].includes(request.method()))
      requests.push(request.url());
  });
  await page.goto("/dieu-phoi");
  await expect(page).toHaveURL(/\/dieu-phoi\/chien-dich$/);
  const preview = page.getByRole("region", {
    name: "Kiểm router cho người phát triển",
  });
  await expect(preview).toContainText("Guard chưa được triển khai");
  for (const label of [
    "HM1 · Đăng nhập",
    "HM2 · Quản trị điều phối",
    "HM3 · Tạo hoạt động",
    "HM4 · Xác nhận hủy ca",
    "HM6 · Xác nhận đăng ký ca",
  ]) {
    await page.getByRole("link", { name: label, exact: true }).click();
    await expect(
      page.getByRole("heading", { name: label.split(" · ")[1], exact: true }),
    ).toBeVisible();
  }
  await page.goto("/chien-dich/can-gio");
  await expect(
    page.getByRole("heading", { name: "Cần Giờ xanh 2027", exact: true }),
  ).toBeVisible();
  await page.goto("/khong-ton-tai");
  await expect(
    page.getByRole("heading", { name: "Không tìm thấy trang", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Về trang chủ", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  expect(requests).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
