import { request } from "@/services/api/api";
import type {
  Caja,
  CajaCreate,
  CajaSession,
  CajaSessionCloseResponse,
  OpenSesionCajaRequest,
  CloseSesionCajaRequest,
} from "@/shared/types/api";
import { normalizeCajaSession } from "@/shared/utils/apiNormalizers";

export const cashService = {
  async listBoxes(): Promise<Caja[]> {
    return request<Caja[]>("/api/cash/boxes");
  },

  async listSessions(): Promise<CajaSession[]> {
    return request<CajaSession[]>("/api/cash/sessions");
  },

  async createBox(data: CajaCreate): Promise<Caja> {
    return request<Caja>("/api/cash/boxes", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async openSession(data: OpenSesionCajaRequest): Promise<CajaSession> {
    const session = await request<CajaSession>("/api/cash/sessions/open", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return normalizeCajaSession(session);
  },

  async closeSession(
    sessionId: number,
    data: CloseSesionCajaRequest
  ): Promise<CajaSession> {
    const response = await request<CajaSessionCloseResponse>(`/api/cash/sessions/${sessionId}/close`, {
      method: "POST",
      body: JSON.stringify(data),
    });
    return normalizeCajaSession({
      ...response.session,
      theoretical_amount: response.theoretical_amount,
      difference_amount: response.difference,
    });
  },
};
