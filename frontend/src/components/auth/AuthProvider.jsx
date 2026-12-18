"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getClientApiUrl } from "@/lib/api";

const AuthContext = createContext({
  user: null,
  loading: true,
  refreshUser: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const resp = await fetch(getClientApiUrl("/api/auth/me"), {
        credentials: "include",
        cache: "no-store",
      });
      if (!resp.ok) {
        setUser(null);
        return null;
      }
      const json = await resp.json();
      const nextUser = json?.success ? json.data?.user || null : null;
      setUser(nextUser);
      return nextUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(getClientApiUrl("/api/auth/me"), {
      credentials: "include",
      cache: "no-store",
    })
      .then((resp) => (resp.ok ? resp.json() : null))
      .then((json) => {
        if (!cancelled) {
          setUser(json?.success ? json.data?.user || null : null);
        }
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch(getClientApiUrl("/api/auth/logout"), {
        method: "POST",
        credentials: "include",
      });
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
