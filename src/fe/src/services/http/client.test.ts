import assert from "node:assert/strict";
import test from "node:test";
import { createApiConfig } from "../config.ts";
import { ApiError, createApiClient } from "./client.ts";

test("transport giữ API prefix, token được inject và decoder bắt buộc", async () => {
  let actualUrl = "";
  let actualHeaders = new Headers();
  const client = createApiClient(
    createApiConfig("https://api.example.test/api/v1"),
    {
      getAccessToken: async () => "demo-access-token",
      fetcher: async (url, init) => {
        actualUrl = String(url);
        actualHeaders = new Headers(init?.headers);
        return Response.json({ name: "Mẫu" });
      },
    },
  );
  const result = await client.request("catalog?page=2", (value) => {
    if (
      typeof value !== "object" ||
      !value ||
      !("name" in value) ||
      typeof value.name !== "string"
    )
      throw new Error("Sai DTO");
    return value.name;
  });
  assert.equal(result, "Mẫu");
  assert.equal(actualUrl, "https://api.example.test/api/v1/catalog?page=2");
  assert.equal(actualHeaders.get("Authorization"), "Bearer demo-access-token");
});

test("network không tự retry; lần gửi lại giữ nguyên key và payload", async () => {
  const requests: { key: string | null; body: BodyInit | null | undefined }[] =
    [];
  const client = createApiClient(createApiConfig(), {
    fetcher: async (_, init) => {
      requests.push({
        key: new Headers(init?.headers).get("Idempotency-Key"),
        body: init?.body,
      });
      if (requests.length === 1) throw new TypeError("Demo mất kết nối");
      return Response.json({ confirmed: true });
    },
  });
  const command = {
    method: "POST" as const,
    body: { shiftId: "demo" },
    idempotencyKey: "demo-key-1",
  };
  await assert.rejects(
    client.request("commands", (value) => value, command),
    (error) => error instanceof ApiError && error.kind === "network",
  );
  assert.equal(requests.length, 1);
  await client.request("commands", (value) => value, command);
  assert.deepEqual(requests[0], requests[1]);
});

test("HTTP 403, dữ liệu sai và abort không trở thành kết quả thành công", async () => {
  for (const [response, kind] of [
    [new Response(null, { status: 403 }), "http"],
    [new Response("không phải JSON"), "decode"],
  ] as const) {
    const client = createApiClient(createApiConfig(), {
      fetcher: async () => response,
    });
    await assert.rejects(
      client.request("sample", (value) => value),
      (error) => error instanceof ApiError && error.kind === kind,
    );
  }
  const controller = new AbortController();
  controller.abort();
  const client = createApiClient(createApiConfig(), {
    fetcher: async () => {
      throw new DOMException("Dừng", "AbortError");
    },
  });
  await assert.rejects(
    client.request("sample", (value) => value, { signal: controller.signal }),
    (error) => error instanceof ApiError && error.kind === "aborted",
  );
});

test("không gửi token đến endpoint ngoài API và chấp nhận response 204 có decoder", async () => {
  let tokenReads = 0;
  const client = createApiClient(createApiConfig(), {
    getAccessToken: async () => {
      tokenReads += 1;
      return null;
    },
    fetcher: async () => new Response(null, { status: 204 }),
  });
  for (const path of [
    "https://other.example.test/",
    "../outside",
    "/outside",
  ]) {
    await assert.rejects(client.request(path, (value) => value));
  }
  assert.equal(tokenReads, 0);
  assert.equal(await client.request("empty", (value) => value === null), true);
});
