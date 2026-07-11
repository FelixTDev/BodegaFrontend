import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useStore } from "@/app/providers/StoreProvider";
import { productService } from "@/services/products/productService";
import { clientService } from "@/services/clients/clientService";
import type { Product, Client, VentaCreate, DetalleVentaIn } from "@/shared/types/api";
import { toast } from "sonner";
import { ShoppingCart, ShieldAlert, Coins, RefreshCw, Check } from "lucide-react";
import { PageHeader, Breadcrumbs } from "@/shared/ui/ui-components";

interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
}

export function SalesPOSPage() {
  const { activeSession, registerSale } = useStore();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [cashReceived, setCashReceived] = useState<string>("");

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [ventaType, setVentaType] = useState<"CONTADO" | "FIADO">("CONTADO");
  const [paymentMethod, setPaymentMethod] = useState<"EFECTIVO" | "TRANSFERENCIA" | "YAPE" | "PLIN" | "TARJETA">("EFECTIVO");

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodList, cliList] = await Promise.all([
        productService.listProducts().catch(() => []),
        clientService.listClients().catch(() => []),
      ]);
      setProducts(prodList);
      setClients(cliList);
    } catch (err: any) {
      toast.error("Error al cargar datos", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredProducts = useMemo(() => {
    if (!productSearch.trim()) return products;
    const query = productSearch.toLowerCase();
    return products.filter(
      (p) => p.name.toLowerCase().includes(query) || p.code.toLowerCase().includes(query)
    );
  }, [products, productSearch]);

  const selectedClient = useMemo(() => {
    if (!selectedClientId) return null;
    return clients.find((c) => c.id === Number(selectedClientId)) || null;
  }, [clients, selectedClientId]);

  // Totals
  const subtotal = cart.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const tax = subtotal * 0.18;
  const total = subtotal + tax;
  const cashReceivedValue = Number(cashReceived || 0);
  const change =
    ventaType === "CONTADO" && paymentMethod === "EFECTIVO"
      ? Math.max(cashReceivedValue - total, 0)
      : 0;

  // Credit limits validation
  const creditLimitExceeded = useMemo(() => {
    if (ventaType === "FIADO" && selectedClient) {
      return total > selectedClient.credit_limit;
    }
    return false;
  }, [ventaType, selectedClient, total]);

  const handleAddToCart = (product: Product) => {
    if (product.stock_current <= 0) {
      toast.error("Producto sin stock", { description: `"${product.name}" no tiene existencias disponibles.` });
      return;
    }

    const existing = cart.find((item) => item.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock_current) {
        toast.error("Stock insuficiente", { description: `Solo hay ${product.stock_current} unidades de "${product.name}".` });
        return;
      }
      setCart(
        cart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      setCart([...cart, { product, quantity: 1, unitPrice: product.venta_price }]);
    }
    toast.success("Agregado al ticket", { description: `1 x ${product.name}`, duration: 1000 });
  };

  const handleUpdateQuantity = (productId: number, val: number) => {
    const item = cart.find((i) => i.product.id === productId);
    if (!item) return;

    if (val <= 0) {
      setCart(cart.filter((i) => i.product.id !== productId));
      return;
    }

    if (val > item.product.stock_current) {
      toast.error("Stock excedido", { description: `Solo hay ${item.product.stock_current} unidades en tienda.` });
      return;
    }

    setCart(cart.map((i) => (i.product.id === productId ? { ...i, quantity: val } : i)));
  };

  const handleCheckout = async () => {
    if (isCheckingOut) {
      return;
    }

    if (!activeSession) {
      toast.error("Operación bloqueada", { description: "Debes abrir un turno de caja para vender." });
      return;
    }

    if (cart.length === 0) {
      toast.error("Ticket vacío", { description: "Elige productos a vender primero." });
      return;
    }

    if (ventaType === "FIADO" && !selectedClient) {
      toast.error("Cliente requerido", { description: "Debes seleccionar un cliente para compras al fiado." });
      return;
    }

    if (creditLimitExceeded) {
      toast.error("Crédito denegado", { 
        description: `El total S/ ${total.toFixed(2)} excede el límite de S/ ${selectedClient?.credit_limit.toFixed(2)} del cliente.` 
      });
      return;
    }

    if (ventaType === "CONTADO" && paymentMethod === "EFECTIVO" && cashReceivedValue < total) {
      toast.error("Efectivo insuficiente", {
        description: "El monto recibido debe cubrir el total de la venta.",
      });
      return;
    }

    try {
      setIsCheckingOut(true);
      const details: DetalleVentaIn[] = cart.map((item) => ({
        producto_id: item.product.id,
        quantity: item.quantity,
        unit_price: item.unitPrice,
      }));

      // Generate randomized ticket number
      const numRandom = Math.floor(100000 + Math.random() * 900000);
      const ticketNumber = `B001-${numRandom}`;

      const payload: VentaCreate = {
        number: ticketNumber,
        venta_type: ventaType,
        cliente_id: selectedClient ? selectedClient.id : null,
        caja_session_id: activeSession.id,
        subtotal,
        tax,
        total,
        payment_method: ventaType === "CONTADO" ? paymentMethod : null,
        details,
      };

      await registerSale(payload);

      // Clear states
      setCart([]);
      setSelectedClientId("");
      setVentaType("CONTADO");
      setPaymentMethod("EFECTIVO");
      setCashReceived("");
      loadData();
    } catch (err: any) {
      toast.error("Error al registrar la venta", { description: err.message });
    } finally {
      setIsCheckingOut(false);
    }
  };

  // If cash box session is not active, block the view
  if (!activeSession) {
    return (
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: "POS" }]} />
        <PageHeader title="Punto de Venta (POS)" />
        <div className="flex flex-col items-center justify-center min-h-[420px] border border-dashed border-brand-border rounded-3xl bg-brand-accent-light/10 p-8 text-center max-w-2xl mx-auto">
          <div className="h-14 w-14 rounded-2xl bg-brand-accent-light border border-brand-accent/25 text-brand-accent-hover flex items-center justify-center mb-5 animate-bounce">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h3 className="text-xl font-bold text-stone-900">Operación de Ventas Suspendida</h3>
          <p className="mt-2.5 max-w-md text-stone-555 font-medium text-sm leading-relaxed">
            No tienes un turno de caja activo en tu estación. Para poder procesar ventas, abrir boletas o cobrar abonos es obligatorio abrir la caja con un saldo inicial de apertura.
          </p>
          <div className="mt-6 flex gap-3">
            <Link
              to="/caja"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-primary text-white font-bold px-6 hover:bg-brand-primary-hover shadow-md shadow-brand-primary/10 transition-all duration-200 active:scale-[0.98] text-sm"
            >
              Ir a Caja a Aperturar Turno
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 h-full">
      <Breadcrumbs items={[{ label: "Ventas / POS" }]} />

      <div className="grid gap-5 lg:grid-cols-12 items-start">
        
        {/* PRODUCT PICKER GRID (Left) */}
        <section className="lg:col-span-7 bg-white border border-stone-200/80 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-stone-100 pb-3">
            <div>
              <h2 className="font-bold text-stone-955 text-lg tracking-tight">Catálogo de Productos</h2>
              <p className="text-xs text-stone-400 font-semibold">Haz clic en un producto para agregarlo al ticket.</p>
            </div>
            <button
              onClick={loadData}
              className="p-2 rounded-xl border border-stone-250 hover:bg-stone-50 text-stone-500 transition self-end sm:self-auto"
              title="Actualizar Catálogo"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

          <input
            data-testid="pos-product-search"
            type="text"
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
            placeholder="Buscar por código SKU o nombre comercial..."
            className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none focus:border-stone-450 focus:ring-2 focus:ring-stone-100 placeholder:text-stone-400"
          />

          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2 py-8">
              <div className="h-24 bg-stone-50 rounded-xl animate-pulse"></div>
              <div className="h-24 bg-stone-50 rounded-xl animate-pulse"></div>
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 max-h-[500px] overflow-y-auto scrollbar-thin pr-1">
              {filteredProducts.map((p) => {
                const isLow = p.stock_current <= p.stock_minimum;
                const isOut = p.stock_current <= 0;
                
                return (
                  <button
                    key={p.id}
                    data-testid={`product-card-${p.code}`}
                    onClick={() => handleAddToCart(p)}
                    disabled={isOut}
                    className={`p-4 rounded-xl border text-left flex flex-col justify-between h-28 hover:shadow-md hover:border-brand-primary/40 transition group outline-none bg-white ${
                      isOut 
                        ? "opacity-50 border-stone-200 bg-stone-50 cursor-not-allowed" 
                        : isLow 
                        ? "border-brand-accent/25 bg-brand-accent-light" 
                        : "border-brand-border bg-brand-bg/40"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="font-extrabold text-sm text-stone-900 group-hover:text-brand-primary transition truncate">
                          {p.name}
                        </span>
                        <span className="font-mono text-[9px] text-stone-400 font-bold bg-stone-100 px-1 py-0.5 rounded flex-shrink-0">
                          {p.code}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-400 font-semibold truncate mt-0.5">{p.brand || "Generico"}</p>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-100 w-full">
                      <span className="font-bold text-stone-955 text-sm">
                        S/ {p.venta_price.toFixed(2)}
                      </span>
                      <span className={`text-xs font-semibold ${
                        isOut 
                              ? "text-rose-600 font-bold" 
                              : isLow 
                              ? "text-brand-accent-hover font-bold" 
                              : "text-stone-500"
                      }`}>
                        {isOut ? "Agotado" : `${p.stock_current} ${p.unit_measure}`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-sm font-semibold text-stone-400">
              No se encontraron productos coincidentes.
            </div>
          )}
        </section>

        {/* TICKET DETAILS / CHECKOUT (Right) */}
        <section className="lg:col-span-5 bg-brand-sidebar border border-brand-primary/10 rounded-2xl p-5 text-stone-100 flex flex-col justify-between min-h-[580px] shadow-lg">
          <div>
            <h2 className="font-bold text-white text-base tracking-tight mb-4 flex items-center gap-2 border-b border-brand-primary/15 pb-2">
              <ShoppingCart className="h-4.5 w-4.5 text-brand-accent" />
              <span>Ticket de Venta</span>
            </h2>

            {/* Cart Items List */}
            <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1.5 scrollbar-thin">
              {cart.length > 0 ? (
                cart.map((item) => (
                  <div
                    key={item.product.id}
                    data-testid={`cart-item-${item.product.code}`}
                    className="flex items-center justify-between gap-2.5 text-sm border-b border-stone-800 pb-3"
                  >
                    <div className="overflow-hidden flex-1">
                      <p className="font-semibold text-white truncate text-xs">{item.product.name}</p>
                      <p className="text-[10px] text-stone-400 font-medium">
                        {item.quantity} x S/ {item.unitPrice.toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center bg-stone-850 rounded-lg overflow-hidden border border-stone-800">
                        <button
                          data-testid={`decrease-cart-item-${item.product.code}`}
                          onClick={() => handleUpdateQuantity(item.product.id, item.quantity - 1)}
                          className="px-2 py-1 text-xs hover:bg-stone-800 text-stone-300 font-bold"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-bold text-white min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          data-testid={`increase-cart-item-${item.product.code}`}
                          onClick={() => handleUpdateQuantity(item.product.id, item.quantity + 1)}
                          className="px-2 py-1 text-xs hover:bg-stone-800 text-stone-300 font-bold"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-bold text-white min-w-[60px] text-right">
                        S/ {(item.quantity * item.unitPrice).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-xs text-stone-500 font-semibold italic">
                  El ticket de venta está vacío.
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-stone-850 space-y-4">
            {/* Venta Settings Form */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Método Venta</label>
                  <select
                    data-testid="pos-venta-type"
                    value={ventaType}
                  onChange={(e) => setVentaType(e.target.value as any)}
                  className="h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-xs text-stone-100 outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/20 transition"
                >
                  <option value="CONTADO">Contado (Efectivo/Digital)</option>
                  <option value="FIADO">Fiado (A Crédito)</option>
                </select>
              </div>

              {ventaType === "CONTADO" ? (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Medio Pago</label>
                  <select
                    data-testid="pos-payment-method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-xs text-stone-100 outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/20 transition"
                  >
                    <option value="EFECTIVO">Efectivo</option>
                    <option value="YAPE">Yape</option>
                    <option value="PLIN">Plin</option>
                    <option value="TRANSFERENCIA">Transferencia</option>
                    <option value="TARJETA">Tarjeta de Débito/Crédito</option>
                  </select>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Cliente deudor</label>
                  <select
                    data-testid="pos-credit-client"
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-xs text-stone-100 outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/20 transition"
                  >
                    <option value="">Seleccionar cliente...</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.names} (Límite: S/ {c.credit_limit})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Optional client select for Contado */}
            {ventaType === "CONTADO" && (
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Cliente Asignado (Opcional)</label>
                <select
                  data-testid="pos-cash-client"
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-xs text-stone-100 outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/20 transition"
                >
                  <option value="">Consumidor Final (Sin asignar)</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.names}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Credit details warning */}
            {ventaType === "FIADO" && selectedClient && (
              <div className={`p-3 rounded-xl text-xs font-semibold leading-relaxed border flex items-start gap-2 ${
                creditLimitExceeded 
                  ? "bg-rose-955/20 border-rose-900 text-rose-300" 
                  : "bg-brand-accent-light/10 border-brand-accent/30 text-brand-accent"
              }`}>
                <Coins className="h-4.5 w-4.5 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Crédito del Cliente:</p>
                  <p className="mt-0.5">
                    Límite Máximo: S/ {selectedClient.credit_limit.toFixed(2)}
                  </p>
                  {creditLimitExceeded && (
                    <p className="mt-1 font-extrabold text-rose-400">¡EL TOTAL EXCEDE EL LÍMITE DEL CLIENTE!</p>
                  )}
                </div>
              </div>
            )}

            {/* Balance Summary */}
            <div className="border-t border-stone-800 pt-4 space-y-2 text-xs text-stone-400 font-semibold">
              <div className="flex justify-between">
                <span>Subtotal Neto:</span>
                <span data-testid="pos-subtotal" className="font-semibold text-stone-200">S/ {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Impuesto (IGV 18%):</span>
                <span data-testid="pos-tax" className="font-semibold text-stone-200">S/ {tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-brand-primary/10 pt-2.5 text-sm">
                <span className="font-bold text-white">Total a Cobrar:</span>
                <span data-testid="pos-total" className="font-extrabold text-brand-accent text-base">S/ {total.toFixed(2)}</span>
              </div>
            </div>

            {ventaType === "CONTADO" && paymentMethod === "EFECTIVO" && (
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider" htmlFor="cash-received">
                  Efectivo recibido
                </label>
                <input
                  data-testid="cash-received"
                  id="cash-received"
                  type="number"
                  min="0"
                  step="0.01"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-xs text-stone-100 outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/20 transition"
                  placeholder="0.00"
                />
                <div className="flex justify-between text-xs font-semibold text-stone-400">
                  <span>Vuelto:</span>
                  <span data-testid="pos-change" className="text-stone-200">S/ {change.toFixed(2)}</span>
                </div>
              </div>
            )}

            <button
              data-testid="submit-sale"
              onClick={handleCheckout}
              disabled={cart.length === 0 || creditLimitExceeded || isCheckingOut}
              className={`w-full h-11 rounded-xl font-bold transition flex items-center justify-center gap-2 text-sm shadow-md mt-6 ${
                creditLimitExceeded
                  ? "bg-rose-900/20 text-rose-450 border border-rose-900/30 cursor-not-allowed"
                  : "bg-brand-accent text-brand-primary hover:bg-brand-accent-hover shadow-brand-accent/15"
              }`}
            >
              <Check className="h-4.5 w-4.5" />
              <span>{isCheckingOut ? "Registrando..." : "Registrar Venta (Ticket)"}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
