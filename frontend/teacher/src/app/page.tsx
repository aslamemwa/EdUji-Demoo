'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  BookOpen,
  ChevronRight,
  ClipboardList,
  FileCheck2,
  FileText,
  Plus,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { api } from '@/lib/api-client';
import { formatWitaDate, getErrorMessage } from '@/lib/utils';
import { TeacherLayout } from '@/components/layout/teacher-layout';
import { ErrorState, LoadingState } from '@/components/ui/states';
import type { AttemptSummary, Exam, Question, RemedialGrant } from '@/types';

interface QueueRow {
  exam: Exam;
  needsReview: number;
  essayCount: number;
  late: number;
  submitted: number;
  totalStudents: number;
}

const MAX_EXAMS_SCANNED = 10;

function StatCard({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="card flex items-center gap-3.5 p-4 transition-all hover:border-slate-300 hover:shadow-sm"
    >
      <div className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-slate-100 text-slate-800">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 truncate">{label}</p>
        <p className="num text-xl font-bold text-slate-900 leading-tight mt-0.5">{value}</p>
      </div>
    </Link>
  );
}

function DashboardContent() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exams, setExams] = useState<Exam[]>([]);
  const [questionCount, setQuestionCount] = useState(0);
  const [activeRemedial, setActiveRemedial] = useState(0);
  const [queue, setQueue] = useState<QueueRow[]>([]);

  // State untuk collapsible accordion Stage 3
  const [todoOpen, setTodoOpen] = useState(true);
  const [activeExamsOpen, setActiveExamsOpen] = useState(true);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [examRes, questionRes, remedialRes] = await Promise.allSettled([
        api.get<Exam[]>('/exams'),
        api.get<Question[]>('/questions'),
        api.get<RemedialGrant[]>('/remedial-grants?status=ACTIVE'),
      ]);

      if (examRes.status === 'rejected') throw examRes.reason;
      const examList = examRes.value?.data ?? [];
      setExams(examList);
      setQuestionCount(questionRes.status === 'fulfilled' ? questionRes.value?.data?.length ?? 0 : 0);
      setActiveRemedial(remedialRes.status === 'fulfilled' ? remedialRes.value?.data?.length ?? 0 : 0);

      // Pindai wadah ujian aktif terbaru untuk memeriksa antrean koreksi
      const scanned = examList.filter((e) => !e.is_archived).slice(0, MAX_EXAMS_SCANNED);
      const queueResults = await Promise.allSettled(
        scanned.map((exam) => api.get<AttemptSummary[]>(`/teacher/grading/exams/${exam.id}/attempts`)),
      );

      const rows: QueueRow[] = [];
      queueResults.forEach((result, i) => {
        if (result.status !== 'fulfilled') return;
        const attempts = result.value?.data ?? [];
        const needsReview = attempts.filter((a) => (a.unreviewed_essay_count ?? 0) > 0).length;
        const essayCount = attempts.reduce((t, a) => t + (a.unreviewed_essay_count ?? 0), 0);
        const late = attempts.filter((a) => a.arrival_status === 'LATE').length;
        const submitted = attempts.filter((a) => a.state === 'SUBMITTED').length;
        const totalStudents = attempts.length;

        rows.push({
          exam: scanned[i],
          needsReview,
          essayCount,
          late,
          submitted,
          totalStudents: Math.max(totalStudents, submitted),
        });
      });

      setQueue(rows);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat ringkasan dashboard.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const activeExamsList = exams.filter((e) => !e.is_archived);
  const totalEssaysNeedingReview = queue.reduce((t, r) => t + r.essayCount, 0);

  // Todo items mendesak
  const actionItems: {
    key: string;
    icon: React.ReactNode;
    text: string;
    href: string;
    actionLabel: string;
  }[] = [];

  queue.forEach((r) => {
    if (r.essayCount > 0) {
      actionItems.push({
        key: `essay-${r.exam.id}`,
        icon: <FileText className="h-4 w-4 text-slate-800" />,
        text: `${r.essayCount} jawaban esai menunggu penilaian · ${r.exam.title}`,
        href: `/pemantauan?exam_id=${r.exam.id}`,
        actionLabel: 'Periksa',
      });
    }
    if (r.late > 0) {
      actionItems.push({
        key: `late-${r.exam.id}`,
        icon: <AlertTriangle className="h-4 w-4 text-amber-600" />,
        text: `${r.late} pengerjaan terlambat tercatat · ${r.exam.title}`,
        href: `/pemantauan?exam_id=${r.exam.id}`,
        actionLabel: 'Lihat',
      });
    }
  });

  return (
    <div className="space-y-6">
      {/* Header Halaman Stage 3 (W05 Dashboard) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
            <span className="font-mono text-[10.5px] bg-slate-100 text-slate-600 border border-slate-300 rounded px-1.5 py-0.5 font-semibold">
              W05
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Ringkasan operasional pekerjaan Guru SDIT Al-Farih
          </p>
        </div>
        <div>
          <Link href="/wadah-ujian/buat" className="btn primary flex items-center gap-1.5">
            <Plus className="h-4 w-4" /> Buat Ujian Baru
          </Link>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : isLoading ? (
        <LoadingState rows={6} />
      ) : (
        <>
          {/* 4 Kartu Metrik Ringkas Clean Slate */}
          <div className="grid gap-3.5 grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={<Timer className="h-5 w-5" />}
              label="Esai Perlu Diperiksa"
              value={totalEssaysNeedingReview}
              href="/pemantauan"
            />
            <StatCard
              icon={<ClipboardList className="h-5 w-5" />}
              label="Wadah Ujian Aktif"
              value={activeExamsList.length}
              href="/wadah-ujian"
            />
            <StatCard
              icon={<BookOpen className="h-5 w-5" />}
              label="Butir Bank Soal"
              value={questionCount}
              href="/bank-soal"
            />
            <StatCard
              icon={<RotateCcw className="h-5 w-5" />}
              label="Izin Remedial Aktif"
              value={activeRemedial}
              href="/remedial"
            />
          </div>

          {/* Bagian 1: Perlu Tindakan (Collapsible Section Stage 3) */}
          <section className="acc">
            <h2 className="m-0">
              <button
                type="button"
                className="acc-h"
                aria-expanded={todoOpen}
                onClick={() => setTodoOpen(!todoOpen)}
              >
                <span className="acc-chev" aria-hidden="true">
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
                <span className="acc-t">Perlu tindakan</span>
                <span className="acc-n">{actionItems.length}</span>
                <span className="acc-sum" hidden={todoOpen}>
                  {actionItems.length > 0
                    ? `${actionItems.length} butir operasional menunggu pemeriksaan Guru`
                    : 'Tidak ada pekerjaan yang menunggu saat ini'}
                </span>
              </button>
            </h2>

            {todoOpen && (
              <div className="acc-b">
                {actionItems.length === 0 ? (
                  <div className="todo-empty">
                    Tidak ada pekerjaan yang menunggu. Jawaban esai dan pengumpulan baru dari siswa
                    akan otomatis muncul di sini.
                  </div>
                ) : (
                  <div>
                    {actionItems.map((item) => (
                      <div key={item.key} className="todo">
                        <span className="todo-ic" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span>{item.text}</span>
                        <Link href={item.href} className="btn ghost flex-none">
                          {item.actionLabel}
                        </Link>
                      </div>
                    ))}
                    <p className="todo-note">
                      Izin remedial dan penilaian esai dilakukan oleh Guru di menu Hasil dan
                      Penilaian (D-50).
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Bagian 2: Ujian Berlangsung / Aktif per Kelas (Class Grid Stage 3) */}
          <section className="acc">
            <h2 className="m-0">
              <button
                type="button"
                className="acc-h"
                aria-expanded={activeExamsOpen}
                onClick={() => setActiveExamsOpen(!activeExamsOpen)}
              >
                <span className="acc-chev" aria-hidden="true">
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
                <span className="acc-t">Ujian berlangsung per Kelas</span>
                <span className="acc-n">{activeExamsList.length}</span>
                <span className="acc-sum" hidden={activeExamsOpen}>
                  {activeExamsList.length > 0
                    ? `${activeExamsList.length} wadah ujian aktif siap dipantau`
                    : 'Tidak ada ujian yang sedang berlangsung'}
                </span>
              </button>
            </h2>

            {activeExamsOpen && (
              <div className="acc-b">
                {activeExamsList.length === 0 ? (
                  <div className="todo-empty">
                    Tidak ada ujian yang sedang berlangsung saat ini. Buat paket soal dan jadwalkan
                    melalui menu{' '}
                    <Link href="/wadah-ujian" className="underline font-medium text-slate-800">
                      Wadah Ujian
                    </Link>
                    .
                  </div>
                ) : (
                  <div className="cls-grid">
                    {activeExamsList.map((exam) => {
                      const qRow = queue.find((q) => q.exam.id === exam.id);
                      const submitted = qRow?.submitted ?? 0;
                      const total = qRow?.totalStudents ?? 0;
                      const notSubm = Math.max(0, total - submitted);
                      const pct = total > 0 ? Math.round((submitted / total) * 100) : 0;

                      return (
                        <div key={exam.id} className="cls-card cls-exam">
                          {/* Baris 1: Rombel / Mapel Tag + Status Badge */}
                          <div className="cls-card-top">
                            <span className="cls-tag-clean">
                              {exam.subject_name || 'Ujian Sekolah'}
                            </span>
                            <span className="tone-positive badge text-[11px] font-semibold border">
                              AKTIF
                            </span>
                          </div>

                          {/* Baris 2: Judul Ujian & Waktu */}
                          <div className="cls-card-title-block">
                            <div className="cls-exam-t truncate" title={exam.title}>
                              {exam.title}
                            </div>
                            <div className="cls-exam-sub">
                              {exam.question_count ? `${exam.question_count} butir soal` : 'Wadah Ujian Aktif'}
                              {exam.created_at ? ` · ${formatWitaDate(exam.created_at)}` : ''}
                            </div>
                          </div>

                          {/* Baris 3: Progress Box Pengumpulan Siswa */}
                          <div className="cls-prog-box">
                            <div className="cls-prog-top">
                              <span>
                                <b className="num">{submitted}</b> dari <b className="num">{total}</b>{' '}
                                siswa mengumpulkan
                              </span>
                              <b className="num font-bold text-slate-900">{pct}%</b>
                            </div>
                            <div
                              className="pbar"
                              role="img"
                              aria-label={`${pct}% siswa sudah mengumpulkan`}
                            >
                              <i style={{ width: `${pct}%` }} />
                            </div>
                            <div className="cls-prog-bot">
                              <span className="cls-prog-stat">
                                <span className="donut-dot done" aria-hidden="true" /> Sudah:{' '}
                                <b className="num">{submitted}</b>
                              </span>
                              <span className="cls-prog-stat">
                                <span className="donut-dot pend" aria-hidden="true" /> Belum:{' '}
                                <b className="num">{notSubm}</b>
                              </span>
                            </div>
                          </div>

                          {/* Baris 4: Tombol Aksi Penuh */}
                          <div className="cls-exam-act">
                            <Link
                              href={`/pemantauan?exam_id=${exam.id}`}
                              className="btn primary w-full text-center"
                            >
                              Pantau ujian
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <TeacherLayout>
      <DashboardContent />
    </TeacherLayout>
  );
}
