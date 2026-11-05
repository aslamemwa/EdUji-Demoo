'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { QuestionForm } from '@/components/question-editor/question-form';
import { QuestionItem } from '@/types/question';
import { addMockQuestion } from '@/lib/mock-questions';
import { ArrowLeft, CheckCircle, AlertTriangle } from 'lucide-react';

export default function NewQuestionPage() {
  const router = useRouter();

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

  const handleSave = () => {
    // Validasi dasar
    if (!questionData.text || !questionData.text.trim()) {
      setErrorMessage('Pertanyaan tidak boleh kosong.');
      return;
    }

    if (questionData.type === 'pg') {
      const filledOpts = (questionData.options || []).filter((o) => o.trim().length > 0);
      if (filledOpts.length < 2) {
        setErrorMessage('Soal Pilihan Ganda minimal harus memiliki 2 pilihan jawaban.');
        return;
      }
      if (questionData.correctOptionIndex === undefined) {
        setErrorMessage('Soal Pilihan Ganda wajib memiliki satu kunci jawaban.');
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
    const newItem: QuestionItem = {
      id: `q${Date.now()}`,
      type: questionData.type || 'pg',
      subject: questionData.subject || 'Matematika',
      points: questionData.points ?? 5,
      required: questionData.required !== false,
      text: questionData.text.trim(),
      attachmentRef: questionData.attachmentRef || null,
      options: questionData.options,
      correctOptionIndex: questionData.correctOptionIndex,
      correctBool: questionData.correctBool,
      keys: questionData.keys,
      rubric: questionData.rubric,
      usedInExamsCount: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    addMockQuestion(newItem);
    setToastMessage('Soal berhasil disimpan ke Bank Soal!');

    setTimeout(() => {
      router.push('/teacher/question-banks');
    }, 800);
  };

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/question-banks">
      <div className="space-y-4 max-w-4xl">
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[8px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Page Header (H.head W07) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="wf">W07</span>
              <span className="sample">SIMULASI</span>
            </div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Buat Soal
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Formulir dan model data yang sama digunakan dari Bank Soal
            </p>
          </div>

          <Link
            href="/teacher/question-banks"
            className="btn ghost inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
            <span>← Kembali ke Bank Soal</span>
          </Link>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-[6px] bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px] font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <QuestionForm
          question={questionData}
          onChange={setQuestionData}
          onSubmit={handleSave}
          onCancel={() => router.push('/teacher/question-banks')}
          isEdit={false}
        />
      </div>
    </AppShell>
  );
}
