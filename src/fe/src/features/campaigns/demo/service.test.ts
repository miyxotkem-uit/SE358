import assert from "node:assert/strict";
import test from "node:test";
import { CatalogError } from "../contracts.ts";
import {
  defaultSearch,
  homeSearchDefaults,
  readSearch,
  searchParams,
  validateSearch,
} from "../search.ts";
import { createCatalogFixtures, HM5_DEMO_NOW } from "./fixtures.ts";
import { createCatalogDemo } from "./service.ts";

const signal = () => new AbortController().signal;
function setup(
  variant: Parameters<typeof createCatalogFixtures>[0] = "normal",
  delay = 0,
) {
  let instant = HM5_DEMO_NOW;
  const runtime = createCatalogDemo({
    clock: { now: () => instant },
    data: createCatalogFixtures(variant),
    delay,
  });
  return {
    ...runtime,
    now: (value: string) => {
      instant = value;
    },
  };
}
test("home dùng đúng 2 featured trong 3 campaign mở, không lấy nháp/đóng/kết thúc", async () => {
  const result = await setup().service.home(signal());
  assert.equal(result.totalOpen, 3);
  assert.deepEqual(
    result.featured.map((row) => row.id),
    ["can-gio", "mua-thi"],
  );
});
test("listing loại nháp/đóng/kết thúc dù bỏ lọc còn chỗ; sort theo ngày thật", async () => {
  const { service } = setup();
  const result = await service.list(defaultSearch, signal());
  assert.equal(result.totalItems, 3);
  assert.deepEqual(
    result.items.map((row) => row.id),
    ["mua-thi", "can-gio", "ben-tre"],
  );
  const descending = await service.list(
    { ...defaultSearch, sort: "start-desc" },
    signal(),
  );
  assert.deepEqual(
    descending.items.map((row) => row.id),
    ["ben-tre", "can-gio", "mua-thi"],
  );
});
test("tìm không dấu và khoảng ngày giao nhau có biên bao gồm", async () => {
  const { service } = setup();
  assert.equal(
    (await service.list({ ...defaultSearch, q: "  can gio  " }, signal()))
      .items[0].id,
    "can-gio",
  );
  assert.equal(
    (await service.list({ ...defaultSearch, q: "thu duc" }, signal())).items[0]
      .id,
    "mua-thi",
  );
  const result = await service.list(
    { ...defaultSearch, from: "2027-06-28", to: "2027-06-28" },
    signal(),
  );
  assert.deepEqual(
    result.items.map((row) => row.id),
    ["mua-thi"],
  );
  assert.equal(
    (await service.list({ ...defaultSearch, from: "2027-08-01" }, signal()))
      .totalItems,
    0,
  );
});
test("lọc còn chỗ dựa ít nhất một ca đủ điều kiện công khai, không theo người gọi", async () => {
  const result = await setup().service.list(
    { ...defaultSearch, availableOnly: true },
    signal(),
  );
  assert.deepEqual(
    result.items.map((row) => row.id),
    ["mua-thi", "can-gio"],
  );
  const detail = await setup().service.detail("can-gio", signal());
  assert.equal(detail.shifts.length, 8);
  assert.equal(
    detail.shifts.filter((row) => row.availability.allowed).length,
    5,
  );
});
test("thời điểm mở bao gồm, hạn đóng exclusive, bắt đầu/đã hủy/đầy không đăng ký", async () => {
  const demo = setup();
  demo.now("2027-06-01T07:59:59+07:00");
  assert.equal(
    (await demo.service.detail("can-gio", signal())).shifts[0].availability
      .code,
    "NOT_OPEN",
  );
  demo.now("2027-06-01T08:00:00+07:00");
  assert.equal(
    (await demo.service.detail("can-gio", signal())).shifts[0].availability
      .allowed,
    true,
  );
  demo.now("2027-07-02T18:00:00+07:00");
  const detail = await demo.service.detail("can-gio", signal());
  assert.equal(detail.shifts[0].availability.code, "EXPIRED");
  assert.equal(detail.shifts[1].availability.allowed, true);
  assert.equal(
    detail.shifts.find((row) => row.id === "son-lop")!.availability.code,
    "FULL",
  );
  assert.equal(
    detail.shifts.find((row) => row.id === "trong-cay")!.availability.code,
    "CANCELLED",
  );
  demo.now("2027-07-06T11:00:00+07:00");
  assert.equal(
    (await demo.service.detail("can-gio", signal())).shifts[0].availability
      .code,
    "COMPLETED",
  );
});
test("hai ca trùng tên giữ ID khác nhau, projection không lộ contact/note hoặc reference quản lý", async () => {
  const data = createCatalogFixtures();
  Object.assign(data.campaigns[0], {
    privateContact: "never@example.test",
    internalNotes: "PRIVATE_TEST_MARKER",
  });
  Object.assign(data.shifts[0], {
    coordinatorEmail: "never@example.test",
    internalNotes: "PRIVATE_TEST_MARKER",
  });
  const { service } = createCatalogDemo({
    clock: { now: () => HM5_DEMO_NOW },
    data,
    delay: 0,
  });
  const detail = await service.detail("can-gio", signal());
  const twins = detail.shifts.filter((row) => row.title === "Làm sạch bờ sông");
  assert.equal(twins.length, 2);
  assert.notEqual(twins[0].id, twins[1].id);
  for (const result of [
    detail,
    await service.home(signal()),
    await service.list(defaultSearch, signal()),
  ]) {
    assert.ok(!JSON.stringify(result).includes("PRIVATE_TEST_MARKER"));
    assert.ok(!JSON.stringify(result).includes("never@example.test"));
    assert.ok(!JSON.stringify(result).includes("featuredRank"));
  }
  detail.campaign.title = "Không được ghi ngược";
  assert.equal(
    (await service.detail("can-gio", signal())).campaign.title,
    "Cần Giờ xanh 2027",
  );
});
test("ID sai/nháp trả NOT_FOUND; link cũ đọc riêng trong demo, không suy ẩn listing thành xóa", async () => {
  const demo = setup();
  for (const id of ["khong-ton-tai", "tra-vinh"])
    await assert.rejects(
      demo.service.detail(id, signal()),
      (error: unknown) =>
        error instanceof CatalogError && error.code === "NOT_FOUND",
    );
  assert.equal(
    (await demo.service.detail("an-giang", signal())).campaign.status,
    "CLOSED",
  );
  assert.equal(
    (await demo.service.detail("da-nang", signal())).campaign.status,
    "COMPLETED",
  );
});
test("pagination tính tổng trước cắt trang; trang ngoài phạm vi không thành catalog rỗng", async () => {
  const { service } = setup("pagination");
  const first = await service.list(defaultSearch, signal());
  const second = await service.list({ ...defaultSearch, page: 2 }, signal());
  assert.equal(first.totalItems, 7);
  assert.equal(second.items.length, 3);
  assert.equal(
    new Set([...first.items, ...second.items].map((row) => row.id)).size,
    6,
  );
  const outside = await service.list({ ...defaultSearch, page: 999 }, signal());
  assert.equal(outside.totalItems, 7);
  assert.equal(outside.items.length, 0);
  assert.equal(
    (await service.list({ ...defaultSearch, page: -1 }, signal())).page,
    1,
  );
});
test("missing/null và empty không mượn ảnh/câu chuyện/ca chiến dịch khác", async () => {
  const detail = await setup("missing").service.detail("can-gio", signal());
  assert.equal(detail.campaign.images.cover, null);
  assert.equal(detail.story, null);
  assert.equal(detail.preparation.length, 0);
  assert.equal(detail.shifts.length, 0);
  assert.equal(
    (await setup("empty").service.list(defaultSearch, signal())).totalItems,
    0,
  );
});
test("query giữ ngày rỗng khi Back, chuẩn hóa page/sort và chặn ngày sai", async () => {
  assert.deepEqual(readSearch(new URLSearchParams(), true), homeSearchDefaults);
  assert.equal(readSearch(new URLSearchParams("from=&to="), true).from, "");
  const query = {
    ...defaultSearch,
    q: "Cần Giờ",
    from: "2027-07-01",
    to: "2027-07-31",
    availableOnly: true,
    page: 2,
  };
  assert.deepEqual(readSearch(searchParams(query)), query);
  assert.equal(readSearch(new URLSearchParams("page=NaN&sort=wrong")).page, 1);
  assert.ok(validateSearch({ ...defaultSearch, from: "2027-02-31" }).from);
  assert.ok(
    validateSearch({ ...defaultSearch, from: "2027-07-31", to: "2027-07-01" })
      .to,
  );
  await assert.rejects(
    setup().service.list({ ...defaultSearch, from: "invalid" }, signal()),
  );
});
test("abort/network không giả thành 0 kết quả, retry và payload query được chụp trước await", async () => {
  const demo = setup("normal", 10);
  const controller = new AbortController();
  const pending = demo.service.list(defaultSearch, controller.signal);
  controller.abort();
  await assert.rejects(pending, { name: "AbortError" });
  demo.control.failNextRead();
  await assert.rejects(demo.service.list(defaultSearch, signal()));
  assert.equal(
    (await demo.service.list(defaultSearch, signal())).totalItems,
    3,
  );
  const query = { ...defaultSearch, q: "can gio" };
  const reading = demo.service.list(query, signal());
  query.q = "thu duc";
  assert.equal((await reading).items[0].id, "can-gio");
});
