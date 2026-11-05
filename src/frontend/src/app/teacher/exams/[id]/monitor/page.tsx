'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

export default function ExamMonitorRedirect() {
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    const examId = params?.id ? String(params.id) : 'e1';
    router.replace(`/teacher/monitoring?exam=${examId}`);
  }, [router, params]);

  return (
    <div className="min-h-screen bg-[#F3F5F9] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
      Mengalihkan ke Live Monitor Ujian Berjalan (Layar W13)...
    </div>
  );
}
