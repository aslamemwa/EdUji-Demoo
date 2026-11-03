'use client';

import React, { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layout/admin-layout';
import { apiClient } from '@/lib/api-client';
import { Modal } from '@/components/ui/modal';
import { Subject } from '@/types';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Power,
} from 'lucide-react';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadSubjects = async () => {
    try {
      const res: any = await apiClient.get('/admin/subjects');
      if (res?.success) {
        setSubjects(res.data);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal memuat daftar mata pelajaran.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSubjects();
  }, []);

  const openCreateModal = () => {
    setIsEditMode(false);
    setSelectedSubject(null);
    setName('');
    setIsActive(true);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const openEditModal = (s: Subject) => {
    setIsEditMode(true);
    setSelectedSubject(s);
    setName(s.name);
    setIsActive(s.is_active);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (isEditMode && selectedSubject) {
        const res: any = await apiClient.patch(`/admin/subjects/${selectedSubject.id}`, {
          name: name.trim(),
          is_active: isActive,
        });
        if (res?.success) {
          setSuccessMessage(`Mata pelajaran ${name} berhasil diperbarui.`);
          setIsModalOpen(false);
          loadSubjects();
        }
      } else {
        const res: any = await apiClient.post('/admin/subjects', {
          name: name.trim(),
        });
        if (res?.success) {
          setSuccessMessage(`Mata pelajaran ${name} berhasil ditambahkan.`);
          setIsModalOpen(false);
          loadSubjects();
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal menyimpan mata pelajaran.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (s: Subject) => {
    try {
      const res: any = await apiClient.patch(`/admin/subjects/${s.id}`, {
        is_active: !s.is_active,
      });
      if (res?.success) {
        loadSubjects();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal mengubah status aktif mapel.');
    }
  };

  const handleDelete = async (s: Subject) => {
    if (!confirm(`Hapus mata pelajaran ${s.name}?`)) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res: any = await apiClient.delete(`/admin/subjects/${s.id}`);
      if (res?.success) {
        setSuccessMessage(`Mata pelajaran ${s.name} berhasil dihapus.`);
        loadSubjects();
      }
    } catch (err: any) {
      setErrorMessage(
        err?.message || 'Tidak dapat menghapus mapel yang telah berelasi dengan butir soal/ujian (SUBJECT_IN_USE).'
      );
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Mata Pelajaran</h1>
          <p className="text-sm text-slate-500 mt-1">
            Katalog mata pelajaran yang diselenggarakan pada CBT SDIT Al-Farih
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Mapel</span>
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

      {/* Subjects Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <BookOpen className="w-4 h-4 text-emerald-600" />
            <span>Daftar Mata Pelajaran ({subjects.length} Mapel)</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-6 py-3.5">Nama Mata Pelajaran</th>
                <th className="px-6 py-3.5 text-center">Status</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-xs text-slate-400">
                    Memuat data mata pelajaran...
                  </td>
                </tr>
              ) : subjects.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-xs text-slate-400">
                    Belum ada mata pelajaran terdaftar.
                  </td>
                </tr>
              ) : (
                subjects.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-xs border border-purple-200">
                        {s.name.substring(0, 2).toUpperCase()}
                      </div>
                      <span>{s.name}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {s.is_active ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                          Nonaktif
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => handleToggleStatus(s)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            s.is_active
                              ? 'text-emerald-600 hover:bg-emerald-50'
                              : 'text-slate-400 hover:bg-slate-100'
                          }`}
                          title={s.is_active ? 'Nonaktifkan Mapel' : 'Aktifkan Mapel'}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(s)}
                          className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                          title="Ubah Nama Mapel"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(s)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Hapus Mapel"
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

      {/* Modal Tambah / Edit Mapel */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditMode ? `Ubah Mapel ${selectedSubject?.name}` : 'Tambah Mata Pelajaran'}
        description="Mata pelajaran resmi kurikulum sekolah"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Mata Pelajaran
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Matematika, Bahasa Arab"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
            />
          </div>

          {isEditMode && (
            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="is_active_check"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
              />
              <label htmlFor="is_active_check" className="text-xs font-semibold text-slate-700">
                Mata Pelajaran Aktif untuk CBT
              </label>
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
                <span>Simpan Mapel</span>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
