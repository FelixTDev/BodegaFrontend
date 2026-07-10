export interface User {
  id: number;
  email: string;
  full_name: string;
  role: "admin" | "user";
  is_active: boolean;
}

export interface UsuarioUpdate {
  full_name?: string | null;
  password?: string | null;
  role?: "admin" | "user" | null;
  is_active?: boolean | null;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export interface CategoriaCreate {
  name: string;
  description?: string | null;
}

export interface Product {
  id: number;
  code: string;
  barcode: string | null;
  name: string;
  categoria_id: number | null;
  brand: string | null;
  unit_measure: string;
  venta_price: number;
  unit_cost: number | null;
  stock_current: number;
  stock_minimum: number;
  categoria?: Category | null;
}

export interface ProductoCreate {
  code: string;
  barcode?: string | null;
  name: string;
  categoria_id?: number | null;
  brand?: string | null;
  unit_measure?: string;
  venta_price: number;
  unit_cost?: number | null;
  stock_current: number;
  stock_minimum: number;
}

export interface AjusteInventarioRequest {
  cantidad: number;
  motivo: string;
}

export interface Client {
  id: number;
  document: string | null;
  names: string;
  last_names: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  credit_limit: number;
}

export interface ClienteCreate {
  document?: string | null;
  names: string;
  last_names?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  credit_limit: number;
}

export interface Supplier {
  id: number;
  tax_id: string | null;
  business_name: string;
  contact_name: string | null;
  phone: string | null;
  address: string | null;
}

export interface ProveedorCreate {
  tax_id?: string | null;
  business_name: string;
  contact_name?: string | null;
  phone?: string | null;
  address?: string | null;
}

export interface Caja {
  id: number;
  name: string;
}

export interface CajaCreate {
  name: string;
}

export interface CajaSession {
  id: number;
  caja_box_id: number;
  operation_date: string;
  opening_amount: number;
  closing_physical_amount?: number | null;
  closing_theoretical_amount?: number | null;
  difference_amount?: number | null;
  status: "OPEN" | "CLOSED";
  caja_box?: Caja;
}

export interface CajaSessionCloseResponse {
  session: CajaSession;
  theoretical_amount: number;
  difference: number;
}

export interface OpenSesionCajaRequest {
  caja_box_id: number;
  operation_date: string;
  opening_amount: number;
}

export interface CloseSesionCajaRequest {
  closing_physical_amount: number;
}

export interface DetalleCompraIn {
  producto_id: number;
  quantity: number;
  unit_cost: number;
}

export interface Compra {
  id: number;
  proveedor_id: number;
  document_type: string;
  document_number: string;
  subtotal: number;
  tax: number;
  total: number;
  created_at: string;
  proveedor?: Supplier;
  details: {
    id: number;
    producto_id: number;
    quantity: number;
    unit_cost: number;
    producto?: Product;
  }[];
}

export interface CompraCreate {
  proveedor_id: number;
  document_type: string;
  document_number: string;
  subtotal: number;
  tax: number;
  total: number;
  details: DetalleCompraIn[];
}

export interface DetalleVentaIn {
  producto_id: number;
  quantity: number;
  unit_price: number;
}

export interface Venta {
  id: number;
  number: string;
  venta_type: "CONTADO" | "FIADO";
  cliente_id: number | null;
  caja_session_id: number;
  subtotal: number;
  tax: number;
  total: number;
  payment_method: "EFECTIVO" | "TRANSFERENCIA" | "YAPE" | "PLIN" | "TARJETA" | null;
  created_at: string;
  cliente?: Client | null;
  details: {
    id: number;
    producto_id: number;
    quantity: number;
    unit_price: number;
    producto?: Product;
  }[];
}

export interface VentaCreate {
  number: string;
  venta_type: "CONTADO" | "FIADO";
  cliente_id: number | null;
  caja_session_id: number;
  subtotal: number;
  tax: number;
  total: number;
  payment_method: "EFECTIVO" | "TRANSFERENCIA" | "YAPE" | "PLIN" | "TARJETA" | null;
  details: DetalleVentaIn[];
}

export interface AccountReceivable {
  id: number;
  venta_id: number;
  cliente_id: number;
  total_amount: number;
  remaining_amount: number;
  status: "PENDIENTE" | "VENCIDA" | "CANCELADA";
  created_at: string;
  cliente?: Client;
  venta?: Venta;
}

export interface Payment {
  id: number;
  account_id: number;
  caja_session_id: number;
  document_type: "RECIBO" | "BOLETA";
  document_number: string;
  amount: number;
  payment_method: "EFECTIVO" | "TRANSFERENCIA" | "YAPE" | "PLIN" | "TARJETA";
  created_at: string;
}

export interface PaymentCreate {
  account_id: number;
  caja_session_id: number;
  document_type?: "RECIBO" | "BOLETA";
  document_number: string;
  amount: number;
  payment_method: "EFECTIVO" | "TRANSFERENCIA" | "YAPE" | "PLIN" | "TARJETA";
}

export interface InventoryMovement {
  id: number;
  producto_id: number;
  movement_type: "ENTRADA" | "SALIDA" | "AJUSTE";
  quantity: number;
  motive: string;
  created_at: string;
  usuario_id: number | null;
  producto?: Product;
  usuario?: User | null;
}
