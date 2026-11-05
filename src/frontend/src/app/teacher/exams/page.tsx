'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { ExamItem, MOCK_EXAMS } from '@/lib/mock-exams';
import {
  Plus,
  Search,
  BookOpen,
  Eye,
  Edit,
  Trash2,
  Archive,
  Activity,
  Info,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';

export default function TeacherExamsPage() {
  const masterClasses = ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];

  const [exams, setExams] = useState<ExamItem[]>(MOCK_EXAMS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState('Semua');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  // Modals
  const [archiveTarget, setArchiveTarget] = useState<ExamItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExamItem | null>(null);
  const [isBlockedModalOpen, setIsBlockedModalOpen] = useState(false);
  const [blockedExamTitle, setBlockedExamTitle] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredExams = exams.filter((e) => {
    if (selectedClass !== 'Semua' && !e.classes.includes(selectedClass)) return false;
    if (selectedStatus === 'DRAFT' && e.prep !== 'DRAFT') return false;
    if (selectedStatus === 'READY' && e.prep !== 'READY') return false;
    if (selectedStatus === 'ARCHIVED' && !e.archived) return false;
    if (selectedStatus === 'OPEN') {
      const hasOpen = Object.values(e.accessMap).some((acc) => acc.status === 'OPEN');
      if (!hasOpen) return false;
    }
    if (
      searchQuery &&
      !e.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !e.subject.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const selectedCount = Object.keys(selectedIds).filter((id) => selectedIds[id]).length;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const all: Record<string, boolean> = {};
      filteredExams.forEach((e) => {
        all[e.id] = true;
      });
      setSelectedIds(all);
    } else {
      setSelectedIds({});
    }
  };

  const handleArchiveClick = (exam: ExamItem) => {
    // Cek apakah ada kelas yang sedang OPEN
    const openClasses = Object.keys(exam.accessMap).filter(
      (c) => exam.accessMap[c].status === 'OPEN'
    );
    if (openClasses.length > 0) {
      setBlockedExamTitle(`${exam.title} (sedang berlangsung di Kelas ${openClasses.join(', ')})`);
      setIsBlockedModalOpen(true);
      return;
    }
    setArchiveTarget(exam);
  };

  const handleConfirmArchive = () => {
    if (!archiveTarget) return;
    setExams(
      exams.map((e) => (e.id === archiveTarget.id ? { ...e, archived: true } : e))
    );
    setArchiveTarget(null);
    showToast(`Paket ujian "${archiveTarget.title}" berhasil diarsipkan.`);
  };

  const handleDeleteClick = (exam: ExamItem) => {
    // Cek apakah ada kelas yang sedang OPEN
    const openClasses = Object.keys(exam.accessMap).filter(
      (c) => exam.accessMap[c].status === 'OPEN'
    );
    if (openClasses.length > 0) {
      setBlockedExamTitle(`${exam.title} (sedang berlangsung di Kelas ${openClasses.join(', ')})`);
      setIsBlockedModalOpen(true);
      return;
    }
    setDeleteTarget(exam);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setExams(exams.filter((e) => e.id !== deleteTarget.id));
    setDeleteTarget(null);
    showToast(`Paket ujian "${deleteTarget.title}" dihapus permanen.`);
  };

  const handleBulkArchive = () => {
    const selectedList = exams.filter((e) => selectedIds[e.id]);
    const blocked = selectedList.filter((e) =>
      Object.values(e.accessMap).some((acc) => acc.status === 'OPEN')
    );
    if (blocked.length > 0) {
      setBlockedExamTitle(blocked.map((b) => b.title).join(', '));
      setIsBlockedModalOpen(true);
      return;
    }
    setExams(
      exams.map((e) => (selectedIds[e.id] ? { ...e, archived: true } : e))
    );
    const count = selectedList.length;
    setSelectedIds({});
    showToast(`${count} paket ujian berhasil diarsipkan.`);
  };

  const handleBulkDelete = () => {
    const selectedList = exams.filter((e) => selectedIds[e.id]);
    const blocked = selectedList.filter((e) =>
      Object.values(e.accessMap).some((acc) => acc.status === 'OPEN')
    );
    if (blocked.length > 0) {
      setBlockedExamTitle(blocked.map((b) => b.title).join(', '));
      setIsBlockedModalOpen(true);
      return;
    }
    setExams(exams.filter((e) => !selectedIds[e.id]));
    const count = selectedList.length;
    setSelectedIds({});
    showToast(`${count} paket ujian berhasil dihapus.`);
  };

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/exams">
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
              <Link href="/teacher/dashboard" className="hover:text-[#0D1526]">EdUji</Link>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A]">Ujian &amp; Soal (W11)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Wadah Ujian &amp; Jadwal Pelaksanaan
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Kelola draf naskah, alokasi waktu ujian, rombel sasaran, dan pemantauan pengerjaan pada satu tempat.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/teacher/question-banks"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Bank Soal</span>
            </Link>

            <Link
              href="/teacher/exams/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4 text-white" />
              <span>+ Buat Ujian Baru</span>
            </Link>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-[8px] border border-[#E3E8F0]">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul ujian atau mata pelajaran..."
                className="w-full pl-9 pr-3.5 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-semibold text-[#64748B]">Kelas:</span>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="px-2.5 py-1.5 text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium"
              >
                <option value="Semua">Semua Kelas</option>
                {masterClasses.map((c) => (
                  <option key={c} value={c}>
                    Kelas {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-semibold text-[#64748B]">Status:</span>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-2.5 py-1.5 text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium"
              >
                <option value="Semua">Semua Status</option>
                <option value="OPEN">Sedang Berlangsung</option>
                <option value="READY">Siap Digunakan</option>
                <option value="DRAFT">Draf</option>
                <option value="ARCHIVED">Diarsipkan</option>
              </select>
            </div>

            {(searchQuery || selectedClass !== 'Semua' || selectedStatus !== 'Semua') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedClass('Semua');
                  setSelectedStatus('Semua');
                }}
                className="text-[12px] text-[#1D4ED8] hover:underline font-medium ml-1"
              >
                Reset Filter
              </button>
            )}
          </div>

          <div className="text-[12.5px] text-[#64748B] font-medium">
            Total: <span className="font-mono font-bold text-[#0D1526]">{filteredExams.length}</span> paket ujian
          </div>
        </div>

        {/* Bulk Action Bar jika ada yang dipilih */}
        {selectedCount > 0 && (
          <div className="flex flex-wrap items-center justify-between p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[8px] gap-2">
            <div className="text-[13px] font-semibold text-[#0D1526]">
              <b>{selectedCount}</b> ujian dipilih
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBulkArchive}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
              >
                <Archive className="w-3.5 h-3.5 text-[#64748B]" />
                <span>Arsipkan ({selectedCount})</span>
              </button>

              <button
                type="button"
                onClick={handleBulkDelete}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-[#DC2626] bg-white border border-[#FCA5A5] rounded-[4px] hover:bg-[#FEF2F2] transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>Hapus Permanen ({selectedCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedIds({})}
                className="px-3 py-1.5 text-[12px] font-medium text-[#64748B] hover:text-[#0D1526] transition-colors"
              >
                Batal Pilihan
              </button>
            </div>
          </div>
        )}

        {/* Informasi Kepatuhan D-40 */}
        <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] text-[12.5px] text-[#475569] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[#0D1526]">Pemberitahuan Sistem (Baseline D-40 &amp; D-39):</span>
            <p className="mt-0.5 text-[#64748B]">
              Menyimpan draf atau menandai ujian <b>Siap Digunakan</b> tidak langsung membuka akses pengerjaan bagi siswa. Pembukaan akses jaringan server LAN bagi setiap rombel kelas diatur secara terpusat oleh akun Admin Sekolah di menu Kontrol Akses Ujian.
            </p>
          </div>
        </div>

        {/* Tabel Wadah Ujian */}
        <DataTable
          headers={[
            <input
              key="select-all"
              type="checkbox"
              onChange={(e) => handleSelectAll(e.target.checked)}
              aria-label="Pilih semua ujian"
              className="w-4 h-4 text-[#0D1526] rounded border-[#CBD5E1]"
            />,
            'UJIAN',
            'MATA PELAJARAN',
            'TANGGAL',
            'KESIAPAN',
            'KELAS & AKSES',
            'AKSI',
          ]}
          isEmpty={filteredExams.length === 0}
          emptyMessage="Tidak ada paket ujian yang cocok dengan filter."
        >
          {filteredExams.map((e) => {
            const isChecked = !!selectedIds[e.id];
            const hasOpenClass = Object.values(e.accessMap).some((acc) => acc.status === 'OPEN');

            return (
              <tr key={e.id} className="hover:bg-[#F8FAFC] transition-colors">
                <td className="px-3.5 py-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(eChange) =>
                      setSelectedIds({ ...selectedIds, [e.id]: eChange.target.checked })
                    }
                    aria-label={`Pilih ${e.title}`}
                    className="w-4 h-4 text-[#0D1526] rounded border-[#CBD5E1]"
                  />
                </td>

                <td className="px-3.5 py-3.5 max-w-sm">
                  <div className="font-bold text-[13.5px] text-[#0D1526]">{e.title}</div>
                  <div className="text-[12px] text-[#64748B] flex items-center gap-2 mt-0.5">
                    <span>{e.questionsCount} Butir Soal</span>
                    <span>·</span>
                    <span className="font-mono">{e.durationMinutes} Menit</span>
                    <span>·</span>
                    <span>Oleh: {e.teacherName}</span>
                  </div>
                </td>

                <td className="px-3.5 py-3.5 whitespace-nowrap text-[13px] text-[#334155] font-medium">
                  {e.subject}
                </td>

                <td className="px-3.5 py-3.5 whitespace-nowrap text-[12px] text-[#64748B]">
                  {e.created}
                </td>

                <td className="px-3.5 py-3.5 whitespace-nowrap">
                  {e.archived ? (
                    <StatusBadge tone="neutral" label="Diarsipkan" />
                  ) : e.prep === 'READY' ? (
                    <StatusBadge tone="positive" label="Siap Digunakan" />
                  ) : (
                    <StatusBadge tone="neutral" label="Draf" />
                  )}
                </td>

                <td className="px-3.5 py-3.5">
                  <div className="flex flex-col gap-1.5">
                    {e.classes.map((cls) => {
                      const acc = e.accessMap[cls] || { status: 'NOT_OPEN' };
                      return (
                        <div key={cls} className="flex items-center gap-1.5 text-[11.5px]">
                          <span className="px-1.5 py-0.5 font-mono font-semibold bg-white border border-[#CBD5E1] rounded text-[#334155]">
                            Kelas {cls}
                          </span>
                          {acc.status === 'OPEN' && (
                            <span className="text-[#15803D] font-semibold">● Berlangsung</span>
                          )}
                          {acc.status === 'NOT_OPEN' && (
                            <span className="text-[#64748B]">○ Belum Dibuka</span>
                          )}
                          {acc.status === 'ACCESS_CLOSED' && (
                            <span className="text-[#B91C1C]">✕ Ditutup</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </td>

                <td className="px-3.5 py-3.5 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    {hasOpenClass && (
                      <Link
                        href={`/teacher/monitoring?exam=${e.id}&class=${e.classes[0]}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-semibold text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] hover:bg-[#DCFCE7] rounded transition-colors"
                      >
                        <Activity className="w-3.5 h-3.5" />
                        <span>Pantau</span>
                      </Link>
                    )}

                    <Link
                      href="/teacher/exams/new"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>{e.prep === 'DRAFT' ? 'Lanjutkan' : 'Kelola'}</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleArchiveClick(e)}
                      className="p-1 text-[#64748B] hover:text-[#0D1526] hover:bg-white rounded transition-colors"
                      title="Arsipkan Ujian"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteClick(e)}
                      className="p-1 text-[#DC2626] hover:bg-[#FEF2F2] rounded transition-colors"
                      title="Hapus Ujian"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </DataTable>

        {/* Modal Peringatan Pemblokiran Tindakan jika Ujian Sedang Berlangsung */}
        {isBlockedModalOpen && (
          <ModalDialog
            isOpen={true}
            onClose={() => setIsBlockedModalOpen(false)}
            title="Tindakan Belum Dapat Dilakukan"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                Ujian <b>{blockedExamTitle}</b> sedang berlangsung.
              </p>
              <div className="p-3 bg-[#FFFBEB] rounded-[6px] border border-[#FDE68A] text-[12.5px] text-[#B45309]">
                Ujian yang sedang dikerjakan siswa tidak boleh diarsipkan atau dihapus. Silakan minta Admin menutup atau menyelesaikan akses ujian terlebih dahulu di Kontrol Akses Ujian.
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsBlockedModalOpen(false)}
                  className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                >
                  Mengerti
                </button>
              </div>
            </div>
          </ModalDialog>
        )}

        {/* Modal Konfirmasi Arsipkan */}
        {archiveTarget && (
          <ModalDialog
            isOpen={true}
            onClose={() => setArchiveTarget(null)}
            title="Arsipkan Paket Ujian?"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                Ujian <b>&ldquo;{archiveTarget.title}&rdquo;</b> akan disembunyikan dari daftar aktif Guru dan Admin.
              </p>
              <div className="p-3 bg-[#F8FAFC] rounded-[6px] border border-[#E2E8F0] text-[12px] text-[#64748B]">
                <b>Catatan Keamanan Data:</b> Seluruh nilai, lembar jawaban, dan riwayat pengerjaan siswa <b>tetap aman tersimpan</b> dan dapat dilihat kembali melalui filter status &quot;Diarsipkan&quot;.
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setArchiveTarget(null)}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmArchive}
                  className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                >
                  Arsipkan Ujian
                </button>
              </div>
            </div>
          </ModalDialog>
        )}

        {/* Modal Konfirmasi Hapus Permanen */}
        {deleteTarget && (
          <ModalDialog
            isOpen={true}
            onClose={() => setDeleteTarget(null)}
            title="Hapus Ujian Secara Permanen?"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                Apakah Anda yakin ingin menghapus ujian <b>&ldquo;{deleteTarget.title}&rdquo;</b>?
              </p>
              <div className="p-3 bg-[#FEF2F2] rounded-[6px] border border-[#FECACA] text-[12px] text-[#B91C1C]">
                <b>Peringatan:</b> Tindakan ini akan menghapus naskah ujian dan pengaturan akses. Tindakan ini tidak dapat dibatalkan. Jika ingin menyimpan riwayat nilai, gunakan opsi <b>Arsipkan</b>.
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-1.5 rounded-[6px] bg-[#DC2626] text-white text-[13px] font-semibold hover:bg-[#B91C1C]"
                >
                  Hapus Permanen
                </button>
              </div>
            </div>
          </ModalDialog>
        )}
      </div>
    </AppShell>
  );
}
