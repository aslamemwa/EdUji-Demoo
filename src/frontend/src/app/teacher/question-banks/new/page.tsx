'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { Loader2, ArrowRight } from 'lucide-react';

export default function NewQuestionRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/teacher/exams/new');
  }, [router]);

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/exams">
      <div className="max-w-xl mx-auto mt-12 p-6 bg-white rounded-[10px] border border-[#E2E8F0] shadow-sm text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center mx-auto">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <div className="space-y-1">
          <h2 className="text-[17px] font-bold text-[#0D1526]">
            Mengalihkan ke Buat Ujian Baru…
          </h2>
          <p className="text-[13px] text-[#64748B] leading-relaxed">
            Fitur pembuatan butir soal dan unggah gambar interaktif telah disatukan langsung di dalam formulir <b>Buat Ujian Baru</b>.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/teacher/exams/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[6px] bg-[#0D1526] hover:bg-[#1E293B] text-white text-[13px] font-semibold transition-colors"
          >
            <span>Buka Buat Ujian Baru Sekarang</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
