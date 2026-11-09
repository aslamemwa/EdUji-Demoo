'use client';

import React from 'react';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { CanvaImageResizer } from '@/components/ui/canva-image-resizer';
import { QuestionItem } from '@/types/question';
import { formatExamSummary, arrangePreviewQuestions } from '@/lib/exam-utils';
import { ShieldCheck } from 'lucide-react';
import { RichHtml } from '@/components/ui/rich-html';

interface ExamPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subject?: string;
  durationMinutes?: number;
  shuffleQ?: boolean;
  shuffleOpt?: boolean;
  questions: QuestionItem[];
}

export function ExamPreviewModal({
  isOpen,
  onClose,
  title,
  shuffleQ = false,
  shuffleOpt = false,
  questions,
}: ExamPreviewModalProps) {
  if (!isOpen) return null;

  const examTitle = title && title.trim() ? title : '(tanpa judul)';
  const summaryText = formatExamSummary(questions);
  const shuffleNotice =
    shuffleQ || shuffleOpt
      ? ' Urutan diacak per percobaan siswa; pratinjau menampilkan tata letak soal terverifikasi.'
      : '';

  const arrangedList = arrangePreviewQuestions(
    questions,
    { shuffleQ, shuffleOpt },
    'pratinjau'
  );

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={`Pratinjau: ${examTitle}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Subtitle Sesuai Prototype */}
        <p className="text-[12.5px] text-[#64748B]">
          Tampilan seperti yang dilihat siswa, tanpa kunci jawaban. {summaryText}.{shuffleNotice}
        </p>

        {/* Question List */}
        <div id="pvBody" className="space-y-4 divide-y divide-[#F1F5F9]">
          {questions.length === 0 ? (
            <p className="py-8 text-center text-[#64748B] text-[13px]">
              Belum ada soal untuk dipratinjau.
            </p>
          ) : (
            arrangedList.map((item, idx) => {
              const q = item.question;
              const isArabic = /[\u0600-\u06FF]/.test(q.text);
              const displayedOpts = item.displayedOptions || q.options || ['…', '…', '…', '…'];

              return (
                <div key={q.id || idx} className={idx > 0 ? 'pt-4 space-y-2' : 'space-y-2'}>
                  <div className="flex items-start gap-2 text-[14px] font-semibold text-[#0D1526]">
                    <span className="shrink-0">{idx + 1}.</span>
                    <div
                      dir={isArabic ? 'rtl' : 'ltr'}
                      className={`flex-1 ${isArabic ? 'font-arabic text-right text-[16px] leading-relaxed' : ''}`}
                    >
                      <RichHtml content={q.text} fallback="(pertanyaan belum diisi)" />
                    </div>
                  </div>

                  {/* Lampiran Gambar Stimulus (Canva Resizer) */}
                  {q.attachmentRef && (
                    <div className="pl-6 w-full">
                      <CanvaImageResizer
                        src={q.attachmentRef}
                        alt="Stimulus Soal"
                        widthPct={q.attachmentWidthPct || 100}
                        align={q.attachmentAlign || 'center'}
                        mode="readonly"
                      />
                    </div>
                  )}

                  {/* PG Options */}
                  {q.type === 'pg' && (
                    <div className="space-y-1.5 pl-6">
                      {displayedOpts.map((opt, optIdx) => {
                        const letter = 'ABCDE'[optIdx];
                        const optIsArabic = /[\u0600-\u06FF]/.test(opt);
                        const optDetail = q.optionsDetail?.[optIdx];
                        const optImg = optDetail?.imageUrl;

                        return (
                          <div
                            key={optIdx}
                            dir={optIsArabic ? 'rtl' : 'ltr'}
                            className={`p-2 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[13px] text-[#334155] ${
                              optIsArabic ? 'font-arabic text-right' : ''
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold">{letter}.</span>
                              <RichHtml content={opt} fallback="…" />
                            </div>
                            {optImg && (
                              <div className="pt-1.5">
                                <CanvaImageResizer
                                  src={optImg}
                                  alt={`Gambar Opsi ${letter}`}
                                  widthPct={optDetail?.imageWidthPct || 75}
                                  align={optDetail?.imageAlign || 'left'}
                                  mode="readonly"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* BS Options */}
                  {q.type === 'bs' && (
                    <div className="grid grid-cols-2 gap-2 pl-6 pt-1">
                      <div className="p-2 text-center font-semibold text-[13px] rounded bg-[#F8FAFC] border border-[#CBD5E1] text-[#334155]">
                        Benar
                      </div>
                      <div className="p-2 text-center font-semibold text-[13px] rounded bg-[#F8FAFC] border border-[#CBD5E1] text-[#334155]">
                        Salah
                      </div>
                    </div>
                  )}

                  {/* JS Answer Box */}
                  {q.type === 'js' && (
                    <div className="pl-6 pt-1">
                      <input
                        type="text"
                        disabled
                        placeholder="Siswa mengetik jawaban di sini"
                        className="w-full px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded bg-[#F8FAFC] text-[#94A3B8] cursor-not-allowed"
                      />
                    </div>
                  )}

                  {/* ES Answer Box */}
                  {q.type === 'es' && (
                    <div className="pl-6 pt-1">
                      <textarea
                        rows={2}
                        disabled
                        placeholder="Siswa mengetik jawaban di sini"
                        className="w-full px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded bg-[#F8FAFC] text-[#94A3B8] cursor-not-allowed"
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Security & Offline LAN Guarantee */}
        <div className="p-2.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[11.5px] text-[#64748B] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
          <span>
            <b>Kepatuhan Baseline D-39:</b> Kunci jawaban tetap berada di server lokal sekolah dan tidak pernah dikirim ke antarmuka aplikasi siswa.
          </span>
        </div>

        {/* Close Button */}
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
          >
            Tutup Pratinjau
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
