"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { CustomerPublic } from "@/lib/types";

interface AuthContextValue {
  customer: CustomerPublic | null;
  loading: boolean;
  refresh: () => Promise<void>;
  setCustomer: (c: CustomerPublic | null) => void;
}

const AuthContext = createContext<AuthContextValue>({
  customer: null,
  loading: true,
  refresh: async () => undefined,
  setCustomer: () => undefined,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<CustomerPublic | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          authenticated: boolean;
          customer: CustomerPublic | null;
        };
        setCustomer(data.authenticated ? data.customer : null);
      }
    } catch {
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <AuthContext.Provider value={{ customer, loading, refresh, setCustomer }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
