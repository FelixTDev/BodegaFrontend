import { request } from "@/services/api/api";
import type { Supplier, ProveedorCreate } from "@/shared/types/api";

export const supplierService = {
  async listSuppliers(): Promise<Supplier[]> {
    return request<Supplier[]>("/api/suppliers");
  },

  async createSupplier(data: ProveedorCreate): Promise<Supplier> {
    return request<Supplier>("/api/suppliers", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};
