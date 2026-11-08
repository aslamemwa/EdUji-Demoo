'use client';

import { useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';

function RedirectContent() {
  const router = useRouter();
  useEffect(() => {
    const search = window.location.search;
    router.replace(`/teacher/results${search}`);
  }, [router]);
  return <div className="p-6 text-[13px] text-[#64748B]">Mengalihkan ke Rekap Nilai dan Hasil Ujian...</div>;
}

export default function ResultDetailRedirectPage() {
  return (
    <Suspense fallback={null}>
      <RedirectContent />
    </Suspense>
  );
}
