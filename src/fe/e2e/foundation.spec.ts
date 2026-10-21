import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("/__dev/components");
  await expect(
    page.getByRole("heading", { name: "Bộ component dùng chung" }),
  ).toBeVisible();
});

test("header giữ menu theo props, tab active và Escape trả focus", async ({
  page,
}, testInfo) => {
  await page
    .getByRole("button", { name: "Mẫu ĐPV chính", exact: true })
    .click();
  const mobile = testInfo.project.name !== "desktop";
  const account = page.getByRole("button", {
    name: "Tài khoản Tài khoản demo",
    exact: true,
  });
  if (mobile) await account.click();
  const nav = page.getByRole(mobile ? "group" : "navigation", {
    name: mobile ? "Điều hướng di động" : "Điều hướng chính",
    exact: true,
  });
  await expect(
    nav.getByRole(mobile ? "menuitem" : "link", {
      name: "Chiến dịch quản lý",
      exact: true,
    }),
  ).toBeVisible();
  const admin = nav.getByRole(mobile ? "menuitem" : "link", {
    name: "Quản trị điều phối",
    exact: true,
  });
  await expect(admin).toHaveAttribute("aria-current", "page");
  if (mobile) {
    await admin.focus();
    await page.keyboard.press("Escape");
    await expect(account).toBeFocused();
    await expect(nav).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Mẫu ĐPV", exact: true }).click();
  if (mobile) await account.click();
  await expect(
    page.getByRole(mobile ? "menuitem" : "link", {
      name: "Chiến dịch được giao",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole(mobile ? "menuitem" : "link", {
      name: "Quản trị điều phối",
      exact: true,
    }),
  ).toHaveCount(0);
  if (mobile) await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Tài khoản Tài khoản demo", exact: true })
    .click();
  await page.getByRole("menuitem", { name: "Đăng xuất", exact: true }).click();
  await expect(
    page.getByText("Khách", { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("field và select liên kết label, hỗ trợ bàn phím và khóa lựa chọn", async ({
  page,
}) => {
  const input = page.getByRole("textbox", {
    name: "Tên minh họa",
    exact: true,
  });
  await input.fill("Nội dung kiểm tra");
  await expect(input).toHaveValue("Nội dung kiểm tra");
  await expect(
    page.getByRole("textbox", { name: "Trường có lỗi", exact: true }),
  ).toHaveAttribute("aria-invalid", "true");
  await expect(
    page.getByRole("textbox", { name: "Trường bị khóa", exact: true }),
  ).toBeDisabled();
  const select = page.getByRole("combobox", {
    name: "Nhóm minh họa",
    exact: true,
  });
  await select.focus();
  await page.keyboard.press("ArrowDown");
  await page.getByRole("option", { name: "Nhóm thứ hai", exact: true }).click();
  await expect(select).toContainText("Nhóm thứ hai");
  await select.click();
  await expect(
    page.getByRole("option", { name: "Nhóm chưa khả dụng", exact: true }),
  ).toHaveAttribute("aria-disabled", "true");
  await page.keyboard.press("Escape");
  await expect(select).toBeFocused();
});

test("dialog không tự thành công, giữ pending, hiển thị lỗi rồi cho thử lại", async ({
  page,
}) => {
  const trigger = page.getByRole("button", {
    name: "Mở xác nhận",
    exact: true,
  });
  await trigger.click();
  const dialog = page.getByRole("dialog", {
    name: "Xác nhận thao tác minh họa",
    exact: true,
  });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog
    .getByRole("button", { name: "Xác nhận demo", exact: true })
    .click();
  await expect(
    dialog.getByRole("button", { name: "Quay lại", exact: true }),
  ).toBeDisabled();
  await expect(
    dialog.getByRole("button", { name: "Đang xử lý…", exact: true }),
  ).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  await dialog
    .getByRole("button", { name: "Mô phỏng lỗi", exact: true })
    .click();
  await expect(dialog.getByRole("alert")).toContainText(
    "chưa xác nhận thay đổi",
  );
  await dialog
    .getByRole("button", { name: "Xác nhận demo", exact: true })
    .click();
  await dialog
    .getByRole("button", { name: "Hoàn tất demo", exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  await expect(
    page.getByText("Đã nhận kết quả demo thành công.", { exact: true }),
  ).toBeVisible();
});

test("lọc reset trang, phân trang dùng cùng snapshot cho table và card", async ({
  page,
}, testInfo) => {
  const section = page.getByRole("region", {
    name: "Bộ lọc và danh sách responsive",
    exact: true,
  });
  const caption = "Danh sách dữ liệu minh họa";
  const data =
    testInfo.project.name === "mobile"
      ? section.getByRole("list", { name: caption })
      : section.getByRole("table", { name: caption });
  await expect(data).toContainText("Mẫu 01");
  await section.getByRole("button", { name: "Sau", exact: true }).click();
  await expect(data).toContainText("Mẫu 04");
  await expect(data).not.toContainText("Mẫu 01");
  await section
    .getByRole("searchbox", { name: "Tìm trong dữ liệu mẫu" })
    .fill("07");
  await expect(data).toContainText("Mẫu 07");
  await expect(
    section.getByRole("button", { name: "Sau", exact: true }),
  ).toBeDisabled();
  await section
    .getByRole("searchbox", { name: "Tìm trong dữ liệu mẫu" })
    .fill("không có");
  await expect(
    section.getByText("Không có kết quả phù hợp", { exact: true }),
  ).toBeVisible();
  await section
    .getByRole("button", { name: "Đặt lại bộ lọc", exact: true })
    .last()
    .click();
  await expect(data).toContainText("Mẫu 01");
});

test("chọn ảnh giữ preview cục bộ và thu hồi object URL khi thay/bỏ ảnh", async ({
  page,
}) => {
  await page.evaluate(() => {
    const state = { created: [] as string[], revoked: [] as string[] };
    Object.assign(window, { previewUrls: state });
    const create = URL.createObjectURL.bind(URL);
    const revoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = (file) => {
      const url = create(file);
      state.created.push(url);
      return url;
    };
    URL.revokeObjectURL = (url) => {
      state.revoked.push(url);
      revoke(url);
    };
  });
  const image = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS+8AAAAASUVORK5CYII=",
    "base64",
  );
  const picker = page.getByLabel("Ảnh minh họa", { exact: true });
  await picker.setInputFiles({
    name: "anh-mau.png",
    mimeType: "image/png",
    buffer: image,
  });
  await expect(
    page.getByAltText("Xem trước: anh-mau.png", { exact: true }),
  ).toHaveAttribute("src", /^blob:/);
  await picker.setInputFiles({
    name: "anh-moi.png",
    mimeType: "image/png",
    buffer: image,
  });
  await expect(
    page.getByAltText("Xem trước: anh-moi.png", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Bỏ ảnh đã chọn", exact: true })
    .click();
  await expect(
    page.getByAltText("Ảnh chiến dịch hiện tại", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => {
      const state = (
        window as unknown as {
          previewUrls: { created: string[]; revoked: string[] };
        }
      ).previewUrls;
      return (
        state.created.length > 0 &&
        state.created.every((url) => state.revoked.includes(url))
      );
    }),
  ).toBe(true);
});

test("card chỉ phát selection, trạng thái lỗi và 403 có hành động rõ", async ({
  page,
}) => {
  await page
    .getByRole("button", { name: "Chọn ca – Ca minh họa", exact: true })
    .click();
  await expect(
    page.getByText("Đã chọn demo-shift; chưa gửi lệnh đăng ký.", {
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Lỗi", exact: true }).click();
  await page.getByRole("button", { name: "Thử lại", exact: true }).click();
  await expect(
    page.getByText("Đã nhận yêu cầu thử lại demo.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Không có quyền", exact: true }).click();
  await expect(
    page.getByText("Bạn không có quyền truy cập", { exact: true }),
  ).toBeVisible();
});

test("gallery và dialog đáp ứng kiểm tự động WCAG, không tràn ngang", async ({
  page,
}) => {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const gallery = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(gallery.violations).toEqual([]);
  await page.getByRole("button", { name: "Mở xác nhận", exact: true }).click();
  const dialog = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(dialog.violations).toEqual([]);
});
