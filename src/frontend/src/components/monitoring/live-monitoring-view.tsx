'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { StudentDetailModal } from '@/components/monitoring/student-detail-modal';
import { ExamItem, getMockExams, getMockExamById } from '@/lib/mock-exams';
import { examsService } from '@/lib/api/services/exams.service';
import { authStore } from '@/lib/api/auth-store';
import {
  StudentParticipant,
  getParticipantsForExam,
  getStudentDetail,
  computeStudentSummary,
} from '@/lib/mock-monitoring';
import {
  Activity,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  Lock,
} from 'lucide-react';

const MASTER_CLASSES = ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];

export interface LiveMonitoringViewProps {
  isAdmin?: boolean;
}

export function LiveMonitoringView({ isAdmin: isAdminProp }: LiveMonitoringViewProps) {
  const searchParams = useSearchParams();
  const roleParam = searchParams.get('role');
  const isAdmin = isAdminProp !== undefined ? isAdminProp : roleParam === 'admin';

  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'working' | 'submitted'>('working');

  // Active student detail modal (W13)
  const [activeStudent, setActiveStudent] = useState<StudentParticipant | null>(null);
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
    const fetchExams = async () => {
      try {
        const data = await examsService.getExams();
        if (data && data.length > 0) {
          const mapped: ExamItem[] = data.map((e: any) => ({
            id: e.id,
            title: e.title,
            subject: e.subject || e.subject_name || 'Mata Pelajaran',
            prep: (e.status === 'DRAFT' ? 'DRAFT' : 'READY') as 'DRAFT' | 'READY',
            created: e.createdAt || e.created_at || new Date().toISOString(),
            teacherName: e.teacherName || e.teacher_name || 'Guru SDIT Al-Farih',
            durationMinutes: Number(e.durationMinutes) || 60,
            lateToleranceMinutes: Number(e.lateToleranceMinutes) || 15,
            settings: {
              shuffleQ: e.settings?.shuffleQ ?? true,
              shuffleOpt: e.settings?.shuffleOpt ?? true,
            },
            classes: Array.isArray(e.classes) && e.classes.length > 0 ? e.classes : ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'],
            accessMap: e.accessMap || {},
            questionsCount: Number(e.questionCount) || Number(e.questionsCount) || 0,
            totalPoints: Number(e.totalPoints) || 100,
            archived: Boolean(e.is_archived || e.archived || e.status === 'ARCHIVED'),
          }));
          setExams(mapped);
          return;
        }
      } catch (err) {
        console.warn('API getExams unreachable in live-monitoring, using mock:', err);
      }
      setExams(getMockExams());
    };
    fetchExams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const currentExam = exams.find((e) => e.id === selectedExamId) || (selectedExamId ? getMockExamById(selectedExamId) : null);
  const currentUser = authStore.getCurrentUser();
  const isTeacher = currentUser?.role === 'TEACHER';

  // Guru memantau ujian kelas saat dibuka aksesnya oleh admin (PRD §3.2, D-50, D-71)
  // Admin dapat memantau seluruh ujian siap pada kelas tersebut
  const readyClassExams = selectedClass
    ? exams.filter((e) => {
        if (!e.classes.includes(selectedClass) || e.prep !== 'READY' || e.archived) return false;
        if (!isAdmin && isTeacher && currentUser) {
          const isSampleExam = e.id.startsWith('e');
          const teacherNameLower = (e.teacherName || '').toLowerCase();
          const userFullLower = (currentUser.fullName || '').toLowerCase();
          const userNameLower = (currentUser.username || '').toLowerCase();
          const matchName =
            (userFullLower && teacherNameLower.includes(userFullLower)) ||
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

  const currentPath = isAdmin ? '/admin/live-monitoring' : '/teacher/monitoring';

  return (
    <AppShell initialRole={isAdmin ? 'admin' : 'teacher'} currentPath={currentPath}>
      <div className="space-y-6">
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[8px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Page Header (Layar W12) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#E3E8F0] gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0D1526]">
              {isAdmin ? 'Pemantauan dan Hasil Ujian' : 'Pemantauan Ujian'}
            </h1>
            <p className="text-[13px] sm:text-[13.5px] text-[#475569] mt-0.5">
              Lihat status pengerjaan siswa per rombongan belajar dan ujian secara terpusat
            </p>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Link
                href={`/admin/monitoring${selectedClass ? `?class=${selectedClass}` : ''}`}
                className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
              >
                <span>Kontrol Akses Ujian</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" />
              </Link>
            </div>
          )}
        </div>

        {/* Selektor Kelas */}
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

        {/* State jika belum memilih kelas */}
        {!selectedClass ? (
          <div className="p-8 text-center text-[#64748B] bg-white rounded-[8px] border border-[#E3E8F0] space-y-1">
            <h3 className="text-[14.5px] font-bold text-[#0D1526]">
              Pilih kelas untuk melihat ujiannya.
            </h3>
            <p className="text-[13px]">
              Data peserta dan pengerjaan ditampilkan setelah kelas dan ujian dipilih.
            </p>
          </div>
        ) : !selectedExamId || !currentExam ? (
          /* TAHAP 1: JIKA BELUM MEMILIH UJIAN */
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
                  Ujian yang masih draf belum ditampilkan. Guru perlu menandai ujian siap digunakan.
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
                            {!isAdmin && (
                              <Link
                                href={`/teacher/results?exam=${e.id}&class=${selectedClass}`}
                                className="text-[#1D4ED8] hover:underline font-semibold"
                              >
                                Periksa di Hasil &amp; Penilaian
                              </Link>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedExamId(e.id);
                            setActiveTab('working');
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
          /* TAHAP 2: JIKA UJIAN SUDAH DIPILIH */
          <div className="space-y-4">
            {/* Context Panel Bar */}
            <div className="p-3 bg-white border border-[#E3E8F0] rounded-[8px] flex items-center justify-between flex-wrap gap-3">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedExamId(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>Ganti ujian</span>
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
                    href={`/teacher/results?exam=${selectedExamId}&class=${selectedClass}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] rounded-[4px] hover:bg-[#DBEAFE] transition-colors"
                  >
                    <span>Hasil &amp; Penilaian</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>

            {/* Subject Title & Access Icon */}
            <div className="flex items-center gap-2.5 py-1">
              {renderAccessIcon(currentExam.accessMap[selectedClass]?.status)}
              <h2 className="text-[17px] font-bold text-[#0D1526]">
                {currentExam.subject}
              </h2>
            </div>

            {/* 2 Tab Operasional Pengawasan Live */}
            <div className="border-b border-[#E3E8F0] flex gap-4 sm:gap-6 text-[13px] sm:text-[13.5px] font-medium overflow-x-auto touch-scroll no-scrollbar whitespace-nowrap">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('working');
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
            </div>

            {/* TAB 1: WORKING (SEDANG MENGERJAKAN) */}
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

                {/* Catatan Pengawasan Keamanan */}
                <div className="p-3 bg-[#F8FAFC] rounded-[6px] border border-[#E2E8F0] text-[12px] text-[#64748B]">
                  <b>Catatan Pengawasan:</b> Peringatan perpindahan aplikasi dicatat sebagai indikasi pemantauan aktivitas ujian, bukan sebagai bukti mutlak kecurangan.
                </div>
              </div>
            )}

            {/* TAB 2: SUBMITTED (SUDAH MENGIRIM) */}
            {activeTab === 'submitted' && (
              <div className="space-y-4">
                {submittedList.length === 0 ? (
                  <div className="p-8 text-center text-[#64748B] bg-white rounded-[8px] border border-[#E3E8F0]">
                    <h3 className="text-[14px] font-bold text-[#0D1526]">
                      Belum ada siswa yang mengirim jawaban pada ujian ini.
                    </h3>
                  </div>
                ) : (
                  <DataTable
                    headers={['Siswa', 'Status pengerjaan', 'Soal terjawab', 'Pemeriksaan', 'Aksi']}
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
                        <td className="px-3.5 py-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setActiveStudent(p)}
                            className="px-3 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
                          >
                            Tinjau Jawaban
                          </button>
                        </td>
                      </tr>
                    ))}
                  </DataTable>
                )}

                {/* Banner Tindak Lanjut: Berbeda antara Admin (D-50) vs Guru */}
                {isAdmin ? (
                  <div className="p-4 bg-white border border-[#CBD5E1] rounded-[8px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
                    <div>
                      <h4 className="text-[13.5px] font-bold text-[#0D1526]">
                        Kewenangan Penilaian Akademik (D-50)
                      </h4>
                      <p className="text-[12.5px] text-[#64748B] mt-0.5">
                        Admin memantau jalannya ujian secara langsung. Pemeriksaan butir esai dan penetapan nilai akhir adalah kewenangan murni Dewan Guru (D-50).
                      </p>
                    </div>
                    <Link
                      href={`/admin/monitoring${selectedClass ? `?class=${selectedClass}` : ''}`}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[12.5px] font-semibold text-white bg-[#0D1526] hover:bg-[#1E293B] rounded-[6px] transition-colors shrink-0"
                    >
                      <span>Kontrol Akses Ujian</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="p-4 bg-white border border-[#CBD5E1] rounded-[8px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
                    <div>
                      <h4 className="text-[13.5px] font-bold text-[#0D1526]">
                        Pemeriksaan Esai &amp; Rekap Nilai Resmi
                      </h4>
                      <p className="text-[12.5px] text-[#64748B] mt-0.5">
                        Pemeriksaan manual butir esai guru, rekap nilai kelas format SDIT Al-Farih (Kop Madrasah &amp; KKM 75), dan ekspor Excel dikelola terpusat di menu <b>Hasil dan Penilaian</b>.
                      </p>
                    </div>
                    <Link
                      href={`/teacher/results?exam=${selectedExamId}&class=${selectedClass}`}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[12.5px] font-semibold text-white bg-[#0D1526] hover:bg-[#1E293B] rounded-[6px] transition-colors shrink-0"
                    >
                      <span>Buka Hasil &amp; Penilaian</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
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
          </div>
        )}
      </div>
    </AppShell>
  );
}
