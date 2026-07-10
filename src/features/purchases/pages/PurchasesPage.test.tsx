// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const storeState = {
  purchases: [],
  registerPurchase: vi.fn(),
};

const supplierServiceMock = {
  listSuppliers: vi.fn(),
};

const productServiceMock = {
  listProducts: vi.fn(),
};

vi.mock("@/app/providers/StoreProvider", () => ({
  useStore: () => storeState,
}));

vi.mock("@/services/suppliers/supplierService", () => ({
  supplierService: supplierServiceMock,
}));

vi.mock("@/services/products/productService", () => ({
  productService: productServiceMock,
}));

describe("PurchasesPage", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    storeState.registerPurchase.mockReset();
    supplierServiceMock.listSuppliers.mockResolvedValue([{ id: 1, business_name: "Proveedor Uno" }]);
    productServiceMock.listProducts.mockResolvedValue([
      {
        id: 1,
        code: "SKU1",
        name: "Arroz",
        categoria_id: null,
        brand: "Marca",
        unit_measure: "uni",
        venta_price: 10,
        unit_cost: 7,
        stock_current: 10,
        stock_minimum: 2,
      },
    ]);
  });

  it("calculates purchase totals and submits the payload", async () => {
    const { PurchasesPage } = await import("./PurchasesPage");
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <PurchasesPage />
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText("Proveedor Uno")).toBeInTheDocument());
    const selects = screen.getAllByRole("combobox");
    const productSelect = selects[0];
    const supplierSelect = selects[1];
    const numberInputs = screen.getAllByRole("spinbutton");
    const quantityInput = numberInputs[0];
    const costInput = numberInputs[1];

    await user.selectOptions(productSelect, "1");
    await user.clear(quantityInput);
    await user.type(quantityInput, "2");
    await user.clear(costInput);
    await user.type(costInput, "7");
    await user.click(screen.getByRole("button", { name: "Añadir" }));

    expect(screen.getAllByText("S/ 14.00").length).toBeGreaterThan(0);
    expect(screen.getByText("S/ 2.52")).toBeInTheDocument();
    expect(screen.getByText("S/ 16.52")).toBeInTheDocument();

    await user.selectOptions(supplierSelect, "1");
    await user.type(screen.getByLabelText("Número de Documento"), "F001-123");
    await user.click(screen.getByRole("button", { name: "Registrar Compra" }));

    await waitFor(() =>
      expect(storeState.registerPurchase).toHaveBeenCalledWith(
        expect.objectContaining({
          proveedor_id: 1,
          subtotal: 14,
          tax: 2.52,
          total: 16.52,
        }),
      ),
    );
  });
});
