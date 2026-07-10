import { request } from "@/services/api/api";
import type { Client, ClienteCreate } from "@/shared/types/api";

export const clientService = {
  async listClients(): Promise<Client[]> {
    return request<Client[]>("/api/clients");
  },

  async createClient(data: ClienteCreate): Promise<Client> {
    return request<Client>("/api/clients", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};
