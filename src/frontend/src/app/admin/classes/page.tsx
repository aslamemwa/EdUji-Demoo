'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { MasterDataTabs } from '@/components/admin/master-data-tabs';
import { School, Users, Plus, CheckCircle, ArrowRight } from 'lucide-react';

interface ClassGroup {
  id: string;
  name: string;
  grade: number;
  homeroomTeacher: string;
  studentCount: number;
  activeExam: string | null;
}

export default function AdminClassesPage() {
  const [classes, setClasses] = useState<ClassGroup[]>([
    { id: 'c-3a', name: 'Kelas 3A', grade: 3, homeroomTeacher: 'Ustadzah Halimah, S.Pd.', studentCount: 30, activeExam: null },
    { id: 'c-3b', name: 'Kelas 3B', grade: 3, homeroomTeacher: 'Ustadz Ridwan, S.Pd.I.', studentCount: 31, activeExam: null },
    { id: 'c-4a', name: 'Kelas 4A', grade: 4, homeroomTeacher: 'Ustadz Ahmad Fauzi, S.Pd.', studentCount: 30, activeExam: 'Matematika Pecahan' },
    { id: 'c-4b', name: 'Kelas 4B', grade: 4, homeroomTeacher: 'Ustadzah Nurul Hidayah, S.Pd.', studentCount: 32, activeExam: null },
    { id: 'c-5a', name: 'Kelas 5A', grade: 5, homeroomTeacher: 'Ustadzah Siti Nurhaliza, S.Si.', studentCount: 32, activeExam: 'IPAS Siklus Air' },
    { id: 'c-5b', name: 'Kelas 5B', grade: 5, homeroomTeacher: 'Ustadz Zulkifli, S.Pd.', studentCount: 31, activeExam: null },
    { id: 'c-6a', name: 'Kelas 6A', grade: 6, homeroomTeacher: 'Ustadz Muhammad Ilham, Lc.', studentCount: 32, activeExam: null },
    { id: 'c-6b', name: 'Kelas 6B', grade: 6, homeroomTeacher: 'Ustadzah Maryam, M.Pd.', studentCount: 30, activeExam: 'Bahasa Arab' },
  ]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newGrade, setNewGrade] = useState(3);
  const [newHomeroom, setNewHomeroom] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const totalStudents = classes.reduce((acc, c) => acc + c.studentCount, 0);

  const handleAddClass = () => {
    if (!newClassName.trim()) return;
    const newClass: ClassGroup = {
      id: `c-${Date.now()}`,
      name: newClassName.trim(),
      grade: newGrade,
      homeroomTeacher: newHomeroom.trim() || 'Belum Ditetapkan',
      studentCount: 0,
      activeExam: null,
    };
    setClasses([...classes, newClass]);
    setIsAddModalOpen(false);
    setNewClassName('');
    setNewHomeroom('');
    showToast(`Rombongan belajar ${newClass.name} berhasil ditambahkan.`);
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
              <span className="text-[#0F172A]">Data Kelas &amp; Rombel (W04)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Manajemen Kelas &amp; Rombongan Belajar
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Daftar 8 rombongan belajar resmi SDIT Al-Farih (Tingkat 3 s.d. 6).
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>+ Tambah Rombel</span>
          </button>
        </div>

        {/* Master Data Sub-Navigation Tabs */}
        <MasterDataTabs activeTab="classes" />

        {/* Ringkasan Rombel */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs flex items-center gap-3">
            <span className="w-9 h-9 rounded-[6px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center">
              <School className="w-4 h-4" />
            </span>
            <div>
              <div className="text-[12px] font-medium text-[#64748B]">Total Rombongan Belajar</div>
              <div className="text-[18px] font-bold text-[#0D1526] font-mono">{classes.length} Rombel</div>
            </div>
          </div>

          <div className="p-4 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs flex items-center gap-3">
            <span className="w-9 h-9 rounded-[6px] bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
            <div>
              <div className="text-[12px] font-medium text-[#64748B]">Total Siswa Terdaftar</div>
              <div className="text-[18px] font-bold text-[#0D1526] font-mono">{totalStudents} Siswa</div>
            </div>
          </div>

          <div className="p-4 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs flex items-center gap-3">
            <span className="w-9 h-9 rounded-[6px] bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] flex items-center justify-center">
              <School className="w-4 h-4" />
            </span>
            <div>
              <div className="text-[12px] font-medium text-[#64748B]">Tingkat Pendidikan</div>
              <div className="text-[18px] font-bold text-[#0D1526]">Kelas 3, 4, 5, 6 SDIT</div>
            </div>
          </div>
        </div>

        {/* Tabel Data Rombel */}
        <DataTable
          headers={['ROMBEL', 'TINGKAT', 'WALI KELAS', 'SISWA TERDAFTAR', 'UJIAN BERJALAN', 'ROSTER SISWA']}
        >
          {classes.map((c) => (
            <tr key={c.id} className="hover:bg-[#F8FAFC] transition-colors">
              <td className="px-3.5 py-3 font-semibold text-[#0D1526]">
                <span className="inline-block px-2 py-0.5 bg-[#F1F5F9] border border-[#E2E8F0] rounded text-[12px] font-mono">
                  {c.name}
                </span>
              </td>
              <td className="px-3.5 py-3 text-[#475569]">Kelas {c.grade}</td>
              <td className="px-3.5 py-3 text-[#334155]">{c.homeroomTeacher}</td>
              <td className="px-3.5 py-3 font-mono font-medium text-[#0D1526]">
                {c.studentCount} Siswa
              </td>
              <td className="px-3.5 py-3">
                {c.activeExam ? (
                  <StatusBadge tone="positive" label={c.activeExam} />
                ) : (
                  <StatusBadge tone="neutral" label="Tidak ada ujian" />
                )}
              </td>
              <td className="px-3.5 py-3">
                <Link
                  href={`/admin/students?class=${c.name.replace('Kelas ', '')}`}
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1D4ED8] hover:underline"
                >
                  <span>Kelola Siswa</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </td>
            </tr>
          ))}
        </DataTable>

        {/* Modal Tambah Rombel */}
        <ModalDialog
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Tambah Rombongan Belajar Baru"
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
                onClick={handleAddClass}
                className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
              >
                Simpan Rombel
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1">
                Nama Rombel
              </label>
              <input
                type="text"
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="mis. Kelas 4C"
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-[6px] text-[13.5px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1">
                Tingkat Kelas
              </label>
              <select
                value={newGrade}
                onChange={(e) => setNewGrade(Number(e.target.value))}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-[6px] text-[13.5px] focus:outline-none focus:border-[#0D1526] bg-white"
              >
                <option value={3}>Kelas 3</option>
                <option value={4}>Kelas 4</option>
                <option value={5}>Kelas 5</option>
                <option value={6}>Kelas 6</option>
              </select>
            </div>

            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1">
                Wali Kelas
              </label>
              <input
                type="text"
                value={newHomeroom}
                onChange={(e) => setNewHomeroom(e.target.value)}
                placeholder="Nama wali kelas beserta gelar…"
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-[6px] text-[13.5px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>
          </div>
        </ModalDialog>
      </div>
    </AppShell>
  );
}
