import { describe, expect, it } from "vitest";
import {
  buildDashboardMetrics,
  normalizeAccountReceivable,
} from "./dashboardMetrics";

describe("dashboard metrics normalization", () => {
  it("derives receivable amounts when backend omits direct numeric fields", () => {
    const receivable = normalizeAccountReceivable({
      id: 7,
      cliente_id: 3,
      venta_id: 14,
      status: "PENDIENTE",
      created_at: "2026-07-09T12:00:00Z",
      venta: {
        total: "125.5",
      } as any,
    });

    expect(receivable.total_amount).toBe(125.5);
    expect(receivable.remaining_amount).toBe(125.5);
  });

  it("keeps dashboard totals stable with undefined and string numeric payloads", () => {
    const metrics = buildDashboardMetrics({
      sales: [{ total: "100.4" }, { total: undefined }],
      purchases: [{ total: 25 }, { total: "14.6" }],
      receivables: [
        {
          id: 1,
          cliente_id: 1,
          venta_id: 1,
          status: "PENDIENTE",
          created_at: "2026-07-09T12:00:00Z",
          total_amount: undefined,
          remaining_amount: undefined,
          venta: { total: "80" } as any,
        },
        {
          id: 2,
          cliente_id: 2,
          venta_id: 2,
          status: "CANCELADA",
          created_at: "2026-07-09T12:00:00Z",
          total_amount: "20",
          remaining_amount: undefined,
        },
      ],
      products: [
        { stock_current: "2", stock_minimum: 5 },
        { stock_current: 8, stock_minimum: "3" },
      ],
      activeSession: {
        opening_amount: "50",
        closing_theoretical_amount: undefined,
      },
    });

    expect(metrics.totalSales).toBe(100.4);
    expect(metrics.totalPurchases).toBe(39.6);
    expect(metrics.totalPendingReceivables).toBe(80);
    expect(metrics.pendingReceivables[0].total_amount).toBe(80);
    expect(metrics.cashSummary.currentAmount).toBe(50);
    expect(metrics.cashSummary.cashSales).toBe(0);
    expect(metrics.lowStockProducts).toHaveLength(1);
  });
});
