import { useState } from "react";
import { useForm } from "react-hook-form";
import { useStore } from "@/app/providers/StoreProvider";
import { toast } from "sonner";
import { Coins, CheckCircle2, History, CreditCard, ShieldAlert } from "lucide-react";
import { PageHeader, Breadcrumbs, FormModal, StatusBadge } from "@/shared/ui/ui-components";
import { DataTable } from "@/shared/components/DataTable";
import type { Column } from "@/shared/components/DataTable";

export function ReceivablesPage() {
  const { receivables, payments, activeSession, registerPayment } = useStore();
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<any | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      amount: 10,
      paymentMethod: "EFECTIVO" as "EFECTIVO" | "TRANSFERENCIA" | "YAPE" | "PLIN" | "TARJETA",
      documentNumber: "",
    },
  });

  const onRegisterPaymentSubmit = handleSubmit(async (data) => {
    if (!activeSession) {
      toast.error("Turno de caja cerrado", { description: "Abre una sesión de caja antes de recibir un abono." });
      return;
    }
    if (!selectedAccount) return;

    if (Number(data.amount) > selectedAccount.remaining_amount) {
      toast.error("Monto excedido", { 
        description: `El abono no puede superar el saldo pendiente de S/ ${selectedAccount.remaining_amount.toFixed(2)}` 
      });
      return;
    }

    try {
      const payload = {
        account_id: selectedAccount.id,
        caja_session_id: activeSession.id,
        document_type: "RECIBO" as const,
        document_number: data.documentNumber,
        amount: Number(data.amount),
        payment_method: data.paymentMethod,
      };

      await registerPayment(payload);
      setPaymentModalOpen(false);
      setSelectedAccount(null);
      reset();
    } catch (err: any) {
      toast.error("Error al registrar abono", { description: err.message });
    }
  });

  // Calculate sum of outstanding credits
  const totalPending = receivables
    .filter((r) => r.status === "PENDIENTE")
    .reduce((sum, r) => sum + r.remaining_amount, 0);

  const accountColumns: Column<any>[] = [
    {
      header: "ID Cuenta",
      accessor: (row) => <span className="text-stone-500 font-bold">#{row.id}</span>,
    },
    {
      header: "Cliente Deudor",
      accessor: (row) => <span className="font-bold text-stone-900">{row.cliente?.names || `Cliente ID #${row.cliente_id}`}</span>,
    },
    {
      header: "Monto Original",
      accessor: (row) => <span className="text-stone-605">S/ {row.total_amount.toFixed(2)}</span>,
    },
    {
      header: "Saldo Pendiente",
      accessor: (row) => <span className="font-bold text-stone-955">S/ {row.remaining_amount.toFixed(2)}</span>,
    },
    {
      header: "Estado",
      accessor: (row) => (
        <StatusBadge
          status={row.status}
          type={
            row.status === "PENDIENTE"
              ? "warning"
              : row.status === "VENCIDA"
              ? "danger"
              : "success"
          }
          className="text-[9px]"
        />
      ),
    },
    {
      header: "Registro",
      accessor: (row) => <span className="text-stone-500 text-xs">{new Date(row.created_at).toLocaleDateString("es-PE")}</span>,
    },
    {
      header: "Acciones",
      accessor: (row) => {
        if (row.status === "CANCELADA") {
          return (
            <div className="flex items-center gap-1 text-emerald-600 text-xs font-bold">
              <CheckCircle2 className="h-4 w-4" />
              <span>Saldada</span>
            </div>
          );
        }
        return (
          <button
            data-testid={`collect-payment-${row.id}`}
            onClick={() => {
              if (!activeSession) {
                toast.error("Operación bloqueada", { description: "Abre un turno de caja primero." });
                return;
              }
              setSelectedAccount(row);
              setPaymentModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-stone-955 font-bold transition text-xs"
          >
            <Coins className="h-3.5 w-3.5" />
            <span>Cobrar Abono</span>
          </button>
        );
      },
    },
  ];

  const paymentColumns: Column<any>[] = [
    {
      header: "ID Pago",
      accessor: (row) => <span className="text-stone-505 font-bold">#{row.id}</span>,
    },
    {
      header: "ID Cuenta",
      accessor: (row) => <span className="text-stone-605">#{row.account_id}</span>,
    },
    {
      header: "Documento Recibo",
      accessor: (row) => <span className="font-mono text-xs text-stone-700">{row.document_number}</span>,
    },
    {
      header: "Monto Abono",
      accessor: (row) => <span className="font-bold text-emerald-700">S/ {row.amount.toFixed(2)}</span>,
    },
    {
      header: "Método Pago",
      accessor: (row) => (
        <StatusBadge
          status={row.payment_method}
          type="info"
          className="text-[9px]"
        />
      ),
    },
    {
      header: "Fecha Pago",
      accessor: (row) => <span className="text-stone-500 text-xs">{new Date(row.created_at).toLocaleString("es-PE")}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Cuentas por Cobrar" }]} />

      <PageHeader
        title="Cuentas por Cobrar (Ventas Fiadas)"
        description="Gestiona las deudas de clientes que compraron mercancías a crédito y registra abonos en efectivo o medios digitales."
      />

      {/* BOX CRITICAL STATUS */}
      {!activeSession && (
        <div className="rounded-xl bg-rose-50 border border-rose-100 p-4 text-xs font-semibold text-rose-800 leading-relaxed flex items-start gap-2.5">
          <ShieldAlert className="h-4.5 w-4.5 text-rose-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold uppercase">Operaciones de cobro deshabilitadas:</p>
            <p className="mt-0.5">La caja de la terminal actual está cerrada. No se pueden procesar amortizaciones ni registrar abonos que incrementen los saldos físicos del negocio sin una sesión de caja abierta.</p>
          </div>
        </div>
      )}

      {/* STAT SUMMARY CARD */}
      <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm flex items-center justify-between max-w-sm">
        <div>
          <p className="text-xs font-bold text-stone-500 uppercase tracking-wide">Deuda Total Pendiente</p>
          <p className="text-3xl font-extrabold tracking-tight text-amber-700 mt-1">
            S/ {totalPending.toLocaleString("es-PE", { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="h-12 w-12 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 flex items-center justify-center">
          <Coins className="h-6 w-6" />
        </div>
      </div>

      {/* DATATABLE DE CUENTAS */}
      <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-stone-900 tracking-tight flex items-center gap-2 border-b border-stone-100 pb-3 mb-4">
          <CreditCard className="h-4.5 w-4.5 text-stone-500" />
          <span>Cuentas por Cobrar</span>
        </h3>

        <DataTable
          columns={accountColumns}
          data={receivables}
          searchPlaceholder="Buscar por nombre de cliente..."
          searchKeyExtractor={(row) => `${row.cliente?.names || ""} ${row.status}`}
          emptyTitle="Sin deudas registradas"
          emptyDescription="No se registran créditos de clientes pendientes en el sistema."
        />
      </div>

      {/* HISTORIAL DE ABONOS RECIBIDOS */}
      <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-stone-900 tracking-tight flex items-center gap-2 border-b border-stone-100 pb-3 mb-4">
          <History className="h-4.5 w-4.5 text-stone-500" />
          <span>Historial de Abonos Cobrados</span>
        </h3>

        <DataTable
          columns={paymentColumns}
          data={payments}
          searchPlaceholder="Filtrar por recibo..."
          searchKeyExtractor={(row) => `${row.document_number} ${row.payment_method}`}
          emptyTitle="Sin abonos cobrados"
          emptyDescription="No hay registros de transacciones de abonos históricos."
        />
      </div>

      {/* REGISTER PAYMENT MODAL */}
      <FormModal
        isOpen={paymentModalOpen}
        onClose={() => {
          setPaymentModalOpen(false);
          setSelectedAccount(null);
        }}
        title={`Cobro de Abono a Cliente`}
      >
        <form onSubmit={onRegisterPaymentSubmit} className="space-y-4">
          {selectedAccount && (
            <div className="rounded-xl bg-stone-50 border border-stone-200 p-4 space-y-2 text-xs font-semibold text-stone-600">
              <div className="flex justify-between">
                <span>Cliente:</span>
                <span className="text-stone-900 font-bold">{selectedAccount.cliente?.names}</span>
              </div>
              <div className="flex justify-between">
                <span>Saldo Pendiente:</span>
                <span className="text-amber-700 font-extrabold">S/ {selectedAccount.remaining_amount.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="pay-doc-num">
              Número de Recibo / Comprobante
            </label>
            <input
              data-testid="payment-document-number"
              id="pay-doc-num"
              type="text"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              placeholder="Ej. R001-000015"
              {...register("documentNumber", { required: "Número comprobante requerido" })}
            />
            {errors.documentNumber && (
              <p className="text-xs text-rose-600 font-semibold">{errors.documentNumber.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="pay-amount">
                Monto del Abono (S/)
              </label>
              <input
                data-testid="payment-amount"
                id="pay-amount"
                type="number"
                step="0.1"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="0.00"
                {...register("amount", { 
                  required: "El monto es requerido",
                  min: { value: 0.1, message: "Debe ser mayor que 0" }
                })}
              />
              {errors.amount && (
                <p className="text-xs text-rose-600 font-semibold">{errors.amount.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="pay-method">
                Método de Pago
              </label>
              <select
                data-testid="payment-method"
                id="pay-method"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                {...register("paymentMethod", { required: "Método requerido" })}
              >
                <option value="EFECTIVO">Efectivo</option>
                <option value="YAPE">Yape</option>
                <option value="PLIN">Plin</option>
                <option value="TRANSFERENCIA">Transferencia</option>
                <option value="TARJETA">Tarjeta Débito/Crédito</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-stone-150">
            <button
              type="button"
              onClick={() => {
                setPaymentModalOpen(false);
                setSelectedAccount(null);
              }}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-707 hover:bg-stone-50 transition"
            >
              Cancelar
            </button>
            <button
              data-testid="submit-payment"
              disabled={isSubmitting}
              type="submit"
              className="rounded-xl bg-amber-500 text-stone-955 font-bold px-5 py-2.5 text-sm hover:bg-amber-600 transition"
            >
              {isSubmitting ? "Registrando..." : "Registrar Cobro Abono"}
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
