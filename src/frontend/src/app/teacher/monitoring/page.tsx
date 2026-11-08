'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { StudentDetailModal } from '@/components/monitoring/student-detail-modal';
import { ExamItem, getMockExams, getMockExamById } from '@/lib/mock-exams';
import { authStore } from '@/lib/api/auth-store';
import {
  StudentParticipant,
  getParticipantsForExam,
  isExamPublished,
  publishExamResults,
  getStudentDetail,
  computeStudentSummary,
} from '@/lib/mock-monitoring';
import {
  Activity,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ArrowLeft,
  FileCheck,
  HelpCircle,
  Lock,
} from 'lucide-react';

const MASTER_CLASSES = ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];

function TeacherMonitoringInner() {
  const searchParams = useSearchParams();
  const roleParam = searchParams.get('role');
  const isAdmin = roleParam === 'admin';

  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'working' | 'submitted' | 'results'>('working');
  const [onlyUngraded, setOnlyUngraded] = useState<boolean>(false);

  // Active student detail modal (W13)
  const [activeStudent, setActiveStudent] = useState<StudentParticipant | null>(null);

  // Publish modal
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [exams, setExams] = useState<ExamItem[]>([]);
  const [participants, setParticipants] = useState<StudentParticipant[]>([]);

  // Sync params on mount (default ke Kelas 4A dan ujian e1 agar tabel contoh pemantauan langsung tampil)
  useEffect(() => {
    const cls = searchParams.get('class');
    const ex = searchParams.get('exam');
    if (cls && MASTER_CLASSES.includes(cls)) {
      setSelectedClass(cls);
    } else if (!cls && !selectedClass) {
      setSelectedClass('4A');
    }
    if (ex) {
      setSelectedExamId(ex);
    } else if (!ex && !selectedExamId) {
      setSelectedExamId('e1');
    }
    setExams(getMockExams());
  }, [searchParams]);

  useEffect(() => {
    if (selectedExamId && selectedClass) {
      setParticipants(getParticipantsForExam(selectedExamId, selectedClass));
    } else {
      setParticipants([]);
    }
  }, [selectedExamId, selectedClass]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const currentExam = selectedExamId ? getMockExamById(selectedExamId) : null;
  const currentUser = authStore.getCurrentUser();
  const isTeacher = currentUser?.role === 'TEACHER';

  // Guru memantau ujian kelas saat dibuka aksesnya oleh admin (PRD §3.2, D-50, D-71)
  const readyClassExams = selectedClass
    ? exams.filter((e) => {
        if (!e.classes.includes(selectedClass) || e.prep !== 'READY' || e.archived) return false;
        if (isTeacher && currentUser) {
          const isSampleExam = e.id.startsWith('e'); // Data contoh bawaan sistem (e1 s.d. e5) selalu tersedia untuk pemantauan live
          const teacherNameLower = (e.teacherName || '').toLowerCase();
          const userFullLower = (currentUser.fullName || '').toLowerCase();
          const userNameLower = (currentUser.username || '').toLowerCase();
          const matchName = (userFullLower && teacherNameLower.includes(userFullLower)) ||
                            (userNameLower && teacherNameLower.includes(userNameLower));
          const matchId = (e as any).createdBy && (e as any).createdBy === currentUser.id;
          return isSampleExam || matchName || matchId || !e.teacherName;
        }
        return true;
      })
    : [];

  const workingList = participants.filter((p) => p.status === 'IN_PROGRESS');
  const submittedList = participants.filter((p) => p.status === 'SUBMITTED');

  // Compute stats per exam and class matching S.examClsStats (prototype lines 1584-1598)
  const getExamStats = (examId: string, cls: string) => {
    const e = getMockExamById(examId);
    if (!e || !cls) return { submitted: 0, ungradedStudents: 0 };
    const pList = getParticipantsForExam(examId, cls);
    const sub = pList.filter((x) => x.status === 'SUBMITTED');
    let ungraded = 0;
    sub.forEach((x) => {
      const rec = getStudentDetail(e, cls, x.id);
      const sum = computeStudentSummary(e, rec);
      const revCount = x.pendingReviewCount !== undefined ? x.pendingReviewCount : sum.pendingReviewCount;
      if (revCount > 0) ungraded++;
    });
    return { submitted: sub.length, ungradedStudents: ungraded };
  };

  const currentStats = (selectedExamId && selectedClass)
    ? getExamStats(selectedExamId, selectedClass)
    : { submitted: 0, ungradedStudents: 0 };

  const isPublished = (selectedExamId && selectedClass)
    ? isExamPublished(selectedExamId, selectedClass)
    : false;

  const handleShowUngradedStudents = (examId: string, cls: string) => {
    setSelectedClass(cls);
    setSelectedExamId(examId);
    setActiveTab('results');
    setOnlyUngraded(true);
  };

  const handlePublishClick = () => {
    if (currentStats.ungradedStudents > 0) {
      setIsPublishModalOpen(true);
    } else {
      doPublish();
    }
  };

  const doPublish = () => {
    if (!selectedExamId || !selectedClass || !currentExam) return;
    publishExamResults(selectedExamId, selectedClass);
    setIsPublishModalOpen(false);
    showToast(`Hasil ${currentExam.title} untuk Kelas ${selectedClass} berhasil dipublikasikan.`);
  };

  const handleDownloadExcel = () => {
    showToast(`Mengunduh rekap nilai Excel untuk Kelas ${selectedClass}...`);
  };

  const handleStudentGraded = () => {
    if (selectedExamId && selectedClass) {
      setParticipants(getParticipantsForExam(selectedExamId, selectedClass));
    }
  };

  // Access icon matching accessIconOnly (prototype lines 1237-1245)
  const renderAccessIcon = (st?: string) => {
    if (st === 'OPEN') {
      return (
        <span
          className="w-7 h-7 rounded-full bg-[#F0FDF4] text-[#15803D] flex items-center justify-center shrink-0 border border-[#BBF7D0]"
          title="Sedang berlangsung"
          aria-label="Sedang berlangsung"
        >
          <Clock className="w-4 h-4" />
        </span>
      );
    }
    if (st === 'ACCESS_CLOSED') {
      return (
        <span
          className="w-7 h-7 rounded-full bg-[#FFFBEB] text-[#B45309] flex items-center justify-center shrink-0 border border-[#FDE68A]"
          title="Akses Ditutup"
          aria-label="Akses Ditutup"
        >
          <Lock className="w-4 h-4" />
        </span>
      );
    }
    if (st === 'COMPLETED') {
      return (
        <span
          className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0 border border-[#BFDBFE]"
          title="Selesai"
          aria-label="Selesai"
        >
          <CheckCircle2 className="w-4 h-4" />
        </span>
      );
    }
    return (
      <span
        className="w-7 h-7 rounded-full bg-[#F8FAFC] text-[#64748B] flex items-center justify-center shrink-0 border border-[#CBD5E1]"
        title="Belum dimulai"
        aria-label="Belum dimulai"
      >
        <Lock className="w-4 h-4" />
      </span>
    );
  };

  return (
    <AppShell initialRole={isAdmin ? 'admin' : 'teacher'} currentPath={isAdmin ? '/teacher/monitoring' : '/teacher/monitoring'}>
      <div className="space-y-6">
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[8px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Page Header (Layar W12) - Prototype line 1630 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#E3E8F0] gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0D1526]">
              {isAdmin ? 'Pemantauan dan Hasil Ujian' : 'Pemantauan Ujian'}
            </h1>
            <p className="text-[13px] sm:text-[13.5px] text-[#475569] mt-0.5">
              Lihat status pengerjaan siswa per rombongan belajar dan ujian secara terpusat
            </p>
          </div>
        </div>

        {/* Selektor Kelas (classSelect) - Prototype line 1137-1149 & 1631 */}
        <div className="space-y-1">
          <label htmlFor="monClsSelect" className="text-[12px] font-semibold text-[#64748B] block uppercase tracking-wider">
            Pilih Kelas
          </label>
          <div className="relative inline-block w-full sm:w-64">
            <select
              id="monClsSelect"
              value={selectedClass || ''}
              onChange={(e) => {
                const val = e.target.value || null;
                setSelectedClass(val);
                setSelectedExamId(null);
                setActiveTab('working');
                setOnlyUngraded(false);
              }}
              className="w-full px-3 py-2 text-[13px] border border-[#CBD5E1] rounded-[6px] bg-white font-medium text-[#0D1526] focus:outline-none focus:border-[#0D1526]"
            >
              <option value="">Pilih kelas…</option>
              {MASTER_CLASSES.map((c) => (
                <option key={c} value={c}>
                  Kelas {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* State jika belum memilih kelas - Prototype line 1632 */}
        {!selectedClass ? (
          <div className="p-8 text-center text-[#64748B] bg-white rounded-[8px] border border-[#E3E8F0] space-y-1">
            <h3 className="text-[14.5px] font-bold text-[#0D1526]">
              Pilih kelas untuk melihat ujiannya.
            </h3>
            <p className="text-[13px]">
              Data peserta dan nilai ditampilkan setelah kelas dan ujian dipilih.
            </p>
          </div>
        ) : !selectedExamId || !currentExam ? (
          /* TAHAP 1: JIKA BELUM MEMILIH UJIAN (Prototype lines 1634-1647) */
          <div className="space-y-4">
            <div className="pb-2 border-b border-[#E3E8F0]">
              <h2 className="text-[15px] font-bold text-[#0D1526]">
                Pilih Ujian — Kelas {selectedClass}
              </h2>
            </div>

            {readyClassExams.length === 0 ? (
              <div className="p-8 text-center text-[#64748B] bg-white rounded-[8px] border border-[#E3E8F0] space-y-1">
                <h3 className="text-[14.5px] font-bold text-[#0D1526]">
                  Belum ada ujian siap untuk Kelas {selectedClass}.
                </h3>
                <p className="text-[13px]">
                  Ujian yang masih draf belum ditampilkan.
                </p>
              </div>
            ) : (
              <DataTable
                headers={['Ujian', 'Mata pelajaran', 'Status ujian', 'Pengerjaan', 'Aksi']}
              >
                {readyClassExams.map((e) => {
                  const acc = e.accessMap[selectedClass] || { status: 'NOT_OPEN' };
                  const parts = getParticipantsForExam(e.id, selectedClass);
                  const working = parts.filter((p) => p.status === 'IN_PROGRESS').length;
                  const submitted = parts.filter((p) => p.status === 'SUBMITTED').length;
                  const stats = getExamStats(e.id, selectedClass);

                  let tone: 'neutral' | 'positive' | 'critical' | 'info' = 'neutral';
                  let statusLabel = 'Belum Dimulai';

                  if (acc.status === 'OPEN') {
                    tone = 'positive';
                    statusLabel = 'Sedang Berlangsung';
                  } else if (acc.status === 'ACCESS_CLOSED') {
                    tone = 'critical';
                    statusLabel = 'Akses Ditutup';
                  } else if (acc.status === 'COMPLETED') {
                    tone = 'info';
                    statusLabel = 'Selesai';
                  }

                  return (
                    <tr key={e.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-3.5 py-3">
                        <div className="font-bold text-[13.5px] text-[#0D1526]">{e.title}</div>
                        <div className="text-[12px] text-[#64748B]">{e.created}</div>
                      </td>
                      <td className="px-3.5 py-3 text-[13px] text-[#334155] font-medium">{e.subject}</td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <StatusBadge tone={tone} label={statusLabel} />
                      </td>
                      <td className="px-3.5 py-3 text-[12.5px] text-[#334155]">
                        {parts.length ? (
                          <div>{working} mengerjakan · {submitted} mengirim</div>
                        ) : (
                          <span className="text-[#64748B]">Belum ada pengerjaan</span>
                        )}
                        {stats.ungradedStudents > 0 && (
                          <div className="text-[11.5px] text-[#B45309] font-medium mt-0.5 flex items-center gap-1.5">
                            <span><b>{stats.ungradedStudents}</b> siswa belum diperiksa</span>
                            <button
                              type="button"
                              onClick={() => handleShowUngradedStudents(e.id, selectedClass)}
                              className="text-[#1D4ED8] hover:underline font-semibold"
                            >
                              Tampilkan
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedExamId(e.id);
                            setActiveTab('working');
                            setOnlyUngraded(false);
                          }}
                          className="px-3 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC]"
                        >
                          Lihat detail
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </DataTable>
            )}
          </div>
        ) : (
          /* TAHAP 2: JIKA UJIAN SUDAH DIPILIH (Prototype lines 1651-1729) */
          <div className="space-y-4">
            {/* Context Panel Bar - Prototype lines 1655-1661 */}
            <div className="p-3 bg-white border border-[#E3E8F0] rounded-[8px] flex items-center justify-between flex-wrap gap-3">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedExamId(null);
                    setOnlyUngraded(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>← Ganti ujian</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {isAdmin ? (
                  <Link
                    href={`/admin/monitoring${selectedClass ? `?class=${selectedClass}` : ''}`}
                    className="px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC]"
                  >
                    Atur akses
                  </Link>
                ) : (
                  <Link
                    href="/teacher/results"
                    className="px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC]"
                  >
                    Izin remedial
                  </Link>
                )}
              </div>
            </div>

            {/* Subject Title & Access Icon - Prototype lines 1662-1665 */}
            <div className="flex items-center gap-2.5 py-1">
              {renderAccessIcon(currentExam.accessMap[selectedClass]?.status)}
              <h2 className="text-[17px] font-bold text-[#0D1526]">
                {currentExam.subject}
              </h2>
            </div>

            {/* 3 Tab Kanonis - Prototype lines 1248-1254 & 1666 */}
            <div className="border-b border-[#E3E8F0] flex gap-4 sm:gap-6 text-[13px] sm:text-[13.5px] font-medium overflow-x-auto touch-scroll no-scrollbar whitespace-nowrap">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('working');
                  setOnlyUngraded(false);
                }}
                className={`pb-2.5 relative flex items-center gap-1.5 transition-colors shrink-0 ${
                  activeTab === 'working' ? 'text-[#0D1526] font-semibold' : 'text-[#64748B] hover:text-[#0D1526]'
                }`}
              >
                <Activity className="w-4 h-4 text-[#15803D]" />
                <span>Sedang mengerjakan ({workingList.length})</span>
                {activeTab === 'working' && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0D1526] rounded-t-sm" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('submitted');
                  setOnlyUngraded(false);
                }}
                className={`pb-2.5 relative flex items-center gap-1.5 transition-colors shrink-0 ${
                  activeTab === 'submitted' ? 'text-[#0D1526] font-semibold' : 'text-[#64748B] hover:text-[#0D1526]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-[#1D4ED8]" />
                <span>Sudah mengirim ({submittedList.length})</span>
                {activeTab === 'submitted' && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0D1526] rounded-t-sm" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('results');
                }}
                className={`pb-2.5 relative flex items-center gap-1.5 transition-colors shrink-0 ${
                  activeTab === 'results' ? 'text-[#0D1526] font-semibold' : 'text-[#64748B] hover:text-[#0D1526]'
                }`}
              >
                <FileCheck className="w-4 h-4 text-[#475569]" />
                <span>Nilai dan hasil</span>
                {activeTab === 'results' && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0D1526] rounded-t-sm" />
                )}
              </button>
            </div>

            {/* TAB 1: WORKING (SEDANG MENGERJAKAN) - Prototype lines 1669 & 1726 */}
            {activeTab === 'working' && (
              <div className="space-y-3">
                {workingList.length === 0 ? (
                  <div className="p-8 text-center text-[#64748B] bg-white rounded-[8px] border border-[#E3E8F0]">
                    <h3 className="text-[14px] font-bold text-[#0D1526]">
                      Tidak ada siswa pada kelompok ini.
                    </h3>
                  </div>
                ) : (
                  <DataTable
                    headers={['Siswa', 'Status pengerjaan', 'Soal terjawab', 'Catatan dan indikasi']}
                  >
                    {workingList.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-3.5 py-3">
                          <div className="font-semibold text-[#0D1526]">{p.studentName}</div>
                          <div className="font-mono text-[11.5px] text-[#64748B]">{p.studentId} · Kelas {selectedClass}</div>
                        </td>
                        <td className="px-3.5 py-3 whitespace-nowrap">
                          <StatusBadge tone="positive" label="Sedang Mengerjakan" />
                        </td>
                        <td className="px-3.5 py-3 font-mono font-medium text-[13px] text-[#0D1526]">
                          {p.answeredCount} soal
                        </td>
                        <td className="px-3.5 py-3">
                          {p.securityEvent ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FDE68A]">
                              <ShieldAlert className="w-3.5 h-3.5 text-[#B45309]" />
                              <span>{p.securityEvent}</span>
                            </span>
                          ) : (
                            <span className="text-[#94A3B8] text-[12px]">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </DataTable>
                )}

                {/* Open Note OQ-17 - Prototype line 1726 */}
                <div className="p-3 bg-[#F8FAFC] rounded-[6px] border border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <b>OQ-17:</b> Mekanisme teknis deteksi perpindahan aplikasi di Android belum ditetapkan. Peringatan dicatat sebagai indikasi, bukan bukti pasti kecurangan.
                </div>
              </div>
            )}

            {/* TAB 2: SUBMITTED (SUDAH MENGIRIM) - Prototype lines 1670-1672 */}
            {activeTab === 'submitted' && (
              <div className="space-y-3">
                {submittedList.length === 0 ? (
                  <div className="p-8 text-center text-[#64748B] bg-white rounded-[8px] border border-[#E3E8F0]">
                    <h3 className="text-[14px] font-bold text-[#0D1526]">
                      Tidak ada siswa pada kelompok ini.
                    </h3>
                  </div>
                ) : (
                  <DataTable
                    headers={['Siswa', 'Status pengerjaan', 'Soal terjawab', 'Pemeriksaan']}
                  >
                    {submittedList.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-3.5 py-3">
                          <div className="font-semibold text-[#0D1526]">{p.studentName}</div>
                          <div className="font-mono text-[11.5px] text-[#64748B]">{p.studentId} · Kelas {selectedClass}</div>
                        </td>
                        <td className="px-3.5 py-3 whitespace-nowrap">
                          <StatusBadge tone="info" label="Sudah Mengirim" />
                        </td>
                        <td className="px-3.5 py-3 font-mono font-medium text-[13px] text-[#0D1526]">
                          {p.answeredCount} soal
                        </td>
                        <td className="px-3.5 py-3">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {p.isLate && (
                              <span className="text-[10.5px] font-semibold text-[#64748B] px-1.5 py-0.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded">
                                LATE
                              </span>
                            )}
                            {p.needsReview || (p.pendingReviewCount || 0) > 0 ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FDE68A]">
                                <HelpCircle className="w-3.5 h-3.5 text-[#B45309]" />
                                <span>Perlu diperiksa ({p.pendingReviewCount || 1})</span>
                              </span>
                            ) : (
                              <span className="text-[#64748B] text-[12px]">Tidak ada yang perlu diperiksa</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </DataTable>
                )}
              </div>
            )}

            {/* TAB 3: RESULTS (NILAI DAN HASIL) - Prototype lines 1673-1724 */}
            {activeTab === 'results' && (
              <div className="space-y-4">
                {submittedList.length === 0 ? (
                  <div className="p-8 text-center text-[#64748B] bg-white rounded-[8px] border border-[#E3E8F0]">
                    <h3 className="text-[14px] font-bold text-[#0D1526]">
                      Belum ada jawaban yang dikirim.
                    </h3>
                  </div>
                ) : (
                  <>
                    {/* Top Results Bar - Prototype lines 1713-1717 */}
                    <div className="p-3.5 bg-white border border-[#CBD5E1] rounded-[8px] flex items-center justify-between flex-wrap gap-3">
                      <div className="flex items-center gap-3 flex-wrap">
                        {currentStats.ungradedStudents > 0 ? (
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#B45309] bg-[#FFFBEB] px-2.5 py-1 rounded border border-[#FDE68A]">
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span><b>{currentStats.ungradedStudents}</b> siswa belum diperiksa</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#15803D] bg-[#F0FDF4] px-2.5 py-1 rounded border border-[#BBF7D0]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Semua jawaban telah diperiksa</span>
                          </span>
                        )}

                        {currentStats.ungradedStudents > 0 && (
                          <button
                            type="button"
                            onClick={() => setOnlyUngraded(!onlyUngraded)}
                            className="text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] px-2.5 py-1 rounded-[4px] hover:bg-[#F8FAFC]"
                          >
                            {onlyUngraded
                              ? `Tampilkan semua (${submittedList.length})`
                              : 'Tampilkan'}
                          </button>
                        )}

                        <span className="text-[12.5px] text-[#475569]">
                          Hasil untuk siswa (Kelas {selectedClass}): <b>{isPublished ? 'Dipublikasikan' : 'Belum dipublikasikan'}</b>
                        </span>
                      </div>

                      {!isAdmin && (
                        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                          <button
                            type="button"
                            onClick={handlePublishClick}
                            className="flex-1 sm:flex-initial px-3.5 py-1.5 text-[12px] font-semibold text-white bg-[#0D1526] hover:bg-[#1E293B] rounded-[4px] shadow-xs transition-colors text-center"
                          >
                            {isPublished ? 'Publikasi hasil (Terpublikasi)' : 'Publikasi hasil'}
                          </button>

                          <button
                            type="button"
                            onClick={handleDownloadExcel}
                            className="flex-1 sm:flex-initial px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-[4px] transition-colors text-center"
                          >
                            Unduh rekap nilai (Excel)
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Tabel Rekap Nilai Siswa - Prototype line 1720 */}
                    <DataTable
                      headers={['Siswa', 'Nilai sementara otomatis', 'Pemeriksaan', 'Nilai akhir', 'Aksi']}
                    >
                      {(onlyUngraded
                        ? submittedList.filter((p) => p.needsReview || (p.pendingReviewCount || 0) > 0)
                        : submittedList
                      ).map((p) => {
                        const rec = getStudentDetail(currentExam, selectedClass, p.id);
                        const sum = computeStudentSummary(currentExam, rec);
                        const provVal = p.provScore !== undefined ? p.provScore : sum.prov;
                        const revCount = p.pendingReviewCount !== undefined ? p.pendingReviewCount : sum.pendingReviewCount;
                        const finVal = p.finalScore !== undefined ? p.finalScore : sum.finalScore;
                        const totMax = sum.totalMax || currentExam.totalPoints || 100;

                        return (
                          <tr key={p.id} className="hover:bg-[#F8FAFC]">
                            <td className="px-3.5 py-3">
                              <div className="font-semibold text-[#0D1526]">{p.studentName}</div>
                              <div className="font-mono text-[11.5px] text-[#64748B]">{p.studentId} · Kelas {selectedClass}</div>
                            </td>

                            <td className="px-3.5 py-3 whitespace-nowrap text-[13px] text-[#334155]">
                              <b className="font-mono text-[#0D1526]">{provVal} / {totMax}</b>{' '}
                              <span className="text-[11.5px] text-[#64748B]">(Nilai sementara)</span>
                            </td>

                            <td className="px-3.5 py-3 whitespace-nowrap">
                              {revCount > 0 ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FDE68A]">
                                  <HelpCircle className="w-3.5 h-3.5 text-[#B45309]" />
                                  <span>Perlu diperiksa ({revCount})</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0]">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                                  <span>Selesai dinilai</span>
                                </span>
                              )}
                            </td>

                            <td className="px-3.5 py-3 whitespace-nowrap text-[13px]">
                              {finVal === null || finVal === undefined ? (
                                <span className="text-[12px] text-[#64748B]">
                                  Belum final (menunggu pemeriksaan)
                                </span>
                              ) : (
                                <span className="font-mono font-bold text-[#15803D]">
                                  {finVal} / {totMax} <span className="text-[11.5px] font-normal text-[#64748B]">(Nilai akhir)</span>
                                </span>
                              )}
                            </td>

                            <td className="px-3.5 py-3 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setActiveStudent(p)}
                                className="px-3 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
                              >
                                Detail
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </DataTable>

                    {/* Bottom notes - Prototype lines 1721-1722 */}
                    <p className="text-[12px] text-[#64748B]">
                      Jawaban esai atau isian singkat yang belum diperiksa tidak pernah dihitung sebagai nilai 0 secara diam-diam. Nilai Akhir hanya ditampilkan setelah seluruh jawaban yang perlu diperiksa selesai dinilai oleh Guru.
                    </p>

                    <div className="p-3 bg-[#F8FAFC] rounded-[6px] border border-[#E2E8F0] text-[12px] text-[#64748B]">
                      <b>OQ-18 / OQ-12:</b> Siapa yang berwenang memublikasikan hasil dan apakah nilai sementara boleh dipublikasikan sebelum pemeriksaan selesai belum ditetapkan.
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Modal Dialog Inspeksi Lembar Jawaban Siswa (Layar W13) */}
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

            {/* Modal Peringatan Publikasi - Prototype lines 1606-1614 */}
            {isPublishModalOpen && (
              <ModalDialog
                isOpen={true}
                onClose={() => setIsPublishModalOpen(false)}
                title="Publikasikan Hasil Ujian?"
                maxWidth="max-w-md"
              >
                <div className="space-y-3">
                  <p className="text-[13px] text-[#334155]">
                    Masih ada <b className="font-mono">{currentStats.ungradedStudents}</b> siswa yang belum diperiksa pada ujian <b>{currentExam.title}</b> (Kelas {selectedClass}).
                  </p>
                  <p className="text-[12px] text-[#64748B]">
                    Apakah Anda tetap ingin memublikasikan hasil sekarang?
                  </p>
                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsPublishModalOpen(false)}
                      className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={doPublish}
                      className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                    >
                      Ya, tetap publikasikan
                    </button>
                  </div>
                </div>
              </ModalDialog>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function TeacherMonitoringPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
          Memuat pemantauan ujian...
        </div>
      }
    >
      <TeacherMonitoringInner />
    </Suspense>
  );
}