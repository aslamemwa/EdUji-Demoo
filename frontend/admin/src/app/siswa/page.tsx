'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AdminLayout } from '@/components/layout/admin-layout';
import { apiClient } from '@/lib/api-client';
import { Modal } from '@/components/ui/modal';
import { Student, ClassGroup } from '@/types';
import {
  Users,
  Plus,
  Upload,
  Copy,
  Check,
  Edit2,
  Trash2,
  Search,
  Filter,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  ArrowRightLeft,
} from 'lucide-react';

function StudentsRosterContent() {
  const searchParams = useSearchParams();
  const initialClassId = searchParams.get('class_id') || '';

  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Pagination
  const [selectedClassFilter, setSelectedClassFilter] = useState(initialClassId);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);

  // Modals
  const [isSingleModalOpen, setIsSingleModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [isCopyRosterModalOpen, setIsCopyRosterModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Selected student for edit
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Form states - Single create/edit
  const [formClassId, setFormClassId] = useState('');
  const [formStudentId, setFormStudentId] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [lastCreatedId, setLastCreatedId] = useState('');

  // Form states - Bulk
  const [bulkClassId, setBulkClassId] = useState('');
  const [bulkCsvText, setBulkCsvText] = useState('');

  // Form states - Copy Roster
  const [copySourceClassId, setCopySourceClassId] = useState('');
  const [copyTargetClassId, setCopyTargetClassId] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load Classes
  useEffect(() => {
    async function loadClasses() {
      try {
        const res: any = await apiClient.get('/classes');
        if (res?.success) {
          setClasses(res.data);
          if (res.data.length > 0 && !formClassId) {
            setFormClassId(res.data[0].id);
            setBulkClassId(res.data[0].id);
            setCopySourceClassId(res.data[0].id);
            setCopyTargetClassId(res.data[1]?.id || res.data[0].id);
          }
        }
      } catch {
        // Fallback
      }
    }
    loadClasses();
  }, [formClassId]);

  // Load Students with pagination and filters
  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '15');
      if (selectedClassFilter) params.append('class_group_id', selectedClassFilter);
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const res: any = await apiClient.get(`/admin/students?${params.toString()}`);
      if (res?.success) {
        const list = Array.isArray(res.data) ? res.data : [];
        setStudents(list);
        const total = res.pagination?.total ?? list.length;
        setTotalStudents(total);
        setTotalPages(res.pagination?.totalPages ?? Math.max(1, Math.ceil(total / 15)));
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal memuat data roster siswa.');
    } finally {
      setIsLoading(false);
    }
  }, [page, selectedClassFilter, searchQuery]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const handleCreateSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res: any = await apiClient.post('/admin/students', {
        student_id: formStudentId.trim(),
        class_group_id: formClassId,
        full_name: formFullName.trim(),
      });

      if (res?.success) {
        setLastCreatedId(res.data.student_id);
        setIsSingleModalOpen(false);
        setIsSuccessModalOpen(true);
        loadStudents();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal menambahkan siswa.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const payload: any = {
        full_name: formFullName.trim(),
      };
      if (!selectedStudent.attempt_count || selectedStudent.attempt_count === 0) {
        payload.class_group_id = formClassId;
      }

      const res: any = await apiClient.patch(`/admin/students/${selectedStudent.id}`, payload);
      if (res?.success) {
        setSuccessMessage(`Data siswa ${formFullName} berhasil diperbarui.`);
        setIsEditModalOpen(false);
        loadStudents();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal memperbarui data siswa.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const lines = bulkCsvText.split('\n');
      const studentList = [];

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        const parts = trimmed.split(',');
        if (parts.length >= 2) {
          studentList.push({
            student_id: parts[0].trim(),
            full_name: parts.slice(1).join(',').trim(),
          });
        }
      }

      if (studentList.length === 0) {
        throw new Error('Format CSV tidak valid. Gunakan format: student_id, Nama Lengkap per baris.');
      }

      const res: any = await apiClient.post('/admin/students/bulk', {
        class_group_id: bulkClassId,
        students: studentList,
      });

      if (res?.success) {
        const count = res.count ?? res.data?.length ?? studentList.length;
        setSuccessMessage(`Berhasil mengimpor ${count} siswa secara massal.`);
        setIsBulkModalOpen(false);
        setBulkCsvText('');
        loadStudents();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal mengimpor roster massal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyRoster = async (e: React.FormEvent) => {
    e.preventDefault();
    if (copySourceClassId === copyTargetClassId) {
      alert('Rombel asal dan rombel tujuan tidak boleh sama.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const sourceRes: any = await apiClient.get(`/classes/${copySourceClassId}`);
      const sourceStudents: Student[] = sourceRes?.data?.students || [];

      if (sourceStudents.length === 0) {
        throw new Error('Rombel asal tidak memiliki data siswa untuk disalin.');
      }

      const bulkPayload = sourceStudents.map((s) => ({
        student_id: s.student_id + '-PROMOTE',
        full_name: s.full_name,
      }));

      const res: any = await apiClient.post('/admin/students/bulk', {
        class_group_id: copyTargetClassId,
        students: bulkPayload,
      });

      if (res?.success) {
        setSuccessMessage(`Berhasil menyalin ${bulkPayload.length} siswa ke rombel baru.`);
        setIsCopyRosterModalOpen(false);
        loadStudents();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal menyalin roster antar-kelas.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteStudent = async (std: Student) => {
    const isHistorical = (std.attempt_count && std.attempt_count > 0);
    const confirmPrompt = isHistorical
      ? `Siswa ${std.full_name} memiliki riwayat ujian. Sistem akan menonaktifkan akun (Soft Delete D-62) tanpa menghapus rekaman ujian. Lanjutkan?`
      : `Hapus permanen siswa ${std.full_name} (Hard Delete D-62)?`;

    if (!confirm(confirmPrompt)) return;

    try {
      const res: any = await apiClient.delete(`/admin/students/${std.id}`);
      if (res?.success) {
        setSuccessMessage(res.message || `Siswa ${std.full_name} berhasil dihapus/dinonaktifkan.`);
        loadStudents();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal menghapus siswa.');
    }
  };

  const openEdit = (std: Student) => {
    setSelectedStudent(std);
    setFormFullName(std.full_name);
    setFormClassId(std.class_group_id);
    setFormStudentId(std.student_id);
    setErrorMessage(null);
    setIsEditModalOpen(true);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Roster Siswa Global</h1>
          <p className="text-sm text-slate-500 mt-1">
            Pengelolaan identitas siswa dengan SATU ID Permanen & Proteksi Riwayat Ujian (D-58 & D-62)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setCopySourceClassId(classes[0]?.id || '');
              setCopyTargetClassId(classes[1]?.id || classes[0]?.id || '');
              setIsCopyRosterModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-sm transition-colors"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-slate-500" />
            <span>Salin Roster Antar-Kelas (D-51)</span>
          </button>
          <button
            onClick={() => setIsBulkModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-sm transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            <span>Impor Massal (CSV)</span>
          </button>
          <button
            onClick={() => {
              setFormStudentId('STD-2026-' + Math.floor(1000 + Math.random() * 9000));
              setFormFullName('');
              setIsSingleModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Daftar Siswa Baru</span>
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-xs text-emerald-800 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-xs text-rose-800 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span className="font-medium">{errorMessage}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Cari berdasarkan nama siswa atau kode ID..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedClassFilter}
            onChange={(e) => {
              setSelectedClassFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          >
            <option value="">Semua Rombel (8 Kelas)</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                Kelas {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>Roster Siswa ({totalStudents} Siswa)</span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Halaman {page} dari {totalPages}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-6 py-3.5">Kode Siswa (NIS / SATU ID)</th>
                <th className="px-6 py-3.5">Nama Lengkap Siswa</th>
                <th className="px-6 py-3.5">Rombel Kelas</th>
                <th className="px-6 py-3.5 text-center">Status</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs text-slate-400">
                    Memuat data siswa...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs text-slate-400">
                    Tidak ditemukan data siswa yang sesuai filter.
                  </td>
                </tr>
              ) : (
                students.map((std) => (
                  <tr key={std.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-900 text-xs">
                      <span className="px-2.5 py-1 rounded bg-slate-100 border border-slate-200 inline-flex items-center gap-1.5">
                        {std.student_id}
                        <button
                          onClick={() => copyToClipboard(std.student_id)}
                          className="text-slate-400 hover:text-emerald-600"
                          title="Salin Kode Siswa"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {std.full_name}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-600">
                      Kelas {std.class_name || '-'}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {std.is_active ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          AKTIF
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                          NONAKTIF
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEdit(std)}
                          className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                          title="Sunting Data Siswa"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(std)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Hapus / Deaktivasi Siswa (D-62)"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination footer */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50">
          <div>
            Menampilkan {students.length} dari {totalStudents} siswa
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Sebelumnya
            </button>
            <span className="font-semibold text-slate-800">{page} / {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      {/* Modal 1: Tambah Siswa Tunggal (D-58) */}
      <Modal
        isOpen={isSingleModalOpen}
        onClose={() => setIsSingleModalOpen(false)}
        title="Daftar Siswa Baru (SATU ID Permanen D-58)"
        description="Siswa tidak memiliki password. Masuk CBT menggunakan ID & Nama."
      >
        <form onSubmit={handleCreateSingle} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Rombel Kelas
            </label>
            <select
              value={formClassId}
              onChange={(e) => setFormClassId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Kelas {c.name} (Tingkat {c.grade_level})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kode Permanen Siswa (NIS / SATU ID)
            </label>
            <input
              type="text"
              required
              value={formStudentId}
              onChange={(e) => setFormStudentId(e.target.value)}
              placeholder="Contoh: STD-2026-3A01"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Lengkap Siswa
            </label>
            <input
              type="text"
              required
              value={formFullName}
              onChange={(e) => setFormFullName(e.target.value)}
              placeholder="Contoh: Muhammad Husain Pratama"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsSingleModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Mendaftarkan...</span>
                </>
              ) : (
                <span>Simpan Siswa</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Edit Siswa (D-62 Proteksi Pindah Rombel) */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Sunting Identitas Siswa"
        description="Perubahan rombel dilindungi jika siswa memiliki riwayat ujian (D-62)"
      >
        <form onSubmit={handleEditStudent} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kode Permanen Siswa (ID)
            </label>
            <input
              type="text"
              disabled
              value={formStudentId}
              className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm font-mono text-slate-500 cursor-not-allowed"
            />
            <p className="text-[11px] text-slate-400 mt-1">SATU ID bersifat permanen dan tidak dapat diubah (D-58).</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Lengkap Siswa
            </label>
            <input
              type="text"
              required
              value={formFullName}
              onChange={(e) => setFormFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
              <span>Rombel Kelas</span>
              {selectedStudent && (selectedStudent.attempt_count && selectedStudent.attempt_count > 0) && (
                <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                  Terkunci (D-62 Riwayat Ujian)
                </span>
              )}
            </label>
            <select
              value={formClassId}
              disabled={!!(selectedStudent && selectedStudent.attempt_count && selectedStudent.attempt_count > 0)}
              onChange={(e) => setFormClassId(e.target.value)}
              className={`w-full px-3.5 py-2.5 border rounded-xl text-sm font-medium ${
                selectedStudent && (selectedStudent.attempt_count && selectedStudent.attempt_count > 0)
                  ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                  : 'bg-slate-50 text-slate-900 border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600'
              }`}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Kelas {c.name}
                </option>
              ))}
            </select>
            {selectedStudent && (selectedStudent.attempt_count && selectedStudent.attempt_count > 0) && (
              <p className="text-[11px] text-rose-600 mt-1 font-medium flex items-center gap-1">
                <ShieldAlert className="w-3 h-3" />
                Siswa telah mengikuti ujian. Pemindahan rombel dinonaktifkan demi integritas data akademik (D-62).
              </p>
            )}
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>Simpan Perubahan</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal 3: Success Code Copy (D-58) */}
      <Modal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        title="Pendaftaran Siswa Berhasil!"
        maxWidth="sm"
      >
        <div className="text-center py-2">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <Check className="w-6 h-6 stroke-[3]" />
          </div>
          <p className="text-xs text-slate-600 mb-4">
            SATU ID permanen siswa telah dibuat. Serahkan kode ini kepada siswa untuk login ujian CBT di aplikasi Android:
          </p>
          <div className="p-3 bg-slate-100 border border-slate-200 rounded-xl font-mono text-base font-bold text-slate-900 select-all mb-4">
            {lastCreatedId}
          </div>
          <button
            onClick={() => copyToClipboard(lastCreatedId)}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs shadow-sm flex items-center justify-center gap-2 transition-colors"
          >
            {copiedCode ? (
              <>
                <Check className="w-4 h-4" />
                <span>Kode Berhasil Disalin!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Salin Kode Permanen</span>
              </>
            )}
          </button>
        </div>
      </Modal>

      {/* Modal 4: Impor Massal CSV */}
      <Modal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        title="Impor Roster Siswa Massal"
        description="Format teks CSV: student_id, nama lengkap (satu baris per siswa)"
      >
        <form onSubmit={handleBulkImport} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Pilih Rombel Tujuan Impor
            </label>
            <select
              value={bulkClassId}
              onChange={(e) => setBulkClassId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Kelas {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Data Siswa (CSV Textarea)
            </label>
            <textarea
              rows={6}
              required
              value={bulkCsvText}
              onChange={(e) => setBulkCsvText(e.target.value)}
              placeholder={`STD-2026-3A01, Muhammad Husain\nSTD-2026-3A02, Fatimah Az-Zahra\nSTD-2026-3A03, Ahmad Baihaqi`}
              className="w-full p-3 font-mono text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsBulkModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Mengimpor...</span>
                </>
              ) : (
                <span>Mulai Impor Massal</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal 5: Salin Roster Antar-Kelas (D-51) */}
      <Modal
        isOpen={isCopyRosterModalOpen}
        onClose={() => setIsCopyRosterModalOpen(false)}
        title="Salin Roster Antar-Kelas (Kenaikan Kelas D-51)"
        description="Menyalin daftar nama siswa rombel tahun lalu ke rombel baru"
      >
        <form onSubmit={handleCopyRoster} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Rombel Asal (Sumber Data)
            </label>
            <select
              value={copySourceClassId}
              onChange={(e) => setCopySourceClassId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Kelas {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Rombel Tujuan (Kelas Baru)
            </label>
            <select
              value={copyTargetClassId}
              onChange={(e) => setCopyTargetClassId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Kelas {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCopyRosterModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Menyalin Roster...</span>
                </>
              ) : (
                <span>Salin Roster ke Kelas Baru</span>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}

export default function StudentsRosterPage() {
  return (
    <Suspense
      fallback={
        <AdminLayout>
          <div className="py-12 text-center text-xs text-slate-400">
            Memuat modul roster siswa...
          </div>
        </AdminLayout>
      }
    >
      <StudentsRosterContent />
    </Suspense>
  );
}
