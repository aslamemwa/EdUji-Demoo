'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  HelpCircle,
  Save,
  Send,
  Timer,
  UserCheck,
} from 'lucide-react';
import { api } from '@/lib/api-client';
import {
  QUESTION_TYPE_LABELS,
  formatScore,
  formatWita,
  getErrorMessage,
  isValidScore,
  toNumber,
} from '@/lib/utils';
import { TeacherLayout } from '@/components/layout/teacher-layout';
import {
  Alert,
  Badge,
  ErrorState,
  LoadingState,
  PageHeader,
  Spinner,
} from '@/components/ui/states';
import type { AttemptAnswer, AttemptDetail, BatchGradeItem } from '@/types';

function PenilaianDetailContent() {
  const params = useParams();
  const router = useRouter();
  const attemptId = String(params?.id ?? '');

  const [detail, setDetail] = useState<AttemptDetail | null>(null);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ variant: 'success' | 'error' | 'warning'; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const loadDetail = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<any>(`/teacher/grading/attempts/${attemptId}`);
      const raw = res?.data ?? null;

      if (raw) {
        const normalizedDetail: AttemptDetail = {
          attempt: raw.attempt ?? raw,
          answers: (raw.answers ?? []).map((ans: any) => ({
            ...ans,
            question_content: ans.question_content ?? ans.content,
            weight: ans.weight ?? ans.max_score,
            score: ans.score ?? ans.final_score ?? ans.auto_score,
          })),
        };
        setDetail(normalizedDetail);

        // Inisialisasi draft skor & catatan guru untuk butir esai
        if (normalizedDetail.answers) {
          const initialScores: Record<string, string> = {};
          const initialNotes: Record<string, string> = {};
          normalizedDetail.answers.forEach((ans) => {
            if (ans.score !== null && ans.score !== undefined) {
              initialScores[ans.answer_id] = String(ans.score);
            }
            if (ans.teacher_notes) {
              initialNotes[ans.answer_id] = ans.teacher_notes;
            }
          });
          setScores(initialScores);
          setNotes(initialNotes);
        }
      } else {
        setDetail(null);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat lembar pengerjaan siswa.'));
    } finally {
      setIsLoading(false);
    }
  }, [attemptId]);

  useEffect(() => {
    if (attemptId) loadDetail();
  }, [attemptId, loadDetail]);

  const answers = detail?.answers ?? [];
  const attempt = detail?.attempt;

  // Deteksi teks Arab untuk SDIT Al-Farih (RTL & font-arabic)
  const isArabic = (text?: string | null) => Boolean(text && /[\u0600-\u06FF]/.test(text));

  // Simpan nilai tunggal
  const handleSaveSingleGrade = async (answerId: string, maxWeight: number | string) => {
    const rawScore = scores[answerId];
    const numScore = toNumber(rawScore);

    if (numScore === null || numScore < 0) {
      setNotice({ variant: 'error', text: 'Skor harus berupa angka positif.' });
      return;
    }
    if (!isValidScore(numScore, maxWeight)) {
      setNotice({
        variant: 'error',
        text: `Skor tidak boleh melebihi bobot soal (${formatScore(maxWeight)}).`,
      });
      return;
    }

    setIsSaving(true);
    try {
      await api.patch(`/teacher/grading/attempts/${attemptId}/answers/${answerId}`, {
        final_score: numScore,
        teacher_notes: notes[answerId]?.trim() || undefined,
      });
      setNotice({ variant: 'success', text: 'Skor butir soal berhasil disimpan.' });
      loadDetail();
    } catch (err) {
      setNotice({ variant: 'error', text: getErrorMessage(err, 'Gagal menyimpan skor butir.') });
    } finally {
      setIsSaving(false);
    }
  };

  // Simpan massal seluruh nilai esai (Batch Grade)
  const handleSaveBatch = async () => {
    const essayAnswers = answers.filter((a) => a.question_type === 'ESSAY');
    const batchItems: BatchGradeItem[] = [];

    for (const ans of essayAnswers) {
      const val = scores[ans.answer_id];
      if (val !== undefined && val.trim() !== '') {
        const num = toNumber(val);
        if (num === null || num < 0 || !isValidScore(num, ans.weight)) {
          setNotice({
            variant: 'error',
            text: `Skor pada salah satu soal tidak valid atau melebihi bobot (${formatScore(ans.weight)}).`,
          });
          return;
        }
        batchItems.push({
          answer_id: ans.answer_id,
          final_score: num,
          teacher_notes: notes[ans.answer_id]?.trim() || undefined,
        });
      }
    }

    if (batchItems.length === 0) {
      setNotice({ variant: 'warning', text: 'Tidak ada skor esai yang diisi untuk disimpan.' });
      return;
    }

    setIsSaving(true);
    try {
      await api.post(`/teacher/grading/attempts/${attemptId}/batch-grade`, {
        grades: batchItems,
      });
      setNotice({ variant: 'success', text: `${batchItems.length} nilai esai berhasil disimpan sekaligus.` });
      loadDetail();
    } catch (err) {
      setNotice({ variant: 'error', text: getErrorMessage(err, 'Gagal menyimpan penilaian massal.') });
    } finally {
      setIsSaving(false);
    }
  };

  // Publikasikan nilai attempt ini
  const handlePublish = async () => {
    if (!confirm('Publikasikan nilai akhir percobaan ini ke siswa?')) return;
    setIsPublishing(true);
    try {
      await api.post(`/teacher/publish/attempts/${attemptId}`);
      setNotice({ variant: 'success', text: 'Nilai akhir siswa berhasil dipublikasikan.' });
      loadDetail();
    } catch (err) {
      setNotice({ variant: 'error', text: getErrorMessage(err, 'Gagal mempublikasikan nilai.') });
    } finally {
      setIsPublishing(false);
    }
  };

  if (error) return <ErrorState message={error} onRetry={loadDetail} />;
  if (isLoading || !attempt) return <LoadingState rows={10} />;

  const isLate = attempt.arrival_status === 'LATE';
  const hasUnreviewed = (attempt.unreviewed_essay_count ?? 0) > 0;
  const isFinal = !hasUnreviewed && attempt.final_score !== null;

  return (
    <>
      <PageHeader
        code="W14 / W15"
        title={`Pemeriksaan: ${attempt.student_name}`}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span>NIS: <strong>{attempt.student_nis}</strong></span>
            <span>·</span>
            <span>Rombel: <strong>{attempt.class_name}</strong></span>
            <span>·</span>
            <span>Percobaan ke-{attempt.attempt_number}</span>
            <span>·</span>
            <span>Dikirim: {formatWita(attempt.submitted_at)}</span>
          </span>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/pemantauan?exam_id=${attempt.exam_id ?? ''}`}
              className="btn secondary"
            >
              <ArrowLeft className="h-4 w-4" /> Daftar Hasil (W13)
            </Link>
            {answers.some((a) => a.question_type === 'ESSAY') && (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveBatch}
                className="btn primary"
              >
                {isSaving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />} Simpan Semua Skor Esai
              </button>
            )}
            {!attempt.is_published && isFinal && (
              <button
                type="button"
                disabled={isPublishing}
                onClick={handlePublish}
                className="btn secondary"
              >
                {isPublishing ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />} Publikasikan Nilai
              </button>
            )}
          </div>
        }
      />

      {notice && (
        <Alert variant={notice.variant} className="mb-4" onClose={() => setNotice(null)}>
          {notice.text}
        </Alert>
      )}

      {/* Banner Keterlambatan D-63 */}
      {isLate && (
        <Alert variant="warning" className="mb-5">
          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">Lembar Jawaban Diterima Terlambat (D-63)</p>
              <p className="mt-0.5 text-xs">
                Jawaban otomatis tetap menghasilkan skor sementara. Sesuai wewenang independen Guru (D-50 &amp; D-63), Anda berhak penuh menilai jawaban esai dan menetapkan nilai akhir tanpa perlu mengajukan izin kepada Admin.
              </p>
            </div>
          </div>
        </Alert>
      )}

      {/* Tiga Kolom Nilai Transparan W13 Header */}
      <div className="card mb-6 grid gap-4 p-5 sm:grid-cols-3">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs text-slate-500">Nilai Sementara (Otomatis)</p>
          <p className="num text-xl font-bold text-slate-900">
            {formatScore(attempt.provisional_score)}
          </p>
          <span className="text-[10px] text-slate-400">Dari butir PG, B/S, &amp; Isian</span>
        </div>

        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs text-slate-500">Status Pemeriksaan Esai</p>
          <div className="mt-1">
            {hasUnreviewed ? (
              <Badge tone="amber">
                <Timer className="h-3 w-3" /> {attempt.unreviewed_essay_count} Esai Belum Dinilai
              </Badge>
            ) : (
              <Badge tone="emerald">
                <CheckCircle2 className="h-3 w-3" /> Selesai Diperiksa
              </Badge>
            )}
          </div>
        </div>

        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs text-slate-500">Nilai Akhir Siswa</p>
          <div className="mt-1">
            {isFinal ? (
              <p className="num text-xl font-bold text-slate-900">
                {formatScore(attempt.final_score)}
              </p>
            ) : (
              <Badge tone="slate">Belum Final</Badge>
            )}
          </div>
          <span className="text-[10px] text-slate-400">
            {attempt.is_published ? 'Status: Telah dipublikasikan' : 'Status: Draf (belum terbit)'}
          </span>
        </div>
      </div>

      {/* Rincian Jawaban Siswa Butir demi Butir */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Lembar Periksa Jawaban ({answers.length} Butir Soal)
        </h2>

        {answers.length === 0 ? (
          <p className="card p-6 text-center text-sm text-slate-500">
            Tidak ada lembar jawaban yang ditemukan untuk percobaan ini.
          </p>
        ) : (
          answers.map((ans, idx) => {
            const isEssay = ans.question_type === 'ESSAY';
            const maxWeight = ans.weight;
            const currentScore = scores[ans.answer_id] ?? '';

            return (
              <div
                key={ans.answer_id}
                className={`card p-5 ${
                  isEssay && ans.review_state === 'NEEDS_REVIEW'
                    ? 'border-amber-300 ring-1 ring-amber-100'
                    : ''
                }`}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="num flex h-6 w-6 items-center justify-center rounded bg-slate-100 text-xs font-semibold text-slate-700">
                      {idx + 1}
                    </span>
                    <Badge tone="slate">{QUESTION_TYPE_LABELS[ans.question_type]}</Badge>
                    <Badge>Bobot: {formatScore(maxWeight)}</Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    {ans.review_state === 'AUTO_GRADED' && (
                      <Badge tone="slate">Otomatis</Badge>
                    )}
                    {ans.review_state === 'NEEDS_REVIEW' && (
                      <Badge tone="amber">
                        <Timer className="h-3 w-3" /> Perlu Diperiksa
                      </Badge>
                    )}
                    {ans.review_state === 'REVIEWED' && (
                      <Badge tone="emerald">
                        <CheckCircle2 className="h-3 w-3" /> Selesai Dinilai
                      </Badge>
                    )}
                    <span className="num text-sm font-bold text-slate-900">
                      Skor: {formatScore(ans.score)} / {formatScore(maxWeight)}
                    </span>
                  </div>
                </div>

                {/* Konten Soal */}
                <div className="mb-4">
                  <p className="text-xs font-semibold uppercase text-slate-400">Pertanyaan:</p>
                  <p
                    dir={isArabic(ans.question_content) ? 'rtl' : 'ltr'}
                    className={`mt-1 text-sm text-slate-800 whitespace-pre-wrap ${
                      isArabic(ans.question_content) ? 'font-arabic text-base leading-relaxed' : ''
                    }`}
                  >
                    {ans.question_content}
                  </p>
                </div>

                {/* Jawaban Siswa */}
                <div className="mb-4 rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-semibold uppercase text-slate-500">Jawaban Siswa:</p>
                  <div
                    dir={isArabic(ans.student_answer || ans.selected_option_label) ? 'rtl' : 'ltr'}
                    className={`mt-1 text-sm font-medium text-slate-900 whitespace-pre-wrap ${
                      isArabic(ans.student_answer || ans.selected_option_label) ? 'font-arabic text-base leading-relaxed' : ''
                    }`}
                  >
                    {ans.student_answer || ans.selected_option_label || (
                      <span className="italic text-slate-400">(Tidak dijawab)</span>
                    )}
                  </div>
                </div>

                {/* Kunci Jawaban Staf / Pedoman Penilaian */}
                <div className="mb-4 rounded-lg bg-slate-100/70 p-3 text-xs text-slate-900">
                  <p className="font-semibold text-slate-800">Kunci Jawaban / Pedoman Rujukan Guru:</p>
                  {isEssay ? (
                    <p
                      dir={isArabic(ans.answer_key) ? 'rtl' : 'ltr'}
                      className={`mt-1 text-slate-700 whitespace-pre-wrap ${
                        isArabic(ans.answer_key) ? 'font-arabic text-sm leading-relaxed' : ''
                      }`}
                    >
                      {ans.answer_key || 'Tidak ada pedoman khusus. Penilaian manual guru.'}
                    </p>
                  ) : (
                    <p className="mt-1 font-mono text-slate-700">
                      Kunci: {ans.answer_key ?? '-'}
                      {ans.alt_keys && ans.alt_keys.length > 0 && ` | Variasi: ${ans.alt_keys.join(', ')}`}
                    </p>
                  )}
                </div>

                {/* Formulir Penilaian Khusus Esai */}
                {isEssay && (
                  <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                        Input Penilaian Guru (Kewenangan Murni Guru D-50)
                      </p>
                      {/* Opsi Skor Cepat */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-500">Skor Cepat:</span>
                        <button
                          type="button"
                          className="btn secondary py-0.5 px-2 text-[11px]"
                          onClick={() =>
                            setScores((prev) => ({ ...prev, [ans.answer_id]: String(maxWeight) }))
                          }
                        >
                          Maks ({formatScore(maxWeight)})
                        </button>
                        <button
                          type="button"
                          className="btn secondary py-0.5 px-2 text-[11px]"
                          onClick={() =>
                            setScores((prev) => ({
                              ...prev,
                              [ans.answer_id]: String(Number(maxWeight) / 2),
                            }))
                          }
                        >
                          50% ({formatScore(Number(maxWeight) / 2)})
                        </button>
                        <button
                          type="button"
                          className="btn secondary py-0.5 px-2 text-[11px]"
                          onClick={() =>
                            setScores((prev) => ({ ...prev, [ans.answer_id]: '0' }))
                          }
                        >
                          Nol (0)
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-4">
                      <div>
                        <label className="label">
                          Skor Butir (Maks: {formatScore(maxWeight)})
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={Number(maxWeight)}
                          step="0.5"
                          className="input num"
                          placeholder="0"
                          value={currentScore}
                          onChange={(e) =>
                            setScores((prev) => ({ ...prev, [ans.answer_id]: e.target.value }))
                          }
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="label">Catatan Evaluasi Guru (Opsional)</label>
                        <input
                          type="text"
                          className="input"
                          placeholder="Misal: Penjelasan runtut, argumen lengkap..."
                          value={notes[ans.answer_id] ?? ''}
                          onChange={(e) =>
                            setNotes((prev) => ({ ...prev, [ans.answer_id]: e.target.value }))
                          }
                        />
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleSaveSingleGrade(ans.answer_id, maxWeight)}
                        className="btn secondary py-1 text-xs"
                      >
                        {isSaving ? <Spinner className="h-3 w-3" /> : <Save className="h-3 w-3" />} Simpan Butir Ini
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </>
  );
}

export default function PenilaianDetailPage() {
  return (
    <TeacherLayout>
      <Suspense fallback={<LoadingState rows={10} />}>
        <PenilaianDetailContent />
      </Suspense>
    </TeacherLayout>
  );
}
