'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { MasterDataTabs } from '@/components/admin/master-data-tabs';
import { UserPlus, Search, ArrowRightLeft, CheckCircle, ArrowLeft, ShieldAlert } from 'lucide-react';

interface StudentItem {
  uid: string;
  studentId: string; // student_id canonical (D-58)
  name: string;
  classGroup: string;
  isActive: boolean;
  hasExamHistory: boolean;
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
    { uid: 'u5b', studentId: 'SD-1009', name: 'Hasan Basri', classGroup: '4A', isActive: true, hasExamHistory: false }, // Nama kembar untuk pembuktian D-58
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
  const [isMoveStep1Open, setIsMoveStep1Open] = useState(false);
  const [isMoveStep2Open, setIsMoveStep2Open] = useState(false);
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

  // Filter siswa kelas terpilih
  const classStudents = students.filter((s) => s.classGroup === selectedClass);
  const activeCount = classStudents.filter((s) => s.isActive).length;
  const inactiveCount = classStudents.filter((s) => !s.isActive).length;

  // Deteksi nama kembar di kelas saat ini (D-58)
  const activeNames = classStudents.filter((s) => s.isActive).map((s) => s.name);
  const duplicateNames = activeNames.filter((name, idx) => activeNames.indexOf(name) !== idx);

  const visibleStudents = classStudents.filter((s) => {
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

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newStudentId.trim()) return;

    // Cek apakah student_id sudah digunakan
    const idExists = students.some(
      (s) => s.studentId.toLowerCase() === newStudentId.trim().toLowerCase()
    );
    if (idExists) {
      alert(`ID Siswa "${newStudentId.trim()}" sudah digunakan. Setiap siswa wajib memiliki ID Siswa permanen yang unik (D-58).`);
      return;
    }

    const item: StudentItem = {
      uid: `u${Date.now()}`,
      studentId: newStudentId.trim(),
      name: newName.trim(),
      classGroup: selectedClass,
      isActive: true,
      hasExamHistory: false,
    };
    setStudents([item, ...students]);
    setIsAddModalOpen(false);
    setNewName('');
    setNewStudentId('');
    showToast(`Siswa ${item.name} (${item.studentId}) ditambahkan ke roster Kelas ${selectedClass}.`);
  };

  // Alur Pindah Kelas Langkah 1 -> Langkah 2 (T-04)
  const getSelectedStudentsToMove = () => {
    if (activeStudent) return [activeStudent];
    return visibleStudents.filter((s) => selectedUids[s.uid]);
  };

  const handleOpenMoveStep1 = (s?: StudentItem) => {
    if (s) {
      setActiveStudent(s);
      setSelectedUids({ [s.uid]: true });
    }
    // Default target class yang berbeda dari kelas sekarang
    const otherClass = MASTER_CLASSES.find((c) => c !== selectedClass) || '4B';
    setTargetClass(otherClass);
    setIsMoveStep1Open(true);
  };

  const handleProceedToMoveStep2 = () => {
    setIsMoveStep1Open(false);
    setIsMoveStep2Open(true);
  };

  const handleExecuteMove = () => {
    const toMove = getSelectedStudentsToMove();
    const uidsToMove = toMove.map((s) => s.uid);

    setStudents(
      students.map((s) =>
        uidsToMove.includes(s.uid) ? { ...s, classGroup: targetClass } : s
      )
    );

    setIsMoveStep2Open(false);
    setSelectedUids({});
    setActiveStudent(null);
    showToast(`${toMove.length} siswa berhasil dipindahkan ke Kelas ${targetClass}. Riwayat akademik tetap aman.`);
  };

  // Logika Hapus Siswa Kondisional D-62
  const handleOpenDelete = (s: StudentItem) => {
    setActiveStudent(s);
    setIsDeleteModalOpen(true);
  };

  const handleExecuteDeleteOrDeactivate = () => {
    if (!activeStudent) return;

    if (activeStudent.hasExamHistory) {
      // Soft Delete (D-62)
      setStudents(
        students.map((s) =>
          s.uid === activeStudent.uid ? { ...s, isActive: false } : s
        )
      );
      showToast(`Siswa ${activeStudent.name} dinonaktifkan dari roster aktif (D-62). Seluruh rekam nilai tetap aman.`);
    } else {
      // Hard Delete permanen bila belum ada riwayat
      setStudents(students.filter((s) => s.uid !== activeStudent.uid));
      showToast(`Siswa ${activeStudent.name} berhasil dihapus permanen dari basis data.`);
    }

    setIsDeleteModalOpen(false);
    setActiveStudent(null);
  };

  const handleReactivate = (s: StudentItem) => {
    setStudents(
      students.map((x) => (x.uid === s.uid ? { ...x, isActive: true } : x))
    );
    showToast(`Siswa ${s.name} berhasil diaktifkan kembali di roster Kelas ${s.classGroup}.`);
  };

  return (
    <AppShell initialRole="admin" currentPath="/admin/students">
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

          <div className="flex items-center gap-2">
            {selectedCount > 0 && (
              <button
                type="button"
                onClick={() => handleOpenMoveStep1()}
                className="btn text-[12.5px]"
              >
                <ArrowRightLeft className="w-3.5 h-3.5 text-[#64748B]" />
                <span>Pindahkan Kelas ({selectedCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="btn primary"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ Tambah Siswa ke Roster</span>
            </button>
          </div>
        </div>

        {/* Master Data Sub-Navigation Tabs */}
        <MasterDataTabs activeTab="students" />

        {/* Filter Bar (Roster Controls) */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-[8px] border border-[#E3E8F0]">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-[12.5px] font-semibold text-[#334155]">Kelas:</label>
              <select
                aria-label="Pilih Kelas"
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setSelectedUids({});
                }}
                className="px-2.5 py-1 text-[13px] border border-[#CBD5E1] rounded-[6px] bg-white focus:outline-none focus:border-[#0D1526]"
              >
                {masterClasses.map((c) => (
                  <option key={c} value={c}>
                    Kelas {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-[12.5px] font-semibold text-[#334155]">Status:</label>
              <select
                aria-label="Filter Status Siswa"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as 'active' | 'inactive' | 'all')}
                className="px-2.5 py-1 text-[13px] border border-[#CBD5E1] rounded-[6px] bg-white focus:outline-none focus:border-[#0D1526]"
              >
                <option value="active">Aktif ({activeCount})</option>
                <option value="inactive">Nonaktif ({inactiveCount})</option>
                <option value="all">Semua ({classStudents.length})</option>
              </select>
            </div>

            <div className="relative min-w-[200px] w-full sm:w-auto">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau ID siswa…"
                aria-label="Cari siswa"
                className="w-full pl-8 pr-3 py-1 text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>
          </div>

          <div className="text-[12px] text-[#64748B]">
            Menampilkan <span className="font-mono font-bold text-[#0D1526]">{visibleStudents.length}</span> dari{' '}
            <span className="font-mono font-bold text-[#0D1526]">
              {selectedStatus === 'active' ? activeCount : selectedStatus === 'inactive' ? inactiveCount : classStudents.length}
            </span>{' '}
            siswa ({selectedStatus === 'active' ? 'Aktif' : selectedStatus === 'inactive' ? 'Nonaktif' : 'Semua'}) di Kelas {selectedClass}
          </div>
        </div>

        {/* Peringatan Otomatis Nama Siswa Kembar (D-58 Conformance) */}
        {duplicateNames.length > 0 && selectedStatus !== 'inactive' && (
          <div className="note tone-caution" role="alert">
            <b>Peringatan Roster Kelas {selectedClass}:</b> Terdapat nama siswa yang sama persis di kelas ini (
            <b>{duplicateNames[0]}</b> ×2). Sesuai aturan baseline <b>D-58</b>, siswa dibedakan secara deterministik melalui <b>ID Siswa permanen</b> masing-masing saat verifikasi di Android maupun pemberian hak remedial.
          </div>
        )}

        {/* Tabel Data Siswa (Sentence Case Headers) */}
        <DataTable
          headers={[
            <input
              key="select-all"
              type="checkbox"
              onChange={(e) => handleSelectAll(e.target.checked)}
              checked={visibleStudents.length > 0 && selectedCount === visibleStudents.length}
              aria-label="Pilih semua siswa pada daftar"
              className="w-4 h-4 rounded text-[#0D1526] accent-[#0D1526]"
            />,
            'Nama Siswa',
            'ID Siswa',
            'Kelas',
            'Status',
            'Aksi',
          ]}
          isEmpty={visibleStudents.length === 0}
          emptyMessage={`Tidak ada siswa yang cocok dengan filter (${selectedStatus}) di Kelas ${selectedClass}.`}
        >
          {visibleStudents.map((s) => (
            <tr key={s.uid} className="hover:bg-[#F8FAFC] transition-colors border-b border-[#F1F5F9]">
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
                <span className="font-mono">{s.studentId}</span>
              </td>
              <td className="px-3.5 py-3 text-[#475569]">Kelas {s.classGroup}</td>
              <td className="px-3.5 py-3">
                <StatusBadge
                  tone={s.isActive ? 'positive' : 'neutral'}
                  label={s.isActive ? 'Aktif' : 'Nonaktif'}
                />
              </td>
              <td className="px-3.5 py-3">
                <div className="td-acts">
                  {s.isActive ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOpenMoveStep1(s)}
                        className="btn ghost text-[12px] h-[30px] px-2.5"
                      >
                        Pindahkan Kelas
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDelete(s)}
                        className="btn ghost text-[12px] h-[30px] px-2.5"
                      >
                        Hapus
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleReactivate(s)}
                        className="btn ghost text-[12px] h-[30px] px-2.5 text-[#15803D]"
                      >
                        Aktifkan Kembali
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDelete(s)}
                        className="btn ghost text-[12px] h-[30px] px-2.5"
                      >
                        Hapus
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </DataTable>

        <p className="meta mt-2">
          Sesuai batasan MVP (D-21, D-45, D-62): Penghapusan siswa dengan riwayat ujian secara otomatis menonaktifkan siswa tanpa merusak lembar jawaban dan nilai rekam akademik.
        </p>

        {/* Modal Tambah Siswa (A.sAdd D-58) */}
        <ModalDialog
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title={`Tambah Siswa ke Roster Kelas ${selectedClass}`}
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
                onClick={handleAddStudent}
                className="btn primary"
              >
                Simpan ke Roster
              </button>
            </>
          }
        >
          <form onSubmit={handleAddStudent} className="space-y-3">
            <div>
              <label className="f" htmlFor="sn1">
                Nama Lengkap Siswa
              </label>
              <input
                id="sn1"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ketik nama lengkap sesuai daftar resmi..."
                className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-[6px] text-[13px] focus:outline-none focus:border-[#0D1526]"
                required
              />
            </div>
            <div>
              <label className="f" htmlFor="sid1">
                ID Siswa (Permanen)
              </label>
              <input
                id="sid1"
                type="text"
                value={newStudentId}
                onChange={(e) => setNewStudentId(e.target.value)}
                placeholder="mis. SD-1009"
                className="w-full px-3 py-1.5 font-mono border border-[#CBD5E1] rounded-[6px] text-[13px] focus:outline-none focus:border-[#0D1526]"
                required
              />
            </div>
            <p className="meta">
              Setiap siswa hanya memiliki satu ID permanen yang ditetapkan Admin (D-58). ID tetap sama bila siswa dipindah kelas dan dimasukkan siswa saat verifikasi di Android. ID bukan kata sandi dan bukan akun login.
            </p>
          </form>
        </ModalDialog>

        {/* Modal Pindah Kelas Tahap 1: Pilih Rombel Tujuan (A.mvAsk) */}
        <ModalDialog
          isOpen={isMoveStep1Open}
          onClose={() => {
            setIsMoveStep1Open(false);
            setActiveStudent(null);
          }}
          title="Pindahkan Kelas Siswa"
          actions={
            <>
              <button
                type="button"
                onClick={() => {
                  setIsMoveStep1Open(false);
                  setActiveStudent(null);
                }}
                className="btn"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleProceedToMoveStep2}
                className="btn primary"
              >
                Lanjut ke Konfirmasi →
              </button>
            </>
          }
        >
          <div className="space-y-3 text-[13px] text-[#334155]">
            <div>
              <b>Siswa yang dipilih ({getSelectedStudentsToMove().length} orang):</b>
              <ul className="list-disc pl-5 mt-1 space-y-0.5 text-[12.5px]">
                {getSelectedStudentsToMove().map((s) => (
                  <li key={s.uid}>
                    <b>{s.name}</b> <span className="font-mono text-[#64748B]">({s.studentId})</span> — Kelas Asal: <b>Kelas {s.classGroup}</b>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <label className="f" htmlFor="mvc">
                Pilih Kelas Tujuan:
              </label>
              <select
                id="mvc"
                value={targetClass}
                onChange={(e) => setTargetClass(e.target.value)}
                className="w-full p-2 border border-[#CBD5E1] rounded-[6px] bg-white text-[13px] focus:outline-none focus:border-[#0D1526]"
              >
                {masterClasses
                  .filter((c) => c !== selectedClass)
                  .map((c) => (
                    <option key={c} value={c}>
                      Kelas {c}
                    </option>
                  ))}
              </select>
            </div>

            <p className="meta">
              Siswa dipindahkan tanpa mengubah ID Siswa maupun riwayat ujian yang telah dikerjakan. Siswa akan terdaftar di kelas tujuan untuk ujian berikutnya.
            </p>
          </div>
        </ModalDialog>

        {/* Modal Pindah Kelas Tahap 2: Konfirmasi Proteksi Data (A.mvConfirmStep) */}
        <ModalDialog
          isOpen={isMoveStep2Open}
          onClose={() => {
            setIsMoveStep2Open(false);
            setActiveStudent(null);
          }}
          title="Konfirmasi Pemindahan Kelas"
          actions={
            <>
              <button
                type="button"
                onClick={() => {
                  setIsMoveStep2Open(false);
                  setIsMoveStep1Open(true);
                }}
                className="btn"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMoveStep2Open(false);
                  setActiveStudent(null);
                }}
                className="btn"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleExecuteMove}
                className="btn primary"
              >
                Ya, Konfirmasi Pemindahan
              </button>
            </>
          }
        >
          <div className="space-y-3 text-[13px] text-[#334155]">
            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] space-y-1.5 text-[12.5px]">
              <div>
                <b>Nama Siswa:</b>{' '}
                {getSelectedStudentsToMove()
                  .map((s) => `${s.name} (${s.studentId})`)
                  .join(', ')}
              </div>
              <div>
                <b>Kelas Asal:</b> <span className="font-mono font-bold">Kelas {selectedClass}</span>
              </div>
              <div>
                <b>Kelas Tujuan:</b>{' '}
                <span className="font-mono font-bold text-[#3B5BDB]">Kelas {targetClass}</span>
              </div>
            </div>

            <p>Apakah Anda yakin ingin memindahkan siswa tersebut ke kelas tujuan?</p>

            <p className="meta">
              <b>Perlindungan Data:</b> UUID internal dan Student ID permanen siswa tidak berubah. Riwayat nilai dan percobaan ujian sebelumnya tetap aman dan tidak akan hilang.
            </p>
          </div>
        </ModalDialog>

        {/* Modal Hapus / Nonaktifkan Siswa Kondisional (A.sDelAsk D-62) */}
        <ModalDialog
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setActiveStudent(null);
          }}
          title={
            activeStudent?.hasExamHistory
              ? 'Hapus Siswa dari Roster Aktif? (D-62 Data Protection)'
              : 'Hapus Siswa Secara Permanen? (D-62)'
          }
          actions={
            <>
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setActiveStudent(null);
                }}
                className="btn"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleExecuteDeleteOrDeactivate}
                className="btn danger"
              >
                {activeStudent?.hasExamHistory ? 'Nonaktifkan Siswa (D-62)' : 'Hapus Permanen'}
              </button>
            </>
          }
        >
          {activeStudent && (
            <div className="space-y-3 text-[13px] text-[#334155]">
              <p>
                <b>{activeStudent.name}</b> <span className="font-mono text-[#64748B]">({activeStudent.studentId})</span> — Kelas {activeStudent.classGroup}
              </p>

              {activeStudent.hasExamHistory ? (
                <>
                  <div className="note tone-info">
                    <b>Perlindungan Data Rekam Akademik (D-62):</b> Siswa ini memiliki rekam riwayat akademik/ujian. Sesuai D-62, penghapusan dari daftar siswa aktif dilakukan dengan cara <b>menonaktifkan</b> siswa agar seluruh lembar jawaban, nilai, dan relasi remedial tetap utuh.
                  </div>

                  <p className="font-semibold text-[#0D1526] mb-1">Dampak bagi siswa:</p>
                  <ul className="list-disc pl-5 space-y-1 text-[12.5px] text-[#475569]">
                    <li>Siswa dinonaktifkan dari roster aktif Kelas {activeStudent.classGroup}</li>
                    <li>Siswa tidak dapat memulai ujian baru di aplikasi ujian</li>
                    <li><b>Seluruh rekam akademik, riwayat ujian, nilai, dan hak remedial siswa TETAP AMAN dan UTUH</b></li>
                    <li>Admin dan Guru tetap dapat melihat riwayat nilai siswa ini pada rekap hasil ujian dan audit log</li>
                    <li>Admin dapat mengaktifkan kembali siswa kapan saja melalui filter Siswa Nonaktif</li>
                  </ul>
                </>
              ) : (
                <div className="note tone-neutral">
                  Siswa ini belum memiliki rekam jejak ujian apa pun di sistem. Data siswa akan dihapus secara permanen dari basis data.
                </div>
              )}
            </div>
          )}
        </ModalDialog>
      </div>
    </AppShell>
  );
}
