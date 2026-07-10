import { request } from "@/services/api/api";
import type { User, UsuarioUpdate } from "@/shared/types/api";

export interface AdminUserCreate {
  email: string;
  full_name: string;
  password: string;
  role: "admin" | "user";
}

export const userService = {
  async createUser(data: AdminUserCreate): Promise<User> {
    return request<User>("/api/users", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async listUsers(): Promise<User[]> {
    return request<User[]>("/api/users");
  },

  async getUser(usuarioId: number): Promise<User> {
    return request<User>(`/api/users/${usuarioId}`);
  },

  async updateUser(usuarioId: number, data: UsuarioUpdate): Promise<User> {
    return request<User>(`/api/users/${usuarioId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deactivateUser(usuarioId: number): Promise<User> {
    return request<User>(`/api/users/${usuarioId}`, {
      method: "DELETE",
    });
  },
};
