import path from "node:path";
import { defineConfig } from "@playwright/test";

const port = process.env.SMOKE_PORT ?? "3107";
const baseURL = `http://localhost:${port}`;

// The smoke tests run on a build of the app of their own, with their own port and database, so the
// app you have open and its data aren't touched.
export default defineConfig({
  testDir: "tests/smoke",
  testMatch: "*.smoke.ts",
  workers: 1,
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    command: "pnpm db:reset && pnpm build && pnpm start",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 300_000,
    env: { PORT: port, DATABASE_FILE: path.join(import.meta.dirname, "var", "smoke", "smoke.db") },
  },
});
