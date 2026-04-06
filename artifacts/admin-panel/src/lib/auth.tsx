import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "./api";

interface User { id: number; name: string; email: string; role: string; }
interface AuthCtx { user: User | null; login: (e: string, p: string) => Promise<void>; logout: () => void; loading: boolean; }

const Ctx = createContext<AuthCtx>(null!);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (token) {
      api.me().then(setUser).catch(() => localStorage.removeItem("admin_token")).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function login(email: string, password: string) {
    const res = await api.login(email, password);
    if (res.user.role !== "admin") throw new Error("Faqat adminlar kira oladi");
    localStorage.setItem("admin_token", res.token);
    setUser(res.user);
  }

  function logout() {
    localStorage.removeItem("admin_token");
    setUser(null);
  }

  return <Ctx.Provider value={{ user, login, logout, loading }}>{children}</Ctx.Provider>;
}
