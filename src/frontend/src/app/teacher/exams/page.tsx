'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { ExamPreviewModal } from '@/components/exam-editor/exam-preview-modal';
import { formatExamSummary } from '@/lib/exam-utils';
import { formatDateWita } from '@/lib/date-utils';
import { examsService } from '@/lib/api/services/exams.service';
import { authStore } from '@/lib/api/auth-store';
import {
  ExamItem,
  getMockExams,
  archiveMockExam,
  deleteMockExam,
} from '@/lib/mock-exams';
import {
  Plus,
  Search,
  BookOpen,
  Eye,
  Edit3,
  Trash2,
  Archive,
  Activity,
  Info,
  CheckCircle,
} from 'lucide-react';

export default function TeacherExamsPage() {
  const masterClasses = ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];

  const [exams, setExams] = useState<ExamItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState('Semua');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  // Modals & Preview State
  const [archiveTarget, setArchiveTarget] = useState<ExamItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExamItem | null>(null);
  const [isBulkArchiveModalOpen, setIsBulkArchiveModalOpen] = useState(false);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [blockedModalData, setBlockedModalData] = useState<{ title: string; classes: string[] } | null>(null);
  const [previewExam, setPreviewExam] = useState<ExamItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchExams = async () => {
    try {
      const data = await examsService.getExams();
      if (data && data.length > 0) {
        const mapped: ExamItem[] = data.map((e: any) => ({
          id: e.id,
          title: e.title,
          subject: e.subject || e.subject_name || 'IPA',
          prep: (e.status === 'DRAFT' ? 'DRAFT' : 'READY') as 'DRAFT' | 'READY',
          created: e.createdAt || e.created_at || new Date().toISOString(),
          teacherName: e.teacherName || e.teacher_name || 'Guru SDIT Al-Farih',
          durationMinutes: Number(e.durationMinutes) || 60,
          lateToleranceMinutes: Number(e.lateToleranceMinutes) || 15,
          settings: {
            shuffleQ: e.settings?.shuffleQ ?? true,
            shuffleOpt: e.settings?.shuffleOpt ?? true,
          },
          classes: Array.isArray(e.classes) ? e.classes : ['4A', '4B'],
          accessMap: e.accessMap || {},
          questionsCount: Number(e.questionCount) || Number(e.questionsCount) || 0,
          totalPoints: Number(e.totalPoints) || 100,
          archived: e.status === 'ARCHIVED',
        }));
        setExams(mapped);
      } else {
        setExams(getMockExams());
      }
    } catch (err) {
      console.warn('API exams unreachable, using fallback:', err);
      setExams(getMockExams());
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getOpenClasses = (e: ExamItem): string[] => {
    return Object.keys(e.accessMap || {}).filter(
      (cls) => e.accessMap[cls]?.status === 'OPEN'
    );
  };

  // Filter Logika Sesuai Prototype pages-3.js (line 469-478)
  const filteredExams = exams.filter((e) => {
    // 0. Isolasi Kepemilikan Ujian Guru & Restorasi Contoh Bawaan (PRD §3.2, DECISION_LOG D-40)
    const currentUser = authStore.getCurrentUser();
    if (currentUser && currentUser.role === 'TEACHER') {
      const isSampleExam = e.id.startsWith('e'); // Data contoh bawaan sistem (e1 s.d. e5) selalu ditampilkan untuk inspeksi dan review
      const teacherNameLower = (e.teacherName || '').toLowerCase();
      const userFullLower = (currentUser.fullName || '').toLowerCase();
      const userNameLower = (currentUser.username || '').toLowerCase();
      const matchName = (userFullLower && teacherNameLower.includes(userFullLower)) ||
                        (userNameLower && teacherNameLower.includes(userNameLower));
      const matchId = (e as any).createdBy && (e as any).createdBy === currentUser.id;
      if (!isSampleExam && !matchName && !matchId && e.teacherName && e.teacherName !== 'Guru SDIT Al-Farih') {
        return false;
      }
    }

    // 1. Filter Arsip: Jika status BUKAN 'ARCHIVED', sembunyikan ujian yang diarsipkan
    if (selectedStatus === 'ARCHIVED') {
      if (!e.archived) return false;
    } else {
      if (e.archived) return false;
    }

    // 2. Filter Kelas
    if (selectedClass !== 'Semua' && !e.classes.includes(selectedClass)) return false;

    // 3. Filter Status Ujian
    if (selectedStatus === 'DRAFT' && e.prep !== 'DRAFT') return false;
    if (selectedStatus === 'READY' && e.prep !== 'READY') return false;
    if (selectedStatus === 'OPEN') {
      const hasOpen = e.prep === 'READY' && Object.values(e.accessMap || {}).some((acc) => acc.status === 'OPEN');
      if (!hasOpen) return false;
    }
    if (selectedStatus === 'NOT_OPEN') {
      const hasNotOpen = e.prep === 'READY' && Object.values(e.accessMap || {}).some((acc) => acc.status === 'NOT_OPEN');
      if (!hasNotOpen) return false;
    }
    if (selectedStatus === 'CLOSED') {
      const hasClosed =
        e.prep === 'READY' &&
        Object.values(e.accessMap || {}).some(
          (acc) => acc.status === 'ACCESS_CLOSED' || acc.status === 'COMPLETED'
        );
      if (!hasClosed) return false;
    }

    // 4. Pencarian Judul & Mata Pelajaran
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

  // T-03: Single Archive Check
  const handleArchiveClick = (exam: ExamItem) => {
    const openCls = getOpenClasses(exam);
    if (openCls.length > 0) {
      setBlockedModalData({ title: exam.title, classes: openCls });
      return;
    }
    setArchiveTarget(exam);
  };

  const handleConfirmArchive = () => {
    if (!archiveTarget) return;
    archiveMockExam(archiveTarget.id);
    setExams(getMockExams());
    showToast(`SIMULASI: 1 ujian diarsipkan. Nilai dan riwayat tetap tersimpan.`);
    setArchiveTarget(null);
  };

  // T-03: Single Delete Check
  const handleDeleteClick = (exam: ExamItem) => {
    const openCls = getOpenClasses(exam);
    if (openCls.length > 0) {
      setBlockedModalData({ title: exam.title, classes: openCls });
      return;
    }
    setDeleteTarget(exam);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteMockExam(deleteTarget.id);
    setExams(getMockExams());
    showToast(`SIMULASI: 1 ujian dan data terkaitnya dihapus permanen.`);
    setDeleteTarget(null);
  };

  // T-03: Bulk Archive Check
  const handleBulkArchiveClick = () => {
    const selectedList = exams.filter((e) => selectedIds[e.id]);
    const blocked = selectedList.find((e) => getOpenClasses(e).length > 0);
    if (blocked) {
      setBlockedModalData({ title: blocked.title, classes: getOpenClasses(blocked) });
      return;
    }
    setIsBulkArchiveModalOpen(true);
  };

  const handleConfirmBulkArchive = () => {
    const selectedList = exams.filter((e) => selectedIds[e.id]);
    selectedList.forEach((e) => archiveMockExam(e.id));
    setExams(getMockExams());
    const count = selectedList.length;
    setSelectedIds({});
    setIsBulkArchiveModalOpen(false);
    showToast(`SIMULASI: ${count} ujian diarsipkan. Nilai dan riwayat tetap tersimpan.`);
  };

  // T-03: Bulk Delete Check
  const handleBulkDeleteClick = () => {
    const selectedList = exams.filter((e) => selectedIds[e.id]);
    const blocked = selectedList.find((e) => getOpenClasses(e).length > 0);
    if (blocked) {
      setBlockedModalData({ title: blocked.title, classes: getOpenClasses(blocked) });
      return;
    }
    setIsBulkDeleteModalOpen(true);
  };

  const handleConfirmBulkDelete = () => {
    const selectedList = exams.filter((e) => selectedIds[e.id]);
    selectedList.forEach((e) => deleteMockExam(e.id));
    setExams(getMockExams());
    const count = selectedList.length;
    setSelectedIds({});
    setIsBulkDeleteModalOpen(false);
    showToast(`SIMULASI: ${count} ujian dan data terkaitnya dihapus permanen.`);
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
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0D1526]">
              Ujian dan Soal
            </h1>
            <p className="text-[13px] sm:text-[13.5px] text-[#475569] mt-0.5">
              Kelola draf persiapan, ujian aktif, dan bank soal dalam satu kendali
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <Link
              href="/teacher/question-banks"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors flex-1 sm:flex-initial text-center"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Bank Soal</span>
            </Link>

            <Link
              href="/teacher/exams/new"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] transition-colors shadow-xs flex-1 sm:flex-initial text-center"
            >
              <Plus className="w-4 h-4 text-white" />
              <span>+ Buat Ujian Baru</span>
            </Link>
          </div>
        </div>

        {/* Filter Controls Bar Responsif (HP, Tablet, Desktop) */}
        <div className="bg-white p-3.5 rounded-[8px] border border-[#E3E8F0] space-y-3 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0">
            {/* Input Pencarian Lebar Penuh di Mobile */}
            <div className="relative w-full sm:w-64 md:w-80 shrink-0">
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul ujian atau mata pelajaran..."
                className="w-full pl-9 pr-3.5 py-1.5 text-[12.5px] sm:text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white"
              />
            </div>

            {/* Filter Dropdown Berdampingan di Mobile dan Inline di Desktop */}
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-semibold text-[#64748B] shrink-0">Kelas:</span>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full sm:w-auto px-2.5 py-1.5 text-[12px] sm:text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium"
                  aria-label="Filter kelas"
                >
                  <option value="Semua">Semua kelas</option>
                  {masterClasses.map((c) => (
                    <option key={c} value={c}>
                      Kelas {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-semibold text-[#64748B] shrink-0">Status:</span>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full sm:w-auto px-2.5 py-1.5 text-[12px] sm:text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium"
                  aria-label="Filter status ujian"
                >
                  <option value="Semua">Semua status</option>
                  <option value="OPEN">Sedang berlangsung</option>
                  <option value="NOT_OPEN">Belum dimulai</option>
                  <option value="CLOSED">Akses ditutup atau selesai</option>
                  <option value="READY">Siap digunakan</option>
                  <option value="DRAFT">Draf</option>
                  <option value="ARCHIVED">Diarsipkan</option>
                </select>
              </div>
            </div>

            {(searchQuery || selectedClass !== 'Semua' || selectedStatus !== 'Semua') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedClass('Semua');
                  setSelectedStatus('Semua');
                }}
                className="text-[12px] text-[#1D4ED8] hover:underline font-medium self-start sm:self-auto"
              >
                Reset Filter
              </button>
            )}
          </div>

          <div className="text-[12px] text-[#64748B] font-medium pt-1.5 sm:pt-0 border-t sm:border-t-0 border-[#F1F5F9] text-right sm:text-left shrink-0">
            Total:{' '}
            <span className="font-bold text-[#0D1526] font-mono">
              {filteredExams.length}
            </span>{' '}
            ujian terdaftar
          </div>
        </div>

        {/* Bulk Action Bar Sesuai Prototype lines 541-549 */}
        {selectedCount > 0 && (
          <div className="flex flex-wrap items-center justify-between p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[8px] gap-2">
            <div className="text-[13px] font-semibold text-[#0D1526]">
              <b>{selectedCount}</b> ujian dipilih
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBulkArchiveClick}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
              >
                <Archive className="w-3.5 h-3.5 text-[#64748B]" />
                <span>Arsipkan ({selectedCount})</span>
              </button>

              <button
                type="button"
                onClick={handleBulkDeleteClick}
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

        {/* Info Box Kepatuhan Baseline D-40 & D-39 */}
        <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] text-[12.5px] text-[#475569] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
          <div>
            <p className="text-[#334155]">
              Menyimpan draf atau menandai ujian <b>siap digunakan</b> tidak membuka akses siswa. Admin yang membuka akses per kelas.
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
              aria-label="Pilih semua ujian pada daftar"
              className="w-4 h-4 text-[#0D1526] rounded border-[#CBD5E1]"
            />,
            'Ujian',
            'Tanggal',
            'Kesiapan',
            'Kelas & akses',
            'Aksi',
          ]}
          isEmpty={filteredExams.length === 0}
          emptyMessage="Tidak ada ujian yang cocok dengan filter. Coba kata kunci atau filter status lain."
        >
          {filteredExams.map((e) => {
            const isChecked = !!selectedIds[e.id];
            const openCls = getOpenClasses(e);
            const hasOpenClass = openCls.length > 0;
            const summaryStr = formatExamSummary(e.questions || []);

            return (
              <tr key={e.id} className="hover:bg-[#F8FAFC] transition-colors">
                {/* Checkbox */}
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

                {/* Title & Info Subtitle dengan Tag Mapel */}
                <td className="px-3.5 py-3.5 max-w-sm">
                  <div className="font-bold text-[13.5px] text-[#0D1526]">{e.title}</div>
                  <div className="text-[12px] text-[#64748B] flex items-center gap-2 mt-1 flex-wrap">
                    <span className="px-1.5 py-0.2 rounded text-[11px] font-semibold bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1]">
                      {e.subject}
                    </span>
                    <span>·</span>
                    <span>{summaryStr}</span>
                    <span>·</span>
                    <span className="font-mono">{e.durationMinutes} Menit</span>
                    <span>·</span>
                    <span>Oleh: {e.teacherName}</span>
                  </div>
                </td>

                {/* Date WITA */}
                <td className="px-3.5 py-3.5 whitespace-nowrap text-[12px] text-[#475569] font-medium">
                  {formatDateWita(e.created)}
                </td>

                {/* Kesiapan Badge */}
                <td className="px-3.5 py-3.5 whitespace-nowrap">
                  {e.archived ? (
                    <StatusBadge tone="neutral" label="Diarsipkan" />
                  ) : e.prep === 'READY' ? (
                    <StatusBadge tone="positive" label="Siap Digunakan" />
                  ) : (
                    <StatusBadge tone="neutral" label="Draf" />
                  )}
                </td>

                {/* Kelas & Akses */}
                <td className="px-3.5 py-3.5">
                  {e.prep === 'DRAFT' ? (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[12px] text-[#64748B] italic">Belum bisa dibuka</span>
                      {e.classes.length > 0 && (
                        <span className="text-[11.5px] text-[#64748B]">
                          Target: {e.classes.map((c) => `Kelas ${c}`).join(', ')}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {e.classes.map((cls) => {
                        const acc = e.accessMap[cls] || { status: 'NOT_OPEN' };
                        let tone: 'positive' | 'neutral' | 'critical' | 'info' = 'neutral';
                        let label = 'Belum Dibuka';

                        if (acc.status === 'OPEN') {
                          tone = 'positive';
                          label = 'Sedang Berlangsung';
                        } else if (acc.status === 'ACCESS_CLOSED') {
                          tone = 'critical';
                          label = 'Akses Ditutup';
                        } else if (acc.status === 'COMPLETED') {
                          tone = 'info';
                          label = 'Selesai';
                        }

                        return (
                          <div key={cls} className="flex items-center gap-1.5 text-[11.5px]">
                            <span className="px-1.5 py-0.5 font-mono font-semibold bg-white border border-[#CBD5E1] rounded text-[#334155]">
                              Kelas {cls}
                            </span>
                            <StatusBadge tone={tone} label={label} />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </td>

                {/* Aksi Berbasis Kelompok Ikon Kompak + Hover Tooltip */}
                <td className="px-3.5 py-3.5 whitespace-nowrap">
                  <div className="flex items-center gap-1">
                    {e.archived ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setPreviewExam(e)}
                          className="p-1.5 text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded transition-colors"
                          title="Pratinjau Soal Ujian"
                          aria-label={`Pratinjau ${e.title}`}
                        >
                          <Eye className="w-3.5 h-3.5 text-[#64748B]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(e)}
                          className="p-1.5 text-[#DC2626] bg-white border border-[#CBD5E1] hover:bg-[#FEF2F2] rounded transition-colors"
                          title="Hapus Permanen"
                          aria-label={`Hapus ${e.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : e.prep === 'DRAFT' ? (
                      <>
                        <Link
                          href={`/teacher/exams/new?id=${e.id}`}
                          className="p-1.5 text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded transition-colors inline-flex"
                          title="Lanjutkan Penyusunan Ujian"
                          aria-label={`Lanjutkan ${e.title}`}
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#64748B]" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPreviewExam(e)}
                          className="p-1.5 text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded transition-colors"
                          title="Pratinjau Soal Ujian"
                          aria-label={`Pratinjau ${e.title}`}
                        >
                          <Eye className="w-3.5 h-3.5 text-[#64748B]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleArchiveClick(e)}
                          className="p-1.5 text-[#64748B] bg-white border border-[#CBD5E1] hover:text-[#0D1526] hover:bg-[#F1F5F9] rounded transition-colors"
                          title="Arsipkan Ujian"
                          aria-label={`Arsipkan ${e.title}`}
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(e)}
                          className="p-1.5 text-[#DC2626] bg-white border border-[#CBD5E1] hover:bg-[#FEF2F2] rounded transition-colors"
                          title="Hapus Ujian"
                          aria-label={`Hapus ${e.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        {e.classes.length > 0 && (
                          <Link
                            href={`/teacher/monitoring?exam=${e.id}&class=${e.classes[0]}`}
                            title="Pantau Pengerjaan Siswa"
                            aria-label={`Pantau ${e.title}`}
                            className={`p-1.5 rounded transition-colors inline-flex ${
                              hasOpenClass
                                ? 'text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] hover:bg-[#DCFCE7]'
                                : 'text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC]'
                            }`}
                          >
                            <Activity className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        <Link
                          href={`/teacher/exams/new?id=${e.id}`}
                          title="Kelola Butir Soal"
                          aria-label={`Kelola butir soal ${e.title}`}
                          className="p-1.5 text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded transition-colors inline-flex"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#64748B]" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPreviewExam(e)}
                          title="Pratinjau Soal Ujian"
                          aria-label={`Pratinjau ${e.title}`}
                          className="p-1.5 text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#64748B]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleArchiveClick(e)}
                          title="Arsipkan Ujian"
                          aria-label={`Arsipkan ${e.title}`}
                          className="p-1.5 text-[#64748B] bg-white border border-[#CBD5E1] hover:text-[#0D1526] hover:bg-[#F1F5F9] rounded transition-colors"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(e)}
                          title="Hapus Ujian"
                          aria-label={`Hapus ${e.title}`}
                          className="p-1.5 text-[#DC2626] bg-white border border-[#CBD5E1] hover:bg-[#FEF2F2] rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </DataTable>

        {/* T-03: Modal Blokir jika Ujian Sedang Berlangsung */}
        {blockedModalData && (
          <ModalDialog
            isOpen={true}
            onClose={() => setBlockedModalData(null)}
            title="Tindakan Belum Dapat Dilakukan"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                Ujian <b>{blockedModalData.title}</b> sedang berlangsung di Kelas <b>{blockedModalData.classes.join(', ')}</b>.
              </p>
              <div className="p-3 bg-[#FFFBEB] rounded-[6px] border border-[#FDE68A] text-[12.5px] text-[#B45309]">
                <b>Aturan Keamanan (Baseline T-03):</b> Ujian yang sedang dikerjakan siswa tidak boleh diarsipkan atau dihapus. Minta Admin menutup atau menyelesaikan akses ujian terlebih dahulu.
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setBlockedModalData(null)}
                  className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                >
                  Mengerti
                </button>
              </div>
            </div>
          </ModalDialog>
        )}

        {/* Modal Konfirmasi Arsipkan Tunggal */}
        {archiveTarget && (
          <ModalDialog
            isOpen={true}
            onClose={() => setArchiveTarget(null)}
            title="Arsipkan Ujian?"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                <b>{archiveTarget.title}</b>
              </p>
              <p className="text-[12.5px] text-[#334155] leading-relaxed">
                Ujian disembunyikan dari daftar aktif Guru dan Admin serta tidak lagi ditawarkan kepada siswa. Nilai, jawaban, dan riwayat <b>tetap tersimpan</b>. Ujian dapat dilihat lewat filter <b>Diarsipkan</b>.
              </p>
              <div className="p-2.5 bg-[#F8FAFC] rounded-[6px] border border-[#E2E8F0] text-[11.5px] text-[#64748B]">
                Pengarsipan tidak menghapus data. Untuk menghapus, gunakan Hapus Permanen.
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

        {/* Modal Konfirmasi Arsipkan Massal */}
        {isBulkArchiveModalOpen && (
          <ModalDialog
            isOpen={true}
            onClose={() => setIsBulkArchiveModalOpen(false)}
            title={`Arsipkan ${selectedCount} Ujian?`}
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                Daftar ujian yang akan diarsipkan ({selectedCount}):
              </p>
              <ul className="list-disc list-inside text-[12.5px] text-[#475569] space-y-1 max-h-36 overflow-y-auto">
                {exams
                  .filter((e) => selectedIds[e.id])
                  .map((e) => (
                    <li key={e.id}>
                      <b>{e.title}</b> ({e.subject})
                    </li>
                  ))}
              </ul>
              <p className="text-[12.5px] text-[#334155] leading-relaxed">
                Ujian disembunyikan dari daftar aktif Guru dan Admin serta tidak lagi ditawarkan kepada siswa. Nilai, jawaban, dan riwayat <b>tetap tersimpan</b>. Ujian dapat dilihat lewat filter <b>Diarsipkan</b>.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBulkArchiveModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBulkArchive}
                  className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                >
                  Konfirmasi Arsipkan ({selectedCount})
                </button>
              </div>
            </div>
          </ModalDialog>
        )}

        {/* Modal Konfirmasi Hapus Tunggal (T-03 Detail Sesuai Prototype lines 671-674) */}
        {deleteTarget && (
          <ModalDialog
            isOpen={true}
            onClose={() => setDeleteTarget(null)}
            title="Hapus Ujian Secara Permanen?"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13.5px] font-bold text-[#0D1526]">
                {deleteTarget.title}
              </p>
              <div>
                <p className="text-[12.5px] text-[#334155] font-medium mb-1.5">
                  Yang akan ikut terhapus secara permanen:
                </p>
                <ul className="list-disc list-inside text-[12px] text-[#64748B] space-y-1">
                  <li>Naskah soal, kunci jawaban, dan pengaturan ujian</li>
                  <li>Pengaturan akses untuk <b>{deleteTarget.classes.length}</b> kelas</li>
                  <li>Percobaan siswa beserta seluruh jawaban dan nilainya</li>
                  <li>Izin remedial untuk ujian ini</li>
                </ul>
              </div>
              <div className="p-2.5 bg-[#FEF2F2] rounded-[6px] border border-[#FECACA] text-[11.5px] text-[#B91C1C]">
                Catatan audit tetap disimpan. Tindakan ini tidak dapat dibatalkan. Untuk hanya menyembunyikan ujian dengan nilai tetap tersimpan, gunakan <b>Arsipkan</b>.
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

        {/* Modal Konfirmasi Hapus Massal */}
        {isBulkDeleteModalOpen && (
          <ModalDialog
            isOpen={true}
            onClose={() => setIsBulkDeleteModalOpen(false)}
            title={`Hapus ${selectedCount} Ujian Secara Permanen?`}
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                Daftar ujian yang akan dihapus permanen ({selectedCount}):
              </p>
              <ul className="list-disc list-inside text-[12.5px] text-[#475569] space-y-1 max-h-36 overflow-y-auto">
                {exams
                  .filter((e) => selectedIds[e.id])
                  .map((e) => (
                    <li key={e.id}>
                      <b>{e.title}</b> ({e.subject})
                    </li>
                  ))}
              </ul>
              <div className="p-2.5 bg-[#FEF2F2] rounded-[6px] border border-[#FECACA] text-[11.5px] text-[#B91C1C]">
                <b>Peringatan:</b> Seluruh butir soal, kunci jawaban, dan riwayat nilai siswa pada ujian terpilih akan terhapus permanen. Tindakan tidak dapat dibatalkan.
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBulkDeleteModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBulkDelete}
                  className="px-4 py-1.5 rounded-[6px] bg-[#DC2626] text-white text-[13px] font-semibold hover:bg-[#B91C1C]"
                >
                  Konfirmasi Hapus Permanen ({selectedCount})
                </button>
              </div>
            </div>
          </ModalDialog>
        )}

        {/* Modal Pratinjau Ujian (exPreview) */}
        {previewExam && (
          <ExamPreviewModal
            isOpen={true}
            onClose={() => setPreviewExam(null)}
            title={previewExam.title}
            shuffleQ={previewExam.settings?.shuffleQ}
            shuffleOpt={previewExam.settings?.shuffleOpt}
            questions={previewExam.questions || []}
          />
        )}
      </div>
    </AppShell>
  );
}
