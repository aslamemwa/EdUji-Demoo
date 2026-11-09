'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { ExcelPreviewModal } from '@/components/grading/excel-preview-modal';
import { StudentDetailModal } from '@/components/monitoring/student-detail-modal';
import { ExamItem, getMockExams, getMockExamById } from '@/lib/mock-exams';
import { examsService } from '@/lib/api/services/exams.service';
import { authService } from '@/lib/api/services/auth.service';
import { authStore } from '@/lib/api/auth-store';
import {
  StudentParticipant,
  getParticipantsForExam,
  getStudentDetail,
  computeStudentSummary,
  publishExamResults,
} from '@/lib/mock-monitoring';
import {
  GradingItem,
  INITIAL_GRADING_ITEMS,
  INITIAL_STUDENT_RESULTS,
} from '@/lib/mock-grading';
import {
  FileSearch,
  ArrowLeft,
  CheckCircle2,
  Check,
  FileSpreadsheet,
  Send,
  Search,
  Filter,
  CheckSquare,
  Square,
  Sparkles,
} from 'lucide-react';

const MASTER_CLASSES = ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];

function ResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const role = searchParams.get('role');
  const isAdmin = role === 'admin';

  // Exams & Classes selection
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>('e1');
  const [selectedClass, setSelectedClass] = useState<string>('4A');

  // Participants & Grading State
  const [participants, setParticipants] = useState<StudentParticipant[]>([]);
  const [activeStudent, setActiveStudent] = useState<StudentParticipant | null>(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [publishedMap, setPublishedMap] = useState<Record<string, boolean>>({});
  const [filterTag, setFilterTag] = useState<'Semua' | 'review' | 'done' | 'pub'>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);

  // Sync state & default params on mount (Realtime PostgreSQL + Fallback Mock)
  useEffect(() => {
    let isMounted = true;
    async function loadExams() {
      let combinedExams = getMockExams().filter((e) => !e.title.toLowerCase().includes('simulasi'));
      try {
        if (!authStore.getAccessToken()) {
          await authService.initSession().catch(() => {});
        }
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
            classes: Array.isArray(e.classes) && e.classes.length > 0 ? e.classes : MASTER_CLASSES,
            accessMap: e.accessMap || {},
            questionsCount: Number(e.questionCount) || Number(e.questionsCount) || 0,
            totalPoints: Number(e.totalPoints) || 100,
            archived: e.status === 'ARCHIVED',
          }));
          const dbIds = new Set(mapped.map((m) => m.id));
          const extraMocks = combinedExams.filter((m) => !dbIds.has(m.id));
          combinedExams = [...mapped, ...extraMocks];
        }
      } catch (err) {
        console.warn('Backend exams fetch failed, fallback to mock in results:', err);
      }

      if (!isMounted) return;
      setExams(combinedExams);

      const paramExam = searchParams.get('exam');
      const paramClass = searchParams.get('class');

      const activeExamId = paramExam && combinedExams.some((e) => e.id === paramExam) 
        ? paramExam 
        : (combinedExams[0]?.id || 'e1');
      setSelectedExamId(activeExamId);

      const ex = combinedExams.find((e) => e.id === activeExamId);
      const availableClasses = ex?.classes && ex.classes.length > 0 ? ex.classes : MASTER_CLASSES;

      const activeClass = paramClass && availableClasses.includes(paramClass) ? paramClass : availableClasses[0];
      setSelectedClass(activeClass);

      const list = getParticipantsForExam(activeExamId, activeClass);
      setParticipants(list);
    }
    loadExams();
    return () => {
      isMounted = false;
    };
  }, [searchParams]);

  // Update participants when exam or class changes
  const handleExamChange = (newExamId: string) => {
    setSelectedExamId(newExamId);
    setSelectedStudentIds([]);
    const ex = exams.find((e) => e.id === newExamId);
    const availableClasses = ex?.classes && ex.classes.length > 0 ? ex.classes : MASTER_CLASSES;
    const newClass = availableClasses.includes(selectedClass) ? selectedClass : availableClasses[0];
    setSelectedClass(newClass);
    const list = getParticipantsForExam(newExamId, newClass);
    setParticipants(list);
  };

  const handleClassChange = (newClass: string) => {
    setSelectedClass(newClass);
    setSelectedStudentIds([]);
    const list = getParticipantsForExam(selectedExamId, newClass);
    setParticipants(list);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const currentExam = useMemo(() => {
    return exams.find((e) => e.id === selectedExamId) || exams[0];
  }, [exams, selectedExamId]);

  const availableClassesForExam = useMemo(() => {
    return currentExam?.classes && currentExam.classes.length > 0 ? currentExam.classes : MASTER_CLASSES;
  }, [currentExam]);

  // Sync participants and recalculate score when graded in modal
  const handleStudentGraded = () => {
    if (selectedExamId && selectedClass) {
      const list = getParticipantsForExam(selectedExamId, selectedClass);
      setParticipants([...list]);
      showToast('Nilai lembar jawaban siswa berhasil diperbarui!');
    }
  };

  // Toggle selection for batch publish
  const handleToggleStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedStudentIds.length === filteredParticipants.length) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(filteredParticipants.map((p) => p.id));
    }
  };

  const handlePublishSelected = () => {
    if (selectedStudentIds.length === 0) return;
    const updated = { ...publishedMap };
    selectedStudentIds.forEach((id) => {
      updated[id] = true;
    });
    setPublishedMap(updated);
    publishExamResults(selectedExamId, selectedClass);
    showToast(`Hasil ujian untuk ${selectedStudentIds.length} siswa berhasil dipublikasikan!`);
    setSelectedStudentIds([]);
  };

  // Filter participants
  const filteredParticipants = useMemo(() => {
    return participants.filter((p) => {
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = p.studentName.toLowerCase().includes(query);
        const matchesId = p.studentId.toLowerCase().includes(query);
        if (!matchesName && !matchesId) return false;
      }

      // Tab tag filter
      const isNeedsReview = (p.pendingReviewCount ?? 0) > 0 || Boolean(p.needsReview);
      const isPublished = publishedMap[p.id];

      if (filterTag === 'review') return isNeedsReview;
      if (filterTag === 'done') return !isNeedsReview;
      if (filterTag === 'pub') return isPublished;
      return true;
    });
  }, [participants, searchQuery, filterTag, publishedMap]);

  // Summary Metrics
  const totalStudents = participants.length;
  const countNeedsReview = participants.filter((p) => (p.pendingReviewCount ?? 0) > 0 || Boolean(p.needsReview)).length;
  const countDone = totalStudents - countNeedsReview;
  const countPublished = participants.filter((p) => publishedMap[p.id]).length;

  const chips = [
    { id: 'Semua' as const, label: `Semua Siswa (${totalStudents})` },
    { id: 'review' as const, label: `Perlu diperiksa (${countNeedsReview})` },
    { id: 'done' as const, label: `Selesai dinilai (${countDone})` },
    { id: 'pub' as const, label: `Terpublikasi (${countPublished})` },
  ];

  const monUrl = isAdmin ? '/teacher/monitoring?role=admin' : '/teacher/monitoring';

  return (
    <AppShell initialRole={isAdmin ? 'admin' : 'teacher'} currentPath="/teacher/results">
      <div className="space-y-6">
        {/* Toast Notifikasi Mengambang */}
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2 border border-[#334155] animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
          <div>
            <h1 className="text-[20px] font-bold text-[#0D1526]">
              Rekap Nilai dan Hasil Ujian
            </h1>
            <p className="text-[13px] text-[#64748B]">
              Ringkasan nilai otomatis, pemeriksaan jawaban esai, dan publikasi nilai siswa SDIT Al-Farih
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <Link
              href={monUrl}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Pemantauan Ujian</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsExcelModalOpen(true)}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#166534] bg-[#F0FDF4] border border-[#BBF7D0] rounded-[4px] hover:bg-[#DCFCE7] transition-colors shadow-xs"
              title="Ekspor Rekap Nilai ke Excel"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>Ekspor Excel</span>
            </button>
          </div>
        </div>

        {/* Filter Bar Terintegrasi Berkesinambungan: "Soal Saya" & Kelas */}
        <div className="bg-white p-3.5 sm:p-4 rounded-[8px] border border-[#E3E8F0] shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Dropdown Soal Saya / Pilihan Ujian */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#64748B] mb-1">
                  Ujian / Soal Saya:
                </label>
                <select
                  value={selectedExamId}
                  onChange={(e) => handleExamChange(e.target.value)}
                  className="w-full px-3 py-1.5 text-[12.5px] font-semibold border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white text-[#0D1526]"
                  aria-label="Pilih paket ujian"
                >
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.title} ({ex.subject})
                    </option>
                  ))}
                </select>
              </div>

              {/* Dropdown Pilihan Kelas */}
              <div>
                <label className="block text-[11.5px] font-semibold text-[#64748B] mb-1">
                  Kelas yang Diampu:
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => handleClassChange(e.target.value)}
                  className="w-full px-3 py-1.5 text-[12.5px] font-semibold border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white text-[#0D1526]"
                  aria-label="Pilih kelas"
                >
                  {availableClassesForExam.map((c) => (
                    <option key={c} value={c}>
                      Kelas {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Input Pencarian Siswa */}
            <div className="w-full md:w-64 self-end">
              <label className="block text-[11.5px] font-semibold text-[#64748B] mb-1">
                Cari Siswa:
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Nama atau NIS siswa..."
                  className="w-full pl-8 pr-3 py-1.5 text-[12px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Summary Metric Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3" role="region" aria-label="Ringkasan penilaian">
          <div className="p-3 bg-white border border-[#CBD5E1] rounded-[6px]">
            <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
              Ujian & Kelas
            </div>
            <div className="text-[13.5px] font-bold text-[#0D1526] mt-0.5 truncate" title={currentExam?.title}>
              {currentExam?.title || 'Ulangan IPAS'}
            </div>
            <div className="text-[11px] text-[#64748B]">Kelas {selectedClass} · {currentExam?.subject}</div>
          </div>

          <div className="p-3 bg-white border border-[#CBD5E1] rounded-[6px]">
            <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
              Jumlah Siswa
            </div>
            <div className="text-[14px] font-bold text-[#0D1526] mt-0.5 font-mono">
              {totalStudents} siswa
            </div>
            <div className="text-[11px] text-[#64748B]">Terdaftar di kelas {selectedClass}</div>
          </div>

          <div className={`p-3 bg-white border rounded-[6px] ${countNeedsReview > 0 ? 'border-[#F59E0B] bg-[#FFFBEB]' : 'border-[#CBD5E1]'}`}>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
              Perlu Diperiksa
            </div>
            <div className={`text-[14px] font-bold mt-0.5 font-mono ${countNeedsReview > 0 ? 'text-[#B45309]' : 'text-[#0D1526]'}`}>
              {countNeedsReview} siswa
            </div>
            <div className="text-[11px] text-[#64748B]">
              {countNeedsReview > 0 ? 'Menunggu pemeriksaan esai' : 'Semua butir telah dinilai'}
            </div>
          </div>

          <div className={`p-3 bg-white border rounded-[6px] ${countDone > 0 ? 'border-[#10B981] bg-[#F0FDF4]' : 'border-[#CBD5E1]'}`}>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
              Selesai Dinilai
            </div>
            <div className={`text-[14px] font-bold mt-0.5 font-mono ${countDone > 0 ? 'text-[#15803D]' : 'text-[#0D1526]'}`}>
              {countDone} siswa
            </div>
            <div className="text-[11px] text-[#64748B]">{countPublished} telah dipublikasikan</div>
          </div>
        </div>

        {/* Filter Chips & Batch Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {chips.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilterTag(c.id)}
                className={`px-3 py-1.5 text-[12px] font-semibold rounded-[4px] transition-colors ${
                  filterTag === c.id
                    ? 'bg-[#0D1526] text-white shadow-xs'
                    : 'bg-white text-[#475569] border border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Tombol Publikasi Hasil Berdasarkan Siswa Terpilih (Batch Action) */}
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-[#64748B] font-medium">
              Terpilih: <b>{selectedStudentIds.length}</b> siswa
            </span>
            <button
              type="button"
              onClick={handlePublishSelected}
              disabled={selectedStudentIds.length === 0}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-semibold rounded-[4px] transition-colors shadow-xs ${
                selectedStudentIds.length > 0
                  ? 'bg-[#0D1526] text-white hover:bg-[#1E293B] cursor-pointer'
                  : 'bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publikasi Hasil ({selectedStudentIds.length})</span>
            </button>
          </div>
        </div>

        {/* Results Table */}
        <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-xs">
          {filteredParticipants.length > 0 ? (
            <div className="overflow-x-auto overflow-y-auto max-h-[60vh] touch-scroll relative">
              <table className="w-full text-left text-[13px] border-collapse min-w-[760px]">
                <thead className="sticky top-0 z-10 bg-[#F8FAFC] shadow-[0_1px_0_0_#CBD5E1]">
                  <tr className="bg-[#F8FAFC] text-[#334155]">
                    <th className="py-3 px-3 w-10 text-center bg-[#F8FAFC]">
                      <button
                        type="button"
                        onClick={handleToggleSelectAll}
                        className="p-1 hover:bg-[#E2E8F0] rounded text-[#475569]"
                        title="Pilih Semua Siswa"
                      >
                        {selectedStudentIds.length > 0 &&
                        selectedStudentIds.length === filteredParticipants.length ? (
                          <CheckSquare className="w-4 h-4 text-[#2563EB]" />
                        ) : (
                          <Square className="w-4 h-4 text-[#94A3B8]" />
                        )}
                      </button>
                    </th>
                    <th className="py-3 px-4 font-semibold bg-[#F8FAFC]">Siswa</th>
                    <th className="py-3 px-4 font-semibold text-center w-28 bg-[#F8FAFC]">Status Ujian</th>
                    <th className="py-3 px-4 font-semibold text-center w-48 bg-[#F8FAFC]">Nilai Otomatis</th>
                    <th className="py-3 px-4 font-semibold text-center w-44 bg-[#F8FAFC]">Status Penilaian</th>
                    <th className="py-3 px-4 font-semibold text-center w-52 bg-[#F8FAFC]">Nilai Akhir</th>
                    <th className="py-3 px-4 font-semibold text-center w-36 bg-[#F8FAFC]">Publikasi</th>
                    <th className="py-3 px-4 font-semibold text-right w-44 bg-[#F8FAFC]">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredParticipants.map((p) => {
                    const isSelected = selectedStudentIds.includes(p.id);
                    const isNeedsReview = (p.pendingReviewCount ?? 0) > 0 || Boolean(p.needsReview);
                    const isPublished = publishedMap[p.id];
                    const maxScore = currentExam?.totalPoints || 100;

                    return (
                      <tr
                        key={p.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-[#F0F7FF]' : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {/* Checkbox Kolom */}
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleStudent(p.id)}
                            className="p-1 hover:bg-[#E2E8F0] rounded"
                          >
                            {isSelected ? (
                              <CheckSquare className="w-4 h-4 text-[#2563EB]" />
                            ) : (
                              <Square className="w-4 h-4 text-[#94A3B8]" />
                            )}
                          </button>
                        </td>

                        {/* Info Siswa */}
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#0D1526]">{p.studentName}</div>
                          <div className="text-[11px] text-[#64748B]">
                            NIS: {p.studentId} · Kelas {p.classGroup}
                          </div>
                        </td>

                        {/* Status Pengerjaan */}
                        <td className="py-3 px-4 text-center">
                          {p.status === 'SUBMITTED' ? (
                            <span className="text-[11.5px] font-semibold text-[#166534]">
                              Sudah Mengirim
                            </span>
                          ) : p.status === 'IN_PROGRESS' ? (
                            <span className="text-[11.5px] font-semibold text-[#D97706]">
                              Sedang Mengerjakan
                            </span>
                          ) : (
                            <span className="text-[11.5px] font-semibold text-[#64748B]">
                              Belum Mulai
                            </span>
                          )}
                          {p.submittedAt && (
                            <div className="text-[10px] text-[#94A3B8] font-mono mt-0.5">
                              {p.submittedAt}
                            </div>
                          )}
                        </td>

                        {/* Nilai Sementara Otomatis (PG & B-S) */}
                        <td className="py-3 px-4 text-center">
                          <div className="font-mono font-bold text-[#0D1526] text-[13.5px]">
                            {p.provScore !== undefined ? `${p.provScore} / ${maxScore}` : '—'}
                          </div>
                          <div className="text-[10.5px] text-[#64748B]">
                            (Skor otomatis PG &amp; B/S)
                          </div>
                        </td>

                        {/* Status Penilaian */}
                        <td className="py-3 px-4 text-center">
                          {isNeedsReview ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                              <FileSearch className="w-3 h-3 text-[#D97706]" />
                              <span>Perlu diperiksa ({p.pendingReviewCount || 1})</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                              <Check className="w-3 h-3 text-[#16A34A]" />
                              <span>Selesai dinilai</span>
                            </span>
                          )}
                        </td>

                        {/* Nilai Akhir */}
                        <td className="py-3 px-4 text-center">
                          {p.finalScore === null || p.finalScore === undefined || isNeedsReview ? (
                            <span className="text-[11.5px] text-[#64748B] italic">
                              Belum Final (menunggu pemeriksaan)
                            </span>
                          ) : (
                            <div>
                              <b className="font-mono font-bold text-[14px] text-[#0D1526]">
                                {p.finalScore} / {maxScore}
                              </b>{' '}
                              <span className="text-[10.5px] text-[#64748B] block">
                                (Nilai Akhir Sah)
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Status Publikasi */}
                        <td className="py-3 px-4 text-center">
                          {isPublished ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                              <CheckCircle2 className="w-3 h-3 text-[#16A34A]" />
                              <span>Terpublikasi</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-[11px] font-medium text-[#64748B] bg-[#F1F5F9] border border-[#CBD5E1] px-2 py-0.5 rounded">
                              Belum dipublikasikan
                            </span>
                          )}
                        </td>

                        {/* Tombol Aksi: Tinjau Jawaban (Floating Modal) */}
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setActiveStudent(p)}
                              className={`px-3 py-1 text-[12px] font-semibold rounded-[4px] transition-colors shadow-2xs ${
                                isNeedsReview
                                  ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                                  : 'bg-white text-[#334155] border border-[#CBD5E1] hover:bg-[#F8FAFC]'
                              }`}
                            >
                              {isNeedsReview ? 'Beri Nilai' : 'Tinjau Jawaban'}
                            </button>

                            {typeof p.finalScore === 'number' && p.finalScore < 75 && (
                              <Link
                                href={`/teacher/remedial/new?student=${encodeURIComponent(p.studentName)}`}
                                className="px-2.5 py-1 text-[11px] font-semibold text-[#0284C7] bg-[#E0F2FE] border border-[#BAE6FD] rounded hover:bg-[#BAE6FD] transition-colors"
                              >
                                Remedial
                              </Link>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-[#64748B] space-y-1">
              <h2 className="text-[15px] font-bold text-[#0D1526]">
                Tidak ada data siswa pada filter ini.
              </h2>
              <p className="text-[12.5px]">
                Silakan ganti pilihan ujian, kelas, atau kata kunci pencarian.
              </p>
            </div>
          )}
        </div>

        {/* Modal Dialog Inspeksi Lembar Jawaban Siswa — Floating Modal with Backdrop Blur (Batch 5 Mandate) */}
        {activeStudent && currentExam && (
          <StudentDetailModal
            isOpen={true}
            onClose={() => setActiveStudent(null)}
            exam={currentExam}
            classId={selectedClass}
            student={activeStudent}
            onGraded={handleStudentGraded}
            isAdminView={isAdmin}
          />
        )}

        {/* Modal Pratinjau & Ekspor Excel (D-20, D-65) */}
        <ExcelPreviewModal
          isOpen={isExcelModalOpen}
          onClose={() => setIsExcelModalOpen(false)}
          examTitle={currentExam?.title || 'Ulangan IPAS'}
          subject={currentExam?.subject || 'IPAS'}
          cls={selectedClass}
          students={INITIAL_STUDENT_RESULTS}
          gradingItems={INITIAL_GRADING_ITEMS}
        />
      </div>
    </AppShell>
  );
}

export default function TeacherResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F3F5F9] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
          Memuat rekap hasil ujian...
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
