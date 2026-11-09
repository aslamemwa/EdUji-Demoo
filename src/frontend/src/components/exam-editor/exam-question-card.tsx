'use client';

import React, { useState } from 'react';
import { QuestionItem, QuestionType, QUESTION_TYPE_LABELS } from '@/types/question';
import { ShortAnswerKeys } from '@/components/question-editor/short-answer-keys';
import { RichTextEditor } from '@/components/question-editor/rich-text-editor';
import { RichOptionInput } from '@/components/question-editor/rich-option-input';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { CanvaImageResizer } from '@/components/ui/canva-image-resizer';
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
} from 'lucide-react';

interface ExamQuestionCardProps {
  question: QuestionItem;
  index: number;
  total: number;
  onUpdate: (updated: Partial<QuestionItem>) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}

export function ExamQuestionCard({
  question,
  index,
  total,
  onUpdate,
  onMove,
  onRemove,
}: ExamQuestionCardProps) {
  const isArabic = /[\u0600-\u06FF]/.test(question.text);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  // Pilihan Ganda (PG) Helpers
  const options = question.options || ['Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D'];
  const correctOptionIndex = question.correctOptionIndex ?? 0;

  const handleOptionTextChange = (optIdx: number, val: string) => {
    const next = [...options];
    next[optIdx] = val;
    onUpdate({ options: next });
  };

  const handleAddOption = () => {
    if (options.length < 5) {
      onUpdate({ options: [...options, ''] });
    }
  };

  const handleRemoveOption = (optIdx: number) => {
    if (options.length <= 2) return;
    const next = options.filter((_, i) => i !== optIdx);
    let nextCorrect = correctOptionIndex;
    if (correctOptionIndex === optIdx) {
      nextCorrect = 0;
    } else if (correctOptionIndex > optIdx) {
      nextCorrect = correctOptionIndex - 1;
    }
    onUpdate({ options: next, correctOptionIndex: nextCorrect });
  };

  const handleTypeChange = (newType: QuestionType) => {
    const patch: Partial<QuestionItem> = {
      type: newType,
      points: newType === 'es' ? 10 : 5,
    };
    if (newType === 'pg' && !question.options) {
      patch.options = ['Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D'];
      patch.correctOptionIndex = 0;
    } else if (newType === 'bs' && question.correctBool === undefined) {
      patch.correctBool = true;
    } else if (newType === 'js' && (!question.keys || question.keys.length === 0)) {
      patch.keys = [''];
    } else if (newType === 'es' && !question.rubric) {
      patch.rubric = '';
    }
    onUpdate(patch);
  };

  const handleDeleteClick = () => {
    // Sesuai prototype (dDelAsk): jika soal sudah diisi teks, minta konfirmasi terlebih dahulu
    if (question.text && question.text.trim().length > 0) {
      setIsDeleteConfirmOpen(true);
    } else {
      onRemove();
    }
  };

  const handleConfirmDelete = () => {
    setIsDeleteConfirmOpen(false);
    onRemove();
  };

  return (
    <div className="p-4 rounded-[8px] border border-[#E3E8F0] bg-white shadow-xs space-y-3.5 transition-shadow hover:shadow-sm">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-[#F1F5F9]">
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-wrap">
          {/* Question Index Badge */}
          <span className="w-5 h-5 sm:w-6 sm:h-6 rounded bg-[#0D1526] text-white flex items-center justify-center font-mono font-bold text-[11px] sm:text-[12px] shrink-0">
            {index + 1}
          </span>

          {/* Question Type Selector */}
          <select
            value={question.type}
            onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
            className="px-1.5 py-1 sm:px-2 text-[11.5px] sm:text-[12.5px] border border-[#CBD5E1] rounded-[4px] bg-[#F8FAFC] font-semibold text-[#0D1526] focus:outline-none focus:border-[#0D1526]"
            aria-label={`Tipe soal nomor ${index + 1}`}
          >
            {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((t) => (
              <option key={t} value={t}>
                {QUESTION_TYPE_LABELS[t]}
              </option>
            ))}
          </select>

          {/* Points Input */}
          <div className="flex items-center gap-1 bg-[#F8FAFC] border border-[#CBD5E1] px-1.5 py-0.5 sm:px-2 rounded-[4px]">
            <span className="text-[11px] sm:text-[11.5px] text-[#64748B] font-medium">Poin</span>
            <input
              type="number"
              min={1}
              max={100}
              value={question.points || 1}
              onChange={(e) => onUpdate({ points: Math.max(1, parseInt(e.target.value) || 1) })}
              className="w-8 sm:w-11 bg-transparent text-[11.5px] sm:text-[12.5px] font-mono font-bold text-[#0D1526] focus:outline-none text-right"
              aria-label={`Poin soal nomor ${index + 1}`}
            />
          </div>

          {/* Required Checkbox */}
          <label className="inline-flex items-center gap-1 sm:gap-1.5 cursor-pointer text-[11px] sm:text-[12px] text-[#475569] font-medium select-none ml-0.5 sm:ml-1">
            <input
              type="checkbox"
              checked={question.required !== false}
              onChange={(e) => onUpdate({ required: e.target.checked })}
              className="w-3.5 h-3.5 rounded border-[#CBD5E1] text-[#0D1526]"
            />
            <span>Wajib diisi</span>
          </label>
        </div>

        {/* Action Controls: Move Up, Move Down, Delete */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            className="p-1 rounded text-[#64748B] hover:text-[#0D1526] hover:bg-[#F1F5F9] disabled:opacity-30 disabled:hover:bg-transparent"
            title="Pindahkan soal ke atas"
            aria-label={`Pindahkan soal ${index + 1} ke atas`}
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            className="p-1 rounded text-[#64748B] hover:text-[#0D1526] hover:bg-[#F1F5F9] disabled:opacity-30 disabled:hover:bg-transparent"
            title="Pindahkan soal ke bawah"
            aria-label={`Pindahkan soal ${index + 1} ke bawah`}
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleDeleteClick}
            className="p-1 rounded text-[#DC2626] hover:bg-[#FEF2F2] transition-colors ml-1"
            title="Hapus soal dari ujian"
            aria-label={`Hapus soal ${index + 1}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Question Text Editor (Teks Kaya & Aksara Arab) */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-[12px] font-semibold text-[#334155]">
            Pertanyaan <span className="text-[11px] text-[#64748B] font-normal">(tulis pertanyaan dengan kalimat yang jelas untuk siswa SD)</span>
          </label>
        </div>
        <RichTextEditor
          value={question.text || ''}
          onChange={(html) => onUpdate({ text: html })}
          placeholder="Tuliskan pertanyaan ujian dengan jelas untuk siswa SD..."
          minHeight="100px"
        />

        {/* Lampiran Gambar Stimulus Soal */}
        {question.attachmentRef && (
          <div className="pt-2">
            <CanvaImageResizer
              src={question.attachmentRef}
              alt="Stimulus Soal"
              widthPct={question.attachmentWidthPct || 100}
              align={question.attachmentAlign || 'center'}
              onChangeWidthPct={(w) => onUpdate({ attachmentWidthPct: w })}
              onChangeAlign={(a) => onUpdate({ attachmentAlign: a })}
              onRemove={() => onUpdate({ attachmentRef: null, attachmentWidthPct: 100 })}
            />
          </div>
        )}
      </div>

      {/* Type-Specific Interactive Section */}
      <div className="pt-2 border-t border-[#F8FAFC]">
        {/* PG: Pilihan Ganda */}
        {question.type === 'pg' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-[#334155]">
                Pilihan jawaban <span className="text-[11px] text-[#64748B] font-normal">(pilih satu sebagai kunci jawaban; kunci tidak tampil di pratinjau siswa)</span>
              </span>
              <span className="text-[11px] text-[#64748B]">
                {options.length} pilihan
              </span>
            </div>

            <div className="space-y-1.5">
              {options.map((opt, optIdx) => {
                const labelLetter = 'ABCDE'[optIdx];
                const isCorrect = correctOptionIndex === optIdx;
                const optIsArabic = /[\u0600-\u06FF]/.test(opt);

                return (
                  <div key={optIdx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`exam-key-${question.id}-${index}`}
                      checked={isCorrect}
                      onChange={() => onUpdate({ correctOptionIndex: optIdx })}
                      className="w-4 h-4 text-[#0D1526] cursor-pointer"
                      title={`Jadikan pilihan ${labelLetter} sebagai kunci`}
                      aria-label={`Jadikan pilihan ${labelLetter} sebagai kunci`}
                    />

                    <span
                      className={`w-6 h-6 rounded flex items-center justify-center font-mono text-[12px] font-bold shrink-0 ${
                        isCorrect
                          ? 'bg-[#15803D] text-white'
                          : 'bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]'
                      }`}
                    >
                      {labelLetter}
                    </span>

                    <RichOptionInput
                      value={opt}
                      onChange={(val) => handleOptionTextChange(optIdx, val)}
                      placeholder={`Teks pilihan ${labelLetter}`}
                      isCorrect={isCorrect}
                    />

                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(optIdx)}
                        className="p-1 rounded text-[#94A3B8] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                        title={`Hapus pilihan ${labelLetter}`}
                        aria-label={`Hapus pilihan ${labelLetter}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {options.length < 5 && (
              <button
                type="button"
                onClick={handleAddOption}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1D4ED8] hover:underline pt-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah pilihan</span>
              </button>
            )}
          </div>
        )}

        {/* BS: Benar / Salah */}
        {question.type === 'bs' && (
          <div className="space-y-1.5">
            <span className="text-[12px] font-semibold text-[#334155] block">
              Kunci jawaban
            </span>
            <div className="flex items-center gap-5">
              <label className="inline-flex items-center gap-2 cursor-pointer text-[13px] font-medium text-[#334155]">
                <input
                  type="radio"
                  name={`bs-key-${question.id}-${index}`}
                  checked={question.correctBool === true}
                  onChange={() => onUpdate({ correctBool: true })}
                  className="w-4 h-4 text-[#0D1526]"
                />
                <span>Benar</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer text-[13px] font-medium text-[#334155]">
                <input
                  type="radio"
                  name={`bs-key-${question.id}-${index}`}
                  checked={question.correctBool === false}
                  onChange={() => onUpdate({ correctBool: false })}
                  className="w-4 h-4 text-[#0D1526]"
                />
                <span>Salah</span>
              </label>
            </div>
          </div>
        )}

        {/* JS: Jawaban Singkat (D-64) */}
        {question.type === 'js' && (
          <div className="pt-1">
            <ShortAnswerKeys
              keys={question.keys || ['']}
              onChange={(nextKeys) => onUpdate({ keys: nextKeys })}
            />
          </div>
        )}

        {/* ES: Esai (D-16) */}
        {question.type === 'es' && (
          <div className="space-y-1.5">
            <label htmlFor={`guide-${question.id}-${index}`} className="text-[12px] font-semibold text-[#334155] block">
              Pedoman penilaian <span className="text-[11px] text-[#64748B] font-normal">(opsional, hanya terlihat Guru)</span>
            </label>
            <textarea
              id={`guide-${question.id}-${index}`}
              rows={2}
              value={question.rubric || ''}
              onChange={(e) => onUpdate({ rubric: e.target.value })}
              placeholder="Tuliskan kata kunci, kriteria poin, atau pedoman penilaian..."
              className="w-full px-3 py-1.5 text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
              aria-label={`Pedoman esai soal ${index + 1}`}
            />
            <p className="text-[11.5px] text-[#64748B]">
              Esai diperiksa manual oleh Guru. Prototipe ini tidak menilai esai secara otomatis.
            </p>
          </div>
        )}
      </div>

      {/* Modal Konfirmasi Hapus Soal yang Sudah Terisi (dDelAsk) */}
      {isDeleteConfirmOpen && (
        <ModalDialog
          isOpen={true}
          onClose={() => setIsDeleteConfirmOpen(false)}
          title={`Hapus soal ${index + 1}?`}
          maxWidth="max-w-md"
        >
          <div className="space-y-3">
            <p className="text-[13px] text-[#334155]">
              Soal yang sudah diisi akan dihapus dari draf ini. Soal lain tidak berubah.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="px-3.5 py-1.5 rounded-[6px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13px] font-medium shadow-xs transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] transition-colors"
              >
                Hapus Soal
              </button>
            </div>
          </div>
        </ModalDialog>
      )}
    </div>
  );
}
