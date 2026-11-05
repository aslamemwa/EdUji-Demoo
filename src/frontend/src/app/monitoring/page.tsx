'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function MonitoringRedirectInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const q = searchParams.toString();
    router.replace(`/teacher/monitoring${q ? `?${q}` : ''}`);
  }, [router, searchParams]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
      Mengalihkan ke Pemantauan dan Hasil Ujian (Layar W12)...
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
