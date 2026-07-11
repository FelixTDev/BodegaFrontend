import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type {
  Caja,
  CajaSession,
  Compra,
  Venta,
  AccountReceivable,
  Payment,
} from "@/shared/types/api";
import { cashService } from "@/services/cash/cashService";
import { purchaseService } from "@/services/purchases/purchaseService";
import { saleService } from "@/services/sales/saleService";
import { receivableService } from "@/services/receivables/receivableService";
import type { CompraCreate, VentaCreate, PaymentCreate } from "@/shared/types/api";
import {
  normalizeAccountReceivable,
  normalizeArray,
  normalizeCajaSession,
  normalizePayment,
  normalizePurchase,
  normalizeSale,
} from "@/shared/utils/apiNormalizers";
import { toast } from "sonner";
import { useAuth } from "@/app/providers/AuthProvider";

// ─── Legacy localStorage keys from the old mock store ────────────────────────
// These are cleaned on mount so users don't carry over stale cached mock data.
const LEGACY_STORE_KEYS = [
  "store_boxes",
  "store_sessions",
  "store_purchases",
  "store_sales",
  "store_receivables",
  "store_payments",
];

function clearLegacyStoreKeys() {
  LEGACY_STORE_KEYS.forEach((key) => localStorage.removeItem(key));
}

// ─── Context shape ────────────────────────────────────────────────────────────

interface StoreContextType {
  // Real data from backend
  boxes: Caja[];
  sessions: CajaSession[];
  purchases: Compra[];
  sales: Venta[];
  receivables: AccountReceivable[];
  // NOTE: payments listing is not supported by the current API
  // (no GET /api/receivables/payments endpoint exists).
  // payments will always be an empty array until backend adds the endpoint.
  payments: Payment[];
  activeSession: CajaSession | null;

  // Global loading state for initial fetch
  storeLoading: boolean;

  // Mutation methods — call backend then re-fetch to keep state in sync
  createCaja: (name: string) => Promise<Caja>;
  openCajaSession: (
    cajaBoxId: number,
    date: string,
    amount: number
  ) => Promise<CajaSession>;
  closeCajaSession: (amount: number) => Promise<CajaSession>;
  registerPurchase: (purchaseData: CompraCreate) => Promise<Compra>;
  registerSale: (saleData: VentaCreate) => Promise<Venta>;
  registerPayment: (paymentData: PaymentCreate) => Promise<Payment>;

  // Manual re-fetch helpers exposed for page-level use
  refreshBoxes: () => Promise<void>;
  refreshSessions: () => Promise<void>;
  refreshPurchases: () => Promise<void>;
  refreshSales: () => Promise<void>;
  refreshReceivables: () => Promise<void>;
  refreshPayments: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [boxes, setBoxes] = useState<Caja[]>([]);
  const [sessions, setSessions] = useState<CajaSession[]>([]);
  const [purchases, setPurchases] = useState<Compra[]>([]);
  const [sales, setSales] = useState<Venta[]>([]);
  const [receivables, setReceivables] = useState<AccountReceivable[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [activeSession, setActiveSession] = useState<CajaSession | null>(null);
  const [storeLoading, setStoreLoading] = useState(true);

  const { user } = useAuth();

  // ── Refresh helpers ─────────────────────────────────────────────────────────

  const refreshBoxes = useCallback(async () => {
    if (user?.role !== "admin") return;
    try {
      const data = await cashService.listBoxes();
      setBoxes(data);
    } catch (err: any) {
      console.error("[Store] Error al cargar cajas:", err.message);
    }
  }, [user]);

  const refreshSessions = useCallback(async () => {
    if (user?.role !== "admin") return;
    try {
      const data = await cashService.listSessions();
      const normalized = normalizeArray(data, normalizeCajaSession);
      setSessions(normalized);
      const open = normalized.find((s) => s.status === "OPEN") ?? null;
      setActiveSession(open);
    } catch (err: any) {
      console.error("[Store] Error al cargar sesiones:", err.message);
    }
  }, [user]);

  const refreshPurchases = useCallback(async () => {
    if (user?.role !== "admin") return;
    try {
      const data = await purchaseService.listPurchases();
      setPurchases(normalizeArray(data, normalizePurchase));
    } catch (err: any) {
      console.error("[Store] Error al cargar compras:", err.message);
    }
  }, [user]);

  const refreshSales = useCallback(async () => {
    if (user?.role !== "admin") return;
    try {
      const data = await saleService.listSales();
      setSales(normalizeArray(data, normalizeSale));
    } catch (err: any) {
      console.error("[Store] Error al cargar ventas:", err.message);
    }
  }, [user]);

  const refreshReceivables = useCallback(async () => {
    if (user?.role !== "admin") return;
    try {
      const data = await receivableService.listReceivables();
      setReceivables(normalizeArray(data, normalizeAccountReceivable));
    } catch (err: any) {
      console.error("[Store] Error al cargar cuentas por cobrar:", err.message);
    }
  }, [user]);

  const refreshPayments = useCallback(async () => {
    if (user?.role !== "admin") return;
    try {
      const data = await receivableService.listPayments();
      // Sort payments by date descending
      const sorted = normalizeArray(data, normalizePayment).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
      setPayments(sorted);
    } catch (err: any) {
      console.error("[Store] Error al cargar pagos:", err.message);
    }
  }, [user]);

  // ── Initial load ─────────────────────────────────────────────────────────────

  useEffect(() => {
    // Clean up any mock/cached data from the previous localStorage-based store
    clearLegacyStoreKeys();

    if (!user) {
      setStoreLoading(true);
      return;
    }

    if (user.role !== "admin") {
      setStoreLoading(false);
      return;
    }

    async function initialLoad() {
      setStoreLoading(true);
      try {
        await Promise.all([
          refreshBoxes(),
          refreshSessions(),
          refreshPurchases(),
          refreshSales(),
          refreshReceivables(),
          refreshPayments(),
        ]);
      } catch (err) {
        console.error("[Store] Error en carga inicial:", err);
      } finally {
        setStoreLoading(false);
      }
    }

    initialLoad();
  }, [
    user,
    refreshBoxes,
    refreshSessions,
    refreshPurchases,
    refreshSales,
    refreshReceivables,
    refreshPayments,
  ]);

  // ── Mutations ─────────────────────────────────────────────────────────────────

  const createCaja = async (name: string): Promise<Caja> => {
    const newBox = await cashService.createBox({ name });
    await refreshBoxes();
    toast.success(`Caja "${name}" creada exitosamente`);
    return newBox;
  };

  const openCajaSession = async (
    cajaBoxId: number,
    date: string,
    amount: number
  ): Promise<CajaSession> => {
    const session = await cashService.openSession({
      caja_box_id: cajaBoxId,
      operation_date: date,
      opening_amount: amount,
    });
    await refreshSessions();
    toast.success(`Caja abierta con S/ ${amount.toFixed(2)}`);
    return session;
  };

  const closeCajaSession = async (amount: number): Promise<CajaSession> => {
    if (!activeSession) {
      throw new Error("No hay una sesión de caja activa");
    }
    const closed = await cashService.closeSession(activeSession.id, {
      closing_physical_amount: amount,
    });
    await refreshSessions();
    toast.success("Caja cerrada exitosamente");
    return closed;
  };

  const registerPurchase = async (purchaseData: CompraCreate): Promise<Compra> => {
    const purchase = await purchaseService.createPurchase(purchaseData);
    await refreshPurchases();
    toast.success("Compra registrada e inventario actualizado");
    return purchase;
  };

  const registerSale = async (saleData: VentaCreate): Promise<Venta> => {
    const sale = await saleService.createSale(saleData);
    // Re-fetch sales and receivables (in case the sale was FIADO and created a receivable)
    await Promise.all([refreshSales(), refreshReceivables()]);
    toast.success("Venta registrada exitosamente");
    return sale;
  };

  const registerPayment = async (paymentData: PaymentCreate): Promise<Payment> => {
    const payment = await receivableService.createPayment(paymentData);
    // Re-fetch receivables and payments to reflect updated balances and payment history
    await Promise.all([refreshReceivables(), refreshPayments()]);
    toast.success("Abono registrado con éxito");
    return payment;
  };

  // ── Context value ─────────────────────────────────────────────────────────────

  return (
    <StoreContext.Provider
      value={{
        boxes,
        sessions,
        purchases,
        sales,
        receivables,
        payments,
        activeSession,
        storeLoading,
        createCaja,
        openCajaSession,
        closeCajaSession,
        registerPurchase,
        registerSale,
        registerPayment,
        refreshBoxes,
        refreshSessions,
        refreshPurchases,
        refreshSales,
        refreshReceivables,
        refreshPayments,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error("useStore debe usarse dentro de un StoreProvider");
  }
  return context;
};
