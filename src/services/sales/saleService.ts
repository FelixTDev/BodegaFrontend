import { request } from "@/services/api/api";
import type { Venta, VentaCreate } from "@/shared/types/api";

export const saleService = {
  async listSales(): Promise<Venta[]> {
    return request<Venta[]>("/api/sales");
  },

  async createSale(data: VentaCreate): Promise<Venta> {
    return request<Venta>("/api/sales", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};
