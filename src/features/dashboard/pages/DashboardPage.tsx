import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useStore } from "@/app/providers/StoreProvider";
import { useAuth } from "@/app/providers/AuthProvider";
import { productService } from "@/services/products/productService";
import { inventoryService } from "@/services/inventory/inventoryService";
import type { Product, InventoryMovement } from "@/shared/types/api";
import { buildDashboardMetrics } from "@/features/dashboard/lib/dashboardMetrics";
import {
  normalizeArray,
  normalizeInventoryMovement,
  normalizeProduct,
} from "@/shared/utils/apiNormalizers";
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Activity, 
  Wallet,
  ArrowUpRight,
  ShoppingCart,
  Coins
} from "lucide-react";
import { PageHeader, StatCard, StatusBadge } from "@/shared/ui/ui-components";

export function DashboardPage() {
  const { sales, purchases, receivables, activeSession, storeLoading } = useStore();
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [localLoading, setLocalLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const fetchMovements = user?.role === "admin"
          ? inventoryService.listMovements().catch(() => [] as InventoryMovement[])
          : Promise.resolve([] as InventoryMovement[]);

        const [prodList, moveList] = await Promise.all([
          productService.listProducts().catch(() => [] as Product[]),
          fetchMovements,
        ]);
        setProducts(normalizeArray(prodList, normalizeProduct));
        setMovements(normalizeArray(moveList, normalizeInventoryMovement));
      } catch (err) {
        console.error("Error loading dashboard data", err);
      } finally {
        setLocalLoading(false);
      }
    }
    loadDashboardData();
  }, [user]);

  const loading = storeLoading || localLoading;
  const metrics = buildDashboardMetrics({
    sales,
    purchases,
    receivables,
    products,
    activeSession,
  });

  if (user?.role !== "admin") {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Bodega Camuchita"
          description={`Bienvenido de vuelta, ${user?.full_name || "Colaborador"}.`}
        />

        <div className="rounded-2xl border border-brand-border bg-white p-8 shadow-sm flex flex-col items-center justify-center text-center max-w-3xl mx-auto py-12">
          <div className="h-16 w-16 rounded-2xl bg-brand-accent-light border border-brand-accent/25 text-brand-primary flex items-center justify-center mb-6">
            <Activity className="h-8 w-8 text-brand-accent-hover" />
          </div>
          <h2 className="text-2xl font-serif font-extrabold text-brand-primary tracking-tight">Panel de Control de Colaborador</h2>
          <p className="mt-3 text-stone-500 font-medium text-sm max-w-lg leading-relaxed">
            Desde aquí puedes gestionar el catálogo de la bodega, revisar y registrar clientes, y controlar los proveedores de la tienda. Las operaciones de caja y finanzas están restringidas al administrador.
          </p>

          <div className="grid gap-4 sm:grid-cols-2 w-full max-w-xl mt-8">
            <Link
              to="/productos"
              className="flex flex-col items-center justify-center p-5 rounded-2xl border border-brand-border hover:border-brand-primary/20 hover:bg-brand-bg/40 hover:scale-[1.01] transition-all duration-300 group"
            >
              <span className="font-bold text-stone-900 group-hover:text-brand-primary transition">Productos</span>
              <span className="text-[11px] text-stone-400 font-semibold mt-1">Ver catálogo y stock actual</span>
            </Link>
            <Link
              to="/categorias"
              className="flex flex-col items-center justify-center p-5 rounded-2xl border border-brand-border hover:border-brand-primary/20 hover:bg-brand-bg/40 hover:scale-[1.01] transition-all duration-300 group"
            >
              <span className="font-bold text-stone-900 group-hover:text-brand-primary transition">Categorías</span>
              <span className="text-[11px] text-stone-400 font-semibold mt-1">Organización de catálogo</span>
            </Link>
            <Link
              to="/clientes"
              className="flex flex-col items-center justify-center p-5 rounded-2xl border border-brand-border hover:border-brand-primary/20 hover:bg-brand-bg/40 hover:scale-[1.01] transition-all duration-300 group"
            >
              <span className="font-bold text-stone-900 group-hover:text-brand-primary transition">Clientes</span>
              <span className="text-[11px] text-stone-400 font-semibold mt-1">Directorio de clientes registrados</span>
            </Link>
            <Link
              to="/proveedores"
              className="flex flex-col items-center justify-center p-5 rounded-2xl border border-brand-border hover:border-brand-primary/20 hover:bg-brand-bg/40 hover:scale-[1.01] transition-all duration-300 group"
            >
              <span className="font-bold text-stone-900 group-hover:text-brand-primary transition">Proveedores</span>
              <span className="text-[11px] text-stone-400 font-semibold mt-1">Lista de proveedores</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Principal"
        description="Resumen operativo diario y control financiero de la bodega."
        actions={
          <Link
            to="/pos"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-primary text-white font-bold px-4.5 hover:bg-brand-primary-hover shadow-md shadow-brand-primary/10 transition-all duration-200 active:scale-[0.98] text-sm gap-2"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Abrir POS de Ventas</span>
          </Link>
        }
      />

      {/* METRIC CARDS GRID */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Ventas"
          value={`S/ ${metrics.totalSales.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={<TrendingUp className="h-5 w-5 text-emerald-600" />}
          trend={{ value: `${sales.length} transacciones`, positive: true }}
          description="Historial acumulado de ventas"
        />

        <StatCard
          title="Total Compras"
          value={`S/ ${metrics.totalPurchases.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={<TrendingDown className="h-5 w-5 text-rose-600" />}
          trend={{ value: `${purchases.length} órdenes`, positive: false }}
          description="Inversión en stock de productos"
        />

        <StatCard
          title="Stock Crítico"
          value={loading ? "..." : metrics.lowStockProducts.length}
          icon={<AlertTriangle className="h-5 w-5 text-amber-600" />}
          trend={{ 
            value: metrics.lowStockProducts.length > 0 ? "Requiere reposición" : "Todo al día", 
            positive: metrics.lowStockProducts.length === 0 
          }}
          description="Productos bajo stock mínimo"
          className={metrics.lowStockProducts.length > 0 ? "border-brand-accent/20 bg-brand-accent-light" : ""}
        />

        <StatCard
          title="Cuentas por Cobrar"
          value={`S/ ${metrics.totalPendingReceivables.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={<Coins className="h-5 w-5 text-amber-700" />}
          trend={{ value: `${metrics.pendingReceivables.length} clientes fiados`, positive: false }}
          description="Pendientes de cobro"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* RECENT MOVEMENTS LOG */}
        <div className="lg:col-span-2 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5 border-b border-stone-100 pb-3">
              <h3 className="font-bold text-stone-900 tracking-tight flex items-center gap-2">
                <Activity className="h-5 w-5 text-stone-500" />
                <span>Movimientos Recientes de Inventario</span>
              </h3>
              <Link to="/inventario" className="text-xs font-semibold text-brand-accent hover:text-brand-accent-hover flex items-center gap-1">
                Ver Kardex completo
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3 py-6">
                <div className="h-10 bg-stone-100 rounded-lg animate-pulse"></div>
                <div className="h-10 bg-stone-100 rounded-lg animate-pulse"></div>
                <div className="h-10 bg-stone-100 rounded-lg animate-pulse"></div>
              </div>
            ) : movements.length > 0 ? (
              <div className="divide-y divide-stone-100">
                {movements.slice(0, 5).map((move) => (
                  <div key={move.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-stone-900">
                        {move.producto?.name || `Producto ID #${move.producto_id}`}
                      </p>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Motivo: <span className="text-stone-700 font-medium">{move.motive}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 justify-end">
                        <span className={`text-sm font-bold ${
                          move.movement_type === "ENTRADA" 
                            ? "text-emerald-600" 
                            : move.movement_type === "SALIDA" 
                            ? "text-rose-600" 
                            : "text-amber-600"
                        }`}>
                          {move.movement_type === "ENTRADA" ? "+" : move.movement_type === "SALIDA" ? "-" : ""}
                          {move.quantity}
                        </span>
                        <StatusBadge 
                          status={move.movement_type} 
                          type={
                            move.movement_type === "ENTRADA" 
                              ? "success" 
                              : move.movement_type === "SALIDA" 
                              ? "danger" 
                              : "warning"
                          }
                          className="text-[9px] py-0 px-1.5"
                        />
                      </div>
                      <p className="text-[10px] text-stone-400 mt-1">
                        {new Date(move.created_at).toLocaleString("es-PE")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-stone-500 text-sm">
                No hay movimientos registrados en el inventario.
              </div>
            )}
          </div>
        </div>

        {/* CASH BOX STATUS & QUICK SUMMARY */}
        <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm space-y-5">
          <h3 className="font-bold text-stone-900 tracking-tight flex items-center gap-2 border-b border-stone-100 pb-3">
            <Wallet className="h-5 w-5 text-stone-500" />
            <span>Estado de Caja</span>
          </h3>

          {activeSession ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-emerald-50/50 border border-emerald-100 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wide">SESIÓN ACTIVA</span>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                </div>
                <p className="mt-2 text-2xl font-bold text-emerald-950">
                  S/ {metrics.cashSummary.currentAmount.toFixed(2)}
                </p>
                <p className="text-xs text-emerald-700/85 mt-1 font-medium">
                  Abierta el: {activeSession.operation_date}
                </p>
              </div>

              <div className="space-y-2.5 text-sm text-stone-600 font-medium">
                <div className="flex justify-between">
                  <span>Monto Inicial:</span>
                  <span className="font-semibold text-stone-900">S/ {metrics.cashSummary.openingAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ventas en Efectivo:</span>
                  <span className="font-semibold text-stone-900">
                    S/ {metrics.cashSummary.cashSales.toFixed(2)}
                  </span>
                </div>
              </div>

              <Link
                to="/caja"
                className="flex items-center justify-center w-full h-10 rounded-xl bg-brand-primary text-white hover:bg-brand-primary-hover text-sm font-bold shadow-md shadow-brand-primary/10 transition-all duration-200 active:scale-[0.98]"
              >
                Cerrar Caja Operativa
              </Link>
            </div>
          ) : (
            <div className="space-y-4 py-4 text-center">
              <div className="mx-auto w-12 h-12 rounded-xl bg-brand-accent-light border border-brand-accent/25 text-brand-accent-hover flex items-center justify-center">
                <Wallet className="h-6 w-6" />
              </div>
              <div>
                <p className="font-bold text-stone-900">Caja Cerrada</p>
                <p className="text-xs text-stone-500 mt-1 max-w-[200px] mx-auto leading-relaxed">
                  Para poder registrar ventas o cobrar abonos, debes aperturar un turno de caja.
                </p>
              </div>
              <Link
                to="/caja"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-accent text-brand-primary font-bold px-5 hover:bg-brand-accent-hover shadow-md shadow-brand-accent/15 transition-all duration-200 active:scale-[0.98] text-xs"
              >
                Aperturar Caja Ahora
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* UNDER STOCK AND PENDING RECEIVABLES WRAPPERS */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* STOCK BAJO */}
        <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-stone-900 tracking-tight mb-4 flex items-center gap-2 border-b border-stone-100 pb-3">
            <AlertTriangle className="h-4.5 w-4.5 text-amber-500" />
            <span>Inventario Crítico (Bajo Stock)</span>
          </h3>

          {loading ? (
            <div className="space-y-2 py-4">
              <div className="h-8 bg-stone-100 rounded animate-pulse"></div>
              <div className="h-8 bg-stone-100 rounded animate-pulse"></div>
            </div>
          ) : metrics.lowStockProducts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-xs text-stone-400 font-bold border-b border-stone-100">
                    <th className="pb-2">Producto</th>
                    <th className="pb-2 text-right">Mínimo</th>
                    <th className="pb-2 text-right">Actual</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50 font-medium">
                  {metrics.lowStockProducts.slice(0, 5).map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 text-stone-800 font-semibold">{p.name}</td>
                      <td className="py-2.5 text-right text-stone-500">{p.stock_minimum} {p.unit_measure}</td>
                      <td className="py-2.5 text-right font-bold text-rose-600">{p.stock_current} {p.unit_measure}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-stone-500 font-semibold">
              ¡Perfecto! No hay productos con stock crítico.
            </div>
          )}
        </div>

        {/* PENDING CLIENTS FIADO */}
        <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-stone-900 tracking-tight mb-4 flex items-center gap-2 border-b border-stone-100 pb-3">
            <Coins className="h-4.5 w-4.5 text-amber-600" />
            <span>Cuentas por Cobrar Pendientes</span>
          </h3>

          {metrics.pendingReceivables.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-xs text-stone-400 font-bold border-b border-stone-100">
                    <th className="pb-2">Cliente</th>
                    <th className="pb-2 text-right">Monto Original</th>
                    <th className="pb-2 text-right">Monto Restante</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50 font-medium">
                  {metrics.pendingReceivables.slice(0, 5).map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 text-stone-800 font-semibold">
                        {r.cliente?.names || `Cliente ID #${r.cliente_id}`}
                      </td>
                      <td className="py-2.5 text-right text-stone-500">S/ {r.total_amount.toFixed(2)}</td>
                      <td className="py-2.5 text-right font-bold text-brand-primary">S/ {r.remaining_amount.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 flex justify-end">
                <Link to="/cuentas-cobrar" className="text-xs font-bold text-brand-accent hover:text-brand-accent-hover">
                  Ver cuentas y recibir abonos
                </Link>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-stone-500 font-semibold">
              No hay cuentas por cobrar pendientes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
