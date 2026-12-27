import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./prototype-tests",
  reporter: "dot",
  forbidOnly: true,
  workers: 1,
  retries: 0,
  use: { baseURL: "http://127.0.0.1:3001", locale: "it-IT", timezoneId: "Europe/Rome", trace: "off", video: "off", channel: process.env.PLAYWRIGHT_CHANNEL },
  projects: [
    { name: "desktop", use: { viewport: { width: 1366, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: "small", use: { viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3001",
    env: { REHAB_ASSESSMENT_PREVIEW: "1", NEXT_TELEMETRY_DISABLED: "1" },
    url: "http://127.0.0.1:3001/prova-valutazione",
    timeout: 120000,
    reuseExistingServer: !process.env.CI,
  },
});
