import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "@/app/providers/AuthProvider";
import { categoryService } from "@/services/categories/categoryService";
import type { Category, CategoriaCreate } from "@/shared/types/api";
import { toast } from "sonner";
import { FolderTree, Plus } from "lucide-react";
import { PageHeader, Breadcrumbs } from "@/shared/ui/ui-components";
import { DataTable } from "@/shared/components/DataTable";
import type { Column } from "@/shared/components/DataTable";

export function CategoriesPage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoriaCreate>({
    defaultValues: { name: "", description: "" },
  });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await categoryService.listCategories();
      setCategories(data);
    } catch (err: any) {
      toast.error("Error al cargar categorías", {
        description: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const onSubmit = async (data: CategoriaCreate) => {
    try {
      await categoryService.createCategory(data);
      toast.success("Categoría creada con éxito", {
        description: `Se registró la categoría "${data.name}"`,
      });
      reset();
      loadCategories();
    } catch (err: any) {
      toast.error("Error al crear categoría", {
        description: err.message,
      });
    }
  };

  const columns: Column<Category>[] = [
    {
      header: "ID",
      accessor: (row) => <span className="text-stone-550 font-bold">#{row.id}</span>,
    },
    {
      header: "Nombre de Categoría",
      accessor: (row) => <span className="font-bold text-stone-900">{row.name}</span>,
      searchableKey: "name",
    },
    {
      header: "Descripción",
      accessor: (row) => <span className="text-stone-600">{row.description || "—"}</span>,
      searchableKey: "description",
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Categorías" }]} />

      <PageHeader
        title="Categorías de Productos"
        description="Organiza tus productos en categorías para estructurar el catálogo y optimizar los informes de ventas."
      />

      <div className={user?.role === "admin" ? "grid gap-6 lg:grid-cols-3" : "grid gap-6 grid-cols-1"}>
        {/* CREATE CATEGORY FORM CARD */}
        {user?.role === "admin" && (
          <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm self-start">
            <h3 className="font-bold text-stone-900 tracking-tight flex items-center gap-2 border-b border-stone-100 pb-3 mb-4">
              <Plus className="h-4.5 w-4.5 text-stone-500" />
              <span>Crear Nueva Categoría</span>
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="cat-name">
                  Nombre de Categoría
                </label>
                <input
                  id="cat-name"
                  type="text"
                  className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100 placeholder:text-stone-400"
                  placeholder="Ej. Bebidas, Abarrotes..."
                  {...register("name", { required: "El nombre es requerido" })}
                />
                {errors.name && (
                  <p className="text-xs text-rose-600 font-semibold">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="cat-description">
                  Descripción (Opcional)
                </label>
                <textarea
                  id="cat-description"
                  rows={3}
                  className="w-full rounded-xl border border-stone-300 bg-white p-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100 placeholder:text-stone-400 resize-none"
                  placeholder="Detalle o notas de la categoría..."
                  {...register("description")}
                />
              </div>

              <button
                disabled={isSubmitting}
                type="submit"
                className="w-full h-11 rounded-xl bg-brand-primary text-white font-bold hover:bg-brand-primary-hover shadow-md shadow-brand-primary/10 transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 text-sm"
              >
                <span>{isSubmitting ? "Creando..." : "Crear Categoría"}</span>
              </button>
            </form>
          </div>
        )}

        {/* LIST TABLE COLUMN */}
        <div className={user?.role === "admin" ? "lg:col-span-2 space-y-4" : "col-span-1 space-y-4"}>
          <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-stone-900 tracking-tight flex items-center gap-2 border-b border-stone-100 pb-3 mb-4">
              <FolderTree className="h-4.5 w-4.5 text-stone-500" />
              <span>Categorías Registradas</span>
            </h3>
            
            <DataTable
              columns={columns}
              data={categories}
              loading={loading}
              searchPlaceholder="Buscar categorías..."
              searchKeyExtractor={(row) => `${row.name} ${row.description || ""}`}
              emptyTitle="No hay categorías"
              emptyDescription="No se registran categorías creadas aún."
            />
          </div>
        </div>
      </div>
    </div>
  );
}
