import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    timezoneId: "Europe/Belgrade",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // Runs against the production build (npm run build first).
    command: `npx next start --port ${PORT}`,
    url: `http://localhost:${PORT}/sq`,
    reuseExistingServer: !process.env.CI,
    // Many tests share one IP; the limiter itself is covered by unit tests.
    env: { RESERVATION_RATE_LIMIT: "500" },
    timeout: 120_000,
  },
});
