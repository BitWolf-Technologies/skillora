import { defineConfig, devices } from "@playwright/test";
const live = process.env.PLAYWRIGHT_BASE_URL;
export default defineConfig({
  testDir: "apps/web/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: live ? 180000 : 90000,
  expect: { timeout: live ? 60000 : 15000 },
  reporter: "list",
  use: {
    baseURL: live || "http://localhost:3200",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    ...(process.env.PLAYWRIGHT_CHANNEL
      ? { channel: process.env.PLAYWRIGHT_CHANNEL }
      : {}),
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  ...(live
    ? {}
    : {
        webServer: {
          command: "node scripts/demo.mjs --production",
          url: "http://localhost:3200",
          reuseExistingServer: !process.env.CI,
          timeout: 120000,
          gracefulShutdown: { signal: "SIGTERM", timeout: 10000 },
        },
      }),
});
