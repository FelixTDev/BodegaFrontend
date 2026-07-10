import { expect, test } from "./fixtures";
import { API_URL } from "./support/env";

test("purchases validate fields, calculate totals, update stock and prevent double submit", async ({
  page,
  request,
  seed,
  authenticatePage,
  authHeaders,
}) => {
  const headers = await authHeaders("admin");
  await authenticatePage(page, "admin");
  await page.goto("/compras");

  await expect(page.getByTestId("submit-purchase")).toBeDisabled();

  await page.getByTestId("purchase-product-select").selectOption(String(seed.product_ids.agua));
  await page.getByTestId("purchase-quantity").fill("4");
  await page.getByTestId("purchase-unit-cost").fill("2.00");
  await page.getByTestId("purchase-add-item").click();

  await page.getByTestId("submit-purchase").click();
  await expect(page.getByText("El proveedor es requerido")).toBeVisible();
  await expect(page.getByText("Número de documento requerido")).toBeVisible();
  await expect(page.locator("form").getByText("S/ 8.00")).toBeVisible();
  await expect(page.locator("form").getByText("S/ 1.44")).toBeVisible();
  await expect(page.locator("form").getByText("S/ 9.44")).toBeVisible();

  await page.getByTestId("purchase-supplier").selectOption(String(seed.supplier_id));
  await page.getByTestId("purchase-document-number").fill(`FAC-${Date.now()}`);

  const purchaseRequests: string[] = [];
  page.on("request", (req) => {
    if (req.method() === "POST" && req.url().endsWith("/api/purchases")) {
      purchaseRequests.push(req.url());
    }
  });

  await page.getByTestId("submit-purchase").dblclick();
  await expect(page.getByText("Compra registrada e inventario actualizado")).toBeVisible();
  expect(purchaseRequests).toHaveLength(1);

  const productsResponse = await request.get(`${API_URL}/api/products`, { headers });
  const productsBody = await productsResponse.json();
  const agua = (productsBody.data as Array<{ code: string; stock_current: number }>).find((product) => product.code === "E2E-AGUA-01");
  expect(agua?.stock_current).toBe(34);
});

test("purchase backend errors are visible in the UI", async ({ page, seed, authenticatePage }) => {
  await authenticatePage(page, "admin");
  await page.goto("/compras");

  await page.getByTestId("purchase-product-select").selectOption(String(seed.product_ids.agua));
  await page.getByTestId("purchase-quantity").fill("1");
  await page.getByTestId("purchase-unit-cost").fill("2.00");
  await page.getByTestId("purchase-add-item").click();
  await page.getByTestId("purchase-supplier").selectOption(String(seed.supplier_id));
  await page.getByTestId("purchase-document-number").fill("E2E-HIST-001");
  await page.getByTestId("submit-purchase").click();

  await expect(page.getByText("Error al registrar la compra")).toBeVisible();
});
