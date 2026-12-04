import { test } from "node:test";
import assert from "node:assert/strict";
import { createFixedClock } from "../../../contracts/ports.ts";
import { Hm3Error, type CampaignDraft } from "./contracts.ts";
import { createHm3Demo, type DemoAccess } from "./demo-service.ts";
import { HM3_DEMO_NOW } from "./fixtures.ts";
import {
  createHm4Demo,
  type DemoAccess as Hm4DemoAccess,
} from "../hm4/demo/service.ts";
import { HM4_DEMO_NOW } from "../hm4/demo/fixtures.ts";
import {
  DRAFT_VISIBILITY_LABEL,
  buildCampaignWorkflow,
  draftSaveNotice,
  saveImageAfterConfirm,
} from "./presentation.ts";
import { campaignErrors } from "./validation.ts";

function setup(delay = 0) {
  let access: DemoAccess = {
    principalKey: "demo-c",
    active: true,
    canCreate: true,
    campaignIds: ["can-gio", "tra-vinh", "mua-thi", "ben-tre"],
  };
  const demo = createHm3Demo({
    clock: createFixedClock(HM3_DEMO_NOW),
    getAccess: () => access,
    delay,
  });
  return {
    ...demo,
    setAccess: (next: Partial<DemoAccess>) => {
      access = { ...access, ...next };
    },
  };
}
const signal = () => new AbortController().signal;
const draft: CampaignDraft = {
  code: "NHAP2027",
  title: "Chiến dịch mới",
  description: null,
  location: null,
  startDate: null,
  endDate: null,
};
const checkCode = (code: string) => (error: unknown) =>
  error instanceof Hm3Error && error.code === code;

test("nháp tối thiểu nullable, whitelist trạng thái và tự nhận phân công theo kết quả demo", async () => {
  const { service, setAccess } = setup();
  setAccess({ campaignIds: [] });
  const result = await service.saveCampaign({
    idempotencyKey: "create",
    payload: { draft: { ...draft, status: "PUBLISHED" } as CampaignDraft },
  });
  assert.equal(result.status, "confirmed");
  if (result.status !== "confirmed" || !("status" in result.snapshot))
    throw Error("Thiếu campaign");
  assert.equal(result.snapshot.status, "DRAFT");
  assert.equal(result.snapshot.description, null);
  assert.equal(result.snapshot.startDate, null);
  assert.equal(
    (await service.campaign(result.snapshot.id, signal())).title,
    draft.title,
  );
  assert.equal(
    (
      await service.list(
        { q: "", status: "ALL", page: 1, pageSize: 10 },
        signal(),
      )
    ).totalItems,
    1,
  );
});
test("lọc không dấu, scope, trạng thái và số đếm trước phân trang", async () => {
  const { service, setAccess } = setup();
  const page = await service.list(
    { q: "can gio", status: "PUBLISHED", page: 1, pageSize: 1 },
    signal(),
  );
  assert.equal(page.totalItems, 1);
  assert.equal(page.items[0].id, "can-gio");
  setAccess({ campaignIds: ["tra-vinh"], canCreate: false });
  const scoped = await service.list(
    { q: "", status: "ALL", page: 1, pageSize: 5 },
    signal(),
  );
  assert.equal(scoped.totalItems, 1);
  assert.equal(scoped.items[0].id, "tra-vinh");
  await assert.rejects(
    service.campaign("can-gio", signal()),
    checkCode("FORBIDDEN"),
  );
  await assert.rejects(
    service.saveCampaign({ idempotencyKey: "forbidden", payload: { draft } }),
    checkCode("FORBIDDEN"),
  );
});
test("ngày sai bị từ chối; mô tả/ảnh/ngày không bị áp checklist công bố khi lưu nháp", () => {
  assert.deepEqual(campaignErrors(draft), {});
  assert.ok(campaignErrors({ ...draft, startDate: "2027-02-30" }).startDate);
  assert.ok(
    campaignErrors({ ...draft, startDate: "2027-07-10", endDate: "2027-07-09" })
      .endDate,
  );
  assert.ok(campaignErrors({ ...draft, title: "" }).title);
});
test("sửa giữ PUBLISHED, stale giữ bản xác nhận, payload chụp trước await", async () => {
  const { service } = setup(5);
  const campaign = await service.campaign("can-gio", signal());
  const payload = {
    id: campaign.id,
    version: campaign.version,
    draft: { ...campaign, title: "Tên đã cập nhật" },
  };
  const pending = service.saveCampaign({ idempotencyKey: "save", payload });
  payload.draft.title = "Không được lưu";
  const result = await pending;
  assert.equal(result.status, "confirmed");
  const after = await service.campaign(campaign.id, signal());
  assert.equal(after.title, "Tên đã cập nhật");
  assert.equal(after.status, "PUBLISHED");
  await assert.rejects(
    service.saveCampaign({
      idempotencyKey: "stale",
      payload: { ...payload, draft: { ...campaign, title: "Tên cũ" } },
    }),
    checkCode("STALE_VERSION"),
  );
  assert.equal(
    (await service.campaign(campaign.id, signal())).title,
    after.title,
  );
});
test("hạn 48 giờ khóa đúng ngày/địa điểm; tên và mô tả vẫn sửa được", async () => {
  const { service } = setup();
  const campaign = await service.campaign("mua-thi", signal());
  assert.equal(campaign.scheduleEdit.allowed, false);
  await assert.rejects(
    service.saveCampaign({
      idempotencyKey: "cutoff",
      payload: {
        id: campaign.id,
        version: campaign.version,
        draft: { ...campaign, location: "Nơi khác" },
      },
    }),
    checkCode("CUTOFF"),
  );
  const saved = await service.saveCampaign({
    idempotencyKey: "content",
    payload: {
      id: campaign.id,
      version: campaign.version,
      draft: { ...campaign, description: "Nội dung mới" },
    },
  });
  assert.equal(saved.status, "confirmed");
});
test("hoạt động thuộc đúng campaign; nullable, count, stale và chỉ xem", async () => {
  const { service, setAccess } = setup();
  const result = await service.saveActivity({
    idempotencyKey: "activity",
    payload: {
      campaignId: "can-gio",
      draft: { name: "Hoạt động mới", description: null },
    },
  });
  assert.equal(result.status, "confirmed");
  const rows = await service.activities("can-gio", signal());
  assert.equal(rows.length, 3);
  assert.equal(rows[2].description, null);
  assert.equal((await service.campaign("can-gio", signal())).activityCount, 3);
  await assert.rejects(
    service.saveActivity({
      idempotencyKey: "wrong",
      payload: {
        campaignId: "tra-vinh",
        id: "bo-bien",
        version: 1,
        draft: { name: "Sai scope", description: null },
      },
    }),
    checkCode("NOT_FOUND"),
  );
  const existing = rows[0];
  await service.saveActivity({
    idempotencyKey: "update",
    payload: {
      campaignId: existing.campaignId,
      id: existing.id,
      version: existing.version,
      draft: { name: "Tên mới", description: null },
    },
  });
  await assert.rejects(
    service.saveActivity({
      idempotencyKey: "activity-stale",
      payload: {
        campaignId: existing.campaignId,
        id: existing.id,
        version: existing.version,
        draft: existing,
      },
    }),
    checkCode("STALE_VERSION"),
  );
  setAccess({ readOnly: true });
  assert.equal((await service.campaign("can-gio", signal())).canEdit, false);
  await assert.rejects(
    service.saveActivity({
      idempotencyKey: "readonly",
      payload: { campaignId: "can-gio", draft: existing },
    }),
    checkCode("FORBIDDEN"),
  );
});
test("unknown-before/after giữ key, kiểm receipt và replay không nhân đôi", async () => {
  const { service, data, control, setAccess } = setup();
  control.nextCommand("unknown-after");
  const identity = { idempotencyKey: "unknown-after", payload: { draft } };
  const before = data.campaigns.length;
  assert.equal((await service.saveCampaign(identity)).status, "unknown");
  assert.equal(
    (await service.check(identity.idempotencyKey)).status,
    "confirmed",
  );
  assert.equal((await service.saveCampaign(identity)).status, "confirmed");
  assert.equal(data.campaigns.length, before + 1);
  await assert.rejects(
    service.saveCampaign({
      ...identity,
      payload: { draft: { ...draft, title: "Khác" } },
    }),
    checkCode("KEY_REUSED"),
  );
  control.nextCommand("unknown-before");
  assert.equal(
    (
      await service.saveCampaign({
        idempotencyKey: "before",
        payload: { draft: { ...draft, code: "ANOTHER" } },
      })
    ).status,
    "unknown",
  );
  assert.equal((await service.check("before")).status, "rejected");
  assert.equal(data.campaigns.length, before + 1);
  setAccess({ principalKey: "different" });
  await assert.rejects(
    service.check(identity.idempotencyKey),
    checkCode("FORBIDDEN"),
  );
});
test("thu hồi quyền/đổi phiên khi pending không ghi; abort read và retry lỗi", async () => {
  const { service, data, control, setAccess } = setup(10);
  const pending = service.saveCampaign({
    idempotencyKey: "expired",
    payload: { draft },
  });
  setAccess({ active: false });
  await assert.rejects(pending, checkCode("UNAUTHENTICATED"));
  assert.equal(data.campaigns.length, 4);
  setAccess({ active: true });
  const controller = new AbortController();
  const read = service.campaign("can-gio", controller.signal);
  controller.abort();
  await assert.rejects(read, { name: "AbortError" });
  control.failNextRead();
  await assert.rejects(
    service.campaign("can-gio", signal()),
    checkCode("NETWORK"),
  );
  assert.equal((await service.campaign("can-gio", signal())).id, "can-gio");
});

test("thu hồi phạm vi chặn cả replay và đọc receipt của lệnh đã xác nhận", async () => {
  const { service, setAccess } = setup();
  const campaign = await service.campaign("can-gio", signal());
  const identity = {
    idempotencyKey: "scoped-replay",
    payload: {
      id: campaign.id,
      version: campaign.version,
      draft: { ...campaign, title: "Tên mới" },
    },
  };
  await service.saveCampaign(identity);
  setAccess({ campaignIds: [] });
  await assert.rejects(service.saveCampaign(identity), checkCode("FORBIDDEN"));
  await assert.rejects(
    service.check(identity.idempotencyKey),
    checkCode("FORBIDDEN"),
  );
});

test("nháp hiển thị trạng thái chưa công khai, luồng theo bước và nút xem trước & công bố (SC-08 AC01–AC03)", () => {
  assert.equal(DRAFT_VISIBILITY_LABEL, "Nháp – tình nguyện viên chưa thấy");

  const createdNotice = draftSaveNotice(false, "DRAFT");
  assert.match(createdNotice, /Đã lưu nháp chiến dịch\./);
  assert.match(createdNotice, /Nháp – tình nguyện viên chưa thấy/);
  assert.match(createdNotice, /Bước tiếp theo/);

  const editedDraftNotice = draftSaveNotice(true, "DRAFT");
  assert.match(editedDraftNotice, /Chiến dịch vẫn ở trạng thái Nháp\./);
  assert.match(editedDraftNotice, /Nháp – tình nguyện viên chưa thấy/);

  assert.equal(
    draftSaveNotice(true, "PUBLISHED"),
    "Đã lưu thay đổi. Trạng thái chiến dịch được giữ nguyên.",
  );

  const emptyDraft = buildCampaignWorkflow({
    id: "tra-vinh",
    status: "DRAFT",
    activityCount: 0,
    shiftCount: 0,
    canEdit: true,
  });
  assert.equal(emptyDraft.visibilityLabel, DRAFT_VISIBILITY_LABEL);
  assert.deepEqual(
    emptyDraft.steps.map((step) => step.missing),
    [true, true, true],
  );
  assert.equal(emptyDraft.steps[0].actionLabel, "Tạo hoạt động đầu tiên");
  assert.equal(
    emptyDraft.steps[0].to,
    "/dieu-phoi/chien-dich/tra-vinh/hoat-dong/tao-moi",
  );
  assert.equal(emptyDraft.steps[1].to, "/dieu-phoi/chien-dich/tra-vinh/ca");
  assert.equal(emptyDraft.steps[2].ready, false);

  const missingShift = buildCampaignWorkflow({
    id: "tra-vinh",
    status: "DRAFT",
    activityCount: 1,
    shiftCount: 0,
    canEdit: true,
  });
  assert.deepEqual(
    missingShift.steps.map((step) => step.missing),
    [false, true, true],
  );
  assert.equal(missingShift.steps[2].ready, false);

  const readyDraft = buildCampaignWorkflow({
    id: "tra-vinh",
    status: "DRAFT",
    activityCount: 1,
    shiftCount: 2,
    canEdit: true,
  });
  assert.deepEqual(
    readyDraft.steps.map((step) => step.missing),
    [false, false, false],
  );
  assert.equal(readyDraft.steps[2].ready, true);
  assert.equal(readyDraft.steps[2].actionLabel, "Xem trước & công bố");
  assert.equal(
    readyDraft.steps[2].to,
    "/dieu-phoi/chien-dich/tra-vinh/cong-bo",
  );
});

test("đồng bộ điều kiện công bố Bước 2–3 của HM3 với HM4 publicationChecks (SC-08 AC02)", async () => {
  let hm4Now = HM4_DEMO_NOW;
  const hm3 = setup();
  const traVinh = await hm3.service.campaign("tra-vinh", signal());
  const hm4Access: Hm4DemoAccess = {
    principalKey: "demo-c",
    state: "ready",
    campaignIds: ["can-gio", "tra-vinh", "thieu-noi-dung"],
  };
  const hm4 = createHm4Demo({
    clock: { now: () => hm4Now },
    getAccess: () => hm4Access,
    delay: 0,
  });
  hm4.control.syncCampaign({
    ...traVinh,
    activities: (await hm3.service.activities("tra-vinh", signal())).map(
      (act) => ({ id: act.id, name: act.name }),
    ),
  });

  // 1. Nháp Trà Vinh mặc định: HM3 Bước 2–3 và HM4 Xem trước & công bố đều Sẵn sàng công bố
  const readySnapshot = await hm4.service.load("tra-vinh", signal());
  const readyWorkflow = buildCampaignWorkflow(traVinh, readySnapshot);
  assert.equal(readySnapshot.campaign.actions.publish.allowed, true);
  assert.equal(readyWorkflow.steps[1].missing, false);
  assert.equal(readyWorkflow.steps[1].statusLabel, "Đã có 1 ca tình nguyện");
  assert.equal(readyWorkflow.steps[2].missing, false);
  assert.equal(readyWorkflow.steps[2].ready, true);
  assert.equal(readyWorkflow.steps[2].statusLabel, "Sẵn sàng công bố");

  // 2. Nháp chỉ có 1 ca nhưng ca đó đã kết thúc: cả HM3 và HM4 đều chặn công bố
  hm4Now = "2027-07-10T12:00:00+07:00";
  const endedSnapshot = await hm4.service.load("tra-vinh", signal());
  const endedWorkflow = buildCampaignWorkflow(traVinh, endedSnapshot);
  assert.equal(endedSnapshot.campaign.actions.publish.allowed, false);
  assert.equal(endedWorkflow.steps[1].missing, true);
  assert.equal(
    endedWorkflow.steps[1].statusLabel,
    "Còn thiếu · Chưa có ca hợp lệ chưa bắt đầu",
  );
  assert.equal(endedWorkflow.steps[2].missing, true);
  assert.equal(endedWorkflow.steps[2].ready, false);
  assert.equal(
    endedWorkflow.steps[2].statusLabel,
    "Còn thiếu · Cần ít nhất 1 ca hợp lệ chưa bắt đầu",
  );

  // 3. Nháp có ca hợp lệ chưa bắt đầu nhưng thiếu mô tả/địa điểm chiến dịch
  hm4Now = HM4_DEMO_NOW;
  const savedShift = await hm4.service.execute({
    idempotencyKey: "valid-shift-incomplete-campaign",
    payload: {
      kind: "save-shift",
      campaignId: "thieu-noi-dung",
      expectedCampaignVersion: 1,
      activityId: "cong-dong",
      input: {
        name: "Ca hợp lệ chưa bắt đầu",
        location: "Điểm hẹn demo",
        startsAt: "2027-07-10T07:00:00+07:00",
        endsAt: "2027-07-10T11:00:00+07:00",
        registrationOpensAt: "2027-06-20T08:00:00+07:00",
        registrationClosesAt: "2027-07-08T18:00:00+07:00",
        transferCancelDeadline: "2027-07-08T20:00:00+07:00",
        capacity: 25,
      },
    },
  });
  assert.equal(savedShift.status, "confirmed");
  const incompleteSnapshot = await hm4.service.load("thieu-noi-dung", signal());
  const incompleteWorkflow = buildCampaignWorkflow(
    {
      id: "thieu-noi-dung",
      status: "DRAFT",
      activityCount: 1,
      shiftCount: 1,
      canEdit: true,
    },
    incompleteSnapshot,
  );
  assert.equal(incompleteSnapshot.campaign.actions.publish.allowed, false);
  assert.equal(incompleteWorkflow.steps[1].missing, false);
  assert.equal(incompleteWorkflow.steps[2].missing, true);
  assert.equal(incompleteWorkflow.steps[2].ready, false);
  assert.equal(
    incompleteWorkflow.steps[2].statusLabel,
    "Còn thiếu · Mô tả và địa điểm đầy đủ",
  );
});

test("HM12 AC02: lưu ảnh demo cập nhật imageUpdatedAt, đọc lại được và xóa được", async () => {
  const { service } = setup();
  assert.equal(await service.campaignImage("tra-vinh", signal()), null);
  await service.saveCampaignImage(
    "tra-vinh",
    "data:image/png;base64,iVBORw0KGgo=",
  );
  assert.equal(
    await service.campaignImage("tra-vinh", signal()),
    "data:image/png;base64,iVBORw0KGgo=",
  );
  assert.equal(
    (await service.campaign("tra-vinh", signal())).imageUpdatedAt,
    HM3_DEMO_NOW,
  );
  await service.removeCampaignImage("tra-vinh");
  assert.equal(await service.campaignImage("tra-vinh", signal()), null);
  assert.equal(
    (await service.campaign("tra-vinh", signal())).imageUpdatedAt,
    null,
  );
});

test("HM12 AC02: không lưu ảnh cho chiến dịch ngoài phân công hoặc khi chỉ được xem", async () => {
  const { service, setAccess } = setup();
  setAccess({ campaignIds: ["can-gio"] });
  await assert.rejects(
    service.saveCampaignImage("tra-vinh", "data:image/png;base64,iVBORw0KGgo="),
    checkCode("FORBIDDEN"),
  );
  setAccess({ campaignIds: ["tra-vinh"], readOnly: true });
  await assert.rejects(
    service.saveCampaignImage("tra-vinh", "data:image/png;base64,iVBORw0KGgo="),
    checkCode("FORBIDDEN"),
  );
});

test("HM12 AC02: ảnh được lưu cả khi kết quả lưu đến qua Kiểm tra kết quả, không lưu khi chưa xác nhận", async () => {
  const saved: string[] = [];
  const save = async (id: string) => {
    saved.push(id);
  };
  const confirmed = {
    status: "confirmed" as const,
    snapshot: { id: "tra-vinh" },
  };
  assert.equal(await saveImageAfterConfirm(confirmed, save), confirmed);
  await saveImageAfterConfirm({ status: "unknown" }, save);
  await saveImageAfterConfirm(
    { status: "rejected", code: "STALE", message: "x" },
    save,
  );
  assert.deepEqual(saved, ["tra-vinh"]);
});
