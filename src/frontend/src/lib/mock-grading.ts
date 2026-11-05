/**
 * Mock Dataset & State Manager untuk Penilaian Manual & Rekap Nilai Ujian (Layar W14 s.d. W15)
 * Kepatuhan Arsitektur:
 * - D-47: Pemisahan tiga komponen penilaian (Otomatis, Manual Guru, Nilai Akhir).
 *   Jawaban esai yang belum dinilai tidak boleh bernilai 0 diam-diam, Nilai Akhir berstatus 'Belum Final'.
 * - D-64: Fleksibilitas kunci jawaban isian singkat (multi-alternatif & normalisasi).
 * - D-65: Format rekapitulasi nilai resmi Excel SDIT Al-Farih (KOP madrasah, KKM, agregat).
 * - D-43: Toleransi keterlambatan dicatat tanpa diskualifikasi otomatis.
 */

export interface GradingItem {
  id: string;
  student: string;
  cls: string;
  examId: string;
  examTitle: string;
  subject: string;
  qNo: number;
  qType: 'js' | 'es';
  qTypeLabel: string;
  max: number;
  prompt: string;
  answer: string;
  key?: string;
  keys?: string[];
  normNote?: string;
  guide?: string;
  status: 'NEEDS_REVIEW' | 'DONE';
  score: number | null;
  note?: string;
  late: boolean;
}

export interface StudentExamResult {
  id: string;
  studentName: string;
  nisn: string;
  cls: string;
  examId: string;
  examTitle: string;
  subject: string;
  attempt: number;
  isRemedial?: boolean;
  baseObjectiveScore: number; // Nilai dari soal objektif otomatis (PG, BS, dll)
  maxScore: number;
  submittedAt: string;
  late: boolean;
  filterTag: 'review' | 'done' | 'rem';
}

export interface GradingHistoryEntry {
  id: string;
  student: string;
  qNo: number;
  qTypeLabel: string;
  score: number;
  max: number;
  note?: string;
  timestamp: string;
}

export const SCHOOL_METADATA = {
  foundation: 'YAYASAN PENDIDIKAN ISLAM AL-FARIH',
  name: 'SDIT AL-FARIH TANJUNG SELOR',
  npsn: '69987654',
  address: 'Jl. Kolonel Soetadji, Tanjung Selor, Bulungan, Kalimantan Utara',
  headmaster: 'Ustadz Ahmad Al-Farih, M.Pd.',
  teacher: 'Ustadzah Fatimah, S.Pd.',
  kkm: 75,
};

export const INITIAL_GRADING_ITEMS: GradingItem[] = [
  {
    id: 'g1',
    student: 'Siswa Contoh D',
    cls: '5A',
    examId: 'e2',
    examTitle: 'Ulangan IPAS Siklus Air',
    subject: 'IPAS',
    qNo: 11,
    qType: 'js',
    qTypeLabel: 'Isian Singkat',
    max: 10,
    prompt: 'Sebutkan proses perubahan wujud uap air menjadi titik-titik air di awan!',
    answer: 'kondensasi awan',
    key: 'Kondensasi',
    keys: ['Kondensasi', 'Kondensasi awan', 'Pengembunan'],
    normNote: 'Pemeriksaan otomatis mendeteksi kata tambahan di luar kunci. Jawaban masuk ke daftar Perlu diperiksa untuk keputusan Guru.',
    status: 'NEEDS_REVIEW',
    score: null,
    note: '',
    late: false,
  },
  {
    id: 'g2',
    student: 'Siswa Contoh D',
    cls: '5A',
    examId: 'e2',
    examTitle: 'Ulangan IPAS Siklus Air',
    subject: 'IPAS',
    qNo: 12,
    qType: 'js',
    qTypeLabel: 'Isian Singkat',
    max: 10,
    prompt: 'Sebutkan proses perubahan wujud air menjadi uap air karena panas matahari!',
    answer: 'penguapan air (evaporasi)',
    key: 'Evaporasi',
    keys: ['Evaporasi', 'Penguapan', 'Penguapan air'],
    normNote: 'Pemeriksaan otomatis mendeteksi kata tambahan dalam kurung. Jawaban masuk ke daftar Perlu diperiksa untuk keputusan Guru.',
    status: 'NEEDS_REVIEW',
    score: null,
    note: '',
    late: false,
  },
  {
    id: 'g3',
    student: 'Siswa Contoh D',
    cls: '5A',
    examId: 'e2',
    examTitle: 'Ulangan IPAS Siklus Air',
    subject: 'IPAS',
    qNo: 13,
    qType: 'es',
    qTypeLabel: 'Uraian / Esai',
    max: 10,
    prompt: 'Jelaskan mengapa siklus air sangat penting bagi kelangsungan makhluk hidup dan lingkungan di bumi!',
    answer: 'Siklus air penting karena menjaga ketersediaan air tawar untuk minum dan pertanian, serta menjaga keseimbangan suhu dan iklim di bumi agar tidak terlalu panas.',
    guide: '10 poin: menjelaskan ketersediaan air bersih dan kelangsungan ekosistem · 5 poin: penjelasan kurang lengkap.',
    status: 'NEEDS_REVIEW',
    score: null,
    note: '',
    late: false,
  },
  {
    id: 'g4',
    student: 'Siswa Contoh D',
    cls: '5A',
    examId: 'e2',
    examTitle: 'Ulangan IPAS Siklus Air',
    subject: 'IPAS',
    qNo: 14,
    qType: 'js',
    qTypeLabel: 'Isian Singkat',
    max: 10,
    prompt: 'Turunnya titik-titik air dari awan ke permukaan bumi disebut peristiwa…',
    answer: 'presipitasi hujan',
    key: 'Presipitasi',
    keys: ['Presipitasi', 'Hujan', 'Presipitasi hujan'],
    normNote: 'Pemeriksaan otomatis mendeteksi kata tambahan di luar kunci. Jawaban masuk ke daftar Perlu diperiksa untuk keputusan Guru.',
    status: 'NEEDS_REVIEW',
    score: null,
    note: '',
    late: false,
  },
  {
    id: 'g5',
    student: 'Siswa Contoh D',
    cls: '5A',
    examId: 'e2',
    examTitle: 'Ulangan IPAS Siklus Air',
    subject: 'IPAS',
    qNo: 15,
    qType: 'es',
    qTypeLabel: 'Uraian / Esai',
    max: 10,
    prompt: 'Jelaskan secara singkat 3 tahapan utama siklus air di bumi (evaporasi, kondensasi, presipitasi) beserta contohnya!',
    answer: 'Tahap pertama adalah evaporasi yaitu air laut dan sungai menguap karena sinar matahari. Tahap kedua adalah kondensasi yaitu uap air naik ke udara yang dingin lalu berubah menjadi titik-titik air membentuk awan. Tahap ketiga adalah presipitasi yaitu titik-titik air di awan turun kembali ke bumi menjadi hujan.',
    guide: '10 poin: menjelaskan 3 tahap secara runtut dan tepat · 5 poin: hanya menjelaskan 1–2 tahap.',
    status: 'NEEDS_REVIEW',
    score: null,
    note: '',
    late: true, // LATE - diterima setelah akses ditutup
  },
  {
    id: 'g6',
    student: 'Siswa Contoh G',
    cls: '5A',
    examId: 'e2',
    examTitle: 'Ulangan IPAS Siklus Air',
    subject: 'IPAS',
    qNo: 11,
    qType: 'js',
    qTypeLabel: 'Isian Singkat',
    max: 10,
    prompt: 'Sebutkan proses perubahan wujud uap air menjadi titik-titik air di awan!',
    answer: 'Kondensasii',
    key: 'Kondensasi',
    keys: ['Kondensasi'],
    normNote: "Terdapat perbedaan ejaan 1 huruf ('Kondensasii'). Jawaban masuk ke daftar Perlu diperiksa agar Guru dapat memberi keputusan.",
    status: 'NEEDS_REVIEW',
    score: null,
    note: '',
    late: false,
  },
  {
    id: 'g7',
    student: 'Siswa Contoh G',
    cls: '5A',
    examId: 'e2',
    examTitle: 'Ulangan IPAS Siklus Air',
    subject: 'IPAS',
    qNo: 12,
    qType: 'js',
    qTypeLabel: 'Isian Singkat',
    max: 10,
    prompt: 'Sebutkan proses perubahan wujud air menjadi uap air karena panas matahari!',
    answer: 'Evaporasiy',
    key: 'Evaporasi',
    keys: ['Evaporasi'],
    normNote: "Terdapat perbedaan ejaan 1 huruf ('Evaporasiy'). Jawaban masuk ke daftar Perlu diperiksa agar Guru dapat memberi keputusan.",
    status: 'NEEDS_REVIEW',
    score: null,
    note: '',
    late: false,
  },
  {
    id: 'g8',
    student: 'Siswa Contoh H',
    cls: '5A',
    examId: 'e2',
    examTitle: 'Ulangan IPAS Siklus Air',
    subject: 'IPAS',
    qNo: 15,
    qType: 'es',
    qTypeLabel: 'Uraian / Esai',
    max: 10,
    prompt: 'Jelaskan secara singkat 3 tahapan utama siklus air di bumi (evaporasi, kondensasi, presipitasi) beserta contohnya!',
    answer: '1. Evaporasi: air laut menguap karena panas matahari. 2. Kondensasi: uap air mendingin menjadi awan. 3. Presipitasi: awan jenuh turun sebagai hujan ke permukaan bumi.',
    guide: '10 poin: menjelaskan 3 tahap secara runtut dan tepat · 5 poin: hanya 1–2 tahap tepat.',
    status: 'DONE',
    score: 10,
    note: 'Penjelasan sangat lengkap dan runtut.',
    late: false,
  },
];

export const INITIAL_STUDENT_RESULTS: StudentExamResult[] = [
  {
    id: 'res-d',
    studentName: 'Siswa Contoh D',
    nisn: '0089218201',
    cls: '5A',
    examId: 'e2',
    examTitle: 'Ulangan IPAS Siklus Air',
    subject: 'IPAS',
    attempt: 1,
    baseObjectiveScore: 40,
    maxScore: 100,
    submittedAt: '14.20 WITA',
    late: true, // Toleransi terlewati D-43
    filterTag: 'review',
  },
  {
    id: 'res-g',
    studentName: 'Siswa Contoh G',
    nisn: '0089218202',
    cls: '5A',
    examId: 'e2',
    examTitle: 'Ulangan IPAS Siklus Air',
    subject: 'IPAS',
    attempt: 1,
    baseObjectiveScore: 35,
    maxScore: 100,
    submittedAt: '13.55 WITA',
    late: false,
    filterTag: 'review',
  },
  {
    id: 'res-h',
    studentName: 'Siswa Contoh H',
    nisn: '0089218203',
    cls: '5A',
    examId: 'e2',
    examTitle: 'Ulangan IPAS Siklus Air',
    subject: 'IPAS',
    attempt: 1,
    baseObjectiveScore: 80,
    maxScore: 100,
    submittedAt: '13.48 WITA',
    late: false,
    filterTag: 'done',
  },
  {
    id: 'res-b',
    studentName: 'Siswa Contoh B',
    nisn: '0091234501',
    cls: '4A',
    examId: 'e1',
    examTitle: 'Latihan Matematika Bab Pecahan',
    subject: 'Matematika',
    attempt: 1,
    baseObjectiveScore: 85,
    maxScore: 100,
    submittedAt: '09.30 WITA',
    late: false,
    filterTag: 'done',
  },
  {
    id: 'res-c',
    studentName: 'Siswa Contoh C',
    nisn: '0091234502',
    cls: '4A',
    examId: 'e1',
    examTitle: 'Latihan Matematika Bab Pecahan',
    subject: 'Matematika',
    attempt: 2,
    isRemedial: true,
    baseObjectiveScore: 90,
    maxScore: 100,
    submittedAt: '10.15 WITA',
    late: false,
    filterTag: 'rem',
  },
];
