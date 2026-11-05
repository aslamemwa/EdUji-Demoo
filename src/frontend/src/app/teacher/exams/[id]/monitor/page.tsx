'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getMockExamById } from '@/lib/mock-exams';

export default function ExamMonitorRedirect() {
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    const examId = params?.id ? String(params.id) : 'e1';
    const exam = getMockExamById(examId);
    const cls = exam && exam.classes && exam.classes.length > 0 ? exam.classes[0] : '4A';
    router.replace(`/teacher/monitoring?exam=${encodeURIComponent(examId)}&class=${encodeURIComponent(cls)}`);
  }, [router, params]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
      Mengalihkan ke Pemantauan Ujian (Layar W12)...
    </div>
  );
}
