const DEVELOPMENT_API_URL = "http://127.0.0.1:8000";

function normalizeUrl(url: string): string {
  return url.replace(/\/+$/, "");
}

export function getApiBaseUrl(): string {
  const configuredUrl = import.meta.env.VITE_API_URL?.trim();
  const mode = import.meta.env.MODE;

  if (configuredUrl) {
    return normalizeUrl(configuredUrl);
  }

  if (mode === "development" || mode === "test") {
    return DEVELOPMENT_API_URL;
  }

  throw new Error("Missing VITE_API_URL. Set the backend URL for production builds.");
}
