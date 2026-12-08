import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./test/e2e",
  workers: 1,
  timeout: 30000,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3108",
    headless: true,
    viewport: { width: 1440, height: 900 },
    launchOptions: process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : {},
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node test/server.mjs",
    url: "http://127.0.0.1:3108",
    reuseExistingServer: false,
    timeout: 15000,
  },
});
