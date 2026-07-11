import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "@/app/providers/AuthProvider";
import { clientService } from "@/services/clients/clientService";
import type { Client, ClienteCreate } from "@/shared/types/api";
import { toast } from "sonner";
import { Plus, RefreshCw, Landmark } from "lucide-react";
import { PageHeader, Breadcrumbs, FormModal } from "@/shared/ui/ui-components";
import { DataTable } from "@/shared/components/DataTable";
import type { Column } from "@/shared/components/DataTable";

export function ClientsPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ClienteCreate>({
    defaultValues: {
      document: "",
      names: "",
      last_names: "",
      phone: "",
      email: "",
      address: "",
      credit_limit: 0,
    },
  });

  const loadClients = async () => {
    setLoading(true);
    try {
      const data = await clientService.listClients();
      setClients(data);
    } catch (err: any) {
      toast.error("Error al cargar clientes", {
        description: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  const onSubmit = async (data: ClienteCreate) => {
    try {
      const payload = {
        ...data,
        credit_limit: Number(data.credit_limit),
      };
      await clientService.createClient(payload);
      toast.success("Cliente registrado", {
        description: `Se registró exitosamente a ${data.names}`,
      });
      setCreateOpen(false);
      reset();
      loadClients();
    } catch (err: any) {
      toast.error("Error al registrar cliente", {
        description: err.message,
      });
    }
  };

  const columns: Column<Client>[] = [
    {
      header: "ID",
      accessor: (row) => <span className="text-stone-500 font-bold">#{row.id}</span>,
    },
    {
      header: "Nombre del Cliente",
      accessor: (row) => (
        <span className="font-bold text-stone-900">
          {row.names} {row.last_names || ""}
        </span>
      ),
      searchableKey: "names",
    },
    {
      header: "Doc. Identidad",
      accessor: (row) => <span className="font-mono text-xs text-stone-600">{row.document || "—"}</span>,
      searchableKey: "document",
    },
    {
      header: "Contacto",
      accessor: (row) => (
        <div className="text-xs">
          {row.phone && <p className="font-semibold text-stone-700">{row.phone}</p>}
          {row.email && <p className="text-stone-400">{row.email}</p>}
        </div>
      ),
    },
    {
      header: "Límit. Crédito (Fiado)",
      accessor: (row) => (
        <span className="font-bold text-amber-700">
          S/ {row.credit_limit.toFixed(2)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Clientes" }]} />

      <PageHeader
        title="Gestión de Clientes"
        description="Registra y controla tu cartera de clientes, su información de contacto y límites máximos autorizados para compras al fiado."
        actions={
          <div className="flex gap-2">
            <button
              onClick={loadClients}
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
                <Plus className="h-4.5 w-4.5" />
                <span>Nuevo Cliente</span>
              </button>
            )}
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={clients}
        loading={loading}
        searchPlaceholder="Buscar por documento o nombre..."
        searchKeyExtractor={(row) => `${row.names} ${row.last_names || ""} ${row.document || ""}`}
        emptyTitle="No se encontraron clientes"
        emptyDescription="Registra clientes para permitir ventas personalizadas o habilitar créditos a cuenta."
      />

      {/* CREATE MODAL */}
      <FormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Registrar Nuevo Cliente"
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="cli-names">
                Nombres / Razón Social
              </label>
              <input
                id="cli-names"
                type="text"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="Juan"
                {...register("names", { required: "El nombre es requerido" })}
              />
              {errors.names && (
                <p className="text-xs text-rose-600 font-semibold">{errors.names.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="cli-lasts">
                Apellidos (Opcional)
              </label>
              <input
                id="cli-lasts"
                type="text"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="Pérez Soto"
                {...register("last_names")}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="cli-doc">
                Documento de Identidad (RUC/DNI - Opcional)
              </label>
              <input
                id="cli-doc"
                type="text"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="DNI o RUC..."
                {...register("document")}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="cli-credit">
                Límite de Crédito Permitido (S/)
              </label>
              <div className="relative">
                <Landmark className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-450" />
                <input
                  id="cli-credit"
                  type="number"
                  step="1"
                  className="h-10.5 w-full rounded-xl border border-stone-300 bg-white pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                  placeholder="200"
                  {...register("credit_limit", { 
                    required: "Debe indicar el límite de crédito",
                    min: { value: 0, message: "Debe ser 0 o mayor" }
                  })}
                />
              </div>
              {errors.credit_limit && (
                <p className="text-xs text-rose-600 font-semibold">{errors.credit_limit.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="cli-phone">
                Teléfono de Contacto (Opcional)
              </label>
              <input
                id="cli-phone"
                type="text"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="987654321"
                {...register("phone")}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="cli-email">
                Email (Opcional)
              </label>
              <input
                id="cli-email"
                type="email"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="juan@correo.com"
                {...register("email")}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="cli-address">
              Dirección de Domicilio (Opcional)
            </label>
            <input
              id="cli-address"
              type="text"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              placeholder="Av. Larco 123, Miraflores"
              {...register("address")}
            />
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
              disabled={isSubmitting}
              type="submit"
              className="rounded-xl bg-amber-500 text-stone-955 font-bold px-5 py-2.5 text-sm hover:bg-amber-600 transition"
            >
              {isSubmitting ? "Registrando..." : "Registrar Cliente"}
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
