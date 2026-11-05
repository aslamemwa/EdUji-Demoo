'use client';

import React, { useState, useEffect } from 'react';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { ExamItem } from '@/types/exam';
import { QUESTION_TYPE_LABELS } from '@/types/question';
import {
  StudentParticipant,
  StudentDetailRecord,
  getStudentDetail,
  computeStudentSummary,
  quickGradeStudentQuestion,
} from '@/lib/mock-monitoring';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Check,
  X,
} from 'lucide-react';

interface StudentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  exam: ExamItem;
  classId: string;
  student: StudentParticipant | null;
  onGraded?: () => void;
  isAdminView?: boolean;
}

export function StudentDetailModal({
  isOpen,
  onClose,
  exam,
  classId,
  student,
  onGraded,
  isAdminView = false,
}: StudentDetailModalProps) {
  const [detailRecord, setDetailRecord] = useState<StudentDetailRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (student && exam) {
      const rec = getStudentDetail(exam, classId, student.id);
      setDetailRecord({ ...rec });
    }
  }, [student, exam, classId]);

  if (!isOpen || !student) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const summary = detailRecord
    ? computeStudentSummary(exam, detailRecord)
    : { totalMax: exam.totalPoints, prov: 0, pendingReviewCount: 0, finalScore: null };

  const handleQuickGrade = (questionId: string, isCorrect: boolean) => {
    const res = quickGradeStudentQuestion(exam.id, classId, student.id, questionId, isCorrect);
    if (res.success) {
      const rec = getStudentDetail(exam, classId, student.id);
      setDetailRecord({ ...rec });
      const q = (exam.questions || []).find((x) => x.id === questionId);
      const maxPts = q?.points || 5;
      showToast(isCorrect ? `Jawaban dinilai Benar (${maxPts} poin).` : 'Jawaban dinilai Salah (0 poin).');
      if (onGraded) onGraded();
    }
  };

  const letters = 'ABCDE';
  const questionsList = exam.questions || [];

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title=""
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-3.5 py-2 rounded-[6px] bg-[#0D1526] text-white text-[12.5px] font-medium shadow-md flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Modal Header (Prototype lines 1564-1575) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3E8F0]">
          <div>
            <h2 className="text-[17px] font-bold text-[#0D1526]">
              {student.studentName}
            </h2>
            <div className="text-[12px] text-[#64748B] flex items-center gap-1.5 mt-0.5">
              <span>Kelas {classId}</span>
              <span>·</span>
              <span className="font-medium text-[#0D1526]">{exam.title}</span>
              <span>·</span>
              <span>{questionsList.length || student.totalQuestions} soal</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-[6px] bg-[#F8FAFC] border border-[#CBD5E1] text-right">
              <div className="text-[12.5px] text-[#334155] font-semibold">
                Nilai sementara: <b className="font-mono text-[14px] text-[#0D1526]">{summary.prov} / {summary.totalMax}</b>
              </div>
              <div className="text-[11.5px] mt-0.5">
                {summary.pendingReviewCount > 0 ? (
                  <span className="text-[#B45309] font-semibold">
                    Belum diperiksa: <b className="font-mono">{summary.pendingReviewCount} soal</b>
                  </span>
                ) : (
                  <span className="text-[#15803D] font-semibold">
                    ✓ Semua soal sudah dinilai (Selesai dinilai)
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel detail siswa"
              className="px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
            >
              ✕ Tutup
            </button>
          </div>
        </div>

        {/* List of Questions (Prototype lines 1472-1556) */}
        <div className="max-h-[60vh] overflow-y-auto space-y-4 pr-1">
          {questionsList.map((q, idx) => {
            const isArabic = /[\u0600-\u06FF]/.test(q.text);
            const ansItem = (detailRecord?.items || []).find((it) => it.qId === q.id) || (detailRecord?.items || [])[idx];
            const maxPts = q.points || (q.type === 'es' ? 10 : 5);

            // Multiple Choice (PG) & True/False (BS)
            if (q.type === 'pg' || q.type === 'bs') {
              let isCorrect = false;
              let studentAnsText = 'Tidak dijawab';
              let keyAnsText = '—';

              if (q.type === 'pg') {
                const kIdx = typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : 0;
                keyAnsText = `${letters[kIdx] || 'A'}. ${(q.options && q.options[kIdx]) || ''}`;
                if (ansItem?.chosenIdx !== null && ansItem?.chosenIdx !== undefined && q.options && q.options[ansItem.chosenIdx] !== undefined) {
                  studentAnsText = `${letters[ansItem.chosenIdx] || ''}. ${q.options[ansItem.chosenIdx]}`;
                }
                isCorrect = ansItem?.chosenIdx === kIdx;
              } else {
                const kBs = q.correctBool === false ? 'F' : 'T';
                keyAnsText = kBs === 'F' ? 'Salah' : 'Benar';
                studentAnsText = ansItem?.chosenBs === 'F' ? 'Salah' : (ansItem?.chosenBs === 'T' ? 'Benar' : 'Tidak dijawab');
                isCorrect = ansItem?.chosenBs === kBs;
              }

              const earned = isCorrect ? maxPts : 0;

              return (
                <div key={q.id || idx} className="p-3.5 rounded-[8px] border border-[#E3E8F0] bg-white space-y-2.5">
                  <div className="flex items-center justify-between text-[12px] pb-1.5 border-b border-[#F8FAFC]">
                    <span className="font-semibold text-[#64748B]">
                      {QUESTION_TYPE_LABELS[q.type] || q.type}
                    </span>
                    <div className="flex items-center gap-2">
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                          <span>Benar</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626] bg-[#FEF2F2] px-2 py-0.5 rounded border border-[#FECACA]">
                          <XCircle className="w-3.5 h-3.5 text-[#DC2626]" />
                          <span>Salah</span>
                        </span>
                      )}
                      <span className="font-mono font-bold text-[12px] text-[#0D1526]">
                        {earned} / {maxPts} poin
                      </span>
                    </div>
                  </div>

                  <div
                    dir={isArabic ? 'rtl' : 'ltr'}
                    className={`text-[13.5px] font-medium text-[#0D1526] ${isArabic ? 'font-arabic text-right text-[15px]' : ''}`}
                  >
                    {q.text}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-[12.5px]">
                    <div className={`p-2.5 rounded-[6px] border ${isCorrect ? 'bg-[#F0FDF4] border-[#86EFAC]' : 'bg-[#FEF2F2] border-[#FECACA]'}`}>
                      <div className="text-[11px] font-semibold text-[#64748B] mb-0.5">Jawaban siswa</div>
                      <div className="font-semibold text-[#0D1526]">{studentAnsText}</div>
                    </div>

                    <div className="p-2.5 rounded-[6px] border bg-[#F8FAFC] border-[#CBD5E1]">
                      <div className="text-[11px] font-semibold text-[#64748B] mb-0.5">Kunci jawaban</div>
                      <div className="font-semibold text-[#15803D]">{keyAnsText}</div>
                    </div>
                  </div>
                </div>
              );
            }

            // Short Answer (JS) - D-64
            if (q.type === 'js') {
              const isDone = ansItem?.status === 'DONE' && typeof ansItem?.score === 'number';
              const isMarkedCorrect = isDone && (ansItem?.score || 0) > 0;
              const isMarkedWrong = isDone && (ansItem?.score || 0) === 0;
              const keysList = q.keys && q.keys.length > 0 ? q.keys.join(' / ') : '—';

              return (
                <div key={q.id || idx} className="p-3.5 rounded-[8px] border border-[#E3E8F0] bg-white space-y-2.5">
                  <div className="flex items-center justify-between text-[12px] pb-1.5 border-b border-[#F8FAFC]">
                    <span className="font-semibold text-[#64748B]">
                      {QUESTION_TYPE_LABELS[q.type] || q.type}
                    </span>
                    <div className="flex items-center gap-2">
                      {isDone ? (
                        isMarkedCorrect ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                            <span>Benar</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626] bg-[#FEF2F2] px-2 py-0.5 rounded border border-[#FECACA]">
                            <XCircle className="w-3.5 h-3.5 text-[#DC2626]" />
                            <span>Salah</span>
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FDE68A]">
                          <HelpCircle className="w-3.5 h-3.5 text-[#B45309]" />
                          <span>Perlu diperiksa</span>
                        </span>
                      )}
                      <span className="font-mono font-bold text-[12px] text-[#0D1526]">
                        {isDone ? `${ansItem?.score} / ${maxPts} poin` : `Poin maks: ${maxPts}`}
                      </span>
                    </div>
                  </div>

                  <div
                    dir={isArabic ? 'rtl' : 'ltr'}
                    className={`text-[13.5px] font-medium text-[#0D1526] ${isArabic ? 'font-arabic text-right text-[15px]' : ''}`}
                  >
                    {q.text}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-[12.5px]">
                    <div className={`p-2.5 rounded-[6px] border ${isDone ? (isMarkedCorrect ? 'bg-[#F0FDF4] border-[#86EFAC]' : 'bg-[#FEF2F2] border-[#FECACA]') : 'bg-[#F8FAFC] border-[#CBD5E1]'}`}>
                      <div className="text-[11px] font-semibold text-[#64748B] mb-0.5">Jawaban siswa</div>
                      <div className="font-semibold text-[#0D1526]">{ansItem?.answer || '—'}</div>
                    </div>

                    <div className="p-2.5 rounded-[6px] border bg-[#F8FAFC] border-[#CBD5E1]">
                      <div className="text-[11px] font-semibold text-[#64748B] mb-0.5">Kunci jawaban (D-64)</div>
                      <div className="font-semibold text-[#15803D]">{keysList}</div>
                    </div>
                  </div>

                  {!isAdminView ? (
                    <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#F8FAFC]">
                      <button
                        type="button"
                        onClick={() => handleQuickGrade(q.id, true)}
                        className={`inline-flex items-center gap-1 px-3 py-1 text-[12px] font-semibold rounded transition-colors ${
                          isMarkedCorrect
                            ? 'bg-[#15803D] text-white'
                            : 'bg-white text-[#15803D] border border-[#BBF7D0] hover:bg-[#F0FDF4]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Benar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickGrade(q.id, false)}
                        className={`inline-flex items-center gap-1 px-3 py-1 text-[12px] font-semibold rounded transition-colors ${
                          isMarkedWrong
                            ? 'bg-[#DC2626] text-white'
                            : 'bg-white text-[#DC2626] border border-[#FECACA] hover:bg-[#FEF2F2]'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Salah</span>
                      </button>
                    </div>
                  ) : (
                    <div className="text-[12px] text-[#64748B] italic mt-2">
                      Diperiksa oleh Guru (mode lihat Admin).
                    </div>
                  )}
                </div>
              );
            }

            // Essay (ES) - D-16
            const isDone = ansItem?.status === 'DONE' && typeof ansItem?.score === 'number';
            const isMarkedCorrect = isDone && (ansItem?.score || 0) > 0;
            const isMarkedWrong = isDone && (ansItem?.score || 0) === 0;

            return (
              <div key={q.id || idx} className="p-3.5 rounded-[8px] border border-[#E3E8F0] bg-white space-y-2.5">
                <div className="flex items-center justify-between text-[12px] pb-1.5 border-b border-[#F8FAFC]">
                  <span className="font-semibold text-[#64748B]">
                    {QUESTION_TYPE_LABELS[q.type] || q.type}
                  </span>
                  <div className="flex items-center gap-2">
                    {isDone ? (
                      isMarkedCorrect ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                          <span>Benar</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626] bg-[#FEF2F2] px-2 py-0.5 rounded border border-[#FECACA]">
                          <XCircle className="w-3.5 h-3.5 text-[#DC2626]" />
                          <span>Salah</span>
                        </span>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FDE68A]">
                        <HelpCircle className="w-3.5 h-3.5 text-[#B45309]" />
                        <span>Perlu diperiksa</span>
                      </span>
                    )}
                    <span className="font-mono font-bold text-[12px] text-[#0D1526]">
                      {isDone ? `${ansItem?.score} / ${maxPts} poin` : `Poin maks: ${maxPts}`}
                    </span>
                  </div>
                </div>

                <div
                  dir={isArabic ? 'rtl' : 'ltr'}
                  className={`text-[13.5px] font-medium text-[#0D1526] ${isArabic ? 'font-arabic text-right text-[15px]' : ''}`}
                >
                  {q.text}
                </div>

                <div className={`p-3 rounded-[6px] border ${isDone ? (isMarkedCorrect ? 'bg-[#F0FDF4] border-[#86EFAC]' : 'bg-[#FEF2F2] border-[#FECACA]') : 'bg-[#F8FAFC] border-[#CBD5E1]'} text-[13px] space-y-1`}>
                  <div className="text-[11px] font-semibold text-[#64748B]">Jawaban siswa</div>
                  <p className="text-[#0D1526] leading-relaxed whitespace-pre-wrap">
                    {ansItem?.answer || '—'}
                  </p>
                </div>

                {q.rubric && (
                  <div className="text-[12px] text-[#64748B]">
                    Pedoman: {q.rubric}
                  </div>
                )}

                {!isAdminView ? (
                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#F8FAFC]">
                    <button
                      type="button"
                      onClick={() => handleQuickGrade(q.id, true)}
                      className={`inline-flex items-center gap-1 px-3 py-1 text-[12px] font-semibold rounded transition-colors ${
                        isMarkedCorrect
                          ? 'bg-[#15803D] text-white'
                          : 'bg-white text-[#15803D] border border-[#BBF7D0] hover:bg-[#F0FDF4]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Benar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickGrade(q.id, false)}
                      className={`inline-flex items-center gap-1 px-3 py-1 text-[12px] font-semibold rounded transition-colors ${
                        isMarkedWrong
                          ? 'bg-[#DC2626] text-white'
                          : 'bg-white text-[#DC2626] border border-[#FECACA] hover:bg-[#FEF2F2]'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Salah</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-[12px] text-[#64748B] italic mt-2">
                    Diperiksa oleh Guru (mode lihat Admin).
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </ModalDialog>
  );
}