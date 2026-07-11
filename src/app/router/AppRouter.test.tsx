// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@/shared/types/api";

const authState = vi.hoisted(() => ({
  user: null as User | null,
  loading: false,
}));

const storeProviderSpy = vi.fn(
  ({ children }: { children: React.ReactNode }) => <div data-testid="store-provider">{children}</div>,
);

vi.mock("@/app/providers/AuthProvider", () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({
    user: authState.user,
    loading: authState.loading,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    isAuthenticated: !!authState.user,
    isAdmin: authState.user?.role === "admin",
  }),
}));

vi.mock("@/app/providers/StoreProvider", () => ({
  StoreProvider: storeProviderSpy,
  useStore: () => ({
    activeSession: null,
    sales: [],
    purchases: [],
    receivables: [],
    payments: [],
    boxes: [],
    sessions: [],
    storeLoading: false,
  }),
}));

vi.mock("@/app/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/features/auth/pages/LoginPage", () => ({ LoginPage: () => <div>Login Page</div> }));
vi.mock("@/features/dashboard/pages/DashboardPage", () => ({ DashboardPage: () => <div>Dashboard Page</div> }));
vi.mock("@/features/users/pages/UsersPage", () => ({ UsersPage: () => <div>Users Page</div> }));
vi.mock("@/features/categories/pages/CategoriesPage", () => ({ CategoriesPage: () => <div>Categories</div> }));
vi.mock("@/features/products/pages/ProductsPage", () => ({ ProductsPage: () => <div>Products</div> }));
vi.mock("@/features/clients/pages/ClientsPage", () => ({ ClientsPage: () => <div>Clients</div> }));
vi.mock("@/features/suppliers/pages/SuppliersPage", () => ({ SuppliersPage: () => <div>Suppliers</div> }));
vi.mock("@/features/cash/pages/CashPage", () => ({ CashPage: () => <div>Cash</div> }));
vi.mock("@/features/purchases/pages/PurchasesPage", () => ({ PurchasesPage: () => <div>Purchases</div> }));
vi.mock("@/features/sales-pos/pages/SalesPOSPage", () => ({ SalesPOSPage: () => <div>POS</div> }));
vi.mock("@/features/receivables/pages/ReceivablesPage", () => ({ ReceivablesPage: () => <div>Receivables</div> }));
vi.mock("@/features/inventory/pages/InventoryPage", () => ({ InventoryPage: () => <div>Inventory</div> }));
vi.mock("@/features/profile/pages/ProfilePage", () => ({ ProfilePage: () => <div>Profile</div> }));

vi.mock("@/shared/ui/ui-components", () => ({
  UnauthorizedPage: () => <div>Unauthorized Page</div>,
}));

describe("AppRouter role protection", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    authState.user = null;
    authState.loading = false;
    storeProviderSpy.mockClear();
  });

  it("redirects a non-authenticated user to login", async () => {
    const { default: AppRouter } = await import("./AppRouter");

    render(
      <MemoryRouter initialEntries={["/usuarios"]}>
        <AppRouter />
      </MemoryRouter>,
    );

    expect(screen.getByText("Login Page")).toBeInTheDocument();
    expect(storeProviderSpy).not.toHaveBeenCalled();
  });

  it("blocks a regular user from /usuarios and redirects to profile", async () => {
    authState.user = {
      id: 1,
      email: "user@test.com",
      full_name: "User",
      role: "user",
      is_active: true,
    };

    const { default: AppRouter } = await import("./AppRouter");

    render(
      <MemoryRouter initialEntries={["/usuarios"]}>
        <AppRouter />
      </MemoryRouter>,
    );

    expect(screen.queryByText("Users Page")).not.toBeInTheDocument();
    expect(screen.getByText("Profile")).toBeInTheDocument();
  });

  it("allows a regular user to access / and view Dashboard Page", async () => {
    authState.user = {
      id: 1,
      email: "user@test.com",
      full_name: "User",
      role: "user",
      is_active: true,
    };

    const { default: AppRouter } = await import("./AppRouter");

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRouter />
      </MemoryRouter>,
    );

    expect(screen.getByText("Dashboard Page")).toBeInTheDocument();
  });

  it("allows an admin user to access / and view Dashboard Page", async () => {
    authState.user = {
      id: 2,
      email: "admin@test.com",
      full_name: "Admin",
      role: "admin",
      is_active: true,
    };

    const { default: AppRouter } = await import("./AppRouter");

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRouter />
      </MemoryRouter>,
    );

    expect(screen.getByText("Dashboard Page")).toBeInTheDocument();
  });

  it("allows an admin user to access /usuarios", async () => {
    authState.user = {
      id: 2,
      email: "admin@test.com",
      full_name: "Admin",
      role: "admin",
      is_active: true,
    };

    const { default: AppRouter } = await import("./AppRouter");

    render(
      <MemoryRouter initialEntries={["/usuarios"]}>
        <AppRouter />
      </MemoryRouter>,
    );

    expect(screen.getByText("Users Page")).toBeInTheDocument();
    expect(storeProviderSpy).toHaveBeenCalled();
  });

  it("keeps protected routes suspended while auth is loading", async () => {
    authState.loading = true;

    const { default: AppRouter } = await import("./AppRouter");

    render(
      <MemoryRouter initialEntries={["/usuarios"]}>
        <AppRouter />
      </MemoryRouter>,
    );

    expect(screen.getByText("Cargando sistema...")).toBeInTheDocument();
    expect(screen.queryByText("Users Page")).not.toBeInTheDocument();
    expect(storeProviderSpy).not.toHaveBeenCalled();
  });

  it("does not mount StoreProvider on /login", async () => {
    const { default: AppRouter } = await import("./AppRouter");

    render(
      <MemoryRouter initialEntries={["/login"]}>
        <AppRouter />
      </MemoryRouter>,
    );

    expect(screen.getByText("Login Page")).toBeInTheDocument();
    expect(storeProviderSpy).not.toHaveBeenCalled();
  });
});
