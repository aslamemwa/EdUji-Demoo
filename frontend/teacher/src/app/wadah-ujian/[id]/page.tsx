'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Edit2,
  Info,
  Plus,
  Search,
  Trash2,
  Unlock,
} from 'lucide-react';
import { api } from '@/lib/api-client';
import {
  ACCESS_STATUS_LABELS,
  QUESTION_TYPE_LABELS,
  formatScore,
  formatWitaDate,
  getErrorMessage,
  sumWeights,
} from '@/lib/utils';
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
import type {
  ClassGroup,
  Exam,
  ExamClassAccess,
  ExamItem,
  Question,
  QuestionType,
} from '@/types';

function DetailWadahContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const examId = String(params?.id ?? '');

  const [exam, setExam] = useState<Exam | null>(null);
  const [accessList, setAccessList] = useState<ExamClassAccess[]>([]);
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [bankQuestions, setBankQuestions] = useState<Question[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ variant: 'success' | 'error' | 'warning'; text: string } | null>(
    searchParams.get('created')
      ? { variant: 'success', text: 'Wadah ujian baru berhasil disimpan.' }
      : searchParams.get('warn')
      ? { variant: 'warning', text: decodeURIComponent(searchParams.get('warn')!) }
      : null,
  );

  // Modal tambah soal dari bank
  const [isAddQuestionOpen, setIsAddQuestionOpen] = useState(false);
  const [bankSearch, setBankSearch] = useState('');
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);

  // Modal tambah rombel sasaran
  const [isAddClassOpen, setIsAddClassOpen] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [isAddingClass, setIsAddingClass] = useState(false);

  // Modal edit judul
  const [isEditTitleOpen, setIsEditTitleOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [isSavingTitle, setIsSavingTitle] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [examRes, accessRes, classRes] = await Promise.all([
        api.get<Exam>(`/exams/${examId}`),
        api.get<ExamClassAccess[]>(`/exam-access?exam_id=${examId}`),
        api.get<ClassGroup[]>('/classes'),
      ]);

      const examData = examRes?.data ?? null;
      setExam(examData);
      setAccessList(accessRes?.data ?? []);
      setClasses(classRes?.data ?? []);

      // Ambil bank soal untuk subjek ujian ini
      if (examData?.subject_id) {
        const qRes = await api.get<Question[]>(`/questions?subject_id=${examData.subject_id}`);
        setBankQuestions(qRes?.data ?? []);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat rincian wadah ujian.'));
    } finally {
      setIsLoading(false);
    }
  }, [examId]);

  useEffect(() => {
    if (examId) loadData();
  }, [examId, loadData]);

  // Butir soal ujian
  const items: ExamItem[] = [...(exam?.items ?? exam?.questions ?? [])].sort(
    (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0),
  );

  const existingQuestionIds = new Set(items.map((i) => i.question_id));
  const availableBankQuestions = bankQuestions.filter(
    (q) =>
      !existingQuestionIds.has(q.id) &&
      (!bankSearch.trim() || q.content.toLowerCase().includes(bankSearch.trim().toLowerCase())),
  );

  const existingClassIds = new Set(accessList.map((a) => a.class_group_id));
  const availableClasses = classes.filter((c) => !existingClassIds.has(c.id));

  // Pindahkan urutan soal
  const handleMoveItem = async (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;

    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);

    const payload = {
      items: reordered.map((item, i) => ({
        question_id: item.question_id,
        display_order: i + 1,
      })),
    };

    try {
      await api.patch(`/exams/${examId}/questions/reorder`, payload);
      setNotice({ variant: 'success', text: 'Urutan butir soal berhasil diperbarui.' });
      loadData();
    } catch (err) {
      setNotice({ variant: 'error', text: getErrorMessage(err, 'Gagal memperbarui urutan soal.') });
    }
  };

  // Lepas soal dari ujian
  const handleRemoveQuestion = async (questionId: string) => {
    if (!confirm('Lepas butir soal ini dari wadah ujian? (Butir soal tetap tersimpan di Bank Soal)')) return;
    try {
      await api.delete(`/exams/${examId}/questions/${questionId}`);
      setNotice({ variant: 'success', text: 'Butir soal dilepas dari wadah ujian.' });
      loadData();
    } catch (err) {
      setNotice({ variant: 'error', text: getErrorMessage(err, 'Gagal melepas soal.') });
    }
  };

  // Tambah soal dari bank
  const handleAddQuestionToExam = async (questionId: string) => {
    setIsAddingQuestion(true);
    try {
      await api.post(`/exams/${examId}/questions`, {
        question_id: questionId,
        display_order: items.length + 1,
      });
      setNotice({ variant: 'success', text: 'Butir soal ditambahkan ke ujian.' });
      setIsAddQuestionOpen(false);
      loadData();
    } catch (err) {
      setNotice({ variant: 'error', text: getErrorMessage(err, 'Gagal menambahkan butir soal.') });
    } finally {
      setIsAddingQuestion(false);
    }
  };

  // Tambah rombel sasaran
  const handleAddClassAccess = async () => {
    if (!selectedClassId) return;
    setIsAddingClass(true);
    try {
      await api.post('/exam-access', {
        exam_id: examId,
        class_group_id: selectedClassId,
      });
      setNotice({ variant: 'success', text: 'Rombel sasaran berhasil ditautkan dengan status awal Belum Dibuka.' });
      setIsAddClassOpen(false);
      setSelectedClassId('');
      loadData();
    } catch (err) {
      setNotice({ variant: 'error', text: getErrorMessage(err, 'Gagal menautkan rombel.') });
    } finally {
      setIsAddingClass(false);
    }
  };

  // Toggle arsip ujian (D-53)
  const handleToggleArchive = async () => {
    if (!exam) return;
    const willArchive = !exam.is_archived;
    const confirmText = willArchive
      ? 'Arsipkan wadah ujian ini? Ujian yang diarsipkan tidak tampil di daftar aktif siswa/guru (D-53).'
      : 'Buka kembali arsip wadah ujian ini ke status aktif?';
    if (!confirm(confirmText)) return;

    try {
      await api.patch(`/exams/${examId}`, { is_archived: willArchive });
      setNotice({
        variant: 'success',
        text: willArchive ? 'Wadah ujian berhasil diarsipkan.' : 'Wadah ujian dikembalikan ke status aktif.',
      });
      loadData();
    } catch (err) {
      setNotice({ variant: 'error', text: getErrorMessage(err, 'Gagal mengubah status arsip.') });
    }
  };

  // Simpan judul baru
  const handleSaveTitle = async () => {
    if (!editTitle.trim()) return;
    setIsSavingTitle(true);
    try {
      await api.patch(`/exams/${examId}`, { title: editTitle.trim() });
      setNotice({ variant: 'success', text: 'Judul wadah ujian berhasil diperbarui.' });
      setIsEditTitleOpen(false);
      loadData();
    } catch (err) {
      setNotice({ variant: 'error', text: getErrorMessage(err, 'Gagal memperbarui judul.') });
    } finally {
      setIsSavingTitle(false);
    }
  };

  if (error) return <ErrorState message={error} onRetry={loadData} />;
  if (isLoading || !exam) return <LoadingState rows={8} />;

  return (
    <>
      <PageHeader
        code="W10"
        title={exam.title}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span>Mapel: <strong>{exam.subject_name ?? '-'}</strong></span>
            <span>·</span>
            <span>Dibuat: {formatWitaDate(exam.created_at)}</span>
            <span>·</span>
            {exam.is_archived ? (
              <Badge><Archive className="h-3 w-3" /> Diarsipkan</Badge>
            ) : (
              <Badge tone="emerald"><CheckCircle2 className="h-3 w-3" /> Aktif</Badge>
            )}
          </span>
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href="/wadah-ujian" className="btn btn-secondary">
              <ArrowLeft className="h-4 w-4" /> Kembali
            </Link>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEditTitle(exam.title);
                setIsEditTitleOpen(true);
              }}
            >
              <Edit2 className="h-4 w-4" /> Ubah Judul
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleToggleArchive}
            >
              <Archive className="h-4 w-4" />
              {exam.is_archived ? 'Buka Arsip' : 'Arsipkan (D-53)'}
            </button>
            <Link href={`/pemantauan?exam_id=${exam.id}`} className="btn btn-primary">
              <Unlock className="h-4 w-4" /> Pantau / Hasil Ujian
            </Link>
          </div>
        }
      />

      {notice && (
        <Alert variant={notice.variant} className="mb-5" onClose={() => setNotice(null)}>
          {notice.text}
        </Alert>
      )}

      {/* Grid: Susunan Soal & Kelas Sasaran */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Kolom Kiri: Susunan Soal (2 Kolom) */}
        <div className="space-y-4 lg:col-span-2">
          <div className="card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Susunan Butir Soal ({items.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Total bobot akumulasi: <span className="num font-semibold text-slate-800">{formatScore(sumWeights(items))}</span>
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary text-xs"
                onClick={() => setIsAddQuestionOpen(true)}
              >
                <Plus className="h-4 w-4" /> Tambah Soal dari Bank
              </button>
            </div>

            {items.length === 0 ? (
              <EmptyState
                title="Belum ada soal pada wadah ujian ini."
                description="Tambahkan butir soal dari bank soal mata pelajaran ini."
                action={
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setIsAddQuestionOpen(true)}
                  >
                    <Plus className="h-4 w-4" /> Tambah Soal
                  </button>
                }
              />
            ) : (
              <ol className="divide-y divide-slate-100">
                {items.map((item, index) => {
                  const q = item.question;
                  const type = (q?.question_type ?? item.question_type) as QuestionType | undefined;
                  const weight = item.weight ?? q?.weight;
                  const content = q?.content ?? item.content ?? '(Konten soal)';

                  return (
                    <li key={item.id ?? item.question_id} className="flex items-start gap-3 py-3">
                      <span className="num flex h-7 w-7 shrink-0 items-center justify-center rounded bg-slate-100 text-xs font-semibold text-slate-600">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          {type && <Badge tone="indigo">{QUESTION_TYPE_LABELS[type]}</Badge>}
                          <Badge>Bobot: {formatScore(weight)}</Badge>
                          {q?.id && (
                            <Link
                              href={`/bank-soal/${q.id}`}
                              className="text-xs text-emerald-700 underline hover:text-emerald-800"
                            >
                              Lihat di Bank Soal
                            </Link>
                          )}
                        </div>
                        <p className="line-clamp-2 text-sm text-slate-700">{content}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => handleMoveItem(index, -1)}
                          title="Naikkan urutan"
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={index === items.length - 1}
                          onClick={() => handleMoveItem(index, 1)}
                          title="Turunkan urutan"
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestion(item.question_id)}
                          title="Lepas soal dari ujian"
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>

        {/* Kolom Kanan: Status Akses Rombel Kelas (1 Kolom) */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-base font-semibold text-slate-900">Kelas Target</h2>
              {availableClasses.length > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary py-1 text-xs"
                  onClick={() => setIsAddClassOpen(true)}
                >
                  <Plus className="h-3 w-3" /> Tautkan Kelas
                </button>
              )}
            </div>

            {accessList.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada kelas yang ditautkan ke ujian ini.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {accessList.map((acc) => {
                  const statusLabel = ACCESS_STATUS_LABELS[acc.access_status] ?? acc.access_status;
                  const isOpen = acc.access_status === 'OPEN';
                  const isClosed = acc.access_status === 'ACCESS_CLOSED' || acc.access_status === 'COMPLETED';

                  return (
                    <li key={acc.id} className="flex items-center justify-between py-2 text-sm">
                      <span className="font-medium text-slate-800">{acc.class_name ?? 'Rombel'}</span>
                      <div className="flex items-center gap-1.5">
                        {isOpen ? (
                          <Badge tone="emerald">{statusLabel}</Badge>
                        ) : isClosed ? (
                          <Badge tone="rose">{statusLabel}</Badge>
                        ) : (
                          <Badge tone="slate">{statusLabel}</Badge>
                        )}
                        {acc.override_status && (
                          <span className="badge bg-amber-50 text-[10px] text-amber-700">
                            {acc.override_status}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-4 rounded-lg bg-amber-50/70 p-3 text-xs text-amber-900">
              <p className="flex items-center gap-1 font-semibold">
                <Info className="h-3.5 w-3.5" /> Pembukaan Akses oleh Admin (D-32)
              </p>
              <p className="mt-1 text-amber-800">
                Status awal kelas adalah <em>Belum Dibuka</em>. Wewenang membuka akses ujian harian dan override manual berada pada Administrator di layar W11.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Tambah Soal dari Bank Soal */}
      <Modal
        open={isAddQuestionOpen}
        title="Pilih Butir Soal dari Bank Soal"
        size="lg"
        onClose={() => setIsAddQuestionOpen(false)}
        footer={
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setIsAddQuestionOpen(false)}
          >
            Tutup
          </button>
        }
      >
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              className="input pl-9 text-sm"
              placeholder="Cari konten soal..."
              value={bankSearch}
              onChange={(e) => setBankSearch(e.target.value)}
            />
          </div>

          {availableBankQuestions.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Tidak ada butir soal baru yang tersedia untuk mata pelajaran ini.
            </p>
          ) : (
            <div className="max-h-80 space-y-2 overflow-y-auto">
              {availableBankQuestions.map((q) => (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex gap-2">
                      <Badge tone="indigo">{QUESTION_TYPE_LABELS[q.question_type]}</Badge>
                      <Badge>Bobot: {formatScore(q.weight)}</Badge>
                    </div>
                    <p className="line-clamp-2 text-xs text-slate-700">{q.content}</p>
                  </div>
                  <button
                    type="button"
                    disabled={isAddingQuestion}
                    onClick={() => handleAddQuestionToExam(q.id)}
                    className="btn btn-primary shrink-0 py-1 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Pasang
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Modal Tautkan Kelas Sasaran */}
      <Modal
        open={isAddClassOpen}
        title="Tautkan Rombel Kelas Sasaran"
        size="sm"
        onClose={() => setIsAddClassOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsAddClassOpen(false)}
            >
              Batal
            </button>
            <button
              type="button"
              disabled={!selectedClassId || isAddingClass}
              onClick={handleAddClassAccess}
              className="btn btn-primary"
            >
              {isAddingClass ? <Spinner /> : <Plus className="h-4 w-4" />} Tautkan
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="label">Pilih Rombel (3A s.d. 6B per D-70)</label>
          <select
            className="input"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
          >
            <option value="">— Pilih Rombel —</option>
            {availableClasses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500">
            Rombel yang baru ditautkan otomatis berstatus <strong>Belum Dibuka (NOT_OPEN)</strong>.
          </p>
        </div>
      </Modal>

      {/* Modal Ubah Judul */}
      <Modal
        open={isEditTitleOpen}
        title="Ubah Judul Wadah Ujian"
        size="sm"
        onClose={() => setIsEditTitleOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsEditTitleOpen(false)}
            >
              Batal
            </button>
            <button
              type="button"
              disabled={!editTitle.trim() || isSavingTitle}
              onClick={handleSaveTitle}
              className="btn btn-primary"
            >
              {isSavingTitle ? <Spinner /> : 'Simpan'}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="label">Judul Ujian Baru</label>
          <input
            type="text"
            className="input"
            maxLength={200}
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
          />
        </div>
      </Modal>
    </>
  );
}

export default function DetailWadahPage() {
  return (
    <TeacherLayout>
      <Suspense fallback={<LoadingState rows={8} />}>
        <DetailWadahContent />
      </Suspense>
    </TeacherLayout>
  );
}
