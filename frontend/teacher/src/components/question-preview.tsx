'use client';

import { ImageIcon } from 'lucide-react';
import { Badge } from '@/components/ui/states';
import { QUESTION_TYPE_LABELS, formatScore, cn } from '@/lib/utils';
import type { Question } from '@/types';

function trueFalseLabel(key: string | null | undefined): string {
  if (!key) return '-';
  const upper = key.toUpperCase();
  if (upper === 'TRUE' || upper === 'BENAR') return 'Benar';
  if (upper === 'FALSE' || upper === 'SALAH') return 'Salah';
  return key;
}

/**
 * Pratinjau soal (W08): panel kiri meniru tampilan siswa (tipografi ≥16px),
 * panel kanan memuat kunci & bobot khusus staf. Konten dirender sebagai teks
 * biasa (tanpa innerHTML) untuk mencegah injeksi skrip.
 */
export function QuestionPreview({ question }: { question: Question }) {
  const options = [...(question.options ?? [])].sort(
    (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0),
  );

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="card p-6 lg:col-span-2">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Tampilan siswa</p>
        {question.attachment_ref && (
          <div className="mb-4 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={question.attachment_ref} alt="Lampiran soal" className="max-h-80 w-full object-contain" />
          </div>
        )}
        <p
          dir={/[\u0600-\u06FF]/.test(question.content) ? 'rtl' : 'ltr'}
          className={cn(
            'question-reading whitespace-pre-wrap',
            /[\u0600-\u06FF]/.test(question.content) && 'font-arabic text-xl leading-loose',
          )}
        >
          {question.content}
        </p>

        <div className="mt-5 space-y-2">
          {question.question_type === 'MULTIPLE_CHOICE' &&
            options.map((opt) => (
              <div key={opt.option_label} className="question-reading flex gap-3 rounded-lg border border-slate-200 px-4 py-3">
                <span className="font-semibold">{opt.option_label}.</span>
                <span className="whitespace-pre-wrap">{opt.content}</span>
              </div>
            ))}
          {question.question_type === 'TRUE_FALSE' && (
            <div className="flex gap-3">
              <div className="question-reading flex-1 rounded-lg border border-slate-200 px-4 py-3 text-center">Benar</div>
              <div className="question-reading flex-1 rounded-lg border border-slate-200 px-4 py-3 text-center">Salah</div>
            </div>
          )}
          {question.question_type === 'SHORT_ANSWER' && (
            <div className="question-reading rounded-lg border border-dashed border-slate-300 px-4 py-3 text-slate-400">
              Kotak jawaban singkat siswa
            </div>
          )}
          {question.question_type === 'ESSAY' && (
            <div className="question-reading h-32 rounded-lg border border-dashed border-slate-300 px-4 py-3 text-slate-400">
              Area jawaban esai siswa
            </div>
          )}
        </div>
      </div>

      <div className="card space-y-4 p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Kunci &amp; bobot (khusus staf)</p>
        <div className="flex flex-wrap gap-2">
          <Badge tone="indigo">{QUESTION_TYPE_LABELS[question.question_type]}</Badge>
          {question.subject_name && <Badge>{question.subject_name}</Badge>}
          {!question.is_active && <Badge tone="rose">Nonaktif</Badge>}
        </div>
        <div>
          <p className="text-xs text-slate-500">Bobot</p>
          <p className="num text-lg font-semibold">{formatScore(question.weight)}</p>
        </div>

        {question.question_type === 'MULTIPLE_CHOICE' && (
          <div>
            <p className="text-xs text-slate-500">Kunci jawaban</p>
            <p className="font-semibold text-[#15803D]">
              {options.find((o) => o.is_correct)?.option_label ?? question.answer_key ?? '-'}
            </p>
          </div>
        )}
        {question.question_type === 'TRUE_FALSE' && (
          <div>
            <p className="text-xs text-slate-500">Jawaban benar</p>
            <p className="font-semibold text-[#15803D]">{trueFalseLabel(question.answer_key)}</p>
          </div>
        )}
        {question.question_type === 'SHORT_ANSWER' && (
          <div>
            <p className="text-xs text-slate-500">Jawaban yang diterima</p>
            <ul className="mt-1 list-inside list-disc text-sm text-slate-700">
              {question.answer_key && <li className="font-semibold text-[#15803D]">{question.answer_key}</li>}
              {(question.alt_keys ?? []).map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
          </div>
        )}
        {question.question_type === 'ESSAY' && (
          <div>
            <p className="text-xs text-slate-500">Pedoman penilaian</p>
            <p className="whitespace-pre-wrap text-sm text-slate-700">{question.answer_key || 'Tidak ada pedoman.'}</p>
            <p className="mt-2 text-xs text-slate-400">Diperiksa manual oleh guru, tanpa AI.</p>
          </div>
        )}
        {question.attachment_ref && (
          <p className="flex items-center gap-1 text-xs text-slate-500">
            <ImageIcon className="h-3 w-3" /> Memiliki lampiran gambar
          </p>
        )}
        <p className="text-xs text-slate-400">Kunci jawaban tidak pernah dikirim ke aplikasi Android siswa.</p>
      </div>
    </div>
  );
}
