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
import { authService } from '@/lib/api/services/auth.service';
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
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';

export default function TeacherExamsPage() {
  const masterClasses = ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];

  const [exams, setExams] = useState<ExamItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState('Semua');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [openActionId, setOpenActionId] = useState<string | null>(null);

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
      if (!authStore.getAccessToken()) {
        await authService.initSession().catch(() => {});
      }
      const data = await examsService.getExams();
      const mockList = getMockExams();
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

        // Sertakan ujian draf/lokal yang baru dibuat di memori bila belum tersinkron
        const dbIds = new Set(mapped.map((m) => m.id));
        const extraMocks = mockList.filter(
          (m) => !dbIds.has(m.id) && m.title.trim().length > 0 && !m.title.toLowerCase().includes('simulasi'),
        );
        setExams([...mapped, ...extraMocks]);
      } else {
        setExams(mockList.filter((m) => !m.title.toLowerCase().includes('simulasi')));
      }
    } catch (err) {
      console.warn('API exams unreachable, using fallback:', err);
      setExams(getMockExams().filter((m) => !m.title.toLowerCase().includes('simulasi')));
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

  const handleConfirmArchive = async () => {
    if (!archiveTarget) return;
    try {
      if (archiveTarget.id.startsWith('e')) {
        archiveMockExam(archiveTarget.id);
      } else {
        await examsService.updateExam(archiveTarget.id, { is_archived: true } as any);
      }
      showToast(`1 ujian diarsipkan. Nilai dan riwayat tetap tersimpan.`);
      await fetchExams();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Gagal mengarsipkan ujian.');
    }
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

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.id.startsWith('e')) {
        deleteMockExam(deleteTarget.id);
      } else {
        await examsService.deleteExam(deleteTarget.id);
      }
      showToast(`1 ujian dan data terkaitnya dihapus permanen.`);
      await fetchExams();
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Gagal menghapus ujian.');
    }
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

  const handleConfirmBulkArchive = async () => {
    const selectedList = exams.filter((e) => selectedIds[e.id]);
    const count = selectedList.length;
    try {
      await Promise.all(
        selectedList.map(async (e) => {
          if (e.id.startsWith('e')) {
            archiveMockExam(e.id);
          } else {
            await examsService.updateExam(e.id, { is_archived: true } as any);
          }
        })
      );
      showToast(`${count} ujian diarsipkan. Nilai dan riwayat tetap tersimpan.`);
      await fetchExams();
    } catch (err: any) {
      showToast('Sebagian ujian gagal diarsipkan.');
    }
    setSelectedIds({});
    setIsBulkArchiveModalOpen(false);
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

  const handleConfirmBulkDelete = async () => {
    const selectedList = exams.filter((e) => selectedIds[e.id]);
    const count = selectedList.length;
    try {
      await Promise.all(
        selectedList.map(async (e) => {
          if (e.id.startsWith('e')) {
            deleteMockExam(e.id);
          } else {
            await examsService.deleteExam(e.id);
          }
        })
      );
      showToast(`${count} ujian dan data terkaitnya dihapus permanen.`);
      await fetchExams();
    } catch (err: any) {
      showToast('Sebagian ujian gagal dihapus.');
    }
    setSelectedIds({});
    setIsBulkDeleteModalOpen(false);
  };

  const handlePreviewClick = async (exam: ExamItem) => {
    setOpenActionId(null);
    try {
      const detail = await examsService.getExamById(exam.id);
      if (detail && Array.isArray(detail.questions)) {
        setPreviewExam({
          ...exam,
          questions: detail.questions.map((q: any) => ({
            id: q.id || q.questionId,
            type: q.type || 'SINGLE_CHOICE',
            prompt: q.prompt || q.stem || '',
            options: Array.isArray(q.options)
              ? q.options.map((opt: any, idx: number) => ({
                  id: opt.id || String.fromCharCode(65 + idx),
                  text: typeof opt === 'string' ? opt : opt.text || '',
                  isCorrect: Boolean(opt.isCorrect),
                }))
              : [],
            points: Number(q.weight) || Number(q.points) || 1,
          })),
        });
        return;
      }
    } catch (err) {
      console.warn('Gagal memuat detail butir soal untuk pratinjau:', err);
    }
    setPreviewExam(exam);
  };

  const handleMarkReady = async (exam: ExamItem) => {
    try {
      if (exam.id.startsWith('e')) {
        setExams((prev) =>
          prev.map((it) => (it.id === exam.id ? { ...it, prep: 'READY' } : it))
        );
        showToast(`Ujian "${exam.title}" berhasil ditandai Siap Digunakan. Admin kini dapat membuka akses kelas.`);
        return;
      }
      await examsService.updateStatus(exam.id, 'PUBLISHED');
      showToast(`Ujian "${exam.title}" berhasil ditandai Siap Digunakan. Admin kini dapat membuka akses kelas.`);
      await fetchExams();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Gagal menandai ujian sebagai siap digunakan.';
      alert(Array.isArray(msg) ? msg.join('\n') : msg);
    }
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

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <Link
              href="/teacher/question-banks"
              className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[12px] sm:text-[12.5px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors flex-1 sm:flex-initial text-center whitespace-nowrap shadow-xs"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Bank Soal</span>
            </Link>

            <Link
              href="/teacher/exams/new"
              className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[12px] sm:text-[12.5px] font-semibold hover:bg-[#1E293B] transition-colors shadow-xs flex-1 sm:flex-initial text-center whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-white" />
              <span>Buat Ujian Baru</span>
            </Link>
          </div>
        </div>

        {/* Filter Controls Bar 2-Tier Bebas Tabrakan (HP, Tablet, Desktop) */}
        <div className="bg-white p-3 sm:p-3.5 rounded-[8px] border border-[#E3E8F0] space-y-2.5 overflow-hidden">
          {/* Tier 1: Input Pencarian Full Width */}
          <div className="relative w-full">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul ujian atau mata pelajaran..."
              className="w-full pl-9 pr-3.5 py-2 text-[12px] sm:text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white"
            />
          </div>

          {/* Tier 2: Filter Dropdown & Counter Wrap-Safe */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-0.5">
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-1.5 w-full sm:w-auto min-w-0">
                <span className="text-[12px] font-semibold text-[#64748B] shrink-0">Kelas:</span>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full sm:w-auto max-w-full min-w-0 truncate px-2.5 py-1.5 text-[12px] sm:text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium"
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

              <div className="flex items-center gap-1.5 w-full sm:w-auto min-w-0">
                <span className="text-[12px] font-semibold text-[#64748B] shrink-0">Status:</span>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full sm:w-auto max-w-full min-w-0 truncate px-2.5 py-1.5 text-[12px] sm:text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium"
                  aria-label="Filter status ujian"
                >
                  <option value="Semua">Semua status</option>
                  <option value="OPEN">Sedang berlangsung</option>
                  <option value="NOT_OPEN">Belum dimulai</option>
                  <option value="CLOSED">Akses ditutup</option>
                  <option value="READY">Siap digunakan</option>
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

            <div className="text-[12px] text-[#64748B] font-medium shrink-0 ml-auto">
              Total:{' '}
              <span className="font-bold text-[#0D1526] font-mono">
                {filteredExams.length}
              </span>{' '}
              ujian terdaftar
            </div>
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
            'Judul Ujian',
            'Kesiapan',
            'Status Akses',
            'Aksi',
          ]}
          isEmpty={filteredExams.length === 0}
          emptyMessage="Tidak ada ujian yang cocok dengan filter. Coba kata kunci atau filter status lain."
        >
          {filteredExams.map((e) => {
            const isChecked = !!selectedIds[e.id];
            const openCls = getOpenClasses(e);
            const hasOpenClass = openCls.length > 0;

            return (
              <tr key={e.id} className="hover:bg-[#F8FAFC] transition-colors">
                {/* Checkbox */}
                <td className="px-3.5 py-3 w-10">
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

                {/* Judul Ujian (Murni Satu Baris Tegas Tanpa Badge Mapel Berulang) */}
                <td className="px-3.5 py-3 whitespace-nowrap">
                  <span className="font-semibold text-[13.5px] text-[#0D1526]">
                    {e.title}
                  </span>
                </td>

                {/* Kesiapan Badge */}
                <td className="px-3.5 py-3 whitespace-nowrap">
                  {e.archived ? (
                    <StatusBadge tone="neutral" label="Diarsipkan" />
                  ) : e.prep === 'READY' ? (
                    <StatusBadge tone="positive" label="Siap Digunakan" />
                  ) : (
                    <StatusBadge tone="neutral" label="Draf" />
                  )}
                </td>

                {/* Status Akses Ringkas */}
                <td className="px-3.5 py-3 whitespace-nowrap">
                  {e.prep === 'DRAFT' ? (
                    <span className="text-[12px] text-[#64748B] italic">Belum dibuka (Draf)</span>
                  ) : selectedClass !== 'Semua' ? (
                    (() => {
                      const acc = e.accessMap[selectedClass] || { status: 'NOT_OPEN' };
                      if (acc.status === 'OPEN') return <StatusBadge tone="positive" label="Sedang Berlangsung" />;
                      if (acc.status === 'ACCESS_CLOSED') return <StatusBadge tone="critical" label="Akses Ditutup" />;
                      if (acc.status === 'COMPLETED') return <StatusBadge tone="info" label="Selesai" />;
                      return <StatusBadge tone="neutral" label="Belum Dibuka" />;
                    })()
                  ) : (
                    (() => {
                      if (hasOpenClass) return <StatusBadge tone="positive" label="Sedang Berlangsung" />;
                      const allClosed = e.classes.length > 0 && e.classes.every(
                        (c) => e.accessMap[c]?.status === 'COMPLETED' || e.accessMap[c]?.status === 'ACCESS_CLOSED'
                      );
                      if (allClosed) return <StatusBadge tone="info" label="Selesai" />;
                      return <StatusBadge tone="neutral" label="Belum Dibuka" />;
                    })()
                  )}
                </td>

                {/* Aksi Dropdown Menu */}
                <td className="px-3.5 py-3 whitespace-nowrap text-right">
                  <div className="relative inline-block text-left">
                    <button
                      type="button"
                      onClick={() => setOpenActionId(openActionId === e.id ? null : e.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-semibold text-[#0D1526] bg-white border border-[#CBD5E1] rounded-[6px] hover:bg-[#F8FAFC] shadow-2xs transition-colors"
                      aria-expanded={openActionId === e.id}
                      aria-label={`Pilihan aksi untuk ${e.title}`}
                    >
                      <span>Aksi</span>
                      <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
                    </button>

                    {openActionId === e.id && (
                      <>
                        <div
                          className="fixed inset-0 z-30"
                          onClick={() => setOpenActionId(null)}
                        />
                        <div className="absolute right-0 mt-1 w-44 rounded-[8px] bg-white border border-[#E3E8F0] shadow-lg z-40 py-1 divide-y divide-[#F1F5F9] text-left animate-in fade-in zoom-in-95 duration-100">
                          <div className="py-1">
                            <button
                              type="button"
                              onClick={() => handlePreviewClick(e)}
                              className="w-full text-left px-3 py-1.5 text-[12px] text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2 font-medium transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#64748B]" />
                              <span>Pratinjau</span>
                            </button>

                            {!e.archived && e.prep === 'DRAFT' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenActionId(null);
                                    handleMarkReady(e);
                                  }}
                                  className="w-full text-left px-3 py-1.5 text-[12px] text-[#15803D] hover:bg-[#F0FDF4] flex items-center gap-2 font-semibold transition-colors"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                                  <span>Tandai Siap Digunakan</span>
                                </button>

                                <Link
                                  href={`/teacher/exams/new?id=${e.id}`}
                                  onClick={() => setOpenActionId(null)}
                                  className="w-full text-left px-3 py-1.5 text-[12px] text-[#334155] hover:bg-[#F8FAFC] flex items-center gap-2 font-medium transition-colors"
                                >
                                  <Edit3 className="w-3.5 h-3.5 text-[#64748B]" />
                                  <span>Sunting Draf</span>
                                </Link>
                              </>
                            )}

                            {!e.archived && e.prep === 'READY' && e.classes.length > 0 && (
                              <Link
                                href={`/teacher/monitoring?exam=${e.id}&class=${e.classes[0]}`}
                                onClick={() => setOpenActionId(null)}
                                className="w-full text-left px-3 py-1.5 text-[12px] text-[#15803D] hover:bg-[#F0FDF4] flex items-center gap-2 font-semibold transition-colors"
                              >
                                <Activity className="w-3.5 h-3.5 text-[#15803D]" />
                                <span>Pantau</span>
                              </Link>
                            )}
                          </div>

                          <div className="py-1">
                            {!e.archived && (
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionId(null);
                                  handleArchiveClick(e);
                                }}
                                className="w-full text-left px-3 py-1.5 text-[12px] text-[#475569] hover:bg-[#F8FAFC] flex items-center gap-2 font-medium transition-colors"
                              >
                                <Archive className="w-3.5 h-3.5 text-[#64748B]" />
                                <span>Arsipkan</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setOpenActionId(null);
                                handleDeleteClick(e);
                              }}
                              className="w-full text-left px-3 py-1.5 text-[12px] text-[#DC2626] hover:bg-[#FEF2F2] flex items-center gap-2 font-medium transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-[#DC2626]" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </div>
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
                  className="px-3.5 py-1.5 rounded-[6px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13px] font-medium shadow-xs transition-colors"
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
                  className="px-3.5 py-1.5 rounded-[6px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13px] font-medium shadow-xs transition-colors"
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
                  className="px-3.5 py-1.5 rounded-[6px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13px] font-medium shadow-xs transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] transition-colors"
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
                  className="px-3.5 py-1.5 rounded-[6px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13px] font-medium shadow-xs transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBulkDelete}
                  className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] transition-colors"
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
