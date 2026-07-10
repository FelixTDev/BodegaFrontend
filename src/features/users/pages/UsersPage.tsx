import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { userService } from "@/services/users/userService";
import type { User } from "@/shared/types/api";
import { toast } from "sonner";
import { UserPlus, UserMinus, Edit } from "lucide-react";
import { 
  PageHeader, 
  Breadcrumbs, 
  ConfirmDialog, 
  FormModal, 
  StatusBadge 
} from "@/shared/ui/ui-components";
import { DataTable } from "@/shared/components/DataTable";
import type { Column } from "@/shared/components/DataTable";

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal control states
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);

  // Selected item states
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // React Hook Form for Create
  const {
    register: regCreate,
    handleSubmit: handleCreateSubmit,
    reset: resetCreate,
    formState: { errors: createErrors, isSubmitting: isCreating },
  } = useForm({
    defaultValues: { email: "", fullName: "", password: "", role: "user" as "user" | "admin" },
  });

  // React Hook Form for Edit
  const {
    register: regEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { errors: editErrors, isSubmitting: isUpdating },
  } = useForm({
    defaultValues: { fullName: "", role: "user" as "user" | "admin", isActive: true },
  });

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.listUsers();
      setUsers(data);
    } catch (err: any) {
      toast.error("Error al cargar usuarios", {
        description: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Pre-fill edit form
  useEffect(() => {
    if (selectedUser) {
      resetEdit({
        fullName: selectedUser.full_name,
        role: selectedUser.role,
        isActive: selectedUser.is_active,
      });
    }
  }, [selectedUser, resetEdit]);

  const onCreateUser = handleCreateSubmit(async (data) => {
    try {
      await userService.createUser({
        email: data.email,
        full_name: data.fullName,
        password: data.password,
        role: data.role,
      });
      
      toast.success("Usuario creado con éxito", {
        description: `Se registró a ${data.fullName}`,
      });
      
      setCreateOpen(false);
      resetCreate();
      loadUsers();
    } catch (err: any) {
      toast.error("Error al crear usuario", {
        description: err.message,
      });
    }
  });

  const onEditUser = handleEditSubmit(async (data) => {
    if (!selectedUser) return;
    try {
      await userService.updateUser(selectedUser.id, {
        full_name: data.fullName,
        role: data.role,
        is_active: data.isActive,
      });
      
      toast.success("Usuario actualizado", {
        description: "Se guardaron los cambios correctamente.",
      });
      
      setEditOpen(false);
      setSelectedUser(null);
      loadUsers();
    } catch (err: any) {
      toast.error("Error al editar usuario", {
        description: err.message,
      });
    }
  });

  const onConfirmDeactivate = async () => {
    if (!selectedUser) return;
    try {
      await userService.deactivateUser(selectedUser.id);
      toast.success("Usuario desactivado", {
        description: `Se deshabilitó el acceso de ${selectedUser.full_name}.`,
      });
      loadUsers();
    } catch (err: any) {
      toast.error("Error al desactivar usuario", {
        description: err.message,
      });
    }
  };

  const columns: Column<User>[] = [
    {
      header: "ID",
      accessor: (row) => <span className="text-stone-505 font-bold">#{row.id}</span>,
    },
    {
      header: "Nombre Completo",
      accessor: (row) => <span className="font-bold text-stone-900">{row.full_name}</span>,
      searchableKey: "full_name",
    },
    {
      header: "Email",
      accessor: (row) => <span className="text-stone-600">{row.email}</span>,
      searchableKey: "email",
    },
    {
      header: "Rol",
      accessor: (row) => (
        <StatusBadge
          status={row.role}
          type={row.role === "admin" ? "danger" : "default"}
          className="text-[10px]"
        />
      ),
    },
    {
      header: "Estado",
      accessor: (row) => (
        <StatusBadge
          status={row.is_active ? "Activo" : "Inactivo"}
          type={row.is_active ? "success" : "warning"}
          className="text-[10px]"
        />
      ),
    },
    {
      header: "Acciones",
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSelectedUser(row);
              setEditOpen(true);
            }}
            className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-150 text-stone-700 transition"
            title="Editar Usuario"
          >
            <Edit className="h-4 w-4" />
          </button>
          {row.is_active && (
            <button
              onClick={() => {
                setSelectedUser(row);
                setDeactivateOpen(true);
              }}
              className="p-1.5 rounded-lg border border-rose-100 hover:bg-rose-50 text-rose-600 transition"
              title="Desactivar Usuario"
            >
              <UserMinus className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Usuarios" }]} />

      <PageHeader
        title="Gestión de Usuarios"
        description="Administra los accesos del personal al ERP, asigna roles de administración y bloquea cuentas inhabilitadas."
        actions={
          <button
            onClick={() => setCreateOpen(true)}
            data-testid="open-create-user"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-amber-500 text-stone-955 font-bold px-4.5 hover:bg-amber-600 transition shadow-sm text-sm gap-2"
          >
            <UserPlus className="h-4.5 w-4.5" />
            <span>Crear Usuario</span>
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        searchPlaceholder="Buscar por nombre o correo..."
        searchKeyExtractor={(row) => `${row.full_name} ${row.email}`}
        emptyTitle="No se encontraron usuarios"
        emptyDescription="Puedes registrar un nuevo usuario del sistema haciendo clic en el botón de creación."
      />

      {/* CREATE MODAL */}
      <FormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Registrar Nuevo Usuario"
      >
        <form onSubmit={onCreateUser} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="create-name">
              Nombre Completo
            </label>
            <input
              data-testid="create-user-name"
              id="create-name"
              type="text"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              placeholder="Ej. Juan Pérez"
              {...regCreate("fullName", { required: "El nombre es requerido" })}
            />
            {createErrors.fullName && (
              <p className="text-xs text-rose-600 font-semibold">{createErrors.fullName.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="create-email">
              Correo Electrónico
            </label>
            <input
              data-testid="create-user-email"
              id="create-email"
              type="email"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              placeholder="juan.perez@correo.com"
              {...regCreate("email", { required: "El correo es requerido" })}
            />
            {createErrors.email && (
              <p className="text-xs text-rose-600 font-semibold">{createErrors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="create-password">
              Contraseña Temporal
            </label>
            <input
              data-testid="create-user-password"
              id="create-password"
              type="password"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              placeholder="Mínimo 8 caracteres"
              {...regCreate("password", { 
                required: "La contraseña es requerida",
                minLength: { value: 8, message: "Mínimo 8 caracteres" }
              })}
            />
            {createErrors.password && (
              <p className="text-xs text-rose-600 font-semibold">{createErrors.password.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="create-role">
              Rol del Sistema
            </label>
            <select
              data-testid="create-user-role"
              id="create-role"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              {...regCreate("role", { required: "El rol es requerido" })}
            >
              <option value="user">Usuario Regular (Cajero)</option>
              <option value="admin">Administrador del ERP</option>
            </select>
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
              data-testid="submit-create-user"
              disabled={isCreating}
              type="submit"
              className="rounded-xl bg-amber-500 text-stone-955 font-bold px-5 py-2.5 text-sm hover:bg-amber-600 transition"
            >
              {isCreating ? "Registrando..." : "Registrar Usuario"}
            </button>
          </div>
        </form>
      </FormModal>

      {/* EDIT MODAL */}
      <FormModal
        isOpen={editOpen}
        onClose={() => {
          setEditOpen(false);
          setSelectedUser(null);
        }}
        title={`Editar Usuario: ${selectedUser?.full_name}`}
      >
        <form onSubmit={onEditUser} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="edit-name">
              Nombre Completo
            </label>
            <input
              data-testid="edit-user-name"
              id="edit-name"
              type="text"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              {...regEdit("fullName", { required: "El nombre es requerido" })}
            />
            {editErrors.fullName && (
              <p className="text-xs text-rose-600 font-semibold">{editErrors.fullName.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase" htmlFor="edit-role">
              Rol del Sistema
            </label>
            <select
              data-testid="edit-user-role"
              id="edit-role"
              className="h-10.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-100"
              {...regEdit("role", { required: "El rol es requerido" })}
            >
              <option value="user">Usuario Regular (Cajero)</option>
              <option value="admin">Administrador del ERP</option>
            </select>
          </div>

          <div className="flex items-center gap-2.5 py-2">
            <input
              id="edit-active"
              type="checkbox"
              className="h-4.5 w-4.5 rounded-lg border-stone-300 text-amber-500 focus:ring-amber-500"
              {...regEdit("isActive")}
            />
            <label htmlFor="edit-active" className="text-sm font-semibold text-stone-850">
              Usuario Activo (Permitir acceso)
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-stone-150">
            <button
              type="button"
              onClick={() => {
                setEditOpen(false);
                setSelectedUser(null);
              }}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition"
            >
              Cancelar
            </button>
            <button
              disabled={isUpdating}
              type="submit"
              className="rounded-xl bg-amber-500 text-stone-955 font-bold px-5 py-2.5 text-sm hover:bg-amber-600 transition"
            >
              {isUpdating ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>
        </form>
      </FormModal>

      {/* DEACTIVATE CONFIRMATION DIALOG */}
      <ConfirmDialog
        isOpen={deactivateOpen}
        onClose={() => {
          setDeactivateOpen(false);
          setSelectedUser(null);
        }}
        onConfirm={onConfirmDeactivate}
        title="Desactivar Cuenta de Usuario"
        description={`¿Estás seguro de que deseas desactivar a ${selectedUser?.full_name}? Esto bloqueará inmediatamente su acceso al sistema sin borrar sus datos históricos.`}
        confirmLabel="Desactivar Cuenta"
        cancelLabel="Cancelar"
        variant="danger"
      />
    </div>
  );
}
