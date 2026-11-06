/**
 * Mock Dataset & State Manager untuk Penilaian Manual, Rekap Nilai Ujian,
 * Publikasi Hasil, dan Izin Remedial (Layar W13, W14, W15, W17, W18)
 *
 * Kepatuhan Arsitektur:
 * - D-47: Pemisahan tiga komponen penilaian (Otomatis, Manual Guru, Nilai Akhir).
 *   Jawaban esai yang belum dinilai tidak boleh bernilai 0 diam-diam, Nilai Akhir berstatus 'Belum Final'.
 * - D-64: Fleksibilitas kunci jawaban isian singkat (multi-alternatif & normalisasi).
 * - D-65: Format rekapitulasi nilai resmi & rincian jawaban (CSV UTF-8 BOM & KOP madrasah).
 * - D-11, D-42, D-46: Pengelolaan izin remedial terisolasi (+1 kuota, non-blocking, penetapan batas waktu & opsi luar jam).
 * - D-10: Server time stamp authority (jam perangkat siswa tidak dipercaya).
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

export interface RemedialGrant {
  id: string;
  studentName: string;
  sid: string;
  uid: string;
  cls: string;
  examTitle: string;
  quota: string; // "+1"
  until: string;
  allowOutsideHours: boolean; // D-42
  status: 'ACTIVE' | 'USED' | 'REVOKED';
  issuedAt?: string;
}

export interface PublicationItem {
  examId: string;
  title: string;
  subject: string;
  cls: string;
  submittedCount: number;
  ungradedCount: number;
  isPublished: boolean;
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
    qTypeLabel: 'Isian singkat',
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
    qTypeLabel: 'Isian singkat',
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
    qTypeLabel: 'Isian singkat',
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
    qTypeLabel: 'Isian singkat',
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
    qTypeLabel: 'Isian singkat',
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
    baseObjectiveScore: 60, // Sesuai pages-2.js:194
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
    baseObjectiveScore: 55, // Sesuai pages-2.js:203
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
    baseObjectiveScore: 75, // Sesuai pages-2.js:212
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
    baseObjectiveScore: 85, // Sesuai pages-2.js:221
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
    baseObjectiveScore: 90, // Sesuai pages-2.js:230
    maxScore: 100,
    submittedAt: '10.15 WITA',
    late: false,
    filterTag: 'rem',
  },
];

export const INITIAL_REMEDIAL_GRANTS: RemedialGrant[] = [
  {
    id: 'g1',
    studentName: 'Siswa Contoh C',
    sid: 'SD-1005',
    uid: 'stu-seed-05',
    cls: '4A',
    examTitle: 'Latihan Matematika Bab Pecahan',
    quota: '+1',
    until: 'Akhir hari sekolah (15.30 WITA)',
    allowOutsideHours: false,
    status: 'ACTIVE',
    issuedAt: 'Kemarin 10.05 WITA',
  },
  {
    id: 'g2',
    studentName: 'Siswa Contoh E',
    sid: 'SD-1009',
    uid: 'stu-seed-09',
    cls: '5A',
    examTitle: 'Ulangan IPAS Siklus Air',
    quota: '+1',
    until: '21 Okt, 15.00 WITA (contoh)',
    allowOutsideHours: true,
    status: 'ACTIVE',
    issuedAt: 'Kemarin 14.15 WITA',
  },
  {
    id: 'g3',
    studentName: 'Siswa Contoh F',
    sid: 'SD-1010',
    uid: 'stu-seed-10',
    cls: '4B',
    examTitle: 'Latihan Matematika Bab Pecahan',
    quota: '+1',
    until: '—',
    allowOutsideHours: false,
    status: 'USED',
    issuedAt: '2 hari lalu',
  },
];

export interface StudentRosterItem {
  uid: string;
  sid: string;
  name: string;
  cls: string;
}

export const ROSTER_STUDENTS: StudentRosterItem[] = [
  { uid: 'stu-seed-01', sid: 'SD-1001', name: 'Siswa Contoh A', cls: '4A' },
  { uid: 'stu-seed-02', sid: 'SD-1002', name: 'Siswa Contoh B', cls: '4A' },
  { uid: 'stu-seed-03', sid: 'SD-1003', name: 'Ahmad Raihan Pratama', cls: '4A' },
  { uid: 'stu-seed-04', sid: 'SD-1004', name: 'Aisyah Putri Azzahra', cls: '4A' },
  { uid: 'stu-seed-05', sid: 'SD-1005', name: 'Siswa Contoh C', cls: '4A' },
  { uid: 'stu-seed-06', sid: 'SD-1006', name: 'Siswa Contoh D', cls: '5A' },
  { uid: 'stu-seed-07', sid: 'SD-1007', name: 'Siswa Contoh G', cls: '5A' },
  { uid: 'stu-seed-08', sid: 'SD-1008', name: 'Siswa Contoh H', cls: '5A' },
  { uid: 'stu-seed-09', sid: 'SD-1009', name: 'Siswa Contoh E', cls: '5A' },
  { uid: 'stu-seed-10', sid: 'SD-1010', name: 'Siswa Contoh F', cls: '4B' },
  { uid: 'stu-seed-11', sid: 'SD-1011', name: 'Ibrahim Khalil', cls: '4B' },
  { uid: 'stu-seed-12', sid: 'SD-1012', name: 'Bilal Al-Ghifari', cls: '3A' },
  { uid: 'stu-seed-13', sid: 'SD-1013', name: 'Maryam Salsabila', cls: '3B' },
  { uid: 'stu-seed-14', sid: 'SD-1014', name: 'Zaid bin Tsabit', cls: '6A' },
  { uid: 'stu-seed-15', sid: 'SD-1015', name: 'Fathimah Nur Haliza', cls: '6B' },
];

export const INITIAL_PUBLICATIONS: PublicationItem[] = [
  {
    examId: 'e2',
    title: 'Ulangan IPAS Siklus Air',
    subject: 'IPAS',
    cls: '5A',
    submittedCount: 3,
    ungradedCount: 2,
    isPublished: false,
  },
  {
    examId: 'e1',
    title: 'Latihan Matematika Bab Pecahan',
    subject: 'Matematika',
    cls: '4A',
    submittedCount: 30,
    ungradedCount: 0,
    isPublished: false,
  },
  {
    examId: 'e3',
    title: 'Evaluasi Bahasa Indonesia',
    subject: 'Bahasa Indonesia',
    cls: '3A',
    submittedCount: 28,
    ungradedCount: 0,
    isPublished: false,
  },
];

/**
 * Ekspor CSV Resmi dengan UTF-8 BOM (\uFEFF) dan RFC-4180
 * Kepatuhan Baseline D-65
 */
export function exportExamCsv(
  kind: 'rekap' | 'rincian',
  examTitle: string,
  subject: string,
  cls: string
): { filename: string; rowCount: number } {
  const safeSubj = subject.replace(/\s+/g, '_');
  let filename = '';
  let dataRows: (string | number)[][] = [];

  if (kind === 'rekap') {
    filename = `Rekap_Nilai_${cls}_${safeSubj}.csv`;
    dataRows = [
      ['Nama', 'Kelas', 'Pelajaran', 'Nilai'],
      ['Siswa Contoh B', cls, subject, '85'],
      ['Siswa Contoh A', cls, subject, 'Belum final (menunggu pemeriksaan)'],
      ['Siswa Contoh D', cls, subject, 'Belum final (menunggu pemeriksaan)'],
    ];
  } else {
    filename = `Rincian_Jawaban_${cls}_${safeSubj}.csv`;
    dataRows = [
      ['Nama', 'No. soal', 'Jawaban siswa', 'Kunci'],
      ['Siswa Contoh B', '1', 'B', 'B'],
      ['Siswa Contoh B', '2', 'A', 'A'],
      ['Siswa Contoh A', '9', 'Uap air naik dan membentuk awan…', 'Pedoman esai guru'],
    ];
  }

  const csvText = dataRows
    .map((row) =>
      row
        .map((val) => {
          const str = String(val == null ? '' : val).replace(/"/g, '""');
          return `"${str}"`;
        })
        .join(',')
    )
    .join('\r\n');

  if (typeof window !== 'undefined') {
    try {
      const blob = new Blob(['\uFEFF' + csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 500);
    } catch (err) {
      console.error('Unduhan gagal:', err);
    }
  }

  return { filename, rowCount: dataRows.length - 1 };
}
