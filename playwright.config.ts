import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:3000";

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
    screenshot: "off",
    trace: "off",
    video: "off"
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1366, height: 768 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: "small", use: { viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true } },
    { name: "wide", use: { viewport: { width: 1920, height: 1080 } } }
  ],
  webServer: {
    env: { REHAB_APP_URL: baseURL, CI: "true", FORCE_COLOR: "0" },
    command: "npm run build && npm run start -- --hostname 127.0.0.1 --port 3000",
    url: baseURL,
    timeout: 180_000,
    reuseExistingServer: false
  }
});
