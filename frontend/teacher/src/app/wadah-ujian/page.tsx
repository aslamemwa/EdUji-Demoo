'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Archive, Eye, Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api-client';
import { buildQuery, formatWitaDate, getErrorMessage } from '@/lib/utils';
import { TeacherLayout } from '@/components/layout/teacher-layout';
import { Alert, Badge, EmptyState, ErrorState, LoadingState, Modal, PageHeader, Spinner } from '@/components/ui/states';
import type { Exam, Subject } from '@/types';

function itemCount(exam: Exam): number | null {
  if (typeof exam.question_count === 'number') return exam.question_count;
  const items = exam.items ?? exam.questions;
  return Array.isArray(items) ? items.length : null;
}

function WadahUjianContent() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ variant: 'success' | 'error'; text: string } | null>(null);
  const [toDelete, setToDelete] = useState<Exam | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    api.get<Subject[]>('/subjects').then((res) => setSubjects(res?.data ?? [])).catch(() => setSubjects([]));
  }, []);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const qs = buildQuery({ subject_id: subjectId, is_archived: showArchived ? 'true' : undefined });
      const res = await api.get<Exam[]>(`/exams${qs}`);
      setExams(res?.data ?? []);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat daftar wadah ujian.'));
    } finally {
      setIsLoading(false);
    }
  }, [subjectId, showArchived]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      await api.delete<unknown>(`/exams/${toDelete.id}`);
      setNotice({ variant: 'success', text: `Wadah ujian "${toDelete.title}" dihapus.` });
      load();
    } catch (err) {
      setNotice({
        variant: 'error',
        text: `${getErrorMessage(err, 'Wadah ujian gagal dihapus.')} Ujian yang sudah memiliki pengerjaan siswa hanya dapat diarsipkan (D-53).`,
      });
    } finally {
      setIsDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <>
      <PageHeader
        code="W09"
        title="Wadah Ujian"
        description="Paket ujian yang disiapkan Guru. Pembukaan akses kelas dilakukan Admin di Kontrol Akses (W11)."
        actions={
          <Link href="/wadah-ujian/buat" className="btn primary">
            <Plus className="h-4 w-4" /> Buat Wadah Ujian
          </Link>
        }
      />

      {notice && <Alert variant={notice.variant} className="mb-4" onClose={() => setNotice(null)}>{notice.text}</Alert>}

      <div className="card mb-4 flex flex-wrap items-center gap-3 p-4">
        <select className="input max-w-xs" value={subjectId} onChange={(e) => setSubjectId(e.target.value)} aria-label="Filter mapel">
          <option value="">Semua mapel</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
          Tampilkan arsip
        </label>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : isLoading ? (
        <LoadingState />
      ) : exams.length === 0 ? (
        <EmptyState
          title={showArchived ? 'Belum ada wadah ujian yang diarsipkan.' : 'Belum ada wadah ujian.'}
          action={
            !showArchived && (
              <Link href="/wadah-ujian/buat" className="btn primary">
                <Plus className="h-4 w-4" /> Buat Wadah Ujian
              </Link>
            )
          }
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Judul</th>
                <th>Mapel</th>
                <th>Soal</th>
                <th>Dibuat</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {exams.map((exam) => {
                const count = itemCount(exam);
                return (
                  <tr key={exam.id}>
                    <td className="font-medium text-slate-900">{exam.title}</td>
                    <td>{exam.subject_name ?? '-'}</td>
                    <td className="num">{count ?? '-'}</td>
                    <td className="text-xs text-slate-500">{formatWitaDate(exam.created_at)}</td>
                    <td>{exam.is_archived ? <Badge><Archive className="h-3 w-3" /> Diarsipkan</Badge> : <Badge tone="emerald">Aktif</Badge>}</td>
                    <td className="whitespace-nowrap text-right">
                      <Link href={`/wadah-ujian/${exam.id}`} className="btn ghost py-1 text-xs">
                        <Eye className="h-4 w-4" /> Detail
                      </Link>
                      <button
                        type="button"
                        className="btn ghost py-1 text-xs text-rose-600"
                        onClick={() => setToDelete(exam)}
                      >
                        <Trash2 className="h-4 w-4" /> Hapus
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={!!toDelete}
        title="Hapus wadah ujian?"
        size="sm"
        onClose={() => setToDelete(null)}
        footer={
          <>
            <button className="btn secondary" onClick={() => setToDelete(null)}>
              Batal
            </button>
            <button className="btn danger" onClick={confirmDelete} disabled={isDeleting}>
              {isDeleting ? <Spinner /> : <Trash2 className="h-4 w-4" />} Hapus Permanen
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Penghapusan permanen hanya diizinkan bila belum ada pengerjaan siswa. Bila sudah ada, arsipkan ujian dari halaman detail (D-53).
        </p>
        {toDelete && <p className="mt-3 font-medium text-slate-800">{toDelete.title}</p>}
      </Modal>
    </>
  );
}

export default function WadahUjianPage() {
  return (
    <TeacherLayout>
      <WadahUjianContent />
    </TeacherLayout>
  );
}
