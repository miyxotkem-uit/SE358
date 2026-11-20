import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const password = "DemoNo2!2026";

async function loginAsVolunteer(page: Page) {
  await page.goto("/dang-nhap?returnTo=%2Flich-ca-nhan");
  await expect(
    page.getByRole("button", { name: "Đăng nhập", exact: true }),
  ).toBeEnabled();
  await page.getByLabel("Email", { exact: true }).fill("volunteer@example.com");
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page).toHaveURL(/\/lich-ca-nhan$/);
  await expect(
    page.getByRole("heading", { name: "Lịch cá nhân", exact: true }),
  ).toBeVisible();
}

async function openMockControls(page: Page) {
  const details = page.getByTestId("hm8-preview-controls");
  if ((await details.getAttribute("open")) === null) {
    await details.locator("summary").click();
  }
  return details;
}

async function applyFault(page: Page, optionLabel: string) {
  const controls = await openMockControls(page);
  await controls.getByRole("combobox", { name: "Kịch bản mô phỏng HM8" }).click();
  await page.getByRole("option", { name: optionLabel, exact: true }).click();
  await controls
    .getByRole("button", { name: "Áp dụng kịch bản", exact: true })
    .click();
}

test("HM8: khách bị mời đăng nhập với returnTo; đăng nhập xong thấy Lịch cá nhân trên SiteHeader và liên kết nguồn–đích (AC01)", async ({
  page,
}, info) => {
  await page.goto("/lich-ca-nhan");
  await expect(
    page.getByRole("link", {
      name: "Đăng nhập để xem lịch cá nhân",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Đăng nhập để xem lịch cá nhân", exact: true })
    .click();
  await expect(page).toHaveURL(/\/dang-nhap\?returnTo=%2Flich-ca-nhan$/);

  await page.getByLabel("Email", { exact: true }).fill("volunteer@example.com");
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page).toHaveURL(/\/lich-ca-nhan$/);

  // Kiểm tra điều hướng "Lịch cá nhân" trên SiteHeader
  if (info.project.name === "desktop") {
    await expect(
      page
        .getByRole("banner")
        .getByRole("link", { name: "Lịch cá nhân", exact: true }),
    ).toBeVisible();
  } else {
    await page
      .getByRole("banner")
      .getByRole("button", { name: "Mở menu", exact: true })
      .click();
    await expect(
      page
        .getByRole("navigation", { name: "Điều hướng di động", exact: true })
        .getByRole("link", { name: "Lịch cá nhân", exact: true }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
  }

  // Hiển thị đầy đủ 3 trạng thái CONFIRMED, TRANSFERRED, CANCELLED và liên kết nguồn–đích
  await expect(
    page.getByRole("heading", {
      name: "Dọn rác bãi biển sáng Thứ 7",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Trực cổng trường buổi sáng",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Tập huấn kỹ năng sơ cấp cứu",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByText("Trùng lịch thi cuối kỳ", { exact: false }),
  ).toBeVisible();

  // Kiểm tra nút nhảy liên kết nguồn -> đích
  await page
    .getByRole("button", { name: "Xem đăng ký đích", exact: true })
    .click();
  await expect(
    page.locator('[data-registration-id="b2222222-2222-4222-8222-222222222204"]'),
  ).toBeFocused();

  // Kiểm tra bộ lọc trạng thái
  await page.getByRole("tab", { name: /Đã hủy/ }).click();
  await expect(
    page.getByText("Tập huấn kỹ năng sơ cấp cứu", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Dọn rác bãi biển sáng Thứ 7", { exact: true }),
  ).toHaveCount(0);

  await page.getByRole("tab", { name: /Tất cả/ }).click();

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
});

test("HM8: đổi ca 409 FULL/CONFLICT giữ nguyên nguồn, đổi thành công tạo liên kết nguồn–đích (AC02, AC03)", async ({
  page,
}) => {
  await loginAsVolunteer(page);

  await page
    .getByRole("button", {
      name: "Đổi ca – Dọn rác bãi biển sáng Thứ 7",
      exact: true,
    })
    .click();

  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("heading", { name: "Đổi ca tình nguyện", exact: true }),
  ).toBeVisible();

  // Chọn ca FULL -> gặp 409 FULL, nguồn vẫn giữ nguyên
  await dialog.getByLabel(/Khảo sát hộ dân buổi chiều/).check();
  await dialog
    .getByRole("button", { name: "Xác nhận đổi ca", exact: true })
    .click();
  await expect(dialog.getByRole("alert")).toContainText("FULL");

  // Chọn ca CONFLICT -> gặp 409 CONFLICT
  await dialog.getByLabel(/Phát nước điểm tập kết sáng Chủ nhật/).check();
  await dialog
    .getByRole("button", { name: "Xác nhận đổi ca", exact: true })
    .click();
  await expect(dialog.getByRole("alert")).toContainText("CONFLICT");

  // Chọn ca hợp lệ -> đổi thành công
  await dialog
    .getByLabel(/Tuyên truyền bảo vệ môi trường chiều Thứ 7/)
    .check();
  await dialog
    .getByRole("button", { name: "Xác nhận đổi ca", exact: true })
    .click();

  await expect(dialog).toHaveCount(0);
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Đã đổi sang ca" }),
  ).toBeVisible();

  // Bản ghi nguồn chuyển sang TRANSFERRED và có liên kết tới ca đích mới
  const sourceCard = page.locator(
    '[data-registration-id="b2222222-2222-4222-8222-222222222201"]',
  );
  await expect(sourceCard).toHaveAttribute("data-status", "TRANSFERRED");
  await expect(sourceCard).toContainText(
    "Đã đổi sang ca: Tuyên truyền bảo vệ môi trường chiều Thứ 7",
  );
});

test("HM8: hủy ca 409 DEADLINE_PASSED và hủy thành công kèm mất phản hồi retry cùng Idempotency-Key (AC04, AC05, AC06)", async ({
  page,
}) => {
  await loginAsVolunteer(page);

  // 409 DEADLINE_PASSED khi hủy
  await applyFault(page, "409 DEADLINE_PASSED (quá hạn)");
  await page
    .getByRole("button", {
      name: "Hủy ca – Trồng cây đước sáng Chủ nhật",
      exact: true,
    })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByLabel("Lý do hủy (không bắt buộc)", { exact: true })
    .fill("Bận thi học kỳ");
  await dialog
    .getByRole("button", { name: "Xác nhận hủy ca", exact: true })
    .click();
  await expect(dialog.getByRole("alert")).toContainText("DEADLINE_PASSED");
  await dialog.getByRole("button", { name: "Quay lại", exact: true }).click();

  // Mất phản hồi sau khi BE đã ghi (unknown-after) -> bấm Gửi lại cùng mã yêu cầu
  await applyFault(page, "Mất phản hồi sau khi BE ghi (AC05)");
  await page
    .getByRole("button", {
      name: "Hủy ca – Trồng cây đước sáng Chủ nhật",
      exact: true,
    })
    .click();
  const retryDialog = page.getByRole("dialog");
  await retryDialog
    .getByLabel("Lý do hủy (không bắt buộc)", { exact: true })
    .fill("Bận việc gia đình");
  await retryDialog
    .getByRole("button", { name: "Xác nhận hủy ca", exact: true })
    .click();
  await expect(retryDialog.getByRole("alert")).toContainText(
    "Chưa xác định được kết quả hủy ca",
  );

  await retryDialog
    .getByRole("button", { name: "Gửi lại cùng mã yêu cầu", exact: true })
    .click();

  await expect(retryDialog).toHaveCount(0);
  const cancelledCard = page.locator(
    '[data-registration-id="b2222222-2222-4222-8222-222222222202"]',
  );
  await expect(cancelledCard).toHaveAttribute("data-status", "CANCELLED");
  await expect(cancelledCard).toContainText("Bận việc gia đình");
});
