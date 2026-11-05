'use client';

import React, { useState } from 'react';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { QuestionItem, QUESTION_TYPE_LABELS, SUBJECT_OPTIONS } from '@/types/question';
import { getMockQuestions } from '@/lib/mock-questions';
import { Search, Filter, CheckCircle2 } from 'lucide-react';

interface ImportFromBankModalProps {
  isOpen: boolean;
  onClose: () => void;
  attachedQuestionIds: string[];
  onImport: (selectedQuestions: QuestionItem[]) => void;
  defaultSubject?: string;
}

export function ImportFromBankModal({
  isOpen,
  onClose,
  attachedQuestionIds,
  onImport,
  defaultSubject,
}: ImportFromBankModalProps) {
  const bankQuestions = getMockQuestions();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>(defaultSubject || 'Semua');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  const filteredQuestions = bankQuestions.filter((q) => {
    if (selectedSubject !== 'Semua' && q.subject !== selectedSubject) return false;
    if (searchQuery && !q.text.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const selectedCount = Object.keys(selectedIds).filter((id) => selectedIds[id]).length;

  const handleToggle = (id: string) => {
    setSelectedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleDoImport = () => {
    const toImport = bankQuestions.filter(
      (q) => selectedIds[q.id] && !attachedQuestionIds.includes(q.id)
    );
    onImport(toImport);
    setSelectedIds({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Ambil Butir Soal dari Bank Soal"
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        <p className="text-[13px] text-[#475569]">
          Pilih butir soal dari repositori Bank Soal SDIT Al-Farih untuk disematkan ke dalam wadah ujian ini.
        </p>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari teks soal bank..."
              className="w-full pl-9 pr-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-[#64748B]" />
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-2.5 py-1.5 text-[12.5px] border border-[#CBD5E1] rounded-[6px] bg-white font-medium text-[#0D1526] focus:outline-none focus:border-[#0D1526]"
            >
              <option value="Semua">Semua Mata Pelajaran</option>
              {SUBJECT_OPTIONS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* List of Questions */}
        <div className="max-h-80 overflow-y-auto divide-y divide-[#E3E8F0] border border-[#E3E8F0] rounded-[6px]">
          {filteredQuestions.length === 0 ? (
            <div className="p-8 text-center text-[#64748B] text-[13px]">
              Tidak ada butir soal yang cocok dengan filter pencarian.
            </div>
          ) : (
            filteredQuestions.map((q) => {
              const isAttached = attachedQuestionIds.includes(q.id);
              const isSelected = !!selectedIds[q.id];
              const isArabic = /[\u0600-\u06FF]/.test(q.text);

              return (
                <label
                  key={q.id}
                  className={`flex items-start gap-3 p-3 text-[13px] transition-colors ${
                    isAttached
                      ? 'bg-[#F8FAFC] opacity-55 cursor-not-allowed select-none'
                      : isSelected
                      ? 'bg-[#F0FDF4] cursor-pointer'
                      : 'hover:bg-[#F8FAFC] cursor-pointer'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={isAttached}
                    checked={isAttached || isSelected}
                    onChange={() => !isAttached && handleToggle(q.id)}
                    className="mt-1 w-4 h-4 text-[#0D1526] rounded border-[#CBD5E1]"
                    aria-label={`Pilih butir soal ${q.id}`}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-semibold text-[#0D1526] text-[12.5px]">
                        {q.subject}
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-[#CBD5E1] text-[#334155]">
                        {QUESTION_TYPE_LABELS[q.type]}
                      </span>
                      <span className="text-[11.5px] font-mono font-bold text-[#15803D]">
                        {q.points} Poin
                      </span>
                      {isAttached && (
                        <span className="text-[11px] text-[#64748B] italic">
                          (Sudah terpasang di ujian ini)
                        </span>
                      )}
                    </div>
                    <p
                      dir={isArabic ? 'rtl' : 'ltr'}
                      className={`text-[#334155] line-clamp-2 ${
                        isArabic ? 'font-arabic text-right leading-relaxed text-[14px]' : ''
                      }`}
                    >
                      {q.text}
                    </p>
                  </div>
                </label>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-[12.5px] text-[#64748B]">
            {selectedCount > 0 ? (
              <span className="font-medium text-[#0D1526]">
                {selectedCount} soal baru dipilih
              </span>
            ) : (
              <span>Pilih soal yang ingin disematkan</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={handleDoImport}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4 text-[#BBF7D0]" />
              <span>Impor ke Ujian ({selectedCount})</span>
            </button>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
