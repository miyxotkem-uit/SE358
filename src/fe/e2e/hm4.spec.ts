import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const root = "/dieu-phoi/chien-dich";
const list = `${root}/can-gio/ca`;
const edit = `${root}/can-gio/hoat-dong/moi-truong/ca/bo-song/chinh-sua`;
const cancel = `${root}/can-gio/hoat-dong/moi-truong/ca/bo-song/huy`;
const visibleText = (page: Page, text: string) =>
  page
    .getByRole("main")
    .getByText(text, { exact: true })
    .filter({ visible: true });
async function controls(page: Page) {
  const area = page.getByTestId("hm4-preview-controls");
  if ((await area.getAttribute("open")) === null)
    await area.locator("summary").click();
  return area;
}
async function choose(page: Page, name: string, option: string) {
  await (
    await controls(page)
  )
    .getByRole("combobox", { name, exact: true })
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
async function fillNew(page: Page) {
  await page
    .getByLabel("Tên ca tình nguyện", { exact: false })
    .fill("Ca tiếp sức HM4");
  await page
    .getByLabel("Địa điểm / điểm hẹn", { exact: false })
    .fill("Điểm hẹn mô phỏng");
  for (const [label, value] of [
    ["Bắt đầu ca", "2027-07-08T07:00"],
    ["Kết thúc ca", "2027-07-08T11:00"],
    ["Mở đăng ký", "2027-06-20T08:00"],
    ["Đóng đăng ký", "2027-07-07T18:00"],
    ["Hạn đổi/hủy đăng ký", "2027-07-07T20:00"],
  ])
    await page.getByLabel(label, { exact: false }).fill(value);
  await page.getByLabel("Sức chứa", { exact: false }).fill("30");
}
async function headerNavigate(page: Page, label: string) {
  if (page.viewportSize()!.width >= 1024)
    await page
      .getByRole("banner")
      .getByRole("link", { name: label, exact: true })
      .click();
  else {
    await page
      .getByRole("button", { name: "Tài khoản N02-C Demo", exact: true })
      .click();
    await page.getByRole("menuitem", { name: label, exact: true }).click();
  }
}

test("M04 danh sách/filter/phân trang và quay lại giữ bộ lọc", async ({
  page,
}, info) => {
  await page.goto(list);
  await expect(page.getByText("Có 8 ca phù hợp")).toBeVisible();
  await noOverflow(page);
  await page.screenshot({
    path: info.outputPath("hm4-list.png"),
    fullPage: true,
  });
  await page.getByRole("button", { name: "Sau", exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  await page
    .getByRole("searchbox", { name: "Tìm ca tình nguyện" })
    .fill("lam sach");
  await expect(page).not.toHaveURL(/page=2/);
  await expect(page.getByText("Có 1 ca phù hợp")).toBeVisible();
  await page
    .getByRole("button", { name: "Chỉnh sửa – Làm sạch bờ sông", exact: true })
    .click();
  await expect(
    page.getByLabel("Tên ca tình nguyện", { exact: false }),
  ).toHaveValue("Làm sạch bờ sông");
  await page
    .getByRole("link", { name: "Quay lại danh sách ca", exact: true })
    .click();
  await expect(
    page.getByRole("searchbox", { name: "Tìm ca tình nguyện" }),
  ).toHaveValue("lam sach");
  await page
    .getByRole("button", { name: "Đặt lại bộ lọc", exact: true })
    .click();
  await page
    .getByRole("combobox", { name: "Trạng thái ca", exact: true })
    .click();
  await page.getByRole("option", { name: "Đã hủy", exact: true }).click();
  await expect(
    visibleText(page, "Không nhận đăng ký · Điều chỉnh phương án an toàn"),
  ).toBeVisible();
  await expect(page.getByText("Có 1 ca phù hợp")).toBeVisible();
  await expect(visibleText(page, "Trồng cây ven đường")).toBeVisible();
  await page
    .getByRole("searchbox", { name: "Tìm ca tình nguyện" })
    .fill("khong ton tai");
  await expect(
    page.getByText("Không có kết quả phù hợp", { exact: true }),
  ).toBeVisible();
  await noOverflow(page);
  await page.screenshot({
    path: info.outputPath("hm4-list-filter.png"),
    fullPage: true,
  });
});
test("M04 tạo ca không gắn hoạt động, validation và sửa không tự công bố nháp", async ({
  page,
}) => {
  await page.goto(`${root}/tra-vinh/hoat-dong/_/ca/tao-moi`);
  await page
    .getByRole("button", { name: "Tạo ca tình nguyện", exact: true })
    .click();
  await expect(
    page.getByText("Kiểm tra các trường được đánh dấu. Ca chưa được lưu.", {
      exact: true,
    }),
  ).toBeVisible();
  await fillNew(page);
  await page.getByLabel("Sức chứa", { exact: false }).fill("2.5");
  await page
    .getByRole("button", { name: "Tạo ca tình nguyện", exact: true })
    .click();
  await expect(
    page.getByText("Sức chứa phải là số nguyên lớn hơn 0.", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Sức chứa", { exact: false }).fill("30");
  await page
    .getByRole("button", { name: "Tạo ca tình nguyện", exact: true })
    .dblclick({ delay: 20 });
  await expect(
    page.getByRole("status").filter({ hasText: "Đã tạo ca tình nguyện." }),
  ).toBeVisible();
  await expect(visibleText(page, "Nháp")).toBeVisible();
  await expect(page.getByText("Có 2 ca phù hợp")).toBeVisible();
  await page
    .getByRole("button", { name: "Chỉnh sửa – Ca tiếp sức HM4", exact: true })
    .click();
  await expect(
    page.getByRole("combobox", { name: "Hoạt động liên quan", exact: true }),
  ).toHaveText("Không chọn hoạt động");
  await expect(page.getByLabel("Bắt đầu ca", { exact: false })).toHaveValue(
    "2027-07-08T07:00",
  );
  await page
    .getByLabel("Tên ca tình nguyện", { exact: false })
    .fill("Ca đã chỉnh HM4");
  await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã lưu thay đổi ca." }),
  ).toBeVisible();
  await expect(visibleText(page, "Ca đã chỉnh HM4")).toBeVisible();
  await expect(visibleText(page, "Nháp")).toBeVisible();
});
test("M04 cutoff sửa theo chiến dịch; capacity tối thiểu và race giữ input", async ({
  page,
}, info) => {
  await page.goto(edit);
  await page.getByLabel("Sức chứa", { exact: false }).fill("27");
  await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Không thể giảm dưới 28 đăng ký hiệu lực." }),
  ).toBeVisible();
  await page.getByLabel("Sức chứa", { exact: false }).fill("40");
  await choose(page, "Thời điểm mô phỏng", "Còn 72h trước chiến dịch");
  await expect(page.getByLabel("Bắt đầu ca", { exact: false })).toBeEnabled();
  await choose(page, "Thời điểm mô phỏng", "Còn 24h trước chiến dịch");
  await expect(page.getByLabel("Bắt đầu ca", { exact: false })).toBeDisabled();
  await expect(
    page.getByLabel("Địa điểm / điểm hẹn", { exact: false }),
  ).toBeDisabled();
  await expect(
    page.getByLabel("Tên ca tình nguyện", { exact: false }),
  ).toBeEnabled();
  await noOverflow(page);
  await page.screenshot({
    path: info.outputPath("hm4-locked-form.png"),
    fullPage: true,
  });
  await choose(page, "Thời điểm mô phỏng", "Hết hạn sửa khi xác nhận");
  await page
    .getByLabel("Địa điểm / điểm hẹn", { exact: false })
    .fill("Điểm hẹn đang soạn");
  await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Ngày/giờ/địa điểm bị khóa" }),
  ).toBeVisible();
  await expect(
    page.getByLabel("Địa điểm / điểm hẹn", { exact: false }),
  ).toHaveValue("Điểm hẹn đang soạn");
});
test("M04 rời form bằng link/Back/reload, Escape giữ dữ liệu; stale cần xác nhận tải lại", async ({
  page,
}) => {
  await page.goto(list);
  await page
    .getByRole("button", { name: "Chỉnh sửa – Làm sạch bờ sông", exact: true })
    .click();
  await page
    .getByLabel("Tên ca tình nguyện", { exact: false })
    .fill("Đang soạn HM4");
  await page
    .getByRole("link", { name: "Quay lại danh sách ca", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText("Bỏ thay đổi chưa lưu?");
  await page.keyboard.press("Escape");
  await page.goBack();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("button", { name: "Tiếp tục chỉnh sửa", exact: true })
    .click();
  await expect(page).toHaveURL(edit);
  const before = page.waitForEvent("dialog");
  const reload = page.evaluate(() => window.location.reload());
  const dialog = await before;
  expect(dialog.type()).toBe("beforeunload");
  await dialog.dismiss();
  await reload.catch(() => {});
  await expect(
    page.getByLabel("Tên ca tình nguyện", { exact: false }),
  ).toHaveValue("Đang soạn HM4");
  await (
    await controls(page)
  )
    .getByRole("button", { name: "Mô phỏng xung đột", exact: true })
    .click();
  await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Ca đã được cập nhật ở nơi khác",
  );
  await page
    .getByRole("button", { name: "Rà soát trạng thái mới", exact: true })
    .click();
  await page.getByRole("button", { name: "Quay lại", exact: true }).click();
  await expect(
    page.getByLabel("Tên ca tình nguyện", { exact: false }),
  ).toHaveValue("Đang soạn HM4");
  await page
    .getByRole("button", { name: "Rà soát trạng thái mới", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Tải lại dữ liệu", exact: true })
    .click();
  await expect(
    page.getByLabel("Tên ca tình nguyện", { exact: false }),
  ).toHaveValue("Làm sạch bờ sông");
});
test("M05 công bố nháp đủ điều kiện không cần ảnh; đóng giữ ca/đăng ký", async ({
  page,
}, info) => {
  await page.goto(`${root}/thieu-noi-dung/cong-bo`);
  await expect(
    page.getByRole("button", { name: "Công bố chiến dịch", exact: true }),
  ).toBeDisabled();
  await expect(
    page
      .getByRole("listitem")
      .filter({ hasText: "Chưa đạt: Có ít nhất 1 ca hợp lệ" }),
  ).toBeVisible();
  await (
    await controls(page)
  )
    .getByRole("link", { name: "Nháp Trà Vinh", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Xem trước & công bố", exact: true })
    .click();
  await expect(
    page.getByText("Sẵn sàng công bố", { exact: true }),
  ).toBeVisible();
  await noOverflow(page);
  await page.screenshot({
    path: info.outputPath("hm4-publish-preview.png"),
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Công bố chiến dịch", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Quay lại", exact: true })
    .click();
  await expect(visibleText(page, "Nháp")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Công bố chiến dịch", exact: true }),
  ).toBeFocused();
  await page
    .getByRole("button", { name: "Công bố chiến dịch", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Công bố chiến dịch", exact: true })
    .dblclick({ delay: 20 });
  await expect(
    page.getByRole("status").filter({ hasText: "Đã công bố chiến dịch." }),
  ).toBeVisible();
  await expect(visibleText(page, "Đã công bố")).toBeVisible();
  await page
    .getByRole("link", { name: "Quay lại danh sách ca", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Đóng nhận đăng ký", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Đóng nhận đăng ký", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Đóng nhận đăng ký", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã đóng nhận đăng ký." }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Quay lại danh sách ca", exact: true })
    .click();
  await expect(visibleText(page, "Lớp học mùa hè")).toBeVisible();
  await expect(visibleText(page, "Đã đóng đăng ký")).toBeVisible();
});
test("M05 đóng bị từ chối rồi unknown; đối soát giữ nguyên 8 ca và 28 đăng ký", async ({
  page,
}) => {
  await page.goto(`${root}/can-gio/dong-dang-ky`);
  await (
    await controls(page)
  )
    .getByRole("button", { name: "Từ chối lệnh tiếp", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Đóng nhận đăng ký", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Đóng nhận đăng ký", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Yêu cầu bị từ chối",
  );
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Quay lại", exact: true })
    .click();
  await expect(visibleText(page, "Đã công bố")).toBeVisible();
  await (
    await controls(page)
  )
    .getByRole("button", { name: "Unknown sau xử lý", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Đóng nhận đăng ký", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Đóng nhận đăng ký", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText("Chưa rõ kết quả");
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã đóng nhận đăng ký." }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Quay lại danh sách ca", exact: true })
    .click();
  await expect(page.getByText("Có 8 ca phù hợp")).toBeVisible();
  await expect(
    visibleText(page, "28 đăng ký hiệu lực · Sức chứa 40"),
  ).toBeVisible();
  await expect(visibleText(page, "Đã đóng đăng ký")).toBeVisible();
});

test("M05 hủy cần lý do, xác nhận 28 người; giữ kết quả và vai trò khi đi public", async ({
  page,
}, info) => {
  await page.goto(cancel);
  await choose(page, "Bối cảnh kiểm thử", "ĐPV chính – cùng phạm vi được cấp");
  await page
    .getByRole("button", { name: "Rà soát và xác nhận hủy", exact: true })
    .click();
  await expect(
    page.getByText("Nhập lý do hủy ca.", { exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Lý do hủy ca", { exact: false })
    .fill("Điều chỉnh phương án an toàn");
  await page
    .getByRole("button", { name: "Rà soát và xác nhận hủy", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText("28 đăng ký hiệu lực");
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(axe.violations).toEqual([]);
  await page.screenshot({
    path: info.outputPath("hm4-cancel-dialog.png"),
    fullPage: true,
  });
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Rà soát và xác nhận hủy", exact: true }),
  ).toBeFocused();
  await page
    .getByRole("button", { name: "Rà soát và xác nhận hủy", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Hủy ca", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Ca đã được hủy." }),
  ).toBeVisible();
  await expect(
    page.getByText("0 người bị ảnh hưởng", { exact: true }),
  ).toBeVisible();
  await headerNavigate(page, "Trang chủ");
  await headerNavigate(page, "Chiến dịch");
  await expect(
    page.getByRole("button", { name: "Tài khoản N02-C Demo", exact: true }),
  ).toContainText("Điều phối viên chính");
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL(cancel);
  await expect(
    page.getByLabel("Lý do hủy ca", { exact: false }),
  ).toBeDisabled();
  await expect(
    page.getByText("Lý do đã hủy: Điều chỉnh phương án an toàn", {
      exact: true,
    }),
  ).toBeVisible();
});
test("M05 đúng 48h còn được hủy, 24h/đang diễn ra/đã kết thúc chặn xác nhận", async ({
  page,
}, info) => {
  await page.goto(cancel);
  await choose(page, "Thời điểm mô phỏng", "Đúng 48h trước ca");
  await expect(
    page.getByRole("button", { name: "Rà soát và xác nhận hủy", exact: true }),
  ).toBeEnabled();
  for (const mode of [
    "Còn 24h trước ca",
    "Ca đang diễn ra",
    "Ca đã kết thúc",
  ]) {
    await choose(page, "Thời điểm mô phỏng", mode);
    await expect(
      page.getByRole("button", {
        name: "Rà soát và xác nhận hủy",
        exact: true,
      }),
    ).toBeDisabled();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(
      page.getByText("28 người bị ảnh hưởng", { exact: true }),
    ).toBeVisible();
  }
  await noOverflow(page);
  await page.screenshot({
    path: info.outputPath("hm4-cancel-blocked.png"),
    fullPage: true,
  });
});
test("M05 hết hạn trong dialog từ chối, giữ lý do và đăng ký", async ({
  page,
}) => {
  await page.goto(cancel);
  await choose(page, "Thời điểm mô phỏng", "Hết hạn hủy trong dialog");
  await page
    .getByLabel("Lý do hủy ca", { exact: false })
    .fill("Lý do đang soạn");
  await page
    .getByRole("button", { name: "Rà soát và xác nhận hủy", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Hủy ca", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Không đủ 48 giờ",
  );
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Quay lại", exact: true })
    .click();
  await expect(page.getByLabel("Lý do hủy ca", { exact: false })).toHaveValue(
    "Lý do đang soạn",
  );
  await expect(
    page.getByText("28 người bị ảnh hưởng", { exact: true }),
  ).toBeVisible();
});
test("M05 unknown-after/pending chỉ cập nhật sau đối soát, unknown-before giữ nguyên", async ({
  page,
}) => {
  await page.goto(cancel);
  await (
    await controls(page)
  )
    .getByRole("button", { name: "Unknown trước xử lý", exact: true })
    .click();
  await page
    .getByLabel("Lý do hủy ca", { exact: false })
    .fill("Kịch bản đối soát");
  await page
    .getByRole("button", { name: "Rà soát và xác nhận hủy", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Hủy ca", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText("Chưa rõ kết quả");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page
      .getByRole("dialog")
      .getByRole("button", { name: "Quay lại", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Thao tác chưa được thực hiện",
  );
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Quay lại", exact: true })
    .click();
  await expect(
    page.getByText("28 người bị ảnh hưởng", { exact: true }),
  ).toBeVisible();
  await (
    await controls(page)
  )
    .getByRole("button", { name: "Unknown sau xử lý", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Rà soát và xác nhận hủy", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Hủy ca", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText("Chưa rõ kết quả");
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .dblclick({ delay: 20 });
  await expect(
    page.getByRole("status").filter({ hasText: "Ca đã được hủy." }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Quay lại danh sách ca", exact: true })
    .click();
  await (
    await controls(page)
  )
    .getByRole("link", { name: "Nháp Trà Vinh", exact: true })
    .click();
  await (
    await controls(page)
  )
    .getByRole("button", { name: "Pending tới khi đối soát", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Xem trước & công bố", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Công bố chiến dịch", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Công bố chiến dịch", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText(
    "Yêu cầu đang được xử lý",
  );
  await page
    .getByRole("button", { name: "Kiểm tra kết quả", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Đã công bố chiến dịch." }),
  ).toBeVisible();
});
test("HM4 read error/retry giữ query; scope/readonly/expired không lộ dữ liệu", async ({
  page,
}) => {
  await page.goto(list);
  await page
    .getByRole("searchbox", { name: "Tìm ca tình nguyện" })
    .fill("bo song");
  await (
    await controls(page)
  )
    .getByRole("button", { name: "Lỗi lần tải tiếp", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Tải trạng thái mới", exact: true })
    .click();
  await expect(
    page.getByText("Chưa tải được dữ liệu", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Thử lại", exact: true }).click();
  await expect(
    page.getByRole("searchbox", { name: "Tìm ca tình nguyện" }),
  ).toHaveValue("bo song");
  await choose(page, "Bối cảnh kiểm thử", "Chỉ được xem");
  await expect(
    page.getByRole("link", { name: "Tạo ca", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", {
      name: "Chỉnh sửa – Làm sạch bờ sông",
      exact: true,
    }),
  ).toBeDisabled();
  await choose(page, "Bối cảnh kiểm thử", "Chỉ được giao Trà Vinh");
  await expect(
    page.getByText("Thao tác ngoài phạm vi quyền hiện tại.", { exact: true }),
  ).toBeVisible();
  await expect(visibleText(page, "Làm sạch bờ sông")).toHaveCount(0);
  await (
    await controls(page)
  )
    .getByRole("link", { name: "Nháp Trà Vinh", exact: true })
    .click();
  await expect(visibleText(page, "Lớp học mùa hè")).toBeVisible();
  await choose(page, "Bối cảnh kiểm thử", "Phiên hết hạn");
  await expect(
    page.getByText("Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(visibleText(page, "Lớp học mùa hè")).toHaveCount(0);
});
test("M04 form dùng bàn phím, header .fig mới và axe ở ba viewport", async ({
  page,
}, info) => {
  await page.goto(`${root}/can-gio/hoat-dong/_/ca/tao-moi`);
  await page.getByLabel("Tên ca tình nguyện", { exact: false }).focus();
  await page.keyboard.type("Ca ban phim");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("combobox", { name: "Hoạt động liên quan", exact: true }),
  ).toBeFocused();
  const header = page.getByRole("banner");
  expect((await header.boundingBox())!.height).toBe(
    info.project.name === "desktop" ? 88 : 76,
  );
  await noOverflow(page);
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
  await page.screenshot({
    path: info.outputPath("hm4-create-form.png"),
    fullPage: true,
  });
});
