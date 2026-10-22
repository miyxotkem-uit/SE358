import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const key = "mhx.hm1.mock-auth.v1";
const password = "DemoNo2!2026";
async function signIn(
  page: Page,
  email = "volunteer@example.test",
  secret = password,
) {
  await expect(
    page.getByRole("button", { name: "Đăng nhập", exact: true }),
  ).toBeEnabled();
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(secret);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
}
async function noOverflow(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
async function axe(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(result.violations).toEqual([]);
}

test("HM1 form/keyboard/lỗi thông tin, ảnh đúng slot và không tràn", async ({
  page,
}, info) => {
  await page.goto("/dang-nhap");
  await expect(
    page.getByRole("button", { name: "Đăng nhập", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page.getByLabel("Email", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.getByLabel("Mật khẩu", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await signIn(page, "volunteer@example.test", "wrong");
  await expect(page.getByRole("alert")).toContainText(
    "Email hoặc mật khẩu không đúng",
  );
  const toggle = page.getByRole("button", {
    name: "Hiện mật khẩu",
    exact: true,
  });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Mật khẩu", { exact: true })).toHaveAttribute(
    "type",
    "text",
  );
  const image = page.getByRole("img", {
    name: "Tình nguyện viên cùng các em nhỏ trong lớp học",
  });
  expect(
    await image.evaluate((node: HTMLImageElement) => ({
      loaded: node.complete && node.naturalWidth > 0,
      height: node.getBoundingClientRect().height,
      source: node.currentSrc,
    })),
  ).toMatchObject({
    loaded: true,
    height: info.project.name === "desktop" ? 740 : 180,
  });
  await axe(page);
  await noOverflow(page);
  await page.screenshot({
    path: `test-results/hm1-login-${info.project.name}.png`,
    fullPage: true,
  });
});

test("HM1 đăng ký → link mock → login quay đúng ca, không tự đăng ký", async ({
  page,
}) => {
  const target = "/chien-dich/camp-1/ca/shift-2/dang-ky?view=ca#ca-shift-2";
  const writes: string[] = [];
  page.on("request", (req) => {
    if (req.method() !== "GET") writes.push(req.url());
  });
  await page.goto(`/dang-nhap?returnTo=${encodeURIComponent(target)}`);
  await page
    .getByRole("link", { name: "Tạo tài khoản sinh viên", exact: true })
    .click();
  await expect(page.getByText(/Ca đã chọn vẫn được ghi nhớ/)).toBeVisible();
  await page.getByLabel("Tên hiển thị", { exact: true }).fill("TNV mới");
  await page.getByLabel("Email", { exact: true }).fill("new@example.test");
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByLabel("Xác nhận mật khẩu", { exact: true }).fill(password);
  await expect(page.getByLabel(/vai trò/i)).toHaveCount(0);
  await axe(page);
  await noOverflow(page);
  await page
    .getByRole("button", { name: "Tạo tài khoản", exact: true })
    .dblclick();
  await expect(
    page.getByRole("heading", { name: "Kiểm tra hộp thư nhé" }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Ca đã chọn vẫn được ghi nhớ/)).toBeVisible();
  await page
    .getByText("Hộp thư mock · chỉ dành cho thử nghiệm", { exact: true })
    .click();
  await page.getByRole("link", { name: "Mở liên kết xác thực mock" }).click();
  await expect(
    page.getByRole("heading", { name: "Chào bạn trở lại!" }),
  ).toBeVisible();
  await expect(
    page.getByRole("status").filter({ hasText: "Email đã được xác thực" }),
  ).toBeVisible();
  await signIn(page, "new@example.test");
  await expect(page).toHaveURL(
    new RegExp("/chien-dich/camp-1/ca/shift-2/dang-ky\\?view=ca#ca-shift-2$"),
  );
  await expect(
    page.getByRole("button", { name: "Tài khoản TNV mới" }),
  ).toBeVisible();
  const raw = await page.evaluate(
    (storageKey) => localStorage.getItem(storageKey)!,
    key,
  );
  expect(raw).not.toContain(password);
  expect(
    JSON.parse(raw).accounts.filter(
      (row: { profile: { email: string } }) =>
        row.profile.email === "new@example.test",
    ),
  ).toHaveLength(1);
  expect(writes).toEqual([]);
});

test("HM1 chưa xác thực, kiểm trạng thái, email unknown khác đã gửi", async ({
  page,
}) => {
  await page.goto("/dang-ky");
  await page.getByLabel("Tên hiển thị", { exact: true }).fill("Chưa xác thực");
  await page.getByLabel("Email", { exact: true }).fill("pending@example.test");
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByLabel("Xác nhận mật khẩu", { exact: true }).fill(password);
  await page
    .getByRole("button", { name: "Tạo tài khoản", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Kiểm tra hộp thư nhé" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Gửi lại sau/ }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Kiểm tra xác thực", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "Email chưa được xác thực",
  );
  // Mở lại trang bỏ countdown UI; mock vẫn kiểm cooldown theo lần gửi đã lưu.
  const verifyUrl = page.url();
  await page.goto("/dang-nhap");
  await signIn(page, "pending@example.test");
  await expect(page.getByRole("alert")).toContainText(
    "Email chưa được xác thực",
  );
  await page.goto(verifyUrl);
  await page.evaluate((storageKey) => {
    const db = JSON.parse(localStorage.getItem(storageKey)!);
    db.sentAt["verified:pending@example.test"] = Date.now() - 61_000;
    localStorage.setItem(storageKey, JSON.stringify(db));
  }, key);
  await page
    .getByText("Hộp thư mock · chỉ dành cho thử nghiệm", { exact: true })
    .click();
  await page.getByLabel("Kết quả gửi email mock").selectOption("unknown");
  await page
    .getByRole("button", { name: "Gửi lại email xác thực", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "Chưa rõ kết quả gửi email",
  );
  await page
    .getByRole("button", { name: "Kiểm tra xác thực", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "Email chưa được xác thực",
  );
  await axe(page);
});

test("HM1 forgot/reset dùng link thật của mock; không lộ email có tồn tại", async ({
  page,
}) => {
  await page.goto("/quen-mat-khau");
  await page.getByLabel("Email", { exact: true }).fill("absent@example.test");
  await page.getByRole("button", { name: "Gửi hướng dẫn khôi phục" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Nếu địa chỉ email có tài khoản",
  );
  await page
    .getByRole("button", { name: "Nhập email khác hoặc gửi lại" })
    .click();
  await page
    .getByLabel("Email", { exact: true })
    .fill("volunteer@example.test");
  await page.getByRole("button", { name: "Gửi hướng dẫn khôi phục" }).click();
  await page
    .getByText("Hộp thư mock · chỉ dành cho thử nghiệm", { exact: true })
    .click();
  const recovery = await page
    .getByRole("link", { name: "Mở liên kết khôi phục mock" })
    .getAttribute("href");
  await page.getByRole("link", { name: "Mở liên kết khôi phục mock" }).click();
  await expect(
    page.getByRole("button", { name: "Lưu mật khẩu mới" }),
  ).toBeVisible();
  await expect(page.getByLabel("Mật khẩu mới", { exact: true })).toBeVisible();
  await axe(page);
  await noOverflow(page);
  await page.getByLabel("Mật khẩu mới", { exact: true }).fill("ChangedNo2123!");
  await page
    .getByLabel("Xác nhận mật khẩu mới", { exact: true })
    .fill("ChangedNo2123!");
  await page
    .getByRole("button", { name: "Lưu mật khẩu mới", exact: true })
    .click();
  await expect(page).toHaveURL(/\/dang-nhap(?:\?|$)/);
  await expect(page.getByRole("status")).toContainText("Đã lưu mật khẩu mới");
  await signIn(page);
  await expect(page.getByRole("alert")).toContainText("không đúng");
  await signIn(page, "volunteer@example.test", "ChangedNo2123!");
  await expect(page).toHaveURL(/\/$/);
  await page.goto(recovery!);
  await expect(page.getByRole("alert")).toContainText("đã được sử dụng");
  await expect(page).not.toHaveURL(/code=/);
});

test("HM1 callback không có phiên đưa về đăng nhập; lỗi fragment không cấp phiên", async ({
  page,
}) => {
  await page.goto("/tai-khoan/callback?returnTo=%2F");
  await expect(page).toHaveURL(/\/dang-nhap(?:\?|$)/);
  await expect(
    page.getByText("Liên kết không kèm phiên đăng nhập.", { exact: false }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /^Tài khoản / })).toHaveCount(
    0,
  );
  await page.goto(
    "/tai-khoan/callback#error=access_denied&error_code=otp_expired",
  );
  await expect(page.getByRole("alert")).toContainText("hết hạn");
  await expect(page).not.toHaveURL(/otp_expired/);
});

test("HM1 callback giả/thiếu và link hết hạn không cấp phiên", async ({
  page,
}) => {
  for (const query of [
    "verified=true&role=PRIMARY_COORDINATOR",
    "code=fake&state=fake",
    "code=missing-state",
  ]) {
    await page.goto(`/tai-khoan/callback?${query}`);
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.getByRole("button", { name: /^Tài khoản / })).toHaveCount(
      0,
    );
    await noOverflow(page);
  }
  await page.goto("/dat-lai-mat-khau?verified=true");
  await expect(page.getByRole("alert")).toContainText(
    "không hợp lệ hoặc đã hết hạn",
  );
  await expect(
    page.getByRole("button", { name: "Lưu mật khẩu mới" }),
  ).toHaveCount(0);
  await page.goto("/quen-mat-khau");
  await page
    .getByLabel("Email", { exact: true })
    .fill("volunteer@example.test");
  await page.getByRole("button", { name: "Gửi hướng dẫn khôi phục" }).click();
  await page
    .getByText("Hộp thư mock · chỉ dành cho thử nghiệm", { exact: true })
    .click();
  const href = await page
    .getByRole("link", { name: "Mở liên kết khôi phục mock" })
    .getAttribute("href");
  await page.evaluate((storageKey) => {
    const db = JSON.parse(localStorage.getItem(storageKey)!);
    db.tickets.forEach((ticket: { expires: number }) => {
      ticket.expires = 0;
    });
    localStorage.setItem(storageKey, JSON.stringify(db));
  }, key);
  await page.goto(href!);
  await expect(page.getByRole("alert")).toContainText("hết hạn");
});

test("HM1 returnTo ngoài bị chặn; restore/logout đồng bộ hai tab, không còn profile", async ({
  page,
  context,
}) => {
  await page.goto("/dang-nhap?returnTo=https%3A%2F%2Fevil.test");
  await signIn(page, "coordinator@example.test");
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole("button", { name: "Tài khoản Điều phối demo" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Tài khoản Điều phối demo" }),
  ).toBeVisible();
  await page.goto("/tai-khoan/callback?returnTo=%2Fchien-dich");
  await expect(page).toHaveURL(/\/chien-dich$/);
  await expect(
    page.getByRole("button", { name: "Tài khoản Điều phối demo" }),
  ).toBeVisible();
  const second = await context.newPage();
  await second.goto("/");
  await expect(
    second.getByRole("button", { name: "Tài khoản Điều phối demo" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Tài khoản Điều phối demo" }).click();
  await page.getByRole("menuitem", { name: "Đăng xuất", exact: true }).click();
  await expect(second.getByRole("button", { name: /^Tài khoản / })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("link", { name: "Đăng nhập", exact: true }),
  ).toBeVisible();
  await second.reload();
  await expect(
    second.getByRole("link", { name: "Đăng nhập", exact: true }),
  ).toBeVisible();
  await second.close();
});

test("HM1 tài khoản khóa và phiên hết hạn không hiển thị tài khoản active", async ({
  page,
}) => {
  await page.goto("/dang-nhap");
  await signIn(page, "inactive@example.test");
  await expect(page.getByRole("alert")).toContainText("tạm khóa");
  await expect(page.getByRole("button", { name: /^Tài khoản / })).toHaveCount(
    0,
  );
  await signIn(page, "primary@example.test");
  await expect(
    page.getByRole("button", { name: "Tài khoản Điều phối chính demo" }),
  ).toBeVisible();
  await page.evaluate((storageKey) => {
    const db = JSON.parse(localStorage.getItem(storageKey)!);
    db.session.expires = 0;
    localStorage.setItem(storageKey, JSON.stringify(db));
  }, key);
  await page.goto("/dang-nhap");
  await expect(
    page.getByText("Phiên đã hết hạn. Vui lòng đăng nhập lại.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /^Tài khoản / })).toHaveCount(
    0,
  );
});
