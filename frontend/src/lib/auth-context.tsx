"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "./api";
import type { AuthResponse, Role, User } from "./types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, role: Role) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("teampulse_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api<{ user: User }>("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem("teampulse_token");
      })
      .finally(() => setLoading(false));
  }, []);

  function persist(auth: AuthResponse): User {
    localStorage.setItem("teampulse_token", auth.token);
    setUser(auth.user);
    return auth.user;
  }

  async function login(email: string, password: string) {
    return persist(await api<AuthResponse>("/auth/login", { method: "POST", body: { email, password } }));
  }

  async function register(name: string, email: string, password: string, role: Role) {
    return persist(
      await api<AuthResponse>("/auth/register", { method: "POST", body: { name, email, password, role } })
    );
  }

  function logout() {
    localStorage.removeItem("teampulse_token");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
