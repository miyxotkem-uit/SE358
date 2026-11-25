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

  // Chọn ca A hợp lệ nhưng mất phản hồi & ca A biến mất khi tải lại -> đóng hộp thoại -> mở lại vẫn giữ key & targetShiftId của ca A, không tự nhảy sang ca B (AC02, AC05)
  await dialog.getByRole("button", { name: "Đóng", exact: true }).click();
  await applyFault(page, "Mất phản hồi & ẩn ca đích khi tải lại (AC05)");
  await page
    .getByRole("button", {
      name: "Đổi ca – Dọn rác bãi biển sáng Thứ 7",
      exact: true,
    })
    .click();
  await dialog
    .getByLabel(/Tuyên truyền bảo vệ môi trường chiều Thứ 7/)
    .check();
  await dialog
    .getByRole("button", { name: "Xác nhận đổi ca", exact: true })
    .click();
  await expect(dialog.getByRole("alert")).toContainText(
    "Chưa xác định được kết quả đổi ca",
  );

  // Đóng hộp thoại lúc đang unknown -> thẻ vẫn giữ trạng thái chờ đối soát
  await dialog.getByRole("button", { name: "Đóng", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  const sourceCard = page.locator(
    '[data-registration-id="b2222222-2222-4222-8222-222222222201"]',
  );
  await expect(sourceCard).toContainText("Yêu cầu đổi ca đang chờ đối soát");

  // Mở lại hộp thoại khi ca A đã biến mất khỏi danh sách -> vẫn hiện thẻ khóa ca A, không chọn nhầm ca khác và gửi lại thành công
  await sourceCard
    .getByRole("button", {
      name: "Mở lại để gửi cùng mã yêu cầu",
      exact: true,
    })
    .click();
  await expect(dialog).toContainText("Ca đích đang chờ đối soát");
  await expect(dialog).toContainText(
    "Tuyên truyền bảo vệ môi trường chiều Thứ 7",
  );
  await expect(
    dialog.locator('input[type="radio"]:checked'),
  ).toHaveCount(0);
  await expect(
    dialog.getByRole("button", { name: "Gửi lại cùng mã yêu cầu", exact: true }),
  ).toBeVisible();
  await dialog
    .getByRole("button", { name: "Gửi lại cùng mã yêu cầu", exact: true })
    .click();

  await expect(dialog).toHaveCount(0);
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Đã đổi sang ca" }),
  ).toBeVisible();

  // Bản ghi nguồn chuyển sang TRANSFERRED và có liên kết tới đúng ca A
  await expect(sourceCard).toHaveAttribute("data-status", "TRANSFERRED");
  await expect(sourceCard).toContainText(
    "Đã đổi sang ca: Tuyên truyền bảo vệ môi trường chiều Thứ 7",
  );
});

test("HM8: hủy ca 409 DEADLINE_PASSED, đóng/mở lại khi mất phản hồi giữ Idempotency-Key và REGISTRATION_NOT_ACTIVE tự tải lại lịch (AC04, AC05, AC06)", async ({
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

  // Mất phản hồi sau khi BE đã ghi (unknown-after) -> đóng hộp thoại -> mở lại vẫn giữ nguyên key & lý do hủy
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
    .getByRole("button", { name: "Quay lại", exact: true })
    .click();
  await expect(retryDialog).toHaveCount(0);

  const cancelledCard = page.locator(
    '[data-registration-id="b2222222-2222-4222-8222-222222222202"]',
  );
  await expect(cancelledCard).toContainText("Yêu cầu hủy ca đang chờ đối soát");
  await cancelledCard
    .getByRole("button", {
      name: "Hủy ca – Trồng cây đước sáng Chủ nhật",
      exact: true,
    })
    .click();
  await expect(
    retryDialog.getByLabel("Lý do hủy (không bắt buộc)", { exact: true }),
  ).toHaveValue("Bận việc gia đình");

  await retryDialog
    .getByRole("button", { name: "Gửi lại cùng mã yêu cầu", exact: true })
    .click();

  await expect(retryDialog).toHaveCount(0);
  await expect(cancelledCard).toHaveAttribute("data-status", "CANCELLED");
  await expect(cancelledCard).toContainText("Bận việc gia đình");

  // Khi đăng ký gốc đã hết hiệu lực ở tab khác (409 REGISTRATION_NOT_ACTIVE): khóa các trường chỉnh sửa & nút xác nhận ở cả hai hộp thoại, đồng thời tự tải lại lịch
  await applyFault(
    page,
    "409 REGISTRATION_NOT_ACTIVE (đã đổi/hủy ở tab khác)",
  );
  await page
    .getByRole("button", {
      name: "Đổi ca – Dọn rác bãi biển sáng Thứ 7",
      exact: true,
    })
    .click();
  const staleDialog = page.getByRole("dialog");
  await staleDialog
    .getByRole("button", { name: "Xác nhận đổi ca", exact: true })
    .click();
  await expect(staleDialog.getByRole("alert")).toContainText(
    "REGISTRATION_NOT_ACTIVE",
  );
  await expect(staleDialog.getByRole("alert")).toContainText(
    "Đăng ký nguồn không còn ở trạng thái hiệu lực",
  );
  await expect(staleDialog.getByRole("alert")).not.toContainText(
    "vẫn giữ nguyên trạng thái Đang hiệu lực",
  );
  await expect(
    staleDialog.getByRole("button", { name: "Tải lại ca", exact: true }),
  ).toBeDisabled();
  await expect(staleDialog.locator('input[type="radio"]').first()).toBeDisabled();
  await expect(
    staleDialog.getByRole("button", { name: "Xác nhận đổi ca", exact: true }),
  ).toBeDisabled();
  await staleDialog.getByRole("button", { name: "Đóng", exact: true }).click();
  await expect(
    page.locator(
      '[data-registration-id="b2222222-2222-4222-8222-222222222201"]',
    ),
  ).toHaveAttribute("data-status", "CANCELLED");

  // Tương tự cho CancelDialog: sau REGISTRATION_NOT_ACTIVE, ô lý do hủy và nút xác nhận vẫn bị khóa cứng
  await applyFault(
    page,
    "409 REGISTRATION_NOT_ACTIVE (đã đổi/hủy ở tab khác)",
  );
  await page
    .getByRole("button", {
      name: "Hủy ca – Hỗ trợ phòng thi buổi chiều",
      exact: true,
    })
    .click();
  const staleCancelDialog = page.getByRole("dialog");
  await staleCancelDialog
    .getByLabel("Lý do hủy (không bắt buộc)", { exact: true })
    .fill("Đổi lịch đột xuất");
  await staleCancelDialog
    .getByRole("button", { name: "Xác nhận hủy ca", exact: true })
    .click();
  await expect(staleCancelDialog.getByRole("alert")).toContainText(
    "REGISTRATION_NOT_ACTIVE",
  );
  await expect(
    staleCancelDialog.getByLabel("Lý do hủy (không bắt buộc)", { exact: true }),
  ).toBeDisabled();
  await expect(
    staleCancelDialog.getByRole("button", {
      name: "Xác nhận hủy ca",
      exact: true,
    }),
  ).toBeDisabled();
  await staleCancelDialog
    .getByRole("button", { name: "Quay lại", exact: true })
    .click();
  await expect(
    page.locator(
      '[data-registration-id="b2222222-2222-4222-8222-222222222204"]',
    ),
  ).toHaveAttribute("data-status", "CANCELLED");
});
