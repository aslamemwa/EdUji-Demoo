'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './auth-context';

export function useAuthGuard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (user?.role !== 'ADMIN') {
        // Enforce RBAC D-50 strictly: Portal Admin is only for ADMIN role
        router.push('/login?error=unauthorized_role');
      }
    }
  }, [isLoading, isAuthenticated, user, router]);

  return { user, isLoading, isAuthorized: isAuthenticated && user?.role === 'ADMIN' };
}
