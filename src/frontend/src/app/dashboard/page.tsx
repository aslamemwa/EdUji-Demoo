'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardCanonicalRedirect() {
  const router = useRouter();

  useEffect(() => {
    try {
      const storedRole = localStorage.getItem('eduji_current_role');
      if (storedRole === 'admin') {
        router.replace('/admin/dashboard');
      } else {
        router.replace('/teacher/dashboard');
      }
    } catch {
      router.replace('/teacher/dashboard');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
      Mengalihkan ke Dashboard (Layar W04/W05)...
    </div>
  );
}