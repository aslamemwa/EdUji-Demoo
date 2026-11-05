'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import type { User } from '@/types';

export type GuardStatus = 'loading' | 'unauthenticated' | 'forbidden' | 'authorized';

export const ADMIN_PORTAL_URL = process.env.NEXT_PUBLIC_ADMIN_PORTAL_URL || 'http://localhost:3001';

/**
 * Guard rute Portal Guru.
 * - Belum login → redirect ke /login.
 * - Login sebagai ADMIN → status 'forbidden' (layout menampilkan panel edukasi
 *   dan tautan ke Portal Admin; Admin tidak boleh menilai/memublikasikan, D-50/D-71).
 * - Login sebagai TEACHER → 'authorized'.
 */
export function useAuthGuard(): { status: GuardStatus; user: User | null } {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  let status: GuardStatus;
  if (isLoading) status = 'loading';
  else if (!isAuthenticated) status = 'unauthenticated';
  else if (user?.role !== 'TEACHER') status = 'forbidden';
  else status = 'authorized';

  useEffect(() => {
    if (status === 'unauthenticated') {
      const next = pathname && pathname !== '/' ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(`/login${next}`);
    }
  }, [status, pathname, router]);

  return { status, user };
}
