// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

const requestMock = vi.fn();
const setAccessTokenMock = vi.fn();
const setRefreshTokenMock = vi.fn();
const clearTokensMock = vi.fn();

vi.mock("@/services/api/api", () => ({
  request: requestMock,
  setAccessToken: setAccessTokenMock,
  setRefreshToken: setRefreshTokenMock,
  clearTokens: clearTokensMock,
}));

describe("authService administrative user creation", () => {
  beforeEach(() => {
    vi.resetModules();
    requestMock.mockReset();
    setAccessTokenMock.mockReset();
    setRefreshTokenMock.mockReset();
    clearTokensMock.mockReset();
  });

  it("does not replace current tokens when an admin creates a user", async () => {
    requestMock.mockResolvedValue({
      access_token: "new-access",
      refresh_token: "new-refresh",
      user: { id: 99, email: "user@test.com", full_name: "Nuevo", role: "user", is_active: true },
    });

    const { authService } = await import("./authService");

    await authService.createUserByAdmin("user@test.com", "Nuevo", "secret123");

    expect(setAccessTokenMock).not.toHaveBeenCalled();
    expect(setRefreshTokenMock).not.toHaveBeenCalled();
  });
});
