'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ExamsAccessRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/monitoring');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
      Mengalihkan ke Kontrol Akses Ujian (Layar W11)...
    </div>
  );
}
