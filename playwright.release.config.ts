import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

export default defineConfig({
  ...base,
  webServer: { ...base.webServer, command: "node scripts/serve-release.mjs" },
  outputDir: "test-results/release",
  reporter: [["list"], ["html", { outputFolder: "playwright-report/release", open: "never" }]],
  projects: base.projects
    ?.filter(({ name }) => name === "chromium" || name === "webkit")
    .map((project) => ({
      ...project,
      testMatch: [
        "**/e2e/{journey,links,mission-control,navigation,sharing}.spec.ts",
        "**/e2e/projects/*.spec.ts",
        "**/release/*.spec.ts",
      ],
    })),
});
