export type QuestionType = 'pg' | 'bs' | 'js' | 'es';

export interface QuestionItem {
  id: string;
  type: QuestionType;
  subject: string;
  text: string;
  points: number;
  required: boolean;
  attachmentRef?: string | null;
  // Multiple Choice (pg)
  options?: string[];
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

export const SUBJECT_OPTIONS = [
  'Matematika',
  'IPAS (IPA & IPS)',
  'Bahasa Arab',
  'Pendidikan Agama Islam (PAI)',
  'Bahasa Indonesia',
  'Pendidikan Pancasila (PPKn)',
  'Bahasa Inggris',
  'Seni Budaya & Prakarya',
];
