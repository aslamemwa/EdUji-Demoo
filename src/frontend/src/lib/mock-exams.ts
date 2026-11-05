export interface ExamAccessInfo {
  status: 'NOT_OPEN' | 'OPEN' | 'ACCESS_CLOSED' | 'COMPLETED';
}

export interface ExamItem {
  id: string;
  title: string;
  subject: string;
  prep: 'DRAFT' | 'READY';
  created: string;
  teacherName: string;
  durationMinutes: number;
  lateToleranceMinutes: number;
  settings: {
    shuffleQ: boolean;
    shuffleOpt: boolean;
  };
  classes: string[];
  accessMap: Record<string, ExamAccessInfo>;
  questionsCount: number;
  totalPoints: number;
  archived?: boolean;
}

export interface ExamParticipant {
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
}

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
      '4A': { status: 'OPEN' },
      '4B': { status: 'NOT_OPEN' },
    },
    questionsCount: 20,
    totalPoints: 100,
    archived: false,
  },
  {
    id: 'e2',
    title: 'Ulangan IPAS Siklus Air & Cuaca',
    subject: 'IPAS (IPA & IPS)',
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
    questionsCount: 15,
    totalPoints: 75,
    archived: false,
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
    questionsCount: 25,
    totalPoints: 100,
    archived: false,
  },
  {
    id: 'e4',
    title: 'Draf Penilaian Harian PPKn Hak & Kewajiban',
    subject: 'Pendidikan Pancasila (PPKn)',
    prep: 'DRAFT',
    created: '3 hari lalu',
    teacherName: 'Ustadzah Rahmawati, S.Pd.',
    durationMinutes: 40,
    lateToleranceMinutes: 10,
    settings: {
      shuffleQ: true,
      shuffleOpt: true,
    },
    classes: ['3A', '3B'],
    accessMap: {
      '3A': { status: 'NOT_OPEN' },
      '3B': { status: 'NOT_OPEN' },
    },
    questionsCount: 10,
    totalPoints: 50,
    archived: false,
  },
];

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
