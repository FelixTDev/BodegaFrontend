import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/app/providers/AuthProvider";
import { StoreProvider } from "@/app/providers/StoreProvider";
import { AppLayout } from "@/app/layout/AppLayout";
import type { User } from "@/shared/types/api";

// Routes / Pages
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { UsersPage } from "@/features/users/pages/UsersPage";
import { CategoriesPage } from "@/features/categories/pages/CategoriesPage";
import { ProductsPage } from "@/features/products/pages/ProductsPage";
import { ClientsPage } from "@/features/clients/pages/ClientsPage";
import { SuppliersPage } from "@/features/suppliers/pages/SuppliersPage";
import { CashPage } from "@/features/cash/pages/CashPage";
import { PurchasesPage } from "@/features/purchases/pages/PurchasesPage";
import { SalesPOSPage } from "@/features/sales-pos/pages/SalesPOSPage";
import { SalesHistoryPage } from "@/features/sales-pos/pages/SalesHistoryPage";
import { ReceivablesPage } from "@/features/receivables/pages/ReceivablesPage";
import { InventoryPage } from "@/features/inventory/pages/InventoryPage";
import { ProfilePage } from "@/features/profile/pages/ProfilePage";

import { toast } from "sonner";

// Route protection wrapper
const FullScreenLoader = () => (
  <div className="min-h-screen bg-stone-955 flex items-center justify-center text-stone-300">
    <div className="flex flex-col items-center gap-3">
      <span className="h-8 w-8 rounded-full border-4 border-stone-800 border-t-amber-400 animate-spin"></span>
      <p className="text-xs uppercase tracking-widest font-bold text-stone-500">Cargando sistema...</p>
    </div>
  </div>
);

const PrivateAppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <StoreProvider>
    <AppLayout>{children}</AppLayout>
  </StoreProvider>
);

const UnauthorizedRedirect = () => {
  React.useEffect(() => {
    toast.error("Acceso No Autorizado", {
      description: "Tu rol de usuario no tiene permisos para acceder a esta sección.",
    });
  }, []);

  return <Navigate to="/profile" replace />;
};

const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  allowedRoles?: User["role"][];
}> = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return <FullScreenLoader />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <UnauthorizedRedirect />;
  }

  return <PrivateAppShell>{children}</PrivateAppShell>;
};

export default function AppRouter() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Route */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Area Layout Wrapper */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pos"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <SalesPOSPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ventas"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <SalesHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/compras"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <PurchasesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/caja"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <CashPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cuentas-cobrar"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ReceivablesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventario"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <InventoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/productos"
          element={
            <ProtectedRoute>
              <ProductsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/categorias"
          element={
            <ProtectedRoute>
              <CategoriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/clientes"
          element={
            <ProtectedRoute>
              <ClientsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/proveedores"
          element={
            <ProtectedRoute>
              <SuppliersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/usuarios"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
