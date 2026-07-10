import { useAuth } from "@/app/providers/AuthProvider";
import { Shield, Mail, UserCheck, Key } from "lucide-react";
import { PageHeader, Breadcrumbs, StatusBadge } from "@/shared/ui/ui-components";

export function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Mi Perfil" }]} />

      <PageHeader
        title="Mi Cuenta de Usuario"
        description="Visualiza tus datos personales de acceso, rango de privilegios en el ERP de la bodega y estado de la sesión."
      />

      <div className="max-w-3xl rounded-2xl border border-stone-200/80 bg-white shadow-sm overflow-hidden">
        {/* Profile Card Header Banner */}
        <div className="h-32 bg-stone-900 relative">
          <div className="absolute top-0 right-0 w-64 h-full bg-amber-500/10 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-10 left-8">
            <div className="h-20 w-20 rounded-2xl bg-amber-500 text-stone-950 font-black text-3xl flex items-center justify-center border-4 border-white shadow-md">
              {user?.full_name?.charAt(0).toUpperCase() || "U"}
            </div>
          </div>
        </div>

        {/* Profile details */}
        <div className="pt-16 p-8 space-y-6">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-stone-955">{user?.full_name}</h3>
                <p className="text-sm text-stone-500 font-semibold mt-0.5">{user?.email}</p>
              </div>
              <div className="flex gap-2">
                <StatusBadge
                  status={user?.role || "user"}
                  type={user?.role === "admin" ? "danger" : "default"}
                  className="text-[10px] font-bold px-3 py-1"
                />
                <StatusBadge
                  status={user?.is_active ? "Cuenta Activa" : "Cuenta Bloqueada"}
                  type={user?.is_active ? "success" : "danger"}
                  className="text-[10px] font-bold px-3 py-1"
                />
              </div>
            </div>
          </div>

          <div className="h-px bg-stone-150"></div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider">Detalles de Acceso</h4>
              
              <div className="space-y-3.5">
                <div className="flex items-center gap-3 text-sm text-stone-605">
                  <Mail className="h-4.5 w-4.5 text-stone-400" />
                  <div>
                    <p className="text-[10px] text-stone-400 font-semibold uppercase">Email Registrado</p>
                    <p className="font-bold text-stone-850">{user?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm text-stone-605">
                  <Shield className="h-4.5 w-4.5 text-stone-400" />
                  <div>
                    <p className="text-[10px] text-stone-400 font-semibold uppercase">Jerarquía de Privilegios</p>
                    <p className="font-bold text-stone-850">{user?.role === "admin" ? "Administrador de Sucursal" : "Cajero Operativo"}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider">Permisos Operativos</h4>
              
              <ul className="space-y-2 text-xs font-semibold text-stone-600">
                <li className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-500" />
                  <span>Ingresar ventas al Contado y Fiado</span>
                </li>
                <li className="flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-500" />
                  <span>Aperturar y conciliar turnos de caja</span>
                </li>
                {user?.role === "admin" ? (
                  <>
                    <li className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-emerald-500" />
                      <span>Registrar compras y proveedores (Admin)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-emerald-500" />
                      <span>Modificar catálogo de productos y ajustar stock (Admin)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-emerald-500" />
                      <span>Administrar cuentas de personal (Admin)</span>
                    </li>
                  </>
                ) : (
                  <li className="flex items-center gap-2 text-stone-400 italic">
                    <Key className="h-4 w-4 text-stone-400" />
                    <span>Límites de Cajero aplicados en este terminal</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
