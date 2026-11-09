import { QuestionItem } from '@/types/question';

export const MOCK_QUESTIONS: QuestionItem[] = [
  {
    id: 'q1',
    type: 'pg',
    subject: 'Matematika',
    text: 'Berapa hasil dari 12 × 4?',
    points: 2,
    required: true,
    options: ['36', '48', '52', '44'],
    correctOptionIndex: 1, // 48
    usedInExamsCount: 2,
    createdAt: '2026-11-01',
  },
  {
    id: 'q2',
    type: 'bs',
    subject: 'IPA',
    text: 'Bumi mengelilingi Matahari dalam orbit tata surya.',
    points: 1,
    required: true,
    correctBool: true,
    usedInExamsCount: 1,
    createdAt: '2026-11-02',
  },
  {
    id: 'q3',
    type: 'js',
    subject: 'IPS',
    text: 'Sebutkan ibu kota provinsi Sulawesi Selatan.',
    points: 2,
    required: true,
    keys: ['Makassar', 'Kota Makassar'],
    usedInExamsCount: 0,
    createdAt: '2026-11-03',
  },
  {
    id: 'q4',
    type: 'es',
    subject: 'Bahasa Indonesia',
    text: 'Ceritakan pengalamanmu saat liburan sekolah secara singkat dan runtut.',
    points: 5,
    required: true,
    rubric: 'Penilaian didasarkan pada kelengkapan alur cerita, kesesuaian tema liburan, serta penggunaan ejaan bahasa Indonesia yang baik.',
    usedInExamsCount: 1,
    createdAt: '2026-11-04',
  },
  {
    id: 'q5',
    type: 'pg',
    subject: 'Matematika',
    text: 'Hasil dari 100 − 37 adalah…',
    points: 2,
    required: true,
    options: ['67', '73', '63', '57'],
    correctOptionIndex: 2, // 63
    usedInExamsCount: 3,
    createdAt: '2026-11-05',
  },
  {
    id: 'q6',
    type: 'bs',
    subject: 'IPA',
    text: 'Air mendidih pada suhu 100°C pada tekanan 1 atmosfer.',
    points: 1,
    required: true,
    correctBool: true,
    usedInExamsCount: 0,
    createdAt: '2026-11-05',
  },
  {
    id: 'q7',
    type: 'pg',
    subject: 'Bahasa Arab',
    text: 'مَا مَعْنَى كَلِمَةُ «كِتَابٌ» فِي اللُّغَةِ الإِنْدُوْنِيْسِيَّةِ؟',
    points: 5,
    required: true,
    options: ['Buku', 'Pena', 'Meja', 'Pintu'],
    correctOptionIndex: 0,
    usedInExamsCount: 1,
    createdAt: '2026-11-05',
  },
];

export function getMockQuestions(): QuestionItem[] {
  return [...MOCK_QUESTIONS];
}

export function getMockQuestionById(id: string): QuestionItem | undefined {
  return MOCK_QUESTIONS.find((q) => q.id === id);
}

export function addMockQuestion(item: QuestionItem): void {
  MOCK_QUESTIONS.unshift(item);
}

export function updateMockQuestion(id: string, updated: Partial<QuestionItem>): void {
  const idx = MOCK_QUESTIONS.findIndex((q) => q.id === id);
  if (idx !== -1) {
    MOCK_QUESTIONS[idx] = { ...MOCK_QUESTIONS[idx], ...updated };
  }
}

export function deleteMockQuestion(id: string): void {
  const idx = MOCK_QUESTIONS.findIndex((q) => q.id === id);
  if (idx !== -1) {
    MOCK_QUESTIONS.splice(idx, 1);
  }
}
