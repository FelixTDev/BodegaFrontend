// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("getApiBaseUrl", () => {
  it("uses localhost fallback during development when VITE_API_URL is missing", async () => {
    vi.stubEnv("MODE", "development");
    vi.stubEnv("VITE_API_URL", "");

    const { getApiBaseUrl } = await import("./env");

    expect(getApiBaseUrl()).toBe("http://127.0.0.1:8000");
  });

  it("uses the configured API URL when provided", async () => {
    vi.stubEnv("MODE", "production");
    vi.stubEnv("VITE_API_URL", "https://api.example.com/");

    const { getApiBaseUrl } = await import("./env");

    expect(getApiBaseUrl()).toBe("https://api.example.com");
  });

  it("throws in production when VITE_API_URL is missing", async () => {
    vi.stubEnv("MODE", "production");
    vi.stubEnv("VITE_API_URL", "");

    const { getApiBaseUrl } = await import("./env");

    expect(() => getApiBaseUrl()).toThrow(/VITE_API_URL/);
  });
});
