import { expect, test } from "./fixtures";
import { FRONTEND_URL } from "./support/env";

test("admin can create users without losing the current session, and the new user can log in", async ({
  browser,
  page,
  authenticatePage,
}) => {
  const uniqueEmail = `nuevo-${Date.now()}@example.com`;

  await authenticatePage(page, "admin");
  await page.goto("/usuarios");
  await page.getByTestId("open-create-user").click();
  await page.getByTestId("create-user-name").fill("Usuario Nuevo");
  await page.getByTestId("create-user-email").fill(uniqueEmail);
  await page.getByTestId("create-user-password").fill("Password123");
  await page.getByTestId("create-user-role").selectOption("user");
  await page.getByTestId("submit-create-user").click();

  await expect(page.getByText("Usuario creado con éxito")).toBeVisible();
  await expect(page.getByText(uniqueEmail)).toBeVisible();
  await expect(page).toHaveURL(`${FRONTEND_URL}/usuarios`);
  await expect(page.getByTestId("logout-button")).toBeVisible();

  const freshContext = await browser.newContext();
  const freshPage = await freshContext.newPage();
  await freshPage.goto("/login");
  await freshPage.getByTestId("login-email").fill(uniqueEmail);
  await freshPage.getByTestId("login-password").fill("Password123");
  await freshPage.getByTestId("login-submit").click();
  await expect(freshPage).toHaveURL(`${FRONTEND_URL}/`);
  await freshContext.close();
});

test("user creation validates required fields and prevents double submit", async ({ page, authenticatePage }) => {
  const requestUrls: string[] = [];

  await authenticatePage(page, "admin");
  await page.goto("/usuarios");
  await page.getByTestId("open-create-user").click();
  await page.getByTestId("submit-create-user").click();

  await expect(page.getByText("El nombre es requerido")).toBeVisible();
  await expect(page.getByText("El correo es requerido")).toBeVisible();
  await expect(page.getByText("La contraseña es requerida")).toBeVisible();

  await page.getByTestId("create-user-name").fill("Envio Doble");
  await page.getByTestId("create-user-email").fill(`double-${Date.now()}@example.com`);
  await page.getByTestId("create-user-password").fill("Password123");

  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith("/api/users")) {
      requestUrls.push(request.url());
    }
  });

  await page.getByTestId("submit-create-user").dblclick();
  await expect(page.getByTestId("submit-create-user")).toBeDisabled();
  await expect(page.getByText("Usuario creado con éxito")).toBeVisible();
  expect(requestUrls).toHaveLength(1);
});
