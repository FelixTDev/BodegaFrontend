// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

const API_BASE = "http://api.test";

vi.mock("@/shared/utils/env", () => ({
  getApiBaseUrl: () => API_BASE,
}));

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("api token refresh flow", () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("rejects all concurrent requests when refresh fails", async () => {
    localStorage.setItem("bodega_access_token", "expired-access");
    localStorage.setItem("bodega_refresh_token", "expired-refresh");

    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ detail: "Unauthorized" }, 401))
      .mockResolvedValueOnce(jsonResponse({ detail: "Unauthorized" }, 401))
      .mockResolvedValueOnce(jsonResponse({ detail: "Unauthorized" }, 401));

    vi.stubGlobal("fetch", fetchMock);

    const unauthorizedHandler = vi.fn();
    window.addEventListener("unauthorized", unauthorizedHandler);

    const { request } = await import("./api");

    const pending = Promise.allSettled([
      request("/api/a"),
      request("/api/b"),
    ]);

    await expect(pending).resolves.toEqual([
      expect.objectContaining({ status: "rejected" }),
      expect.objectContaining({ status: "rejected" }),
    ]);

    expect(unauthorizedHandler).toHaveBeenCalled();
  });

  it("retries concurrent requests once when refresh succeeds", async () => {
    localStorage.setItem("bodega_access_token", "expired-access");
    localStorage.setItem("bodega_refresh_token", "valid-refresh");

    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ detail: "Unauthorized" }, 401))
      .mockResolvedValueOnce(jsonResponse({ detail: "Unauthorized" }, 401))
      .mockResolvedValueOnce(
        jsonResponse({ access_token: "new-access", refresh_token: "new-refresh" }, 200),
      )
      .mockResolvedValueOnce(jsonResponse({ success: true, data: { ok: "a" } }, 200))
      .mockResolvedValueOnce(jsonResponse({ success: true, data: { ok: "b" } }, 200));

    vi.stubGlobal("fetch", fetchMock);

    const { request, getAccessToken, getRefreshToken } = await import("./api");

    await expect(
      Promise.all([request("/api/a"), request("/api/b")]),
    ).resolves.toEqual([{ ok: "a" }, { ok: "b" }]);

    expect(getAccessToken()).toBe("new-access");
    expect(getRefreshToken()).toBe("new-refresh");
  });

  it("fails immediately when no refresh token exists", async () => {
    localStorage.setItem("bodega_access_token", "expired-access");

    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockResolvedValueOnce(jsonResponse({ detail: "Unauthorized" }, 401)),
    );

    const unauthorizedHandler = vi.fn();
    window.addEventListener("unauthorized", unauthorizedHandler);

    const { request } = await import("./api");

    await expect(request("/api/a")).rejects.toMatchObject({ status: 401 });
    expect(unauthorizedHandler).toHaveBeenCalled();
  });

  it("ends the session when the retried request returns 401 again", async () => {
    localStorage.setItem("bodega_access_token", "expired-access");
    localStorage.setItem("bodega_refresh_token", "valid-refresh");

    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ detail: "Unauthorized" }, 401))
      .mockResolvedValueOnce(
        jsonResponse({ access_token: "new-access", refresh_token: "new-refresh" }, 200),
      )
      .mockResolvedValueOnce(jsonResponse({ detail: "Unauthorized again" }, 401));

    vi.stubGlobal("fetch", fetchMock);

    const unauthorizedHandler = vi.fn();
    window.addEventListener("unauthorized", unauthorizedHandler);

    const { request, getAccessToken } = await import("./api");

    await expect(request("/api/a")).rejects.toMatchObject({ status: 401 });
    expect(unauthorizedHandler).toHaveBeenCalled();
    expect(getAccessToken()).toBeNull();
  });
});
