import { test } from "node:test";
import assert from "node:assert/strict";
import { IMAGE_PICK_ERROR, imageProblem, persistCampaignImage } from "./campaign-image.ts";

function fakeService(fail = false) {
  const calls: string[] = [];
  return {
    calls,
    saveCampaignImage: async (id: string, dataUrl: string) => {
      calls.push(`save ${id} ${dataUrl}`);
      if (fail) throw new Error("Mất kết nối");
    },
    removeCampaignImage: async (id: string) => {
      calls.push(`remove ${id}`);
      if (fail) throw new Error("Mất kết nối");
    },
  };
}
const read = async (file: string) => `data:${file}`;

test("chặn tệp sai loại hoặc quá 1 MB, nhận JPEG/PNG/WebP tới đúng 1 MB", () => {
  assert.equal(imageProblem({ type: "image/gif", size: 10 }), IMAGE_PICK_ERROR);
  assert.equal(imageProblem({ type: "image/svg+xml", size: 10 }), IMAGE_PICK_ERROR);
  assert.equal(imageProblem({ type: "image/png", size: 1024 * 1024 + 1 }), IMAGE_PICK_ERROR);
  for (const type of ["image/jpeg", "image/png", "image/webp"])
    assert.equal(imageProblem({ type, size: 1024 * 1024 }), "");
});

test("lưu ảnh lỗi không ném, trả câu báo Ảnh chưa được lưu", async () => {
  const service = fakeService(true);
  const notice = await persistCampaignImage(service, "c1", { image: "a.png", remove: false }, read);
  assert.match(notice, /Ảnh chưa được lưu \(Mất kết nối\)/);
  assert.deepEqual(service.calls, ["save c1 data:a.png"]);
});

test("đọc tệp lỗi cũng chỉ trả câu báo", async () => {
  const notice = await persistCampaignImage(fakeService(), "c1", { image: "a.png", remove: false }, async () => {
    throw new Error("Không đọc được tệp ảnh.");
  });
  assert.match(notice, /Ảnh chưa được lưu \(Không đọc được tệp ảnh\.\)/);
});

test("lưu, xoá thành công trả chuỗi rỗng; không đổi ảnh thì không gọi service", async () => {
  const service = fakeService();
  assert.equal(await persistCampaignImage(service, "c1", { image: "a.png", remove: false }, read), "");
  assert.equal(await persistCampaignImage(service, "c2", { image: null, remove: true }, read), "");
  assert.equal(await persistCampaignImage(service, "c3", { image: null, remove: false }, read), "");
  assert.deepEqual(service.calls, ["save c1 data:a.png", "remove c2"]);
});
