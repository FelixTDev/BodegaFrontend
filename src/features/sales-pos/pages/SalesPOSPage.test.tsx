// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const registerSaleMock = vi.fn();
const productServiceMock = {
  listProducts: vi.fn(),
};
const clientServiceMock = {
  listClients: vi.fn(),
};
const storeState = {
  activeSession: { id: 10 },
  registerSale: registerSaleMock,
};

vi.mock("@/app/providers/StoreProvider", () => ({
  useStore: () => storeState,
}));

vi.mock("@/services/products/productService", () => ({
  productService: productServiceMock,
}));

vi.mock("@/services/clients/clientService", () => ({
  clientService: clientServiceMock,
}));

describe("SalesPOSPage", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    registerSaleMock.mockReset();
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
    clientServiceMock.listClients.mockResolvedValue([]);
  });

  it("calculates totals and change for cash sales", async () => {
    const { SalesPOSPage } = await import("./SalesPOSPage");
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <SalesPOSPage />
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText("Arroz")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: /Arroz/i }));

    expect(screen.getAllByText("S/ 10.00").length).toBeGreaterThan(0);
    expect(screen.getByText("S/ 1.80")).toBeInTheDocument();
    expect(screen.getByText("S/ 11.80")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Efectivo recibido"), "20");
    expect(screen.getByText("S/ 8.20")).toBeInTheDocument();
  });

  it("prevents double submission while registering a sale", async () => {
    let resolveSale: (() => void) | undefined;
    registerSaleMock.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveSale = resolve;
        }),
    );

    const { SalesPOSPage } = await import("./SalesPOSPage");
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <SalesPOSPage />
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText("Arroz")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: /Arroz/i }));
    await user.type(screen.getByLabelText("Efectivo recibido"), "20");

    const submit = screen.getByRole("button", { name: "Registrar Venta (Ticket)" });
    await user.click(submit);
    await user.click(submit);

    expect(registerSaleMock).toHaveBeenCalledTimes(1);

    if (resolveSale) {
      resolveSale();
    }
  });
});
