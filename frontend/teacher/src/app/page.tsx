'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, ClipboardList, Plus, RotateCcw, Timer } from 'lucide-react';
import { api } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/utils';
import { TeacherLayout } from '@/components/layout/teacher-layout';
import { EmptyState, ErrorState, LoadingState, PageHeader } from '@/components/ui/states';
import type { AttemptSummary, Exam, Question, RemedialGrant } from '@/types';

interface QueueRow {
  exam: Exam;
  needsReview: number;
  essayCount: number;
  late: number;
  submitted: number;
}

const MAX_EXAMS_SCANNED = 10;

function StatCard({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: number | string; href: string }) {
  return (
    <Link href={href} className="card flex items-center gap-4 p-5 transition-shadow hover:shadow-md">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">{icon}</div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="num text-2xl font-bold text-slate-900">{value}</p>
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
        if (needsReview > 0 || late > 0) rows.push({ exam: scanned[i], needsReview, essayCount, late, submitted });
      });
      setQueue(rows.sort((a, b) => b.essayCount - a.essayCount));
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat ringkasan dashboard.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const activeExams = exams.filter((e) => !e.is_archived).length;

  return (
    <>
      <PageHeader
        code="W05"
        title="Dashboard"
        description="Ringkasan pekerjaan Guru"
        actions={
          <Link href="/wadah-ujian/buat" className="btn btn-primary">
            <Plus className="h-4 w-4" /> Buat Ujian Baru
          </Link>
        }
      />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : isLoading ? (
        <LoadingState rows={6} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={<Timer className="h-5 w-5" />} label="Jawaban esai perlu diperiksa" value={queue.reduce((t, r) => t + r.essayCount, 0)} href="/pemantauan" />
            <StatCard icon={<ClipboardList className="h-5 w-5" />} label="Wadah ujian aktif" value={activeExams} href="/wadah-ujian" />
            <StatCard icon={<BookOpen className="h-5 w-5" />} label="Butir bank soal" value={questionCount} href="/bank-soal" />
            <StatCard icon={<RotateCcw className="h-5 w-5" />} label="Izin remedial aktif" value={activeRemedial} href="/remedial" />
          </div>

          <section className="card overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="font-semibold text-slate-900">Perlu diperiksa</h2>
              <p className="text-xs text-slate-500">Dipindai dari {Math.min(activeExams, MAX_EXAMS_SCANNED)} wadah ujian aktif terbaru.</p>
            </div>
            {queue.length === 0 ? (
              <div className="p-5">
                <EmptyState title="Tidak ada jawaban yang perlu diperiksa saat ini." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table-base">
                  <thead>
                    <tr>
                      <th>Ujian</th>
                      <th>Mapel</th>
                      <th>Percobaan dikirim</th>
                      <th>Perlu diperiksa</th>
                      <th>Terlambat</th>
                      <th className="text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {queue.map((row) => (
                      <tr key={row.exam.id}>
                        <td className="font-medium text-slate-900">{row.exam.title}</td>
                        <td>{row.exam.subject_name ?? '-'}</td>
                        <td className="num">{row.submitted}</td>
                        <td className="num">{row.essayCount} jawaban esai ({row.needsReview} siswa)</td>
                        <td className="num">{row.late > 0 ? `${row.late} percobaan` : '-'}</td>
                        <td className="text-right">
                          <Link href={`/pemantauan?exam_id=${row.exam.id}`} className="btn btn-secondary py-1 text-xs">Periksa</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}

export default function DashboardPage() {
  return (
    <TeacherLayout>
      <DashboardContent />
    </TeacherLayout>
  );
}
