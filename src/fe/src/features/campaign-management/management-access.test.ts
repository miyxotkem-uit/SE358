import assert from "node:assert/strict";
import test from "node:test";
import type { PermissionLoad } from "../permissions/permission-context.ts";
import { managementAccess, managementRedirect } from "./management-access.ts";

const capabilities = {
  viewAdministration: false,
  changeRoles: false,
  changeAccountStatus: false,
  assignmentCampaignIds: [],
  managedCampaignIds: [],
  createCampaign: false,
};
function ready(
  role: "VOLUNTEER" | "COORDINATOR" | "PRIMARY_COORDINATOR",
  overrides: { status?: "ACTIVE" | "INACTIVE"; createCampaign?: boolean } = {},
): PermissionLoad {
  return {
    status: "ready",
    context: {
      account: {
        id: "acc-1",
        fullName: "N02 test",
        role,
        status: overrides.status ?? "ACTIVE",
      },
      capabilities: {
        ...capabilities,
        createCampaign: overrides.createCampaign ?? false,
      },
    },
  } as PermissionLoad;
}

test("khách vào khu điều phối bị chuyển sang đăng nhập, giữ returnTo", () => {
  assert.equal(
    managementRedirect({ status: "guest" }, "/dieu-phoi/chien-dich"),
    "/dang-nhap?returnTo=%2Fdieu-phoi%2Fchien-dich",
  );
  assert.equal(
    managementRedirect({ status: "guest" }, "/dieu-phoi/chien-dich/can-gio/ca"),
    "/dang-nhap?returnTo=%2Fdieu-phoi%2Fchien-dich%2Fcan-gio%2Fca",
  );
});

test("khách không được trả về URL ngoài sau đăng nhập", () => {
  const target = managementRedirect(
    { status: "guest" },
    "//attacker.invalid/x",
  );
  assert.ok(target?.startsWith("/dang-nhap?returnTo="));
  assert.ok(!decodeURIComponent(target ?? "").includes("attacker.invalid"));
});

test("đã có phiên thì không chuyển hướng; quyền do trang kiểm tiếp", () => {
  for (const access of [
    { status: "checking" },
    { status: "expired" },
    { status: "forbidden" },
    ready("VOLUNTEER"),
    ready("COORDINATOR"),
  ] as PermissionLoad[])
    assert.equal(managementRedirect(access, "/dieu-phoi/chien-dich"), null);
});

test("tình nguyện viên bị chặn ở khu điều phối và không có nút tạo", () => {
  const access = managementAccess(ready("VOLUNTEER", { createCampaign: true }));
  assert.equal(access.state, "forbidden");
  assert.equal(access.canCreate, false);
});

test("tài khoản điều phối bị khoá cũng bị chặn", () => {
  const access = managementAccess(
    ready("PRIMARY_COORDINATOR", { status: "INACTIVE", createCampaign: true }),
  );
  assert.equal(access.state, "forbidden");
  assert.equal(access.canCreate, false);
});

test("khách và phiên hết hạn không thấy dữ liệu, không có nút tạo", () => {
  for (const status of ["guest", "expired"] as const) {
    const access = managementAccess({ status });
    assert.equal(access.state, "expired");
    assert.equal(access.canCreate, false);
  }
});

test("điều phối viên đang hoạt động vào được; nút tạo theo capability của BE", () => {
  const coordinator = managementAccess(ready("COORDINATOR"));
  assert.equal(coordinator.state, "ready");
  assert.equal(coordinator.canCreate, false);
  assert.equal(coordinator.listTitle, "Chiến dịch được giao");
  const primary = managementAccess(
    ready("PRIMARY_COORDINATOR", { createCampaign: true }),
  );
  assert.equal(primary.state, "ready");
  assert.equal(primary.canCreate, true);
  assert.equal(primary.listTitle, "Chiến dịch quản lý");
});
