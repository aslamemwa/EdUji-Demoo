'use client';

import React, { useState, useRef } from 'react';
import {
  QuestionItem,
  QuestionOptionItem,
  QuestionType,
  QUESTION_TYPE_LABELS,
} from '@/types/question';
import { ShortAnswerKeys } from '@/components/question-editor/short-answer-keys';
import { RichTextEditor } from '@/components/question-editor/rich-text-editor';
import { RichOptionInput } from '@/components/question-editor/rich-option-input';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { CanvaImageResizer } from '@/components/ui/canva-image-resizer';
import { questionsService } from '@/lib/api/services/questions.service';
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Image as ImageIcon,
  Loader2,
  AlertCircle,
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

  // Stimulus Upload Refs & State
  const stemFileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingStem, setIsUploadingStem] = useState(false);
  const [stemError, setStemError] = useState<string | null>(null);

  // Option Image Upload Refs & State
  const optionFileInputRefs = useRef<{ [idx: number]: HTMLInputElement | null }>({});
  const [optionUploading, setOptionUploading] = useState<{ [idx: number]: boolean }>({});

  // Pilihan Ganda (PG) Helpers
  const options = question.options || ['Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D'];
  const correctOptionIndex = question.correctOptionIndex ?? 0;
  const optLetters = ['A', 'B', 'C', 'D', 'E'];

  // Helper untuk sinkronisasi optionsDetail dengan options
  const ensureOptionsDetailSynced = (currentOpts: string[]): QuestionOptionItem[] => {
    const details = [...(question.optionsDetail || [])];
    return currentOpts.map((text, idx) => {
      const existing = details[idx];
      return {
        label: optLetters[idx] || `OPT${idx + 1}`,
        content: text,
        imageUrl: existing?.imageUrl || null,
        imageWidthPct: existing?.imageWidthPct || 75,
        imageAlign: existing?.imageAlign || 'left',
        isCorrect: correctOptionIndex === idx,
        displayOrder: idx + 1,
      };
    });
  };

  const handleOptionTextChange = (optIdx: number, val: string) => {
    const next = [...options];
    next[optIdx] = val;
    const synced = ensureOptionsDetailSynced(next);
    synced[optIdx] = { ...synced[optIdx], content: val };
    onUpdate({ options: next, optionsDetail: synced });
  };

  const handleKeyOptionChange = (optIdx: number) => {
    const synced = ensureOptionsDetailSynced(options).map((opt, i) => ({
      ...opt,
      isCorrect: i === optIdx,
    }));
    onUpdate({ correctOptionIndex: optIdx, optionsDetail: synced });
  };

  const handleAddOption = () => {
    if (options.length < 5) {
      const next = [...options, ''];
      const synced = ensureOptionsDetailSynced(next);
      onUpdate({ options: next, optionsDetail: synced });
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
    const synced = ensureOptionsDetailSynced(next).map((opt, i) => ({
      ...opt,
      isCorrect: i === nextCorrect,
    }));
    onUpdate({ options: next, optionsDetail: synced, correctOptionIndex: nextCorrect });
  };

  // Unggah Media Stimulus Soal (Maks 5 MB sesuai Baseline D-72)
  const handleStemUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setStemError(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    if (file.size > 5 * 1024 * 1024) {
      setStemError('Ukuran berkas melebihi batas 5 MB (Baseline D-72). Silakan gunakan gambar yang lebih kecil.');
      return;
    }

    setIsUploadingStem(true);
    try {
      const uploadRes = await questionsService.uploadMedia(file, 'stem');
      if (uploadRes?.url) {
        onUpdate({
          attachmentRef: uploadRes.url,
          attachmentWidthPct: question.attachmentWidthPct || 100,
          attachmentAlign: question.attachmentAlign || 'center',
        });
      }
    } catch (err) {
      console.warn('Gagal mengunggah media stimulus ke server, fallback data URL:', err);
      const reader = new FileReader();
      reader.onload = (ev) => {
        onUpdate({
          attachmentRef: ev.target?.result as string,
          attachmentWidthPct: question.attachmentWidthPct || 100,
          attachmentAlign: question.attachmentAlign || 'center',
        });
      };
      reader.readAsDataURL(file);
    } finally {
      setIsUploadingStem(false);
      if (stemFileInputRef.current) stemFileInputRef.current.value = '';
    }
  };

  // Unggah Media Opsi Jawaban (Maks 5 MB sesuai Baseline D-72)
  const handleOptionImageUpload = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran berkas melebihi batas 5 MB (Baseline D-72).');
      return;
    }

    setOptionUploading((prev) => ({ ...prev, [idx]: true }));
    try {
      const uploadRes = await questionsService.uploadMedia(file, 'option');
      if (uploadRes?.url) {
        const synced = ensureOptionsDetailSynced(options);
        synced[idx] = {
          ...synced[idx],
          imageUrl: uploadRes.url,
          imageWidthPct: synced[idx].imageWidthPct || 75,
          imageAlign: synced[idx].imageAlign || 'left',
        };
        onUpdate({ optionsDetail: synced });
      }
    } catch (err) {
      console.warn('Gagal unggah gambar opsi ke server, fallback data URL:', err);
      const reader = new FileReader();
      reader.onload = (ev) => {
        const synced = ensureOptionsDetailSynced(options);
        synced[idx] = {
          ...synced[idx],
          imageUrl: ev.target?.result as string,
        };
        onUpdate({ optionsDetail: synced });
      };
      reader.readAsDataURL(file);
    } finally {
      setOptionUploading((prev) => ({ ...prev, [idx]: false }));
      if (optionFileInputRefs.current[idx]) {
        optionFileInputRefs.current[idx]!.value = '';
      }
    }
  };

  const handleRemoveOptionImage = (idx: number) => {
    const synced = ensureOptionsDetailSynced(options);
    if (synced[idx]) {
      synced[idx] = { ...synced[idx], imageUrl: null };
      onUpdate({ optionsDetail: synced });
    }
    if (optionFileInputRefs.current[idx]) {
      optionFileInputRefs.current[idx]!.value = '';
    }
  };

  const handleTypeChange = (newType: QuestionType) => {
    const patch: Partial<QuestionItem> = {
      type: newType,
      points: newType === 'es' ? 10 : 5,
    };
    if (newType === 'pg' && !question.options) {
      patch.options = ['Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D'];
      patch.optionsDetail = [
        { label: 'A', content: 'Pilihan A', imageUrl: null, imageWidthPct: 75, imageAlign: 'left', isCorrect: true, displayOrder: 1 },
        { label: 'B', content: 'Pilihan B', imageUrl: null, imageWidthPct: 75, imageAlign: 'left', isCorrect: false, displayOrder: 2 },
        { label: 'C', content: 'Pilihan C', imageUrl: null, imageWidthPct: 75, imageAlign: 'left', isCorrect: false, displayOrder: 3 },
        { label: 'D', content: 'Pilihan D', imageUrl: null, imageWidthPct: 75, imageAlign: 'left', isCorrect: false, displayOrder: 4 },
      ];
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
        <div className="pt-2 space-y-1.5">
          <input
            ref={stemFileInputRef}
            type="file"
            accept="image/*"
            onChange={handleStemUpload}
            className="hidden"
            id={`stem-file-${question.id}-${index}`}
          />

          {!question.attachmentRef ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <label
                htmlFor={`stem-file-${question.id}-${index}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0D1526] hover:bg-white text-[12px] font-semibold text-[#0D1526] cursor-pointer transition-colors shadow-2xs"
              >
                {isUploadingStem ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563EB]" />
                ) : (
                  <ImageIcon className="w-3.5 h-3.5 text-[#2563EB]" />
                )}
                <span>
                  {isUploadingStem ? 'Mengunggah & Mengompresi…' : '+ Unggah Gambar Stimulus Soal'}
                </span>
              </label>
              <span className="text-[11px] text-[#64748B]">
                Maks 5 MB · WebP &lt; 80 KB · Canva Drag Resizer
              </span>
            </div>
          ) : (
            <div className="p-3 border border-[#E2E8F0] rounded-[8px] bg-[#F8FAFC]">
              <CanvaImageResizer
                src={question.attachmentRef}
                alt="Stimulus Soal"
                widthPct={question.attachmentWidthPct || 100}
                align={question.attachmentAlign || 'center'}
                targetType="stem"
                onChangeWidthPct={(w) => onUpdate({ attachmentWidthPct: w })}
                onChangeAlign={(a) => onUpdate({ attachmentAlign: a })}
                onRemove={() => onUpdate({ attachmentRef: null, attachmentWidthPct: 100 })}
                onReplace={() => stemFileInputRef.current?.click()}
              />
            </div>
          )}

          {stemError && (
            <div className="flex items-center gap-1.5 text-[11.5px] text-[#DC2626] font-medium pt-0.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{stemError}</span>
            </div>
          )}
        </div>
      </div>

      {/* Type-Specific Interactive Section */}
      <div className="pt-2 border-t border-[#F8FAFC]">
        {/* PG: Pilihan Ganda */}
        {question.type === 'pg' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[12px] font-semibold text-[#334155] block">
                  Pilihan jawaban <span className="text-[11px] text-[#64748B] font-normal">(pilih satu sebagai kunci jawaban; kunci tidak tampil di pratinjau siswa)</span>
                </span>
                <span className="text-[11px] text-[#64748B]">
                  Dapat menyertakan teks, gambar ilustrasi beresolusi Canva, atau keduanya.
                </span>
              </div>
              <span className="text-[11px] text-[#64748B] font-medium">
                {options.length} pilihan
              </span>
            </div>

            <div className="space-y-2">
              {options.map((opt, optIdx) => {
                const labelLetter = optLetters[optIdx] || `OPT${optIdx + 1}`;
                const isCorrect = correctOptionIndex === optIdx;
                const optDetail = question.optionsDetail?.[optIdx];
                const hasOptImg = Boolean(optDetail?.imageUrl);
                const isOptUploading = Boolean(optionUploading[optIdx]);

                return (
                  <div
                    key={optIdx}
                    className="p-2.5 rounded-[6px] border border-[#E2E8F0] bg-white space-y-1.5 hover:border-[#CBD5E1] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`exam-key-${question.id}-${index}`}
                        checked={isCorrect}
                        onChange={() => handleKeyOptionChange(optIdx)}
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

                      <div className="flex-1 min-w-0">
                        <RichOptionInput
                          value={opt}
                          onChange={(val) => handleOptionTextChange(optIdx, val)}
                          placeholder={`Teks pilihan ${labelLetter} (opsional jika gambar ada)`}
                          isCorrect={isCorrect}
                        />
                      </div>

                      {/* Tombol Unggah Gambar Opsi */}
                      <input
                        ref={(el) => {
                          optionFileInputRefs.current[optIdx] = el;
                        }}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleOptionImageUpload(optIdx, e)}
                        className="hidden"
                        id={`opt-img-file-${question.id}-${index}-${optIdx}`}
                      />

                      {!hasOptImg && (
                        <label
                          htmlFor={`opt-img-file-${question.id}-${index}-${optIdx}`}
                          className="px-2 py-1 rounded-[4px] border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-white hover:border-[#0D1526] text-[#334155] text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors shadow-2xs"
                          title={`Tambahkan gambar ilustrasi untuk pilihan ${labelLetter}`}
                        >
                          {isOptUploading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563EB]" />
                          ) : (
                            <ImageIcon className="w-3.5 h-3.5 text-[#2563EB]" />
                          )}
                          <span>{isOptUploading ? '...' : '+ Gambar'}</span>
                        </label>
                      )}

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

                    {/* Pratinjau & Canva Resizer Gambar Opsi */}
                    {hasOptImg && (
                      <div className="pt-1.5 pl-8 pr-1">
                        <CanvaImageResizer
                          src={optDetail!.imageUrl!}
                          alt={`Gambar Opsi ${labelLetter}`}
                          widthPct={optDetail?.imageWidthPct || 75}
                          align={optDetail?.imageAlign || 'left'}
                          targetType="option"
                          onChangeWidthPct={(w) => {
                            const synced = ensureOptionsDetailSynced(options);
                            if (synced[optIdx]) {
                              synced[optIdx] = { ...synced[optIdx], imageWidthPct: w };
                              onUpdate({ optionsDetail: synced });
                            }
                          }}
                          onChangeAlign={(a) => {
                            const synced = ensureOptionsDetailSynced(options);
                            if (synced[optIdx]) {
                              synced[optIdx] = { ...synced[optIdx], imageAlign: a };
                              onUpdate({ optionsDetail: synced });
                            }
                          }}
                          onRemove={() => handleRemoveOptionImage(optIdx)}
                          onReplace={() => optionFileInputRefs.current[optIdx]?.click()}
                        />
                      </div>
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
                <span>Tambah pilihan ({optLetters[options.length]})</span>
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
              Esai diperiksa dan dinilai secara manual oleh Guru melalui menu Penilaian.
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
