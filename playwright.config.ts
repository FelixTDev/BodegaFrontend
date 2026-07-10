import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";

const configDir = path.dirname(fileURLToPath(import.meta.url));
const frontendUrl = "http://127.0.0.1:4173";
const backendUrl = "http://127.0.0.1:8100";
const backendDir = process.env.BACKEND_E2E_DIR ?? path.resolve(configDir, "..", "BodegaBackend");
const backendPython =
  process.env.BACKEND_PYTHON_CMD ??
  (process.platform === "win32"
    ? path.join(backendDir, ".venv", "Scripts", "python.exe")
    : "python3");

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    baseURL: frontendUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    headless: true,
  },
  webServer: [
    {
      command: `"${backendPython}" scripts/run_e2e_server.py`,
      cwd: backendDir,
      url: `${backendUrl}/`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: "npm run dev -- --host 127.0.0.1 --port 4173 --mode e2e",
      cwd: "C:\\Users\\felix\\Downloads\\BodegaFrontend",
      url: frontendUrl,
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
      },
    },
  ],
});
