import * as XLSX from 'xlsx';
import { QuestionItem, QuestionType } from '@/types/question';

export interface ParsedQuestionResult {
  questions: QuestionItem[];
  errors: string[];
  totalRows: number;
}

/**
 * Membuat dan mengunduh berkas template Excel resmi SDIT Al-Farih
 * untuk impor massal butir soal (PG, BS, JS, ES)
 */
export function downloadQuestionExcelTemplate(subjectName: string = 'Umum'): void {
  const wb = XLSX.utils.book_new();

  const headers = [
    'No',
    'Tipe Soal (PG/BS/JS/ES)',
    'Mata Pelajaran',
    'Teks Pertanyaan',
    'Pilihan A',
    'Pilihan B',
    'Pilihan C',
    'Pilihan D',
    'Pilihan E',
    'Kunci Jawaban',
    'Poin',
    'Panduan Penskoran / Rubrik (Khusus Esai)',
  ];

  const sampleRows = [
    [
      1,
      'PG',
      subjectName,
      'Berapa hasil dari 25 × 4?',
      '75',
      '100',
      '125',
      '150',
      '',
      'B',
      5,
      '',
    ],
    [
      2,
      'BS',
      subjectName,
      'Bumi berputar pada porosnya dari arah barat ke timur.',
      '',
      '',
      '',
      '',
      '',
      'Benar',
      5,
      '',
    ],
    [
      3,
      'JS',
      subjectName,
      'Sebutkan ibu kota negara Indonesia saat ini!',
      '',
      '',
      '',
      '',
      '',
      'Jakarta; DKI Jakarta; Ibu Kota Nusantara',
      5,
      '',
    ],
    [
      4,
      'ES',
      subjectName,
      'Jelaskan mengapa kita wajib menghemat penggunaan air bersih dalam kehidupan sehari-hari!',
      '',
      '',
      '',
      '',
      '',
      '',
      10,
      '10 poin: menjelaskan 3 alasan rasional; 5 poin: menyebutkan 1-2 alasan; 0 poin: tidak menjawab.',
    ],
  ];

  const wsData = [headers, ...sampleRows];
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Set column widths
  ws['!cols'] = [
    { wch: 6 },  // No
    { wch: 22 }, // Tipe Soal
    { wch: 18 }, // Mapel
    { wch: 45 }, // Pertanyaan
    { wch: 18 }, // A
    { wch: 18 }, // B
    { wch: 18 }, // C
    { wch: 18 }, // D
    { wch: 18 }, // E
    { wch: 20 }, // Kunci
    { wch: 8 },  // Poin
    { wch: 35 }, // Rubrik
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Template Soal');

  const safeSubject = (subjectName || 'Ujian').replace(/[^a-zA-Z0-9]/g, '_');
  XLSX.writeFile(wb, `Template_Soal_SDIT_Al_Farih_${safeSubject}.xlsx`);
}

/**
 * Mengurai berkas Excel (.xlsx/.xls) atau CSV yang diunggah pengguna menjadi daftar QuestionItem
 */
export async function parseQuestionsFromFile(
  file: File,
  fallbackSubject: string = 'Matematika'
): Promise<ParsedQuestionResult> {
  const errors: string[] = [];
  const questions: QuestionItem[] = [];

  const buffer = await file.arrayBuffer();
  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(buffer, { type: 'array' });
  } catch (err: any) {
    return {
      questions: [],
      errors: [`Gagal membaca format berkas. Pastikan berkas berformat .xlsx, .xls, atau .csv: ${err.message}`],
      totalRows: 0,
    };
  }

  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    return {
      questions: [],
      errors: ['Berkas tidak memiliki lembar kerja (worksheet).'],
      totalRows: 0,
    };
  }

  const sheet = workbook.Sheets[sheetName];
  const rawRows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

  if (rawRows.length <= 1) {
    return {
      questions: [],
      errors: ['Berkas tidak memuat baris data soal (hanya baris judul atau kosong).'],
      totalRows: 0,
    };
  }

  // Baris pertama adalah header
  const dataRows = rawRows.slice(1);
  let parsedIndex = 0;

  for (let rowIndex = 0; rowIndex < dataRows.length; rowIndex++) {
    const row = dataRows[rowIndex];
    if (!row || row.length === 0 || row.every((c: any) => c === undefined || c === null || String(c).trim() === '')) {
      continue; // Lewati baris kosong
    }

    parsedIndex++;
    const rowNum = rowIndex + 2; // Nomor baris di Excel

    const rawType = String(row[1] || 'PG').trim().toUpperCase();
    const subject = String(row[2] || fallbackSubject).trim() || fallbackSubject;
    const text = String(row[3] || '').trim();
    const optA = String(row[4] || '').trim();
    const optB = String(row[5] || '').trim();
    const optC = String(row[6] || '').trim();
    const optD = String(row[7] || '').trim();
    const optE = String(row[8] || '').trim();
    const rawKey = String(row[9] || '').trim();
    const points = Number(row[10]) || 5;
    const rubric = String(row[11] || '').trim();

    if (!text) {
      errors.push(`Baris ${rowNum}: Teks pertanyaan kosong.`);
      continue;
    }

    let questionType: QuestionType = 'pg';
    if (rawType.includes('BS') || rawType.includes('BENAR')) {
      questionType = 'bs';
    } else if (rawType.includes('JS') || rawType.includes('SINGKAT')) {
      questionType = 'js';
    } else if (rawType.includes('ES') || rawType.includes('URAIAN') || rawType.includes('ESAI')) {
      questionType = 'es';
    } else {
      questionType = 'pg';
    }

    const qItem: QuestionItem = {
      id: `q-imp-${Date.now()}-${parsedIndex}`,
      type: questionType,
      subject,
      text,
      points: points > 0 ? points : 5,
      required: true,
      usedInExamsCount: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };

    if (questionType === 'pg') {
      const options = [optA, optB, optC, optD, optE].filter((o) => o.length > 0);
      if (options.length < 2) {
        errors.push(`Baris ${rowNum} (${text.slice(0, 20)}...): Soal PG membutuhkan minimal 2 opsi (A dan B).`);
        continue;
      }
      qItem.options = options;

      // Parsing kunci jawaban PG (A, B, C, D, E atau angka 0, 1, 2)
      let correctIndex = 0;
      const keyUpper = rawKey.toUpperCase();
      if (keyUpper === 'A' || keyUpper === '1') correctIndex = 0;
      else if (keyUpper === 'B' || keyUpper === '2') correctIndex = 1;
      else if (keyUpper === 'C' || keyUpper === '3') correctIndex = 2;
      else if (keyUpper === 'D' || keyUpper === '4') correctIndex = 3;
      else if (keyUpper === 'E' || keyUpper === '5') correctIndex = 4;
      else {
        // Coba cari kecocokan teks
        const matched = options.findIndex((o) => o.toLowerCase() === rawKey.toLowerCase());
        if (matched >= 0) correctIndex = matched;
      }
      qItem.correctOptionIndex = correctIndex;
    } else if (questionType === 'bs') {
      const keyLower = rawKey.toLowerCase();
      const isTrue = keyLower.includes('b') || keyLower.includes('true') || keyLower.includes('1');
      qItem.correctBool = isTrue;
    } else if (questionType === 'js') {
      // Pecah kunci jawaban jika dipisah titik koma atau koma
      const keys = rawKey
        .split(/[;,]/)
        .map((k) => k.trim())
        .filter((k) => k.length > 0);
      qItem.keys = keys.length > 0 ? keys : [rawKey || text];
    } else if (questionType === 'es') {
      qItem.rubric = rubric || 'Pedoman penskoran sesuai ketepatan uraian siswa.';
    }

    questions.push(qItem);
  }

  return {
    questions,
    errors,
    totalRows: parsedIndex,
  };
}
