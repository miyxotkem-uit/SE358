import assert from "node:assert/strict";
import test from "node:test";
import { createHttpHm3Service } from "./http-service.ts";
import { Hm3Error } from "./contracts.ts";

test("http-service định tuyến đúng URL và truyền params phân trang", async () => {
  let capturedUrl = "";
  const globalFetch = globalThis.fetch;
  globalThis.fetch = async (input) => {
    capturedUrl = String(input);
    return Response.json({
      items: [],
      page: 1,
      pageSize: 10,
      totalItems: 0,
    });
  };

  try {
    const service = createHttpHm3Service("http://localhost:8080/api/v1");
    const result = await service.list(
      { q: "ben-tre", status: "PUBLISHED", page: 2, pageSize: 15 },
      new AbortController().signal,
    );

    assert.equal(result.page, 1);
    assert(capturedUrl.includes("coordinator/campaigns"));
    assert(capturedUrl.includes("q=ben-tre"));
    assert(capturedUrl.includes("status=PUBLISHED"));
    assert(capturedUrl.includes("page=2"));
    assert(capturedUrl.includes("pageSize=15"));
  } finally {
    globalThis.fetch = globalFetch;
  }
});

test("http-service xử lý HTTP 409 thành Hm3Error STALE_VERSION", async () => {
  const globalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    return new Response(JSON.stringify({ error: "STALE_VERSION", message: "Bản ghi đã thay đổi." }), {
      status: 409,
      headers: { "Content-Type": "application/json" },
    });
  };

  try {
    const service = createHttpHm3Service("http://localhost:8080/api/v1");
    await assert.rejects(
      service.saveCampaign({
        idempotencyKey: "test-key",
        payload: {
          id: "c1",
          version: 1,
          draft: {
            code: "CD1",
            title: "Test",
            description: null,
            location: "TP.HCM",
            startDate: "2026-07-01",
            endDate: "2026-07-31",
          },
        },
      }),
      (err) => err instanceof Hm3Error && err.code === "STALE_VERSION",
    );
  } finally {
    globalThis.fetch = globalFetch;
  }
});

const draftPayload = {
  idempotencyKey: "test-key",
  payload: {
    id: null,
    version: null,
    draft: {
      code: "CD1",
      title: "Test",
      description: null,
      location: "TP.HCM",
      startDate: "2026-07-01",
      endDate: "2026-07-31",
    },
  },
};

test("http-service gắn lỗi theo trường của máy chủ vào đúng ô (trùng mã)", async () => {
  const globalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    Response.json(
      {
        error: "VALIDATION",
        message: "Mã chiến dịch đã được sử dụng.",
        details: { code: "Mã chiến dịch đã được sử dụng." },
      },
      { status: 400 },
    );
  try {
    const service = createHttpHm3Service("http://localhost:8080/api/v1");
    await assert.rejects(
      service.saveCampaign(draftPayload as never),
      (err) =>
        err instanceof Hm3Error &&
        err.code === "VALIDATION" &&
        err.message === "Mã chiến dịch đã được sử dụng." &&
        err.fields.code === "Mã chiến dịch đã được sử dụng.",
    );
  } finally {
    globalThis.fetch = globalFetch;
  }
});

test("http-service giữ lời nhắn của máy chủ cho 409 khác STALE_VERSION", async () => {
  const globalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    Response.json(
      { error: "KEY_REUSED", message: "Khoá yêu cầu đã dùng cho nội dung khác." },
      { status: 409 },
    );
  try {
    const service = createHttpHm3Service("http://localhost:8080/api/v1");
    await assert.rejects(
      service.saveCampaign(draftPayload as never),
      (err) =>
        err instanceof Hm3Error &&
        err.code === "KEY_REUSED" &&
        err.message === "Khoá yêu cầu đã dùng cho nội dung khác.",
    );
  } finally {
    globalThis.fetch = globalFetch;
  }
});
