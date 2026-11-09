'use client';

import React, { useRef, useState, useEffect } from 'react';
import {
  QuestionItem,
  QuestionOptionItem,
  QuestionType,
  SUBJECT_OPTIONS,
} from '@/types/question';
import { ShortAnswerKeys } from './short-answer-keys';
import { QuestionPreviewModal } from './question-preview-modal';
import { RichTextEditor } from './rich-text-editor';
import { isArabicText } from '@/lib/arabic';
import { questionsService } from '@/lib/api/services/questions.service';
import {
  CanvaImageResizer,
  ImageAlignment,
} from '@/components/ui/canva-image-resizer';
import {
  Image as ImageIcon,
  Trash2,
  Plus,
  Eye,
  Loader2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

interface QuestionFormProps {
  question: Partial<QuestionItem>;
  onChange: (updated: Partial<QuestionItem>) => void;
  onSubmit: () => void;
  onCancel: () => void;
  isEdit?: boolean;
}

export function QuestionForm({
  question,
  onChange,
  onSubmit,
  onCancel,
  isEdit = false,
}: QuestionFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const optionFileInputRefs = useRef<{ [idx: number]: HTMLInputElement | null }>({});
  const bsFileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [optionUploading, setOptionUploading] = useState<{ [idx: number]: boolean }>({});
  const [bsUploading, setBsUploading] = useState<{ [key: string]: boolean }>({});

  const currentType = question.type || 'pg';
  const isArabic = isArabicText(question.text || '');
  const optLetters = ['A', 'B', 'C', 'D', 'E'];

  // Normalize and ensure optionsDetail is in sync with options
  useEffect(() => {
    if (currentType === 'pg') {
      const plainOpts = question.options || ['', '', '', ''];
      const details = question.optionsDetail || [];

      if (details.length !== plainOpts.length) {
        const syncedDetails: QuestionOptionItem[] = plainOpts.map((text, i) => ({
          label: optLetters[i] || `OPT${i + 1}`,
          content: text,
          imageUrl: details[i]?.imageUrl || null,
          imageWidthPct: details[i]?.imageWidthPct || 100,
          imageAlign: details[i]?.imageAlign || 'center',
          isCorrect: question.correctOptionIndex === i,
          displayOrder: i + 1,
        }));
        onChange({ ...question, optionsDetail: syncedDetails });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentType, question.options?.length]);

  const handleTypeChange = (newType: QuestionType) => {
    const updated: Partial<QuestionItem> = {
      ...question,
      type: newType,
      points: newType === 'es' ? 10 : question.points || 5,
    };

    if (newType === 'pg' && (!question.options || question.options.length < 2)) {
      updated.options = ['', '', '', ''];
      updated.optionsDetail = [
        { label: 'A', content: '', imageUrl: null, imageWidthPct: 100, imageAlign: 'center', isCorrect: true, displayOrder: 1 },
        { label: 'B', content: '', imageUrl: null, imageWidthPct: 100, imageAlign: 'center', isCorrect: false, displayOrder: 2 },
        { label: 'C', content: '', imageUrl: null, imageWidthPct: 100, imageAlign: 'center', isCorrect: false, displayOrder: 3 },
        { label: 'D', content: '', imageUrl: null, imageWidthPct: 100, imageAlign: 'center', isCorrect: false, displayOrder: 4 },
      ];
      updated.correctOptionIndex = 0;
    } else if (newType === 'bs' && question.correctBool === undefined) {
      updated.correctBool = true;
    } else if (newType === 'js' && (!question.keys || question.keys.length === 0)) {
      updated.keys = [''];
    }

    onChange(updated);
  };

  // Option text change
  const handleOptionChange = (idx: number, val: string) => {
    const opts = [...(question.options || ['', '', '', ''])];
    opts[idx] = val;

    const details = [...(question.optionsDetail || [])];
    if (!details[idx]) {
      details[idx] = {
        label: optLetters[idx] || `OPT${idx + 1}`,
        content: val,
        imageUrl: null,
        imageWidthPct: 100,
        imageAlign: 'center',
        isCorrect: question.correctOptionIndex === idx,
        displayOrder: idx + 1,
      };
    } else {
      details[idx] = { ...details[idx], content: val };
    }

    onChange({ ...question, options: opts, optionsDetail: details });
  };

  // Option image change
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
        const details = [...(question.optionsDetail || [])];
        if (!details[idx]) {
          details[idx] = {
            label: optLetters[idx] || `OPT${idx + 1}`,
            content: (question.options && question.options[idx]) || '',
            imageUrl: uploadRes.url,
            imageWidthPct: 100,
            imageAlign: 'center',
            isCorrect: question.correctOptionIndex === idx,
            displayOrder: idx + 1,
          };
        } else {
          details[idx] = {
            ...details[idx],
            imageUrl: uploadRes.url,
            imageWidthPct: details[idx].imageWidthPct || 100,
            imageAlign: details[idx].imageAlign || 'center',
          };
        }
        onChange({ ...question, optionsDetail: details });
      }
    } catch (err) {
      console.warn('Gagal mengunggah gambar opsi:', err);
      // Fallback local base64
      const reader = new FileReader();
      reader.onload = (ev) => {
        const details = [...(question.optionsDetail || [])];
        if (details[idx]) {
          details[idx] = { ...details[idx], imageUrl: ev.target?.result as string };
          onChange({ ...question, optionsDetail: details });
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setOptionUploading((prev) => ({ ...prev, [idx]: false }));
    }
  };

  const handleRemoveOptionImage = (idx: number) => {
    const details = [...(question.optionsDetail || [])];
    if (details[idx]) {
      details[idx] = { ...details[idx], imageUrl: null };
      onChange({ ...question, optionsDetail: details });
    }
    if (optionFileInputRefs.current[idx]) {
      optionFileInputRefs.current[idx]!.value = '';
    }
  };

  const handleAddOption = () => {
    const opts = [...(question.options || [])];
    const details = [...(question.optionsDetail || [])];
    if (opts.length < 5) {
      const newIdx = opts.length;
      opts.push('');
      details.push({
        label: optLetters[newIdx] || `OPT${newIdx + 1}`,
        content: '',
        imageUrl: null,
        imageWidthPct: 100,
        imageAlign: 'center',
        isCorrect: false,
        displayOrder: newIdx + 1,
      });
      onChange({ ...question, options: opts, optionsDetail: details });
    }
  };

  const handleRemoveOption = (idx: number) => {
    const opts = [...(question.options || [])];
    const details = [...(question.optionsDetail || [])];
    if (opts.length <= 2) return;
    opts.splice(idx, 1);
    details.splice(idx, 1);

    let key = question.correctOptionIndex ?? 0;
    if (key === idx) {
      key = 0;
    } else if (key > idx) {
      key -= 1;
    }

    onChange({
      ...question,
      options: opts,
      optionsDetail: details,
      correctOptionIndex: key,
    });
  };

  // Question stem stimulus image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    // Validasi ukuran berkas 5 MB (Baseline D-72)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError(
        'Ukuran berkas melebihi batas 5 MB (Baseline D-72). Silakan gunakan gambar yang lebih kecil.',
      );
      return;
    }

    // Periksa resolusi maksimal (2560x1440)
    const imgObj = new Image();
    const objectUrl = URL.createObjectURL(file);
    imgObj.onload = async () => {
      URL.revokeObjectURL(objectUrl);
      if (imgObj.naturalWidth > 2560 || imgObj.naturalHeight > 1440) {
        setUploadError(
          `Resolusi gambar asli (${imgObj.naturalWidth}×${imgObj.naturalHeight}px) cukup besar. Gambar akan dikompres otomatis ke resolusi optimal < 80 KB.`,
        );
      }

      // Tampilkan pratinjau instan lokal
      const reader = new FileReader();
      reader.onload = (event) => {
        onChange({
          ...question,
          attachmentRef: event.target?.result as string,
          attachmentWidthPct: question.attachmentWidthPct || 100,
          attachmentAlign: question.attachmentAlign || 'center',
        });
      };
      reader.readAsDataURL(file);

      // Unggah ke backend media storage (kompresi otomatis WebP < 80 KB)
      setIsUploadingImage(true);
      try {
        const uploadRes = await questionsService.uploadMedia(file, 'stem');
        if (uploadRes?.url) {
          onChange({
            ...question,
            attachmentRef: uploadRes.url,
            attachmentWidthPct: question.attachmentWidthPct || 100,
            attachmentAlign: question.attachmentAlign || 'center',
          });
        }
      } catch (uploadErr) {
        console.warn(
          'Unggah gambar ke server gagal, menggunakan pratinjau lokal:',
          uploadErr,
        );
      } finally {
        setIsUploadingImage(false);
      }
    };
    imgObj.src = objectUrl;
  };

  const handleRemoveImage = () => {
    onChange({
      ...question,
      attachmentRef: null,
      attachmentWidthPct: 100,
      attachmentAlign: 'center',
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs p-5 space-y-5">
      {/* 1. Baris Pemilihan Tipe Soal (Radio Group W07) */}
      <div className="pb-3 border-b border-[#E3E8F0]">
        <label className="f" style={{ marginTop: 0 }}>
          Tipe Soal
        </label>
        <div className="flex flex-wrap items-center gap-6 pt-1">
          {[
            { id: 'pg', label: 'Pilihan Ganda' },
            { id: 'bs', label: 'Benar/Salah' },
            { id: 'js', label: 'Jawaban Singkat' },
            { id: 'es', label: 'Esai' },
          ].map((t) => (
            <label
              key={t.id}
              className="inline-flex items-center gap-2 cursor-pointer select-none text-[13.5px] font-medium text-[#0D1526]"
            >
              <input
                type="radio"
                name="questionType"
                value={t.id}
                checked={currentType === t.id}
                onChange={() => handleTypeChange(t.id as QuestionType)}
                className="w-4 h-4 text-[#0D1526] accent-[#0D1526] focus:ring-0"
              />
              <span>{t.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 2. Baris Metadata: Mata Pelajaran, Bobot Nilai, Wajib Diisi */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px] max-w-xs">
          <label className="f" htmlFor="qsubj" style={{ marginTop: 0 }}>
            Mata Pelajaran (Kanonis)
          </label>
          <select
            id="qsubj"
            value={question.subject || 'Matematika'}
            onChange={(e) => onChange({ ...question, subject: e.target.value })}
            className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-[6px] text-[13px] bg-white focus:outline-none focus:border-[#0D1526] font-medium"
          >
            {SUBJECT_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="w-28">
          <label className="f" htmlFor="qw" style={{ marginTop: 0 }}>
            Poin
          </label>
          <input
            id="qw"
            type="number"
            min={1}
            max={100}
            value={question.points ?? 5}
            onChange={(e) =>
              onChange({
                ...question,
                points: Math.max(1, parseInt(e.target.value) || 1),
              })
            }
            className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-[6px] text-[13px] font-mono focus:outline-none focus:border-[#0D1526]"
          />
        </div>

        <div className="pt-5">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[13px] font-medium text-[#334155]">
            <input
              type="checkbox"
              checked={question.required !== false}
              onChange={(e) =>
                onChange({ ...question, required: e.target.checked })
              }
              className="w-4 h-4 rounded text-[#0D1526] accent-[#0D1526]"
            />
            <span>Wajib diisi siswa</span>
          </label>
        </div>
      </div>

      {/* 3. Teks Pertanyaan (Rich-Text Editor Berbasis Seleksi Kata & Arab RTL) */}
      <div className="space-y-1">
        <label className="f m-0" htmlFor="qtext">
          Teks Pertanyaan
        </label>
        <RichTextEditor
          value={question.text || ''}
          onChange={(html) => onChange({ ...question, text: html })}
          placeholder="Tuliskan pertanyaan dengan kalimat yang jelas untuk siswa SD…"
          minHeight="120px"
        />
      </div>

      {/* 4. Lampiran Gambar Stimulus Interaktif Canva Resizer */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="f m-0">
            Lampiran Gambar Stimulus Soal (Opsional)
          </label>
          <span className="text-[11.5px] text-[#64748B]">
            Maks 5 MB · WebP <b className="font-mono">&lt; 80 KB</b> · Canva Drag Resizer
          </span>
        </div>

        {!question.attachmentRef ? (
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              id="qImgFile"
            />
            <label
              htmlFor="qImgFile"
              className="btn ghost text-[12.5px] h-[34px] cursor-pointer inline-flex items-center gap-1.5 border border-dashed border-[#CBD5E1] hover:border-[#0D1526] bg-[#F8FAFC] px-3.5 rounded-[6px] transition-all"
            >
              {isUploadingImage ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ImageIcon className="w-3.5 h-3.5 text-[#2563EB]" />
              )}
              <span className="font-medium text-[#0D1526]">
                {isUploadingImage
                  ? 'Mengunggah & Mengompresi…'
                  : '+ Unggah Gambar Stimulus Soal'}
              </span>
            </label>
            <span className="meta text-[11.5px]">
              Tarik ujung gambar untuk membesarkan/mengecilkan seperti di Canva.
            </span>
          </div>
        ) : (
          <div className="p-3 border border-[#E2E8F0] rounded-[8px] bg-[#F8FAFC]">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              id="qImgFile"
            />
            <CanvaImageResizer
              src={question.attachmentRef}
              alt="Lampiran Stimulus Soal"
              widthPct={question.attachmentWidthPct || 100}
              align={question.attachmentAlign || 'center'}
              targetType="stem"
              onChangeWidthPct={(w) =>
                onChange({ ...question, attachmentWidthPct: w })
              }
              onChangeAlign={(a) =>
                onChange({ ...question, attachmentAlign: a })
              }
              onRemove={handleRemoveImage}
              onReplace={() => fileInputRef.current?.click()}
            />
          </div>
        )}

        {uploadError && (
          <div
            className="err text-[12.5px] text-[#B91C1C] font-medium pt-1 flex items-center gap-1.5"
            role="alert"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}
      </div>

      {/* 5. Bagian Spesifik Sesuai Tipe Soal (Termasuk Gambar Opsi Pilihan Ganda & Benar/Salah) */}
      <div className="pt-2 border-t border-[#F1F5F9]">
        {/* PILIHAN GANDA (pg) DENGAN DUKUNGAN GAMBAR INTERAKTIF PER OPSI */}
        {currentType === 'pg' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="f m-0">
                  Pilihan Jawaban (Tandai satu kunci jawaban yang benar)
                </label>
                <div className="text-[11.5px] text-[#64748B]">
                  Setiap opsi dapat berupa teks, gambar beresolusi Canva, atau gabungan keduanya.
                </div>
              </div>
              {(question.options || []).length < 5 && (
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="btn ghost text-[12px] h-[28px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>
                    Tambah Opsi ({optLetters[(question.options || []).length]})
                  </span>
                </button>
              )}
            </div>

            <div className="space-y-3">
              {(question.options || ['', '', '', '']).map((opt, idx) => {
                const letter = optLetters[idx];
                const isKey = question.correctOptionIndex === idx;
                const optDetail = question.optionsDetail?.[idx];
                const hasImg = Boolean(optDetail?.imageUrl);
                const isOptUploading = Boolean(optionUploading[idx]);

                return (
                  <div
                    key={idx}
                    className="p-3 rounded-[8px] border border-[#E3E8F0] bg-white space-y-2 hover:border-[#CBD5E1] transition-all"
                  >
                    <div className="flex items-center gap-2">
                      {/* Radio Kunci Jawaban */}
                      <label
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border cursor-pointer select-none font-mono text-[12.5px] font-bold shrink-0 ${
                          isKey
                            ? 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]'
                            : 'bg-[#F8FAFC] text-[#64748B] border-[#CBD5E1]'
                        }`}
                        title={`Tandai ${letter} sebagai kunci jawaban`}
                      >
                        <input
                          type="radio"
                          name="correctKey"
                          checked={isKey}
                          onChange={() =>
                            onChange({ ...question, correctOptionIndex: idx })
                          }
                          className="w-3.5 h-3.5 text-[#15803D] accent-[#15803D]"
                        />
                        <span>{letter}</span>
                      </label>

                      {/* Input Teks Pilihan */}
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => handleOptionChange(idx, e.target.value)}
                        placeholder={`Teks pilihan ${letter} (opsional jika gambar ada)…`}
                        className="flex-1 px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
                      />

                      {/* Tombol Unggah Gambar Opsi */}
                      <input
                        ref={(el) => {
                          optionFileInputRefs.current[idx] = el;
                        }}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleOptionImageUpload(idx, e)}
                        className="hidden"
                        id={`optImgFile_${idx}`}
                      />

                      {!hasImg ? (
                        <label
                          htmlFor={`optImgFile_${idx}`}
                          className="px-2.5 py-1.5 rounded-[6px] border border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0D1526] text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                          title={`Tambahkan gambar ilustrasi untuk opsi ${letter}`}
                        >
                          {isOptUploading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <ImageIcon className="w-3.5 h-3.5 text-[#2563EB]" />
                          )}
                          <span>{isOptUploading ? '...' : '+ Gambar'}</span>
                        </label>
                      ) : null}

                      {/* Tombol Hapus Opsi (minimal 2 opsi tetap ada) */}
                      {(question.options || []).length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(idx)}
                          className="p-1.5 text-[#DC2626] hover:bg-[#FEF2F2] rounded shrink-0 transition-colors"
                          title="Hapus pilihan ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Pratinjau & Canva Resizer untuk Gambar Opsi */}
                    {hasImg && (
                      <div className="pt-2 pl-9 pr-2">
                        <CanvaImageResizer
                          src={optDetail!.imageUrl!}
                          alt={`Gambar Opsi ${letter}`}
                          widthPct={optDetail?.imageWidthPct || 75}
                          align={optDetail?.imageAlign || 'left'}
                          targetType="option"
                          onChangeWidthPct={(w) => {
                            const details = [...(question.optionsDetail || [])];
                            if (details[idx]) {
                              details[idx] = { ...details[idx], imageWidthPct: w };
                              onChange({ ...question, optionsDetail: details });
                            }
                          }}
                          onChangeAlign={(a) => {
                            const details = [...(question.optionsDetail || [])];
                            if (details[idx]) {
                              details[idx] = { ...details[idx], imageAlign: a };
                              onChange({ ...question, optionsDetail: details });
                            }
                          }}
                          onRemove={() => handleRemoveOptionImage(idx)}
                          onReplace={() =>
                            optionFileInputRefs.current[idx]?.click()
                          }
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* BENAR / SALAH (bs) DENGAN KUNCI JAWABAN */}
        {currentType === 'bs' && (
          <div className="space-y-2">
            <label className="f m-0">Kunci Jawaban Benar / Salah</label>
            <div className="flex items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[13.5px] font-semibold text-[#0D1526]">
                <input
                  type="radio"
                  name="bs_correct"
                  checked={question.correctBool === true}
                  onChange={() => onChange({ ...question, correctBool: true })}
                  className="w-4 h-4 text-[#0D1526] accent-[#0D1526]"
                />
                <span className="px-2 py-0.5 rounded bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]">
                  Benar
                </span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[13.5px] font-semibold text-[#0D1526]">
                <input
                  type="radio"
                  name="bs_correct"
                  checked={question.correctBool === false}
                  onChange={() => onChange({ ...question, correctBool: false })}
                  className="w-4 h-4 text-[#0D1526] accent-[#0D1526]"
                />
                <span className="px-2 py-0.5 rounded bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
                  Salah
                </span>
              </label>
            </div>
          </div>
        )}

        {/* JAWABAN SINGKAT (js) */}
        {currentType === 'js' && (
          <ShortAnswerKeys
            keys={question.keys || ['']}
            onChange={(newKeys) => onChange({ ...question, keys: newKeys })}
          />
        )}

        {/* ESAI (es) */}
        {currentType === 'es' && (
          <div className="space-y-2">
            <label className="f m-0" htmlFor="qrubric">
              Pedoman Penilaian Esai (Opsional · Khusus Guru)
            </label>
            <textarea
              id="qrubric"
              rows={2}
              value={question.rubric || ''}
              onChange={(e) => onChange({ ...question, rubric: e.target.value })}
              placeholder="Pokok jawaban yang diharapkan atau rubrik penskoran…"
              className="w-full p-2.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
            />
            <p className="meta">
              Jawaban esai diperiksa manual oleh Guru tanpa penilaian AI.
            </p>
          </div>
        )}
      </div>

      {/* 6. Catatan Keamanan Server */}
      <p className="meta pt-2 border-t border-[#F1F5F9]">
        Kunci jawaban dilindungi di server dan tidak pernah dikirim ke aplikasi Android siswa.
      </p>

      {/* 7. Tombol Aksi Bawah */}
      <div className="pt-3 border-t border-[#E3E8F0] flex items-center justify-between gap-3">
        <button type="button" onClick={onCancel} className="btn">
          Batal
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="btn ghost inline-flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Pratinjau</span>
          </button>

          <button type="button" onClick={onSubmit} className="btn primary">
            {isEdit ? 'Simpan Perubahan Soal' : 'Simpan Soal'}
          </button>
        </div>
      </div>

      {/* Modal Pratinjau W08 */}
      <QuestionPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        question={question}
      />
    </div>
  );
}
