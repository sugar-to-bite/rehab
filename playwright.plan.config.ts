import { defineConfig } from "@playwright/test";

const target = new URL(process.env.REHAB_TEST_URL ?? "http://localhost:3000");
if (target.protocol !== "http:" || !["localhost", "127.0.0.1"].includes(target.hostname) || target.pathname !== "/" || target.search || target.hash || target.username || target.password) {
  throw new Error("REHAB_TEST_URL deve essere un’origine HTTP locale, ad esempio http://localhost:3000.");
}

// Riutilizza il server già aperto: nessun secondo next dev e nessuna build/deploy.
export default defineConfig({
  testDir: "./local-tests",
  testMatch: "piano-paziente.spec.ts",
  forbidOnly: true,
  workers: 1,
  retries: 0,
  timeout: 120000,
  expect: { timeout: 15000 },
  reporter: "list",
  outputDir: "test-results/plan-local",
  use: {
    actionTimeout: 15000,
    navigationTimeout: 45000,
    baseURL: target.origin,
    channel: process.env.PLAYWRIGHT_CHANNEL ?? "msedge",
    locale: "it-IT",
    timezoneId: "Europe/Rome",
    viewport: { width: 1366, height: 900 },
    screenshot: "only-on-failure",
    trace: "off",
    video: "off",
  },
});
