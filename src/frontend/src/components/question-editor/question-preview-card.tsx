'use client';

import React from 'react';
import { QuestionItem, QUESTION_TYPE_LABELS } from '@/types/question';
import { isArabicText } from '@/lib/arabic';
import { StatusBadge } from '@/components/ui/status-badge';
import { Eye, ShieldCheck, Check, Sparkles } from 'lucide-react';

interface QuestionPreviewCardProps {
  question: Partial<QuestionItem>;
  previewMode?: 'student' | 'teacher';
}

export function QuestionPreviewCard({ question }: QuestionPreviewCardProps) {
  const isArabic = isArabicText(question.text || '');
  const optLetters = ['A', 'B', 'C', 'D', 'E'];

  return (
    <div className="bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs overflow-hidden sticky top-6">
      {/* Header Preview Bar */}
      <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E3E8F0] flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-[#1D4ED8]" />
          <span className="text-[13px] font-bold text-[#0D1526]">
            Pratinjau Keterbacaan Siswa
          </span>
          <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] font-mono font-medium">
            16px SD
          </span>
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge
            tone="info"
            label={QUESTION_TYPE_LABELS[question.type || 'pg']}
          />
          <span className="text-[12px] font-mono font-bold text-[#0D1526] px-2 py-0.5 bg-white border border-[#CBD5E1] rounded">
            {question.points ?? 5} Poin
          </span>
          {question.required && (
            <span className="text-[11px] font-semibold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] px-1.5 py-0.5 rounded">
              Wajib
            </span>
          )}
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Teks Pertanyaan */}
        <div>
          <div className="text-[11.5px] font-medium text-[#64748B] mb-1.5">
            Mata Pelajaran: <span className="font-semibold text-[#0D1526]">{question.subject || 'Matematika'}</span>
          </div>

          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            className={`text-[16px] leading-[26px] font-medium text-[#0D1526] select-none p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] ${
              isArabic ? 'font-serif text-[18px] leading-[32px]' : ''
            }`}
          >
            {question.text && question.text.trim().length > 0 ? (
              question.text
            ) : (
              <span className="text-[#94A3B8] italic font-normal text-[14px]">
                Pertanyaan akan tampil di sini saat Anda mengetik pada formulir...
              </span>
            )}
          </div>
        </div>

        {/* Gambar Lampiran Soal */}
        {question.attachmentRef && (
          <div className="p-2 border border-[#E2E8F0] rounded-[8px] bg-[#F8FAFC] max-w-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={question.attachmentRef}
              alt="Lampiran Soal"
              className="max-h-48 w-full object-contain rounded"
            />
          </div>
        )}

        {/* Area Jawaban Berdasarkan Tipe */}
        <div className="space-y-2 pt-1">
          {/* 1. PILIHAN GANDA */}
          {question.type === 'pg' && (
            <div className="space-y-2">
              <div className="text-[12px] font-medium text-[#64748B] mb-1">
                Pilihan Jawaban (Tampilan Perangkat Siswa):
              </div>
              {(question.options && question.options.length > 0 ? question.options : ['', '', '', '']).map((opt, i) => {
                const isKey = question.correctOptionIndex === i;
                const optIsArabic = isArabicText(opt);
                return (
                  <div
                    key={i}
                    className={`flex items-center gap-3 p-3 rounded-[8px] border transition-colors ${
                      isKey
                        ? 'border-[#15803D] bg-[#F0FDF4]/60'
                        : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-[13px] shrink-0 ${
                        isKey
                          ? 'bg-[#15803D] text-white'
                          : 'bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1]'
                      }`}
                    >
                      {optLetters[i]}
                    </span>
                    <span
                      dir={optIsArabic ? 'rtl' : 'ltr'}
                      className={`flex-1 text-[14.5px] text-[#0D1526] ${
                        optIsArabic ? 'font-serif text-[16px]' : ''
                      }`}
                    >
                      {opt.trim() ? opt : <span className="text-[#94A3B8] italic text-[13px]">Pilihan {optLetters[i]}...</span>}
                    </span>
                    {isKey && (
                      <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#15803D] bg-white px-2 py-0.5 rounded border border-[#BBF7D0] shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        <span>Kunci Jawaban Guru</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 2. BENAR / SALAH */}
          {question.type === 'bs' && (
            <div className="space-y-2">
              <div className="text-[12px] font-medium text-[#64748B] mb-1">
                Pilihan Siswa:
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div
                  className={`p-3.5 rounded-[8px] border text-center font-semibold text-[14.5px] transition-colors ${
                    question.correctBool === true
                      ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]'
                      : 'border-[#E2E8F0] bg-white text-[#334155]'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <span>Benar</span>
                    {question.correctBool === true && <Check className="w-4 h-4 text-[#15803D]" />}
                  </div>
                  {question.correctBool === true && (
                    <div className="text-[11px] font-normal text-[#15803D] mt-0.5">Kunci Guru</div>
                  )}
                </div>

                <div
                  className={`p-3.5 rounded-[8px] border text-center font-semibold text-[14.5px] transition-colors ${
                    question.correctBool === false
                      ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]'
                      : 'border-[#E2E8F0] bg-white text-[#334155]'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <span>Salah</span>
                    {question.correctBool === false && <Check className="w-4 h-4 text-[#15803D]" />}
                  </div>
                  {question.correctBool === false && (
                    <div className="text-[11px] font-normal text-[#15803D] mt-0.5">Kunci Guru</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 3. JAWABAN SINGKAT / ISIAN */}
          {question.type === 'js' && (
            <div className="space-y-3">
              <div className="text-[12px] font-medium text-[#64748B]">
                Kolom Input Siswa di Aplikasi Android:
              </div>
              <div className="p-3 border border-dashed border-[#CBD5E1] rounded-[8px] bg-[#F8FAFC] text-[13.5px] text-[#94A3B8]">
                [ Kolom ketik jawaban siswa tanpa fitur auto-correct keyboard ]
              </div>

              {/* Panel Metadata Kunci Staf */}
              <div className="p-3 rounded-[8px] bg-[#EFF6FF] border border-[#BFDBFE] space-y-1.5">
                <div className="text-[12px] font-bold text-[#1D4ED8] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Kunci &amp; Alternatif Penilaian Otomatis (D-64):</span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(question.keys && question.keys.length > 0 && question.keys.some(k => k.trim())) ? (
                    question.keys.filter(k => k.trim()).map((k, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded bg-white border border-[#93C5FD] text-[12px] font-mono font-medium text-[#1E40AF]"
                      >
                        {k}
                      </span>
                    ))
                  ) : (
                    <span className="text-[12px] text-[#64748B] italic">
                      Belum ada alternatif kunci yang diisi.
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4. ESAI */}
          {question.type === 'es' && (
            <div className="space-y-3">
              <div className="text-[12px] font-medium text-[#64748B]">
                Area Lembar Jawaban Esai Siswa:
              </div>
              <div className="p-4 border border-dashed border-[#CBD5E1] rounded-[8px] bg-[#F8FAFC] text-[13px] text-[#94A3B8] h-24">
                [ Lembar jawaban paragraf esai siswa SDIT Al-Farih ]
              </div>

              {/* Pedoman Penilaian Khusus Staf */}
              <div className="p-3 rounded-[8px] bg-[#FFFBEB] border border-[#FDE68A] space-y-1">
                <div className="text-[12px] font-bold text-[#B45309] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>Pedoman Koreksi Guru (D-16 Koreksi Manual):</span>
                </div>
                <p className="text-[12.5px] text-[#78350F]">
                  {question.rubric && question.rubric.trim() ? (
                    question.rubric
                  ) : (
                    <span className="italic text-[#92400E]">
                      Belum ada catatan pedoman penilaian esai khusus guru.
                    </span>
                  )}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Catatan Keamanan Kunci */}
        <div className="pt-3 border-t border-[#E3E8F0] flex items-center gap-2 text-[11.5px] text-[#64748B]">
          <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
          <span>Kunci jawaban dan rubrik dilindungi di server (tidak pernah dikirim ke aplikasi Android siswa).</span>
        </div>
      </div>
    </div>
  );
}
