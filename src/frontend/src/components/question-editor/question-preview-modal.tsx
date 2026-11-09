'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { QuestionItem, QUESTION_TYPE_LABELS } from '@/types/question';
import { isArabicText } from '@/lib/arabic';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { CanvaImageResizer } from '@/components/ui/canva-image-resizer';
import { Eye, ShieldCheck } from 'lucide-react';

interface QuestionPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  question: Partial<QuestionItem> | null;
}

export function QuestionPreviewModal({
  isOpen,
  onClose,
  question,
}: QuestionPreviewModalProps) {
  const [simulatedAnswer, setSimulatedAnswer] = useState<string>('');

  if (!question) return null;

  const isArabic = isArabicText(question.text || '');
  const optLetters = ['A', 'B', 'C', 'D', 'E'];

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Pratinjau Keterbacaan Soal"
      maxWidth="max-w-4xl"
      actions={
        <div className="flex items-center justify-between w-full">
          {question.id ? (
            <Link
              href={`/teacher/question-banks/preview?id=${question.id}`}
              className="btn ghost text-[12px] h-[32px] px-2.5 inline-flex items-center gap-1"
            >
              <span>Buka Halaman Penuh</span>
            </Link>
          ) : (
            <div />
          )}
          <button
            type="button"
            onClick={onClose}
            className="btn primary"
          >
            Tutup Pratinjau
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="meta mb-2">
          Keterbacaan tampilan soal seperti yang akan dilihat oleh siswa pada aplikasi ujian
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Panel Kiri: Layar Siswa (Tanpa Timer) */}
          <div className="p-4 rounded-[8px] border border-[#CBD5E1] bg-white space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#F1F5F9]">
              <span className="text-[12.5px] font-bold text-[#0D1526] flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Tampilan Layar Siswa</span>
              </span>
              <span className="text-[11px] font-mono text-[#64748B]">
                Tanpa Timer Durasi
              </span>
            </div>

            {/* Teks Pertanyaan */}
            <div
              dir={isArabic ? 'rtl' : 'ltr'}
              className={`text-[16px] leading-[26px] font-medium text-[#0D1526] py-1 ${
                isArabic ? 'font-serif text-[18px] leading-[32px]' : ''
              }`}
            >
              {question.text || <span className="text-[#94A3B8] italic">Teks pertanyaan belum diisi…</span>}
            </div>

            {/* Lampiran Gambar Stimulus (Canva Responsive) */}
            {question.attachmentRef && (
              <CanvaImageResizer
                src={question.attachmentRef}
                alt="Stimulus Soal"
                widthPct={question.attachmentWidthPct || 100}
                align={question.attachmentAlign || 'center'}
                mode="readonly"
              />
            )}

            {/* Opsi Jawaban Interaktif Siswa */}
            <div className="space-y-2 pt-1">
              {/* PG */}
              {question.type === 'pg' && (
                <div className="space-y-2">
                  {(question.options || ['', '', '', '']).map((opt, i) => {
                    const letter = optLetters[i] || `${i + 1}`;
                    const isSelected = simulatedAnswer === letter;
                    const optDetail = question.optionsDetail?.[i];
                    const optImg = optDetail?.imageUrl;

                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSimulatedAnswer(letter)}
                        className={`w-full text-left p-2.5 rounded-[6px] border text-[13.5px] transition-colors flex flex-col gap-1.5 ${
                          isSelected
                            ? 'border-[#0D1526] bg-[#F1F5F9] font-medium text-[#0D1526]'
                            : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 w-full">
                          <span className="w-6 h-6 rounded-full border border-[#CBD5E1] flex items-center justify-center font-mono text-[12px] font-bold text-[#0D1526] shrink-0 bg-white">
                            {letter}
                          </span>
                          <span className="flex-1">{opt || (optImg ? '' : `Pilihan ${letter}`)}</span>
                        </div>
                        {optImg && (
                          <div className="pl-8 w-full">
                            <CanvaImageResizer
                              src={optImg}
                              alt={`Gambar Opsi ${letter}`}
                              widthPct={optDetail?.imageWidthPct || 75}
                              align={optDetail?.imageAlign || 'left'}
                              mode="readonly"
                            />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* BS */}
              {question.type === 'bs' && (
                <div className="flex gap-2">
                  {['Benar', 'Salah'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSimulatedAnswer(val)}
                      className={`flex-1 py-2 text-center rounded-[6px] border text-[13.5px] font-semibold transition-colors ${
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

              {/* JS */}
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

              {/* Esai */}
              {question.type === 'es' && (
                <div className="space-y-1">
                  <textarea
                    rows={3}
                    value={simulatedAnswer}
                    onChange={(e) => setSimulatedAnswer(e.target.value)}
                    placeholder="Tuliskan jawaban esai lengkapmu di sini..."
                    className="w-full p-2.5 text-[13.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
                  />
                  <span className="meta">
                    Lembar esai akan dikumpulkan ke antrean koreksi manual guru.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Panel Kanan: Kunci & Metadata Khusus Staf */}
          <div className="p-4 rounded-[8px] border border-[#CBD5E1] bg-[#F8FAFC] space-y-3">
            <div className="flex items-center gap-1.5 pb-2 border-b border-[#E2E8F0]">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" />
              <span className="text-[12.5px] font-bold text-[#0D1526]">
                Kunci &amp; Metadata (Khusus Guru/Staf)
              </span>
            </div>

            <dl className="space-y-2 text-[13px]">
              <div>
                <dt className="text-[11.5px] font-semibold text-[#64748B]">Tipe Soal</dt>
                <dd className="font-semibold text-[#0D1526]">
                  {QUESTION_TYPE_LABELS[question.type || 'pg']}
                </dd>
              </div>

              <div>
                <dt className="text-[11.5px] font-semibold text-[#64748B]">Mata Pelajaran</dt>
                <dd className="font-medium text-[#334155]">{question.subject || '—'}</dd>
              </div>

              <div>
                <dt className="text-[11.5px] font-semibold text-[#64748B]">Bobot Nilai</dt>
                <dd className="font-mono font-bold text-[#0D1526]">{question.points ?? 5} Poin</dd>
              </div>

              <div>
                <dt className="text-[11.5px] font-semibold text-[#64748B]">Kunci Jawaban Resmi</dt>
                <dd className="pt-0.5">
                  {question.type === 'pg' && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#DCFCE7] text-[#15803D] font-mono font-bold text-[12px]">
                      Kunci {optLetters[question.correctOptionIndex ?? 0]}: {(question.options || [])[question.correctOptionIndex ?? 0] || '—'}
                    </span>
                  )}
                  {question.type === 'bs' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#DCFCE7] text-[#15803D] font-bold text-[12px]">
                      {question.correctBool ? 'Benar' : 'Salah'}
                    </span>
                  )}
                  {question.type === 'js' && (
                    <div className="space-y-1">
                      <span className="meta">Alternatif jawaban sah:</span>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {(question.keys || []).filter((k) => k.trim()).map((k, idx) => (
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
                      <span className="meta">Rubrik pedoman penskoran:</span>
                      <p className="text-[12.5px] text-[#334155] bg-white p-2 rounded border border-[#E2E8F0]">
                        {question.rubric || 'Tidak ada rubrik khusus (guru memberi skor manual 0 s.d. poin maksimal).'}
                      </p>
                    </div>
                  )}
                </dd>
              </div>

              <div>
                <dt className="text-[11.5px] font-semibold text-[#64748B]">Digunakan pada</dt>
                <dd className="text-[12.5px] text-[#475569]">
                  <span className="font-mono font-bold text-[#0D1526]">{question.usedInExamsCount || 0}</span> ujian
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
    </ModalDialog>
  );
}
