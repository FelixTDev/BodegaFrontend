// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const authState = {
  user: null,
  loading: false,
  login: vi.fn(),
  register: vi.fn(),
};

const toastErrorMock = vi.fn();

vi.mock("@/app/providers/AuthProvider", () => ({
  useAuth: () => authState,
}));

vi.mock("sonner", () => ({
  toast: {
    error: toastErrorMock,
  },
}));

describe("LoginPage", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    authState.user = null;
    authState.loading = false;
    authState.login.mockReset();
    authState.register.mockReset();
    toastErrorMock.mockReset();
  });

  it("submits successful login credentials", async () => {
    const { LoginPage } = await import("./LoginPage");
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText("Correo Electrónico"), "admin@test.com");
    await user.type(screen.getByLabelText("Contraseña"), "password123");
    await user.click(screen.getByRole("button", { name: "Ingresar al Sistema" }));

    expect(authState.login).toHaveBeenCalledWith("admin@test.com", "password123");
  });

  it("shows an error when register passwords do not match", async () => {
    const { LoginPage } = await import("./LoginPage");
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: "Crear Cuenta" }));
    await user.type(screen.getByLabelText("Nombre Completo"), "Nuevo Usuario");
    await user.type(screen.getByLabelText("Correo Electrónico"), "nuevo@test.com");
    await user.type(screen.getByLabelText(/^Contraseña$/), "password123");
    await user.type(screen.getByLabelText("Confirmar Contraseña"), "password124");
    await user.click(screen.getByRole("button", { name: "Registrar Cuenta e Ingresar" }));

    expect(authState.register).not.toHaveBeenCalled();
    expect(toastErrorMock).toHaveBeenCalled();
  });
});
