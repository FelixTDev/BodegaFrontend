import { expect, test } from "./fixtures";
import { API_URL } from "./support/env";

test("cash opening, validation, status display, duplicate prevention and closing work end-to-end", async ({
  page,
  request,
  seed,
  authenticatePage,
  authHeaders,
}) => {
  await authenticatePage(page, "admin");
  await page.goto("/caja");

  await expect(page.getByText("No hay caja aperturada")).toBeVisible();
  await page.getByTestId("open-cash-session").click();
  await page.getByTestId("cash-opening-amount").fill("-1");
  await page.getByTestId("submit-open-session").click();
  await expect(page.getByText("No hay caja aperturada")).toBeVisible();

  await page.getByTestId("cash-opening-amount").fill("150");
  await page.getByTestId("cash-box-select").selectOption(String(seed.box_id));
  await page.getByTestId("submit-open-session").click();

  await expect(page.getByText("SESIÓN ABIERTA")).toBeVisible();

  const headers = await authHeaders("admin");
  const duplicateResponse = await request.post(`${API_URL}/api/cash/sessions/open`, {
    headers,
    data: {
      caja_box_id: seed.box_id,
      operation_date: new Date().toISOString().slice(0, 10),
      opening_amount: 100,
    },
  });
  expect(duplicateResponse.status()).toBe(409);

  await page.getByTestId("open-close-session").click();
  await page.getByTestId("cash-closing-amount").fill("150");
  await page.getByTestId("submit-close-session").click();
  await expect(page.getByText(/Cierre perfecto|Cierre con faltante|Cierre con sobrante/)).toBeVisible();
});

test("backend cash errors are visible in the UI", async ({ page, authenticatePage }) => {
  await authenticatePage(page, "admin");
  await page.goto("/caja");
  await page.getByTestId("open-create-box").click();
  await page.getByTestId("box-name").fill("Caja Principal E2E");
  await page.getByTestId("submit-create-box").click();
  await expect(page.getByText("Error al crear la caja")).toBeVisible();
});
