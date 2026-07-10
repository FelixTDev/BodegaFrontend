import { expect, test } from "./fixtures";
import { API_URL } from "./support/env";

test("credit sales generate receivables and payments update balances correctly", async ({
  page,
  request,
  seed,
  authenticatePage,
  authHeaders,
}) => {
  const headers = await authHeaders("admin");
  const openSessionResponse = await request.post(`${API_URL}/api/cash/sessions/open`, {
    headers,
    data: {
      caja_box_id: seed.box_id,
      operation_date: new Date().toISOString().slice(0, 10),
      opening_amount: 100,
    },
  });
  expect(openSessionResponse.ok()).toBeTruthy();

  await authenticatePage(page, "admin");
  await page.goto("/pos");
  await page.getByTestId("product-card-E2E-INKA-01").click();
  await page.getByTestId("pos-venta-type").selectOption("FIADO");
  await page.getByTestId("pos-credit-client").selectOption(String(seed.client_id));
  await page.getByTestId("submit-sale").click();
  await expect(page.getByText("Venta registrada exitosamente")).toBeVisible();

  await page.goto("/cuentas-cobrar");
  const collectButtons = page.locator('[data-testid^="collect-payment-"]');
  await expect(collectButtons).toHaveCount(2);
  await collectButtons.first().click();
  await page.getByTestId("payment-document-number").fill(`REC-${Date.now()}`);
  await page.getByTestId("payment-amount").fill("3");
  await page.getByTestId("submit-payment").click();
  await expect(page.getByText("Abono registrado con éxito")).toBeVisible();

  await collectButtons.first().click();
  await page.getByTestId("payment-document-number").fill(`REC-${Date.now()}-2`);
  await page.getByTestId("payment-amount").fill("999");
  await page.getByTestId("submit-payment").click();
  await expect(page.getByText("Monto excedido")).toBeVisible();

  await page.getByTestId("payment-amount").fill("2.9");
  const paymentRequests: string[] = [];
  page.on("request", (req) => {
    if (req.method() === "POST" && req.url().endsWith("/api/receivables/payments")) {
      paymentRequests.push(req.url());
    }
  });
  await page.getByTestId("submit-payment").dblclick();
  await expect(page.getByText("Abono registrado con éxito")).toBeVisible();
  expect(paymentRequests).toHaveLength(1);
});

test("receivables backend errors are visible in the UI", async ({ page, request, seed, authenticatePage, authHeaders }) => {
  const headers = await authHeaders("admin");
  const openSessionResponse = await request.post(`${API_URL}/api/cash/sessions/open`, {
    headers,
    data: {
      caja_box_id: seed.box_id,
      operation_date: new Date().toISOString().slice(0, 10),
      opening_amount: 100,
    },
  });
  expect(openSessionResponse.ok()).toBeTruthy();

  await authenticatePage(page, "admin");
  await page.goto("/cuentas-cobrar");
  const collectButtons = page.locator('[data-testid^="collect-payment-"]');
  await expect(collectButtons).toHaveCount(1);
  await collectButtons.first().click();
  await page.getByTestId("payment-document-number").fill("DUPLICATE-REC");
  await page.getByTestId("payment-amount").fill("10");
  await page.getByTestId("submit-payment").click();
  await expect(page.getByText("Abono registrado con éxito")).toBeVisible();

  await collectButtons.first().click();
  await page.getByTestId("payment-document-number").fill("DUPLICATE-REC");
  await page.getByTestId("payment-amount").fill("10");
  await page.getByTestId("submit-payment").click();
  await expect(page.getByText("Error al registrar abono")).toBeVisible();
});
