import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import type { User } from "@/shared/types/api";
import { authService } from "@/services/auth/authService";
import { getAccessToken, clearTokens } from "@/services/api/api";
import { logger } from "@/shared/utils/logger";
import { toast } from "sonner";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, fullName: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const restoreAttemptRef = useRef(0);

  const fetchProfile = async () => {
    const attemptedToken = getAccessToken();
    const attemptId = ++restoreAttemptRef.current;

    if (!attemptedToken) {
      setLoading(false);
      return;
    }

    try {
      const profile = await authService.getMe();
      if (attemptId !== restoreAttemptRef.current) {
        return;
      }
      setUser(profile);
    } catch (err) {
      if (attemptId !== restoreAttemptRef.current) {
        return;
      }
      logger.error("Error restoring authenticated session", err);
      if (getAccessToken() === attemptedToken) {
        clearTokens();
        setUser(null);
      }
    } finally {
      if (attemptId === restoreAttemptRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }

    // Listener for unauthorized API responses
    const handleUnauthorized = () => {
      const tokenExists = getAccessToken();
      clearTokens();
      setUser(null);
      if (tokenExists) {
        toast.error("Sesión cerrada", {
          description: "Tu sesión ha expirado o es inválida.",
        });
      }
    };

    window.addEventListener("unauthorized", handleUnauthorized);
    const handleStorage = (event: StorageEvent) => {
      if (event.key === "bodega_access_token" && !event.newValue) {
        setUser(null);
        clearTokens();
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("unauthorized", handleUnauthorized);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      await authService.login(email, password);
      // Wait for a second and load profile
      const profile = await authService.getMe();
      setUser(profile);
      toast.success("¡Bienvenido de vuelta!", {
        description: `Sesión iniciada como ${profile.full_name}`,
      });
    } catch (err: any) {
      toast.error("Error al iniciar sesión", {
        description: err.message || "Verifica tus credenciales.",
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, fullName: string, password: string) => {
    setLoading(true);
    try {
      await authService.register(email, fullName, password);
      const profile = await authService.getMe();
      setUser(profile);
      toast.success("Cuenta registrada con éxito", {
        description: `Bienvenido ${profile.full_name}`,
      });
    } catch (err: any) {
      toast.error("Error al registrarse", {
        description: err.message || "No se pudo registrar el usuario.",
      });
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    toast.info("Sesión finalizada", {
      description: "Has salido del sistema.",
    });
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return context;
};
