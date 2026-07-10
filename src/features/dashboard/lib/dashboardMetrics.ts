import type {
  AccountReceivable,
  CajaSession,
  Compra,
  Product,
  Venta,
} from "@/shared/types/api";

type NumericCandidate = number | string | null | undefined;
type DashboardSaleInput = Omit<Partial<Venta>, "subtotal" | "tax" | "total"> & {
  subtotal?: NumericCandidate;
  tax?: NumericCandidate;
  total?: NumericCandidate;
};
type DashboardPurchaseInput = Omit<
  Partial<Compra>,
  "subtotal" | "tax" | "total"
> & {
  subtotal?: NumericCandidate;
  tax?: NumericCandidate;
  total?: NumericCandidate;
};
type DashboardReceivableInput = Omit<
  Partial<AccountReceivable>,
  "total_amount" | "remaining_amount"
> & {
  total_amount?: NumericCandidate;
  remaining_amount?: NumericCandidate;
  venta?: Partial<Venta> & { total?: NumericCandidate };
};
type DashboardProductInput = Omit<
  Partial<Product>,
  "venta_price" | "unit_cost" | "stock_current" | "stock_minimum"
> & {
  venta_price?: NumericCandidate;
  unit_cost?: NumericCandidate;
  stock_current?: NumericCandidate;
  stock_minimum?: NumericCandidate;
};
type DashboardSessionInput = Omit<
  Partial<CajaSession>,
  | "opening_amount"
  | "closing_theoretical_amount"
  | "closing_physical_amount"
  | "difference_amount"
> & {
  opening_amount?: NumericCandidate;
  closing_theoretical_amount?: NumericCandidate;
  closing_physical_amount?: NumericCandidate;
  difference_amount?: NumericCandidate;
};
import {
  normalizeAccountReceivable,
  normalizeCajaSession,
  normalizeProduct,
  normalizePurchase,
  normalizeSale,
} from "@/shared/utils/apiNormalizers";

type DashboardMetricsInput = {
  sales: DashboardSaleInput[];
  purchases: DashboardPurchaseInput[];
  receivables: DashboardReceivableInput[];
  products: DashboardProductInput[];
  activeSession: DashboardSessionInput | null;
};

export { normalizeAccountReceivable } from "@/shared/utils/apiNormalizers";

export function buildDashboardMetrics(input: DashboardMetricsInput) {
  const sales = input.sales.map(normalizeSale);
  const purchases = input.purchases.map(normalizePurchase);
  const receivables = input.receivables.map(normalizeAccountReceivable);
  const products = input.products.map(normalizeProduct);
  const activeSession = input.activeSession
    ? normalizeCajaSession(input.activeSession)
    : null;

  const pendingReceivables = receivables.filter(
    (receivable) => receivable.status === "PENDIENTE",
  );
  const lowStockProducts = products.filter(
    (product) => product.stock_current <= product.stock_minimum,
  );

  const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0);
  const totalPurchases = purchases.reduce(
    (sum, purchase) => sum + purchase.total,
    0,
  );
  const totalPendingReceivables = pendingReceivables.reduce(
    (sum, receivable) => sum + receivable.remaining_amount,
    0,
  );

  const currentAmount = activeSession
    ? activeSession.closing_theoretical_amount ?? activeSession.opening_amount
    : 0;
  const cashSales = activeSession
    ? currentAmount - activeSession.opening_amount
    : 0;

  return {
    sales,
    purchases,
    receivables,
    products,
    pendingReceivables,
    lowStockProducts,
    totalSales,
    totalPurchases,
    totalPendingReceivables,
    cashSummary: {
      currentAmount,
      openingAmount: activeSession?.opening_amount ?? 0,
      cashSales,
    },
  };
}
