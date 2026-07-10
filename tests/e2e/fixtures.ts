import { expect, test as base, type Page } from "@playwright/test";

import { FRONTEND_URL } from "./support/env";
import { loginByApi, resetE2EData } from "./support/e2eApi";
import type { ResetData, Role } from "./support/types";

type Fixtures = {
  seed: ResetData;
  loginAs: (page: Page, role: Role) => Promise<void>;
  authenticatePage: (page: Page, role: Role) => Promise<void>;
  authHeaders: (role: Role) => Promise<Record<string, string>>;
};

function isAllowedConsoleError(message: string): boolean {
  return [
    "Failed to load resource: the server responded with a status of 401",
    "Failed to load resource: the server responded with a status of 403",
    "Failed to load resource: the server responded with a status of 409",
    "[Store] Error al cargar cajas: Solo un usuario ADMIN puede realizar esta operación.",
    "[Store] Error al cargar sesiones: Solo un usuario ADMIN puede realizar esta operación.",
    "[Store] Error al cargar ventas: Solo un usuario ADMIN puede realizar esta operación.",
    "[Store] Error al cargar compras: Solo un usuario ADMIN puede realizar esta operación.",
    "[Store] Error al cargar cuentas por cobrar: Solo un usuario ADMIN puede realizar esta operación.",
    "[Store] Error al cargar pagos: Solo un usuario ADMIN puede realizar esta operación.",
    "Error restoring authenticated session ApiError: Su sesión ha expirado. Por favor, inicie sesión de nuevo.",
    "Access to fetch at 'http://127.0.0.1:8100/api/auth/refresh' from origin 'http://127.0.0.1:4173' has been blocked by CORS policy",
    "Failed to load resource: net::ERR_FAILED",
  ].some((allowed) => message.includes(allowed));
}

export const test = base.extend<Fixtures>({
  page: async ({ page }, run) => {
    const consoleErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error" && !isAllowedConsoleError(msg.text())) {
        consoleErrors.push(msg.text());
      }
    });

    page.on("pageerror", (error) => {
      if (!isAllowedConsoleError(error.message)) {
        consoleErrors.push(error.message);
      }
    });

    await run(page);
    expect(consoleErrors).toEqual([]);
  },

  seed: async ({ request }, run) => {
    const data = await resetE2EData(request);
    await run(data);
  },

  loginAs: async ({ seed }, run) => {
    await run(async (page, role) => {
      await page.goto(FRONTEND_URL);
      await page.evaluate(() => window.localStorage.clear());
      await page.context().clearCookies();
      await page.goto("/login");

      const email = role === "admin" ? seed.admin_email : seed.user_email;
      const password = role === "admin" ? seed.admin_password : seed.user_password;

      await page.getByTestId("login-email").fill(email);
      await page.getByTestId("login-password").fill(password);
      await page.getByTestId("login-submit").click();

      await expect(page).toHaveURL(`${FRONTEND_URL}/`);
      await expect(page.getByTestId("logout-button")).toBeVisible();
      await page.waitForLoadState("networkidle");
    });
  },

  authenticatePage: async ({ request, seed }, run) => {
    await run(async (page, role) => {
      const tokens = await loginByApi(request, role, seed);
      await page.goto(FRONTEND_URL);
      await page.evaluate(
        ([accessToken, refreshToken]) => {
          window.localStorage.setItem("bodega_access_token", accessToken);
          window.localStorage.setItem("bodega_refresh_token", refreshToken);
        },
        [tokens.access_token, tokens.refresh_token],
      );
    });
  },

  authHeaders: async ({ request, seed }, run) => {
    await run(async (role) => {
      const tokens = await loginByApi(request, role, seed);
      return { Authorization: `Bearer ${tokens.access_token}` };
    });
  },
});

export { expect } from "@playwright/test";
