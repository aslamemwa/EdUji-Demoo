'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { MasterDataTabs } from '@/components/admin/master-data-tabs';
import { UserPlus, Search, ArrowRightLeft, UserMinus, AlertTriangle, CheckCircle } from 'lucide-react';

interface StudentItem {
  uid: string;
  studentId: string; // student_id canonical
  name: string;
  classGroup: string;
  isActive: boolean;
  hasExamHistory?: boolean;
}

const MASTER_CLASSES = ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];

export default function AdminStudentsPage() {
  const masterClasses = MASTER_CLASSES;

  const [students, setStudents] = useState<StudentItem[]>([
    { uid: 'u1', studentId: 'SD-1001', name: 'Ahmad Raihan Pratama', classGroup: '4A', isActive: true, hasExamHistory: true },
    { uid: 'u2', studentId: 'SD-1002', name: 'Aisyah Putri Azzahra', classGroup: '4A', isActive: true, hasExamHistory: true },
    { uid: 'u3', studentId: 'SD-1003', name: 'Bilal Al-Ghifari', classGroup: '4A', isActive: true, hasExamHistory: false },
    { uid: 'u4', studentId: 'SD-1004', name: 'Fathimah Nur Haliza', classGroup: '4A', isActive: false, hasExamHistory: true },
    { uid: 'u5', studentId: 'SD-1005', name: 'Hasan Basri', classGroup: '4A', isActive: true, hasExamHistory: true },
    { uid: 'u6', studentId: 'SD-1006', name: 'Ibrahim Khalil', classGroup: '4B', isActive: true, hasExamHistory: false },
    { uid: 'u7', studentId: 'SD-1007', name: 'Maryam Salsabila', classGroup: '5A', isActive: true, hasExamHistory: true },
    { uid: 'u8', studentId: 'SD-1008', name: 'Zaid bin Tsabit', classGroup: '5A', isActive: true, hasExamHistory: false },
  ]);

  const [selectedClass, setSelectedClass] = useState('4A');
  const [selectedStatus, setSelectedStatus] = useState<'active' | 'inactive' | 'all'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUids, setSelectedUids] = useState<Record<string, boolean>>({});

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [activeStudent, setActiveStudent] = useState<StudentItem | null>(null);

  // Form states
  const [newName, setNewName] = useState('');
  const [newStudentId, setNewStudentId] = useState('');
  const [targetClass, setTargetClass] = useState('4B');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('class');
      if (p && MASTER_CLASSES.includes(p)) {
        setSelectedClass(p);
      }
    }
  }, []);

  // Filter siswa
  const visibleStudents = students.filter((s) => {
    if (s.classGroup !== selectedClass) return false;
    if (selectedStatus === 'active' && !s.isActive) return false;
    if (selectedStatus === 'inactive' && s.isActive) return false;
    if (
      searchQuery &&
      !s.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !s.studentId.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const selectedCount = Object.keys(selectedUids).length;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const all: Record<string, boolean> = {};
      visibleStudents.forEach((s) => {
        all[s.uid] = true;
      });
      setSelectedUids(all);
    } else {
      setSelectedUids({});
    }
  };

  const handleAddStudent = () => {
    if (!newName.trim() || !newStudentId.trim()) return;
    const item: StudentItem = {
      uid: `u${Date.now()}`,
      studentId: newStudentId.trim(),
      name: newName.trim(),
      classGroup: selectedClass,
      isActive: true,
      hasExamHistory: false,
    };
    setStudents([...students, item]);
    setIsAddModalOpen(false);
    setNewName('');
    setNewStudentId('');
    showToast(`Siswa ${item.name} (${item.studentId}) berhasil ditambahkan ke Kelas ${selectedClass}.`);
  };

  const handleMoveStudents = () => {
    const uidsToMove = activeStudent
      ? [activeStudent.uid]
      : Object.keys(selectedUids);

    setStudents(
      students.map((s) =>
        uidsToMove.includes(s.uid) ? { ...s, classGroup: targetClass } : s
      )
    );
    setSelectedUids({});
    setActiveStudent(null);
    setIsMoveModalOpen(false);
    showToast(`${uidsToMove.length} siswa berhasil dipindahkan ke Kelas ${targetClass}.`);
  };

  const handleDeleteOrDeactivate = () => {
    if (!activeStudent) return;
    // Kepatuhan D-62: Soft delete bila ada riwayat ujian
    if (activeStudent.hasExamHistory) {
      setStudents(
        students.map((s) =>
          s.uid === activeStudent.uid ? { ...s, isActive: false } : s
        )
      );
      showToast(`Siswa ${activeStudent.name} memiliki riwayat ujian; status diubah menjadi Nonaktif (D-62).`);
    } else {
      setStudents(students.filter((s) => s.uid !== activeStudent.uid));
      showToast(`Siswa ${activeStudent.name} berhasil dihapus dari roster.`);
    }
    setIsDeleteModalOpen(false);
    setActiveStudent(null);
  };

  return (
    <AppShell initialRole="admin" currentPath="/admin/classes">
      <div className="space-y-6">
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
              <span className="text-[#0F172A]">Roster Siswa (W05)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Manajemen Roster Siswa
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Validasi tuple siswa permanen (NIS/NISN) untuk autentikasi ujian offline Android (D-58).
            </p>
          </div>

          <div className="flex items-center gap-2">
            {selectedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveStudent(null);
                  setIsMoveModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
              >
                <ArrowRightLeft className="w-4 h-4 text-[#64748B]" />
                <span>Pindahkan ({selectedCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-white" />
              <span>+ Tambah Siswa</span>
            </button>
          </div>
        </div>

        {/* Master Data Sub-Navigation Tabs */}
        <MasterDataTabs activeTab="students" />

        {/* Filters Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-[8px] border border-[#E3E8F0]">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-[12.5px] font-bold text-[#334155]">Kelas:</label>
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setSelectedUids({});
                }}
                className="px-2.5 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] bg-white focus:outline-none focus:border-[#0D1526]"
              >
                {masterClasses.map((c) => (
                  <option key={c} value={c}>Kelas {c}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-[12.5px] font-bold text-[#334155]">Status:</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as 'active' | 'inactive' | 'all')}
                className="px-2.5 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] bg-white focus:outline-none focus:border-[#0D1526]"
              >
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
                <option value="all">Semua</option>
              </select>
            </div>

            <div className="relative min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau ID siswa…"
                className="w-full pl-8 pr-3 py-1.5 text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>
          </div>

          <div className="text-[12px] text-[#64748B]">
            Menampilkan <span className="font-mono font-bold text-[#0D1526]">{visibleStudents.length}</span> siswa di Kelas {selectedClass}
          </div>
        </div>

        {/* Tabel Data Siswa */}
        <DataTable
          headers={[
            <input
              key="select-all"
              type="checkbox"
              onChange={(e) => handleSelectAll(e.target.checked)}
              checked={visibleStudents.length > 0 && selectedCount === visibleStudents.length}
              aria-label="Pilih semua siswa"
              className="w-4 h-4 rounded text-[#0D1526] accent-[#0D1526]"
            />,
            'NAMA LENGKAP SISWA',
            'ID SISWA (D-58)',
            'ROMBEL',
            'STATUS AKADEMIK',
            'AKSI',
          ]}
          isEmpty={visibleStudents.length === 0}
          emptyMessage={`Tidak ada siswa ${selectedStatus} di Kelas ${selectedClass}.`}
        >
          {visibleStudents.map((s) => (
            <tr key={s.uid} className="hover:bg-[#F8FAFC] transition-colors">
              <td className="px-3.5 py-3">
                <input
                  type="checkbox"
                  checked={!!selectedUids[s.uid]}
                  onChange={(e) => {
                    const next = { ...selectedUids };
                    if (e.target.checked) next[s.uid] = true;
                    else delete next[s.uid];
                    setSelectedUids(next);
                  }}
                  aria-label={`Pilih ${s.name}`}
                  className="w-4 h-4 rounded text-[#0D1526] accent-[#0D1526]"
                />
              </td>
              <td className="px-3.5 py-3 font-semibold text-[#0D1526]">{s.name}</td>
              <td className="px-3.5 py-3 font-mono text-[13px] text-[#1E293B]">
                <span className="px-1.5 py-0.5 bg-[#F1F5F9] border border-[#E2E8F0] rounded">
                  {s.studentId}
                </span>
              </td>
              <td className="px-3.5 py-3 text-[#475569]">Kelas {s.classGroup}</td>
              <td className="px-3.5 py-3">
                <StatusBadge
                  tone={s.isActive ? 'positive' : 'neutral'}
                  label={s.isActive ? 'Aktif' : 'Nonaktif'}
                />
              </td>
              <td className="px-3.5 py-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStudent(s);
                      setIsMoveModalOpen(true);
                    }}
                    className="text-[12px] font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    Pindah Kelas
                  </button>
                  <span className="text-[#CBD5E1]">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStudent(s);
                      setIsDeleteModalOpen(true);
                    }}
                    className="text-[12px] font-medium text-[#B91C1C] hover:underline cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>

        {/* Catatan Kepatuhan D-58 & D-62 */}
        <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] text-[12.5px] text-[#475569] space-y-1">
          <p>
            <b>Kepatuhan Baseline D-58:</b> Setiap siswa memiliki satu ID unik permanen (<code>student_id</code>) yang diverifikasi saat mulai ujian di Android. ID Siswa bukan kata sandi dan tidak memerlukan pendaftaran akun email.
          </p>
          <p>
            <b>Kepatuhan Baseline D-62:</b> Penghapusan siswa yang memiliki riwayat ujian akan otomatis diubah menjadi <b>Nonaktif (Soft Delete)</b> agar tidak merusak relasi jawaban ujian yang telah tersimpan.
          </p>
        </div>

        {/* Modal Tambah Siswa */}
        <ModalDialog
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title={`Tambah Siswa ke Roster Kelas ${selectedClass}`}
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
                onClick={handleAddStudent}
                className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
              >
                Simpan ke Roster
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1">
                Nama Lengkap Siswa
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama lengkap sesuai akta / kartu keluarga…"
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-[6px] text-[13.5px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1">
                ID Siswa Permanen (NIS / NISN)
              </label>
              <input
                type="text"
                value={newStudentId}
                onChange={(e) => setNewStudentId(e.target.value)}
                placeholder="mis. SD-1009 atau 20260401"
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-[6px] text-[13.5px] font-mono focus:outline-none focus:border-[#0D1526]"
              />
            </div>

            <p className="text-[12px] text-[#64748B] bg-[#F8FAFC] p-3 rounded-[6px] border border-[#E2E8F0]">
              ID Siswa permanen akan dimasukkan siswa saat verifikasi identitas di aplikasi tablet/HP Android. ID ini bersifat unik per siswa seumur sekolah.
            </p>
          </div>
        </ModalDialog>

        {/* Modal Pindah Kelas */}
        <ModalDialog
          isOpen={isMoveModalOpen}
          onClose={() => setIsMoveModalOpen(false)}
          title="Pindahkan Siswa ke Rombel Lain"
          actions={
            <>
              <button
                type="button"
                onClick={() => setIsMoveModalOpen(false)}
                className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] text-[13px] font-medium text-[#475569] hover:bg-[#F1F5F9]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleMoveStudents}
                className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
              >
                Pindahkan Sekarang
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <p className="text-[13px] text-[#334155]">
              {activeStudent
                ? `Pindahkan siswa ${activeStudent.name} (${activeStudent.studentId}) dari Kelas ${activeStudent.classGroup} ke rombel tujuan:`
                : `Pindahkan ${selectedCount} siswa terpilih dari Kelas ${selectedClass} ke rombel tujuan:`}
            </p>

            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1">
                Pilih Rombel Tujuan
              </label>
              <select
                value={targetClass}
                onChange={(e) => setTargetClass(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-[6px] text-[13.5px] focus:outline-none focus:border-[#0D1526] bg-white"
              >
                {masterClasses
                  .filter((c) => c !== selectedClass)
                  .map((c) => (
                    <option key={c} value={c}>Kelas {c}</option>
                  ))}
              </select>
            </div>
          </div>
        </ModalDialog>

        {/* Modal Hapus Siswa (D-62) */}
        <ModalDialog
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          title="Hapus / Nonaktifkan Siswa?"
          actions={
            <>
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] text-[13px] font-medium text-[#475569] hover:bg-[#F1F5F9]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteOrDeactivate}
                className="px-4 py-1.5 rounded-[6px] bg-[#B91C1C] text-white text-[13px] font-semibold hover:bg-[#991B1B]"
              >
                Konfirmasi Hapus
              </button>
            </>
          }
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
            <div className="space-y-2 text-[13px] text-[#334155]">
              <p>
                Apakah Anda yakin ingin menghapus <b>{activeStudent?.name}</b> ({activeStudent?.studentId})?
              </p>
              {activeStudent?.hasExamHistory && (
                <div className="p-2.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[12px]">
                  <b>Peringatan Integritas Data (D-62):</b> Siswa ini memiliki riwayat ujian. Sistem akan menonaktifkannya (Soft Delete) agar nilai akademik tidak terhapus.
                </div>
              )}
            </div>
          </div>
        </ModalDialog>
      </div>
    </AppShell>
  );
}
