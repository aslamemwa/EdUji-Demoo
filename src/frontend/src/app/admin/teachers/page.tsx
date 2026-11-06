'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { MasterDataTabs } from '@/components/admin/master-data-tabs';
import { Search, UserPlus, CheckCircle, Loader2 } from 'lucide-react';
import { masterDataService } from '@/lib/api/services/master-data.service';

interface TeacherItem {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
}

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherItem | null>(null);

  // Form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchTeachers = async () => {
    setIsLoading(true);
    try {
      const data = await masterDataService.getTeachers();
      const mapped = data.map((t: any) => ({
        id: t.id || t.userId,
        name: t.fullName || t.name,
        email: t.email,
        isActive: t.isActive ?? true,
      }));
      setTeachers(mapped);
    } catch (err) {
      console.error('Failed to fetch teachers:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const filteredTeachers = teachers.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await masterDataService.createTeacher({
        fullName: newName.trim(),
        email: newEmail.trim(),
      });
      await fetchTeachers();
      setIsAddModalOpen(false);
      setNewName('');
      setNewEmail('');
      showToast(`Akun guru ${newName.trim()} berhasil dibuat.${res.temporaryPassword ? ` Sandi sementara: ${res.temporaryPassword}` : ''}`);
    } catch (err: any) {
      console.error('Add teacher error:', err);
      showToast(err.response?.data?.message || 'Gagal menambahkan guru.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    if (!selectedTeacher) return;
    try {
      const res = await masterDataService.resetTeacherPassword(selectedTeacher.id);
      setIsResetModalOpen(false);
      showToast(`Kata sandi baru untuk ${selectedTeacher.name}: ${res.temporaryPassword}. Sesi aktif dicabut.`);
    } catch (err: any) {
      console.error('Reset password error:', err);
      showToast(err.response?.data?.message || 'Gagal mereset kata sandi.');
    }
  };

  const handleToggleActive = async () => {
    if (!selectedTeacher) return;
    const nextActive = !selectedTeacher.isActive;
    try {
      await masterDataService.updateTeacher(selectedTeacher.id, { isActive: nextActive });
      setTeachers(
        teachers.map((t) =>
          t.id === selectedTeacher.id ? { ...t, isActive: nextActive } : t
        )
      );
      setIsDeactivateModalOpen(false);
      showToast(
        nextActive
          ? `Akun ${selectedTeacher.name} telah diaktifkan kembali.`
          : `Akun ${selectedTeacher.name} dinonaktifkan. Data bank soal dan riwayat koreksi tetap aman (OQ-24).`
      );
    } catch (err: any) {
      console.error('Toggle active error:', err);
      showToast(err.response?.data?.message || 'Gagal mengubah status aktif.');
    }
  };

  return (
    <AppShell initialRole="admin" currentPath="/admin/teachers">
      <div className="space-y-4">
        {/* Toast Notifikasi */}
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[8px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Page Header (H.head W19) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="wf">W19</span>
              <span className="sample">SIMULASI</span>
            </div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Data Master Sekolah
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Kelola akun guru, roster siswa 8 kelas (3A–6B), dan mata pelajaran
            </p>
          </div>
        </div>

        {/* Master Data Sub-Navigation Tabs */}
        <MasterDataTabs activeTab="teachers" />

        {/* Action Row & Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
          <div className="relative flex-1 max-w-xs w-full sm:w-auto">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau email guru…"
              className="w-full pl-8 pr-3 py-1.5 text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <span className="meta hidden lg:inline">
              Akun baru dibuat dengan kata sandi sementara yang wajib diganti saat login pertama (R-07).
            </span>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="btn primary shrink-0 w-full sm:w-auto justify-center"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ Tambah Akun Guru</span>
            </button>
          </div>
        </div>

        {/* Tabel Data Staf Guru (Sentence Case Headers) */}
        <DataTable
          headers={['Nama Guru', 'Email', 'Status', 'Aksi']}
          isEmpty={filteredTeachers.length === 0}
          emptyMessage="Belum ada data guru yang cocok dengan pencarian."
        >
          {filteredTeachers.map((t) => (
            <tr key={t.id} className="hover:bg-[#F8FAFC] transition-colors border-b border-[#F1F5F9]">
              <td className="px-3.5 py-3 font-semibold text-[#0D1526]">{t.name}</td>
              <td className="px-3.5 py-3 font-mono text-[13px] text-[#334155]">{t.email}</td>
              <td className="px-3.5 py-3">
                <StatusBadge
                  tone={t.isActive ? 'positive' : 'neutral'}
                  label={t.isActive ? 'Aktif' : 'Nonaktif'}
                />
              </td>
              <td className="px-3.5 py-3">
                <div className="td-acts">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTeacher(t);
                      setIsResetModalOpen(true);
                    }}
                    className="btn ghost text-[12px] h-[30px] px-2.5"
                  >
                    Reset Sandi
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTeacher(t);
                      setIsDeactivateModalOpen(true);
                    }}
                    className="btn ghost text-[12px] h-[30px] px-2.5"
                  >
                    {t.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>

        {/* Modal Tambah Akun Guru Baru */}
        <ModalDialog
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Tambah Akun Guru Baru"
          actions={
            <>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="btn"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleAddTeacher}
                className="btn primary"
              >
                Simpan Akun Guru
              </button>
            </>
          }
        >
          <form onSubmit={handleAddTeacher} className="space-y-3">
            <div>
              <label className="f" htmlFor="tg-name">
                Nama Lengkap
              </label>
              <input
                id="tg-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama lengkap beserta gelar…"
                className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-[6px] text-[13px] focus:outline-none focus:border-[#0D1526]"
                required
              />
            </div>
            <div>
              <label className="f" htmlFor="tg-email">
                Email / Identitas Login
              </label>
              <input
                id="tg-email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="guru@example.test"
                className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-[6px] text-[13px] focus:outline-none focus:border-[#0D1526]"
                required
              />
            </div>
            <p className="meta mt-1">
              Kata sandi sementara dibuat oleh sistem. Guru wajib menggantinya pada saat login pertama (W02).
            </p>
          </form>
        </ModalDialog>

        {/* Modal Reset Kata Sandi Guru */}
        <ModalDialog
          isOpen={isResetModalOpen}
          onClose={() => setIsResetModalOpen(false)}
          title="Reset Kata Sandi Guru?"
          actions={
            <>
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="btn"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleResetPassword}
                className="btn danger"
              >
                Reset Kata Sandi
              </button>
            </>
          }
        >
          <div className="space-y-2 text-[13px] text-[#334155]">
            <p>
              Kata sandi sementara baru akan diterbitkan untuk <b>{selectedTeacher?.name}</b> dan seluruh sesi aktif guru ini akan segera dicabut.
            </p>
            <p className="meta">
              Guru wajib memasukkan kata sandi baru pada saat masuk kembali (W02).
            </p>
          </div>
        </ModalDialog>

        {/* Modal Nonaktifkan / Aktifkan Akun Guru */}
        <ModalDialog
          isOpen={isDeactivateModalOpen}
          onClose={() => setIsDeactivateModalOpen(false)}
          title={selectedTeacher?.isActive ? 'Nonaktifkan Akun Guru?' : 'Aktifkan Akun Guru?'}
          actions={
            <>
              <button
                type="button"
                onClick={() => setIsDeactivateModalOpen(false)}
                className="btn"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleToggleActive}
                className={selectedTeacher?.isActive ? 'btn danger' : 'btn primary'}
              >
                {selectedTeacher?.isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
              </button>
            </>
          }
        >
          <div className="space-y-2 text-[13px] text-[#334155]">
            <p>
              {selectedTeacher?.isActive
                ? `Sesi aktif guru ini (${selectedTeacher?.name}) akan dicabut dan akun tidak dapat digunakan masuk hingga diaktifkan kembali.`
                : `Akun guru (${selectedTeacher?.name}) akan diaktifkan kembali sehingga dapat masuk ke Portal Guru.`}
            </p>
            <p className="meta">
              Data bank soal dan riwayat pemeriksaan jawaban tetap terjaga aman dan utuh (OQ-24).
            </p>
          </div>
        </ModalDialog>
      </div>
    </AppShell>
  );
}
