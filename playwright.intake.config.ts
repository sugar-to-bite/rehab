import { defineConfig } from "@playwright/test";
import localConfig from "./playwright.plan.config";

// Stesso server locale esistente e browser del piano, scenario indipendente.
export default defineConfig({
  ...localConfig,
  testMatch: "valutazione-meniscale.spec.ts",
  outputDir: "test-results/assessment-local",
});
