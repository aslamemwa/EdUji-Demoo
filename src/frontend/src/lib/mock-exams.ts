import { ExamAccessInfo, ExamItem, ExamParticipant, ExamSettings } from '@/types/exam';
import { MOCK_QUESTIONS } from './mock-questions';

export type { ExamAccessInfo, ExamItem, ExamParticipant, ExamSettings };

export const MOCK_EXAMS: ExamItem[] = [
  {
    id: 'e1',
    title: 'Latihan Matematika Bab Pecahan',
    subject: 'Matematika',
    prep: 'READY',
    created: 'Hari ini 08:00 WITA',
    teacherName: 'Ustadz Ahmad Fauzi, S.Pd.',
    durationMinutes: 60,
    lateToleranceMinutes: 15,
    settings: {
      shuffleQ: true,
      shuffleOpt: true,
    },
    classes: ['4A', '4B'],
    accessMap: {
      '4A': {
        status: 'OPEN',
        at: '08:00 WITA',
        autoOpen: '2026-05-10T08:00',
        autoClose: '2026-05-10T10:00',
        ov: 'FORCE_OPEN',
      },
      '4B': {
        status: 'NOT_OPEN',
        at: '',
      },
    },
    questionsCount: 2,
    totalPoints: 4,
    archived: false,
    questions: [MOCK_QUESTIONS[0], MOCK_QUESTIONS[4]],
  },
  {
    id: 'e2',
    title: 'Ulangan IPA Siklus Air & Cuaca',
    subject: 'IPA',
    prep: 'READY',
    created: 'Kemarin 09:30 WITA',
    teacherName: 'Ustadzah Siti Nurhaliza, S.Si.',
    durationMinutes: 45,
    lateToleranceMinutes: 10,
    settings: {
      shuffleQ: true,
      shuffleOpt: false,
    },
    classes: ['5A'],
    accessMap: {
      '5A': { status: 'OPEN' },
    },
    questionsCount: 2,
    totalPoints: 2,
    archived: false,
    questions: [MOCK_QUESTIONS[1], MOCK_QUESTIONS[5]],
  },
  {
    id: 'e3',
    title: 'Evaluasi Bahasa Arab Mufradat & Tarkib',
    subject: 'Bahasa Arab',
    prep: 'READY',
    created: '2 hari lalu',
    teacherName: 'Ustadz Muhammad Ilham, Lc.',
    durationMinutes: 50,
    lateToleranceMinutes: 15,
    settings: {
      shuffleQ: false,
      shuffleOpt: false,
    },
    classes: ['6B'],
    accessMap: {
      '6B': { status: 'NOT_OPEN' },
    },
    questionsCount: 1,
    totalPoints: 5,
    archived: false,
    questions: [MOCK_QUESTIONS[6]],
  },
  {
    id: 'e4',
    title: 'Draf Penilaian Harian IPS Tokoh Nasional',
    subject: 'IPS',
    prep: 'DRAFT',
    created: '3 hari lalu',
    teacherName: 'Ustadzah Rahmawati, S.Pd.',
    durationMinutes: 40,
    lateToleranceMinutes: 10,
    settings: {
      shuffleQ: false,
      shuffleOpt: false,
    },
    classes: ['3A', '3B'],
    accessMap: {
      '3A': { status: 'NOT_OPEN' },
      '3B': { status: 'NOT_OPEN' },
    },
    questionsCount: 1,
    totalPoints: 2,
    archived: false,
    questions: [MOCK_QUESTIONS[2]],
  },
  {
    id: 'e5',
    title: 'Penilaian Akhir Semester Bahasa Indonesia',
    subject: 'Bahasa Indonesia',
    prep: 'READY',
    created: '4 hari lalu',
    teacherName: 'Ustadzah Rahmawati, S.Pd.',
    durationMinutes: 60,
    lateToleranceMinutes: 15,
    settings: {
      shuffleQ: true,
      shuffleOpt: true,
    },
    classes: ['3B', '4A'],
    accessMap: {
      '3B': { status: 'ACCESS_CLOSED', at: '3 hari lalu' },
      '4A': { status: 'COMPLETED', at: '4 hari lalu' },
    },
    questionsCount: 1,
    totalPoints: 5,
    archived: false,
    questions: [MOCK_QUESTIONS[3]],
  },
  {
    id: 'e6',
    title: 'Ujian Arsip PAI Fikih Ibadah & Thaharah',
    subject: 'PAI & Budi Pekerti',
    prep: 'READY',
    created: '1 minggu lalu',
    teacherName: 'Ustadz Ahmad Fauzi, S.Pd.',
    durationMinutes: 45,
    lateToleranceMinutes: 10,
    settings: {
      shuffleQ: false,
      shuffleOpt: false,
    },
    classes: ['5B'],
    accessMap: {
      '5B': { status: 'COMPLETED' },
    },
    questionsCount: 1,
    totalPoints: 2,
    archived: true,
    questions: [MOCK_QUESTIONS[1]],
  },
];

export function getMockExams(): ExamItem[] {
  return [...MOCK_EXAMS];
}

export function getMockExamById(id: string): ExamItem | undefined {
  return MOCK_EXAMS.find((e) => e.id === id);
}

export function addMockExam(item: ExamItem): void {
  MOCK_EXAMS.unshift(item);
}

export function updateMockExam(id: string, updated: Partial<ExamItem>): void {
  const idx = MOCK_EXAMS.findIndex((e) => e.id === id);
  if (idx !== -1) {
    MOCK_EXAMS[idx] = { ...MOCK_EXAMS[idx], ...updated };
  }
}

export function deleteMockExam(id: string): void {
  const idx = MOCK_EXAMS.findIndex((e) => e.id === id);
  if (idx !== -1) {
    MOCK_EXAMS.splice(idx, 1);
  }
}

export function archiveMockExam(id: string): void {
  const idx = MOCK_EXAMS.findIndex((e) => e.id === id);
  if (idx !== -1) {
    MOCK_EXAMS[idx] = { ...MOCK_EXAMS[idx], archived: true };
  }
}

export function restoreMockExam(id: string): void {
  const idx = MOCK_EXAMS.findIndex((e) => e.id === id);
  if (idx !== -1) {
    MOCK_EXAMS[idx] = { ...MOCK_EXAMS[idx], archived: false };
  }
}

export const MOCK_PARTICIPANTS_4A: ExamParticipant[] = [
  {
    id: 'p1',
    studentId: 'SD-1001',
    studentName: 'Ahmad Raihan Pratama',
    classGroup: '4A',
    status: 'IN_PROGRESS',
    answeredCount: 18,
    totalQuestions: 20,
    securityEvent: 'Perpindahan Aplikasi',
  },
  {
    id: 'p2',
    studentId: 'SD-1002',
    studentName: 'Aisyah Putri Azzahra',
    classGroup: '4A',
    status: 'SUBMITTED',
    answeredCount: 20,
    totalQuestions: 20,
    submittedAt: '09:42 WITA',
    needsReview: true,
  },
  {
    id: 'p3',
    studentId: 'SD-1003',
    studentName: 'Bilal Al-Ghifari',
    classGroup: '4A',
    status: 'IN_PROGRESS',
    answeredCount: 15,
    totalQuestions: 20,
    securityEvent: null,
  },
  {
    id: 'p4',
    studentId: 'SD-1004',
    studentName: 'Fathimah Nur Haliza',
    classGroup: '4A',
    status: 'SUBMITTED',
    answeredCount: 20,
    totalQuestions: 20,
    submittedAt: '09:50 WITA',
    isLate: true,
    needsReview: true,
  },
  {
    id: 'p5',
    studentId: 'SD-1005',
    studentName: 'Hasan Basri',
    classGroup: '4A',
    status: 'IN_PROGRESS',
    answeredCount: 12,
    totalQuestions: 20,
    securityEvent: null,
  },
  {
    id: 'p6',
    studentId: 'SD-1006',
    studentName: 'Husain Ali',
    classGroup: '4A',
    status: 'SUBMITTED',
    answeredCount: 20,
    totalQuestions: 20,
    submittedAt: '09:35 WITA',
    needsReview: false,
  },
  {
    id: 'p7',
    studentId: 'SD-1007',
    studentName: 'Khadijah Al-Kubro',
    classGroup: '4A',
    status: 'DISCONNECTED',
    answeredCount: 9,
    totalQuestions: 20,
    securityEvent: null,
  },
  {
    id: 'p8',
    studentId: 'SD-1008',
    studentName: 'Umar bin Khattab',
    classGroup: '4A',
    status: 'IN_PROGRESS',
    answeredCount: 19,
    totalQuestions: 20,
    securityEvent: null,
  },
];
