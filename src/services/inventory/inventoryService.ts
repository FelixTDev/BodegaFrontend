import { request } from "@/services/api/api";
import type { InventoryMovement } from "@/shared/types/api";

export const inventoryService = {
  async listMovements(): Promise<InventoryMovement[]> {
    return request<InventoryMovement[]>("/api/inventory/movements");
  },
};
