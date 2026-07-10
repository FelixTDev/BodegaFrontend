import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/app/providers/AuthProvider";
import { useStore } from "@/app/providers/StoreProvider";
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Users, 
  FolderTree, 
  Package, 
  UserSquare2, 
  Truck, 
  Coins, 
  BadgePercent, 
  History, 
  LogOut, 
  Menu, 
  X, 
  User as UserIcon,
  Store,
  Wallet
} from "lucide-react";
import { cn } from "@/shared/utils/utils";

interface SidebarLinkProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick?: () => void;
}

const SidebarLink: React.FC<SidebarLinkProps> = ({ to, icon, label, active, onClick }) => {
  return (
    <Link
      to={to}
      onClick={onClick}
      data-testid={`nav-${to === "/" ? "dashboard" : to.replace("/", "").replace("/", "-")}`}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200",
        active 
          ? "bg-amber-500 text-stone-950 shadow-md shadow-amber-500/10" 
          : "text-stone-400 hover:bg-stone-900 hover:text-stone-100"
      )}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
};

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const { activeSession } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { to: "/", icon: <LayoutDashboard className="h-5 w-5" />, label: "Dashboard" },
    { to: "/pos", icon: <ShoppingCart className="h-5 w-5" />, label: "Ventas / POS" },
    { to: "/compras", icon: <Coins className="h-5 w-5" />, label: "Compras" },
    { to: "/caja", icon: <Wallet className="h-5 w-5" />, label: "Caja" },
    { to: "/cuentas-cobrar", icon: <BadgePercent className="h-5 w-5" />, label: "Cuentas por Cobrar" },
    { to: "/inventario", icon: <History className="h-5 w-5" />, label: "Kardex Inventario" },
    { to: "/productos", icon: <Package className="h-5 w-5" />, label: "Productos" },
    { to: "/categorias", icon: <FolderTree className="h-5 w-5" />, label: "Categorías" },
    { to: "/clientes", icon: <UserSquare2 className="h-5 w-5" />, label: "Clientes" },
    { to: "/proveedores", icon: <Truck className="h-5 w-5" />, label: "Proveedores" },
    { to: "/usuarios", icon: <Users className="h-5 w-5" />, label: "Usuarios", adminOnly: true },
  ];

  const filteredMenuItems = menuItems.filter(item => {
    if (item.adminOnly && user?.role !== "admin") return false;
    return true;
  });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#fffaf3] text-stone-900 flex">
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="hidden lg:flex flex-col w-64 bg-stone-950 border-r border-stone-900 text-stone-55 flex-shrink-0">
        <div className="h-20 flex items-center gap-3 px-6 border-b border-stone-900">
          <div className="h-10 w-10 rounded-xl bg-amber-400 text-stone-955 flex items-center justify-center font-bold text-xl shadow-lg">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight leading-tight text-white">Camuchita</h1>
            <p className="text-[10px] uppercase font-bold tracking-widest text-amber-400/80">Bodega & POS</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5 scrollbar-thin">
          {filteredMenuItems.map((item) => (
            <SidebarLink
              key={item.to}
              to={item.to}
              icon={item.icon}
              label={item.label}
              active={location.pathname === item.to}
            />
          ))}
        </nav>

        <div className="p-4 border-t border-stone-900 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="h-9 w-9 rounded-full bg-stone-800 text-amber-400 flex items-center justify-center font-bold text-sm border border-stone-700">
              {user?.full_name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate text-stone-100">{user?.full_name}</p>
              <p className="text-xs text-stone-500 font-semibold uppercase tracking-wider">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            data-testid="logout-button"
            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-semibold rounded-xl text-rose-400 hover:bg-rose-955/30 transition duration-150"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs lg:hidden" onClick={() => setMobileOpen(false)}>
          <aside className="w-64 max-w-xs bg-stone-950 h-full flex flex-col text-stone-50 animate-slide-in shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="h-20 flex items-center justify-between px-6 border-b border-stone-900">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-amber-400 text-stone-955 flex items-center justify-center font-bold text-xl">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-bold text-base tracking-tight leading-tight text-white">Camuchita</h1>
                  <p className="text-[10px] uppercase font-bold tracking-widest text-amber-400/80">Bodega & POS</p>
                </div>
              </div>
              <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1 hover:bg-stone-900">
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
              {filteredMenuItems.map((item) => (
                <SidebarLink
                  key={item.to}
                  to={item.to}
                  icon={item.icon}
                  label={item.label}
                  active={location.pathname === item.to}
                  onClick={() => setMobileOpen(false)}
                />
              ))}
            </nav>

            <div className="p-4 border-t border-stone-900 flex flex-col gap-3">
              <div className="flex items-center gap-3 px-2 py-1.5">
                <div className="h-9 w-9 rounded-full bg-stone-800 text-amber-400 flex items-center justify-center font-bold text-sm">
                  {user?.full_name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-semibold truncate text-stone-100">{user?.full_name}</p>
                  <p className="text-xs text-stone-500 font-semibold uppercase tracking-wider">{user?.role}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                data-testid="logout-button-mobile"
                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-semibold rounded-xl text-rose-400 hover:bg-rose-955/30 transition duration-150"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOPBAR */}
        <header className="h-20 bg-white border-b border-stone-200/80 px-6 lg:px-8 flex items-center justify-between flex-shrink-0 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-stone-200 text-stone-777 hover:bg-stone-55 outline-none"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Quick module indicators */}
            <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-stone-500">
              <Link to="/profile" className="hover:text-stone-900 transition flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:bg-stone-55 border border-transparent hover:border-stone-200">
                <UserIcon className="h-3.5 w-3.5" />
                <span>Mi Perfil</span>
              </Link>
              <Link to="/pos" className="hover:text-stone-900 transition flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:bg-stone-55 border border-transparent hover:border-stone-200">
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>POS Rápido</span>
              </Link>
            </div>
          </div>

          {/* Real-time cash status & action header */}
          <div className="flex items-center gap-4">
            {activeSession ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shadow-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Caja Abierta (S/ {activeSession.closing_theoretical_amount?.toFixed(2) || activeSession.opening_amount.toFixed(2)})</span>
              </div>
            ) : (
              <Link
                to="/caja"
                data-testid="cash-status-link"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold hover:bg-amber-100 transition shadow-xs"
              >
                <span>Caja Cerrada (Aperturar)</span>
              </Link>
            )}

            <div className="h-6 w-px bg-stone-200"></div>

            <span className="text-xs font-semibold text-stone-500 hidden sm:inline">
              Estación: <span className="font-bold text-stone-800">Caja #1</span>
            </span>
          </div>
        </header>

        {/* MAIN ROUTE CONTENT */}
        <main className="flex-1 overflow-y-auto px-6 py-6 lg:px-8 lg:py-8 scrollbar-thin">
          <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
