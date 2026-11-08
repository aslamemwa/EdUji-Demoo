'use client';

import { useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';

function DetailRedirectContent() {
  const router = useRouter();

  useEffect(() => {
    // Alur disatukan: Pemeriksaan lembar jawaban siswa langsung menggunakan Floating Modal
    // di dalam menu Rekap Nilai (/teacher/results) tanpa halaman terpisah (Batch 5 Mandate).
    router.replace('/teacher/results');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F3F5F9] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
      Mengalihkan ke Rekap Nilai dan Hasil Ujian...
    </div>
  );
}

export default function DetailRedirectPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-[#64748B]">Memuat...</div>}>
      <DetailRedirectContent />
    </Suspense>
  );
}
