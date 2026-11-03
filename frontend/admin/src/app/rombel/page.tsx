'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminLayout } from '@/components/layout/admin-layout';
import { apiClient } from '@/lib/api-client';
import { Modal } from '@/components/ui/modal';
import { ClassGroup } from '@/types';
import {
  GraduationCap,
  Plus,
  Edit2,
  Trash2,
  Users,
  Eye,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

export default function ClassGroupsPage() {
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedClass, setSelectedClass] = useState<ClassGroup | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [gradeLevel, setGradeLevel] = useState<number>(3);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadClasses = async () => {
    try {
      const res: any = await apiClient.get('/admin/classes');
      if (res?.success) {
        setClasses(res.data);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal memuat daftar rombel.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const openCreateModal = () => {
    setIsEditMode(false);
    setSelectedClass(null);
    setName('');
    setGradeLevel(3);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const openEditModal = (c: ClassGroup) => {
    setIsEditMode(true);
    setSelectedClass(c);
    setName(c.name);
    setGradeLevel(c.grade_level);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (isEditMode && selectedClass) {
        const res: any = await apiClient.patch(`/admin/classes/${selectedClass.id}`, {
          name: name.trim(),
        });
        if (res?.success) {
          setSuccessMessage(`Rombel ${name} berhasil diperbarui.`);
          setIsModalOpen(false);
          loadClasses();
        }
      } else {
        const res: any = await apiClient.post('/admin/classes', {
          name: name.trim(),
          grade_level: Number(gradeLevel),
        });
        if (res?.success) {
          setSuccessMessage(`Rombel ${name} berhasil ditambahkan.`);
          setIsModalOpen(false);
          loadClasses();
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal menyimpan rombel.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (c: ClassGroup) => {
    if (!confirm(`Hapus rombel ${c.name}? Tindakan ini tidak dapat dibatalkan.`)) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res: any = await apiClient.delete(`/admin/classes/${c.id}`);
      if (res?.success) {
        setSuccessMessage(`Rombel ${c.name} berhasil dihapus.`);
        loadClasses();
      }
    } catch (err: any) {
      // Handle CLASS_NOT_EMPTY
      setErrorMessage(
        err?.message || 'Tidak dapat menghapus rombel yang masih memiliki data siswa (CLASS_NOT_EMPTY).'
      );
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Rombongan Belajar (Rombel)</h1>
          <p className="text-sm text-slate-500 mt-1">
            Struktur baku 8 rombel SDIT Al-Farih: Kelas 3A s.d. 6B (D-70)
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Rombel</span>
        </button>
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

      {/* Classes Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <span>Daftar Rombel Aktif ({classes.length} Rombel)</span>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
            Tingkat 3 s.d. 6 Paralel A & B
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-6 py-3.5">Nama Rombel</th>
                <th className="px-6 py-3.5">Tingkat Kelas</th>
                <th className="px-6 py-3.5">Populasi Siswa</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-xs text-slate-400">
                    Memuat data rombel...
                  </td>
                </tr>
              ) : classes.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-xs text-slate-400">
                    Belum ada rombel kelas yang terdaftar.
                  </td>
                </tr>
              ) : (
                classes.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-black text-xs border border-emerald-200">
                        {c.name}
                      </div>
                      <span>Kelas {c.name}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">
                      Tingkat {c.grade_level} (SD)
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        <Users className="w-3.5 h-3.5 text-slate-500" />
                        {c.student_count ?? 0} Siswa
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/rombel/${c.id}`}
                          className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="Lihat Roster Siswa Rombel"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => openEditModal(c)}
                          className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                          title="Ubah Nama Rombel"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(c)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Hapus Rombel"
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
      </div>

      {/* Modal Tambah / Edit Rombel */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditMode ? `Ubah Rombel ${selectedClass?.name}` : 'Tambah Rombel Baru'}
        description="Struktur rombel resmi SDIT Al-Farih (Tingkat 1 s.d. 6)"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Rombel
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: 3A, 4B, 5A"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
            />
          </div>

          {!isEditMode && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tingkat Kelas
              </label>
              <select
                value={gradeLevel}
                onChange={(e) => setGradeLevel(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
              >
                <option value={3}>Kelas 3</option>
                <option value={4}>Kelas 4</option>
                <option value={5}>Kelas 5</option>
                <option value={6}>Kelas 6</option>
                <option value={1}>Kelas 1</option>
                <option value={2}>Kelas 2</option>
              </select>
            </div>
          )}

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors flex items-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>Simpan Rombel</span>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
