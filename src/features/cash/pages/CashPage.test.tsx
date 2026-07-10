// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const storeState = {
  boxes: [{ id: 1, name: "Caja Principal" }],
  sessions: [],
  activeSession: null,
  createCaja: vi.fn(),
  openCajaSession: vi.fn(),
  closeCajaSession: vi.fn(),
};

vi.mock("@/app/providers/StoreProvider", () => ({
  useStore: () => storeState,
}));

vi.mock("@/shared/ui/ui-components", async () => {
  const actual = await vi.importActual<typeof import("@/shared/ui/ui-components")>("@/shared/ui/ui-components");
  return {
    ...actual,
    FormModal: ({
      isOpen,
      children,
    }: {
      isOpen: boolean;
      children: React.ReactNode;
    }) => (isOpen ? <div>{children}</div> : null),
  };
});

describe("CashPage", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    storeState.createCaja.mockReset();
    storeState.openCajaSession.mockReset();
    storeState.closeCajaSession.mockReset();
    storeState.activeSession = null;
    storeState.sessions = [];
  });

  it("opens a cash session with the submitted values", async () => {
    const { CashPage } = await import("./CashPage");
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <CashPage />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: "Aperturar Turno de Caja" }));
    const openingAmountInput = screen.getByDisplayValue("100");
    await user.clear(openingAmountInput);
    await user.type(openingAmountInput, "250");
    await user.click(screen.getByRole("button", { name: "Confirmar Apertura" }));

    await waitFor(() =>
      expect(storeState.openCajaSession).toHaveBeenCalledWith(
        1,
        expect.any(String),
        250,
      ),
    );
  });
});
