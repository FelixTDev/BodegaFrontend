import { request } from "@/services/api/api";
import type { Category, CategoriaCreate } from "@/shared/types/api";

export const categoryService = {
  async listCategories(): Promise<Category[]> {
    return request<Category[]>("/api/categories");
  },

  async createCategory(data: CategoriaCreate): Promise<Category> {
    return request<Category>("/api/categories", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};
