import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const browserErrors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  browserErrors.set(page, errors);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
});
test.afterEach(async ({ page }) => {
  expect(
    browserErrors.get(page),
    "Lỗi JavaScript/React trên trình duyệt",
  ).toEqual([]);
});

const canGio = "/chien-dich/can-gio";
const grid = (page: Page) => page.getByTestId("campaign-grid");
const query = (page: Page) =>
  page.getByRole("searchbox", {
    name: "Tên chiến dịch hoặc địa điểm",
    exact: true,
  });
const shift = (page: Page, id: string) =>
  page.locator(`[data-shift-id="${id}"]`);
async function controls(page: Page) {
  const area = page.getByTestId("hm5-preview-controls");
  if ((await area.getAttribute("open")) === null)
    await area.locator("summary").click();
  return area;
}
async function choose(page: Page, label: string, option: string) {
  await (
    await controls(page)
  )
    .getByRole("combobox", { name: label, exact: true })
    .click();
  await page.getByRole("option", { name: option, exact: true }).click();
}
async function noOverflow(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
async function loadImages(page: Page) {
  for (const img of await page.getByRole("img").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        img.evaluate(
          (element: HTMLImageElement) =>
            element.complete && element.naturalWidth > 0,
        ),
      )
      .toBe(true);
  }
  await page.evaluate(() => scrollTo(0, 0));
}
async function headerNavigate(page: Page, label: string) {
  const banner = page.getByRole("banner");
  if (page.viewportSize()!.width >= 1024)
    await banner.getByRole("link", { name: label, exact: true }).click();
  else {
    await banner
      .getByRole("button", { name: /^(Mở menu|Tài khoản N02-C Demo)$/ })
      .click();
    await page.getByRole("menuitem", { name: label, exact: true }).click();
  }
}

test("HM5 Trang chủ đúng ảnh desktop/mobile, 2 featured và footer thật", async ({
  page,
}, info) => {
  await page.goto("/");
  await expect(
    page.getByText("2 chiến dịch nổi bật trong 3 chiến dịch đang mở đăng ký.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(grid(page).getByRole("article")).toHaveCount(2);
  await expect(grid(page).getByRole("heading")).toHaveText([
    "Cần Giờ xanh 2027",
    "Tiếp sức mùa thi 2027",
  ]);
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveCSS(
    "font-size",
    info.project.name === "desktop" ? "56px" : "38px",
  );
  await loadImages(page);
  const image = page.getByRole("img", {
    name: "Sinh viên tình nguyện trồng cây bên bờ sông",
    exact: true,
  });
  expect(
    await image.evaluate((element: HTMLImageElement) => element.currentSrc),
  ).toContain(
    page.viewportSize()!.width >= 768
      ? "home-hero-desktop"
      : "home-hero-mobile",
  );
  await expect(
    page
      .getByRole("contentinfo")
      .getByRole("link", { name: "Hướng dẫn đăng ký", exact: true }),
  ).toHaveAttribute("href", "/#huong-dan-tham-gia");
  await expect(
    page
      .getByRole("contentinfo")
      .getByRole("link", { name: "Điều khoản sử dụng", exact: true }),
  ).toHaveCount(0);
  await noOverflow(page);
  await page.screenshot({
    path: info.outputPath("hm5-home.png"),
    fullPage: true,
  });
  await grid(page)
    .getByRole("link", {
      name: "Xem chi tiết Tiếp sức mùa thi 2027",
      exact: true,
    })
    .click();
  await expect(page).toHaveURL("/chien-dich/mua-thi");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Tiếp sức mùa thi 2027",
  );
});
test("HM5 tìm từ Trang chủ giữ từ khóa/ngày khi Back và reload", async ({
  page,
}) => {
  await page.goto("/");
  await query(page).fill("can gio");
  await page.getByRole("button", { name: /^Khoảng ngày:/ }).click();
  await page.getByLabel("Từ ngày", { exact: true }).fill("2027-07-01");
  await page.getByLabel("Đến ngày", { exact: true }).fill("2027-07-10");
  await page.getByRole("button", { name: "Áp dụng", exact: true }).click();
  await page
    .getByRole("button", { name: "Tìm chiến dịch", exact: true })
    .click();
  await expect(
    page.getByText("1 chiến dịch phù hợp", { exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/q=can\+gio.*from=2027-07-01.*to=2027-07-10/);
  await page.goBack();
  await expect(page).toHaveURL(/\/\?q=/);
  await expect(query(page)).toHaveValue("can gio");
  await page.reload();
  await expect(query(page)).toHaveValue("can gio");
  await expect(
    page.getByRole("button", { name: /^Khoảng ngày:/ }),
  ).toContainText("01/07/2027 – 10/07/2027");
});
test("HM5 listing sort theo ngày, available và quay lại giữ bộ lọc", async ({
  page,
}, info) => {
  await page.goto("/chien-dich");
  await expect(grid(page).getByRole("heading")).toHaveText([
    "Tiếp sức mùa thi 2027",
    "Cần Giờ xanh 2027",
    "Kết nối tri thức Bến Tre",
  ]);
  await loadImages(page);
  await noOverflow(page);
  await page.screenshot({
    path: info.outputPath("hm5-list-all.png"),
    fullPage: true,
  });
  await page
    .getByRole("combobox", { name: "Sắp xếp chiến dịch", exact: true })
    .click();
  await page
    .getByRole("option", { name: "Ngày bắt đầu: Muộn nhất", exact: true })
    .click();
  await expect(grid(page).getByRole("heading").first()).toHaveText(
    "Kết nối tri thức Bến Tre",
  );
  await page
    .getByRole("checkbox", { name: "Còn chỗ, còn hạn", exact: true })
    .check();
  await page.getByRole("button", { name: "Tìm kiếm", exact: true }).click();
  await expect(
    page.getByText("2 chiến dịch phù hợp", { exact: true }),
  ).toBeVisible();
  await expect(grid(page).getByRole("heading")).toHaveText([
    "Cần Giờ xanh 2027",
    "Tiếp sức mùa thi 2027",
  ]);
  await query(page).fill("THU DUC");
  await page.getByRole("button", { name: "Tìm kiếm", exact: true }).click();
  await expect(
    page.getByText("1 chiến dịch phù hợp", { exact: true }),
  ).toBeVisible();
  await grid(page)
    .getByRole("link", {
      name: "Xem chi tiết Tiếp sức mùa thi 2027",
      exact: true,
    })
    .click();
  await page
    .getByRole("link", { name: "Quay lại kết quả tìm kiếm", exact: true })
    .click();
  await expect(query(page)).toHaveValue("THU DUC");
  await expect(
    page.getByRole("checkbox", { name: "Còn chỗ, còn hạn", exact: true }),
  ).toBeChecked();
  await expect(grid(page).getByRole("heading")).toHaveText([
    "Tiếp sức mùa thi 2027",
  ]);
  await noOverflow(page);
  await loadImages(page);
  await page.screenshot({
    path: info.outputPath("hm5-list.png"),
    fullPage: true,
  });
});
test("HM5 ngày sai, no-results và network error là các trạng thái riêng", async ({
  page,
}) => {
  await page.goto("/chien-dich");
  await page.getByRole("button", { name: /^Khoảng ngày:/ }).click();
  await page.getByLabel("Từ ngày", { exact: true }).fill("2027-07-31");
  await page.getByLabel("Đến ngày", { exact: true }).fill("2027-07-01");
  await page.getByRole("button", { name: "Áp dụng", exact: true }).click();
  await page.getByRole("button", { name: "Tìm kiếm", exact: true }).click();
  await expect(
    page.getByText("Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.", {
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Xóa ngày", exact: true }).click();
  await page.getByRole("button", { name: "Áp dụng", exact: true }).click();
  await query(page).fill("khong ton tai");
  await page.getByRole("button", { name: "Tìm kiếm", exact: true }).click();
  await expect(
    page.getByText("Không có kết quả phù hợp", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Đặt lại bộ lọc", exact: true })
    .first()
    .click();
  await query(page).fill("can gio");
  await page.getByRole("button", { name: "Tìm kiếm", exact: true }).click();
  await expect(
    page.getByText("1 chiến dịch phù hợp", { exact: true }),
  ).toBeVisible();
  await (
    await controls(page)
  )
    .getByRole("button", { name: "Giả lập lỗi tải", exact: true })
    .click();
  await expect(
    page.getByText("Chưa tải được dữ liệu", { exact: true }),
  ).toBeVisible();
  await expect(query(page)).toHaveValue("can gio");
  await expect(
    page.getByText("0 chiến dịch phù hợp", { exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Thử lại", exact: true }).click();
  await expect(
    page.getByText("1 chiến dịch phù hợp", { exact: true }),
  ).toBeVisible();
});
test("HM5 phân trang dùng tổng dữ liệu, history và trang ngoài phạm vi", async ({
  page,
}) => {
  await page.goto("/chien-dich");
  await choose(page, "Kịch bản catalog", "Dữ liệu kiểm phân trang");
  await expect(
    page.getByText("7 chiến dịch phù hợp", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sau", exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(grid(page).getByRole("article")).toHaveCount(3);
  await page.getByRole("button", { name: "Sau", exact: true }).click();
  await expect(page).toHaveURL(/page=3/);
  await expect(grid(page).getByRole("article")).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: "Sau", exact: true }),
  ).toBeDisabled();
  await page.goBack();
  await expect(page).toHaveURL(/page=2/);
  await page.goForward();
  await expect(page).toHaveURL(/page=3/);
  await page.goto("/chien-dich?page=999");
  await expect(
    page.getByText("3 chiến dịch phù hợp", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Trang này không còn kết quả.", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Chưa có dữ liệu", { exact: true })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Về trang đầu", exact: true }).click();
  await expect(grid(page).getByRole("article")).toHaveCount(3);
});
test("HM5 chi tiết 8 ca/5 còn chỗ, lọc hoạt động và ca bị chặn", async ({
  page,
}, info) => {
  await page.goto(canGio);
  await expect(
    page.getByRole("status").filter({ hasText: "8 ca · 5 ca còn chỗ" }),
  ).toBeVisible();
  await expect(page.locator("[data-shift-id]")).toHaveCount(8);
  await expect(shift(page, "son-lop").getByRole("button")).toBeDisabled();
  await expect(shift(page, "khao-sat").getByRole("button")).toBeDisabled();
  await expect(shift(page, "trong-cay").getByRole("button")).toBeDisabled();
  await page
    .getByRole("button", { name: "Xem ca tình nguyện", exact: true })
    .click();
  await expect(page.locator("#campaign-shifts")).toBeFocused();
  await page
    .getByRole("group", { name: "Lọc hoạt động", exact: true })
    .getByRole("button", { name: "Giáo dục", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "3 ca · 2 ca còn chỗ" }),
  ).toBeVisible();
  await expect(shift(page, "bo-song-sang")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Tất cả hoạt động", exact: true })
    .click();
  await expect(shift(page, "bo-song-chieu")).toBeVisible();
  await loadImages(page);
  await noOverflow(page);
  await page.screenshot({
    path: info.outputPath("hm5-detail.png"),
    fullPage: true,
  });
});
test("HM5 khách chọn đúng ca trùng tên, giữ context khi reload Auth, chưa gửi đăng ký", async ({
  page,
}) => {
  const mutations: string[] = [];
  page.on("request", (request) => {
    if (!["GET", "HEAD"].includes(request.method()))
      mutations.push(request.url());
  });
  await page.goto(canGio);
  await shift(page, "bo-song-chieu")
    .getByRole("button", {
      name: "Đăng nhập để đăng ký – Làm sạch bờ sông",
      exact: true,
    })
    .click();
  await expect(page).toHaveURL(/dang-nhap\?returnTo=/);
  expect(new URL(page.url()).searchParams.get("returnTo")).toBe(
    "/chien-dich/can-gio/ca/bo-song-chieu/dang-ky",
  );
  await expect(
    page.getByRole("complementary", {
      name: "Ca đã chọn từ tra cứu",
      exact: true,
    }),
  ).toContainText("bo-song-chieu");
  await page.reload();
  await expect(page.getByText(/Chưa giữ chỗ hoặc gửi đăng ký/)).toBeVisible();
  await page
    .getByRole("link", { name: "Quay lại ca đã chọn", exact: true })
    .click();
  await expect(page).toHaveURL(`${canGio}#ca-bo-song-chieu`);
  await expect(shift(page, "bo-song-chieu")).toBeFocused();
  expect(mutations).toEqual([]);
  await expect(
    shift(page, "bo-song-chieu").getByText("Còn 8 chỗ · Tổng 30 chỗ", {
      exact: true,
    }),
  ).toBeVisible();
});
test("HM5 tài khoản demo chọn ca qua callback; lỗi bàn giao không đổi chỗ", async ({
  page,
}) => {
  await page.goto(canGio);
  await choose(page, "Bối cảnh tài khoản", "Tình nguyện viên");
  await (
    await controls(page)
  )
    .getByRole("button", { name: "Lỗi lần chọn ca tiếp", exact: true })
    .click();
  await shift(page, "bo-song-sang")
    .getByRole("button", { name: "Chọn ca – Làm sạch bờ sông", exact: true })
    .dblclick({ delay: 20 });
  await expect(page.getByRole("alert")).toContainText(
    "Chưa chuyển được sang bước đăng ký",
  );
  await expect(page).toHaveURL(canGio);
  await expect(
    shift(page, "bo-song-sang").getByText("Còn 12 chỗ · Tổng 40 chỗ", {
      exact: true,
    }),
  ).toBeVisible();
  await shift(page, "bo-song-sang")
    .getByRole("button", { name: "Chọn ca – Làm sạch bờ sông", exact: true })
    .click();
  await expect(page).toHaveURL("/chien-dich/can-gio/ca/bo-song-sang/dang-ky");
  await expect(
    page.getByRole("heading", { name: "Xác nhận đăng ký ca", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("complementary", {
      name: "Ca đã chọn từ tra cứu",
      exact: true,
    }),
  ).toContainText("bo-song-sang");
  await expect(
    page.getByRole("button", { name: "Xác nhận", exact: true }),
  ).toHaveCount(0);
});
test("HM5 header giữ active/menu điều phối qua các trang, checking chặn chọn ca", async ({
  page,
}) => {
  await page.goto(canGio);
  await choose(page, "Bối cảnh tài khoản", "Điều phối viên chính");
  await headerNavigate(page, "Trang chủ");
  await headerNavigate(page, "Chiến dịch");
  await expect(
    page.getByRole("button", { name: "Tài khoản N02-C Demo", exact: true }),
  ).toContainText("Điều phối viên chính");
  if (page.viewportSize()!.width >= 1024)
    await expect(
      page
        .getByRole("banner")
        .getByRole("link", { name: "Chiến dịch", exact: true }),
    ).toHaveAttribute("aria-current", "page");
  await headerNavigate(page, "Chiến dịch quản lý");
  await expect(page).toHaveURL("/dieu-phoi/chien-dich");
  await page.goBack();
  await grid(page)
    .getByRole("link", { name: "Xem chi tiết Cần Giờ xanh 2027", exact: true })
    .click();
  await choose(page, "Bối cảnh tài khoản", "Đang kiểm tra phiên");
  await expect(shift(page, "bo-song-sang").getByRole("button")).toBeDisabled();
  await choose(page, "Bối cảnh tài khoản", "Phiên hết hạn");
  await expect(
    page.getByRole("button", { name: "Tài khoản N02-C Demo", exact: true }),
  ).toHaveCount(0);
  await expect(
    shift(page, "bo-song-sang").getByRole("button", {
      name: "Đăng nhập để đăng ký – Làm sạch bờ sông",
      exact: true,
    }),
  ).toBeEnabled();
});
test("HM5 không lấy campaign đầu cho ID sai/nháp; link cũ có trạng thái riêng", async ({
  page,
}) => {
  for (const id of ["khong-ton-tai", "tra-vinh"]) {
    await page.goto(`/chien-dich/${id}`);
    await expect(
      page.getByRole("heading", {
        name: "Không tìm thấy chiến dịch",
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.locator("[data-shift-id]")).toHaveCount(0);
  }
  await page.goto("/chien-dich/an-giang");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Cầu nối xanh An Giang",
  );
  await expect(
    page
      .getByRole("main")
      .getByText("Đã đóng đăng ký", { exact: true })
      .first(),
  ).toBeVisible();
  await page.goto("/chien-dich/da-nang");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Biển xanh Đà Nẵng",
  );
  await page.goto("/chien-dich");
  await expect(grid(page).getByRole("article")).toHaveCount(3);
  await expect(
    grid(page).getByText("Cầu nối xanh An Giang", { exact: true }),
  ).toHaveCount(0);
});
test("HM5 thiếu ảnh/nội dung/ca và catalog trống không giả lỗi mạng", async ({
  page,
}) => {
  await page.goto(canGio);
  await choose(page, "Kịch bản catalog", "Thiếu ảnh/nội dung/ca");
  await expect(
    page.getByRole("heading", { name: "Giới thiệu chiến dịch", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("main").getByRole("img")).toHaveCount(0);
  await expect(
    page.getByText("Chưa có dữ liệu", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Một mùa hè ở Cần Giờ", exact: true }),
  ).toHaveCount(0);
  await headerNavigate(page, "Chiến dịch");
  await choose(page, "Kịch bản catalog", "Catalog trống");
  await expect(
    page.getByText("Chưa có dữ liệu", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Chưa tải được dữ liệu", { exact: true }),
  ).toHaveCount(0);
});
test("HM5 bàn phím/date popover/Escape và axe Home/Detail", async ({
  page,
}) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: /^Khoảng ngày:/ });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Từ ngày", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(
    page.getByText("2 chiến dịch nổi bật trong 3 chiến dịch đang mở đăng ký.", {
      exact: true,
    }),
  ).toBeVisible();
  const homeAudit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(homeAudit.violations).toEqual([]);
  await page.goto(canGio);
  await expect(page.locator("[data-shift-id]")).toHaveCount(8);
  const detailAudit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(detailAudit.violations).toEqual([]);
  await noOverflow(page);
});
