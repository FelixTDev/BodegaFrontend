import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useStore } from "@/app/providers/StoreProvider";
import { productService } from "@/services/products/productService";
import { supplierService } from "@/services/suppliers/supplierService";
import type { Product, Supplier, DetalleCompraIn } from "@/shared/types/api";
import { toast } from "sonner";
import { Coins, Plus, Trash2, ShoppingCart, Layers } from "lucide-react";
import { PageHeader, Breadcrumbs } from "@/shared/ui/ui-components";
import { DataTable } from "@/shared/components/DataTable";
import type { Column } from "@/shared/components/DataTable";

interface CartItem {
  product: Product;
  quantity: number;
  unitCost: number;
}

export function PurchasesPage() {
  const { purchases, registerPurchase } = useStore();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [inputQuantity, setInputQuantity] = useState<number>(1);
  const [inputCost, setInputCost] = useState<number>(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      proveedorId: "",
      documentType: "FACTURA",
      documentNumber: "",
    },
  });

  const loadData = async () => {
    try {
      const [suppList, prodList] = await Promise.all([
        supplierService.listSuppliers().catch(() => []),
        productService.listProducts().catch(() => []),
      ]);
      setSuppliers(suppList);
      setProducts(prodList);
    } catch (err: any) {
      toast.error("Error al cargar datos", { description: err.message });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update default cost input when product is chosen
  useEffect(() => {
    if (selectedProductId) {
      const prod = products.find((p) => p.id === Number(selectedProductId));
      if (prod) {
        setInputCost(prod.unit_cost || 0);
      }
    }
  }, [selectedProductId, products]);

  const handleAddToCart = () => {
    if (!selectedProductId) {
      toast.error("Por favor, selecciona un producto.");
      return;
    }
    if (inputQuantity <= 0) {
      toast.error("La cantidad debe ser mayor a 0.");
      return;
    }
    if (inputCost <= 0) {
      toast.error("El costo unitario debe ser mayor a 0.");
      return;
    }

    const prod = products.find((p) => p.id === Number(selectedProductId));
    if (!prod) return;

    // Check if product is already in cart
    const existingIdx = cart.findIndex((item) => item.product.id === prod.id);
    if (existingIdx > -1) {
      const updatedCart = [...cart];
      updatedCart[existingIdx].quantity += inputQuantity;
      // update cost with latest input
      updatedCart[existingIdx].unitCost = inputCost;
      setCart(updatedCart);
    } else {
      setCart([...cart, { product: prod, quantity: inputQuantity, unitCost: inputCost }]);
    }

    // Reset picker inputs
    setSelectedProductId("");
    setInputQuantity(1);
    setInputCost(0);
    toast.success("Producto agregado al carrito");
  };

  const handleRemoveFromCart = (productId: number) => {
    setCart(cart.filter((item) => item.product.id !== productId));
  };

  // Math totals
  const subtotal = cart.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);
  const tax = subtotal * 0.18; // 18% IGV
  const total = subtotal + tax;

  const onSubmit = async (data: any) => {
    if (cart.length === 0) {
      toast.error("El carrito está vacío.", { description: "Agrega productos antes de guardar la compra." });
      return;
    }

    try {
      const details: DetalleCompraIn[] = cart.map((item) => ({
        producto_id: item.product.id,
        quantity: item.quantity,
        unit_cost: item.unitCost,
      }));

      const payload = {
        proveedor_id: Number(data.proveedorId),
        document_type: data.documentType,
        document_number: data.documentNumber,
        subtotal,
        tax,
        total,
        details,
      };

      await registerPurchase(payload);
      
      setCart([]);
      reset();
      loadData();
    } catch (err: any) {
      toast.error("Error al registrar la compra", { description: err.message });
    }
  };

  const columns: Column<any>[] = [
    {
      header: "Código Compra",
      accessor: (row) => <span className="text-stone-500 font-bold">#{row.id}</span>,
    },
    {
      header: "Proveedor",
      accessor: (row) => <span className="font-bold text-stone-900">{row.proveedor?.business_name || `Proveedor ID #${row.proveedor_id}`}</span>,
    },
    {
      header: "Documento",
      accessor: (row) => (
        <span className="font-mono text-xs text-stone-600">
          {row.document_type}: {row.document_number}
        </span>
      ),
    },
    {
      header: "Monto Total",
      accessor: (row) => <span className="font-bold text-stone-900">S/ {row.total.toFixed(2)}</span>,
    },
    {
      header: "Items",
      accessor: (row) => <span className="text-stone-700">{row.details?.length || 0} productos</span>,
    },
    {
      header: "Fecha Registro",
      accessor: (row) => <span className="text-stone-500 text-xs">{new Date(row.created_at).toLocaleString("es-PE")}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Compras" }]} />

      <PageHeader
        title="Registro de Compras de Mercadería"
        description="Ingresa las facturas o boletas de adquisición de mercadería, abastece el stock disponible en tienda y audita costos de compra."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* PURCHASE FORM & CART */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-stone-900 tracking-tight flex items-center gap-2 border-b border-stone-100 pb-3 mb-4">
              <ShoppingCart className="h-4.5 w-4.5 text-stone-500" />
              <span>Carrito de Compra / Mercadería</span>
            </h3>

            {/* Product Picker */}
            <div className="grid gap-4 sm:grid-cols-12 mb-6 bg-stone-50/50 p-4 rounded-xl border border-stone-200/60">
              <div className="sm:col-span-6 space-y-1.5">
                <label className="text-[11px] font-bold text-stone-550 uppercase">Producto</label>
                <select
                  data-testid="purchase-product-select"
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none focus:border-stone-400"
                >
                  <option value="">Selecciona un producto...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (SKU: {p.code} | Stock: {p.stock_current})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-[11px] font-bold text-stone-555 uppercase">Cant.</label>
                <input
                  data-testid="purchase-quantity"
                  type="number"
                  min="1"
                  value={inputQuantity}
                  onChange={(e) => setInputQuantity(Number(e.target.value))}
                  className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none focus:border-stone-400"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-[11px] font-bold text-stone-555 uppercase">Costo Unit.</label>
                <input
                  data-testid="purchase-unit-cost"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={inputCost}
                  onChange={(e) => setInputCost(Number(e.target.value))}
                  className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none focus:border-stone-400"
                />
              </div>

              <div className="sm:col-span-2 flex items-end">
                <button
                  data-testid="purchase-add-item"
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full h-10.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5"
                >
                  <Plus className="h-4 w-4" />
                  <span>Añadir</span>
                </button>
              </div>
            </div>

            {/* Cart Items Table */}
            <div className="border border-stone-200 rounded-xl overflow-hidden mb-4">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-stone-50 text-[10px] uppercase font-bold text-stone-450 border-b border-stone-200">
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3 text-right">Costo Unit.</th>
                    <th className="px-4 py-3 text-right">Cant.</th>
                    <th className="px-4 py-3 text-right">Subtotal</th>
                    <th className="px-4 py-3 text-center">Remover</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-150 font-medium">
                  {cart.length > 0 ? (
                    cart.map((item) => (
                      <tr key={item.product.id} className="hover:bg-stone-50/40">
                        <td className="px-4 py-3">
                          <p className="font-bold text-stone-900">{item.product.name}</p>
                          <p className="text-[10px] text-stone-400">SKU: {item.product.code}</p>
                        </td>
                        <td className="px-4 py-3 text-right text-stone-600">S/ {item.unitCost.toFixed(2)}</td>
                        <td className="px-4 py-3 text-right text-stone-850">
                          {item.quantity} {item.product.unit_measure}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-stone-950">
                          S/ {(item.quantity * item.unitCost).toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveFromCart(item.product.id)}
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-stone-400 font-semibold">
                        El carrito está vacío. Agrega mercadería usando el selector superior.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ORDER TOTALS & SUBMISSION CARD */}
        <div className="space-y-6 lg:col-span-1">
          <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-stone-900 tracking-tight flex items-center gap-2 border-b border-stone-100 pb-3 mb-4">
              <Layers className="h-4.5 w-4.5 text-stone-500" />
              <span>Datos del Documento y Envío</span>
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="pur-supp">
                  Proveedor
                </label>
                <select
                  data-testid="purchase-supplier"
                  id="pur-supp"
                  className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none focus:border-stone-400"
                  {...register("proveedorId", { required: "El proveedor es requerido" })}
                >
                  <option value="">Selecciona proveedor...</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.business_name}
                    </option>
                  ))}
                </select>
                {errors.proveedorId && (
                  <p className="text-xs text-rose-600 font-semibold">{errors.proveedorId.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="pur-doc-type">
                  Tipo de Documento
                </label>
                <select
                  data-testid="purchase-document-type"
                  id="pur-doc-type"
                  className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none focus:border-stone-400"
                  {...register("documentType", { required: "Tipo requerido" })}
                >
                  <option value="FACTURA">Factura de Compra</option>
                  <option value="BOLETA">Boleta de Compra</option>
                  <option value="RECIBO">Recibo</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="pur-doc-num">
                  Número de Documento
                </label>
                <input
                  data-testid="purchase-document-number"
                  id="pur-doc-num"
                  type="text"
                  className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none focus:border-stone-400"
                  placeholder="Ej. F001-000456"
                  {...register("documentNumber", { 
                    required: "Número de documento requerido",
                    minLength: { value: 2, message: "Mínimo 2 caracteres" }
                  })}
                />
                {errors.documentNumber && (
                  <p className="text-xs text-rose-600 font-semibold">{errors.documentNumber.message}</p>
                )}
              </div>

              {/* Balance Summary */}
              <div className="border-t border-stone-250 pt-4 space-y-2.5 text-sm text-stone-600 font-medium">
                <div className="flex justify-between">
                  <span>Subtotal Neto:</span>
                  <span className="font-semibold text-stone-850">S/ {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Impuesto (IGV 18%):</span>
                  <span className="font-semibold text-stone-850">S/ {tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-stone-150 pt-2.5 text-base">
                  <span className="font-bold text-stone-900">Total a Pagar:</span>
                  <span className="font-extrabold text-stone-950 text-lg">S/ {total.toFixed(2)}</span>
                </div>
              </div>

              <button
                data-testid="submit-purchase"
                disabled={isSubmitting || cart.length === 0}
                type="submit"
                className="w-full h-11 rounded-xl bg-amber-500 text-stone-955 font-bold hover:bg-amber-600 transition flex items-center justify-center gap-2 text-sm shadow-xs mt-6"
              >
                <Coins className="h-4.5 w-4.5" />
                <span>{isSubmitting ? "Registrando..." : "Registrar Compra"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* HISTORICO DE COMPRAS */}
      <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-stone-900 tracking-tight flex items-center gap-2 border-b border-stone-100 pb-3 mb-4">
          <Layers className="h-4.5 w-4.5 text-stone-555" />
          <span>Historial de Compras de Mercadería</span>
        </h3>

        <DataTable
          columns={columns}
          data={purchases}
          searchPlaceholder="Filtrar por número de documento..."
          searchKeyExtractor={(row) => `${row.document_number} ${row.document_type}`}
          emptyTitle="No hay compras registradas"
          emptyDescription="No se registran transacciones de compras de mercadería aún."
        />
      </div>
    </div>
  );
}
