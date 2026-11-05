import { QuestionItem } from '@/types/question';

export interface ExamCounts {
  pg: number;
  es: number;
  bs: number;
  js: number;
}

/**
 * Menghitung komposisi butir soal per tipe
 */
export function getExamQuestionCounts(questions: QuestionItem[] = []): ExamCounts {
  const counts: ExamCounts = { pg: 0, es: 0, bs: 0, js: 0 };
  questions.forEach((q) => {
    if (counts[q.type] !== undefined) {
      counts[q.type]++;
    }
  });
  return counts;
}

/**
 * Menghitung total poin akumulasi seluruh butir soal
 */
export function calculateTotalExamPoints(questions: QuestionItem[] = []): number {
  return questions.reduce((sum, q) => {
    const pts = typeof q.points === 'number' ? q.points : parseInt(String(q.points), 10);
    return sum + (isNaN(pts) ? 0 : pts);
  }, 0);
}

/**
 * Menghasilkan teks ringkasan butir soal sesuai prototype (countText)
 * Contoh: "2 pilihan ganda · 1 esai · Total 15 poin"
 */
export function formatExamSummary(questions: QuestionItem[] = []): string {
  if (!questions || questions.length === 0) {
    return 'Belum ada soal';
  }

  const c = getExamQuestionCounts(questions);
  const parts: string[] = [];

  if (c.pg > 0) parts.push(`${c.pg} pilihan ganda`);
  if (c.es > 0) parts.push(`${c.es} esai`);
  if (c.bs > 0) parts.push(`${c.bs} benar/salah`);
  if (c.js > 0) parts.push(`${c.js} jawaban singkat`);

  const totalPoints = calculateTotalExamPoints(questions);
  return `${parts.join(' · ')} · Total ${totalPoints} poin`;
}

/**
 * Pengacakan deterministik berbasis seed sederhana (ADR-04) untuk simulasi pratinjau siswa
 */
function pseudoRandom(seed: string): () => number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return () => {
    hash = (hash * 9301 + 49297) % 233280;
    return Math.abs(hash / 233280);
  };
}

export function arrangePreviewQuestions(
  questions: QuestionItem[] = [],
  settings: { shuffleQ?: boolean; shuffleOpt?: boolean } = {},
  seed: string = 'pratinjau'
): { question: QuestionItem; displayedOptions?: string[] }[] {
  const rng = pseudoRandom(seed);
  let list = [...questions];

  // Acak urutan soal jika shuffleQ aktif
  if (settings.shuffleQ && list.length > 1) {
    list = [...list].sort(() => rng() - 0.5);
  }

  return list.map((q) => {
    if (q.type === 'pg' && q.options && q.options.length > 0) {
      let opts = [...q.options];
      if (settings.shuffleOpt && opts.length > 1) {
        opts = [...opts].sort(() => rng() - 0.5);
      }
      return { question: q, displayedOptions: opts };
    }
    return { question: q };
  });
}
