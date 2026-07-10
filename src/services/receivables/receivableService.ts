import { request } from "@/services/api/api";
import type { AccountReceivable, Payment, PaymentCreate } from "@/shared/types/api";

export const receivableService = {
  async listReceivables(): Promise<AccountReceivable[]> {
    return request<AccountReceivable[]>("/api/receivables");
  },

  async listPayments(): Promise<Payment[]> {
    return request<Payment[]>("/api/receivables/payments");
  },

  async createPayment(data: PaymentCreate): Promise<Payment> {
    return request<Payment>("/api/receivables/payments", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};
