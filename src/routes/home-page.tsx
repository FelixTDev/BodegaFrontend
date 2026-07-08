import { Store } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getApiBaseUrl } from "@/lib/env";

type StarterFormValues = {
  storeName: string;
};

export function HomePage() {
  const apiBaseUrl = getApiBaseUrl();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StarterFormValues>({
    defaultValues: {
      storeName: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 250));

    toast.success(`Listo para codear ${values.storeName || "tu bodega"}`, {
      description: `Backend esperado en ${apiBaseUrl}`,
    });

    reset();
  });

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-3xl overflow-hidden">
        <div className="grid min-h-[560px] md:grid-cols-[1.1fr_0.9fr]">
          <section className="bg-stone-950 px-8 py-10 text-stone-50 md:px-10 md:py-12">
            <div className="flex h-full flex-col justify-between gap-8">
              <div className="space-y-5">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-300 text-stone-950">
                  <Store className="h-6 w-6" />
                </div>
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-200/80">
                    BodegaFrontend
                  </p>
                  <h1 className="max-w-sm text-4xl font-semibold tracking-tight text-balance">
                    Base minima lista para React y FastAPI.
                  </h1>
                  <p className="max-w-md text-sm leading-6 text-stone-300">
                    Router, estilos, UI reusable, formularios y notificaciones ya
                    conectados para que empieces a construir sin rehacer la base.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 text-sm text-stone-300 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-semibold text-white">React 18.3</p>
                  <p>Vite + TypeScript</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-semibold text-white">Tailwind 4</p>
                  <p>shadcn/ui + Radix</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-semibold text-white">FastAPI Ready</p>
                  <p>{apiBaseUrl}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-[#fffaf3] px-8 py-10 md:px-10 md:py-12">
            <div className="mx-auto flex h-full max-w-md flex-col justify-center">
              <div className="space-y-3">
                <p className="text-sm font-medium uppercase tracking-[0.25em] text-stone-500">
                  Stack check
                </p>
                <h2 className="text-3xl font-semibold tracking-tight text-stone-950">
                  Prueba el formulario inicial
                </h2>
                <p className="text-sm leading-6 text-stone-600">
                  Este formulario solo valida en cliente y dispara una notificacion
                  para confirmar que `React Hook Form` y `Sonner` quedaron listos.
                </p>
              </div>

              <form className="mt-8 space-y-5" onSubmit={onSubmit}>
                <div className="space-y-2">
                  <label
                    className="text-sm font-medium text-stone-700"
                    htmlFor="storeName"
                  >
                    Nombre de la bodega
                  </label>
                  <input
                    id="storeName"
                    className="h-12 w-full rounded-2xl border border-stone-300 bg-white px-4 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-300"
                    placeholder="Mi Bodega"
                    {...register("storeName", {
                      required: "Ingresa un nombre para probar el formulario.",
                    })}
                  />
                  {errors.storeName ? (
                    <p className="text-sm text-red-600">{errors.storeName.message}</p>
                  ) : null}
                </div>

                <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-100/60 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                    API base
                  </p>
                  <p className="mt-2 text-sm text-stone-700">{apiBaseUrl}</p>
                </div>

                <div className="flex items-center justify-end">
                  <Button disabled={isSubmitting} type="submit">
                    {isSubmitting ? "Probando..." : "Probar stack"}
                  </Button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </Card>
    </main>
  );
}
