import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const campaignId = "10000000-0000-4000-8000-000000000001";
const shiftId = "30000000-0000-4000-8000-000000000001";
const actorId = "00000000-0000-4000-8000-000000000003";
const url = `/chien-dich/${campaignId}/ca/${shiftId}/dang-ky`;
const repositoryKey = "mhx.hm6.repository.v1";
const journalKey = `mhx.hm6.operation.${actorId}`;
async function select(page: Page, label: string, option: string) {
  await page.getByRole("combobox", { name: label, exact: true }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}
async function volunteer(page: Page) {
  await page.goto(url);
  await select(page, "Phiên demo HM6", "TNV demo (mock)");
  await expect(
    page.getByRole("button", {
      name: "Đăng ký ca – Làm sạch bờ sông",
      exact: true,
    }),
  ).toBeEnabled();
}
async function open(page: Page) {
  await page
    .getByRole("button", { name: "Đăng ký ca – Làm sạch bờ sông", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Xác nhận tham gia", exact: true }),
  ).toBeVisible();
}
async function scenario(page: Page, label: string) {
  await select(page, "Kịch bản đăng ký mock", label);
  await page
    .getByRole("button", { name: "Áp dụng kịch bản", exact: true })
    .click();
}
async function noOverflow(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}

test("HM6 khách giữ ca qua returnTo, đổi phiên không tự đăng ký", async ({
  page,
}) => {
  await page.goto(url);
  await page
    .getByRole("button", {
      name: "Đăng nhập để đăng ký – Làm sạch bờ sông",
      exact: true,
    })
    .click();
  await expect(page.getByRole("dialog")).toContainText(
    "Không mất lựa chọn, chưa giữ chỗ",
  );
  await expect(
    page.getByRole("link", { name: "Tạo tài khoản", exact: true }),
  ).toHaveAttribute("href", `/dang-ky?returnTo=${encodeURIComponent(url)}`);
  await page
    .getByRole("button", { name: "Đăng nhập để tiếp tục", exact: true })
    .click();
  await expect(page).toHaveURL(
    new RegExp(`/dang-nhap\\?returnTo=${encodeURIComponent(url)}`),
  );
  await select(page, "Phiên demo HM6", "TNV demo (mock)");
  await page.goBack();
  await expect(
    page.getByRole("button", {
      name: "Đăng ký ca – Làm sạch bờ sông",
      exact: true,
    }),
  ).toBeEnabled();
  expect(
    await page.evaluate((key) => sessionStorage.getItem(key), journalKey),
  ).toBeNull();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), repositoryKey),
  ).toBeNull();
  await noOverflow(page);
});

test("HM6 xác nhận mới cập nhật chỗ, reload không đăng ký trùng", async ({
  page,
}) => {
  await volunteer(page);
  await open(page);
  await expect(page.getByRole("dialog")).toContainText("Còn 12/40 chỗ");
  expect(
    await page.evaluate((key) => localStorage.getItem(key), repositoryKey),
  ).toBeNull();
  await page
    .getByRole("button", { name: "Xác nhận đăng ký", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Đang gửi đăng ký…", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Đang xử lý…", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("dialog", { name: "Đăng ký thành công", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Tiếp tục khám phá", exact: true })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Đã đăng ký – Làm sạch bờ sông",
      exact: true,
    }),
  ).toBeDisabled();
  await expect(page.getByText("Còn 11/40 chỗ", { exact: true })).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", {
      name: "Đã đăng ký – Làm sạch bờ sông",
      exact: true,
    }),
  ).toBeDisabled();
  expect(
    await page.evaluate((key) => sessionStorage.getItem(key), journalKey),
  ).toBeNull();
  await noOverflow(page);
});

test("HM6 unknown giữ snapshot cũ, không đóng hoặc retry sớm, reload đối soát cùng key", async ({
  page,
}) => {
  await volunteer(page);
  await scenario(page, "Mất phản hồi sau cập nhật");
  await open(page);
  await page
    .getByRole("button", { name: "Xác nhận đăng ký", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Chưa rõ kết quả đăng ký", exact: true }),
  ).toBeVisible();
  await expect(page.locator("article")).toContainText("Còn 12/40 chỗ");
  await expect(
    page.getByRole("button", { name: "Gửi lại cùng yêu cầu", exact: true }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeVisible();
  const saved = await page.evaluate(
    (key) => sessionStorage.getItem(key),
    journalKey,
  );
  expect(saved).not.toBeNull();
  await page.reload();
  await expect(
    page.getByRole("dialog", { name: "Chưa rõ kết quả đăng ký", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate((key) => sessionStorage.getItem(key), journalKey),
  ).toBe(saved);
  await expect(page.locator("article")).toContainText("Còn 12/40 chỗ");
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Đăng ký thành công", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate((key) => sessionStorage.getItem(key), journalKey),
  ).toBeNull();
  await expect(page.locator("article")).toContainText("Còn 11/40 chỗ");
});

test("HM6 network-before kiểm tra rồi gửi lại cùng key, pending kiểm tra sau", async ({
  page,
}) => {
  await volunteer(page);
  await scenario(page, "Lỗi mạng trước gửi");
  await open(page);
  await page
    .getByRole("button", { name: "Xác nhận đăng ký", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Chưa rõ kết quả đăng ký", exact: true }),
  ).toBeVisible();
  const saved = await page.evaluate(
    (key) => sessionStorage.getItem(key),
    journalKey,
  );
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Gửi lại cùng yêu cầu", exact: true }),
  ).toBeEnabled();
  expect(
    await page.evaluate((key) => sessionStorage.getItem(key), journalKey),
  ).toBe(saved);
  await page
    .getByRole("button", { name: "Gửi lại cùng yêu cầu", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Đăng ký thành công", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Tiếp tục khám phá", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Đặt lại mock HM6", exact: true })
    .click();
  await scenario(page, "Đang xử lý, kiểm tra sau");
  await open(page);
  await page
    .getByRole("button", { name: "Xác nhận đăng ký", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Đăng ký đang được xử lý", exact: true }),
  ).toBeVisible();
  await expect(page.locator("article")).toContainText("Còn 12/40 chỗ");
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Đăng ký thành công", exact: true }),
  ).toBeVisible();
});

for (const [label, message] of [
  ["Hết chỗ khi xác nhận", "Ca đã đủ người"],
  ["Trùng lịch khi xác nhận", "Ca này trùng lịch"],
  ["Hết hạn khi xác nhận", "Đã hết hạn đăng ký"],
  ["Từ chối quyền", "không được phép"],
]) {
  test(`HM6 command bị từ chối: ${label}`, async ({ page }) => {
    await volunteer(page);
    await scenario(page, label);
    await open(page);
    await page
      .getByRole("button", { name: "Xác nhận đăng ký", exact: true })
      .click();
    await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
      message,
    );
    await expect(page.locator("article")).toContainText("Còn 12/40 chỗ");
    expect(
      await page.evaluate((key) => sessionStorage.getItem(key), journalKey),
    ).toBeNull();
    await page
      .getByRole("button", { name: "Quay lại chọn ca", exact: true })
      .click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(
      page.getByRole("button", {
        name: "Đăng ký ca – Làm sạch bờ sông",
        exact: true,
      }),
    ).toBeEnabled();
  });
}

test("HM6 điều kiện nguồn đầy/đóng/hủy, trùng lịch và trái campaign không tạo đăng ký", async ({
  page,
}) => {
  await volunteer(page);
  for (const label of ["Ca đầy", "Ca hết hạn", "Ca đã hủy"]) {
    await page.getByRole("link", { name: label, exact: true }).click();
    await expect(page.locator("article button")).toBeDisabled();
    await noOverflow(page);
  }
  await page.getByRole("link", { name: "Ca trùng lịch", exact: true }).click();
  await page
    .getByRole("button", {
      name: "Đăng ký ca – Sân chơi thiếu nhi",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: "Xác nhận đăng ký", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", {
      name: "Ca này trùng lịch của bạn",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole("alert")).toContainText(
    "kể cả ở chiến dịch khác",
  );
  await page.goto(`/chien-dich/wrong-campaign/ca/${shiftId}/dang-ky`);
  await expect(page.getByRole("alert")).toContainText(
    "Không tìm thấy ca công khai",
  );
  await expect(page.locator("article")).toHaveCount(0);
});

test("HM6 lỗi tải/retry, phiên khóa, phiên hết hạn và journal hỏng không gửi mới", async ({
  page,
}) => {
  await volunteer(page);
  await page
    .getByRole("button", { name: "Mô phỏng lỗi tải ca", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText("Chưa tải được ca");
  await page.getByRole("button", { name: "Thử lại", exact: true }).click();
  await expect(
    page.getByRole("button", {
      name: "Đăng ký ca – Làm sạch bờ sông",
      exact: true,
    }),
  ).toBeEnabled();
  await select(page, "Phiên demo HM6", "Tài khoản khóa (mock)");
  await expect(
    page.getByRole("status").filter({ hasText: "Tài khoản đã bị tạm khóa" }),
  ).toBeVisible();
  await expect(page.locator("article")).toHaveCount(0);
  await select(page, "Phiên demo HM6", "Phiên hết hạn (mock)");
  await page
    .getByRole("button", {
      name: "Đăng nhập để đăng ký – Làm sạch bờ sông",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Đăng nhập để tham gia", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Quay lại chọn ca", exact: true })
    .click();
  await select(page, "Phiên demo HM6", "TNV demo (mock)");
  await page.evaluate(
    (key) => sessionStorage.setItem(key, "broken"),
    journalKey,
  );
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("Không đọc được yêu cầu");
  await expect(
    page.getByRole("button", {
      name: "Đăng ký ca – Làm sạch bờ sông",
      exact: true,
    }),
  ).toBeDisabled();
});

test("HM6 đổi ca/đổi danh tính giữ yêu cầu chưa rõ kết quả đúng tài khoản", async ({
  page,
}) => {
  await volunteer(page);
  await scenario(page, "Mất phản hồi sau cập nhật");
  await open(page);
  await page
    .getByRole("button", { name: "Xác nhận đăng ký", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Chưa rõ kết quả đăng ký", exact: true }),
  ).toBeVisible();
  const saved = await page.evaluate(
    (key) => sessionStorage.getItem(key),
    journalKey,
  );
  await page.goto(url.replace(shiftId, "30000000-0000-4000-8000-000000000003"));
  await expect(
    page.getByRole("link", { name: "Kiểm tra yêu cầu trước đó", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: "Đăng ký ca – Sân chơi thiếu nhi",
      exact: true,
    }),
  ).toBeDisabled();
  await select(page, "Phiên demo HM6", "TNV thứ hai (mock)");
  await expect(
    page.getByRole("link", { name: "Kiểm tra yêu cầu trước đó", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", {
      name: "Đăng ký ca – Sân chơi thiếu nhi",
      exact: true,
    }),
  ).toBeEnabled();
  expect(
    await page.evaluate((key) => sessionStorage.getItem(key), journalKey),
  ).toBe(saved);
  await select(page, "Phiên demo HM6", "TNV demo (mock)");
  await page
    .getByRole("link", { name: "Kiểm tra yêu cầu trước đó", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Chưa rõ kết quả đăng ký", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Đăng ký thành công", exact: true }),
  ).toBeVisible();
});

test("HM6 không lưu được journal thì không gửi đăng ký", async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === sessionStorage && key.startsWith("mhx.hm6.operation."))
        throw new DOMException("Quota test", "QuotaExceededError");
      return original.call(this, key, value);
    };
  });
  await volunteer(page);
  await open(page);
  await page
    .getByRole("button", { name: "Xác nhận đăng ký", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Chưa gửi đăng ký",
  );
  await expect(
    page.getByRole("dialog", { name: "Xác nhận tham gia", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), repositoryKey),
  ).toBeNull();
});

test("HM6 dialog keyboard/focus/a11y và responsive", async ({ page }, info) => {
  await volunteer(page);
  await noOverflow(page);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await open(page);
  await noOverflow(page);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.screenshot({
    path: `test-results/hm6-confirm-${info.project.name}.png`,
    fullPage: true,
  });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", {
      name: "Đăng ký ca – Làm sạch bờ sông",
      exact: true,
    }),
  ).toBeFocused();
});
