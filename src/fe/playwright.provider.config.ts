import { defineConfig } from "@playwright/test";

// Uses the loopback test bridge, not Supabase cloud. Start npm run test:bridge first.
const provider = process.env.HM1_BRIDGE_SUPABASE_URL;
if (!provider || new URL(provider).hostname !== "127.0.0.1")
  throw new Error(
    "HM1_BRIDGE_SUPABASE_URL must point to the local test fixture.",
  );

export default defineConfig({
  testDir: "./e2e",
  testMatch: ["provider-bridge.spec.ts", "hm2-provider.spec.ts"],
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:5189",
    browserName: "chromium",
    channel: process.env.PLAYWRIGHT_CHANNEL,
  },
  webServer: {
    command:
      "node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5189 --strictPort",
    url: "http://127.0.0.1:5189",
    reuseExistingServer: false,
    env: {
      VITE_AUTH_MODE: "supabase",
      VITE_PERMISSION_MODE: "http",
      VITE_SUPABASE_URL: provider,
      VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_local_test_fixture",
      VITE_API_BASE_URL: "http://127.0.0.1:8089/api/v1",
    },
  },
});
