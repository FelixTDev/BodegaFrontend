import { useState } from "react";
import { useForm } from "react-hook-form";
import { useStore } from "@/app/providers/StoreProvider";
import { toast } from "sonner";
import { Wallet, Unlock, Lock, Calendar, Coins, History, Scale } from "lucide-react";
import { PageHeader, Breadcrumbs, FormModal, StatusBadge } from "@/shared/ui/ui-components";
import { DataTable } from "@/shared/components/DataTable";
import type { Column } from "@/shared/components/DataTable";

export function CashPage() {
  const { 
    boxes, 
    sessions, 
    activeSession, 
    createCaja, 
    openCajaSession, 
    closeCajaSession 
  } = useStore();

  const [boxModalOpen, setBoxModalOpen] = useState(false);
  const [openModalOpen, setOpenModalOpen] = useState(false);
  const [closeModalOpen, setCloseModalOpen] = useState(false);

  // Forms
  const {
    register: regBox,
    handleSubmit: handleBoxSubmit,
    reset: resetBox,
    formState: { errors: boxErrors, isSubmitting: isCreatingBox },
  } = useForm({
    defaultValues: { name: "" },
  });

  const {
    register: regOpen,
    handleSubmit: handleOpenSubmit,
    reset: resetOpen,
    formState: { errors: openErrors, isSubmitting: isOpeningSession },
  } = useForm({
    defaultValues: {
      cajaBoxId: boxes[0]?.id || "",
      operationDate: new Date().toISOString().split("T")[0],
      openingAmount: 100,
    },
  });

  const {
    register: regClose,
    handleSubmit: handleCloseSubmit,
    reset: resetClose,
    formState: { errors: closeErrors, isSubmitting: isClosingSession },
  } = useForm({
    defaultValues: { closingPhysicalAmount: 0 },
  });

  const onCreateBoxSubmit = handleBoxSubmit(async (data) => {
    try {
      await createCaja(data.name);
      setBoxModalOpen(false);
      resetBox();
    } catch (err: any) {
      toast.error("Error al crear la caja", { description: err.message });
    }
  });

  const onOpenSessionSubmit = handleOpenSubmit(async (data) => {
    try {
      await openCajaSession(
        Number(data.cajaBoxId),
        data.operationDate,
        Number(data.openingAmount)
      );
      setOpenModalOpen(false);
      resetOpen();
    } catch (err: any) {
      toast.error("Error al abrir caja", { description: err.message });
    }
  });

  const onCloseSessionSubmit = handleCloseSubmit(async (data) => {
    try {
      const closed = await closeCajaSession(Number(data.closingPhysicalAmount));
      
      const diff = Number(
        closed.difference_amount ?? 
        (Number(data.closingPhysicalAmount) - (activeSession?.closing_theoretical_amount || 0))
      );

      if (diff === 0) {
        toast.success("¡Cierre perfecto!", { description: "Caja cerrada sin descuadres." });
      } else if (diff < 0) {
        toast.warning("Cierre con faltante", { description: `Falta S/ ${Math.abs(diff).toFixed(2)} en efectivo.` });
      } else {
        toast.info("Cierre con sobrante", { description: `Sobra S/ ${diff.toFixed(2)} en efectivo.` });
      }

      setCloseModalOpen(false);
      resetClose();
    } catch (err: any) {
      toast.error("Error al cerrar caja", { description: err.message });
    }
  });

  const columns: Column<any>[] = [
    {
      header: "ID Sesión",
      accessor: (row) => <span className="text-stone-500 font-bold">#{row.id}</span>,
    },
    {
      header: "Caja",
      accessor: (row) => <span className="font-bold text-stone-900">{row.caja_box?.name || `Caja #${row.caja_box_id}`}</span>,
    },
    {
      header: "Fecha Operación",
      accessor: (row) => <span className="text-stone-700">{row.operation_date}</span>,
    },
    {
      header: "Apertura (Inicial)",
      accessor: (row) => <span className="text-stone-605 font-medium">S/ {row.opening_amount.toFixed(2)}</span>,
    },
    {
      header: "Saldo Teórico",
      accessor: (row) => (
        <span className="text-stone-700">
          S/ {(row.closing_theoretical_amount || row.opening_amount).toFixed(2)}
        </span>
      ),
    },
    {
      header: "Saldo Físico",
      accessor: (row) => (
        <span className="font-medium text-stone-900">
          {row.closing_physical_amount !== null && row.closing_physical_amount !== undefined
            ? `S/ ${row.closing_physical_amount.toFixed(2)}`
            : "—"}
        </span>
      ),
    },
    {
      header: "Diferencia",
      accessor: (row) => {
        if (row.status === "OPEN") {
          return <span className="text-stone-400 italic">Turno en curso</span>;
        }
        const diff = row.difference_amount || 0;
        return (
          <span className={`font-bold ${
            diff === 0 
              ? "text-emerald-600" 
              : diff < 0 
              ? "text-rose-600" 
              : "text-blue-600"
          }`}>
            {diff === 0 ? "S/ 0.00 (Ok)" : `S/ ${diff.toFixed(2)}`}
          </span>
        );
      },
    },
    {
      header: "Estado",
      accessor: (row) => (
        <StatusBadge
          status={row.status === "OPEN" ? "Abierta" : "Cerrada"}
          type={row.status === "OPEN" ? "success" : "default"}
          className="text-[9px]"
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Caja" }]} />

      <PageHeader
        title="Control de Caja Operativa"
        description="Registra terminales de caja, inicia la jornada diaria con saldos iniciales y realiza arqueos/cierres financieros al finalizar turnos."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* CURRENT SESSION CARD */}
        <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm self-start lg:col-span-1">
          <h3 className="font-bold text-stone-900 tracking-tight flex items-center gap-2 border-b border-stone-100 pb-3 mb-4">
            <Wallet className="h-4.5 w-4.5 text-stone-500" />
            <span>Turno de Caja en Curso</span>
          </h3>

          {activeSession ? (
            <div className="space-y-5">
              <div className="rounded-xl bg-emerald-50/50 border border-emerald-100 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-emerald-800 tracking-wider uppercase">SESIÓN ABIERTA</span>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                </div>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-emerald-950">
                  S/ {activeSession.closing_theoretical_amount?.toFixed(2) || activeSession.opening_amount.toFixed(2)}
                </p>
                <p className="text-xs text-emerald-700/90 mt-1 font-medium">
                  Fecha: {activeSession.operation_date}
                </p>
              </div>

              <div className="space-y-3 text-sm text-stone-600 font-medium">
                <div className="flex justify-between">
                  <span>Caja Terminal:</span>
                  <span className="font-bold text-stone-900">
                    {activeSession.caja_box?.name || `Caja ID #${activeSession.caja_box_id}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Monto de Apertura:</span>
                  <span className="font-bold text-stone-900">S/ {activeSession.opening_amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ventas Acumuladas:</span>
                  <span className="font-bold text-stone-900">
                    S/ {((activeSession.closing_theoretical_amount || activeSession.opening_amount) - activeSession.opening_amount).toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setCloseModalOpen(true)}
                data-testid="open-close-session"
                className="w-full h-11 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition flex items-center justify-center gap-2 text-sm"
              >
                <Lock className="h-4 w-4" />
                <span>Realizar Cierre de Caja</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4 py-6 text-center">
              <div className="mx-auto w-12 h-12 rounded-xl bg-stone-50 border border-stone-200/80 text-stone-400 flex items-center justify-center shadow-xs">
                <Wallet className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-stone-900">No hay caja aperturada</p>
                <p className="text-xs text-stone-500 max-w-[220px] mx-auto leading-relaxed">
                  Para poder cobrar abonos o procesar ventas en efectivo en el POS, inicia un turno.
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={() => setOpenModalOpen(true)}
                  data-testid="open-cash-session"
                  className="w-full h-11 rounded-xl bg-amber-500 text-stone-955 font-bold hover:bg-amber-600 transition flex items-center justify-center gap-2 text-xs shadow-sm"
                >
                  <Unlock className="h-4 w-4" />
                  <span>Aperturar Turno de Caja</span>
                </button>
                
                <button
                  onClick={() => setBoxModalOpen(true)}
                  data-testid="open-create-box"
                  className="w-full h-10 rounded-xl border border-stone-300 bg-white text-stone-707 hover:bg-stone-50 text-xs font-semibold transition"
                >
                  Registrar Nueva Caja Física
                </button>
              </div>
            </div>
          )}
        </div>

        {/* LOG DE SESIONES HISTORICO */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-stone-900 tracking-tight flex items-center gap-2 border-b border-stone-100 pb-3 mb-4">
              <History className="h-4.5 w-4.5 text-stone-500" />
              <span>Historial de Arqueos y Turnos</span>
            </h3>

            <DataTable
              columns={columns}
              data={sessions}
              searchPlaceholder="Filtrar por fecha..."
              searchKeyExtractor={(row) => `${row.operation_date} ${row.status}`}
              emptyTitle="No hay sesiones registradas"
              emptyDescription="No se registran arqueos o turnos en el historial."
            />
          </div>
        </div>
      </div>

      {/* CREATE BOX MODAL */}
      <FormModal
        isOpen={boxModalOpen}
        onClose={() => setBoxModalOpen(false)}
        title="Registrar Nueva Caja Física"
      >
        <form onSubmit={onCreateBoxSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="box-name">
              Identificador / Nombre de la Caja
            </label>
            <input
              data-testid="box-name"
              id="box-name"
              type="text"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              placeholder="Ej. Caja Principal Mostrador"
              {...regBox("name", { required: "El nombre es requerido" })}
            />
            {boxErrors.name && (
              <p className="text-xs text-rose-600 font-semibold">{boxErrors.name.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-stone-150">
            <button
              type="button"
              onClick={() => setBoxModalOpen(false)}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-707 hover:bg-stone-50 transition"
            >
              Cancelar
            </button>
            <button
              data-testid="submit-create-box"
              disabled={isCreatingBox}
              type="submit"
              className="rounded-xl bg-amber-500 text-stone-955 font-bold px-5 py-2.5 text-sm hover:bg-amber-600 transition"
            >
              {isCreatingBox ? "Creando..." : "Crear Caja"}
            </button>
          </div>
        </form>
      </FormModal>

      {/* OPEN SESSION MODAL */}
      <FormModal
        isOpen={openModalOpen}
        onClose={() => setOpenModalOpen(false)}
        title="Aperturar Turno de Caja"
      >
        <form onSubmit={onOpenSessionSubmit} className="space-y-4">
          {boxes.length === 0 ? (
            <div className="py-4 text-center text-sm font-semibold text-rose-600">
              No tienes cajas físicas registradas. Primero crea una caja.
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="open-box">
                  Selecciona la Caja Operativa
                </label>
                <select
                  data-testid="cash-box-select"
                  id="open-box"
                  className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                  {...regOpen("cajaBoxId", { required: "Debe elegir una caja" })}
                >
                  {boxes.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="open-date">
                  Fecha de Operación
                </label>
                <div className="relative">
                  <Calendar className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    data-testid="cash-operation-date"
                    id="open-date"
                    type="date"
                    className="h-10.5 w-full rounded-xl border border-stone-300 bg-white pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                    {...regOpen("operationDate", { required: "La fecha es requerida" })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="open-amount">
                  Saldo Inicial / Monto de Apertura (S/)
                </label>
                <div className="relative">
                  <Coins className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    data-testid="cash-opening-amount"
                    id="open-amount"
                    type="number"
                    step="0.1"
                    className="h-10.5 w-full rounded-xl border border-stone-300 bg-white pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                    {...regOpen("openingAmount", { required: "El monto es requerido", min: 0 })}
                  />
                </div>
                {openErrors.openingAmount && (
                  <p className="text-xs text-rose-600 font-semibold">{openErrors.openingAmount.message}</p>
                )}
              </div>
            </>
          )}

          <div className="flex justify-end gap-3 pt-3 border-t border-stone-150">
            <button
              type="button"
              onClick={() => setOpenModalOpen(false)}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-707 hover:bg-stone-50 transition"
            >
              Cancelar
            </button>
            <button
              data-testid="submit-open-session"
              disabled={isOpeningSession || boxes.length === 0}
              type="submit"
              className="rounded-xl bg-amber-500 text-stone-955 font-bold px-5 py-2.5 text-sm hover:bg-amber-600 transition"
            >
              {isOpeningSession ? "Abriendo..." : "Confirmar Apertura"}
            </button>
          </div>
        </form>
      </FormModal>

      {/* CLOSE SESSION MODAL */}
      <FormModal
        isOpen={closeModalOpen}
        onClose={() => setCloseModalOpen(false)}
        title="Realizar Arqueo y Cierre de Caja"
      >
        <form onSubmit={onCloseSessionSubmit} className="space-y-4">
          <div className="rounded-xl bg-rose-50 border border-rose-105 p-4 text-xs text-rose-800 leading-relaxed flex items-start gap-2.5">
            <Scale className="h-4.5 w-4.5 text-rose-650 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold uppercase">Cierre definitivo:</p>
              <p className="mt-0.5">Introduce la cantidad de efectivo físico real en el cajón. El sistema contrastará este saldo contra el saldo esperado teóricamente en base a las ventas y abonos procesados.</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="close-physical">
              Monto Físico Arqueado (S/)
            </label>
            <input
              data-testid="cash-closing-amount"
              id="close-physical"
              type="number"
              step="0.01"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              placeholder="0.00"
              {...regClose("closingPhysicalAmount", { 
                required: "Debe ingresar la cantidad en efectivo arqueada",
                min: { value: 0, message: "Debe ser 0 o superior" }
              })}
            />
            {closeErrors.closingPhysicalAmount && (
              <p className="text-xs text-rose-600 font-semibold">{closeErrors.closingPhysicalAmount.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-stone-150">
            <button
              type="button"
              onClick={() => setCloseModalOpen(false)}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-707 hover:bg-stone-50 transition"
            >
              Cancelar
            </button>
            <button
              data-testid="submit-close-session"
              disabled={isClosingSession}
              type="submit"
              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold px-5 py-2.5 text-sm transition"
            >
              {isClosingSession ? "Cerrando..." : "Confirmar Cierre de Caja"}
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
