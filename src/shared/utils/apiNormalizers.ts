import type {
  AccountReceivable,
  CajaSession,
  Compra,
  InventoryMovement,
  Payment,
  Product,
  Venta,
} from "@/shared/types/api";

type NumericCandidate = number | string | null | undefined;
type SaleInput = Omit<Partial<Venta>, "subtotal" | "tax" | "total"> & {
  subtotal?: NumericCandidate;
  tax?: NumericCandidate;
  total?: NumericCandidate;
};
type PurchaseInput = Omit<Partial<Compra>, "subtotal" | "tax" | "total"> & {
  subtotal?: NumericCandidate;
  tax?: NumericCandidate;
  total?: NumericCandidate;
};
type ReceivableInput = Omit<
  Partial<AccountReceivable>,
  "total_amount" | "remaining_amount"
> & {
  total_amount?: NumericCandidate;
  original_amount?: NumericCandidate;
  remaining_amount?: NumericCandidate;
  current_balance?: NumericCandidate;
  venta?: Partial<Venta> & { total?: NumericCandidate };
};
type PaymentInput = Omit<Partial<Payment>, "amount"> & {
  amount?: NumericCandidate;
};
type SessionInput = Omit<
  Partial<CajaSession>,
  | "opening_amount"
  | "closing_theoretical_amount"
  | "closing_physical_amount"
  | "difference_amount"
> & {
  opening_amount?: NumericCandidate;
  closing_theoretical_amount?: NumericCandidate;
  theoretical_amount?: NumericCandidate;
  closing_physical_amount?: NumericCandidate;
  closing_difference?: NumericCandidate;
  difference_amount?: NumericCandidate;
  status?: string;
};
type ProductInput = Omit<
  Partial<Product>,
  "venta_price" | "unit_cost" | "stock_current" | "stock_minimum"
> & {
  venta_price?: NumericCandidate;
  unit_cost?: NumericCandidate;
  stock_current?: NumericCandidate;
  stock_minimum?: NumericCandidate;
};
type MovementInput = Omit<Partial<InventoryMovement>, "quantity" | "producto"> & {
  quantity?: NumericCandidate;
  producto?: ProductInput;
};

export function toFiniteNumber(value: NumericCandidate, fallback = 0): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : fallback;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      return fallback;
    }

    const normalized = trimmed.replace(",", ".");
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  return fallback;
}

export function normalizeSale(sale: SaleInput): Venta {
  return {
    ...sale,
    subtotal: toFiniteNumber(sale.subtotal),
    tax: toFiniteNumber(sale.tax),
    total: toFiniteNumber(sale.total),
    details: sale.details ?? [],
  } as Venta;
}

export function normalizePurchase(purchase: PurchaseInput): Compra {
  return {
    ...purchase,
    subtotal: toFiniteNumber(purchase.subtotal),
    tax: toFiniteNumber(purchase.tax),
    total: toFiniteNumber(purchase.total),
    details: purchase.details ?? [],
  } as Compra;
}

export function normalizeAccountReceivable(receivable: ReceivableInput): AccountReceivable {
  const saleTotal = toFiniteNumber(receivable.venta?.total);
  const totalAmount = toFiniteNumber(
    receivable.total_amount ?? receivable.original_amount,
    saleTotal,
  );
  const remainingFallback =
    receivable.status === "CANCELADA" ? 0 : totalAmount;
  const remainingAmount = toFiniteNumber(
    receivable.remaining_amount ?? receivable.current_balance,
    remainingFallback,
  );

  return {
    ...receivable,
    total_amount: totalAmount,
    remaining_amount: remainingAmount,
  } as AccountReceivable;
}

export function normalizePayment(payment: PaymentInput): Payment {
  return {
    ...payment,
    amount: toFiniteNumber(payment.amount),
  } as Payment;
}

export function normalizeCajaSession(session: SessionInput): CajaSession {
  const rawStatus = session.status as string | undefined;
  const openingAmount = toFiniteNumber(session.opening_amount);
  const closingTheoreticalAmount =
    session.closing_theoretical_amount == null && session.theoretical_amount == null
      ? null
      : toFiniteNumber(
          session.closing_theoretical_amount ?? session.theoretical_amount,
          openingAmount,
        );
  const differenceAmount = session.difference_amount ?? session.closing_difference;
  const normalizedStatus =
    rawStatus === "ABIERTA" || rawStatus === "OPEN"
      ? "OPEN"
      : "CLOSED";

  return {
    ...session,
    opening_amount: openingAmount,
    closing_theoretical_amount: closingTheoreticalAmount,
    closing_physical_amount:
      session.closing_physical_amount == null
        ? null
        : toFiniteNumber(session.closing_physical_amount),
    difference_amount:
      differenceAmount == null
        ? null
        : toFiniteNumber(differenceAmount),
    status: normalizedStatus,
  } as CajaSession;
}

export function normalizeProduct(product: ProductInput): Product {
  return {
    ...product,
    venta_price: toFiniteNumber(product.venta_price),
    unit_cost:
      product.unit_cost == null ? null : toFiniteNumber(product.unit_cost),
    stock_current: toFiniteNumber(product.stock_current),
    stock_minimum: toFiniteNumber(product.stock_minimum),
  } as Product;
}

export function normalizeInventoryMovement(movement: MovementInput): InventoryMovement {
  return {
    ...movement,
    quantity: toFiniteNumber(movement.quantity),
    motive: movement.motive || (movement as any).reason || "—",
    producto: movement.producto
      ? normalizeProduct(movement.producto)
      : movement.producto,
  } as InventoryMovement;
}

export function normalizeArray<TInput, TOutput>(
  items: TInput[] | null | undefined,
  normalizer: (item: TInput) => TOutput,
): TOutput[] {
  return Array.isArray(items) ? items.map(normalizer) : [];
}
