'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { QuestionForm } from '@/components/question-editor/question-form';
import { QuestionPreviewCard } from '@/components/question-editor/question-preview-card';
import { QuestionItem } from '@/types/question';
import { MOCK_QUESTIONS } from '@/lib/mock-questions';
import { ArrowLeft, CheckCircle, AlertTriangle } from 'lucide-react';

export default function EditQuestionPage() {
  const router = useRouter();
  const params = useParams();
  const qId = params?.id as string;

  const [questionData, setQuestionData] = useState<Partial<QuestionItem>>({
    type: 'pg',
    subject: 'Matematika',
    points: 5,
    required: true,
    text: '',
    options: ['', '', '', ''],
    correctOptionIndex: 0,
    keys: [''],
    rubric: '',
    usedInExamsCount: 0,
  });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (qId) {
      const found = MOCK_QUESTIONS.find((q) => q.id === qId);
      if (found) {
        setQuestionData(found);
      }
    }
  }, [qId]);

  const handleSave = () => {
    if (!questionData.text || !questionData.text.trim()) {
      setErrorMessage('Teks pertanyaan soal tidak boleh kosong.');
      return;
    }

    if (questionData.type === 'pg') {
      const filledOpts = (questionData.options || []).filter((o) => o.trim().length > 0);
      if (filledOpts.length < 2) {
        setErrorMessage('Soal Pilihan Ganda minimal harus memiliki 2 pilihan jawaban.');
        return;
      }
    }

    if (questionData.type === 'js') {
      const filledKeys = (questionData.keys || []).filter((k) => k.trim().length > 0);
      if (filledKeys.length === 0) {
        setErrorMessage('Soal Jawaban Singkat wajib memiliki minimal 1 kunci jawaban baku (D-64).');
        return;
      }
    }

    setErrorMessage(null);
    setToastMessage('Perubahan butir soal berhasil disimpan!');

    setTimeout(() => {
      router.push('/teacher/question-banks');
    }, 1200);
  };

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/question-banks">
      <div className="space-y-6">
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[8px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#64748B] mb-1 font-medium">
              <Link href="/teacher/dashboard" className="hover:text-[#0D1526]">EdUji</Link>
              <span className="text-[#CBD5E1]">›</span>
              <Link href="/teacher/question-banks" className="hover:text-[#0D1526]">Bank Soal</Link>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A]">Edit Soal #{qId} (W10)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Edit Butir Soal
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Perbarui teks pertanyaan, pilihan opsi, atau alternatif kunci jawaban pada Bank Soal.
            </p>
          </div>

          <Link
            href="/teacher/question-banks"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] self-start sm:self-auto transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Kembali ke Bank Soal</span>
          </Link>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px] font-medium flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Split-Layout: Form Editor Kiri & Live Preview Kanan */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <QuestionForm
              question={questionData}
              onChange={setQuestionData}
              onSubmit={handleSave}
              onCancel={() => router.push('/teacher/question-banks')}
              isEdit={true}
            />
          </div>

          <div className="lg:col-span-5">
            <QuestionPreviewCard question={questionData} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
