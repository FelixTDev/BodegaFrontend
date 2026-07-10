import { expect, test } from "./fixtures";
import { API_URL } from "./support/env";

test("POS requires an open cash session before selling", async ({ page, authenticatePage }) => {
  await authenticatePage(page, "admin");
  await page.goto("/pos");
  await expect(page.getByText("Operación de Ventas Suspendida")).toBeVisible();
});

test("POS supports cart edits, calculations, insufficient cash checks, stock updates and double-submit protection", async ({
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
  await expect(page.getByText("El ticket de venta está vacío.")).toBeVisible();

  await page.getByTestId("product-card-E2E-INKA-01").click();
  await page.getByTestId("product-card-E2E-AGUA-01").click();
  await page.getByTestId("increase-cart-item-E2E-INKA-01").click();

  await expect(page.getByTestId("pos-subtotal")).toHaveText("S/ 12.50");
  await expect(page.getByTestId("pos-tax")).toHaveText("S/ 2.25");
  await expect(page.getByTestId("pos-total")).toHaveText("S/ 14.75");

  await page.getByTestId("decrease-cart-item-E2E-AGUA-01").click();
  await expect(page.getByTestId("cart-item-E2E-AGUA-01")).toHaveCount(0);

  await page.getByTestId("cash-received").fill("10");
  await page.getByTestId("submit-sale").click();
  await expect(page.getByText("Efectivo insuficiente")).toBeVisible();

  const saleRequests: string[] = [];
  page.on("request", (req) => {
    if (req.method() === "POST" && req.url().endsWith("/api/sales")) {
      saleRequests.push(req.url());
    }
  });

  await page.getByTestId("cash-received").fill("20");
  await expect(page.getByTestId("pos-change")).toHaveText("S/ 8.20");
  await page.getByTestId("submit-sale").dblclick();
  await expect(page.getByText("Venta registrada exitosamente")).toBeVisible();
  expect(saleRequests).toHaveLength(1);

  const productsResponse = await request.get(`${API_URL}/api/products`, { headers });
  const productsBody = await productsResponse.json();
  const inka = (productsBody.data as Array<{ code: string; stock_current: number }>).find((product) => product.code === "E2E-INKA-01");
  expect(inka?.stock_current).toBe(18);
});

test("POS shows backend sale rejections cleanly", async ({ page, request, seed, authenticatePage, authHeaders }) => {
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
  const openSessionBody = await openSessionResponse.json();
  const sessionId = openSessionBody.data.id as number;

  await authenticatePage(page, "admin");
  await page.goto("/pos");
  await page.getByTestId("product-card-E2E-INKA-01").click();
  await page.getByTestId("increase-cart-item-E2E-INKA-01").click();
  await page.getByTestId("increase-cart-item-E2E-INKA-01").click();
  await page.getByTestId("increase-cart-item-E2E-INKA-01").click();

  await request.post(`${API_URL}/api/sales`, {
    headers,
    data: {
      number: `API-PREEMPT-${Date.now()}`,
      venta_type: "CONTADO",
      cliente_id: null,
      caja_session_id: sessionId,
      subtotal: 85,
      tax: 15.3,
      total: 100.3,
      payment_method: "EFECTIVO",
      details: [{ producto_id: seed.product_ids.inka_cola, quantity: 17, unit_price: 5 }],
    },
  });

  await page.getByTestId("cash-received").fill("25");
  await page.getByTestId("submit-sale").click();
  await expect(page.getByText("Error al registrar la venta")).toBeVisible();
});
