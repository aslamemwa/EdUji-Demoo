export type QuestionType = 'pg' | 'bs' | 'js' | 'es';

export interface QuestionOptionItem {
  id?: string;
  label?: string;
  content: string;
  imageUrl?: string | null;
  imageWidthPct?: number; // 15..100
  imageAlign?: 'left' | 'center' | 'right';
  isCorrect?: boolean;
  displayOrder?: number;
}

export interface QuestionItem {
  id: string;
  type: QuestionType;
  subject: string;
  text: string;
  points: number;
  required: boolean;
  attachmentRef?: string | null;
  attachmentWidthPct?: number; // 15..100, default 100
  attachmentAlign?: 'left' | 'center' | 'right';
  // Multiple Choice (pg)
  options?: string[];
  optionsDetail?: QuestionOptionItem[];
  correctOptionIndex?: number;
  // True / False (bs)
  correctBool?: boolean;
  // Short Answer (js) - D-64
  keys?: string[];
  // Essay (es) - D-16
  rubric?: string;
  // Metadata OQ-25
  usedInExamsCount: number;
  createdAt?: string;
}

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  pg: 'Pilihan Ganda',
  bs: 'Benar/Salah',
  js: 'Jawaban Singkat',
  es: 'Esai',
};

// 6 Mata Pelajaran Kanonis Sesuai Data Master Sekolah (W19 / Baseline §19)
export const SUBJECT_OPTIONS = [
  'Matematika',
  'IPA',
  'IPS',
  'Bahasa Indonesia',
  'Bahasa Arab',
  'PAI & Budi Pekerti',
];
