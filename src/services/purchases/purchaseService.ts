import { request } from "@/services/api/api";
import type { Compra, CompraCreate } from "@/shared/types/api";

export const purchaseService = {
  async listPurchases(): Promise<Compra[]> {
    return request<Compra[]>("/api/purchases");
  },

  async createPurchase(data: CompraCreate): Promise<Compra> {
    return request<Compra>("/api/purchases", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};
