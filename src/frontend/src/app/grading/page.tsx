'use client';

import { useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';

function RedirectContent() {
  const router = useRouter();
  useEffect(() => {
    const search = window.location.search;
    router.replace(`/teacher/grading${search}`);
  }, [router]);
  return <div className="p-6 text-[13px] text-[#64748B]">Mengalihkan ke Pemeriksaan Jawaban...</div>;
}

export default function GradingRedirectPage() {
  return (
    <Suspense fallback={null}>
      <RedirectContent />
    </Suspense>
  );
}
