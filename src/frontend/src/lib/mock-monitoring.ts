import { QuestionItem } from '@/types/question';
import { ExamItem } from '@/types/exam';
import { MOCK_EXAMS, getMockExamById } from './mock-exams';

export interface StudentAnswerItem {
  qId: string;
  t: 'pg' | 'bs' | 'js' | 'es';
  chosenIdx?: number | null;
  chosenBs?: string | null;
  answer?: string;
  status?: 'NEEDS_REVIEW' | 'DONE';
  score?: number | null;
  autoGraded?: boolean;
}

export interface StudentDetailRecord {
  qCount: number;
  items: StudentAnswerItem[];
}

export interface StudentParticipant {
  id: string;
  studentId: string;
  studentName: string;
  classGroup: string;
  status: 'IN_PROGRESS' | 'SUBMITTED' | 'DISCONNECTED' | 'NOT_STARTED';
  answeredCount: number;
  totalQuestions: number;
  securityEvent?: string | null;
  submittedAt?: string | null;
  isLate?: boolean;
  needsReview?: boolean;
  provScore?: number;
  finalScore?: number | null;
  pendingReviewCount?: number;
}

export interface AccessHistoryEntry {
  time: string;
  actor: string;
  action: string;
  reason?: string;
}

// In-memory data store for participants per exam & class
const MOCK_PARTICIPANTS_MAP: Record<string, StudentParticipant[]> = {
  'e1|4A': [
    {
      id: 'p-4a-1',
      studentId: 'SD-1001',
      studentName: 'Ahmad Raihan Pratama',
      classGroup: '4A',
      status: 'IN_PROGRESS',
      answeredCount: 2,
      totalQuestions: 2,
      securityEvent: 'Perpindahan Aplikasi',
      provScore: 4,
      finalScore: null,
      pendingReviewCount: 0,
    },
    {
      id: 'p-4a-2',
      studentId: 'SD-1002',
      studentName: 'Aisyah Putri Azzahra',
      classGroup: '4A',
      status: 'SUBMITTED',
      answeredCount: 2,
      totalQuestions: 2,
      submittedAt: '09:42 WITA',
      needsReview: false,
      provScore: 4,
      finalScore: 4,
      pendingReviewCount: 0,
    },
    {
      id: 'p-4a-3',
      studentId: 'SD-1003',
      studentName: 'Bilal Al-Ghifari',
      classGroup: '4A',
      status: 'IN_PROGRESS',
      answeredCount: 1,
      totalQuestions: 2,
      securityEvent: null,
      provScore: 2,
      finalScore: null,
      pendingReviewCount: 0,
    },
    {
      id: 'p-4a-4',
      studentId: 'SD-1004',
      studentName: 'Fathimah Nur Haliza',
      classGroup: '4A',
      status: 'SUBMITTED',
      answeredCount: 2,
      totalQuestions: 2,
      submittedAt: '09:50 WITA',
      isLate: true,
      needsReview: false,
      provScore: 4,
      finalScore: 4,
      pendingReviewCount: 0,
    },
    {
      id: 'p-4a-5',
      studentId: 'SD-1005',
      studentName: 'Hasan Basri',
      classGroup: '4A',
      status: 'IN_PROGRESS',
      answeredCount: 1,
      totalQuestions: 2,
      securityEvent: null,
      provScore: 2,
      finalScore: null,
      pendingReviewCount: 0,
    },
    {
      id: 'p-4a-6',
      studentId: 'SD-1006',
      studentName: 'Husain Ali',
      classGroup: '4A',
      status: 'SUBMITTED',
      answeredCount: 2,
      totalQuestions: 2,
      submittedAt: '09:35 WITA',
      needsReview: false,
      provScore: 2,
      finalScore: 2,
      pendingReviewCount: 0,
    },
    {
      id: 'p-4a-7',
      studentId: 'SD-1007',
      studentName: 'Khadijah Al-Kubro',
      classGroup: '4A',
      status: 'DISCONNECTED',
      answeredCount: 1,
      totalQuestions: 2,
      securityEvent: null,
      provScore: 2,
      finalScore: null,
      pendingReviewCount: 0,
    },
    {
      id: 'p-4a-8',
      studentId: 'SD-1008',
      studentName: 'Umar bin Khattab',
      classGroup: '4A',
      status: 'IN_PROGRESS',
      answeredCount: 2,
      totalQuestions: 2,
      securityEvent: null,
      provScore: 4,
      finalScore: null,
      pendingReviewCount: 0,
    },
  ],
  'e2|5A': [
    {
      id: 'p-5a-1',
      studentId: 'SD-2001',
      studentName: 'Ahmad Zaky Mubarak',
      classGroup: '5A',
      status: 'IN_PROGRESS',
      answeredCount: 2,
      totalQuestions: 2,
      securityEvent: null,
      provScore: 2,
      finalScore: null,
      pendingReviewCount: 0,
    },
    {
      id: 'p-5a-2',
      studentId: 'SD-2002',
      studentName: 'Dewi Sartika',
      classGroup: '5A',
      status: 'SUBMITTED',
      answeredCount: 2,
      totalQuestions: 2,
      submittedAt: '10:15 WITA',
      needsReview: false,
      provScore: 2,
      finalScore: 2,
      pendingReviewCount: 0,
    },
    {
      id: 'p-5a-3',
      studentId: 'SD-2003',
      studentName: 'Farhan Ramadhan',
      classGroup: '5A',
      status: 'SUBMITTED',
      answeredCount: 2,
      totalQuestions: 2,
      submittedAt: '10:20 WITA',
      needsReview: true,
      provScore: 1,
      finalScore: null,
      pendingReviewCount: 1,
    },
  ],
};

// In-memory student detailed question answers
const MOCK_STUDENT_DETAILS: Record<string, StudentDetailRecord> = {
  'e1|4A|p-4a-2': {
    qCount: 2,
    items: [
      { qId: 'q1', t: 'pg', chosenIdx: 1, autoGraded: true, score: 2, status: 'DONE' },
      { qId: 'q5', t: 'pg', chosenIdx: 2, autoGraded: true, score: 2, status: 'DONE' },
    ],
  },
  'e1|4A|p-4a-4': {
    qCount: 2,
    items: [
      { qId: 'q1', t: 'pg', chosenIdx: 1, autoGraded: true, score: 2, status: 'DONE' },
      { qId: 'q5', t: 'pg', chosenIdx: 2, autoGraded: true, score: 2, status: 'DONE' },
    ],
  },
  'e1|4A|p-4a-6': {
    qCount: 2,
    items: [
      { qId: 'q1', t: 'pg', chosenIdx: 1, autoGraded: true, score: 2, status: 'DONE' },
      { qId: 'q5', t: 'pg', chosenIdx: 0, autoGraded: true, score: 0, status: 'DONE' },
    ],
  },
  'e2|5A|p-5a-3': {
    qCount: 2,
    items: [
      { qId: 'q2', t: 'bs', chosenBs: 'T', autoGraded: true, score: 1, status: 'DONE' },
      { qId: 'q6', t: 'bs', chosenBs: 'T', status: 'NEEDS_REVIEW', score: null },
    ],
  },
};

// In-memory access change audit logs
const MOCK_ACCESS_HISTORY: AccessHistoryEntry[] = [
  {
    time: 'Hari ini 08:00 WITA',
    actor: 'Admin Sekolah (Ustadz Ridwan)',
    action: 'Buka akses: Latihan Matematika Bab Pecahan · Kelas 4A',
    reason: 'Jadwal jam pelajaran ke-1 dimulai',
  },
  {
    time: 'Kemarin 09:30 WITA',
    actor: 'Admin Sekolah (Ustadz Ridwan)',
    action: 'Buka akses: Ulangan IPA Siklus Air & Cuaca · Kelas 5A',
    reason: 'Sesi ulangan harian IPA dibuka serentak',
  },
  {
    time: '3 hari lalu 11:00 WITA',
    actor: 'Admin Sekolah (Ustadz Ridwan)',
    action: 'Tutup akses: Penilaian Akhir Semester Bahasa Indonesia · Kelas 3B',
    reason: 'Waktu ujian telah berakhir',
  },
];

// Published state map (examId|class)
const MOCK_PUBLISHED_MAP: Record<string, boolean> = {
  'e5|4A': true,
};

/**
 * Mengambil daftar peserta untuk paket ujian dan kelas tertentu
 */
export function getParticipantsForExam(examId: string, classId: string): StudentParticipant[] {
  const key = `${examId}|${classId}`;
  if (!MOCK_PARTICIPANTS_MAP[key]) {
    // Generate fallback participants jika belum ada data spesifik
    const fallbackList: StudentParticipant[] = [
      {
        id: `p-${classId.toLowerCase()}-1`,
        studentId: `SD-${classId}-01`,
        studentName: `Siswa Contoh 1 (${classId})`,
        classGroup: classId,
        status: 'IN_PROGRESS',
        answeredCount: 2,
        totalQuestions: 2,
        securityEvent: null,
        provScore: 10,
        finalScore: null,
      },
      {
        id: `p-${classId.toLowerCase()}-2`,
        studentId: `SD-${classId}-02`,
        studentName: `Siswa Contoh 2 (${classId})`,
        classGroup: classId,
        status: 'SUBMITTED',
        answeredCount: 2,
        totalQuestions: 2,
        submittedAt: '09:45 WITA',
        provScore: 10,
        finalScore: 10,
      },
    ];
    MOCK_PARTICIPANTS_MAP[key] = fallbackList;
  }
  return [...MOCK_PARTICIPANTS_MAP[key]];
}

function normJsText(s?: string): string {
  return (s || '').toLowerCase().trim().replace(/\s+/g, ' ');
}

export function matchShortAnswer(stuAns?: string, q?: QuestionItem): boolean {
  if (!stuAns || !q) return false;
  const sn = normJsText(stuAns);
  if (!sn) return false;
  const keys = q.keys && q.keys.length > 0 ? q.keys : [];
  for (const k of keys) {
    if (normJsText(k) === sn) return true;
  }
  return false;
}

/**
 * Mengambil rekapitulasi lembar jawaban siswa
 */
export function getStudentDetail(
  exam: ExamItem,
  classId: string,
  studentId: string
): StudentDetailRecord {
  const key = `${exam.id}|${classId}|${studentId}`;
  let rec = MOCK_STUDENT_DETAILS[key];

  if (!rec || rec.qCount !== (exam.questions || []).length) {
    const qs = exam.questions || [];
    const items: StudentAnswerItem[] = qs.map((q, idx) => {
      if (q.type === 'pg') {
        const keyIdx = typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : 0;
        return {
          qId: q.id,
          t: 'pg',
          chosenIdx: idx % 2 === 0 ? keyIdx : (keyIdx + 1) % 4,
          score: idx % 2 === 0 ? q.points : 0,
          status: 'DONE',
          autoGraded: true,
        };
      }
      if (q.type === 'bs') {
        const keyBs = q.correctBool === false ? 'F' : 'T';
        return {
          qId: q.id,
          t: 'bs',
          chosenBs: keyBs,
          score: q.points,
          status: 'DONE',
          autoGraded: true,
        };
      }
      if (q.type === 'js') {
        const sampleAns = q.keys && q.keys.length > 0 ? q.keys[0] : 'Jawaban siswa';
        const isAutoMatch = matchShortAnswer(sampleAns, q);
        return {
          qId: q.id,
          t: 'js',
          answer: sampleAns,
          status: isAutoMatch ? 'DONE' : 'NEEDS_REVIEW',
          score: isAutoMatch ? q.points : null,
          autoGraded: isAutoMatch,
        };
      }
      // esai
      return {
        qId: q.id,
        t: 'es',
        answer: 'Penjelasan lengkap siswa mengenai topik materi yang diujikan...',
        status: 'NEEDS_REVIEW',
        score: null,
      };
    });

    rec = { qCount: qs.length, items };
    MOCK_STUDENT_DETAILS[key] = rec;
  }

  return rec;
}

/**
 * Menghitung akumulasi skor siswa (computeStuSummary dari prototype)
 */
export function computeStudentSummary(
  exam: ExamItem,
  record: StudentDetailRecord
): {
  totalMax: number;
  autoEarned: number;
  manualEarned: number;
  prov: number;
  pendingReviewCount: number;
  finalScore: number | null;
} {
  let totalMax = 0;
  let autoEarned = 0;
  let manualEarned = 0;
  let pendingReviewCount = 0;

  const qs = exam.questions || [];
  qs.forEach((q, idx) => {
    const maxPts = q.points || 5;
    totalMax += maxPts;

    const it = record.items.find((item) => item.qId === q.id) || record.items[idx];
    if (!it) return;

    if (q.type === 'pg') {
      const isOk = it.chosenIdx !== null && it.chosenIdx === q.correctOptionIndex;
      if (isOk) autoEarned += maxPts;
    } else if (q.type === 'bs') {
      const targetBs = q.correctBool === false ? 'F' : 'T';
      const isOk = it.chosenBs === targetBs;
      if (isOk) autoEarned += maxPts;
    } else if (q.type === 'js') {
      const isAuto = it.autoGraded || matchShortAnswer(it.answer, q);
      if (isAuto) {
        autoEarned += maxPts;
      } else if (it.status === 'DONE' && typeof it.score === 'number') {
        manualEarned += it.score;
      } else {
        pendingReviewCount++;
      }
    } else if (q.type === 'es') {
      if (it.status === 'DONE' && typeof it.score === 'number') {
        manualEarned += it.score;
      } else {
        pendingReviewCount++;
      }
    }
  });

  const prov = autoEarned + manualEarned;
  const finalScore = pendingReviewCount === 0 ? prov : null;

  return {
    totalMax,
    autoEarned,
    manualEarned,
    prov,
    pendingReviewCount,
    finalScore,
  };
}

/**
 * Penilaian cepat guru pada soal esai / isian singkat (quickGradeStuQ)
 */
export function quickGradeStudentQuestion(
  examId: string,
  classId: string,
  studentId: string,
  questionId: string,
  isCorrect: boolean
): { success: boolean; provScore: number; pendingCount: number; finalScore: number | null } {
  const exam = getMockExamById(examId);
  if (!exam) return { success: false, provScore: 0, pendingCount: 0, finalScore: null };

  const q = (exam.questions || []).find((x) => x.id === questionId);
  if (!q) return { success: false, provScore: 0, pendingCount: 0, finalScore: null };

  const key = `${examId}|${classId}|${studentId}`;
  const rec = MOCK_STUDENT_DETAILS[key] || getStudentDetail(exam, classId, studentId);
  const it = rec.items.find((x) => x.qId === questionId);
  if (!it) return { success: false, provScore: 0, pendingCount: 0, finalScore: null };

  const maxPts = q.points || 5;
  const scoreVal = isCorrect ? maxPts : 0;
  it.score = scoreVal;
  it.status = 'DONE';

  const summary = computeStudentSummary(exam, rec);

  // Perbarui record di MOCK_PARTICIPANTS_MAP
  const partList = MOCK_PARTICIPANTS_MAP[`${examId}|${classId}`];
  if (partList) {
    const pIdx = partList.findIndex((p) => p.id === studentId || p.studentName === studentId);
    if (pIdx !== -1) {
      partList[pIdx].provScore = summary.prov;
      partList[pIdx].finalScore = summary.finalScore;
      partList[pIdx].pendingReviewCount = summary.pendingReviewCount;
      partList[pIdx].needsReview = summary.pendingReviewCount > 0;
    }
  }

  return {
    success: true,
    provScore: summary.prov,
    pendingCount: summary.pendingReviewCount,
    finalScore: summary.finalScore,
  };
}

/**
 * Mengambil log riwayat perubahan akses
 */
export function getAccessHistory(): AccessHistoryEntry[] {
  return [...MOCK_ACCESS_HISTORY];
}

/**
 * Menambahkan entri riwayat audit akses
 */
export function addAccessHistoryEntry(entry: AccessHistoryEntry): void {
  MOCK_ACCESS_HISTORY.unshift(entry);
}

/**
 * Memperbarui status akses rombel kelas pada paket ujian (accDo)
 */
export function updateExamClassAccess(
  examId: string,
  classId: string,
  nextStatus: 'NOT_OPEN' | 'OPEN' | 'ACCESS_CLOSED' | 'COMPLETED',
  reason?: string
): void {
  const exam = getMockExamById(examId);
  if (!exam) return;

  exam.accessMap = exam.accessMap || {};
  const prev = exam.accessMap[classId] || { status: 'NOT_OPEN' };

  let ovVal: 'FORCE_OPEN' | 'LOCKED_CLOSED' | null = null;
  if (nextStatus === 'OPEN') ovVal = 'FORCE_OPEN';
  else if (nextStatus === 'ACCESS_CLOSED') ovVal = 'LOCKED_CLOSED';

  exam.accessMap[classId] = {
    ...prev,
    status: nextStatus,
    at: 'Baru saja (simulasi)',
    autoOpen: prev.autoOpen || '',
    autoClose: prev.autoClose || '',
    ov: ovVal,
  };

  const verbMap: Record<string, string> = {
    OPEN: 'Buka akses',
    ACCESS_CLOSED: 'Tutup akses',
    COMPLETED: 'Selesaikan ujian',
    NOT_OPEN: 'Buka akses',
  };

  addAccessHistoryEntry({
    time: 'Baru saja (simulasi)',
    actor: 'Admin Sekolah (Ustadz Ridwan)',
    action: `${verbMap[nextStatus] || 'Ubah akses'}: ${exam.title} · Kelas ${classId}`,
    reason: reason || '',
  });
}

/**
 * Mengatur jadwal otomatis buka & tutup ujian (accSchedDo - T-08)
 */
export function setExamSchedule(
  examId: string,
  classId: string,
  autoOpen: string,
  autoClose: string
): { success: boolean; error?: string } {
  const exam = getMockExamById(examId);
  if (!exam) return { success: false, error: 'Ujian tidak ditemukan' };

  exam.accessMap = exam.accessMap || {};
  const prev = exam.accessMap[classId] || { status: 'NOT_OPEN' };

  if (prev.status === 'COMPLETED') {
    return { success: false, error: 'Ujian berstatus Selesai tidak dapat dijadwalkan' };
  }

  if (autoOpen && autoClose && Date.parse(autoClose) <= Date.parse(autoOpen)) {
    return { success: false, error: 'Waktu tutup harus setelah waktu buka.' };
  }

  exam.accessMap[classId] = {
    ...prev,
    autoOpen: autoOpen || '',
    autoClose: autoClose || '',
  };

  addAccessHistoryEntry({
    time: 'Baru saja (simulasi)',
    actor: 'Admin Sekolah (Ustadz Ridwan)',
    action: `Atur jadwal: ${exam.title} - Kelas ${classId} (buka ${autoOpen || '-'}, tutup ${autoClose || '-'})`,
    reason: '',
  });

  return { success: true };
}

/**
 * Menghapus override manual dan mengembalikan status ke jadwal otomatis (accResetDo - T-08)
 */
export function resetOverrideExamAccess(
  examId: string,
  classId: string
): { success: boolean; newStatus?: 'NOT_OPEN' | 'OPEN' | 'ACCESS_CLOSED' | 'COMPLETED' } {
  const exam = getMockExamById(examId);
  if (!exam) return { success: false };

  exam.accessMap = exam.accessMap || {};
  const r = exam.accessMap[classId];
  if (!r || r.status === 'COMPLETED' || !r.ov) return { success: false };

  const now = Date.now();
  const o = r.autoOpen ? Date.parse(r.autoOpen) : NaN;
  const c = r.autoClose ? Date.parse(r.autoClose) : NaN;
  let to: 'NOT_OPEN' | 'OPEN' | 'ACCESS_CLOSED' | 'COMPLETED' = r.status;

  if (!isNaN(c) && now >= c) {
    to = 'ACCESS_CLOSED';
  } else if (!isNaN(o)) {
    to = now >= o ? 'OPEN' : 'NOT_OPEN';
  }

  r.ov = null;
  r.status = to;
  r.at = 'Baru saja (simulasi)';

  addAccessHistoryEntry({
    time: 'Baru saja (simulasi)',
    actor: 'Admin Sekolah (Ustadz Ridwan)',
    action: `Reset override: ${exam.title} - Kelas ${classId} (status mengikuti jadwal)`,
    reason: '',
  });

  return { success: true, newStatus: to };
}

/**
 * Mencatat audit tindakan khusus pada ujian selesai tanpa mengubah status (accSpecialDo - D-34)
 */
export function recordSpecialAudit(
  examId: string,
  classId: string,
  reason: string
): { success: boolean; error?: string } {
  if (!reason.trim()) {
    return { success: false, error: 'Alasan wajib diisi.' };
  }

  const exam = getMockExamById(examId);
  if (!exam) return { success: false, error: 'Ujian tidak ditemukan' };

  addAccessHistoryEntry({
    time: 'Baru saja (simulasi)',
    actor: 'Admin Sekolah (Ustadz Ridwan)',
    action: `Tindakan khusus: ${exam.title} · Kelas ${classId}`,
    reason: reason.trim(),
  });

  return { success: true };
}

/**
 * Cek status publikasi ujian per kelas
 */
export function isExamPublished(examId: string, classId: string): boolean {
  return !!MOCK_PUBLISHED_MAP[`${examId}|${classId}`];
}

/**
 * Tandai publikasi hasil ujian bagi siswa
 */
export function publishExamResults(examId: string, classId: string): void {
  MOCK_PUBLISHED_MAP[`${examId}|${classId}`] = true;
}
