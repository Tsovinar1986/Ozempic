import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api, tokenStore, type User } from "./api";

type AuthState = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (name: string, email: string, password: string) => Promise<User>;
  continueAsGuest: () => Promise<User>;
  saveGuest: (name: string, email: string, password: string) => Promise<User>;
  signOut: () => void;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => !!tokenStore.get());

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) return setUser(null);
    try {
      setUser(await api.me());
    } catch {
      tokenStore.clear();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const value = useMemo<AuthState>(() => ({
    user,
    loading,
    refresh,
    signIn: async (email, password) => {
      const r = await api.signIn(email, password);
      tokenStore.set(r.token);
      setUser(r.user);
      return r.user;
    },
    signUp: async (name, email, password) => {
      const r = await api.signUp(name, email, password);
      tokenStore.set(r.token);
      setUser(r.user);
      return r.user;
    },
    continueAsGuest: async () => {
      const r = await api.guest();
      tokenStore.set(r.token);
      setUser(r.user);
      return r.user;
    },
    saveGuest: async (name, email, password) => {
      const r = await api.claim(name, email, password);
      tokenStore.set(r.token);
      setUser(r.user);
      return r.user;
    },
    signOut: () => {
      tokenStore.clear();
      setUser(null);
    },
  }), [user, loading, refresh]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

function FullPageSpinner() {
  return (
    <div className="grid min-h-screen place-items-center">
      <div className="size-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  );
}

/** Signed-in only; optionally also requires onboarding to be finished. */
export function RequireAuth({ children, onboarded = false }: { children: ReactNode; onboarded?: boolean }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to={`/signin?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (onboarded && !user.onboarded) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}
