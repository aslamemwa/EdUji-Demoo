'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowLeft, ArrowUp, Info, Save, Search, X } from 'lucide-react';
import { api } from '@/lib/api-client';
import { QUESTION_TYPE_LABELS, formatScore, getErrorMessage, sumWeights } from '@/lib/utils';
import { TeacherLayout } from '@/components/layout/teacher-layout';
import { Alert, Badge, ErrorState, LoadingState, PageHeader, Spinner } from '@/components/ui/states';
import type { ClassGroup, Exam, Question, Subject } from '@/types';

function BuatWadahContent() {
  const router = useRouter();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [bank, setBank] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [classIds, setClassIds] = useState<string[]>([]);
  const [selected, setSelected] = useState<Question[]>([]);
  const [bankSearch, setBankSearch] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMaster = () => {
    setIsLoading(true);
    setLoadError(null);
    Promise.all([api.get<Subject[]>('/subjects'), api.get<ClassGroup[]>('/classes')])
      .then(([s, c]) => {
        setSubjects((s?.data ?? []).filter((x) => x.is_active));
        setClasses([...(c?.data ?? [])].sort((a, b) => a.name.localeCompare(b.name)));
      })
      .catch((err) => setLoadError(getErrorMessage(err, 'Gagal memuat data master.')))
      .finally(() => setIsLoading(false));
  };

  useEffect(loadMaster, []);

  useEffect(() => {
    setSelected([]);
    if (!subjectId) {
      setBank([]);
      return;
    }
    api
      .get<Question[]>(`/questions?subject_id=${subjectId}`)
      .then((res) => setBank(res?.data ?? []))
      .catch(() => setBank([]));
  }, [subjectId]);

  const selectedIds = useMemo(() => new Set(selected.map((q) => q.id)), [selected]);
  const filteredBank = bank.filter(
    (q) => !selectedIds.has(q.id) && (!bankSearch.trim() || q.content.toLowerCase().includes(bankSearch.trim().toLowerCase())),
  );

  const toggleClass = (id: string) => {
    setClassIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const move = (index: number, delta: number) => {
    setSelected((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subjectId) {
      setError('Judul dan mata pelajaran wajib diisi.');
      return;
    }
    if (classIds.length === 0 || selected.length === 0) {
      setError('Pilih minimal satu kelas target dan satu soal.');
      return;
    }
    setError(null);
    setIsSaving(true);

    let examId: string | undefined;
    const failures: string[] = [];
    try {
      const created = await api.post<Exam>('/exams', { title: title.trim(), subject_id: subjectId });
      examId = created?.data?.id;
      if (!examId) throw { message: 'Respons server tidak memuat ID ujian.' };
    } catch (err) {
      setError(getErrorMessage(err, 'Wadah ujian belum tersimpan.'));
      setIsSaving(false);
      return;
    }

    try {
      await api.post(`/exams/${examId}/questions/batch`, { question_ids: selected.map((q) => q.id) });
    } catch (err) {
      failures.push(`Soal: ${getErrorMessage(err)}`);
    }

    const accessResults = await Promise.allSettled(
      classIds.map((classId) => api.post('/exam-access', { exam_id: examId, class_group_id: classId })),
    );
    accessResults.forEach((r, i) => {
      if (r.status === 'rejected') {
        const name = classes.find((c) => c.id === classIds[i])?.name ?? classIds[i];
        failures.push(`Kelas ${name}: ${getErrorMessage(r.reason)}`);
      }
    });

    setIsSaving(false);
    const query = failures.length ? `?warn=${encodeURIComponent(failures.join(' | '))}` : '?created=1';
    router.push(`/wadah-ujian/${examId}${query}`);
  };

  if (loadError) return <ErrorState message={loadError} onRetry={loadMaster} />;
  if (isLoading) return <LoadingState rows={6} />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {error && <Alert variant="error" onClose={() => setError(null)}>{error}</Alert>}

      <div className="card space-y-4 p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="title" className="label">Judul</label>
            <input id="title" maxLength={200} className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Contoh: Penilaian Harian IPAS Siklus Air" />
          </div>
          <div>
            <label htmlFor="subject" className="label">Mata pelajaran</label>
            <select id="subject" className="input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">— Pilih mata pelajaran —</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <span className="label">Kelas target</span>
          <div className="flex flex-wrap gap-2">
            {classes.map((c) => (
              <label
                key={c.id}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                  classIds.includes(c.id)
                    ? 'border-[#0D1526] bg-[#0D1526] text-white font-semibold'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={classIds.includes(c.id)}
                  onChange={() => toggleClass(c.id)}
                />
                {c.name}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 font-semibold text-slate-900">Ambil dari Bank Soal</h2>
          {!subjectId ? (
            <p className="text-sm text-slate-500">Pilih mata pelajaran terlebih dahulu.</p>
          ) : (
            <>
              <div className="relative mb-3">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input className="input pl-9" placeholder="Cari soal…" value={bankSearch} onChange={(e) => setBankSearch(e.target.value)} />
              </div>
              <div className="max-h-96 space-y-2 overflow-y-auto">
                {filteredBank.length === 0 && (
                  <p className="text-sm text-slate-500">
                    Tidak ada soal tersedia.{' '}
                    <Link href="/bank-soal/buat" className="text-slate-900 font-semibold underline">
                      Buat soal baru
                    </Link>
                    .
                  </p>
                )}
                {filteredBank.map((q) => (
                  <button
                    type="button"
                    key={q.id}
                    onClick={() => setSelected((prev) => [...prev, q])}
                    className="w-full rounded-lg border border-slate-200 p-3 text-left text-sm transition-colors hover:border-slate-400 hover:bg-slate-50"
                  >
                    <div className="mb-1 flex gap-2">
                      <Badge tone="indigo">{QUESTION_TYPE_LABELS[q.question_type]}</Badge>
                      <Badge>bobot {formatScore(q.weight)}</Badge>
                    </div>
                    <p className="line-clamp-2 text-slate-700">{q.content}</p>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="card p-5">
          <h2 className="mb-1 font-semibold text-slate-900">Susunan soal ({selected.length})</h2>
          <p className="mb-3 text-xs text-slate-500">Total bobot: <span className="num font-medium">{formatScore(sumWeights(selected))}</span></p>
          {selected.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada soal dipilih.</p>
          ) : (
            <ol className="space-y-2">
              {selected.map((q, i) => (
                <li key={q.id} className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm">
                  <span className="num w-6 font-semibold text-slate-500">{i + 1}.</span>
                  <p className="line-clamp-2 flex-1 text-slate-700">{q.content}</p>
                  <div className="flex gap-1">
                    <button type="button" aria-label="Naikkan" onClick={() => move(i, -1)} className="text-slate-400 hover:text-slate-700"><ArrowUp className="h-4 w-4" /></button>
                    <button type="button" aria-label="Turunkan" onClick={() => move(i, 1)} className="text-slate-400 hover:text-slate-700"><ArrowDown className="h-4 w-4" /></button>
                    <button type="button" aria-label="Lepas" onClick={() => setSelected((prev) => prev.filter((x) => x.id !== q.id))} className="text-slate-400 hover:text-rose-600"><X className="h-4 w-4" /></button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <Alert variant="info">
        <span className="inline-flex items-center gap-1 font-semibold"><Info className="h-4 w-4" /> Menyimpan wadah ujian TIDAK membuka akses siswa.</span>
        <br />Status awal tiap kelas: <strong>Belum Dibuka</strong>. Hanya Admin yang membuka akses melalui Kontrol Akses (D-32, D-40).
      </Alert>

      <div className="flex justify-end gap-2.5 pt-2">
        <Link href="/wadah-ujian" className="btn secondary">
          Batal
        </Link>
        <button type="submit" className="btn primary" disabled={isSaving}>
          {isSaving ? <Spinner /> : <Save className="h-4 w-4" />} Simpan Wadah Ujian
        </button>
      </div>
    </form>
  );
}

export default function BuatWadahPage() {
  return (
    <TeacherLayout>
      <PageHeader
        code="W10"
        title="Buat Wadah Ujian"
        description="Isi judul, pilih kelas target, lalu susun soal dari Bank Soal"
        actions={
          <Link href="/wadah-ujian" className="btn secondary">
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>
        }
      />
      <BuatWadahContent />
    </TeacherLayout>
  );
}
