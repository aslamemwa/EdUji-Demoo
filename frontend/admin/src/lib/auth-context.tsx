'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient, setAccessToken, setOnAuthFailure } from './api-client';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { username: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const handleLogoutLocal = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    if (typeof window !== 'undefined') {
      router.push('/login');
    }
  }, [router]);

  // Hook into api-client silent refresh failure
  useEffect(() => {
    setOnAuthFailure(handleLogoutLocal);
  }, [handleLogoutLocal]);

  // Initial silent refresh to resume active session on page reload
  useEffect(() => {
    let isMounted = true;

    async function checkExistingSession() {
      try {
        const refreshRes: any = await apiClient.post('/auth/refresh');
        if (refreshRes?.success && refreshRes?.data?.access_token) {
          setAccessToken(refreshRes.data.access_token);
          // Fetch current user profile
          const userRes: any = await apiClient.get('/auth/me');
          if (isMounted && userRes?.success) {
            setUser(userRes.data);
          }
        }
      } catch (err) {
        // No active session cookie or invalid, remain logged out
        if (isMounted) {
          setAccessToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    checkExistingSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (credentials: { username: string; password: string }) => {
    const res: any = await apiClient.post('/auth/login', credentials);
    if (res?.success && res?.data?.access_token) {
      setAccessToken(res.data.access_token);
      setUser(res.data.user);
      router.push('/');
    } else {
      throw new Error(res?.message || 'Gagal masuk.');
    }
  };

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      handleLogoutLocal();
    }
  };

  const refreshUser = async () => {
    try {
      const res: any = await apiClient.get('/auth/me');
      if (res?.success) {
        setUser(res.data);
      }
    } catch {
      // Ignored
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
