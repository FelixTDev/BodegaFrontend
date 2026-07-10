import { expect, type APIRequestContext } from "@playwright/test";

import { API_URL, E2E_KEY } from "./env";
import type { ResetData, Role, TokenPair } from "./types";

export async function resetE2EData(request: APIRequestContext): Promise<ResetData> {
  const response = await request.post(`${API_URL}/api/test/reset`, {
    headers: { "x-e2e-key": E2E_KEY },
  });
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  return body.data as ResetData;
}

export async function loginByApi(
  request: APIRequestContext,
  role: Role,
  data: ResetData,
): Promise<TokenPair> {
  const credentials =
    role === "admin"
      ? { email: data.admin_email, password: data.admin_password }
      : { email: data.user_email, password: data.user_password };

  const response = await request.post(`${API_URL}/api/auth/login`, {
    data: credentials,
  });
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  return body.data as TokenPair;
}

export async function issueTokenPair(
  request: APIRequestContext,
  email: string,
  options: { accessExpired?: boolean; refreshExpired?: boolean } = {},
): Promise<TokenPair> {
  const response = await request.post(`${API_URL}/api/test/tokens`, {
    headers: { "x-e2e-key": E2E_KEY },
    data: {
      email,
      access_expired: options.accessExpired ?? false,
      refresh_expired: options.refreshExpired ?? false,
    },
  });
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  return body.data as TokenPair;
}
