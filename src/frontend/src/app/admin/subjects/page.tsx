'use client';

import React, { useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { MasterDataTabs } from '@/components/admin/master-data-tabs';
import { Plus, Search, CheckCircle } from 'lucide-react';

interface SubjectItem {
  id: string;
  name: string;
  questionCount: number;
  examCount: number;
  isActive: boolean;
}

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState<SubjectItem[]>([
    { id: 'sub1', name: 'Matematika', questionCount: 12, examCount: 2, isActive: true },
    { id: 'sub2', name: 'IPA', questionCount: 8, examCount: 1, isActive: true },
    { id: 'sub3', name: 'IPS', questionCount: 4, examCount: 0, isActive: true },
    { id: 'sub4', name: 'Bahasa Indonesia', questionCount: 10, examCount: 1, isActive: true },
    { id: 'sub5', name: 'Bahasa Arab', questionCount: 6, examCount: 1, isActive: true },
    { id: 'sub6', name: 'PAI & Budi Pekerti', questionCount: 5, examCount: 0, isActive: true },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<SubjectItem | null>(null);
  const [subjectNameInput, setSubjectNameInput] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredSubjects = subjects.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = subjectNameInput.trim();
    if (!trimmed) return;

    if (subjects.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      alert(`Mata pelajaran "${trimmed}" sudah terdaftar di sistem.`);
      return;
    }

    const newItem: SubjectItem = {
      id: `sub${Date.now()}`,
      name: trimmed,
      questionCount: 0,
      examCount: 0,
      isActive: true,
    };

    setSubjects([...subjects, newItem]);
    setIsAddModalOpen(false);
    setSubjectNameInput('');
    showToast(`Mata pelajaran "${trimmed}" berhasil ditambahkan.`);
  };

  const handleOpenEdit = (item: SubjectItem) => {
    setSelectedSubject(item);
    setSubjectNameInput(item.name);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject || !subjectNameInput.trim()) return;
    const trimmed = subjectNameInput.trim();

    setSubjects(
      subjects.map((s) =>
        s.id === selectedSubject.id ? { ...s, name: trimmed } : s
      )
    );
    setIsEditModalOpen(false);
    setSelectedSubject(null);
    setSubjectNameInput('');
    showToast(`Nama mata pelajaran diperbarui menjadi "${trimmed}".`);
  };

  const handleToggleActive = (item: SubjectItem) => {
    const nextState = !item.isActive;
    setSubjects(
      subjects.map((s) =>
        s.id === item.id ? { ...s, isActive: nextState } : s
      )
    );
    showToast(
      nextState
        ? `Mata pelajaran "${item.name}" diaktifkan kembali.`
        : `Mata pelajaran "${item.name}" dinonaktifkan.`
    );
  };

  return (
    <AppShell initialRole="admin" currentPath="/admin/subjects">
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
        <MasterDataTabs activeTab="subjects" />

        {/* Action Row & Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
            <div className="relative max-w-xs w-full">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari mata pelajaran…"
                className="w-full pl-8 pr-3 py-1.5 text-[13px] bg-white border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>
            <span className="meta">
              Satu sistem mata pelajaran kanonis digunakan untuk Bank Soal dan Ujian (Baseline §19).
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setSubjectNameInput('');
              setIsAddModalOpen(true);
            }}
            className="btn primary shrink-0 w-full sm:w-auto justify-center"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Mata Pelajaran</span>
          </button>
        </div>

        {/* Tabel Mata Pelajaran (Sentence Case Headers sesuai Prototipe W19) */}
        <DataTable
          headers={['Mata Pelajaran', 'Ringkasan', 'Status', 'Aksi']}
          isEmpty={filteredSubjects.length === 0}
          emptyMessage="Belum ada mata pelajaran yang cocok. Admin mengelola daftar mata pelajaran kanonis untuk bank soal dan paket ujian."
        >
          {filteredSubjects.map((sub) => (
            <tr key={sub.id} className="hover:bg-[#F8FAFC] transition-colors">
              <td className="px-3.5 py-2.5 font-semibold text-[#0D1526]">
                {sub.name}
              </td>
              <td className="px-3.5 py-2.5 text-[#334155]">
                <span className="font-mono font-semibold text-[#0D1526]">{sub.questionCount}</span> soal ·{' '}
                <span className="font-mono font-semibold text-[#0D1526]">{sub.examCount}</span> ujian
              </td>
              <td className="px-3.5 py-2.5">
                <StatusBadge
                  tone={sub.isActive ? 'positive' : 'neutral'}
                  label={sub.isActive ? 'Aktif' : 'Nonaktif'}
                />
              </td>
              <td className="px-3.5 py-2.5">
                <div className="td-acts">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(sub)}
                    className="btn ghost text-[12px] h-[28px] px-2.5"
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(sub)}
                    className="btn ghost text-[12px] h-[28px] px-2.5"
                  >
                    {sub.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>

        {/* Modal Tambah Mata Pelajaran */}
        <ModalDialog
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Tambah Mata Pelajaran Baru"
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
                type="submit"
                form="form-add-subject"
                className="btn primary"
              >
                Simpan Mata Pelajaran
              </button>
            </>
          }
        >
          <form id="form-add-subject" onSubmit={handleAddSubject} className="space-y-3">
            <div>
              <label className="f" style={{ marginTop: 0 }}>
                Nama Mata Pelajaran
              </label>
              <input
                type="text"
                required
                value={subjectNameInput}
                onChange={(e) => setSubjectNameInput(e.target.value)}
                placeholder="mis. Bahasa Inggris, PJOK, Seni Budaya…"
                className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-[6px] text-[13px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>
            <p className="meta mb-0">
              Mata pelajaran yang ditambahkan akan langsung tersedia pada pilihan pembuatan Bank Soal dan Ujian oleh Guru (Baseline §19).
            </p>
          </form>
        </ModalDialog>

        {/* Modal Ubah Mata Pelajaran */}
        <ModalDialog
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title="Ubah Nama Mata Pelajaran"
          actions={
            <>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="btn"
              >
                Batal
              </button>
              <button
                type="submit"
                form="form-edit-subject"
                className="btn primary"
              >
                Simpan Perubahan
              </button>
            </>
          }
        >
          <form id="form-edit-subject" onSubmit={handleSaveEdit} className="space-y-3">
            <div>
              <label className="f" style={{ marginTop: 0 }}>
                Nama Mata Pelajaran
              </label>
              <input
                type="text"
                required
                value={subjectNameInput}
                onChange={(e) => setSubjectNameInput(e.target.value)}
                className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-[6px] text-[13px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>
            <p className="meta mb-0">
              Perubahan nama mata pelajaran akan otomatis tercermin pada seluruh soal dan ujian yang tertaut.
            </p>
          </form>
        </ModalDialog>
      </div>
    </AppShell>
  );
}
