'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CreateExamRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/teacher/exams/new');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
      Mengalihkan ke Form Pembuat Ujian Baru (Layar W10)...
    </div>
  );
}
