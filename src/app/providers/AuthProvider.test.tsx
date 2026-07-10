// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "./AuthProvider";

const authServiceMock = vi.hoisted(() => ({
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  getMe: vi.fn(),
}));

const getAccessTokenMock = vi.hoisted(() => vi.fn());
const clearTokensMock = vi.hoisted(() => vi.fn());
const toastSuccessMock = vi.hoisted(() => vi.fn());
const toastErrorMock = vi.hoisted(() => vi.fn());
const toastInfoMock = vi.hoisted(() => vi.fn());

vi.mock("@/services/auth/authService", () => ({
  authService: authServiceMock,
}));

vi.mock("@/services/api/api", () => ({
  getAccessToken: getAccessTokenMock,
  clearTokens: clearTokensMock,
}));

vi.mock("sonner", () => ({
  toast: {
    success: toastSuccessMock,
    error: toastErrorMock,
    info: toastInfoMock,
  },
}));

function SnapshotConsumer() {
  const value = useAuth();
  useEffect(() => {
    // consume context updates during tests
  }, [value]);
  return (
    <div>
      <span>{value.loading ? "loading" : "ready"}</span>
      <span>{value.user?.full_name ?? "anonymous"}</span>
    </div>
  );
}

describe("AuthProvider", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.resetModules();
    authServiceMock.login.mockReset();
    authServiceMock.register.mockReset();
    authServiceMock.logout.mockReset();
    authServiceMock.getMe.mockReset();
    getAccessTokenMock.mockReset();
    clearTokensMock.mockReset();
    toastSuccessMock.mockReset();
    toastErrorMock.mockReset();
    toastInfoMock.mockReset();
  });

  it("restores a persisted session on mount", async () => {
    getAccessTokenMock.mockReturnValue("token");
    authServiceMock.getMe.mockResolvedValue({
      id: 1,
      email: "admin@test.com",
      full_name: "Admin",
      role: "admin",
      is_active: true,
    });

    render(
      <AuthProvider>
        <SnapshotConsumer />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByText("ready")).toBeInTheDocument());
    expect(screen.getByText("Admin")).toBeInTheDocument();
  });

  it("clears the session when the restored token is invalid", async () => {
    getAccessTokenMock.mockReturnValue("token");
    authServiceMock.getMe.mockRejectedValue(new Error("expired"));

    render(
      <AuthProvider>
        <SnapshotConsumer />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByText("ready")).toBeInTheDocument());
    expect(screen.getByText("anonymous")).toBeInTheDocument();
    expect(clearTokensMock).toHaveBeenCalled();
  });

  it("logs out when the token is removed from another tab", async () => {
    getAccessTokenMock.mockReturnValue("token");
    authServiceMock.getMe.mockResolvedValue({
      id: 1,
      email: "admin@test.com",
      full_name: "Admin",
      role: "admin",
      is_active: true,
    });

    render(
      <AuthProvider>
        <SnapshotConsumer />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByText("Admin")).toBeInTheDocument());

    getAccessTokenMock.mockReturnValue(null);

    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: "bodega_access_token", newValue: null }));
    });

    await waitFor(() => expect(screen.getByText("anonymous")).toBeInTheDocument());
  });
});
