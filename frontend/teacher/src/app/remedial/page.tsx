'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Filter,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import { api } from '@/lib/api-client';
import {
  formatWita,
  getErrorMessage,
  remedialStatusLabel,
  witaLocalInputToIso,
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
  RemedialGrant,
  RemedialPayload,
  RemedialStatus,
  Student,
} from '@/types';

function RemedialContent() {
  const [grants, setGrants] = useState<RemedialGrant[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [classes, setClasses] = useState<ClassGroup[]>([]);

  // Filter
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<RemedialStatus | ''>('');
  const [searchStudent, setSearchStudent] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ variant: 'success' | 'error' | 'warning'; text: string } | null>(null);

  // Modal Terbitkan Izin Remedial Baru
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createClassId, setCreateClassId] = useState('');
  const [studentsInClass, setStudentsInClass] = useState<Student[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [createStudentId, setCreateStudentId] = useState('');
  const [createExamId, setCreateExamId] = useState('');
  const [createMaxAttempts, setCreateMaxAttempts] = useState('2');
  const [createValidUntil, setCreateValidUntil] = useState('');
  const [createAllowOffHours, setCreateAllowOffHours] = useState(false);
  const [createNote, setCreateNote] = useState('');
  const [isSubmittingGrant, setIsSubmittingGrant] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Modal Cabut Izin
  const [grantToRevoke, setGrantToRevoke] = useState<RemedialGrant | null>(null);
  const [revokeNote, setRevokeNote] = useState('');
  const [isRevoking, setIsRevoking] = useState(false);

  // Muat data referensi
  useEffect(() => {
    Promise.all([api.get<Exam[]>('/exams'), api.get<ClassGroup[]>('/classes')])
      .then(([examRes, classRes]) => {
        setExams((examRes?.data ?? []).filter((e) => !e.is_archived));
        setClasses([...(classRes?.data ?? [])].sort((a, b) => a.name.localeCompare(b.name)));
      })
      .catch((err) => {
        setError(getErrorMessage(err, 'Gagal memuat filter referensi.'));
      });
  }, []);

  // Muat daftar izin remedial
  const loadGrants = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (selectedExamId) params.append('exam_id', selectedExamId);
      if (selectedStatus) params.append('status', selectedStatus);

      const res = await api.get<RemedialGrant[]>(`/remedial-grants?${params.toString()}`);
      setGrants(res?.data ?? []);
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal memuat daftar izin remedial.'));
    } finally {
      setIsLoading(false);
    }
  }, [selectedExamId, selectedStatus]);

  useEffect(() => {
    loadGrants();
  }, [loadGrants]);

  // Muat siswa saat kelas dipilih pada modal buat remedial
  useEffect(() => {
    if (!createClassId) {
      setStudentsInClass([]);
      setCreateStudentId('');
      return;
    }
    setIsLoadingStudents(true);
    api
      .get<Student[]>(`/admin/students?class_group_id=${createClassId}`)
      .then((res) => {
        setStudentsInClass(res?.data ?? []);
      })
      .catch(() => {
        setStudentsInClass([]);
      })
      .finally(() => {
        setIsLoadingStudents(false);
      });
  }, [createClassId]);

  // Eksekusi buat izin remedial baru
  const handleCreateGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    if (!createStudentId || !createExamId) {
      setCreateError('Pilih siswa dan wadah ujian.');
      return;
    }

    const maxAtt = Number(createMaxAttempts);
    if (!Number.isInteger(maxAtt) || maxAtt < 2) {
      setCreateError('Batas percobaan maksimal remedial minimal 2 (percobaan kedua).');
      return;
    }

    const isoDate = createValidUntil ? witaLocalInputToIso(createValidUntil) : undefined;

    const payload: RemedialPayload = {
      exam_id: createExamId,
      student_id: createStudentId,
      max_attempts: maxAtt,
      valid_until: isoDate,
      allow_off_hours: createAllowOffHours,
      note: createNote.trim() || undefined,
    };

    setIsSubmittingGrant(true);
    try {
      await api.post('/remedial-grants', payload);
      setNotice({ variant: 'success', text: 'Izin remedial berhasil diterbitkan kepada siswa.' });
      setIsCreateOpen(false);
      // Reset form
      setCreateClassId('');
      setCreateStudentId('');
      setCreateExamId('');
      setCreateValidUntil('');
      setCreateAllowOffHours(false);
      setCreateNote('');
      loadGrants();
    } catch (err) {
      setCreateError(getErrorMessage(err, 'Gagal menerbitkan izin remedial.'));
    } finally {
      setIsSubmittingGrant(false);
    }
  };

  // Eksekusi cabut izin remedial
  const handleRevokeGrant = async () => {
    if (!grantToRevoke) return;
    setIsRevoking(true);
    try {
      await api.patch(`/remedial-grants/${grantToRevoke.id}/revoke`, {
        note: revokeNote.trim() || 'Dicabut oleh guru.',
      });
      setNotice({ variant: 'success', text: 'Izin remedial siswa berhasil dicabut.' });
      setGrantToRevoke(null);
      setRevokeNote('');
      loadGrants();
    } catch (err) {
      setNotice({ variant: 'error', text: getErrorMessage(err, 'Gagal mencabut izin remedial.') });
    } finally {
      setIsRevoking(false);
    }
  };

  // Filter pencarian klien berdasarkan nama siswa / NIS
  const filteredGrants = grants.filter((g) => {
    if (!searchStudent.trim()) return true;
    const term = searchStudent.toLowerCase();
    return (
      (g.student_name && g.student_name.toLowerCase().includes(term)) ||
      (g.student_nis && g.student_nis.toLowerCase().includes(term))
    );
  });

  return (
    <>
      <PageHeader
        code="W18"
        title="Pengelolaan Izin Remedial"
        description="Kewenangan penuh Guru: memberikan dan mencabut izin remedial ujian sebelum digunakan siswa tanpa persetujuan Admin (D-40)."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadGrants}
              disabled={isLoading}
              className="btn btn-secondary"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} /> Segarkan
            </button>
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="btn btn-primary"
            >
              <Plus className="h-4 w-4" /> Beri Izin Remedial
            </button>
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
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            className="input pl-9"
            placeholder="Cari nama siswa atau NIS..."
            value={searchStudent}
            onChange={(e) => setSearchStudent(e.target.value)}
          />
        </div>

        <div>
          <select
            className="input"
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            aria-label="Filter Ujian"
          >
            <option value="">Semua Wadah Ujian</option>
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            className="input"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as RemedialStatus | '')}
            aria-label="Filter Status"
          >
            <option value="">Semua Status Izin</option>
            <option value="ACTIVE">Izin Aktif</option>
            <option value="USED">Sudah Digunakan</option>
            <option value="REVOKED">Dicabut</option>
            <option value="EXPIRED">Kedaluwarsa</option>
          </select>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={loadGrants} />
      ) : isLoading ? (
        <LoadingState rows={8} />
      ) : filteredGrants.length === 0 ? (
        <EmptyState
          title="Belum ada izin remedial yang terdaftar."
          description="Guru dapat memberikan izin remedial kepada siswa yang membutuhkan perbaikan nilai."
          action={
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="btn btn-primary"
            >
              <Plus className="h-4 w-4" /> Beri Izin Remedial Pertama
            </button>
          }
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Siswa (Roster)</th>
                <th>Wadah Ujian</th>
                <th>Percobaan Tambahan</th>
                <th>Berlaku Sampai (WITA)</th>
                <th>Luar Jam Sekolah</th>
                <th>Status Izin</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredGrants.map((grant) => {
                const isActive = grant.status === 'ACTIVE';

                return (
                  <tr key={grant.id}>
                    <td>
                      <div>
                        <p className="font-semibold text-slate-900">{grant.student_name ?? '-'}</p>
                        <p className="text-xs text-slate-500">NIS: {grant.student_nis ?? '-'}</p>
                      </div>
                    </td>
                    <td className="font-medium text-slate-800">{grant.exam_title ?? '-'}</td>
                    <td className="num">Maks. {grant.max_attempts} Percobaan</td>
                    <td className="text-xs text-slate-600">
                      {grant.valid_until ? formatWita(grant.valid_until) : 'Akhir Hari Sekolah'}
                    </td>
                    <td>
                      {grant.allow_off_hours ? (
                        <span className="badge bg-purple-50 text-xs text-purple-700">
                          Termasuk Luar Jam
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">Jam Sekolah</span>
                      )}
                    </td>
                    <td>
                      {grant.status === 'ACTIVE' && (
                        <Badge tone="emerald">
                          <CheckCircle2 className="h-3 w-3" /> Izin Aktif
                        </Badge>
                      )}
                      {grant.status === 'USED' && (
                        <Badge tone="indigo">Sudah Digunakan</Badge>
                      )}
                      {grant.status === 'REVOKED' && (
                        <Badge tone="rose">
                          <XCircle className="h-3 w-3" /> Dicabut
                        </Badge>
                      )}
                      {grant.status === 'EXPIRED' && (
                        <Badge tone="slate">
                          <Clock className="h-3 w-3" /> Kedaluwarsa
                        </Badge>
                      )}
                    </td>
                    <td className="whitespace-nowrap text-right">
                      {isActive ? (
                        <button
                          type="button"
                          onClick={() => setGrantToRevoke(grant)}
                          className="btn btn-ghost py-1 text-xs text-rose-600 hover:bg-rose-50"
                        >
                          Cabut Izin
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Tidak ada aksi</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            Izin remedial memungkinkan siswa mengerjakan ujian kembali untuk perbaikan nilai. Administrator sekolah hanya memantau tanpa hak menerbitkan atau mencabut (D-40).
          </div>
        </div>
      )}

      {/* Modal Terbitkan Izin Remedial */}
      <Modal
        open={isCreateOpen}
        title="Beri Izin Remedial Siswa (W18)"
        size="md"
        onClose={() => setIsCreateOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsCreateOpen(false)}
            >
              Batal
            </button>
            <button
              type="submit"
              form="create-grant-form"
              disabled={isSubmittingGrant}
              className="btn btn-primary"
            >
              {isSubmittingGrant ? <Spinner className="h-4 w-4" /> : <Plus className="h-4 w-4" />} Terbitkan Izin
            </button>
          </>
        }
      >
        <form id="create-grant-form" onSubmit={handleCreateGrant} className="space-y-4">
          {createError && <Alert variant="error">{createError}</Alert>}

          {/* Langkah 1: Pilih Kelas */}
          <div>
            <label className="label">1. Pilih Rombel Kelas</label>
            <select
              className="input"
              value={createClassId}
              onChange={(e) => setCreateClassId(e.target.value)}
              required
            >
              <option value="">— Pilih Rombel Kelas —</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Langkah 2: Pilih Siswa dari Roster */}
          <div>
            <label className="label">2. Pilih Siswa Penerima Remedial</label>
            <select
              className="input"
              disabled={!createClassId || isLoadingStudents}
              value={createStudentId}
              onChange={(e) => setCreateStudentId(e.target.value)}
              required
            >
              <option value="">
                {isLoadingStudents
                  ? 'Memuat siswa kelas...'
                  : !createClassId
                  ? '— Pilih kelas terlebih dahulu —'
                  : '— Pilih Siswa —'}
              </option>
              {studentsInClass.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name} (NIS: {s.student_id})
                </option>
              ))}
            </select>
          </div>

          {/* Langkah 3: Pilih Wadah Ujian */}
          <div>
            <label className="label">3. Pilih Wadah Ujian</label>
            <select
              className="input"
              value={createExamId}
              onChange={(e) => setCreateExamId(e.target.value)}
              required
            >
              <option value="">— Pilih Ujian —</option>
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title} ({ex.subject_name ?? 'Mapel'})
                </option>
              ))}
            </select>
          </div>

          {/* Langkah 4: Batas Percobaan & Waktu */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Maks. Percobaan (Default 2)</label>
              <input
                type="number"
                min={2}
                max={5}
                className="input num"
                value={createMaxAttempts}
                onChange={(e) => setCreateMaxAttempts(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Berlaku Sampai (WITA, Opsional)</label>
              <input
                type="datetime-local"
                className="input"
                value={createValidUntil}
                onChange={(e) => setCreateValidUntil(e.target.value)}
              />
            </div>
          </div>

          {/* Opsi Luar Jam Sekolah */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <label className="flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                className="mt-1"
                checked={createAllowOffHours}
                onChange={(e) => setCreateAllowOffHours(e.target.checked)}
              />
              <div>
                <span className="font-semibold">Izinkan Pengerjaan di Luar Jam Sekolah</span>
                <p className="text-xs text-slate-500">
                  Mengizinkan siswa memulai remedial meskipun sesi operasional harian sekolah telah dikunci.
                </p>
              </div>
            </label>
          </div>

          {/* Catatan Guru */}
          <div>
            <label className="label">Catatan Izin (Opsional)</label>
            <input
              type="text"
              className="input"
              placeholder="Contoh: Remedial KD 3.1 Operasi Hitung"
              value={createNote}
              onChange={(e) => setCreateNote(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      {/* Modal Cabut Izin Remedial */}
      <Modal
        open={!!grantToRevoke}
        title="Cabut Izin Remedial Siswa?"
        size="sm"
        onClose={() => setGrantToRevoke(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setGrantToRevoke(null)}
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isRevoking}
              onClick={handleRevokeGrant}
              className="btn btn-danger"
            >
              {isRevoking ? <Spinner className="h-4 w-4" /> : 'Cabut Izin'}
            </button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-slate-700">
          <p>
            Apakah Anda yakin ingin mencabut izin remedial untuk siswa <strong>{grantToRevoke?.student_name}</strong> pada ujian <strong>{grantToRevoke?.exam_title}</strong>?
          </p>
          <div>
            <label className="label">Alasan Pencabutan (Opsional)</label>
            <input
              type="text"
              className="input"
              placeholder="Contoh: Siswa telah menyelesaikan tugas pengganti..."
              value={revokeNote}
              onChange={(e) => setRevokeNote(e.target.value)}
            />
          </div>
          <p className="text-xs text-slate-500">
            Izin yang dicabut tidak dapat digunakan kembali oleh siswa.
          </p>
        </div>
      </Modal>
    </>
  );
}

export default function RemedialPage() {
  return (
    <TeacherLayout>
      <Suspense fallback={<LoadingState rows={8} />}>
        <RemedialContent />
      </Suspense>
    </TeacherLayout>
  );
}
