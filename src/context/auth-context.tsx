"use client";

import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { jwtDecode } from "jwt-decode";

interface User {
  id: number;
  rol: 'user' | 'admin' | string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
}

interface JwtPayload {
  id: number;
  rol: 'user' | 'admin' | string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Cargar token desde localStorage al iniciar
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      try {
        const decoded: JwtPayload = jwtDecode(storedToken);
        setUser({ id: decoded.id, rol: decoded.rol });
        setToken(storedToken);
      } catch (err) {
        console.error("Token inválido", err);
        localStorage.removeItem("token");
      }
    }
  }, []);

  const login = useCallback((jwtToken: string) => {
    try {
      const decoded: JwtPayload = jwtDecode(jwtToken);
      setUser({ id: decoded.id, rol: decoded.rol });
      setToken(jwtToken);
      localStorage.setItem("token", jwtToken);
    } catch (err) {
      console.error("Error decodificando JWT", err);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    router.push("/");
  }, [router]);

  const value = useMemo(() => ({ user, token, login, logout }), [user, token, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe ser usado dentro de AuthProvider");
  }
  return context;
}
