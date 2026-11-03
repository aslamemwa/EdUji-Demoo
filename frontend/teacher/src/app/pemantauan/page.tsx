'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  Filter,
  RefreshCw,
  Send,
  Timer,
} from 'lucide-react';
import { api } from '@/lib/api-client';
import {
  arrivalStatusLabel,
  formatScore,
  formatWita,
  getErrorMessage,
} from '@/lib/utils';
import { TeacherLayout } from '@/components/layout/teacher-layout';
import {
  Alert,
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Spinner,
} from '@/components/ui/states';
import type { AttemptSummary, ClassGroup, Exam } from '@/types';

function PemantauanContent() {
  const searchParams = useSearchParams();
  const initialExamId = searchParams.get('exam_id') ?? '';
  const initialClassId = searchParams.get('class_group_id') ?? '';

  const [exams, setExams] = useState<Exam[]>([]);
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [selectedExamId, setSelectedExamId] = useState(initialExamId);
  const [selectedClassId, setSelectedClassId] = useState(initialClassId);
  const [filterMode, setFilterMode] = useState<'ALL' | 'NEEDS_REVIEW' | 'LATE'>('ALL');

  const [attempts, setAttempts] = useState<AttemptSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ variant: 'success' | 'error'; text: string } | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);

  // Muat daftar ujian & kelas
  useEffect(() => {
    Promise.all([api.get<Exam[]>('/exams'), api.get<ClassGroup[]>('/classes')])
      .then(([examRes, classRes]) => {
        const examList = (examRes?.data ?? []).filter((e) => !e.is_archived);
        setExams(examList);
        setClasses([...(classRes?.data ?? [])].sort((a, b) => a.name.localeCompare(b.name)));

        if (!selectedExamId && examList.length > 0) {
          setSelectedExamId(examList[0].id);
        }
      })
      .catch((err) => {
        setError(getErrorMessage(err, 'Gagal memuat filter ujian/kelas.'));
      });
  }, [selectedExamId]);

  // Muat antrean penilaian & attempt siswa
  const loadAttempts = useCallback(async () => {
    if (!selectedExamId) return;
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (selectedClassId) params.append('class_group_id', selectedClassId);

      const res = await api.get<AttemptSummary[]>(
        `/teacher/grading/exams/${selectedExamId}/attempts?${params.toString()}`,
      );
      setAttempts(res?.data ?? []);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat antrean lembar pengerjaan siswa.'));
    } finally {
      setIsLoading(false);
    }
  }, [selectedExamId, selectedClassId]);

  useEffect(() => {
    if (selectedExamId) {
      loadAttempts();
    }
  }, [selectedExamId, selectedClassId, loadAttempts]);

  // Publikasi individu per attempt
  const handlePublishIndividual = async (attemptId: string) => {
    setPublishingId(attemptId);
    try {
      await api.post(`/teacher/publish/attempts/${attemptId}`);
      setNotice({ variant: 'success', text: 'Nilai siswa berhasil dipublikasikan.' });
      loadAttempts();
    } catch (err) {
      setNotice({ variant: 'error', text: getErrorMessage(err, 'Gagal mempublikasikan nilai siswa.') });
    } finally {
      setPublishingId(null);
    }
  };

  // Filter tampilan klien
  const filteredAttempts = attempts.filter((att) => {
    if (filterMode === 'NEEDS_REVIEW') {
      return (att.unreviewed_essay_count ?? 0) > 0;
    }
    if (filterMode === 'LATE') {
      return att.arrival_status === 'LATE';
    }
    return true;
  });

  // Metrik ringkasan
  const totalAttempts = attempts.length;
  const countNeedsReview = attempts.filter((a) => (a.unreviewed_essay_count ?? 0) > 0).length;
  const countLate = attempts.filter((a) => a.arrival_status === 'LATE').length;
  const countPublished = attempts.filter((a) => a.is_published).length;

  const currentExam = exams.find((e) => e.id === selectedExamId);

  return (
    <>
      <PageHeader
        code="W12 / W13"
        title="Pemantauan & Hasil Ujian"
        description="Ringkasan pengerjaan siswa, nilai sementara otomatis, dan status pemeriksaan esai guru."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadAttempts}
              disabled={isLoading}
              className="btn btn-secondary"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} /> Segarkan
            </button>
            {selectedExamId && (
              <Link
                href={`/publikasi?exam_id=${selectedExamId}${
                  selectedClassId ? `&class_group_id=${selectedClassId}` : ''
                }`}
                className="btn btn-primary"
              >
                <Send className="h-4 w-4" /> Publikasi &amp; Ekspor…
              </Link>
            )}
          </div>
        }
      />

      {notice && (
        <Alert variant={notice.variant} className="mb-4" onClose={() => setNotice(null)}>
          {notice.text}
        </Alert>
      )}

      {/* Filter Bar */}
      <div className="card mb-5 grid gap-3 p-4 md:grid-cols-3">
        <div>
          <label className="label">Pilih Wadah Ujian</label>
          <select
            className="input"
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
          >
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title} ({ex.subject_name ?? 'Mapel'})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Pilih Rombel Kelas</label>
          <select
            className="input"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
          >
            <option value="">Semua Rombel Terdaftar</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Filter Pemeriksaan</label>
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setFilterMode('ALL')}
              className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                filterMode === 'ALL'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua ({totalAttempts})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('NEEDS_REVIEW')}
              className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                filterMode === 'NEEDS_REVIEW'
                  ? 'bg-white text-amber-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Perlu Koreksi ({countNeedsReview})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('LATE')}
              className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                filterMode === 'LATE'
                  ? 'bg-white text-rose-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Terlambat ({countLate})
            </button>
          </div>
        </div>
      </div>

      {/* Ringkasan Status Header W13 */}
      {currentExam && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-sm">
          <span>Ujian: <strong className="text-slate-900">{currentExam.title}</strong></span>
          <span>·</span>
          <span>Total Siswa Mengirim: <strong className="num text-slate-900">{totalAttempts}</strong></span>
          <span>·</span>
          <span className="flex items-center gap-1 text-amber-700">
            <Timer className="h-3.5 w-3.5" /> Butuh Periksa Esai: <strong className="num">{countNeedsReview}</strong>
          </span>
          <span>·</span>
          <span className="flex items-center gap-1 text-rose-700">
            <Clock className="h-3.5 w-3.5" /> Terlambat: <strong className="num">{countLate}</strong>
          </span>
          <span>·</span>
          <span className="flex items-center gap-1 text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" /> Dipublikasikan: <strong className="num">{countPublished}</strong>
          </span>
        </div>
      )}

      {error ? (
        <ErrorState message={error} onRetry={loadAttempts} />
      ) : isLoading ? (
        <LoadingState rows={8} />
      ) : filteredAttempts.length === 0 ? (
        <EmptyState
          title={
            filterMode !== 'ALL'
              ? 'Tidak ada percobaan siswa yang sesuai filter saat ini.'
              : 'Belum ada siswa yang mengirimkan lembar ujian ini.'
          }
          description="Siswa yang telah mengirimkan ujian akan tampil di tabel antrean ini."
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Siswa (NIS &amp; Nama)</th>
                <th>Kelas</th>
                <th>Percobaan</th>
                <th>Nilai Sementara (Otomatis)</th>
                <th>Status Pemeriksaan Esai</th>
                <th>Nilai Akhir Siswa</th>
                <th>Publikasi</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAttempts.map((att) => {
                const unreviewed = att.unreviewed_essay_count ?? 0;
                const isLate = att.arrival_status === 'LATE';
                const isFinal = unreviewed === 0 && att.final_score !== null;

                return (
                  <tr key={att.attempt_id} className="hover:bg-slate-50/70">
                    <td>
                      <div>
                        <p className="font-medium text-slate-900">{att.student_name}</p>
                        <p className="text-xs text-slate-500">NIS: {att.student_nis}</p>
                      </div>
                    </td>
                    <td><Badge>{att.class_name}</Badge></td>
                    <td className="text-xs">
                      {att.attempt_number > 1 ? (
                        <span className="badge bg-purple-50 text-purple-700">
                          Remedial (Ke-{att.attempt_number})
                        </span>
                      ) : (
                        `Ke-${att.attempt_number}`
                      )}
                    </td>

                    {/* Kolom 1: Nilai Sementara Otomatis */}
                    <td>
                      <div className="flex items-center gap-1.5">
                        <span className="num font-semibold text-slate-800">
                          {formatScore(att.provisional_score)}
                        </span>
                        <span className="text-[10px] text-slate-500">(otomatis)</span>
                      </div>
                    </td>

                    {/* Kolom 2: Status Pemeriksaan Esai & Keterlambatan */}
                    <td>
                      <div className="space-y-1">
                        {unreviewed > 0 ? (
                          <Badge tone="amber">
                            <Timer className="h-3 w-3" /> {unreviewed} Butir Perlu Diperiksa
                          </Badge>
                        ) : (
                          <Badge tone="emerald">
                            <CheckCircle2 className="h-3 w-3" /> Selesai Diperiksa
                          </Badge>
                        )}
                        {isLate && (
                          <div>
                            <span className="badge bg-rose-50 text-[10px] text-rose-700">
                              <AlertTriangle className="h-2.5 w-2.5" /> Terlambat (D-63)
                            </span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Kolom 3: Nilai Akhir */}
                    <td>
                      {isFinal ? (
                        <span className="num text-base font-bold text-emerald-700">
                          {formatScore(att.final_score)}
                        </span>
                      ) : (
                        <span className="badge bg-slate-100 text-xs text-slate-500">
                          Belum Final
                        </span>
                      )}
                    </td>

                    {/* Status Publikasi */}
                    <td>
                      {att.is_published ? (
                        <Badge tone="emerald">
                          <CheckCircle2 className="h-3 w-3" /> Terbit
                        </Badge>
                      ) : (
                        <Badge tone="slate">Belum Terbit</Badge>
                      )}
                    </td>

                    {/* Tombol Aksi */}
                    <td className="whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/penilaian/${att.attempt_id}`}
                          className="btn btn-primary py-1 text-xs"
                        >
                          {unreviewed > 0 ? 'Periksa' : 'Lihat'} <ArrowRight className="h-3 w-3" />
                        </Link>
                        {!att.is_published && isFinal && (
                          <button
                            type="button"
                            disabled={publishingId === att.attempt_id}
                            onClick={() => handlePublishIndividual(att.attempt_id)}
                            className="btn btn-secondary py-1 text-xs"
                            title="Publikasikan nilai siswa ini"
                          >
                            {publishingId === att.attempt_id ? <Spinner className="h-3 w-3" /> : 'Publikasi'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            Nilai otomatis dihitung langsung oleh server. Guru memegang hak penuh menilai esai dan menetapkan nilai akhir (D-50).
          </div>
        </div>
      )}
    </>
  );
}

export default function PemantauanPage() {
  return (
    <TeacherLayout>
      <Suspense fallback={<LoadingState rows={8} />}>
        <PemantauanContent />
      </Suspense>
    </TeacherLayout>
  );
}
