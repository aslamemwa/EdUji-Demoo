'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authStore } from '@/lib/api/auth-store';

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    const user = authStore.getCurrentUser();
    if (user) {
      if (user.role === 'ADMIN') {
        router.replace('/admin/dashboard');
      } else if (user.role === 'TEACHER') {
        router.replace('/teacher/dashboard');
      } else {
        router.replace('/dashboard');
      }
    } else {
      router.replace('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen min-h-[100dvh] flex items-center justify-center bg-[#F3F5F9]">
      <div className="text-[14px] text-[#64748B] font-medium animate-pulse">
        Memuat portal EdUji…
      </div>
    </div>
  );
}
