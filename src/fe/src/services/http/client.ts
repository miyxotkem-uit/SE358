import type { ApiConfig } from "../config.ts";

export type ApiErrorKind = "http" | "network" | "aborted" | "decode";

export class ApiError extends Error {
  kind: ApiErrorKind;
  status?: number;
  code?: string;

  constructor(
    kind: ApiErrorKind,
    message: string,
    status?: number,
    code?: string,
  ) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.code = code;
  }
}

export interface ApiRequest {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  idempotencyKey?: string;
}

export interface ApiClient {
  request: <Result>(
    path: string,
    decode: (value: unknown) => Result,
    options?: ApiRequest,
  ) => Promise<Result>;
}

/** Không tự retry command hoặc tạo key; HM giữ cùng payload/key khi đối soát. */
export function createApiClient(
  config: ApiConfig,
  dependencies: {
    fetcher?: typeof fetch;
    getAccessToken?: () => Promise<string | null>;
  } = {},
): ApiClient {
  const base = new URL(config.baseUrl);
  const fetcher = dependencies.fetcher ?? fetch;
  return {
    async request(path, decode, options = {}) {
      const url = new URL(path, base);
      if (
        url.origin !== base.origin ||
        !url.pathname.startsWith(base.pathname) ||
        url.username ||
        url.password
      ) {
        throw new Error("Endpoint phải thuộc API base URL đã cấu hình.");
      }
      const headers = new Headers({ Accept: "application/json" });
      const token = await dependencies.getAccessToken?.();
      if (token) headers.set("Authorization", `Bearer ${token}`);
      if (options.body !== undefined)
        headers.set("Content-Type", "application/json");
      if (options.idempotencyKey)
        headers.set("Idempotency-Key", options.idempotencyKey);
      let response: Response;
      try {
        response = await fetcher(url, {
          method: options.method ?? "GET",
          headers,
          body:
            options.body === undefined
              ? undefined
              : JSON.stringify(options.body),
          signal: options.signal,
        });
      } catch (error) {
        const aborted =
          options.signal?.aborted ||
          (error instanceof Error && error.name === "AbortError");
        throw new ApiError(
          aborted ? "aborted" : "network",
          aborted ? "Yêu cầu đã dừng." : "Chưa nhận được phản hồi từ máy chủ.",
        );
      }
      if (!response.ok) {
        let code: string | undefined;
        try {
          const body: unknown = await response.json();
          if (
            body &&
            typeof body === "object" &&
            "error" in body &&
            typeof body.error === "string"
          )
            code = body.error;
        } catch {
          /* Non-JSON gateway errors keep their HTTP status. */
        }
        throw new ApiError(
          "http",
          `Yêu cầu bị từ chối (${response.status}).`,
          response.status,
          code,
        );
      }
      try {
        return decode(response.status === 204 ? null : await response.json());
      } catch {
        throw new ApiError(
          "decode",
          "Phản hồi chưa đúng hợp đồng dữ liệu.",
          response.status,
        );
      }
    },
  };
}
