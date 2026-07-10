import { getApiBaseUrl } from "@/shared/utils/env";
import { logger } from "@/shared/utils/logger";

export class ApiError extends Error {
  status: number;
  detail: unknown;

  constructor(status: number, message: string, detail?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

const ACCESS_TOKEN_KEY = "bodega_access_token";
const REFRESH_TOKEN_KEY = "bodega_refresh_token";

export function getAccessToken(): string | null {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (!token || token === "undefined" || token === "null" || token.trim() === "") {
    return null;
  }
  return token;
}

export function setAccessToken(token: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function getRefreshToken(): string | null {
  const token = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!token || token === "undefined" || token === "null" || token.trim() === "") {
    return null;
  }
  return token;
}

export function setRefreshToken(token: string): void {
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

type RetryRequestInit = RequestInit & {
  _retry?: boolean;
};

let refreshPromise: Promise<string> | null = null;

function emitUnauthorized() {
  clearTokens();
  window.dispatchEvent(new CustomEvent("unauthorized"));
}

async function refreshAccessToken(apiBaseUrl: string): Promise<string> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    emitUnauthorized();
    throw new ApiError(401, "No autorizado. Inicie sesión.");
  }

  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshResponse = await fetch(`${apiBaseUrl}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!refreshResponse.ok) {
        throw new ApiError(401, "Su sesión ha expirado. Por favor, inicie sesión de nuevo.");
      }

      const rawRefreshData = await refreshResponse.json();
      const refreshData = rawRefreshData.data || rawRefreshData;
      const newAccessToken = refreshData.access_token || refreshData.accessToken;
      const newRefreshToken = refreshData.refresh_token || refreshData.refreshToken;

      if (!newAccessToken || typeof newAccessToken !== "string") {
        throw new ApiError(401, "Su sesión ha expirado. Por favor, inicie sesión de nuevo.");
      }

      setAccessToken(newAccessToken);
      if (typeof newRefreshToken === "string" && newRefreshToken.trim()) {
        setRefreshToken(newRefreshToken);
      }

      return newAccessToken;
    })()
      .catch((error) => {
        emitUnauthorized();
        throw error instanceof ApiError
          ? error
          : new ApiError(401, "Su sesión ha expirado. Por favor, inicie sesión de nuevo.");
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export async function request<T>(
  path: string,
  options: RetryRequestInit = {}
): Promise<T> {
  const apiBaseUrl = getApiBaseUrl();
  const url = path.startsWith("http") ? path : `${apiBaseUrl}${path}`;

  // Prepare headers
  const headers = new Headers(options.headers);
  const token = getAccessToken();

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const fetchOptions: RetryRequestInit = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, fetchOptions);

    if (response.ok) {
      const text = await response.text();
      if (!text) return {} as T;

      const parsed = JSON.parse(text);
      
      // Camuchita backend wraps responses in a { success: boolean, message: string, data: any } envelope.
      // We automatically unwrap the data field for successful API calls.
      if (parsed && typeof parsed === "object" && "success" in parsed && "data" in parsed) {
        return parsed.data as T;
      }
      return parsed as T;
    }

    if (
      response.status === 401 &&
      !path.includes("/api/auth/login") &&
      !path.includes("/api/auth/refresh")
    ) {
      if (options._retry) {
        emitUnauthorized();
        throw new ApiError(401, "Su sesión ha expirado. Por favor, inicie sesión de nuevo.");
      }

      const newAccessToken = await refreshAccessToken(apiBaseUrl);
      const retryHeaders = new Headers(headers);
      retryHeaders.set("Authorization", `Bearer ${newAccessToken}`);

      return request<T>(path, {
        ...options,
        _retry: true,
        headers: retryHeaders,
      });
    }

    // Parse application errors
    let errorDetail: unknown = null;
    let errorMessage = `Error HTTP ${response.status}`;

    try {
      const errorJson = await response.json();
      errorDetail = errorJson;
      if (errorJson.detail) {
        if (Array.isArray(errorJson.detail)) {
          errorMessage = errorJson.detail
            .map((err: { loc: string[]; msg: string }) => `${err.loc.join(".")}: ${err.msg}`)
            .join(", ");
        } else if (typeof errorJson.detail === "string") {
          errorMessage = errorJson.detail;
        }
      } else if (errorJson.message && typeof errorJson.message === "string") {
        errorMessage = errorJson.message;
      }
    } catch {
      // Not JSON
    }

    throw new ApiError(response.status, errorMessage, errorDetail);
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    logger.error("Network or unexpected API error", err);
    throw new ApiError(500, err instanceof Error ? err.message : "Error de red/conexión con el servidor.");
  }
}
