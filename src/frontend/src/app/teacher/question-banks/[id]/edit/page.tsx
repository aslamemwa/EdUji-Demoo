'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { QuestionForm } from '@/components/question-editor/question-form';
import { QuestionItem } from '@/types/question';
import { questionsService } from '@/lib/api/services/questions.service';
import { authService } from '@/lib/api/services/auth.service';
import { authStore } from '@/lib/api/auth-store';
import { getMockQuestionById, updateMockQuestion } from '@/lib/mock-questions';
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
    let isMounted = true;
    async function loadQuestion() {
      if (!qId) return;

      try {
        if (!authStore.getAccessToken()) {
          await authService.initSession().catch(() => {});
        }
        const backendQ = await questionsService.getQuestionById(qId);
        if (backendQ && isMounted) {
          setQuestionData({
            id: backendQ.id,
            subject: backendQ.subject,
            type: (backendQ.type?.toLowerCase() === 'multiple_choice' ? 'pg' :
                   backendQ.type?.toLowerCase() === 'true_false' ? 'bs' :
                   backendQ.type?.toLowerCase() === 'short_answer' ? 'js' :
                   backendQ.type?.toLowerCase() === 'essay' ? 'es' : backendQ.type?.toLowerCase() || 'pg') as any,
            text: backendQ.text || (backendQ as any).content || '',
            points: Number(backendQ.points || (backendQ as any).weight) || 5,
            required: true,
            usedInExamsCount: Number(backendQ.usedInExamsCount) || 0,
            options: Array.isArray(backendQ.options) ? backendQ.options.map((opt: any) => typeof opt === 'string' ? opt : opt.content || opt.optionText || '') : [],
            optionsDetail: backendQ.optionsDetail,
            correctOptionIndex: backendQ.correctOptionIndex,
            correctBool: backendQ.correctBool,
            keys: backendQ.keys,
            rubric: backendQ.rubric,
            attachmentRef: backendQ.attachmentRef || (backendQ as any).mediaUrl || null,
            attachmentWidthPct: backendQ.attachmentWidthPct ? Number(backendQ.attachmentWidthPct) : 100,
            attachmentAlign: backendQ.attachmentAlign || 'center',
          });
          return;
        }
      } catch (err) {
        console.warn('Gagal mengambil soal dari backend, mencoba mock fallback:', err);
      }

      if (!isMounted) return;
      const found = getMockQuestionById(qId);
      if (found) {
        setQuestionData(found);
      }
    }
    loadQuestion();
    return () => {
      isMounted = false;
    };
  }, [qId]);

  const handleSave = async () => {
    if (!questionData.text || !questionData.text.trim()) {
      setErrorMessage('Pertanyaan tidak boleh kosong.');
      return;
    }

    if (questionData.type === 'pg') {
      const filledOpts = (questionData.optionsDetail && questionData.optionsDetail.length > 0)
        ? questionData.optionsDetail.filter((o) => (o.content || '').trim().length > 0 || Boolean(o.imageUrl))
        : (questionData.options || []).filter((o) => o.trim().length > 0);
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
        setErrorMessage('Soal Jawaban Singkat wajib memiliki minimal 1 kunci jawaban baku.');
        return;
      }
    }

    setErrorMessage(null);
    try {
      if (!qId.startsWith('q')) {
        await questionsService.updateQuestion(qId, {
          subject: questionData.subject,
          type: questionData.type as any,
          text: questionData.text?.trim(),
          points: questionData.points,
          options: (questionData.optionsDetail || questionData.options) as any,
          correctOptionIndex: questionData.correctOptionIndex,
          mediaUrl: questionData.attachmentRef,
          attachmentRef: questionData.attachmentRef,
          attachmentWidthPct: questionData.attachmentWidthPct,
          attachmentAlign: questionData.attachmentAlign,
        } as any);
      }
    } catch (err) {
      console.warn('Backend updateQuestion unreachable, fallback to local mock:', err);
    }
    updateMockQuestion(qId, {
      ...questionData,
      text: questionData.text?.trim(),
    });
    setToastMessage('Perubahan butir soal berhasil disimpan!');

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

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Edit Soal
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Perbarui teks pertanyaan, pilihan jawaban, kunci, atau rubrik
            </p>
          </div>

          <Link
            href="/teacher/question-banks"
            className="btn ghost inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Kembali ke Bank Soal</span>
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
          isEdit={true}
        />
      </div>
    </AppShell>
  );
}
