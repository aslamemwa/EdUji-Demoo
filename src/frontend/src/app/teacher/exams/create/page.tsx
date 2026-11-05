'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CreateExamRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/teacher/exams/new');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F3F5F9] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
      Mengalihkan ke Form Pembuat Jadwal Ujian Baru (Layar W12)...
    </div>
  );
}
