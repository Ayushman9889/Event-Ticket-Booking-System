import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { api, AUTH_EXPIRED_EVENT, tokenStore } from '../lib/api';
import type { User } from '../types';

type Status = 'loading' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  user: User | null;
  status: Status;
  isAdmin: boolean;
  login(email: string, password: string): Promise<User>;
  register(name: string, email: string, password: string): Promise<User>;
  logout(): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Holds the logged-in user and the JWT (persisted in localStorage). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>(() => (tokenStore.get() ? 'loading' : 'anonymous'));

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setStatus('anonymous');
    queryClient.clear();
  }, [queryClient]);

  // Restore the session from a stored token on first load.
  useEffect(() => {
    if (!tokenStore.get()) return;
    api
      .me()
      .then((res) => {
        if (!res?.user) throw new Error('No user');
        setUser(res.user);
        setStatus('authenticated');
      })
      .catch(logout);
  }, [logout]);

  // Log out when any request reports the token is no longer valid.
  useEffect(() => {
    const onExpired = () => {
      logout();
      toast.error('Your session has expired. Please sign in again.');
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [logout]);

  const startSession = useCallback(({ token, user }: { token: string; user: User }) => {
    tokenStore.set(token);
    setUser(user);
    setStatus('authenticated');
    return user;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAdmin: user?.role === 'ADMIN',
      login: async (email, password) => startSession(await api.login({ email, password })),
      register: async (name, email, password) => startSession(await api.register({ name, email, password })),
      logout,
    }),
    [user, status, logout, startSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
