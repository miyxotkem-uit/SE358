import { defineConfig } from "@playwright/test";

const externalBaseUrl = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: "./e2e",
  testIgnore: ["**/provider-bridge.spec.ts", "**/hm2-provider.spec.ts"],
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 2,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: externalBaseUrl ?? "http://127.0.0.1:5188",
    browserName: "chromium",
    channel: process.env.PLAYWRIGHT_CHANNEL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 960 } } },
    { name: "tablet", use: { viewport: { width: 768, height: 1024 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
  ],
  webServer: externalBaseUrl
    ? undefined
    : {
        env: {
          VITE_AUTH_MODE: "mock",
          VITE_USE_MOCK: "true",
          VITE_PERMISSION_MODE:
            process.env.HM2_PREVIEW === "1" ? "mock" : "http",
        },
        command:
          "node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5188 --strictPort",
        url: "http://127.0.0.1:5188",
        reuseExistingServer: false,
      },
});
