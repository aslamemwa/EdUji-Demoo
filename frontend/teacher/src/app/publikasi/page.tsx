'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  Info,
  RefreshCw,
  Send,
  Timer,
} from 'lucide-react';
import { api } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/utils';
import { TeacherLayout } from '@/components/layout/teacher-layout';
import {
  Alert,
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  Modal,
  PageHeader,
  Spinner,
} from '@/components/ui/states';
import type { AttemptSummary, ClassGroup, Exam } from '@/types';

interface ClassSummaryRow {
  class_group_id: string;
  class_name: string;
  total_attempts: number;
  unreviewed_essay_count: number;
  unreviewed_student_count: number;
  late_count: number;
  published_count: number;
  is_all_published: boolean;
  can_publish: boolean;
}

function PublikasiContent() {
  const searchParams = useSearchParams();
  const initialExamId = searchParams.get('exam_id') ?? '';

  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState(initialExamId);
  const [attempts, setAttempts] = useState<AttemptSummary[]>([]);
  const [classes, setClasses] = useState<ClassGroup[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ variant: 'success' | 'error' | 'warning'; text: string } | null>(null);

  // Status ekspor biner
  const [isExporting, setIsExporting] = useState(false);
  const [exportClassId, setExportClassId] = useState<string>('');

  // Konfirmasi publikasi kelas
  const [confirmPublishClass, setConfirmPublishClass] = useState<ClassSummaryRow | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  // Ambil daftar ujian aktif
  useEffect(() => {
    Promise.all([api.get<Exam[]>('/exams'), api.get<ClassGroup[]>('/classes')])
      .then(([examRes, classRes]) => {
        const examList = (examRes?.data ?? []).filter((e) => !e.is_archived);
        setExams(examList);
        setClasses(classRes?.data ?? []);

        if (!selectedExamId && examList.length > 0) {
          setSelectedExamId(examList[0].id);
        }
      })
      .catch((err) => {
        setError(getErrorMessage(err, 'Gagal memuat daftar ujian.'));
      });
  }, [selectedExamId]);

  // Muat data attempt siswa
  const loadData = useCallback(async () => {
    if (!selectedExamId) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get<AttemptSummary[]>(
        `/teacher/grading/exams/${selectedExamId}/attempts`,
      );
      setAttempts(res?.data ?? []);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat antrean pengerjaan ujian.'));
    } finally {
      setIsLoading(false);
    }
  }, [selectedExamId]);

  useEffect(() => {
    if (selectedExamId) loadData();
  }, [selectedExamId, loadData]);

  // Agregasikan pengerjaan per kelas
  const classRows: ClassSummaryRow[] = React.useMemo(() => {
    const map = new Map<string, ClassSummaryRow>();

    attempts.forEach((att) => {
      const cid = att.class_group_id;
      if (!map.has(cid)) {
        map.set(cid, {
          class_group_id: cid,
          class_name: att.class_name,
          total_attempts: 0,
          unreviewed_essay_count: 0,
          unreviewed_student_count: 0,
          late_count: 0,
          published_count: 0,
          is_all_published: false,
          can_publish: false,
        });
      }

      const row = map.get(cid)!;
      row.total_attempts++;
      const essays = att.unreviewed_essay_count ?? 0;
      if (essays > 0) {
        row.unreviewed_essay_count += essays;
        row.unreviewed_student_count++;
      }
      if (att.arrival_status === 'LATE') row.late_count++;
      if (att.is_published) row.published_count++;
    });

    map.forEach((row) => {
      row.is_all_published = row.total_attempts > 0 && row.published_count === row.total_attempts;
      row.can_publish = row.total_attempts > 0 && row.unreviewed_essay_count === 0 && !row.is_all_published;
    });

    return Array.from(map.values()).sort((a, b) => a.class_name.localeCompare(b.class_name));
  }, [attempts]);

  // Eksekusi publikasi kelas massal
  const handleExecutePublishClass = async () => {
    if (!confirmPublishClass) return;
    setIsPublishing(true);
    try {
      await api.post(`/teacher/publish/exams/${selectedExamId}`, {
        class_group_id: confirmPublishClass.class_group_id,
      });
      setNotice({
        variant: 'success',
        text: `Hasil ujian kelas ${confirmPublishClass.class_name} berhasil dipublikasikan ke siswa.`,
      });
      setConfirmPublishClass(null);
      loadData();
    } catch (err) {
      setNotice({
        variant: 'error',
        text: getErrorMessage(err, 'Gagal mempublikasikan hasil ujian kelas.'),
      });
    } finally {
      setIsPublishing(false);
    }
  };

  // Unduh Berkas Excel (.xlsx) Standar Bersih (D-65)
  const handleDownloadExcel = async () => {
    if (!selectedExamId) return;
    setIsExporting(true);
    try {
      const params = new URLSearchParams();
      if (exportClassId) params.append('class_group_id', exportClassId);

      const blob = await api.download(
        `/export/exams/${selectedExamId}/grades?${params.toString()}`,
      );

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const currentExam = exams.find((e) => e.id === selectedExamId);
      const examTitleClean = (currentExam?.title ?? 'Ujian').replace(/[^a-zA-Z0-9_-]/g, '_');
      const targetClass = classes.find((c) => c.id === exportClassId)?.name ?? 'SemuaKelas';
      a.download = `Rekap_Nilai_${examTitleClean}_${targetClass}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setNotice({ variant: 'success', text: 'Berkas rekapitulasi nilai Excel berhasil diunduh.' });
    } catch (err) {
      setNotice({
        variant: 'error',
        text: getErrorMessage(err, 'Gagal mengunduh berkas rekap nilai Excel.'),
      });
    } finally {
      setIsExporting(false);
    }
  };

  const currentExam = exams.find((e) => e.id === selectedExamId);

  return (
    <>
      <PageHeader
        code="W17"
        title="Publikasi Hasil &amp; Ekspor Nilai"
        description="Publikasi hasil ujian per kelas ke portal siswa dan unduh berkas rekap nilai Excel (.xlsx) standar bersih."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={selectedExamId ? `/pemantauan?exam_id=${selectedExamId}` : '/pemantauan'}
              className="btn btn-secondary"
            >
              <ArrowLeft className="h-4 w-4" /> Pemantauan (W13)
            </Link>
            <button
              type="button"
              onClick={loadData}
              disabled={isLoading}
              className="btn btn-secondary"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} /> Segarkan
            </button>
          </div>
        }
      />

      {notice && (
        <Alert variant={notice.variant} className="mb-5" onClose={() => setNotice(null)}>
          {notice.text}
        </Alert>
      )}

      {/* Selector Ujian */}
      <div className="card mb-6 p-4">
        <label className="label">Pilih Paket Ujian yang Hendak Dipublikasikan / Diekspor</label>
        <select
          className="input max-w-xl"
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

      {error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : isLoading ? (
        <LoadingState rows={8} />
      ) : (
        <div className="space-y-6">
          {/* Panel Ekspor Excel Standar Bersih (D-65) */}
          <div className="card border-emerald-100 bg-gradient-to-r from-emerald-50/50 via-white to-slate-50 p-5 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5 text-emerald-700" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Ekspor Berkas Rekapitulasi Nilai (.xlsx)
                  </h2>
                  <span className="badge bg-emerald-100 text-xs font-semibold text-emerald-800">
                    Format D-65
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Format tabel Excel standar, rapi, memuat NIS, Nama, Percobaan, Skor Otomatis, Status Koreksi, dan Nilai Akhir yang mudah diedit di MS Excel, Calc, atau Google Sheets.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  className="input max-w-xs text-xs"
                  value={exportClassId}
                  onChange={(e) => setExportClassId(e.target.value)}
                >
                  <option value="">Semua Rombel Peserta</option>
                  {classRows.map((c) => (
                    <option key={c.class_group_id} value={c.class_group_id}>
                      {c.class_name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={isExporting || attempts.length === 0}
                  onClick={handleDownloadExcel}
                  className="btn btn-primary"
                >
                  {isExporting ? <Spinner className="h-4 w-4" /> : <Download className="h-4 w-4" />} Unduh Excel
                </button>
              </div>
            </div>
          </div>

          {/* Panel Publikasi Kelas demi Kelas */}
          <div className="card overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Status Publikasi per Rombel Kelas
              </h2>
              <p className="text-xs text-slate-500">
                Guru memegang hak prerogatif penuh mempublikasikan nilai ujian siswa (D-50). Publikasi nilai dapat dilakukan setelah butir esai selesai dinilai.
              </p>
            </div>

            {classRows.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="Belum ada data lembar pengerjaan siswa pada ujian ini."
                  description="Setelah siswa menyelesaikan ujian dan mengirimkan jawaban, rekapitulasi kelas akan tampil di sini."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table-base">
                  <thead>
                    <tr>
                      <th>Rombel Kelas</th>
                      <th>Jumlah Pengerjaan Siswa</th>
                      <th>Status Koreksi Esai</th>
                      <th>Terlambat</th>
                      <th>Status Publikasi</th>
                      <th className="text-right">Aksi Publikasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {classRows.map((row) => (
                      <tr key={row.class_group_id}>
                        <td className="font-semibold text-slate-900">{row.class_name}</td>
                        <td className="num">{row.total_attempts} Siswa</td>

                        {/* Status Koreksi */}
                        <td>
                          {row.unreviewed_essay_count > 0 ? (
                            <Badge tone="amber">
                              <Timer className="h-3 w-3" /> {row.unreviewed_essay_count} Esai Butuh Dinilai ({row.unreviewed_student_count} Siswa)
                            </Badge>
                          ) : (
                            <Badge tone="emerald">
                              <CheckCircle2 className="h-3 w-3" /> Seluruh Esai Selesai Dinilai
                            </Badge>
                          )}
                        </td>

                        {/* Terlambat */}
                        <td className="num">
                          {row.late_count > 0 ? (
                            <span className="badge bg-rose-50 text-xs text-rose-700">
                              <Clock className="h-2.5 w-2.5" /> {row.late_count} Siswa
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>

                        {/* Status Terbit */}
                        <td>
                          {row.is_all_published ? (
                            <Badge tone="emerald">
                              <CheckCircle2 className="h-3 w-3" /> Seluruhnya Dipublikasikan
                            </Badge>
                          ) : row.published_count > 0 ? (
                            <Badge tone="indigo">
                              Sebagian ({row.published_count}/{row.total_attempts})
                            </Badge>
                          ) : (
                            <Badge tone="slate">Belum Dipublikasikan</Badge>
                          )}
                        </td>

                        {/* Aksi */}
                        <td className="whitespace-nowrap text-right">
                          {row.is_all_published ? (
                            <span className="text-xs text-emerald-700 font-medium">
                              Telah Terbit di Siswa
                            </span>
                          ) : row.can_publish ? (
                            <button
                              type="button"
                              onClick={() => setConfirmPublishClass(row)}
                              className="btn btn-primary py-1 text-xs"
                            >
                              <Send className="h-3 w-3" /> Publikasikan Kelas Ini
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">
                              {row.unreviewed_essay_count > 0 ? 'Selesaikan Koreksi Esai' : 'Belum Ada Jawaban'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Publikasi Kelas */}
      <Modal
        open={!!confirmPublishClass}
        title={`Publikasikan Hasil Kelas ${confirmPublishClass?.class_name ?? ''}?`}
        size="md"
        onClose={() => setConfirmPublishClass(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setConfirmPublishClass(null)}
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isPublishing}
              onClick={handleExecutePublishClass}
              className="btn btn-primary"
            >
              {isPublishing ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />} Ya, Publikasikan Nilai
            </button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-slate-700">
          <p>
            Tindakan ini akan mempublikasikan nilai akhir untuk <strong>{confirmPublishClass?.total_attempts} siswa</strong> di kelas <strong>{confirmPublishClass?.class_name}</strong>.
          </p>
          <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900">
            <p className="font-semibold flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> Siswa akan dapat melihat:
            </p>
            <ul className="mt-1 list-disc list-inside space-y-0.5">
              <li>Nilai akhir resmi ujian.</li>
              <li>Status kelulusan koreksi esai guru.</li>
            </ul>
          </div>
          <p className="text-xs text-slate-500">
            Kewenangan mutlak publikasi nilai berada pada Guru (D-50). Administrator sekolah dilarang mengubah skor atau menerbitkan nilai.
          </p>
        </div>
      </Modal>
    </>
  );
}

export default function PublikasiPage() {
  return (
    <TeacherLayout>
      <Suspense fallback={<LoadingState rows={8} />}>
        <PublikasiContent />
      </Suspense>
    </TeacherLayout>
  );
}
