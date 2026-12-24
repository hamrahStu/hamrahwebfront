'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, tokens } from './api';

export interface User { id: string; email?: string; role: 'student' | 'admin'; fullName: string | null }
interface AuthState {
  user: User | null;
  loading: boolean;
  login(email: string, password: string, remember?: boolean): Promise<User>;
  logout(): Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);
export const useAuth = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside <AuthProvider>');
  return v;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let me: User | null = null;
      if (tokens.access || tokens.refresh) me = await api<User>('/auth/me').catch(() => null);
      if (!cancelled) { setUser(me); setLoading(false); }
    })();
    const onLogout = () => setUser(null);
    window.addEventListener('hw:logout', onLogout);
    return () => { cancelled = true; window.removeEventListener('hw:logout', onLogout); };
  }, []);

  const login = useCallback(async (email: string, password: string, remember = true) => {
    const t = await api<{ accessToken: string; refreshToken: string }>('/auth/login', { json: { email, password }, auth: false });
    tokens.set(t.accessToken, t.refreshToken, remember);
    const me = await api<User>('/auth/me');
    setUser(me);
    return me;
  }, []);

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => undefined);
    tokens.clear();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
