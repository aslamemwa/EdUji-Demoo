'use client';

import React, { useRef, useState } from 'react';
import { Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { api } from '@/lib/api-client';
import {
  QUESTION_TYPE_LABELS,
  getErrorMessage,
  normalizeAltKeys,
  validateMediaFile,
  ALLOWED_MEDIA_MIME_TYPES,
  MAX_MEDIA_FILE_SIZE,
  cn,
} from '@/lib/utils';
import { Alert, Spinner } from '@/components/ui/states';
import type { Question, QuestionOption, QuestionPayload, QuestionType, Subject, UploadedMedia } from '@/types';

const MAX_UPLOAD_BYTES = MAX_MEDIA_FILE_SIZE; // 5 MB (D-72)
const ALLOWED_MIME = ALLOWED_MEDIA_MIME_TYPES;
const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

interface OptionDraft {
  content: string;
  is_correct: boolean;
}

function initialOptions(question?: Question): OptionDraft[] {
  if (question?.question_type === 'MULTIPLE_CHOICE' && question.options?.length) {
    return [...question.options]
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
      .map((o) => ({ content: o.content, is_correct: !!o.is_correct }));
  }
  return [
    { content: '', is_correct: true },
    { content: '', is_correct: false },
    { content: '', is_correct: false },
    { content: '', is_correct: false },
  ];
}

function initialTrueFalse(question?: Question): 'TRUE' | 'FALSE' {
  const key = question?.answer_key?.toUpperCase();
  return key === 'FALSE' || key === 'SALAH' ? 'FALSE' : 'TRUE';
}

export function QuestionForm({
  initial,
  subjects,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: Question;
  subjects: Subject[];
  submitLabel: string;
  onSubmit: (payload: QuestionPayload) => Promise<void>;
  onCancel?: () => void;
}) {
  const [subjectId, setSubjectId] = useState(initial?.subject_id ?? '');
  const [questionType, setQuestionType] = useState<QuestionType>(initial?.question_type ?? 'MULTIPLE_CHOICE');
  const [content, setContent] = useState(initial?.content ?? '');
  const [weight, setWeight] = useState(String(initial?.weight ?? '1'));
  const [options, setOptions] = useState<OptionDraft[]>(initialOptions(initial));
  const [trueFalse, setTrueFalse] = useState<'TRUE' | 'FALSE'>(initialTrueFalse(initial));
  const [shortKey, setShortKey] = useState(initial?.question_type === 'SHORT_ANSWER' ? initial.answer_key ?? '' : '');
  const [altKeys, setAltKeys] = useState<string[]>(initial?.alt_keys?.length ? initial.alt_keys : ['']);
  const [rubric, setRubric] = useState(initial?.question_type === 'ESSAY' ? initial.answer_key ?? '' : '');
  const [attachment, setAttachment] = useState(initial?.attachment_ref ?? '');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeSubjects = subjects.filter((s) => s.is_active || s.id === initial?.subject_id);

  const updateOption = (index: number, patch: Partial<OptionDraft>) => {
    setOptions((prev) =>
      prev.map((opt, i) => {
        if (patch.is_correct) return { ...opt, is_correct: i === index, ...(i === index ? patch : {}) };
        return i === index ? { ...opt, ...patch } : opt;
      }),
    );
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validation = validateMediaFile(file);
    if (!validation.valid) {
      setError(validation.error || 'Berkas gambar tidak valid.');
      return;
    }

    setError(null);
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.upload<UploadedMedia>('/media/upload', formData);
      if (res?.data?.url) setAttachment(res.data.url);
    } catch (err) {
      setError(`Gambar belum terunggah. ${getErrorMessage(err, 'Cek koneksi lalu coba lagi.')}`);
    } finally {
      setIsUploading(false);
    }
  };

  const validate = (): string | null => {
    if (!subjectId) return 'Pilih mata pelajaran.';
    if (!content.trim()) return 'Teks pertanyaan wajib diisi.';
    const w = Number(weight);
    if (!Number.isFinite(w) || w < 0) return 'Bobot harus berupa angka ≥ 0.';
    if (questionType === 'MULTIPLE_CHOICE') {
      const filled = options.filter((o) => o.content.trim());
      if (filled.length < 2) return 'Pilihan ganda membutuhkan minimal dua pilihan jawaban.';
      if (filled.filter((o) => o.is_correct).length !== 1) return 'PG harus punya satu kunci jawaban.';
    }
    if (questionType === 'SHORT_ANSWER' && !shortKey.trim()) return 'Jawaban singkat membutuhkan kunci jawaban utama.';
    return null;
  };

  const buildPayload = (): QuestionPayload => {
    const base: QuestionPayload = {
      subject_id: subjectId,
      question_type: questionType,
      content: content.trim(),
      weight: Number(weight),
      attachment_ref: attachment || undefined,
    };
    switch (questionType) {
      case 'MULTIPLE_CHOICE': {
        const filled = options.filter((o) => o.content.trim());
        const mapped: QuestionOption[] = filled.map((o, i) => ({
          option_label: OPTION_LABELS[i],
          content: o.content.trim(),
          is_correct: o.is_correct,
          display_order: i + 1,
        }));
        return { ...base, options: mapped, answer_key: mapped.find((o) => o.is_correct)?.option_label };
      }
      case 'TRUE_FALSE':
        return { ...base, answer_key: trueFalse };
      case 'SHORT_ANSWER':
        return { ...base, answer_key: shortKey.trim(), alt_keys: normalizeAltKeys(altKeys) };
      case 'ESSAY':
      default:
        return { ...base, answer_key: rubric.trim() || undefined };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(buildPayload());
    } catch (err) {
      setError(getErrorMessage(err, 'Soal belum tersimpan.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-5 p-6">
      {error && <Alert variant="error" onClose={() => setError(null)}>{error}</Alert>}

      <div>
        <span className="label">Tipe soal</span>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((type) => (
            <label
              key={type}
              className={`cursor-pointer rounded-lg border px-3.5 py-2 text-sm transition-colors ${
                questionType === type
                  ? 'border-[#0D1526] bg-[#0D1526] text-white font-semibold'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name="question_type"
                value={type}
                checked={questionType === type}
                onChange={() => setQuestionType(type)}
                className="sr-only"
              />
              {QUESTION_TYPE_LABELS[type]}
            </label>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label htmlFor="subject" className="label">Mata pelajaran</label>
          <select id="subject" className="input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">— Pilih mata pelajaran —</option>
            {activeSubjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="weight" className="label">Bobot</label>
          <input id="weight" type="number" min={0} step="0.5" className="input num" value={weight} onChange={(e) => setWeight(e.target.value)} />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label htmlFor="content" className="label mb-0">Pertanyaan</label>
          {/[\u0600-\u06FF]/.test(content) && (
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 border border-slate-200 rounded px-1.5 py-0.5">
              Teks Arab (RTL aktif)
            </span>
          )}
        </div>
        <textarea
          id="content"
          rows={5}
          dir={/[\u0600-\u06FF]/.test(content) ? 'rtl' : 'ltr'}
          className={cn(
            'input question-reading',
            /[\u0600-\u06FF]/.test(content) && 'font-arabic text-lg leading-loose',
          )}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Tulis teks pertanyaan… (mendukung teks Arab/PAI)"
        />
      </div>

      <div>
        <span className="label">Lampiran gambar (opsional)</span>
        <div className="flex flex-wrap items-center gap-3">
          <input ref={fileRef} type="file" accept={ALLOWED_MIME.join(',')} className="hidden" onChange={handleUpload} />
          <button type="button" className="btn btn-secondary" onClick={() => fileRef.current?.click()} disabled={isUploading}>
            {isUploading ? <Spinner /> : <Upload className="h-4 w-4" />} Pilih berkas
          </button>
          <span className="text-xs text-slate-500">JPG/PNG/WebP, maks. 5 MB.</span>
          {attachment && (
            <span className="inline-flex items-center gap-2 rounded bg-slate-100 px-2 py-1 text-xs text-slate-600">
              {attachment}
              <button type="button" onClick={() => setAttachment('')} aria-label="Hapus lampiran"><X className="h-3 w-3" /></button>
            </span>
          )}
        </div>
        {attachment && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={attachment} alt="Pratinjau lampiran" className="mt-3 max-h-48 rounded border border-slate-200" />
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="mb-3 text-sm font-semibold text-slate-700">Bagian khusus: {QUESTION_TYPE_LABELS[questionType]}</p>

        {questionType === 'MULTIPLE_CHOICE' && (
          <div className="space-y-2">
            {options.map((opt, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-6 text-sm font-semibold text-slate-600">{OPTION_LABELS[i]}</span>
                <input className="input" value={opt.content} onChange={(e) => updateOption(i, { content: e.target.value })} placeholder={`Pilihan ${OPTION_LABELS[i]}`} />
                <label className="flex items-center gap-1.5 whitespace-nowrap text-xs text-slate-700 font-medium">
                  <input
                    type="radio"
                    name="correct"
                    className="accent-[#0D1526]"
                    checked={opt.is_correct}
                    onChange={() => updateOption(i, { is_correct: true })}
                  />{' '}
                  Kunci
                </label>
                {options.length > 2 && (
                  <button type="button" className="text-slate-400 hover:text-rose-600" aria-label="Hapus pilihan" onClick={() => setOptions((prev) => prev.filter((_, idx) => idx !== i))}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            {options.length < OPTION_LABELS.length && (
              <button type="button" className="btn btn-ghost text-xs" onClick={() => setOptions((prev) => [...prev, { content: '', is_correct: false }])}>
                <Plus className="h-3 w-3" /> Tambah pilihan
              </button>
            )}
          </div>
        )}

        {questionType === 'TRUE_FALSE' && (
          <div className="flex gap-4 text-sm">
            {(['TRUE', 'FALSE'] as const).map((v) => (
              <label key={v} className="flex items-center gap-2">
                <input type="radio" name="tf" checked={trueFalse === v} onChange={() => setTrueFalse(v)} />
                {v === 'TRUE' ? 'Benar' : 'Salah'}
              </label>
            ))}
          </div>
        )}

        {questionType === 'SHORT_ANSWER' && (
          <div className="space-y-3">
            <div>
              <label htmlFor="short-key" className="label">Kunci jawaban utama</label>
              <input id="short-key" className="input" value={shortKey} onChange={(e) => setShortKey(e.target.value)} />
            </div>
            <div>
              <span className="label">Variasi jawaban yang diterima (D-64)</span>
              <div className="space-y-2">
                {altKeys.map((k, i) => (
                  <div key={i} className="flex gap-2">
                    <input className="input" value={k} onChange={(e) => setAltKeys((prev) => prev.map((x, idx) => (idx === i ? e.target.value : x)))} placeholder="Variasi jawaban" />
                    <button type="button" className="text-slate-400 hover:text-rose-600" aria-label="Hapus variasi" onClick={() => setAltKeys((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : ['']))}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button type="button" className="btn btn-ghost text-xs" onClick={() => setAltKeys((prev) => [...prev, ''])}>
                  <Plus className="h-3 w-3" /> Tambah variasi
                </button>
              </div>
              <p className="mt-1 text-xs text-slate-500">Spasi berlebih, isian kosong, dan duplikat (tanpa membedakan huruf besar/kecil) dibuang otomatis.</p>
            </div>
          </div>
        )}

        {questionType === 'ESSAY' && (
          <div>
            <label htmlFor="rubric" className="label">Pedoman penilaian (opsional)</label>
            <textarea id="rubric" rows={4} className="input" value={rubric} onChange={(e) => setRubric(e.target.value)} />
            <p className="mt-1 text-xs text-slate-500">Esai diperiksa guru secara manual, tanpa AI.</p>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border)]">
        {onCancel && (
          <button type="button" className="btn secondary" onClick={onCancel}>
            Batal
          </button>
        )}
        <button type="submit" className="btn primary" disabled={isSubmitting || isUploading}>
          {isSubmitting ? <Spinner /> : <Save className="h-4 w-4" />} {submitLabel}
        </button>
      </div>
    </form>
  );
}
