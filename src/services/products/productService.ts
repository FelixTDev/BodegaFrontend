import { request } from "@/services/api/api";
import type { Product, ProductoCreate } from "@/shared/types/api";

export const productService = {
  async listProducts(): Promise<Product[]> {
    return request<Product[]>("/api/products");
  },

  async createProduct(data: ProductoCreate): Promise<Product> {
    return request<Product>("/api/products", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async adjustStock(productoId: number, cantidad: number, motivo: string): Promise<Product> {
    return request<Product>(`/api/products/${productoId}/ajustes`, {
      method: "POST",
      body: JSON.stringify({ cantidad, motivo }),
    });
  },
};
