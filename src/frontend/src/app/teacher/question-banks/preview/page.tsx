'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { QuestionItem, QUESTION_TYPE_LABELS } from '@/types/question';
import { questionsService } from '@/lib/api/services/questions.service';
import { MOCK_QUESTIONS, getMockQuestionById } from '@/lib/mock-questions';
import { isArabicText } from '@/lib/arabic';
import { ArrowLeft, Eye, ShieldCheck } from 'lucide-react';

function QuestionPreviewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qId = searchParams.get('id') || 'q1';

  const [question, setQuestion] = useState<QuestionItem>(() => {
    return getMockQuestionById(qId) || MOCK_QUESTIONS[0];
  });
  const [simulatedAnswer, setSimulatedAnswer] = useState<string>('');

  useEffect(() => {
    let isMounted = true;
    async function loadQuestion() {
      try {
        const data = await questionsService.getQuestionById(qId);
        if (data && isMounted) {
          const mapped: QuestionItem = {
            id: data.id,
            subject: data.subject,
            type: (data.type?.toLowerCase() === 'multiple_choice' ? 'pg' :
                   data.type?.toLowerCase() === 'true_false' ? 'bs' :
                   data.type?.toLowerCase() === 'short_answer' ? 'js' :
                   data.type?.toLowerCase() === 'essay' ? 'es' : data.type?.toLowerCase() || 'pg') as any,
            text: data.text,
            points: Number(data.points) || 1,
            required: true,
            usedInExamsCount: Number(data.usedInExamsCount) || 0,
            options: Array.isArray(data.options) ? data.options.map((opt: any) => typeof opt === 'string' ? opt : opt.content || opt.optionText || '') : [],
            optionsDetail: data.optionsDetail,
            correctOptionIndex: data.correctOptionIndex,
            correctBool: data.correctBool,
            keys: data.keys,
            rubric: data.rubric,
            attachmentRef: data.attachmentRef || data.mediaUrl || null,
            attachmentWidthPct: data.attachmentWidthPct ? Number(data.attachmentWidthPct) : 100,
            attachmentAlign: data.attachmentAlign || 'center',
          };
          setQuestion(mapped);
          setSimulatedAnswer('');
          return;
        }
      } catch {
        // Abaikan dan gunakan mock fallback
      }
      const found = getMockQuestionById(qId);
      if (found && isMounted) {
        setQuestion(found);
        setSimulatedAnswer('');
      }
    }
    loadQuestion();
    return () => {
      isMounted = false;
    };
  }, [qId]);

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.replace('/teacher/question-banks');
    }
  };

  const isArabic = isArabicText(question.text || '');
  const optLetters = ['A', 'B', 'C', 'D', 'E'];

  return (
    <div className="space-y-4 max-w-5xl">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
            Pratinjau Soal
          </h1>
          <p className="text-[13px] text-[#64748B] mt-0.5">
            Keterbacaan tampilan soal seperti yang akan dilihat oleh siswa pada aplikasi ujian
          </p>
        </div>

        <button
          type="button"
          onClick={handleBack}
          className="btn ghost inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
          <span>Kembali ke Bank Soal</span>
        </button>
      </div>

      {/* Grid 2 Panel W08 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Panel Kiri: Layar Siswa (Tanpa Timer Durasi) */}
        <div className="p-5 rounded-[10px] border border-[#CBD5E1] bg-white space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-[#F1F5F9]">
            <h2 className="text-[14.5px] font-bold text-[#0D1526] flex items-center gap-1.5 m-0">
              <Eye className="w-4 h-4 text-[#1D4ED8]" />
              <span>Tampilan Layar Siswa (Tanpa Timer Durasi)</span>
            </h2>
          </div>

          {/* Teks Pertanyaan Tipografi 16px SD */}
          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            className={`text-[16px] leading-[26px] font-medium text-[#0D1526] py-1 ${
              isArabic ? 'font-serif text-[18px] leading-[32px]' : ''
            }`}
          >
            {question.text}
          </div>

          {/* Lampiran Gambar Stimulus */}
          {question.attachmentRef && (
            <div className="my-2 p-1.5 border border-[#CBD5E1] rounded-[6px] bg-[#F8FAFC] max-w-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={question.attachmentRef}
                alt="Stimulus Soal"
                className="max-h-48 w-full object-contain rounded"
              />
            </div>
          )}

          {/* Opsi Jawaban Interaktif Siswa */}
          <div className="space-y-2 pt-1">
            {question.type === 'pg' && (
              <div className="space-y-2">
                {(question.options || []).map((opt, i) => {
                  const letter = optLetters[i] || `${i + 1}`;
                  const isSelected = simulatedAnswer === letter;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSimulatedAnswer(letter)}
                      className={`w-full text-left p-3 rounded-[8px] border text-[13.5px] transition-colors flex items-center gap-3 ${
                        isSelected
                          ? 'border-[#0D1526] bg-[#F1F5F9] font-medium text-[#0D1526]'
                          : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155]'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-full border border-[#CBD5E1] flex items-center justify-center font-mono text-[12px] font-bold text-[#0D1526] shrink-0 bg-white">
                        {letter}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {question.type === 'bs' && (
              <div className="flex gap-3">
                {['Benar', 'Salah'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSimulatedAnswer(val)}
                    className={`flex-1 py-2.5 text-center rounded-[8px] border text-[13.5px] font-semibold transition-colors ${
                      simulatedAnswer === val
                        ? 'border-[#0D1526] bg-[#0D1526] text-white'
                        : 'border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#334155]'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            )}

            {question.type === 'js' && (
              <div className="space-y-1">
                <input
                  type="text"
                  value={simulatedAnswer}
                  onChange={(e) => setSimulatedAnswer(e.target.value)}
                  placeholder="Ketik jawabanmu di sini..."
                  className="w-full px-3 py-2 text-[13.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
                />
                <span className="meta">
                  Siswa mengetik jawaban bebas pada perangkat Android.
                </span>
              </div>
            )}

            {question.type === 'es' && (
              <div className="space-y-1">
                <textarea
                  rows={4}
                  value={simulatedAnswer}
                  onChange={(e) => setSimulatedAnswer(e.target.value)}
                  placeholder="Tuliskan jawaban esai lengkapmu di sini..."
                  className="w-full p-2.5 text-[13.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
                />
                <span className="meta">
                  Jawaban esai diperiksa 100% secara manual oleh Guru (Baseline D-16).
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Panel Kanan: Kunci & Metadata (Khusus Staf) */}
        <div className="p-5 rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] space-y-4 shadow-xs">
          <div className="flex items-center gap-1.5 pb-2 border-b border-[#E2E8F0]">
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
            <h2 className="text-[14.5px] font-bold text-[#0D1526] m-0">
              Kunci &amp; Metadata (Khusus Staf)
            </h2>
          </div>

          <dl className="space-y-2.5 text-[13px]">
            <div>
              <dt className="text-[11.5px] font-semibold text-[#64748B]">Tipe Soal</dt>
              <dd className="font-semibold text-[#0D1526]">
                {QUESTION_TYPE_LABELS[question.type]}
              </dd>
            </div>

            <div>
              <dt className="text-[11.5px] font-semibold text-[#64748B]">Mata Pelajaran</dt>
              <dd className="font-medium text-[#334155]">{question.subject}</dd>
            </div>

            <div>
              <dt className="text-[11.5px] font-semibold text-[#64748B]">Bobot Nilai</dt>
              <dd className="font-mono font-bold text-[#0D1526]">{question.points} Poin</dd>
            </div>

            <div>
              <dt className="text-[11.5px] font-semibold text-[#64748B]">Kunci Jawaban</dt>
              <dd className="pt-0.5">
                {question.type === 'pg' && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#DCFCE7] text-[#15803D] font-mono font-bold text-[12.5px]">
                    {optLetters[question.correctOptionIndex ?? 0]} ({(question.options || [])[question.correctOptionIndex ?? 0] || '—'})
                  </span>
                )}
                {question.type === 'bs' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#DCFCE7] text-[#15803D] font-bold text-[12.5px]">
                    {question.correctBool ? 'Benar' : 'Salah'}
                  </span>
                )}
                {question.type === 'js' && (
                  <div className="space-y-1">
                    <span className="meta">Alternatif kunci sah:</span>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {(question.keys || []).map((k, idx) => (
                        <span
                          key={idx}
                          className="inline-block px-2 py-0.5 rounded bg-[#EFF6FF] border border-[#BFDBFE] font-mono text-[12px] text-[#1D4ED8] font-semibold"
                        >
                          &ldquo;{k}&rdquo;
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {question.type === 'es' && (
                  <div className="space-y-1">
                    <span className="meta">Pedoman koreksi guru:</span>
                    <p className="text-[12.5px] text-[#334155] bg-white p-2.5 rounded border border-[#E2E8F0]">
                      {question.rubric || 'Tidak ada rubrik khusus (guru memberi skor manual).'}
                    </p>
                  </div>
                )}
              </dd>
            </div>

            <div>
              <dt className="text-[11.5px] font-semibold text-[#64748B]">Digunakan pada</dt>
              <dd className="text-[12.5px] text-[#475569]">
                <span className="font-mono font-bold text-[#0D1526]">{question.usedInExamsCount}</span> ujian
              </dd>
            </div>

            <div>
              <dt className="text-[11.5px] font-semibold text-[#64748B]">Kewajiban Pengisian</dt>
              <dd className="text-[12.5px] text-[#475569]">
                {question.required ? 'Wajib diisi siswa sebelum mengumpulkan' : 'Opsional (dapat dilewati)'}
              </dd>
            </div>
          </dl>

          <p className="meta" style={{ marginTop: '14px' }}>
            Panel kunci jawaban ini hanya terlihat oleh Guru dan Admin yang berwenang.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function QuestionPreviewPage() {
  return (
    <AppShell initialRole="teacher" currentPath="/teacher/question-banks">
      <Suspense fallback={<div className="p-4 text-[13px] text-[#64748B]">Memuat pratinjau soal…</div>}>
        <QuestionPreviewContent />
      </Suspense>
    </AppShell>
  );
}
