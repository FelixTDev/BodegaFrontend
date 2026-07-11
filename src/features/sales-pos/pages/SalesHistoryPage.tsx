import { useCallback, useEffect, useState } from "react";
import { useStore } from "@/app/providers/StoreProvider";
import { PageHeader, Breadcrumbs, StatusBadge } from "@/shared/ui/ui-components";
import { DataTable } from "@/shared/components/DataTable";
import type { Column } from "@/shared/components/DataTable";
import type { Venta } from "@/shared/types/api";
import { RefreshCw } from "lucide-react";

export function SalesHistoryPage() {
  const { sales, refreshSales, storeLoading } = useStore();
  const [loading, setLoading] = useState(false);

  const refreshSalesHistory = useCallback(async () => {
    setLoading(true);
    try {
      await refreshSales();
    } finally {
      setLoading(false);
    }
  }, [refreshSales]);

  useEffect(() => {
    void refreshSalesHistory();
  }, [refreshSalesHistory]);

  const columns: Column<Venta>[] = [
    {
      header: "Nº Comprobante",
      accessor: (row) => <span className="font-mono font-bold text-stone-900">{row.number}</span>,
      searchableKey: "number",
    },
    {
      header: "Tipo Venta",
      accessor: (row) => (
        <StatusBadge
          status={row.venta_type}
          type={row.venta_type === "CONTADO" ? "success" : "warning"}
          className="text-[10px]"
        />
      ),
    },
    {
      header: "Cliente",
      accessor: (row) => {
        if (!row.cliente_id) return <span className="text-stone-400 font-medium">Consumidor Final</span>;
        return <span className="font-bold text-stone-900">{row.cliente?.names || `Cliente #${row.cliente_id}`}</span>;
      },
    },
    {
      header: "Medio de Pago",
      accessor: (row) => (
        <span className="text-stone-600 font-bold text-xs uppercase">
          {row.payment_method || "Crédito (Fiado)"}
        </span>
      ),
    },
    {
      header: "Total Cobrado",
      accessor: (row) => <span className="font-extrabold text-stone-900">S/ {row.total.toFixed(2)}</span>,
    },
    {
      header: "Fecha & Hora",
      accessor: (row) => {
        if (!row.created_at) return <span className="text-stone-400">—</span>;
        return (
          <span className="text-stone-500 text-xs">
            {new Date(row.created_at).toLocaleString("es-PE")}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Historial de Ventas" }]} />

      <PageHeader
        title="Historial de Ventas"
        description="Listado completo de boletas y cobros generados en el Punto de Venta (POS)."
        actions={
          <button
            onClick={() => {
              void refreshSalesHistory();
            }}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-600 hover:bg-stone-55 transition"
            title="Actualizar Registro"
          >
            <RefreshCw className={`h-4.5 w-4.5 ${loading || storeLoading ? "animate-spin" : ""}`} />
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={sales}
        loading={loading || storeLoading}
        searchPlaceholder="Buscar por número de comprobante..."
        searchKeyExtractor={(row) => row.number}
        emptyTitle="No hay ventas registradas"
        emptyDescription="Las ventas que realices en el Punto de Venta (POS) aparecerán aquí de forma automática."
      />
    </div>
  );
}
