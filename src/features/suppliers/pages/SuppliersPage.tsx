import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "@/app/providers/AuthProvider";
import { supplierService } from "@/services/suppliers/supplierService";
import type { Supplier, ProveedorCreate } from "@/shared/types/api";
import { toast } from "sonner";
import { Plus, RefreshCw } from "lucide-react";
import { PageHeader, Breadcrumbs, FormModal } from "@/shared/ui/ui-components";
import { DataTable } from "@/shared/components/DataTable";
import type { Column } from "@/shared/components/DataTable";

export function SuppliersPage() {
  const { user } = useAuth();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProveedorCreate>({
    defaultValues: {
      tax_id: "",
      business_name: "",
      contact_name: "",
      phone: "",
      address: "",
    },
  });

  const loadSuppliers = async () => {
    setLoading(true);
    try {
      const data = await supplierService.listSuppliers();
      setSuppliers(data);
    } catch (err: any) {
      toast.error("Error al cargar proveedores", {
        description: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const onSubmit = async (data: ProveedorCreate) => {
    try {
      await supplierService.createSupplier(data);
      toast.success("Proveedor registrado", {
        description: `Se registró exitosamente la empresa "${data.business_name}"`,
      });
      setCreateOpen(false);
      reset();
      loadSuppliers();
    } catch (err: any) {
      toast.error("Error al registrar proveedor", {
        description: err.message,
      });
    }
  };

  const columns: Column<Supplier>[] = [
    {
      header: "ID",
      accessor: (row) => <span className="text-stone-505 font-bold">#{row.id}</span>,
    },
    {
      header: "Razón Social / Proveedor",
      accessor: (row) => <span className="font-bold text-stone-900">{row.business_name}</span>,
      searchableKey: "business_name",
    },
    {
      header: "RUC / DNI Proveedor",
      accessor: (row) => <span className="font-mono text-xs text-stone-650">{row.tax_id || "—"}</span>,
      searchableKey: "tax_id",
    },
    {
      header: "Persona de Contacto",
      accessor: (row) => <span className="text-stone-705 font-medium">{row.contact_name || "—"}</span>,
      searchableKey: "contact_name",
    },
    {
      header: "Teléfono",
      accessor: (row) => <span className="text-stone-600">{row.phone || "—"}</span>,
    },
    {
      header: "Dirección",
      accessor: (row) => <span className="text-stone-500 text-xs truncate max-w-xs block">{row.address || "—"}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Proveedores" }]} />

      <PageHeader
        title="Gestión de Proveedores"
        description="Registra y controla tu lista de proveedores habituales, sus datos de contacto y RUC para facilitar las órdenes de compra."
        actions={
          <div className="flex gap-2">
            <button
              onClick={loadSuppliers}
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
                <span>Nuevo Proveedor</span>
              </button>
            )}
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={suppliers}
        loading={loading}
        searchPlaceholder="Buscar por RUC o Razón Social..."
        searchKeyExtractor={(row) => `${row.business_name} ${row.tax_id || ""} ${row.contact_name || ""}`}
        emptyTitle="No se encontraron proveedores"
        emptyDescription="Registra proveedores para asociarlos a los ingresos de mercadería e inventarios."
      />

      {/* CREATE MODAL */}
      <FormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Registrar Nuevo Proveedor"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prov-name">
              Razón Social / Nombre Comercial
            </label>
            <input
              id="prov-name"
              type="text"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              placeholder="Ej. Distribuidora S.A.C."
              {...register("business_name", { required: "El nombre o razón social es requerido" })}
            />
            {errors.business_name && (
              <p className="text-xs text-rose-600 font-semibold">{errors.business_name.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prov-tax">
                Identificador Tributario (RUC / DNI)
              </label>
              <input
                id="prov-tax"
                type="text"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="RUC 20..."
                {...register("tax_id")}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prov-contact">
                Contacto Representante
              </label>
              <input
                id="prov-contact"
                type="text"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="Juan Carlos"
                {...register("contact_name")}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prov-phone">
                Teléfono de Proveedor
              </label>
              <input
                id="prov-phone"
                type="text"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="999..."
                {...register("phone")}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="prov-address">
                Dirección
              </label>
              <input
                id="prov-address"
                type="text"
                className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
                placeholder="Av. Industrial 456..."
                {...register("address")}
              />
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
              disabled={isSubmitting}
              type="submit"
              className="rounded-xl bg-amber-500 text-stone-955 font-bold px-5 py-2.5 text-sm hover:bg-amber-600 transition"
            >
              {isSubmitting ? "Registrando..." : "Registrar Proveedor"}
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
