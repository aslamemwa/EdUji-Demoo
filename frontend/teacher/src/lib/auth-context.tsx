'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  api,
  refreshAccessToken,
  setAccessToken,
  setAuthFailureHandler,
} from '@/lib/api-client';
import type { LoginPayload, LoginResult, User } from '@/types';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isTeacher: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  logout: () => Promise<void>;
  reloadUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  const fetchMe = useCallback(async (): Promise<User | null> => {
    try {
      const res = await api.get<User>('/auth/me');
      const me = res?.data ?? null;
      setUser(me);
      return me;
    } catch {
      clearSession();
      return null;
    }
  }, [clearSession]);

  // Bootstrap sesi: silent refresh via cookie HttpOnly, lalu ambil profil.
  useEffect(() => {
    let cancelled = false;
    setAuthFailureHandler(() => {
      if (!cancelled) clearSession();
    });

    (async () => {
      try {
        await refreshAccessToken();
        if (!cancelled) await fetchMe();
      } catch {
        if (!cancelled) clearSession();
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      setAuthFailureHandler(null);
    };
  }, [clearSession, fetchMe]);

  const login = useCallback(
    async (payload: LoginPayload): Promise<User> => {
      const res = await api.post<LoginResult>('/auth/login', payload);
      const body = res as unknown as { data?: LoginResult; access_token?: string };
      const token = body.data?.access_token ?? body.access_token;
      if (!token) {
        throw { status: 500, message: 'Respons login tidak memuat token akses.' };
      }
      setAccessToken(token);

      const loggedIn = body.data?.user ?? (await fetchMe());
      if (!loggedIn) {
        clearSession();
        throw { status: 500, message: 'Gagal memuat profil pengguna.' };
      }
      setUser(loggedIn);
      return loggedIn;
    },
    [clearSession, fetchMe],
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Sesi lokal tetap dibersihkan walau server tidak merespons.
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      isTeacher: user?.role === 'TEACHER',
      login,
      logout,
      reloadUser: fetchMe,
    }),
    [user, isLoading, login, logout, fetchMe],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam <AuthProvider>.');
  }
  return ctx;
}
