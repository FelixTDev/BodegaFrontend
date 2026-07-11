import { useAuth } from "@/app/providers/AuthProvider";
import { Shield, Mail, UserCheck, Key, Store, Award } from "lucide-react";
import { PageHeader, Breadcrumbs } from "@/shared/ui/ui-components";

export function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Mi Perfil" }]} />

      <PageHeader
        title="Mi Cuenta de Usuario"
        description="Visualiza tus datos personales de acceso, rango de privilegios en el sistema de la bodega y estado de la sesión."
      />

      <div className="max-w-4xl rounded-2xl border border-brand-border bg-white shadow-md shadow-stone-100/50 overflow-hidden">
        {/* Profile Card Header Banner */}
        <div className="h-40 bg-gradient-to-br from-brand-sidebar via-brand-primary to-brand-primary-hover relative flex items-end p-6">
          <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-brand-accent/15 to-transparent rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-12 left-8 z-10">
            <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-brand-accent to-brand-accent-hover text-brand-primary font-serif font-black text-4xl flex items-center justify-center border-4 border-white shadow-xl shadow-brand-primary/10">
              {user?.full_name?.charAt(0).toUpperCase() || "U"}
            </div>
          </div>
          <div className="absolute top-4 right-6 text-right">
            <span className="text-[10px] tracking-widest font-extrabold uppercase text-brand-accent bg-brand-primary/40 px-3 py-1 rounded-full border border-brand-accent/20 backdrop-blur-xs">
              Bodega Camuchita
            </span>
          </div>
        </div>

        {/* Profile details */}
        <div className="pt-18 p-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-border pb-6">
            <div>
              <h3 className="text-2xl font-serif font-extrabold text-brand-primary tracking-tight">{user?.full_name}</h3>
              <p className="text-sm text-stone-500 font-medium mt-1 flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-stone-400" />
                <span>{user?.email}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <span className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold uppercase tracking-wider border shadow-xs ${
                user?.role === "admin" 
                  ? "bg-brand-accent-light text-brand-accent-dark border-brand-accent/20" 
                  : "bg-stone-55 text-stone-600 border-stone-200"
              }`}>
                <Award className="h-3.5 w-3.5" />
                <span>{user?.role === "admin" ? "Administrador" : "Colaborador"}</span>
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold uppercase tracking-wider border shadow-xs ${
                user?.is_active 
                  ? "bg-emerald-50 text-emerald-700 border-emerald-250" 
                  : "bg-rose-50 text-rose-700 border-rose-250"
              }`}>
                <span className={`h-1.5 w-1.5 rounded-full ${user?.is_active ? "bg-emerald-500" : "bg-rose-500"}`}></span>
                <span>{user?.is_active ? "Cuenta Activa" : "Inactiva"}</span>
              </span>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* LEFT COLUMN: ACCESS TILES */}
            <div className="lg:col-span-1 space-y-4">
              <h4 className="text-xs font-bold text-stone-400 uppercase tracking-widest">Detalles de Acceso</h4>
              
              <div className="space-y-3">
                <div className="rounded-2xl border border-brand-border bg-brand-accent-light/25 p-4 flex items-center gap-3.5 transition hover:border-brand-primary/10">
                  <div className="h-10 w-10 rounded-xl bg-white border border-brand-border flex items-center justify-center text-brand-primary shadow-xs">
                    <Mail className="h-5 w-5 text-brand-primary/70" />
                  </div>
                  <div>
                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wide">Usuario / Email</p>
                    <p className="text-sm font-bold text-brand-primary truncate max-w-[180px]">{user?.email}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-brand-border bg-brand-accent-light/25 p-4 flex items-center gap-3.5 transition hover:border-brand-primary/10">
                  <div className="h-10 w-10 rounded-xl bg-white border border-brand-border flex items-center justify-center text-brand-primary shadow-xs">
                    <Shield className="h-5 w-5 text-brand-primary/70" />
                  </div>
                  <div>
                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wide">Rango Operativo</p>
                    <p className="text-sm font-bold text-brand-primary">
                      {user?.role === "admin" ? "Administrador General" : "Colaborador de Tienda"}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-brand-border bg-brand-accent-light/25 p-4 flex items-center gap-3.5 transition hover:border-brand-primary/10">
                  <div className="h-10 w-10 rounded-xl bg-white border border-brand-border flex items-center justify-center text-brand-primary shadow-xs">
                    <Store className="h-5 w-5 text-brand-primary/70" />
                  </div>
                  <div>
                    <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wide">Punto de Acceso</p>
                    <p className="text-sm font-bold text-brand-primary">Caja Principal #1</p>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: PERMISSIONS */}
            <div className="lg:col-span-2 space-y-4">
              <h4 className="text-xs font-bold text-stone-400 uppercase tracking-widest">Permisos del Sistema</h4>
              
              <div className="grid gap-3.5 sm:grid-cols-2">
                {user?.role === "admin" ? (
                  <>
                    <div className="rounded-2xl border border-brand-border p-4 flex items-start gap-3 bg-white shadow-xs">
                      <div className="h-6 w-6 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center mt-0.5 text-emerald-600 flex-shrink-0">
                        <UserCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-850">Registro de Ventas</p>
                        <p className="text-[11px] text-stone-400 font-semibold mt-0.5">Ingresar transacciones al contado y fiado.</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-brand-border p-4 flex items-start gap-3 bg-white shadow-xs">
                      <div className="h-6 w-6 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center mt-0.5 text-emerald-600 flex-shrink-0">
                        <UserCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-850">Caja y Arqueos</p>
                        <p className="text-[11px] text-stone-400 font-semibold mt-0.5">Aperturar turnos, registrar ingresos y cierres.</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-brand-border p-4 flex items-start gap-3 bg-white shadow-xs">
                      <div className="h-6 w-6 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center mt-0.5 text-emerald-600 flex-shrink-0">
                        <UserCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-850">Compras y Abastecimiento</p>
                        <p className="text-[11px] text-stone-400 font-semibold mt-0.5">Registrar pedidos a proveedores y controlar costos.</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-brand-border p-4 flex items-start gap-3 bg-white shadow-xs">
                      <div className="h-6 w-6 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center mt-0.5 text-emerald-600 flex-shrink-0">
                        <UserCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-850">Gestión de Catálogo</p>
                        <p className="text-[11px] text-stone-400 font-semibold mt-0.5">Modificar stock de productos y crear categorías.</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-brand-border p-4 flex items-start gap-3 bg-white shadow-xs sm:col-span-2">
                      <div className="h-6 w-6 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center mt-0.5 text-emerald-600 flex-shrink-0">
                        <UserCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-850">Administración Global de Usuarios</p>
                        <p className="text-[11px] text-stone-400 font-semibold mt-0.5">Crear cuentas de personal, asignar roles y gestionar privilegios.</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-2xl border border-brand-border p-4 flex items-start gap-3 bg-white shadow-xs">
                      <div className="h-6 w-6 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center mt-0.5 text-emerald-600 flex-shrink-0">
                        <UserCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-850">Consulta de Catálogo</p>
                        <p className="text-[11px] text-stone-400 font-semibold mt-0.5">Visualizar catálogo de productos, precios y unidades de medida.</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-brand-border p-4 flex items-start gap-3 bg-white shadow-xs">
                      <div className="h-6 w-6 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center mt-0.5 text-emerald-600 flex-shrink-0">
                        <UserCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-850">Consulta de Contactos</p>
                        <p className="text-[11px] text-stone-400 font-semibold mt-0.5">Visualizar información de clientes y proveedores registrados.</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-dashed border-stone-250 bg-stone-50/50 p-4 flex items-start gap-3 sm:col-span-2">
                      <div className="h-6 w-6 rounded-lg bg-stone-250 flex items-center justify-center mt-0.5 text-stone-500 flex-shrink-0">
                        <Key className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-700">Límites de Colaborador Activos</p>
                        <p className="text-[11px] text-stone-400 font-semibold mt-0.5">Las funciones de carga de inventario, finanzas, conciliación administrativa de cajas y gestión de personal están deshabilitadas.</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
