import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "@/app/providers/AuthProvider";
import { toast } from "sonner";
import { Store, User, Mail, Lock, Shield } from "lucide-react";
import { Button } from "@/shared/ui/button";

type Tab = "login" | "register";

export function LoginPage() {
  const { user, login, register, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("login");
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  // Login form
  const {
    register: regLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors, isSubmitting: isLoggingIn },
  } = useForm({
    defaultValues: { email: "", password: "" },
  });

  // Register form
  const {
    register: regSignup,
    handleSubmit: handleSignupSubmit,
    formState: { errors: signupErrors, isSubmitting: isRegistering },
  } = useForm({
    defaultValues: { email: "", fullName: "", password: "", confirmPassword: "" },
  });

  const onLogin = handleLoginSubmit(async (data) => {
    try {
      await login(data.email, data.password);
      navigate("/");
    } catch {
      // Toast handles error in AuthContext
    }
  });

  const onSignup = handleSignupSubmit(async (data) => {
    if (data.password !== data.confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }
    try {
      await register(data.email, data.fullName, data.password);
      navigate("/");
    } catch {
      // Toast handles error in AuthContext
    }
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-955 flex flex-col items-center justify-center p-6 text-stone-100">
        <Store className="h-10 w-10 text-amber-400 animate-pulse mb-4" />
        <p className="text-sm font-semibold tracking-wide uppercase text-stone-400">Verificando sesión...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-brand-bg flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top,_rgba(216,_168,_52,_0.15),_transparent_38%)] font-sans">
      <div className="w-full max-w-4xl overflow-hidden bg-white border border-brand-border shadow-2xl rounded-3xl grid md:grid-cols-2 min-h-[580px]">
        
        {/* BRAND SIDE PANEL */}
        <section className="bg-brand-sidebar px-8 py-12 text-stone-300 flex flex-col justify-between relative overflow-hidden border-r border-brand-primary/10">
          {/* Subtle glowing elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-accent/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
          
          <div className="space-y-6 relative z-10">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-accent text-brand-primary shadow-lg shadow-brand-accent/20">
              <Store className="h-6 w-6" />
            </div>
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-accent">
                La Bodega de Camuchita
              </p>
              <h1 className="text-4xl font-serif font-extrabold tracking-tight leading-tight text-white max-w-sm">
                Control absoluto para tu negocio.
              </h1>
              <p className="text-sm leading-relaxed text-stone-400 max-w-md font-medium">
                Administra inventarios, registra compras, vende mediante un POS veloz, supervisa sesiones de caja y controla cuentas por cobrar en un solo lugar.
              </p>
            </div>
          </div>

          <div className="grid gap-3.5 text-xs text-stone-400 relative z-10 sm:grid-cols-2 mt-8 md:mt-0">
            <div className="rounded-xl border border-white/5 bg-white/5 p-4 flex items-start gap-2.5">
              <Shield className="h-4.5 w-4.5 text-brand-accent flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Seguridad JWT</p>
                <p className="mt-0.5">Tokens interceptados y renovación segura.</p>
              </div>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/5 p-4 flex items-start gap-2.5">
              <Store className="h-4.5 w-4.5 text-brand-accent flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">POS Integrado</p>
                <p className="mt-0.5">Ventas fiadas y al contado inmediatas.</p>
              </div>
            </div>
          </div>
        </section>

        {/* FORM SIDE PANEL */}
        <section className="px-8 py-12 md:px-10 flex flex-col justify-center bg-white">
          <div className="w-full max-w-md mx-auto">
            {/* TABS HEADER */}
            <div className="grid grid-cols-2 p-1.5 bg-brand-bg border border-brand-border/60 rounded-2xl mb-8">
              <button
                data-testid="login-tab"
                onClick={() => setActiveTab("login")}
                className={`py-2 text-sm font-bold rounded-xl transition-all duration-200 ${
                  activeTab === "login"
                    ? "bg-white text-brand-primary border border-brand-border/40 shadow-xs"
                    : "text-stone-500 hover:text-brand-primary"
                }`}
              >
                Ingresar
              </button>
              <button
                data-testid="register-tab"
                onClick={() => setActiveTab("register")}
                className={`py-2 text-sm font-bold rounded-xl transition-all duration-200 ${
                  activeTab === "register"
                    ? "bg-white text-brand-primary border border-brand-border/40 shadow-xs"
                    : "text-stone-500 hover:text-brand-primary"
                }`}
              >
                Crear Cuenta
              </button>
            </div>

            {/* LOGIN FORM */}
            {activeTab === "login" && (
              <form onSubmit={onLogin} className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-2xl font-serif font-extrabold tracking-tight text-brand-primary">Iniciar Sesión</h2>
                  <p className="text-sm text-stone-500 font-medium">Ingresa tus credenciales para acceder al sistema.</p>
                </div>

                <div className="space-y-4 mt-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-stone-700" htmlFor="login-email">
                      Correo Electrónico
                    </label>
                    <div className="relative">
                      <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input
                        data-testid="login-email"
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        className="h-11 w-full rounded-xl border border-brand-border bg-white pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light placeholder:text-stone-400"
                        placeholder="usuario@correo.com"
                        {...regLogin("email", { required: "El correo es requerido" })}
                      />
                    </div>
                    {loginErrors.email && (
                      <p className="text-xs text-rose-600 font-semibold">{loginErrors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-stone-700" htmlFor="login-password">
                      Contraseña
                    </label>
                    <div className="relative">
                      <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input
                        data-testid="login-password"
                        id="login-password"
                        type="password"
                        autoComplete="current-password"
                        className="h-11 w-full rounded-xl border border-brand-border bg-white pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light placeholder:text-stone-400"
                        placeholder="••••••••"
                        {...regLogin("password", { required: "La contraseña es requerida" })}
                      />
                    </div>
                    {loginErrors.password && (
                      <p className="text-xs text-rose-600 font-semibold">{loginErrors.password.message}</p>
                    )}
                  </div>
                </div>

                <Button
                  data-testid="login-submit"
                  disabled={isLoggingIn}
                  type="submit"
                  className="w-full h-11 rounded-xl bg-brand-primary text-white font-bold hover:bg-brand-primary-hover shadow-md shadow-brand-primary/10 transition-all duration-200 mt-6"
                >
                  {isLoggingIn ? "Ingresando..." : "Ingresar al Sistema"}
                </Button>
              </form>
            )}

            {/* REGISTER FORM */}
            {activeTab === "register" && (
              <form onSubmit={onSignup} className="space-y-4">
                <div className="space-y-1">
                  <h2 className="text-2xl font-serif font-extrabold tracking-tight text-brand-primary">Crear Cuenta</h2>
                  <p className="text-sm text-stone-500 font-medium">Regístrate para crear tu cuenta personal de acceso al sistema.</p>
                  <p className="sr-only">El registro público crea cuentas de usuario estándar.</p>
                </div>

                <div className="space-y-3.5 mt-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700 uppercase tracking-wider" htmlFor="reg-name">
                      Nombre Completo
                    </label>
                    <div className="relative">
                      <User className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input
                        data-testid="register-name"
                        id="reg-name"
                        type="text"
                        className="h-10.5 w-full rounded-xl border border-brand-border bg-white pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light placeholder:text-stone-400"
                        placeholder="Félix Dev"
                        {...regSignup("fullName", { 
                          required: "El nombre es requerido",
                          minLength: { value: 2, message: "Mínimo 2 caracteres" }
                        })}
                      />
                    </div>
                    {signupErrors.fullName && (
                      <p className="text-xs text-rose-600 font-semibold">{signupErrors.fullName.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700 uppercase tracking-wider" htmlFor="reg-email">
                      Correo Electrónico
                    </label>
                    <div className="relative">
                      <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input
                        data-testid="register-email"
                        id="reg-email"
                        type="email"
                        className="h-10.5 w-full rounded-xl border border-brand-border bg-white pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light placeholder:text-stone-400"
                        placeholder="admin@correo.com"
                        {...regSignup("email", { required: "El correo es requerido" })}
                      />
                    </div>
                    {signupErrors.email && (
                      <p className="text-xs text-rose-600 font-semibold">{signupErrors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700 uppercase tracking-wider" htmlFor="reg-password">
                      Contraseña
                    </label>
                    <div className="relative">
                      <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input
                        data-testid="register-password"
                        id="reg-password"
                        type="password"
                        className="h-10.5 w-full rounded-xl border border-brand-border bg-white pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light placeholder:text-stone-400"
                        placeholder="Mínimo 8 caracteres"
                        {...regSignup("password", { 
                          required: "La contraseña es requerida",
                          minLength: { value: 8, message: "Mínimo 8 caracteres" }
                        })}
                      />
                    </div>
                    {signupErrors.password && (
                      <p className="text-xs text-rose-600 font-semibold">{signupErrors.password.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700 uppercase tracking-wider" htmlFor="reg-confirm">
                      Confirmar Contraseña
                    </label>
                    <div className="relative">
                      <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input
                        data-testid="register-confirm-password"
                        id="reg-confirm"
                        type="password"
                        className="h-10.5 w-full rounded-xl border border-brand-border bg-white pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary-light placeholder:text-stone-400"
                        placeholder="Repite la contraseña"
                        {...regSignup("confirmPassword", { required: "Confirma tu contraseña" })}
                      />
                    </div>
                    {signupErrors.confirmPassword && (
                      <p className="text-xs text-rose-600 font-semibold">{signupErrors.confirmPassword.message}</p>
                    )}
                  </div>
                </div>

                <Button
                  data-testid="register-submit"
                  disabled={isRegistering}
                  type="submit"
                  className="w-full h-11 rounded-xl bg-brand-primary text-white font-bold hover:bg-brand-primary-hover shadow-md shadow-brand-primary/10 transition-all duration-200 mt-5"
                >
                  {isRegistering ? "Registrando..." : "Registrar Cuenta e Ingresar"}
                </Button>
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
