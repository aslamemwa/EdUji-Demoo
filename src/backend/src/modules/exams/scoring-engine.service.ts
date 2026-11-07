import { Injectable } from '@nestjs/common';

export interface EvaluatedAnswerResult {
  questionId: string;
  answerValue: string | null;
  autoScore: number | null;
  finalScore: number | null;
  isCorrect: boolean | null;
  reviewState: 'AUTO_GRADED' | 'NEEDS_REVIEW';
  weight: number;
}

export interface EvaluatedAttemptResult {
  answersEvaluated: EvaluatedAnswerResult[];
  provisionalScore: number;
  finalScore: number | null;
  gradingState: 'UNGRADED' | 'NEEDS_REVIEW' | 'FULLY_GRADED';
  totalExamPoints: number;
}

@Injectable()
export class ScoringEngineService {
  /**
   * Normalisasi deterministik teks jawaban singkat (D-64):
   * 1. Trim & Lowercase
   * 2. Rapatkan spasi ganda
   * 3. Hapus tanda baca umum di awal/akhir atau sekitarnya
   * 4. Normalisasi harakat dan diakritik teks Arab (D-37)
   */
  normalizeText(text?: string | null): string {
    if (!text) return '';
    return text
      .toLowerCase()
      .trim()
      // Normalisasi tanda baca Latin umum
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, '')
      // Normalisasi harakat Arab (fathah, kasrah, dammah, sukun, tanwin, shaddah) & tatweel (D-37)
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      // Normalisasi variasi huruf alif Arab (أ, إ, آ, ٱ -> ا)
      .replace(/[إأآٱ]/g, 'ا')
      // Rapatkan spasi berlebih
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Penilaian otomatis satu butir soal berdasarkan snapshot butir soal
   */
  evaluateSingleAnswer(
    questionSnapshot: any,
    answerValue: string | null | undefined,
    weightOverride?: number | null,
  ): {
    autoScore: number | null;
    isCorrect: boolean | null;
    reviewState: 'AUTO_GRADED' | 'NEEDS_REVIEW';
    weight: number;
  } {
    const rawWeight =
      weightOverride !== undefined && weightOverride !== null
        ? Number(weightOverride)
        : Number(questionSnapshot.weight || questionSnapshot.points || 1.0);
    const weight = isNaN(rawWeight) || rawWeight <= 0 ? 1.0 : rawWeight;

    const rawType = (
      questionSnapshot.question_type ||
      questionSnapshot.questionType ||
      questionSnapshot.type ||
      ''
    )
      .trim()
      .toUpperCase();

    // 1. MULTIPLE_CHOICE (Pilihan Ganda - PG)
    if (rawType === 'MULTIPLE_CHOICE' || rawType === 'PG') {
      const studentAns = (answerValue || '').trim().toUpperCase();
      const expectedKey = (
        questionSnapshot.answer_key ||
        questionSnapshot.answerKey ||
        ''
      )
        .trim()
        .toUpperCase();

      let isMatch = studentAns.length > 0 && studentAns === expectedKey;

      // Dukung indeks numerik 0-based ('0' -> 'A', '1' -> 'B', dst)
      if (!isMatch) {
        const letters = ['A', 'B', 'C', 'D', 'E'];
        const numIndex = parseInt(studentAns, 10);
        if (!isNaN(numIndex) && numIndex >= 0 && numIndex < letters.length) {
          if (letters[numIndex] === expectedKey) {
            isMatch = true;
          }
        }
      }

      // Jika siswa mengirimkan teks isi opsi, cocokkan dengan label opsi yang benar
      if (!isMatch && Array.isArray(questionSnapshot.options)) {
        const correctOpt = questionSnapshot.options.find(
          (o: any) =>
            o.isCorrect === true ||
            (typeof o === 'object' &&
              o.label &&
              o.label.toUpperCase() === expectedKey),
        );
        if (correctOpt) {
          const optContent =
            typeof correctOpt === 'object'
              ? correctOpt.content || correctOpt.text || ''
              : String(correctOpt);
          if (
            this.normalizeText(optContent) === this.normalizeText(answerValue)
          ) {
            isMatch = true;
          }
        }
      }

      return {
        autoScore: isMatch ? weight : 0,
        isCorrect: isMatch,
        reviewState: 'AUTO_GRADED',
        weight,
      };
    }

    // 2. TRUE_FALSE (Benar / Salah - BS)
    if (rawType === 'TRUE_FALSE' || rawType === 'BS') {
      const studentRaw = (answerValue || '').trim().toLowerCase();
      const studentBool =
        studentRaw === 'true' || studentRaw === 'benar' || studentRaw === 'a'
          ? 'TRUE'
          : studentRaw === 'false' ||
              studentRaw === 'salah' ||
              studentRaw === 'b'
            ? 'FALSE'
            : null;

      const keyRaw = (
        questionSnapshot.answer_key ||
        questionSnapshot.answerKey ||
        ''
      )
        .trim()
        .toLowerCase();
      const keyBool =
        keyRaw === 'true' || keyRaw === 'benar' || keyRaw === 'a'
          ? 'TRUE'
          : keyRaw === 'false' || keyRaw === 'salah' || keyRaw === 'b'
            ? 'FALSE'
            : 'TRUE';

      const isMatch = studentBool !== null && studentBool === keyBool;

      return {
        autoScore: isMatch ? weight : 0,
        isCorrect: isMatch,
        reviewState: 'AUTO_GRADED',
        weight,
      };
    }

    // 3. SHORT_ANSWER (Jawaban Singkat - JS D-64 Multi-Key)
    if (rawType === 'SHORT_ANSWER' || rawType === 'JS') {
      const normStudent = this.normalizeText(answerValue);
      const normKey = this.normalizeText(
        questionSnapshot.answer_key || questionSnapshot.answerKey || '',
      );

      const rawAlts =
        questionSnapshot.alt_keys ||
        questionSnapshot.altKeys ||
        questionSnapshot.keys ||
        [];
      const normAlts: string[] = Array.isArray(rawAlts)
        ? rawAlts.map((k: any) => this.normalizeText(String(k)))
        : [];

      const isMatch =
        normStudent.length > 0 &&
        (normStudent === normKey || normAlts.includes(normStudent));

      return {
        autoScore: isMatch ? weight : 0,
        isCorrect: isMatch,
        reviewState: 'AUTO_GRADED',
        weight,
      };
    }

    // 4. ESSAY (Esai - Penilaian Manual Guru D-50)
    return {
      autoScore: null,
      isCorrect: null,
      reviewState: 'NEEDS_REVIEW',
      weight,
    };
  }

  /**
   * Evaluasi kolektif satu lembar pengerjaan ujian (Exam Attempt)
   */
  evaluateAttempt(
    examQuestions: Array<{
      question_id: string;
      weight_override?: number | null;
      question_snapshot: any;
    }>,
    submittedAnswers: Array<{
      questionId: string;
      answerValue?: string | null;
    }>,
  ): EvaluatedAttemptResult {
    const answersMap = new Map<string, string | null>();
    submittedAnswers.forEach((ans) => {
      answersMap.set(ans.questionId, ans.answerValue ?? null);
    });

    let totalPoints = 0;
    let autoScoreSum = 0;
    let hasEssay = false;
    const evaluatedList: EvaluatedAnswerResult[] = [];

    for (const eq of examQuestions) {
      const snapshot =
        typeof eq.question_snapshot === 'string'
          ? JSON.parse(eq.question_snapshot)
          : eq.question_snapshot;

      const studentAnsVal = answersMap.get(eq.question_id);
      const evalRes = this.evaluateSingleAnswer(
        snapshot,
        studentAnsVal,
        eq.weight_override,
      );

      totalPoints += evalRes.weight;

      const qType = (
        snapshot.question_type ||
        snapshot.questionType ||
        snapshot.type ||
        ''
      )
        .trim()
        .toUpperCase();

      if (qType === 'ESSAY' || qType === 'ES') {
        hasEssay = true;
      } else {
        autoScoreSum += evalRes.autoScore || 0;
      }

      evaluatedList.push({
        questionId: eq.question_id,
        answerValue: studentAnsVal ?? null,
        autoScore: evalRes.autoScore,
        finalScore: evalRes.autoScore, // Default final_score sama dengan auto_score untuk butir objektif
        isCorrect: evalRes.isCorrect,
        reviewState: evalRes.reviewState,
        weight: evalRes.weight,
      });
    }

    const provisionalScore = Number(autoScoreSum.toFixed(2));
    const finalScore = hasEssay ? null : provisionalScore;
    const gradingState: 'FULLY_GRADED' | 'NEEDS_REVIEW' = hasEssay
      ? 'NEEDS_REVIEW'
      : 'FULLY_GRADED';

    return {
      answersEvaluated: evaluatedList,
      provisionalScore,
      finalScore,
      gradingState,
      totalExamPoints: Number(totalPoints.toFixed(2)),
    };
  }
}
