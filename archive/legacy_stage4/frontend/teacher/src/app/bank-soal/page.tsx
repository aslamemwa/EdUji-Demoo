'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '@/lib/api-client';
import { QUESTION_TYPE_LABELS, buildQuery, formatScore, getErrorMessage } from '@/lib/utils';
import { TeacherLayout } from '@/components/layout/teacher-layout';
import { Alert, Badge, EmptyState, ErrorState, LoadingState, Modal, PageHeader, Spinner } from '@/components/ui/states';
import type { Question, QuestionType, Subject } from '@/types';

function truncate(text: string, max = 90): string {
  const plain = text.replace(/\s+/g, ' ').trim();
  return plain.length > max ? `${plain.slice(0, max)}…` : plain;
}

function BankSoalContent() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState('');
  const [questionType, setQuestionType] = useState<QuestionType | ''>('');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [includeInactive, setIncludeInactive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ variant: 'success' | 'error'; text: string } | null>(null);
  const [toDelete, setToDelete] = useState<Question | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    api.get<Subject[]>('/subjects').then((res) => setSubjects(res?.data ?? [])).catch(() => setSubjects([]));
  }, []);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const qs = buildQuery({
        subject_id: subjectId,
        question_type: questionType,
        search: appliedSearch,
        include_inactive: includeInactive ? 'true' : undefined,
      });
      const res = await api.get<Question[]>(`/questions${qs}`);
      setQuestions(res?.data ?? []);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat bank soal.'));
    } finally {
      setIsLoading(false);
    }
  }, [subjectId, questionType, appliedSearch, includeInactive]);

  useEffect(() => {
    load();
  }, [load]);

  const hasFilter = !!(subjectId || questionType || appliedSearch);

  const resetFilter = () => {
    setSubjectId('');
    setQuestionType('');
    setSearch('');
    setAppliedSearch('');
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      const res = await api.delete<unknown>(`/questions/${toDelete.id}`);
      setNotice({ variant: 'success', text: res?.message || 'Butir soal berhasil dihapus.' });
      setToDelete(null);
      load();
    } catch (err) {
      setNotice({ variant: 'error', text: getErrorMessage(err, 'Butir soal gagal dihapus.') });
      setToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        code="W06"
        title="Bank Soal"
        description="Repositori soal lintas mata pelajaran yang dapat dipakai ulang"
        actions={
          <Link href="/bank-soal/buat" className="btn primary">
            <Plus className="h-4 w-4" /> Buat Soal
          </Link>
        }
      />

      {notice && <Alert variant={notice.variant} className="mb-4" onClose={() => setNotice(null)}>{notice.text}</Alert>}

      <div className="card mb-4 grid gap-3 p-4 md:grid-cols-4">
        <form
          className="relative md:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            setAppliedSearch(search.trim());
          }}
        >
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input className="input pl-9" placeholder="Cari teks soal atau kunci… (Enter)" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <select className="input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)} aria-label="Filter mata pelajaran">
          <option value="">Semua mapel</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className="input" value={questionType} onChange={(e) => setQuestionType(e.target.value as QuestionType | '')} aria-label="Filter tipe soal">
          <option value="">Semua tipe</option>
          {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((t) => <option key={t} value={t}>{QUESTION_TYPE_LABELS[t]}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-600 md:col-span-4">
          <input type="checkbox" checked={includeInactive} onChange={(e) => setIncludeInactive(e.target.checked)} />
          Tampilkan soal nonaktif
        </label>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : isLoading ? (
        <LoadingState />
      ) : questions.length === 0 ? (
        hasFilter ? (
          <EmptyState title="Tidak ada soal yang cocok dengan filter." action={<button className="btn btn-secondary" onClick={resetFilter}>Hapus Filter</button>} />
        ) : (
          <EmptyState
            title="Bank soal masih kosong. Buat soal pertama."
            action={
              <Link href="/bank-soal/buat" className="btn primary">
                <Plus className="h-4 w-4" /> Buat Soal
              </Link>
            }
          />
        )
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Soal (cuplikan)</th>
                <th>Tipe</th>
                <th>Mapel</th>
                <th>Bobot</th>
                <th>Pembuat</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {questions.map((q) => (
                <tr key={q.id}>
                  <td className="max-w-md">
                    <span className="text-slate-900">{truncate(q.content)}</span>
                    {!q.is_active && <span className="ml-2"><Badge tone="rose">Nonaktif</Badge></span>}
                  </td>
                  <td><Badge tone="indigo">{QUESTION_TYPE_LABELS[q.question_type]}</Badge></td>
                  <td>{q.subject_name ?? '-'}</td>
                  <td className="num">{formatScore(q.weight)}</td>
                  <td className="text-xs text-slate-500">{q.creator_name ?? '-'}</td>
                  <td className="whitespace-nowrap text-right">
                    <Link href={`/bank-soal/${q.id}`} className="btn btn-ghost py-1 text-xs"><Eye className="h-4 w-4" /> Pratinjau / Edit</Link>
                    <button type="button" className="btn btn-ghost py-1 text-xs text-rose-600" onClick={() => setToDelete(q)}>
                      <Trash2 className="h-4 w-4" /> Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-4 py-3 text-xs text-slate-500">Menampilkan {questions.length} soal.</p>
        </div>
      )}

      <Modal
        open={!!toDelete}
        title="Hapus butir soal?"
        onClose={() => setToDelete(null)}
        size="sm"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setToDelete(null)}>Batal</button>
            <button className="btn btn-danger" onClick={confirmDelete} disabled={isDeleting}>
              {isDeleting ? <Spinner /> : <Trash2 className="h-4 w-4" />} Hapus
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Soal yang belum dipakai ujian akan dihapus permanen. Soal yang sudah dipakai ujian akan dinonaktifkan agar riwayat tetap utuh.
        </p>
        {toDelete && <p className="mt-3 rounded bg-slate-50 p-3 text-sm text-slate-700">{truncate(toDelete.content, 160)}</p>}
      </Modal>
    </>
  );
}

export default function BankSoalPage() {
  return (
    <TeacherLayout>
      <BankSoalContent />
    </TeacherLayout>
  );
}
