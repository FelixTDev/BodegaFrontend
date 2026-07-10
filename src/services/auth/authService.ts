import { request, setAccessToken, setRefreshToken, clearTokens } from "@/services/api/api";
import type { User } from "@/shared/types/api";

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type?: string;
  user?: User;
}

async function registerUser(
  email: string,
  fullName: string,
  password: string,
  persistSession: boolean,
): Promise<AuthResponse> {
  const response = await request<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, full_name: fullName, password }),
  });

  if (persistSession && response.access_token) {
    setAccessToken(response.access_token);
    setRefreshToken(response.refresh_token);
  }

  return response;
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (response.access_token) {
      setAccessToken(response.access_token);
      setRefreshToken(response.refresh_token);
    }
    return response;
  },

  async register(email: string, fullName: string, password: string): Promise<AuthResponse> {
    return registerUser(email, fullName, password, true);
  },

  async createUserByAdmin(email: string, fullName: string, password: string): Promise<AuthResponse> {
    return registerUser(email, fullName, password, false);
  },

  async logout(): Promise<void> {
    clearTokens();
    window.dispatchEvent(new CustomEvent("unauthorized"));
  },

  async getMe(): Promise<User> {
    return request<User>("/api/auth/me");
  },
};
