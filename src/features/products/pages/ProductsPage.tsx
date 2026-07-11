import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "@/app/providers/AuthProvider";
import { productService } from "@/services/products/productService";
import { categoryService } from "@/services/categories/categoryService";
import type { Product, Category, ProductoCreate } from "@/shared/types/api";
import { toast } from "sonner";
import { PackagePlus, Sliders, AlertTriangle, RefreshCw } from "lucide-react";
import { 
  PageHeader, 
  Breadcrumbs, 
  FormModal, 
  StatusBadge 
} from "@/shared/ui/ui-components";
import { DataTable } from "@/shared/components/DataTable";
import type { Column } from "@/shared/components/DataTable";

export function ProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);

  // Selected item
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // React Hook Form for Create
  const {
    register,
    handleSubmit: handleCreateSubmit,
    reset: resetCreate,
    formState: { errors: createErrors, isSubmitting: isCreating },
  } = useForm<ProductoCreate>({
    defaultValues: {
      code: "",
      barcode: "",
      name: "",
      brand: "",
      unit_measure: "UND",
      venta_price: 0,
      unit_cost: 0,
      stock_current: 0,
      stock_minimum: 0,
    },
  });

  // React Hook Form for Adjustment
  const {
    register: regAdjust,
    handleSubmit: handleAdjustSubmit,
    reset: resetAdjust,
    formState: { errors: adjustErrors, isSubmitting: isAdjusting },
  } = useForm({
    defaultValues: { cantidad: 0, motivo: "" },
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodData, catData] = await Promise.all([
        productService.listProducts(),
        categoryService.listCategories().catch(() => []),
      ]);
      setProducts(prodData);
      setCategories(catData);
    } catch (err: any) {
      toast.error("Error al cargar productos", {
        description: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onCreateProduct = handleCreateSubmit(async (data) => {
    try {
      const payload = {
        ...data,
        categoria_id: data.categoria_id ? Number(data.categoria_id) : null,
        venta_price: Number(data.venta_price),
        unit_cost: data.unit_cost ? Number(data.unit_cost) : null,
        stock_current: Number(data.stock_current),
        stock_minimum: Number(data.stock_minimum),
      };

      await productService.createProduct(payload);
      toast.success("Producto creado exitosamente", {
        description: `Se añadió "${data.name}" al catálogo.`,
      });
      setCreateOpen(false);
      resetCreate();
      loadData();
    } catch (err: any) {
      toast.error("Error al crear producto", {
        description: err.message,
      });
    }
  });

  const onAdjustStock = handleAdjustSubmit(async (data) => {
    if (!selectedProduct) return;
    try {
      await productService.adjustStock(
        selectedProduct.id,
        Number(data.cantidad),
        data.motivo
      );
      toast.success("Ajuste de inventario aplicado", {
        description: `Se actualizó el stock para "${selectedProduct.name}"`,
      });
      setAdjustOpen(false);
      setSelectedProduct(null);
      resetAdjust();
      loadData();
    } catch (err: any) {
      toast.error("Error al ajustar stock", {
        description: err.message,
      });
    }
  });

  const columns: Column<Product>[] = [
    {
      header: "Código / SKU",
      accessor: (row) => <span className="font-mono text-xs text-stone-500 font-bold">{row.code}</span>,
      searchableKey: "code",
    },
    {
      header: "Nombre del Producto",
      accessor: (row) => (
        <div>
          <span className="font-bold text-stone-900">{row.name}</span>
          {row.brand && <span className="block text-[11px] text-stone-400 font-semibold">{row.brand}</span>}
        </div>
      ),
      searchableKey: "name",
    },
    {
      header: "Categoría",
      accessor: (row) => {
        const cat = categories.find((c) => c.id === row.categoria_id);
        return <span className="text-stone-600">{cat?.name || "Sin categoría"}</span>;
      },
    },
    {
      header: "Precio Venta",
      accessor: (row) => (
        <span className="font-bold text-stone-900">
          S/ {row.venta_price.toFixed(2)}
        </span>
      ),
    },
    {
      header: "Stock Actual",
      accessor: (row) => {
        const isLow = row.stock_current <= row.stock_minimum;
        return (
          <div className="flex items-center gap-2">
            <span className={`font-bold ${isLow ? "text-rose-600 font-extrabold" : "text-stone-800"}`}>
              {row.stock_current} {row.unit_measure}
            </span>
            {isLow && (
              <StatusBadge status="BAJO" type="danger" className="text-[9px] px-1.5 py-0" />
            )}
          </div>
        );
      },
    },
    {
      header: "Stock Mínimo",
      accessor: (row) => <span className="text-stone-550">{row.stock_minimum} {row.unit_measure}</span>,
    },
    {
      header: "Acciones",
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSelectedProduct(row);
              setAdjustOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-55 text-stone-707 transition text-xs font-semibold"
            title="Ajustar Stock Manualmente"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Ajustar</span>
          </button>
        </div>
      ),
    },
  ];

  const activeColumns = user?.role === "admin" ? columns : columns.filter(c => c.header !== "Acciones");

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Productos" }]} />

      <PageHeader
        title="Catálogo de Productos"
        description="Gestiona los artículos de tu bodega, controla stocks críticos y realiza ajustes manuales rápidos por merma o auditoría."
        actions={
          <div className="flex gap-2">
            <button
              onClick={loadData}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-600 hover:bg-stone-55 transition"
              title="Actualizar Datos"
            >
              <RefreshCw className="h-4.5 w-4.5" />
            </button>
            {user?.role === "admin" && (
              <button
                onClick={() => setCreateOpen(true)}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-primary text-white font-bold px-4.5 hover:bg-brand-primary-hover shadow-md shadow-brand-primary/10 transition-all duration-200 active:scale-[0.98] text-sm gap-2"
              >
                <PackagePlus className="h-4.5 w-4.5" />
                <span>Nuevo Producto</span>
              </button>
            )}
          </div>
        }
      />

      <DataTable
        columns={activeColumns}
        data={products}
        loading={loading}
        searchPlaceholder="Buscar por código o nombre..."
        searchKeyExtractor={(row) => `${row.code} ${row.name} ${row.brand || ""}`}
        emptyTitle="No se encontraron productos"
        emptyDescription="Registra productos en tu catálogo para empezar a realizar ventas y compras."
      />

      {/* CREATE PRODUCT MODAL */}
      <FormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Crear Nuevo Producto"
        size="lg"
      >
        <form onSubmit={onCreateProduct} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prod-code">
                Código SKU (Único)
              </label>
              <input
                id="prod-code"
                type="text"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="Ej. PROD001"
                {...register("code", { required: "El código es requerido" })}
              />
              {createErrors.code && (
                <p className="text-xs text-rose-600 font-semibold">{createErrors.code.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prod-barcode">
                Código de Barras (Opcional)
              </label>
              <input
                id="prod-barcode"
                type="text"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="7501000..."
                {...register("barcode")}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prod-name">
              Nombre Comercial del Producto
            </label>
            <input
              id="prod-name"
              type="text"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              placeholder="Ej. Coca Cola 1.5L"
              {...register("name", { required: "El nombre es requerido" })}
            />
            {createErrors.name && (
              <p className="text-xs text-rose-600 font-semibold">{createErrors.name.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prod-category">
                Categoría
              </label>
              <select
                id="prod-category"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                {...register("categoria_id")}
              >
                <option value="">Selecciona categoría...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prod-brand">
                Marca / Fabricante
              </label>
              <input
                id="prod-brand"
                type="text"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="Ej. The Coca Cola Co."
                {...register("brand")}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prod-unit">
                Unidad de Medida
              </label>
              <input
                id="prod-unit"
                type="text"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="UND, KG, LT..."
                {...register("unit_measure")}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prod-price">
                Precio de Venta (S/)
              </label>
              <input
                id="prod-price"
                type="number"
                step="0.01"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="0.00"
                {...register("venta_price", { 
                  required: "El precio de venta es requerido",
                  min: { value: 0.01, message: "Debe ser mayor que 0" }
                })}
              />
              {createErrors.venta_price && (
                <p className="text-xs text-rose-600 font-semibold">{createErrors.venta_price.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prod-cost">
                Costo Unitario (S/ - Opcional)
              </label>
              <input
                id="prod-cost"
                type="number"
                step="0.01"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="0.00"
                {...register("unit_cost")}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prod-stock">
                Stock Inicial
              </label>
              <input
                id="prod-stock"
                type="number"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="0"
                {...register("stock_current", { 
                  required: "El stock inicial es requerido",
                  min: { value: 0, message: "Debe ser 0 o superior" }
                })}
              />
              {createErrors.stock_current && (
                <p className="text-xs text-rose-600 font-semibold">{createErrors.stock_current.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prod-minimum">
                Stock Alerta Mínimo
              </label>
              <input
                id="prod-minimum"
                type="number"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="5"
                {...register("stock_minimum", { 
                  required: "El stock de alerta es requerido",
                  min: { value: 0, message: "Debe ser 0 o superior" }
                })}
              />
              {createErrors.stock_minimum && (
                <p className="text-xs text-rose-600 font-semibold">{createErrors.stock_minimum.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-stone-150">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition"
            >
              Cancelar
            </button>
            <button
              disabled={isCreating}
              type="submit"
              className="rounded-xl bg-amber-500 text-stone-955 font-bold px-5 py-2.5 text-sm hover:bg-amber-600 transition"
            >
              {isCreating ? "Guardando..." : "Crear Producto"}
            </button>
          </div>
        </form>
      </FormModal>

      {/* ADJUST STOCK MODAL */}
      <FormModal
        isOpen={adjustOpen}
        onClose={() => {
          setAdjustOpen(false);
          setSelectedProduct(null);
        }}
        title={`Ajuste Manual de Inventario: ${selectedProduct?.name}`}
      >
        <form onSubmit={onAdjustStock} className="space-y-4">
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs font-medium text-amber-800 leading-relaxed flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Aviso sobre Auditoría:</p>
              <p className="mt-0.5">Esta acción registrará un movimiento de inventario en el historial. El valor ingresado se sumará o restará directamente de la cantidad física de stock actual.</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="adj-cant">
              Cantidad a Ajustar (Permite valores negativos)
            </label>
            <input
              id="adj-cant"
              type="number"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              placeholder="Ej. 10 o -5"
              {...regAdjust("cantidad", { required: "La cantidad es requerida" })}
            />
            <p className="text-[10px] text-stone-500 font-semibold mt-1">Ingresa valores positivos para ENTRADA, negativos para SALIDA.</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="adj-motive">
              Motivo del Ajuste
            </label>
            <input
              id="adj-motive"
              type="text"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              placeholder="Ej. Rotura, Auditoría Mensual, Regalo..."
              {...regAdjust("motivo", { 
                required: "Debe ingresar el motivo",
                minLength: { value: 3, message: "Mínimo 3 caracteres" },
                maxLength: { value: 30, message: "Máximo 30 caracteres" }
              })}
            />
            {adjustErrors.motivo && (
              <p className="text-xs text-rose-600 font-semibold">{adjustErrors.motivo.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-stone-150">
            <button
              type="button"
              onClick={() => {
                setAdjustOpen(false);
                setSelectedProduct(null);
              }}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition"
            >
              Cancelar
            </button>
            <button
              disabled={isAdjusting}
              type="submit"
              className="rounded-xl bg-stone-900 text-white font-semibold px-5 py-2.5 text-sm hover:bg-stone-800 transition"
            >
              {isAdjusting ? "Aplicando..." : "Aplicar Ajuste"}
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
