import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const ids = {
  primary: "00000000-0000-4000-8000-000000000001",
  coordinator: "00000000-0000-4000-8000-000000000002",
  volunteer: "00000000-0000-4000-8000-000000000003",
  limited: "00000000-0000-4000-8000-000000000004",
  campaignB: "10000000-0000-4000-8000-000000000002",
};
const storageKey = "mhx.hm2.permissions.v1";
async function select(page: Page, label: string, option: string) {
  await page.getByRole("combobox", { name: label, exact: true }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}
async function primary(page: Page) {
  await page.goto("/dieu-phoi/phan-quyen");
  await select(page, "Phiên demo HM2", "ĐPV chính · Đủ quyền (mock)");
  await expect(
    page.getByRole("heading", { name: "Quản trị điều phối", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Tìm người dùng", exact: true }),
  ).toBeVisible();
}
async function choose(page: Page, query: string, fullName: string) {
  await page.getByLabel("Tên hoặc email", { exact: true }).fill(query);
  await page
    .getByRole("button", { name: "Tìm người dùng", exact: true })
    .click();
  await page
    .getByRole("button", { name: `Chọn ${fullName}`, exact: true })
    .click();
}
async function prepare(page: Page, scenario: string) {
  await select(page, "Kịch bản command mock", scenario);
  await page
    .getByRole("button", { name: "Áp dụng kịch bản", exact: true })
    .click();
}
async function checkLayout(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
async function axe(page: Page) {
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
}
async function openRole(page: Page, role: string) {
  await page
    .getByRole("button", { name: "Đổi vai trò toàn hệ thống", exact: true })
    .click();
  await select(page, "Vai trò mới", role);
}

test("HM2 khách/ĐPV/TNV/khóa không đọc dữ liệu quản trị; header giữ đúng điểm vào", async ({
  page,
}, info) => {
  await page.goto("/dieu-phoi/phan-quyen");
  await expect(
    page.getByRole("heading", { name: "Cần đăng nhập", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Tìm người dùng", exact: true }),
  ).toHaveCount(0);
  const login = page
    .getByRole("main")
    .getByRole("link", { name: "Đăng nhập", exact: true });
  await expect(login).toHaveAttribute(
    "href",
    /returnTo=%2Fdieu-phoi%2Fphan-quyen/,
  );
  await select(page, "Phiên demo HM2", "ĐPV · Chiến dịch được giao (mock)");
  await expect(
    page.getByRole("heading", { name: "Không đủ quyền truy cập", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("primary@example.test", { exact: true }),
  ).toHaveCount(0);
  if (info.project.name !== "desktop")
    await page.getByRole("button", { name: "Mở menu", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Chiến dịch được giao", exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("navigation")
      .getByRole("link", { name: "Quản trị điều phối", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("link", { name: "Chiến dịch được giao", exact: true })
    .click();
  await expect(page).toHaveURL(/\/dieu-phoi\/chien-dich$/);
  await page.goto("/");
  if (info.project.name !== "desktop")
    await page.getByRole("button", { name: "Mở menu", exact: true }).click();
  await page
    .getByRole("link", { name: "Chiến dịch được giao", exact: true })
    .click();
  await expect(page).toHaveURL(/\/dieu-phoi\/chien-dich$/);
  await select(page, "Phiên demo HM2", "Tình nguyện viên (mock)");
  await page.goto("/dieu-phoi/phan-quyen");
  await expect(
    page.getByRole("heading", { name: "Không đủ quyền truy cập", exact: true }),
  ).toBeVisible();
  await select(page, "Phiên demo HM2", "Tài khoản khóa (mock)");
  await expect(
    page.getByRole("heading", {
      name: "Tài khoản đã bị tạm khóa",
      exact: true,
    }),
  ).toBeVisible();
  await checkLayout(page);
});

test("HM2 primary qua public/chiến dịch vẫn quay lại quản trị, active tab đúng", async ({
  page,
}, info) => {
  await primary(page);
  const nav = () =>
    page.getByRole("navigation", {
      name:
        info.project.name === "desktop"
          ? "Điều hướng chính"
          : "Điều hướng di động",
      exact: true,
    });
  const openNav = async () => {
    if (info.project.name !== "desktop")
      await page.getByRole("button", { name: "Mở menu", exact: true }).click();
  };
  await openNav();
  await expect(
    nav().getByRole("link", { name: "Quản trị điều phối", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await nav()
    .getByRole("link", { name: "Chiến dịch quản lý", exact: true })
    .click();
  await expect(page).toHaveURL(/\/dieu-phoi\/chien-dich$/);
  await openNav();
  await nav().getByRole("link", { name: "Trang chủ", exact: true }).click();
  await openNav();
  await nav()
    .getByRole("link", { name: "Quản trị điều phối", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Quản trị điều phối", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Tài khoản ĐPV chính demo", exact: true })
    .click();
  await page.getByRole("menuitem", { name: "Đăng xuất", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Cần đăng nhập", exact: true }),
  ).toBeVisible();
});

test("HM2 tìm/rỗng/phân trang/chọn và dialog role có keyboard, focus, accessibility", async ({
  page,
}, info) => {
  await primary(page);
  await page
    .getByLabel("Tên hoặc email", { exact: true })
    .fill("khong-co-nguoi");
  await page
    .getByRole("button", { name: "Tìm người dùng", exact: true })
    .click();
  await expect(
    page.getByText("Không có kết quả phù hợp", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Người dùng được chọn", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("region", { name: "Phân công chiến dịch", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("navigation", {
      name: "Phân trang tìm tài khoản",
      exact: true,
    }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Đặt lại bộ lọc", exact: true })
    .click();
  const pagination = page.getByRole("navigation", {
    name: "Phân trang tìm tài khoản",
    exact: true,
  });
  await pagination.getByRole("button", { name: "Sau", exact: true }).click();
  await expect(pagination).toContainText("Trang 2/2");
  await choose(page, "coordinator@example.test", "Điều phối demo");
  await expect(
    page.getByRole("region", { name: "Phân công chiến dịch", exact: true }),
  ).toBeVisible();
  await openRole(page, "Điều phối viên chính");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Thay đổi áp dụng toàn hệ thống");
  await checkLayout(page);
  await axe(page);
  await page.screenshot({
    path: `test-results/hm2-dialog-${info.project.name}.png`,
    fullPage: true,
  });
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole("button", {
      name: "Đổi vai trò toàn hệ thống",
      exact: true,
    }),
  ).toBeFocused();
  await axe(page);
  await page.screenshot({
    path: `test-results/hm2-page-${info.project.name}.png`,
    fullPage: true,
  });
});

test("HM2 last PRIMARY bị khóa thao tác account nhưng được revoke phân công của chính mình", async ({
  page,
}) => {
  await primary(page);
  await choose(page, "primary@example.test", "ĐPV chính demo");
  await expect(
    page.getByRole("button", {
      name: "Đổi vai trò toàn hệ thống",
      exact: true,
    }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Tạm khóa tài khoản", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("button", {
      name: "Thu hồi phân công ĐPV chính demo",
      exact: true,
    })
    .click();
  await expect(page.getByRole("dialog")).toContainText(
    "Vai trò toàn hệ thống và phân công ở chiến dịch khác không đổi",
  );
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Tìm người dùng", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: "Thu hồi phân công ĐPV chính demo",
      exact: true,
    }),
  ).toHaveCount(0);
  const db = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    storageKey,
  );
  expect(
    db.accounts.find((item: { id: string }) => item.id === ids.primary),
  ).toMatchObject({ role: "PRIMARY_COORDINATOR", status: "ACTIVE" });
  expect(
    db.assignments.filter(
      (item: { campaignId: string }) => item.campaignId === ids.campaignB,
    ),
  ).toHaveLength(1);
});

test("HM2 đổi role không đổi assignment; giao/thu hồi không đổi role; reload giữ dữ liệu", async ({
  page,
}) => {
  await primary(page);
  await choose(page, "coordinator@example.test", "Điều phối demo");
  await openRole(page, "Điều phối viên chính");
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("region", { name: "Người dùng được chọn", exact: true }),
  ).toContainText("Điều phối viên chính");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Tìm người dùng", exact: true }),
  ).toBeVisible();
  await choose(page, "primary@example.test", "ĐPV chính demo");
  await select(
    page,
    "Chọn chiến dịch để giao phân công",
    "Tiếp sức mùa thi 2027",
  );
  await page
    .getByRole("button", { name: "Giao phân công", exact: true })
    .click();
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await select(page, "Chiến dịch", "Tiếp sức mùa thi 2027");
  await expect(
    page.getByRole("button", {
      name: "Thu hồi phân công ĐPV chính demo",
      exact: true,
    }),
  ).toBeVisible();
  // Tự giao phân công làm tải lại quyền; chọn lại tài khoản trước khi kiểm trùng.
  await choose(page, "primary@example.test", "ĐPV chính demo");
  await expect(
    page.getByRole("button", { name: "Giao phân công", exact: true }),
  ).toBeDisabled();
});

test("HM2 unknown sau commit giữ snapshot cũ, khóa đóng, đối soát rồi mới cập nhật", async ({
  page,
}) => {
  await primary(page);
  await choose(page, "coordinator@example.test", "Điều phối demo");
  await prepare(page, "Mất phản hồi sau cập nhật");
  await openRole(page, "Điều phối viên chính");
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Chưa rõ kết quả",
  );
  const selected = page.locator('section[aria-label="Người dùng được chọn"]');
  await expect(
    selected.getByText("Điều phối viên", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Quay lại", exact: true }),
  ).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    selected.getByText("Điều phối viên chính", { exact: true }),
  ).toBeVisible();
});

test("HM2 lỗi gửi, pending và từ chối không báo thành công sớm hoặc gửi key mới", async ({
  page,
}) => {
  await primary(page);
  await choose(page, "coordinator@example.test", "Điều phối demo");
  await prepare(page, "Lỗi mạng trước gửi");
  await page
    .getByRole("button", { name: "Tạm khóa tài khoản", exact: true })
    .click();
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Chưa gửi được",
  );
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Chưa rõ kết quả",
  );
  await page
    .getByRole("button", { name: "Gửi lại cùng thao tác", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("region", { name: "Người dùng được chọn", exact: true }),
  ).toContainText("Tài khoản tạm khóa");
  await prepare(page, "Đang xử lý, kiểm tra sau");
  await page
    .getByRole("button", { name: "Kích hoạt tài khoản", exact: true })
    .click();
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "đang được xử lý",
  );
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await prepare(page, "Từ chối quyền");
  await page
    .getByRole("button", { name: "Tạm khóa tài khoản", exact: true })
    .click();
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "bị từ chối",
  );
  await page
    .getByRole("button", { name: "Đóng và tải lại dữ liệu", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "Người dùng được chọn", exact: true }),
  ).toContainText("Tài khoản hoạt động");
});

test("HM2 capability giới hạn cùng role và lỗi tải có retry, đổi phiên gỡ dữ liệu private", async ({
  page,
}) => {
  await primary(page);
  await choose(page, "limited@example.test", "ĐPV chính giới hạn");
  await page
    .getByRole("button", { name: "Kích hoạt tài khoản", exact: true })
    .click();
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await select(page, "Phiên demo HM2", "ĐPV chính · Quyền giới hạn (mock)");
  await expect(
    page.getByRole("button", { name: "Tìm người dùng", exact: true }),
  ).toBeVisible();
  await choose(page, "coordinator@example.test", "Điều phối demo");
  await expect(
    page.getByRole("button", {
      name: "Đổi vai trò toàn hệ thống",
      exact: true,
    }),
  ).toBeDisabled();
  await page.getByRole("combobox", { name: "Chiến dịch", exact: true }).click();
  await expect(
    page.getByRole("option", { name: "Cần Giờ xanh 2027", exact: true }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Mô phỏng lỗi tải quyền", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText("Chưa tải được quyền");
  await expect(
    page.getByText("coordinator@example.test", { exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Thử lại", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Tìm người dùng", exact: true }),
  ).toBeVisible();
  await choose(page, "coordinator@example.test", "Điều phối demo");
  await select(page, "Phiên demo HM2", "Tình nguyện viên (mock)");
  await expect(
    page.getByRole("heading", { name: "Không đủ quyền truy cập", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("coordinator@example.test", { exact: true }),
  ).toHaveCount(0);
});

test("HM2 dữ liệu stale bị từ chối và đóng/tải lại, không áp dụng tự động", async ({
  page,
}) => {
  await primary(page);
  await choose(page, "coordinator@example.test", "Điều phối demo");
  await openRole(page, "Điều phối viên chính");
  // Snapshot thay đổi ở nguồn trong khi dialog đang mở; không gửi event giả để ép UI.
  await page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    if (raw) {
      const db = JSON.parse(raw);
      db.revision++;
      localStorage.setItem(key, JSON.stringify(db));
    }
  }, storageKey);
  // Seed chưa cần ghi storage trước command, nên tạo một thay đổi độc lập bằng command khác trước đó.
  const exists = await page.evaluate(
    (key) => Boolean(localStorage.getItem(key)),
    storageKey,
  );
  if (!exists) {
    await page.getByRole("button", { name: "Quay lại", exact: true }).click();
    await page
      .getByRole("button", {
        name: "Thu hồi phân công Điều phối demo",
        exact: true,
      })
      .click();
    await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await openRole(page, "Điều phối viên chính");
    await page.evaluate((key) => {
      const db = JSON.parse(localStorage.getItem(key)!);
      db.revision++;
      localStorage.setItem(key, JSON.stringify(db));
    }, storageKey);
  }
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Dữ liệu đã thay đổi",
  );
  await page
    .getByRole("button", { name: "Đóng và tải lại dữ liệu", exact: true })
    .click();
  await expect(
    page
      .getByRole("region", { name: "Người dùng được chọn", exact: true })
      .getByText("Điều phối viên", { exact: true }),
  ).toBeVisible();
});

test("HM2 unknown qua reload giữ key và đối soát receipt cũ", async ({
  page,
}) => {
  await primary(page);
  await choose(page, "coordinator@example.test", "Điều phối demo");
  await prepare(page, "Mất phản hồi sau cập nhật");
  await openRole(page, "Điều phối viên chính");
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Chưa rõ kết quả",
  );
  const original = await page.evaluate(
    (id) => sessionStorage.getItem(`mhx.hm2.operation.${id}`),
    ids.primary,
  );
  expect(original).not.toBeNull();
  await page.reload();
  await expect(
    page.getByRole("dialog", {
      name: "Kiểm tra thao tác trước đó",
      exact: true,
    }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      (id) => sessionStorage.getItem(`mhx.hm2.operation.${id}`),
      ids.primary,
    ),
  ).toBe(original);
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(
        (id) => sessionStorage.getItem(`mhx.hm2.operation.${id}`),
        ids.primary,
      ),
    )
    .toBeNull();
  await choose(page, "coordinator@example.test", "Điều phối demo");
  await expect(
    page.getByRole("region", { name: "Người dùng được chọn", exact: true }),
  ).toContainText("Điều phối viên chính");
});

test("HM2 tự đổi quyền bị unknown gỡ dữ liệu private rồi cho đối soát receipt riêng", async ({
  page,
}) => {
  await primary(page);
  await choose(page, "limited@example.test", "ĐPV chính giới hạn");
  await page
    .getByRole("button", { name: "Kích hoạt tài khoản", exact: true })
    .click();
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await choose(page, "primary@example.test", "ĐPV chính demo");
  await prepare(page, "Mất phản hồi sau cập nhật");
  await openRole(page, "Điều phối viên");
  await page.getByRole("button", { name: "Xác nhận", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Không đủ quyền truy cập", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("primary@example.test", { exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Kiểm tra thao tác trước đó", exact: true })
    .click();
  await expect
    .poll(() =>
      page.evaluate(
        (id) => sessionStorage.getItem(`mhx.hm2.operation.${id}`),
        ids.primary,
      ),
    )
    .toBeNull();
  await expect(
    page.getByRole("button", { name: "Tìm người dùng", exact: true }),
  ).toHaveCount(0);
});
