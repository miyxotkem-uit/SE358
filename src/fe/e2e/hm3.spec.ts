import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const root = "/dieu-phoi/chien-dich";
// Chạy router thật và composition demo dev; không giả Auth/guard production.
const main = (page: Page) => page.getByRole("main");
async function controls(page: Page) {
  const details = page.getByTestId("hm3-preview-controls");
  if (
    !(await details.getAttribute("open")) &&
    (await details.getAttribute("open")) !== ""
  )
    await details.locator("summary").click();
  return details;
}
async function scenario(page: Page, label: string) {
  const area = await controls(page);
  await area.getByRole("combobox", { name: "Bối cảnh kiểm thử" }).click();
  await page.getByRole("option", { name: label, exact: true }).click();
}
async function createFields(page: Page, suffix: string) {
  await page
    .getByLabel("Mã chiến dịch", { exact: false })
    .fill(`DEMO${suffix}`);
  await page
    .getByLabel("Tên chiến dịch", { exact: false })
    .fill(`Chiến dịch ${suffix}`);
}
async function noOverflow(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
async function headerNavigate(page: Page, name: string) {
  if (page.viewportSize()!.width >= 1024) {
    await page
      .getByRole("banner")
      .getByRole("link", { name, exact: true })
      .click();
  } else {
    const menuBtn = page
      .getByRole("banner")
      .getByRole("button", { name: "Mở menu" });
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
    }
    const item = page
      .getByRole("banner")
      .getByRole("link", { name, exact: true })
      .or(page.getByRole("menuitem", { name, exact: true }))
      .first();
    await item.click();
  }
}

test("chuyển Trang chủ/Chiến dịch giữ tài khoản demo, vai trò và dữ liệu HM3 đã lưu", async ({
  page,
}) => {
  await page.goto(root);
  await scenario(page, "ĐPV chính – cùng phạm vi được cấp");
  await page.getByRole("link", { name: "Tạo chiến dịch", exact: true }).click();
  await createFields(page, "PERSIST");
  await page.getByRole("button", { name: "Lưu nháp", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã lưu nháp chiến dịch." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Hoạt động", exact: true }).click();
  await page.getByRole("link", { name: "Tạo hoạt động", exact: true }).click();
  await page
    .getByLabel("Tên hoạt động", { exact: false })
    .fill("Hoạt động giữ lại");
  await page
    .getByRole("button", { name: "Tạo hoạt động", exact: true })
    .click();
  await expect(
    page.getByText("Đã tạo hoạt động.", { exact: true }),
  ).toBeVisible();

  await headerNavigate(page, "Trang chủ");
  await expect(page).toHaveURL("/");
  await headerNavigate(page, "Chiến dịch");
  await expect(page).toHaveURL("/chien-dich");
  await page.goBack();
  await expect(page).toHaveURL("/");
  await page.goForward();
  await expect(page).toHaveURL("/chien-dich");
  const account = page.getByRole("button", {
    name: "Tài khoản N02-C Demo",
    exact: true,
  });
  if (page.viewportSize()!.width >= 640) {
    await expect(
      account.getByText("Điều phối viên chính", { exact: true }),
    ).toBeVisible();
  }
  await expect(
    page
      .getByRole("banner")
      .getByRole("link", { name: "Đăng nhập", exact: true }),
  ).toHaveCount(0);
  await headerNavigate(page, "Chiến dịch quản lý");
  await expect(
    page.getByRole("heading", { name: "Chiến dịch quản lý", exact: true }),
  ).toBeVisible();
  await expect(
    (await controls(page)).getByRole("combobox", { name: "Bối cảnh kiểm thử" }),
  ).toHaveText("ĐPV chính – cùng phạm vi được cấp");
  await page.getByRole("searchbox", { name: "Tìm chiến dịch" }).fill("PERSIST");
  await expect(page.getByText("Có 1 chiến dịch phù hợp")).toBeVisible();
  await page
    .getByRole("link", { name: "Thông tin Chiến dịch PERSIST", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: "Chỉnh sửa thông tin", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Hoạt động", exact: true }).click();
  await expect(
    main(page)
      .getByText("Hoạt động giữ lại", { exact: true })
      .filter({ visible: true }),
  ).toBeVisible();
  await noOverflow(page);
});

test("chuyển public không khôi phục quyền tạo, quyền ngoài phạm vi hoặc phiên hết hạn", async ({
  page,
}) => {
  await page.goto(root);
  await scenario(page, "Chỉ được giao Trà Vinh");
  await headerNavigate(page, "Trang chủ");
  await headerNavigate(page, "Chiến dịch");
  await headerNavigate(page, "Chiến dịch được giao");
  await expect(page.getByText("Có 1 chiến dịch phù hợp")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Cần Giờ xanh", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Tạo chiến dịch", exact: true }),
  ).toHaveCount(0);
  await scenario(page, "Chỉ được xem");
  await headerNavigate(page, "Trang chủ");
  await headerNavigate(page, "Chiến dịch được giao");
  await expect(
    page.getByRole("link", { name: "Tạo chiến dịch", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("link", { name: "Thông tin Cần Giờ xanh", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: "Chỉnh sửa thông tin", exact: true }),
  ).toHaveCount(0);
  await scenario(page, "Phiên hết hạn");
  await headerNavigate(page, "Trang chủ");
  await expect(
    page
      .getByRole("banner")
      .getByRole("button", { name: "Tài khoản N02-C Demo", exact: true }),
  ).toHaveCount(0);
  await headerNavigate(page, "Chiến dịch");
  await headerNavigate(page, "Chiến dịch được giao");
  await expect(
    page.getByText("Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole("definition")).toHaveCount(0);
  await expect(
    (await controls(page)).getByRole("combobox", { name: "Bối cảnh kiểm thử" }),
  ).toHaveText("Phiên hết hạn");
});

test("M01 lọc/phân trang, Thông tin đúng chiến dịch, quay lại giữ bộ lọc", async ({
  page,
}, info) => {
  await page.goto(root);
  await expect(
    page.getByRole("heading", { name: "Chiến dịch được giao", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Có 4 chiến dịch phù hợp")).toBeVisible();
  await page.getByRole("button", { name: "Sau", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Sắc xanh Bến Tre", exact: true }),
  ).toBeVisible();
  await page.getByRole("searchbox", { name: "Tìm chiến dịch" }).fill("can gio");
  await expect(page).not.toHaveURL(/page=2/);
  await expect(page.getByText("Có 1 chiến dịch phù hợp")).toBeVisible();
  await page
    .getByRole("link", { name: "Thông tin Cần Giờ xanh", exact: true })
    .click();
  await expect(page).toHaveURL(`${root}/can-gio`);
  await expect(
    page.getByRole("heading", { name: "Thông tin chiến dịch", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("definition").filter({ hasText: "CG2027" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Tạo chiến dịch", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("link", { name: "Quay lại danh sách", exact: true })
    .click();
  await expect(
    page.getByRole("searchbox", { name: "Tìm chiến dịch" }),
  ).toHaveValue("can gio");
  await page
    .getByRole("searchbox", { name: "Tìm chiến dịch" })
    .fill("khong ton tai");
  await expect(
    page.getByText("Không có kết quả phù hợp", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Đặt lại bộ lọc", exact: true })
    .first()
    .click();
  await expect(page.getByText("Có 4 chiến dịch phù hợp")).toBeVisible();
  await page.getByRole("combobox", { name: "Trạng thái", exact: true }).click();
  await page.getByRole("option", { name: "Nháp", exact: true }).click();
  await expect(page.getByText("Có 1 chiến dịch phù hợp")).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Mùa hè yêu thương tại Trà Vinh",
      exact: true,
    }),
  ).toBeVisible();
  await noOverflow(page);
  await page.screenshot({
    path: info.outputPath("hm3-list.png"),
    fullPage: true,
  });
});

test("M02 tạo nháp tối thiểu, không công bố; M03 tạo/sửa đúng hoạt động", async ({
  page,
}) => {
  await page.goto(`${root}/tao-moi`);
  await page.getByRole("button", { name: "Lưu nháp", exact: true }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Nhập tên chiến dịch." }),
  ).toBeVisible();
  await createFields(page, "2027");
  await page
    .getByRole("button", { name: "Lưu nháp", exact: true })
    .dblclick({ delay: 20 });
  await expect(
    page.getByRole("status").filter({ hasText: "Đã lưu nháp chiến dịch." }),
  ).toBeVisible();
  await expect(page.getByText("Nháp", { exact: true })).toBeVisible();
  await expect(page.getByText("Đã công bố", { exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Hoạt động", exact: true }).click();
  await expect(
    page.getByText("Chưa có dữ liệu", { exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Tạo hoạt động", exact: true }).click();
  await page
    .getByLabel("Tên hoạt động", { exact: false })
    .fill("Sinh hoạt cộng đồng");
  await page
    .getByRole("button", { name: "Tạo hoạt động", exact: true })
    .click();
  await expect(
    page.getByText("Đã tạo hoạt động.", { exact: true }),
  ).toBeVisible();
  await expect(
    main(page)
      .getByText("Sinh hoạt cộng đồng", { exact: true })
      .filter({ visible: true }),
  ).toBeVisible();
  await main(page)
    .getByRole("link", { name: "Chỉnh sửa", exact: true })
    .filter({ visible: true })
    .click();
  await expect(page.getByLabel("Tên hoạt động", { exact: false })).toHaveValue(
    "Sinh hoạt cộng đồng",
  );
  await page
    .getByLabel("Mô tả hoạt động", { exact: true })
    .fill("Nội dung đã bổ sung");
  await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
  await expect(
    page.getByText("Đã lưu thay đổi hoạt động.", { exact: true }),
  ).toBeVisible();
  await expect(
    main(page)
      .getByText("Nội dung đã bổ sung", { exact: true })
      .filter({ visible: true }),
  ).toBeVisible();
});

test("M02 giữ trạng thái đã công bố và chỉ khóa ngày/địa điểm sau hạn 48 giờ", async ({
  page,
}, info) => {
  await page.goto(`${root}/mua-thi/chinh-sua`);
  await expect(page.getByLabel("Ngày bắt đầu", { exact: true })).toBeDisabled();
  await expect(
    page.getByLabel("Ngày kết thúc", { exact: true }),
  ).toBeDisabled();
  await expect(page.getByLabel("Địa điểm", { exact: true })).toBeDisabled();
  await expect(
    page.getByLabel("Tên chiến dịch", { exact: false }),
  ).toBeEnabled();
  await page
    .getByLabel("Mô tả chiến dịch", { exact: true })
    .fill("Mô tả cập nhật sau hạn sửa thời gian");
  await noOverflow(page);
  await page.screenshot({
    path: info.outputPath("hm3-edit-cutoff.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Trạng thái chiến dịch được giữ nguyên." }),
  ).toBeVisible();
  await expect(page.getByText("Đã công bố", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Mô tả cập nhật sau hạn sửa thời gian", { exact: true }),
  ).toBeVisible();
});

test("M02 cảnh báo rời form bằng link, Back và reload; Escape giữ dữ liệu", async ({
  page,
}) => {
  await page.goto(root);
  await page.getByRole("link", { name: "Tạo chiến dịch", exact: true }).click();
  await createFields(page, "DIRTY");
  await page.getByRole("link", { name: /Quay lại danh sách/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Bỏ thay đổi chưa lưu?");
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("Tên chiến dịch", { exact: false })).toHaveValue(
    "Chiến dịch DIRTY",
  );
  await page.goBack();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("button", { name: "Tiếp tục chỉnh sửa", exact: true })
    .click();
  await expect(page).toHaveURL(`${root}/tao-moi`);
  const dialogPromise = page.waitForEvent("dialog", { timeout: 7000 });
  const reload = page.evaluate(() => window.location.reload());
  const dialog = await dialogPromise;
  expect(dialog.type()).toBe("beforeunload");
  await dialog.dismiss();
  await reload.catch(() => {});
  await expect(page.getByLabel("Tên chiến dịch", { exact: false })).toHaveValue(
    "Chiến dịch DIRTY",
  );
  await page.getByRole("button", { name: "Hủy thay đổi", exact: true }).click();
  await page.getByRole("button", { name: "Bỏ thay đổi", exact: true }).click();
  await expect(page).toHaveURL(root);
});

test("M02 stale giữ input, tải bản mới cần xác nhận và không đổi sang tạo", async ({
  page,
}) => {
  await page.goto(`${root}/tra-vinh/chinh-sua`);
  await page
    .getByLabel("Tên chiến dịch", { exact: false })
    .fill("Tên đang soạn");
  const area = await controls(page);
  await area
    .getByRole("button", { name: "Mô phỏng xung đột", exact: true })
    .click();
  await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Chiến dịch đã được cập nhật ở nơi khác",
  );
  await expect(page.getByLabel("Tên chiến dịch", { exact: false })).toHaveValue(
    "Tên đang soạn",
  );
  await page.getByRole("button", { name: "Tải bản mới", exact: true }).click();
  await page.getByRole("button", { name: "Quay lại", exact: true }).click();
  await expect(page.getByLabel("Tên chiến dịch", { exact: false })).toHaveValue(
    "Tên đang soạn",
  );
  await page.getByRole("button", { name: "Tải bản mới", exact: true }).click();
  await page
    .getByRole("button", { name: "Tải lại dữ liệu", exact: true })
    .click();
  await expect(page.getByLabel("Tên chiến dịch", { exact: false })).toHaveValue(
    "Chiến dịch cập nhật từ phiên khác",
  );
  await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Chiến dịch vẫn ở trạng thái Nháp." }),
  ).toBeVisible();
});

test("unknown-after kiểm receipt một lần; rejected/unknown-before giữ dữ liệu để sửa", async ({
  page,
}) => {
  await page.goto(`${root}/tao-moi`);
  await createFields(page, "UNKNOWN");
  const area = await controls(page);
  await area
    .getByRole("button", { name: "Unknown sau lưu", exact: true })
    .click();
  await page.getByRole("button", { name: "Lưu nháp", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Chưa xác định được kết quả lưu",
  );
  await expect(
    page.getByRole("button", { name: "Lưu nháp", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã lưu nháp chiến dịch." }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Quay lại danh sách", exact: true })
    .click();
  await expect(page.getByText("Có 5 chiến dịch phù hợp")).toBeVisible();
  await page.getByRole("link", { name: "Tạo chiến dịch", exact: true }).click();
  await createFields(page, "REJECT");
  await (
    await controls(page)
  )
    .getByRole("button", { name: "Unknown trước lưu", exact: true })
    .click();
  await page.getByRole("button", { name: "Lưu nháp", exact: true }).click();
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText("Thay đổi chưa được lưu");
  await expect(page.getByLabel("Tên chiến dịch", { exact: false })).toHaveValue(
    "Chiến dịch REJECT",
  );
  await expect(
    page.getByRole("button", { name: "Lưu nháp", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Lưu nháp", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã lưu nháp chiến dịch." }),
  ).toBeVisible();
});

test("scope, chỉ xem, hết phiên và retry không làm lộ dữ liệu ngoài quyền", async ({
  page,
}, info) => {
  await page.goto(root);
  await scenario(page, "ĐPV chính – cùng phạm vi được cấp");
  await expect(
    page.getByRole("heading", { name: "Chiến dịch quản lý", exact: true }),
  ).toBeVisible();
  const mobile = info.project.name !== "desktop";
  if (mobile) {
    const menuBtn = page.getByRole("banner").getByRole("button", { name: "Mở menu" });
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
    }
  }
  await expect(
    page.getByRole("link", {
      name: "Quản trị điều phối",
      exact: true,
    }),
  ).toBeVisible();
  if (mobile) await page.keyboard.press("Escape");
  await scenario(page, "Chỉ được giao Trà Vinh");
  await expect(page.getByText("Có 1 chiến dịch phù hợp")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Tạo chiến dịch", exact: true }),
  ).toHaveCount(0);
  await scenario(page, "Chỉ được xem");
  await page
    .getByRole("link", { name: "Thông tin Cần Giờ xanh", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: "Chỉnh sửa thông tin", exact: true }),
  ).toHaveCount(0);
  await scenario(page, "Phiên hết hạn");
  await expect(
    page.getByText("Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole("definition")).toHaveCount(0);
  await scenario(page, "ĐPV có quyền tạo và sửa");
  await page
    .getByRole("link", { name: "Quay lại danh sách", exact: true })
    .click();
  await expect(page.getByText("Có 4 chiến dịch phù hợp")).toBeVisible();
  await (
    await controls(page)
  )
    .getByRole("button", { name: "Lỗi lần tải tiếp", exact: true })
    .click();
  await page.getByRole("searchbox", { name: "Tìm chiến dịch" }).fill("can gio");
  await expect(
    page.getByText("Chưa tải được dữ liệu", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Thử lại", exact: true }).click();
  await expect(page.getByText("Có 1 chiến dịch phù hợp")).toBeVisible();
});

test("M03 đúng campaign, không thấy activity lạ; form dùng bàn phím và axe", async ({
  page,
}, info) => {
  await page.goto(`${root}/can-gio/hoat-dong`);
  await expect(
    page
      .getByText("Làm sạch bờ biển", { exact: true })
      .filter({ visible: true }),
  ).toBeVisible();
  await expect(page.getByText("Lớp học mùa hè", { exact: true })).toHaveCount(
    0,
  );
  await page.screenshot({
    path: info.outputPath("hm3-activities.png"),
    fullPage: true,
  });
  await page.getByRole("link", { name: "Tạo hoạt động", exact: true }).click();
  await page.getByLabel("Tên hoạt động", { exact: false }).focus();
  await page.keyboard.type("Hoat dong ban phim");
  await page.keyboard.press("Tab");
  await expect(
    page.getByLabel("Mô tả hoạt động", { exact: true }),
  ).toBeFocused();
  await noOverflow(page);
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(axe.violations).toEqual([]);
  await page.screenshot({
    path: info.outputPath("hm3-activity-form.png"),
    fullPage: true,
  });
});

test("SC-08 AC02 đồng bộ trạng thái sẵn sàng và ca đã kết thúc giữa HM3 và HM4 Xem trước & công bố", async ({
  page,
}) => {
  await page.goto(`${root}/tra-vinh`);
  await expect(page.getByText("1 hoạt động · 1 ca tình nguyện")).toBeVisible();
  await expect(
    page.getByText("Đã có 1 ca tình nguyện", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Sẵn sàng công bố", { exact: true })).toBeVisible();
  await page
    .getByRole("link", { name: "Xem trước & công bố", exact: true })
    .click();
  await expect(page).toHaveURL(`${root}/tra-vinh/cong-bo`);
  await expect(
    page.getByRole("heading", { name: "Sẵn sàng công bố", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Công bố chiến dịch", exact: true }),
  ).toBeEnabled();

  await page.goto(`${root}/tao-moi`);
  await createFields(page, "SC08END");
  await page
    .getByLabel("Mô tả chiến dịch", { exact: true })
    .fill("Mô tả đầy đủ để kiểm tra điều kiện ca kết thúc");
  await page.getByLabel("Ngày bắt đầu", { exact: true }).fill("2027-06-10");
  await page.getByLabel("Ngày kết thúc", { exact: true }).fill("2027-06-25");
  await page.getByLabel("Địa điểm", { exact: true }).fill("TP. Hồ Chí Minh");
  await page.getByRole("button", { name: "Lưu nháp", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã lưu nháp chiến dịch." }),
  ).toBeVisible();

  await page
    .getByRole("link", { name: "Thêm ca tình nguyện", exact: true })
    .click();
  await page.getByRole("link", { name: "Tạo ca", exact: true }).click();
  await page
    .getByLabel("Tên ca tình nguyện", { exact: false })
    .fill("Ca đã kết thúc");
  await page
    .getByLabel("Địa điểm / điểm hẹn", { exact: false })
    .fill("Điểm hẹn mô phỏng");
  for (const [label, value] of [
    ["Bắt đầu ca", "2027-06-15T07:00"],
    ["Kết thúc ca", "2027-06-15T11:00"],
    ["Mở đăng ký", "2027-06-10T08:00"],
    ["Đóng đăng ký", "2027-06-12T18:00"],
    ["Hạn đổi/hủy đăng ký", "2027-06-13T18:00"],
  ])
    await page.getByLabel(label, { exact: false }).fill(value);
  await page.getByLabel("Sức chứa", { exact: false }).fill("20");
  await page
    .getByRole("button", { name: "Tạo ca tình nguyện", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã tạo ca tình nguyện." }),
  ).toBeVisible();

  await main(page).getByRole("link", { name: "Thông tin", exact: true }).click();
  await expect(page.getByText("0 hoạt động · 1 ca tình nguyện")).toBeVisible();
  await expect(
    page.getByText("Còn thiếu · Chưa có ca hợp lệ chưa bắt đầu", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByText("Còn thiếu · Cần ít nhất 1 ca hợp lệ chưa bắt đầu", {
      exact: true,
    }),
  ).toBeVisible();

  await page
    .getByRole("link", { name: "Xem trước & công bố", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Cần bổ sung điều kiện", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Công bố chiến dịch", exact: true }),
  ).toBeDisabled();
});
