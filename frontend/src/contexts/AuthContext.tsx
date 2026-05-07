import { createContext, useState, useContext, ReactNode, useEffect } from "react";
import api from "@/lib/api";

interface User {
  username: string;
  isAdmin: boolean;
  email?: string;
  mustChangePassword: boolean;
  cuotaPagada: boolean;
  casa: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const savedUser = localStorage.getItem("user");
    
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.clear();
      }
    }
    setIsLoading(false);
  }, []);

  const refreshUser = async () => {
    try {
      const userResponse = await api.get("/usuarios/me/");

      const userData: User = {
        username: userResponse.data.username,
        email: userResponse.data.email,
        isAdmin: userResponse.data.is_superuser,
        mustChangePassword: userResponse.data.must_change_password,
        cuotaPagada: userResponse.data.cuota_pagada,
        casa: userResponse.data.casa,
      };

      localStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);

    } catch (error) {
      console.error("Error refrescando usuario:", error);
      logout();
    }
  };

  const login = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await api.post("/token/", {
        username,
        password,
      });

      localStorage.setItem("access_token", response.data.access);
      localStorage.setItem("refresh_token", response.data.refresh);

      // Obtener datos reales del usuario
      const userResponse = await api.get("/usuarios/me/");

      const userData: User = {
        username: userResponse.data.username,
        email: userResponse.data.email,
        isAdmin: userResponse.data.is_superuser,
        mustChangePassword: userResponse.data.must_change_password,
        cuotaPagada: userResponse.data.cuota_pagada,
        casa: userResponse.data.casa,
      };
      console.log(userData)
      localStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);

      return { success: true };
    } catch (error: any) {
      console.error("Error de login:", error);
      
      if (error.response?.status === 401) {
        return { success: false, error: "Credenciales incorrectas" };
      }
      
      return { success: false, error: "Error de conexión. Intenta de nuevo." };
    }
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};
