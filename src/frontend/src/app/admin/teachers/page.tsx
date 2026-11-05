'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { MasterDataTabs } from '@/components/admin/master-data-tabs';
import { UserPlus, Search, KeyRound, UserX, CheckCircle } from 'lucide-react';

interface TeacherItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  isActive: boolean;
}

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<TeacherItem[]>([
    {
      id: 't1',
      name: 'Ustadz Ahmad Fauzi, S.Pd.',
      email: 'ahmad.fauzi@alfarih.sch.id',
      subject: 'Matematika',
      isActive: true,
    },
    {
      id: 't2',
      name: 'Ustadzah Siti Nurhaliza, S.Si.',
      email: 'siti.nurhaliza@alfarih.sch.id',
      subject: 'IPAS (IPA & IPS)',
      isActive: true,
    },
    {
      id: 't3',
      name: 'Ustadz Muhammad Ilham, Lc.',
      email: 'muhammad.ilham@alfarih.sch.id',
      subject: 'Bahasa Arab & PAI',
      isActive: true,
    },
    {
      id: 't4',
      name: 'Ustadzah Rahmawati, S.Pd.',
      email: 'rahmawati@alfarih.sch.id',
      subject: 'Bahasa Indonesia',
      isActive: false,
    },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherItem | null>(null);

  // Form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newSubject, setNewSubject] = useState('Matematika');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredTeachers = teachers.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddTeacher = () => {
    if (!newName.trim() || !newEmail.trim()) return;
    const newTeacher: TeacherItem = {
      id: `t${Date.now()}`,
      name: newName.trim(),
      email: newEmail.trim(),
      subject: newSubject,
      isActive: true,
    };
    setTeachers([newTeacher, ...teachers]);
    setIsAddModalOpen(false);
    setNewName('');
    setNewEmail('');
    showToast(`Akun guru ${newTeacher.name} berhasil ditambahkan dengan kata sandi sementara.`);
  };

  const handleToggleActive = () => {
    if (!selectedTeacher) return;
    setTeachers(
      teachers.map((t) =>
        t.id === selectedTeacher.id ? { ...t, isActive: !t.isActive } : t
      )
    );
    setIsDeactivateModalOpen(false);
    showToast(`Status akun ${selectedTeacher.name} berhasil diperbarui.`);
  };

  const handleResetPassword = () => {
    if (!selectedTeacher) return;
    setIsResetModalOpen(false);
    showToast(`Kata sandi sementara baru untuk ${selectedTeacher.name} telah diterbitkan.`);
  };

  return (
    <AppShell initialRole="admin" currentPath="/admin/classes">
      <div className="space-y-6">
        {/* Toast Notifikasi */}
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[8px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#64748B] mb-1 font-medium">
              <Link href="/admin/dashboard" className="hover:text-[#0D1526]">EdUji</Link>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A]">Data Guru (W03)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Manajemen Staf Guru
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Kelola akun pengajar, penerbitan kata sandi sementara, dan hak akses pembuatan soal.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] transition-colors self-start sm:self-auto cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-white" />
            <span>+ Tambah Akun Guru</span>
          </button>
        </div>

        {/* Master Data Sub-Navigation Tabs */}
        <MasterDataTabs activeTab="teachers" />

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-[8px] border border-[#E3E8F0]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, email, atau mata pelajaran…"
              className="w-full pl-9 pr-3.5 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] focus:ring-1 focus:ring-[#0D1526]"
            />
          </div>

          <div className="text-[12.5px] text-[#64748B] font-medium self-center">
            Total: <span className="font-mono font-bold text-[#0D1526]">{filteredTeachers.length}</span> staf guru terdaftar
          </div>
        </div>

        {/* Tabel Data Guru */}
        <DataTable
          headers={['NAMA GURU', 'EMAIL LOGIN', 'MATA PELAJARAN', 'STATUS', 'AKSI']}
          isEmpty={filteredTeachers.length === 0}
          emptyMessage="Tidak ada data guru yang cocok dengan pencarian."
        >
          {filteredTeachers.map((t) => (
            <tr key={t.id} className="hover:bg-[#F8FAFC] transition-colors">
              <td className="px-3.5 py-3 font-semibold text-[#0D1526]">{t.name}</td>
              <td className="px-3.5 py-3 font-mono text-[13px] text-[#334155]">{t.email}</td>
              <td className="px-3.5 py-3 text-[#475569]">{t.subject}</td>
              <td className="px-3.5 py-3">
                <StatusBadge
                  tone={t.isActive ? 'positive' : 'neutral'}
                  label={t.isActive ? 'Aktif' : 'Nonaktif'}
                />
              </td>
              <td className="px-3.5 py-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTeacher(t);
                      setIsResetModalOpen(true);
                    }}
                    className="text-[12.5px] font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    Reset Sandi
                  </button>
                  <span className="text-[#CBD5E1]">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTeacher(t);
                      setIsDeactivateModalOpen(true);
                    }}
                    className={`text-[12.5px] font-medium cursor-pointer ${
                      t.isActive ? 'text-[#B91C1C] hover:underline' : 'text-[#15803D] hover:underline'
                    }`}
                  >
                    {t.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>

        {/* Modal Tambah Guru Baru */}
        <ModalDialog
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Tambah Akun Guru Baru"
          actions={
            <>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] text-[13px] font-medium text-[#475569] hover:bg-[#F1F5F9]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleAddTeacher}
                className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
              >
                Simpan Akun Guru
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1">
                Nama Lengkap &amp; Gelar
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="mis. Ustadz Abdullah Syakir, S.Pd.I."
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-[6px] text-[13.5px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1">
                Email / Identitas Login
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="nama.guru@alfarih.sch.id"
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-[6px] text-[13.5px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1">
                Mata Pelajaran Utama
              </label>
              <select
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-[6px] text-[13.5px] focus:outline-none focus:border-[#0D1526] bg-white"
              >
                <option value="Matematika">Matematika</option>
                <option value="IPAS (IPA & IPS)">IPAS (IPA &amp; IPS)</option>
                <option value="Bahasa Arab & PAI">Bahasa Arab &amp; PAI</option>
                <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                <option value="Pendidikan Pancasila">Pendidikan Pancasila</option>
                <option value="Bahasa Inggris">Bahasa Inggris</option>
              </select>
            </div>

            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] text-[12px] text-[#64748B]">
              Kata sandi sementara otomatis diterbitkan oleh sistem. Guru wajib menggantinya saat pertama kali masuk ke aplikasi (kepatuhan alur W02).
            </div>
          </div>
        </ModalDialog>

        {/* Modal Reset Sandi */}
        <ModalDialog
          isOpen={isResetModalOpen}
          onClose={() => setIsResetModalOpen(false)}
          title="Reset Kata Sandi Guru?"
          actions={
            <>
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] text-[13px] font-medium text-[#475569] hover:bg-[#F1F5F9]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleResetPassword}
                className="px-4 py-1.5 rounded-[6px] bg-[#B91C1C] text-white text-[13px] font-semibold hover:bg-[#991B1B]"
              >
                Reset Kata Sandi
              </button>
            </>
          }
        >
          <div className="flex items-start gap-3">
            <KeyRound className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
            <p className="text-[13px] text-[#334155]">
              Kata sandi sementara baru akan diterbitkan untuk <b>{selectedTeacher?.name}</b>. Seluruh sesi login aktif guru ini akan dicabut seketika demi keamanan akun.
            </p>
          </div>
        </ModalDialog>

        {/* Modal Nonaktifkan Akun */}
        <ModalDialog
          isOpen={isDeactivateModalOpen}
          onClose={() => setIsDeactivateModalOpen(false)}
          title={selectedTeacher?.isActive ? 'Nonaktifkan Akun Guru?' : 'Aktifkan Akun Guru?'}
          actions={
            <>
              <button
                type="button"
                onClick={() => setIsDeactivateModalOpen(false)}
                className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] text-[13px] font-medium text-[#475569] hover:bg-[#F1F5F9]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleToggleActive}
                className={`px-4 py-1.5 rounded-[6px] text-white text-[13px] font-semibold ${
                  selectedTeacher?.isActive
                    ? 'bg-[#B91C1C] hover:bg-[#991B1B]'
                    : 'bg-[#15803D] hover:bg-[#166534]'
                }`}
              >
                {selectedTeacher?.isActive ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
              </button>
            </>
          }
        >
          <div className="flex items-start gap-3">
            <UserX className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
            <p className="text-[13px] text-[#334155]">
              {selectedTeacher?.isActive
                ? `Akun ${selectedTeacher?.name} tidak akan dapat login ke sistem. Riwayat bank soal dan jadwal ujian yang pernah dibuatnya tetap aman tersimpan di database.`
                : `Akun ${selectedTeacher?.name} akan diaktifkan kembali dan dapat masuk menggunakan kata sandi sebelumnya.`}
            </p>
          </div>
        </ModalDialog>
      </div>
    </AppShell>
  );
}
