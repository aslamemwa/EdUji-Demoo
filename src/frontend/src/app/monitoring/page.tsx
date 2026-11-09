'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authStore } from '@/lib/api/auth-store';

function MonitoringRedirectInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const q = searchParams.toString();
    const user = authStore.getCurrentUser();
    let storedRole = '';
    try {
      storedRole = localStorage.getItem('eduji_current_role') || '';
    } catch {
      // ignore
    }
    const isAdmin = user?.role === 'ADMIN' || storedRole === 'admin' || searchParams.get('role') === 'admin';
    const target = isAdmin ? `/admin/live-monitoring${q ? `?${q}` : ''}` : `/teacher/monitoring${q ? `?${q}` : ''}`;
    router.replace(target);
  }, [router, searchParams]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
      Mengalihkan ke Pemantauan dan Hasil Ujian...
    </div>
  );
}

export default function MonitoringRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
          Mengalihkan...
        </div>
      }
    >
      <MonitoringRedirectInner />
    </Suspense>
  );
}
