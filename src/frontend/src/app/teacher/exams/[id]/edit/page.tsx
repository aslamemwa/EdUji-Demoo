'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function EditExamRedirect() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  useEffect(() => {
    if (id) {
      router.replace(`/teacher/exams/new?id=${encodeURIComponent(id)}`);
    } else {
      router.replace('/teacher/exams/new');
    }
  }, [id, router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
      Mengalihkan ke Editor Ujian (Layar W10)...
    </div>
  );
}
