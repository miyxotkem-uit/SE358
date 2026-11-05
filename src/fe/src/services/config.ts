export interface ApiConfig {
  /** URL placeholder mặc định; chưa phải môi trường backend được triển khai. */
  baseUrl: string;
}

export function createApiConfig(
  baseUrl = "https://api.example.test/api/v1",
): ApiConfig {
  const url = new URL(baseUrl);
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "API base URL cần HTTP(S), không chứa tài khoản, query hoặc hash.",
    );
  }
  return { baseUrl: url.href.replace(/\/+$/, "") + "/" };
}
