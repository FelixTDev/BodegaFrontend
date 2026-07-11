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
  Wallet,
  Receipt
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
        "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-extrabold tracking-wide transition-all duration-200",
        active 
          ? "bg-brand-accent text-brand-primary shadow-md shadow-brand-accent/20" 
          : "text-stone-300 hover:bg-white/5 hover:text-white"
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
    { to: "/", icon: <LayoutDashboard className="h-5 w-5" />, label: "Dashboard", adminOnly: true },
    { to: "/pos", icon: <ShoppingCart className="h-5 w-5" />, label: "Ventas / POS", adminOnly: true },
    { to: "/ventas", icon: <Receipt className="h-5 w-5" />, label: "Historial de Ventas", adminOnly: true },
    { to: "/compras", icon: <Coins className="h-5 w-5" />, label: "Compras", adminOnly: true },
    { to: "/caja", icon: <Wallet className="h-5 w-5" />, label: "Caja", adminOnly: true },
    { to: "/cuentas-cobrar", icon: <BadgePercent className="h-5 w-5" />, label: "Cuentas por Cobrar", adminOnly: true },
    { to: "/inventario", icon: <History className="h-5 w-5" />, label: "Kardex Inventario", adminOnly: true },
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
    <div className="h-screen bg-brand-bg text-stone-900 flex overflow-hidden">
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="hidden lg:flex flex-col w-64 h-full bg-brand-sidebar border-r border-brand-primary/10 text-stone-300 flex-shrink-0">
        <div className="h-20 flex items-center gap-3 px-6 border-b border-brand-primary/10">
          <div className="h-10 w-10 rounded-xl bg-brand-accent text-brand-primary flex items-center justify-center font-bold text-xl shadow-lg shadow-brand-accent/10">
            <Store className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-serif font-extrabold text-base tracking-tight leading-tight text-white font-serif">La Bodega de Camuchita</h1>
            <p className="text-[9px] uppercase font-bold tracking-widest text-brand-accent">Bodega & Minimarket</p>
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

        <div className="p-4 border-t border-brand-primary/10 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="h-9 w-9 rounded-full bg-brand-primary-hover text-brand-accent flex items-center justify-center font-bold text-sm border border-brand-primary/10">
              {user?.full_name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-extrabold truncate text-white">{user?.full_name}</p>
              <p className="text-[10px] text-brand-accent font-extrabold uppercase tracking-wider">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            data-testid="logout-button"
            className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-extrabold rounded-xl text-rose-400 hover:bg-rose-955/20 transition duration-150"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-brand-sidebar/60 backdrop-blur-xs lg:hidden" onClick={() => setMobileOpen(false)}>
          <aside className="w-64 max-w-xs bg-brand-sidebar h-full flex flex-col text-stone-300 animate-slide-in shadow-2xl border-r border-brand-primary/10" onClick={e => e.stopPropagation()}>
            <div className="h-20 flex items-center justify-between px-6 border-b border-brand-primary/10">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-brand-accent text-brand-primary flex items-center justify-center font-bold text-xl">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-serif font-extrabold text-base tracking-tight leading-tight text-white font-serif">La Bodega de Camuchita</h1>
                  <p className="text-[9px] uppercase font-bold tracking-widest text-brand-accent">Bodega & Minimarket</p>
                </div>
              </div>
              <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1 hover:bg-brand-primary-hover text-white">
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

            <div className="p-4 border-t border-brand-primary/10 flex flex-col gap-3">
              <div className="flex items-center gap-3 px-2 py-1.5">
                <div className="h-9 w-9 rounded-full bg-brand-primary-hover text-brand-accent flex items-center justify-center font-bold text-sm border border-brand-primary/10">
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
                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-semibold rounded-xl text-rose-400 hover:bg-rose-955/20 transition duration-150"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* CONTENT AREA */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        {/* TOPBAR */}
        <header className="h-20 bg-white/85 border-b border-brand-border px-6 lg:px-8 flex items-center justify-between flex-shrink-0 sticky top-0 z-40 backdrop-blur-md shadow-xs">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-brand-border text-stone-600 hover:bg-brand-bg transition duration-150 outline-none"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Quick module indicators */}
            <div className="hidden md:flex items-center gap-2 text-xs font-bold text-stone-555">
              <Link to="/profile" className="hover:text-brand-primary transition flex items-center gap-1.5 py-1.5 px-3.5 rounded-xl hover:bg-brand-bg border border-transparent hover:border-brand-border">
                <UserIcon className="h-3.5 w-3.5" />
                <span>Mi Perfil</span>
              </Link>
              {user?.role === "admin" && (
                <Link to="/pos" className="hover:text-brand-primary transition flex items-center gap-1.5 py-1.5 px-3.5 rounded-xl hover:bg-brand-bg border border-transparent hover:border-brand-border">
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span>POS Rápido</span>
                </Link>
              )}
            </div>
          </div>

          {/* Real-time cash status & action header */}
          <div className="flex items-center gap-4">
            {user?.role === "admin" && (
              <>
                {activeSession ? (
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-250 text-emerald-800 text-xs font-bold shadow-xs">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Caja Abierta (S/ {activeSession.closing_theoretical_amount?.toFixed(2) || activeSession.opening_amount.toFixed(2)})</span>
                  </div>
                ) : (
                  <Link
                    to="/caja"
                    data-testid="cash-status-link"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-accent-light border border-brand-accent/20 text-brand-accent-hover text-xs font-bold hover:bg-brand-accent/10 transition shadow-xs"
                  >
                    <span>Caja Cerrada (Aperturar)</span>
                  </Link>
                )}
                <div className="h-6 w-px bg-brand-border"></div>
              </>
            )}

            <span className="text-xs font-bold text-stone-500 hidden sm:inline">
              Estación: <span className="font-extrabold text-brand-primary">Caja #1</span>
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
