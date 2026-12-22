import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";
const desktop = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };

const functional = /\/(e2e|accessibility)\/.*\.spec\.ts$/;
const release = /\/release\/.*\.spec\.ts$/;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  updateSnapshots: "none",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  timeout: 45_000,

  expect: {
    timeout: 8000,
    toHaveScreenshot: { animations: "disabled", maxDiffPixelRatio: 0.001, scale: "css" },
  },

  reporter: [["list"], ["html", { open: "never" }]],

  use: {
    baseURL,
    viewport: desktop,
    reducedMotion: "reduce",
    locale: "en-US",
    timezoneId: "UTC",
    trace: "retain-on-failure",
    video: "retain-on-failure",
    screenshot: "only-on-failure",
  },

  webServer: {
    command: "npm run preview",
    env: { PORT: "" },
    url: baseURL,
    reuseExistingServer: false,
  },

  projects: [
    { name: "chromium", testMatch: [functional, release], use: { browserName: "chromium" } },
    {
      name: "mobile",
      testMatch: functional,
      use: { browserName: "chromium", viewport: phone, isMobile: true, hasTouch: true },
    },
    { name: "firefox", testMatch: functional, use: { browserName: "firefox" } },
    {
      name: "webkit",
      testMatch: [functional, release],
      use: { browserName: "webkit", viewport: phone, isMobile: true, hasTouch: true },
    },
    // The committed screenshots use the Linux fonts and browsers in the CI image.
    ...(process.env.CI || process.env.PLAYWRIGHT_VISUAL === "1"
      ? [
          {
            name: "visual",
            testMatch: /\/visual\/.*\.spec\.ts$/,
            snapshotPathTemplate: "{testDir}/visual/snapshots/{arg}{ext}",
            use: { browserName: "chromium" as const, deviceScaleFactor: 1 },
          },
        ]
      : []),
  ],
});
