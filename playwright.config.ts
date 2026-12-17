import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3217";

export default defineConfig({
  testDir: "./tests",
  forbidOnly: true,
  reporter: "dot",
  workers: 2,
  fullyParallel: true,
  retries: 0,
  use: {
    baseURL,
    headless: true,
    locale: "it-IT",
    timezoneId: "Europe/Rome",
    screenshot: "only-on-failure",
    trace: "off",
    video: "off"
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1366, height: 768 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }
  ],
  webServer: {
    env: { CI: "true", FORCE_COLOR: "0" },
    command: "npm run build && npm run start -- --hostname 127.0.0.1 --port 3217",
    url: baseURL,
    timeout: 180_000,
    reuseExistingServer: false
  }
});
