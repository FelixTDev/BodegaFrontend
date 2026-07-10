import { expect, test } from "./fixtures";
import { FRONTEND_URL } from "./support/env";
import { issueTokenPair } from "./support/e2eApi";

test("admin can log in and log out from the UI", async ({ page, seed }) => {
  await page.goto("/login");

  await page.getByTestId("login-email").fill(seed.admin_email);
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("login-password")).toBeFocused();
  await page.getByTestId("login-password").fill(seed.admin_password);
  await page.keyboard.press("Tab");
  await expect(page.getByTestId("login-submit")).toBeFocused();

  await page.getByTestId("login-submit").click();
  await expect(page).toHaveURL(`${FRONTEND_URL}/`);
  await expect(page.getByTestId("logout-button")).toBeVisible();

  await page.getByTestId("logout-button").click();
  await expect(page).toHaveURL(`${FRONTEND_URL}/login`);
});

test("standard user can log in, invalid credentials are rejected, and private routes redirect to login", async ({
  page,
  seed,
}) => {
  await page.goto("/usuarios");
  await expect(page).toHaveURL(`${FRONTEND_URL}/login`);

  await page.getByTestId("login-email").fill(seed.user_email);
  await page.getByTestId("login-password").fill("wrong-password");
  await page.getByTestId("login-submit").click();
  await expect(page.getByText("Error al iniciar sesión")).toBeVisible();

  await page.getByTestId("login-email").fill(seed.user_email);
  await page.getByTestId("login-password").fill(seed.user_password);
  await page.getByTestId("login-submit").click();
  await expect(page).toHaveURL(`${FRONTEND_URL}/`);
});

test("session is restored on reload", async ({ page, loginAs }) => {
  await loginAs(page, "admin");
  await page.reload();
  await expect(page).toHaveURL(`${FRONTEND_URL}/`);
  await expect(page.getByTestId("logout-button")).toBeVisible();
});

test("expired access token is refreshed cleanly with a valid refresh token", async ({ page, request, seed, authenticatePage }) => {
  await authenticatePage(page, "admin");
  await page.goto("/usuarios");
  await expect(page).toHaveURL(`${FRONTEND_URL}/usuarios`);

  const tokens = await issueTokenPair(request, seed.admin_email, { accessExpired: true });
  await page.evaluate(([accessToken]) => {
    window.localStorage.setItem("bodega_access_token", accessToken);
  }, [tokens.access_token]);

  await page.reload();
  await expect(page).toHaveURL(`${FRONTEND_URL}/usuarios`);
  await expect(page.getByTestId("logout-button")).toBeVisible();
});

test("invalid or expired refresh token sends the user back to login", async ({ page, request, seed }) => {
  const tokens = await issueTokenPair(request, seed.admin_email, { accessExpired: true });

  await page.addInitScript(
    ([accessToken]) => {
      window.localStorage.setItem("bodega_access_token", accessToken);
      window.localStorage.setItem("bodega_refresh_token", "invalid-refresh-token");
    },
    [tokens.access_token],
  );

  await page.goto("/usuarios");
  await expect(page).toHaveURL(`${FRONTEND_URL}/login`);
});

test("logout is synchronized across tabs", async ({ browser, loginAs }) => {
  const context = await browser.newContext();
  const firstPage = await context.newPage();
  const secondPage = await context.newPage();

  await loginAs(firstPage, "admin");
  await secondPage.goto("/");
  await expect(secondPage).toHaveURL(`${FRONTEND_URL}/`);

  await firstPage.getByTestId("logout-button").click();
  await expect(firstPage).toHaveURL(`${FRONTEND_URL}/login`);
  await expect(secondPage).toHaveURL(`${FRONTEND_URL}/login`);

  await context.close();
});
