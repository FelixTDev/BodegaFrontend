import { useState, useEffect, useMemo } from "react";
import { inventoryService } from "@/services/inventory/inventoryService";
import type { InventoryMovement } from "@/shared/types/api";
import { toast } from "sonner";
import { RefreshCw, ArrowUpCircle, ArrowDownCircle, AlertCircle } from "lucide-react";
import { PageHeader, Breadcrumbs, StatusBadge } from "@/shared/ui/ui-components";
import { DataTable } from "@/shared/components/DataTable";
import type { Column } from "@/shared/components/DataTable";

type MovementFilter = "ALL" | "ENTRADA" | "SALIDA" | "AJUSTE";

export function InventoryPage() {
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<MovementFilter>("ALL");

  const loadMovements = async () => {
    setLoading(true);
    try {
      const data = await inventoryService.listMovements();
      setMovements(data);
    } catch (err: any) {
      toast.error("Error al cargar historial", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovements();
  }, []);

  const filteredMovements = useMemo(() => {
    if (filterType === "ALL") return movements;
    return movements.filter((m) => m.movement_type === filterType);
  }, [movements, filterType]);

  const columns: Column<InventoryMovement>[] = [
    {
      header: "ID",
      accessor: (row) => <span className="text-stone-550 font-bold">#{row.id}</span>,
    },
    {
      header: "Producto / SKU",
      accessor: (row) => (
        <div>
          <span className="font-bold text-stone-900">
            {row.producto?.name || `Producto ID #${row.producto_id}`}
          </span>
          <span className="block text-[10px] text-stone-400 font-mono font-bold">
            SKU: {row.producto?.code || "—"}
          </span>
        </div>
      ),
      searchableKey: "producto.name",
    },
    {
      header: "Tipo",
      accessor: (row) => (
        <div className="flex items-center gap-1.5 font-bold text-xs">
          {row.movement_type === "ENTRADA" ? (
            <ArrowUpCircle className="h-4 w-4 text-emerald-500" />
          ) : row.movement_type === "SALIDA" ? (
            <ArrowDownCircle className="h-4 w-4 text-rose-500" />
          ) : (
            <AlertCircle className="h-4 w-4 text-amber-500" />
          )}
          <StatusBadge
            status={row.movement_type}
            type={
              row.movement_type === "ENTRADA" 
                ? "success" 
                : row.movement_type === "SALIDA" 
                ? "danger" 
                : "warning"
            }
            className="text-[9px]"
          />
        </div>
      ),
    },
    {
      header: "Cantidad",
      accessor: (row) => (
        <span className={`font-bold text-sm ${
          row.movement_type === "ENTRADA" 
            ? "text-emerald-600 font-extrabold" 
            : row.movement_type === "SALIDA" 
            ? "text-rose-600 font-extrabold" 
            : "text-amber-600"
        }`}>
          {row.movement_type === "ENTRADA" ? "+" : row.movement_type === "SALIDA" ? "-" : ""}
          {row.quantity}
        </span>
      ),
    },
    {
      header: "Motivo / Comentario",
      accessor: (row) => <span className="text-stone-707 font-medium">{row.motive}</span>,
      searchableKey: "motive",
    },
    {
      header: "Operador",
      accessor: (row) => (
        <span className="text-stone-600 text-xs">
          {row.usuario?.full_name || `Usuario #${row.usuario_id || "—"}`}
        </span>
      ),
    },
    {
      header: "Fecha & Hora",
      accessor: (row) => (
        <span className="text-stone-550 text-xs">
          {new Date(row.created_at).toLocaleString("es-PE")}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Kardex Inventario" }]} />

      <PageHeader
        title="Historial de Inventario (Kardex)"
        description="Audita las entradas de compras, las salidas de boletas de venta y los ajustes manuales aplicados al stock de productos."
        actions={
          <button
            onClick={loadMovements}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-600 hover:bg-stone-55 transition"
            title="Actualizar Kardex"
          >
            <RefreshCw className="h-4.5 w-4.5" />
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={filteredMovements}
        loading={loading}
        searchPlaceholder="Buscar por producto o SKU..."
        searchKeyExtractor={(row) => `${row.producto?.name || ""} ${row.producto?.code || ""} ${row.motive}`}
        emptyTitle="Kardex sin registros"
        emptyDescription="No se registran movimientos en el inventario que coincidan con la búsqueda."
        filterComponent={
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-stone-500 font-bold uppercase tracking-wider">Filtrar Tipo:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as MovementFilter)}
              className="h-10 rounded-xl border border-stone-300 bg-white px-3 text-xs text-stone-900 font-semibold outline-none focus:border-stone-400"
            >
              <option value="ALL">Todos los movimientos</option>
              <option value="ENTRADA">Entradas (+)</option>
              <option value="SALIDA">Salidas (-)</option>
              <option value="AJUSTE">Ajustes manuales</option>
            </select>
          </div>
        }
      />
    </div>
  );
}
