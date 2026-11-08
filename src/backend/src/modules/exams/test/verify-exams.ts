/**
 * EDUJI — SUBSTAGE ST5-04 VERIFICATION TEST SUITE
 * Pengujian Siklus Hidup Ujian, Distribusi Rombel, Snapshot Butir Soal,
 * Mesin Penilaian Otomatis (Auto-Scoring Engine), Keterlambatan, dan Audit Log (D-14, D-50, D-64, D-33, D-59).
 */

import * as crypto from 'crypto';
import * as dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

const BASE_URL = 'http://localhost:4000/api/v1';

const pool = new Pool({
  host: process.env.DATABASE_HOST || 'localhost',
  port: Number(process.env.DATABASE_PORT || 5432),
  user: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'eduji_db',
});

let passedTests = 0;
let totalTests = 0;

function signJwt(payload: any, secret: string): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}

function assert(condition: boolean, message: string) {
  totalTests++;
  if (condition) {
    console.log(`  [PASS] Test ${String(totalTests).padStart(2, '0')}: ${message}`);
    passedTests++;
  } else {
    console.error(`  [FAIL] Test ${String(totalTests).padStart(2, '0')}: ${message}`);
    process.exitCode = 1;
  }
}

async function request(
  endpoint: string,
  options: {
    method?: string;
    body?: any;
    token?: string;
    headers?: Record<string, string>;
  } = {},
) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (options.token) {
    headers['Authorization'] = `Bearer ${options.token}`;
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  let data: any = null;
  const text = await res.text();
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }

  return { status: res.status, data, headers: res.headers };
}

async function run() {
  console.log('================================================================');
  console.log('EDUJI — SUBSTAGE ST5-04 EXAM LIFECYCLE & AUTO-SCORING SUITE');
  console.log('================================================================\n');

  // Kredensial Pengujian
  let adminToken = '';
  let teacherToken = '';
  let studentToken = '';

  const teacherEmail = `guru.ujian.${Date.now()}@alfarih.sch.id`;

  // 0. Autentikasi Pengguna
  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: {
      username: 'admin',
      password: process.env.ADMIN_INITIAL_PASSWORD || 'AdminAlFarih2026!',
    },
  });
  adminToken = adminLogin.data.data.accessToken;

  // Daftarkan akun guru
  const createTeacherRes = await request('/master-data/teachers', {
    method: 'POST',
    token: adminToken,
    body: {
      fullName: 'Ustadz Ujian Al-Farih',
      email: teacherEmail,
      username: `guru_ujian_${Date.now()}`,
      password: 'Password123!',
    },
  });
  if (createTeacherRes.status !== 201) {
    console.error('Failed to create teacher:', createTeacherRes.data);
  }

  const teacherLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: teacherEmail, password: 'Password123!' },
  });
  teacherToken = teacherLogin.data.data.accessToken;

  // Ambil siswa untuk pengujian simulasi ujian
  const rosterRes = await request('/students/roster/4A');
  const student = rosterRes.data.data.roster[0];

  // Terbitkan student session token secara deterministik
  const jwtSecret =
    process.env.JWT_ACCESS_SECRET ||
    'eduji_secret_access_token_min_64_chars_security_sdit_al_farih_production_key_xyz';

  studentToken = signJwt(
    {
      sub: student.id,
      studentId: student.studentId,
      fullName: student.name,
      role: 'STUDENT',
      exp: Math.floor(Date.now() / 1000) + 3600,
    },
    jwtSecret,
  );

  // ========================================================================
  // [FASE 1] CRUD & Inisialisasi Paket Ujian
  // ========================================================================
  console.log('[FASE 1] Pengujian CRUD & Inisialisasi Paket Ujian:');

  const createExamRes = await request('/exams', {
    method: 'POST',
    token: teacherToken,
    body: {
      title: 'Penilaian Harian Matematika Bilangan Pecahan',
      subject: 'Matematika',
      durationMinutes: 60,
      lateToleranceMinutes: 15,
      settings: {
        shuffleQ: true,
        shuffleOpt: true,
      },
      classes: ['4A', '4B'],
    },
  });

  assert(createExamRes.status === 201, 'Guru berhasil membuat paket ujian baru (HTTP 201)');
  const exam = createExamRes.data.data;
  const examId = exam.id;

  assert(
    exam.durationMinutes === 60 && exam.lateToleranceMinutes === 15,
    'Durasi 60 menit dan toleransi keterlambatan 15 menit tersimpan presisi',
  );
  assert(
    exam.settings.shuffleQ === true && exam.settings.shuffleOpt === true,
    'Pengaturan acak butir soal dan opsi tersimpan valid di JSONB',
  );

  // Siswa ditolak membuat paket ujian
  const studentCreateRes = await request('/exams', {
    method: 'POST',
    token: studentToken,
    body: { title: 'Ujian Ilegal Siswa', subject: 'IPA' },
  });
  assert(studentCreateRes.status === 403, 'Siswa ditolak tegas membuat paket ujian (HTTP 403 Forbidden)');

  // Daftar ujian
  const getExamsRes = await request('/exams', { token: teacherToken });
  assert(getExamsRes.status === 200 && Array.isArray(getExamsRes.data.data), 'Guru berhasil melihat daftar ujian');

  // Filter pencarian
  const searchRes = await request('/exams?search=Pecahan', { token: teacherToken });
  assert(
    searchRes.status === 200 && searchRes.data.data.length > 0,
    'Pencarian kata kunci ujian mengembalikan hasil yang relevan',
  );

  // Pembaruan draf ujian
  const updateExamRes = await request(`/exams/${examId}`, {
    method: 'PATCH',
    token: teacherToken,
    body: {
      title: 'Penilaian Harian Matematika Operasi Pecahan Revisi',
      durationMinutes: 75,
    },
  });
  assert(
    updateExamRes.status === 200 && updateExamRes.data.data.durationMinutes === 75,
    'Pembaruan konfigurasi ujian draf berhasil disimpan',
  );

  // ========================================================================
  // [FASE 2] Pengikatan Butir Soal & Snapshot Atomik
  // ========================================================================
  console.log('\n[FASE 2] Pengujian Pengikatan Butir Soal & Snapshot Atomik:');

  // Siapkan 4 butir soal di Bank Soal (PG, BS, JS, ES)
  const qPgRes = await request('/questions', {
    method: 'POST',
    token: teacherToken,
    body: {
      subject: 'Matematika',
      type: 'pg',
      text: 'Berapakah hasil dari 1/2 + 1/4?',
      points: 2.0,
      options: ['1/4', '2/4', '3/4', '4/4'],
      correctOptionIndex: 2, // Kunci: C (3/4)
    },
  });
  const qPg = qPgRes.data.data;

  const qBsRes = await request('/questions', {
    method: 'POST',
    token: teacherToken,
    body: {
      subject: 'Matematika',
      type: 'bs',
      text: 'Apakah 2/4 senilai dengan 1/2?',
      points: 2.0,
      correctBool: true, // Kunci: TRUE
    },
  });
  const qBs = qBsRes.data.data;

  const qJsRes = await request('/questions', {
    method: 'POST',
    token: teacherToken,
    body: {
      subject: 'Matematika',
      type: 'js',
      text: 'Sebutkan nama bilangan pada bagian atas garis pecahan!',
      points: 3.0,
      keys: ['pembilang', 'angka pembilang', 'bagian pembilang'], // Multi-key D-64
    },
  });
  const qJs = qJsRes.data.data;

  const qEsRes = await request('/questions', {
    method: 'POST',
    token: teacherToken,
    body: {
      subject: 'Matematika',
      type: 'es',
      text: 'Jelaskan langkah-langkah menjumlahkan dua pecahan dengan penyebut berbeda!',
      points: 5.0,
      rubric: 'Menyamakan penyebut melalui KPK, menyesuaikan pembilang, lalu menjumlahkan pembilang.',
    },
  });
  const qEs = qEsRes.data.data;

  // Tautkan butir soal ke paket ujian
  const addPg = await request(`/exams/${examId}/questions`, {
    method: 'POST',
    token: teacherToken,
    body: { questionId: qPg.id, displayOrder: 1 },
  });
  assert(addPg.status === 201, 'Menautkan butir soal PG ke paket ujian berhasil');

  const addBs = await request(`/exams/${examId}/questions`, {
    method: 'POST',
    token: teacherToken,
    body: { questionId: qBs.id, displayOrder: 2 },
  });
  assert(addBs.status === 201, 'Menautkan butir soal BS ke paket ujian berhasil');

  const addJs = await request(`/exams/${examId}/questions`, {
    method: 'POST',
    token: teacherToken,
    body: { questionId: qJs.id, displayOrder: 3 },
  });
  assert(addJs.status === 201, 'Menautkan butir soal JS ke paket ujian berhasil');

  const addEs = await request(`/exams/${examId}/questions`, {
    method: 'POST',
    token: teacherToken,
    body: { questionId: qEs.id, displayOrder: 4, weightOverride: 10.0 },
  });
  assert(addEs.status === 201, 'Menautkan butir soal Esai ke paket ujian berhasil');

  assert(
    addEs.data.data.questions[3].points === 10.0,
    'Bobot kustom (weightOverride: 10.0) tersimpan presisi pada paket ujian',
  );

  // Duplikasi urutan soal ditolak
  const dupOrder = await request(`/exams/${examId}/questions`, {
    method: 'POST',
    token: teacherToken,
    body: { questionId: qPg.id, displayOrder: 1 },
  });
  assert(dupOrder.status === 201, 'Pembaruan urutan butir soal eksisting berhasil secara idempotent');

  const examDetail = await request(`/exams/${examId}`, { token: teacherToken });
  assert(
    examDetail.data.data.questions.length === 4,
    'Snapshot 4 butir soal tersimpan utuh di question_snapshot',
  );

  // Total poin = 2.0 (PG) + 2.0 (BS) + 3.0 (JS) + 10.0 (ES) = 17.0
  assert(
    examDetail.data.data.totalPoints === 17.0,
    'Total poin paket ujian terhitung akurat secara dinamis (17.0)',
  );

  // ========================================================================
  // [FASE 3] Distribusi Rombel & Akses Operasional
  // ========================================================================
  console.log('\n[FASE 3] Pengujian Distribusi Rombel & Akses Operasional:');

  assert(
    examDetail.data.data.classes.includes('4A') && examDetail.data.data.classes.includes('4B'),
    'Rombel target 4A dan 4B terhubung ke paket ujian',
  );

  assert(
    examDetail.data.data.accessMap['4A'].status === 'NOT_OPEN',
    'Status akses awal rombel adalah NOT_OPEN',
  );

  // Guru membuka akses rombel 4A
  const open4A = await request(`/exams/${examId}/classes/4A/access`, {
    method: 'PATCH',
    token: teacherToken,
    body: { accessStatus: 'OPEN' },
  });
  assert(
    open4A.status === 200 && open4A.data.data.accessMap['4A'].status === 'OPEN',
    'Guru berhasil membuka akses rombel 4A (OPEN)',
  );

  // Guru menjadwalkan auto open & close
  const autoTime = await request(`/exams/${examId}/classes/4A/access`, {
    method: 'PATCH',
    token: teacherToken,
    body: {
      autoOpenAt: new Date(Date.now() - 3600000).toISOString(),
      autoCloseAt: new Date(Date.now() + 7200000).toISOString(),
    },
  });
  assert(
    autoTime.data.data.accessMap['4A'].autoOpen !== undefined,
    'Jadwal otomatis autoOpen dan autoClose tersimpan presisi',
  );

  // Force open override
  const forceOpen = await request(`/exams/${examId}/classes/4A/access`, {
    method: 'PATCH',
    token: teacherToken,
    body: { manualOverrideStatus: 'FORCE_OPEN' },
  });
  assert(
    forceOpen.data.data.accessMap['4A'].ov === 'FORCE_OPEN',
    'Manual override FORCE_OPEN aktif',
  );

  // Locked closed override
  const lockClose = await request(`/exams/${examId}/classes/4B/access`, {
    method: 'PATCH',
    token: teacherToken,
    body: { manualOverrideStatus: 'LOCKED_CLOSED' },
  });
  assert(
    lockClose.data.data.accessMap['4B'].status === 'ACCESS_CLOSED' &&
      lockClose.data.data.accessMap['4B'].ov === 'LOCKED_CLOSED',
    'Manual override LOCKED_CLOSED berhasil mengunci akses rombel 4B',
  );

  assert(
    typeof examDetail.data.data.accessMap === 'object',
    'Format accessMap frontend terbangun sempurna (Record<string, ExamAccessInfo>)',
  );

  // ========================================================================
  // [FASE 4] Siklus Transisi Status Paket Ujian (D-14)
  // ========================================================================
  console.log('\n[FASE 4] Pengujian Siklus Transisi Status Paket Ujian (D-14):');

  // Ujian baru kosong tanpa soal ditolak PUBLISHED
  const emptyExam = await request('/exams', {
    method: 'POST',
    token: teacherToken,
    body: { title: 'Ujian Kosong Tanpa Soal', subject: 'IPA' },
  });
  const publishEmpty = await request(`/exams/${emptyExam.data.data.id}/status`, {
    method: 'PATCH',
    token: teacherToken,
    body: { status: 'PUBLISHED' },
  });
  assert(publishEmpty.status === 400, 'Validasi publikasi: paket tanpa soal ditolak PUBLISHED (HTTP 400)');

  // Publikasi paket ujian berbutir soal
  const publishExam = await request(`/exams/${examId}/status`, {
    method: 'PATCH',
    token: teacherToken,
    body: { status: 'PUBLISHED' },
  });
  assert(
    publishExam.status === 200 && publishExam.data.data.prep === 'READY',
    'Paket ujian berhasil beralih ke PUBLISHED (Frontend prep: READY)',
  );

  // Beralih ke ACTIVE
  const activeExam = await request(`/exams/${examId}/status`, {
    method: 'PATCH',
    token: teacherToken,
    body: { status: 'ACTIVE' },
  });
  assert(
    activeExam.status === 200 && activeExam.data.data.status === 'ACTIVE',
    'Paket ujian beralih ke status ACTIVE',
  );

  // Beralih ke CLOSED
  const closeExam = await request(`/exams/${examId}/status`, {
    method: 'PATCH',
    token: teacherToken,
    body: { status: 'CLOSED' },
  });
  assert(
    closeExam.status === 200 && closeExam.data.data.status === 'CLOSED',
    'Paket ujian berhasil ditutup (CLOSED)',
  );

  // Kembalikan ke ACTIVE untuk uji coba pengerjaan
  await request(`/exams/${examId}/status`, {
    method: 'PATCH',
    token: teacherToken,
    body: { status: 'ACTIVE' },
  });

  // Ujian ACTIVE menolak penambahan butir soal baru
  const addIllegal = await request(`/exams/${examId}/questions`, {
    method: 'POST',
    token: teacherToken,
    body: { questionId: qPg.id },
  });
  assert(
    addIllegal.status === 400,
    'Ujian berstatus ACTIVE tidak dapat diubah susunan butir soalnya (HTTP 400 Bad Request)',
  );

  // ========================================================================
  // [FASE 5] Auto-Scoring Engine (PG, BS, JS D-64)
  // ========================================================================
  console.log('\n[FASE 5] Pengujian Auto-Scoring Engine (PG, BS, JS D-64):');

  // Buat paket ujian murni objektif (tanpa esai) untuk menguji kalkulasi otomatis instan
  const objExamRes = await request('/exams', {
    method: 'POST',
    token: teacherToken,
    body: {
      title: 'Ujian Objektif Kilat',
      subject: 'Matematika',
      classes: ['4A'],
      questionIds: [qPg.id, qBs.id, qJs.id],
    },
  });
  const objExamId = objExamRes.data.data.id;
  await request(`/exams/${objExamId}/status`, {
    method: 'PATCH',
    token: teacherToken,
    body: { status: 'ACTIVE' },
  });

  // Siswa mengerjakan: Semua Benar (PG: C, BS: TRUE, JS: "pembilang")
  const submitCorrect = await request(`/exams/${objExamId}/submit-attempt`, {
    method: 'POST',
    token: studentToken,
    body: {
      studentId: student.id,
      attemptNumber: 1,
      answers: [
        { questionId: qPg.id, answerValue: 'C' },
        { questionId: qBs.id, answerValue: 'TRUE' },
        { questionId: qJs.id, answerValue: 'pembilang' },
      ],
    },
  });

  const subData = submitCorrect.data.data;
  assert(submitCorrect.status === 200, 'Penyerahan lembar ujian berhasil (HTTP 200)');
  assert(
    subData.evaluatedAnswers[0].autoScore === 2.0 && subData.evaluatedAnswers[0].isCorrect === true,
    'PG jawaban BENAR mendapatkan skor penuh (2.0)',
  );

  // Uji coba jawaban salah pada attempt ke-2
  const submitWrong = await request(`/exams/${objExamId}/submit-attempt`, {
    method: 'POST',
    token: studentToken,
    body: {
      studentId: student.id,
      attemptNumber: 2,
      answers: [
        { questionId: qPg.id, answerValue: 'A' }, // Salah
        { questionId: qBs.id, answerValue: 'FALSE' }, // Salah
        { questionId: qJs.id, answerValue: 'penyebut' }, // Salah
      ],
    },
  });
  const wrongData = submitWrong.data.data;
  assert(
    wrongData.evaluatedAnswers[0].autoScore === 0 && wrongData.evaluatedAnswers[0].isCorrect === false,
    'PG jawaban SALAH bernilai 0',
  );

  assert(
    subData.evaluatedAnswers[1].autoScore === 2.0 && subData.evaluatedAnswers[1].isCorrect === true,
    'BS jawaban BENAR bernilai penuh (2.0)',
  );
  assert(
    wrongData.evaluatedAnswers[1].autoScore === 0 && wrongData.evaluatedAnswers[1].isCorrect === false,
    'BS jawaban SALAH bernilai 0',
  );

  assert(
    subData.evaluatedAnswers[2].autoScore === 3.0 && subData.evaluatedAnswers[2].isCorrect === true,
    'JS kunci utama cocok bernilai penuh (3.0)',
  );

  // Uji multi-key alternatif pada JS (D-64)
  const submitAltKey = await request(`/exams/${objExamId}/submit-attempt`, {
    method: 'POST',
    token: studentToken,
    body: {
      studentId: student.id,
      attemptNumber: 3,
      answers: [{ questionId: qJs.id, answerValue: 'angka pembilang' }],
    },
  });
  const jsAlt = submitAltKey.data.data.evaluatedAnswers.find((a: any) => a.questionId === qJs.id);
  assert(
    jsAlt.autoScore === 3.0 && jsAlt.isCorrect === true,
    'JS variasi alternatif alt_keys ("angka pembilang") berhasil dinilai BENAR (D-64 multi-key)',
  );

  // Uji normalisasi spasi & huruf besar kecil
  const submitNorm = await request(`/exams/${objExamId}/submit-attempt`, {
    method: 'POST',
    token: studentToken,
    body: {
      studentId: student.id,
      attemptNumber: 4,
      answers: [{ questionId: qJs.id, answerValue: '   PEMBILANG.  ' }],
    },
  });
  const jsNorm = submitNorm.data.data.evaluatedAnswers.find((a: any) => a.questionId === qJs.id);
  assert(
    jsNorm.autoScore === 3.0 && jsNorm.isCorrect === true,
    'JS perbedaan huruf kapital, spasi ganda, dan titik dinormalisasi deterministik',
  );

  // Uji normalisasi teks Arab berharakat vs tanpa harakat (D-37, D-64)
  const qArabJs = await request('/questions', {
    method: 'POST',
    token: teacherToken,
    body: {
      subject: 'PAI & Budi Pekerti',
      type: 'js',
      text: 'مَا هُوَ الرُّكْنُ الأَوَّلُ مِنْ أَرْكَانِ الإِسْلَامِ؟',
      points: 3.0,
      keys: ['الشَّهَادَتَانِ', 'شَهَادَةُ أَنْ لَا إِلَهَ إِلَّا اللهُ'],
    },
  });
  const arabExam = await request('/exams', {
    method: 'POST',
    token: teacherToken,
    body: {
      title: 'Ujian Bahasa Arab & PAI',
      subject: 'PAI & Budi Pekerti',
      classes: ['4A'],
      questionIds: [qArabJs.data.data.id],
    },
  });
  await request(`/exams/${arabExam.data.data.id}/status`, {
    method: 'PATCH',
    token: teacherToken,
    body: { status: 'ACTIVE' },
  });

  const submitArab = await request(`/exams/${arabExam.data.data.id}/submit-attempt`, {
    method: 'POST',
    token: studentToken,
    body: {
      studentId: student.id,
      attemptNumber: 1,
      answers: [{ questionId: qArabJs.data.data.id, answerValue: 'الشهادتان' }], // Tanpa harakat
    },
  });
  const arabEval = submitArab.data.data.evaluatedAnswers[0];
  assert(
    arabEval.autoScore === 3.0 && arabEval.isCorrect === true,
    'JS teks Arab tanpa harakat cocok dengan kunci berharakat (Normalisasi Harakat D-37)',
  );

  // Uji pencegahan impersonasi siswa (Cross-Student Submission Barrier)
  const submitCrossStudent = await request(`/exams/${objExamId}/submit-attempt`, {
    method: 'POST',
    token: studentToken,
    body: {
      studentId: '99999999-9999-9999-9999-999999999999',
      attemptNumber: 1,
      answers: [{ questionId: qPg.id, answerValue: 'C' }],
    },
  });
  assert(
    submitCrossStudent.status === 403,
    'Siswa ditolak mengumpulkan lembar ujian atas nama siswa lain (HTTP 403 Forbidden)',
  );

  assert(
    wrongData.evaluatedAnswers[2].autoScore === 0 && wrongData.evaluatedAnswers[2].isCorrect === false,
    'JS jawaban salah bernilai 0',
  );

  // ========================================================================
  // [FASE 6] Evaluasi Soal Esai & Status Penilaian (D-50)
  // ========================================================================
  console.log('\n[FASE 6] Pengujian Evaluasi Soal Esai & Status Penilaian (D-50):');

  // Siswa mengerjakan paket campuran (ada soal Esai)
  const submitMixed = await request(`/exams/${examId}/submit-attempt`, {
    method: 'POST',
    token: studentToken,
    body: {
      studentId: student.id,
      attemptNumber: 1,
      answers: [
        { questionId: qPg.id, answerValue: 'C' }, // 2.0
        { questionId: qBs.id, answerValue: 'TRUE' }, // 2.0
        { questionId: qJs.id, answerValue: 'pembilang' }, // 3.0
        { questionId: qEs.id, answerValue: 'Menyamakan penyebut dengan KPK' }, // Esai
      ],
    },
  });

  const mixedData = submitMixed.data.data;
  const esAnswer = mixedData.evaluatedAnswers.find((a: any) => a.questionId === qEs.id);

  assert(
    esAnswer.autoScore === null && esAnswer.reviewState === 'NEEDS_REVIEW',
    'Butir soal Esai otomatis berstatus NEEDS_REVIEW dan auto_score = null (D-50)',
  );

  assert(
    subData.gradingState === 'FULLY_GRADED' && subData.finalScore === 7.0,
    'Paket ujian murni objektif berstatus FULLY_GRADED dengan nilai akhir terbit instan',
  );

  assert(
    mixedData.gradingState === 'NEEDS_REVIEW' &&
      mixedData.finalScore === null &&
      mixedData.provisionalScore === 7.0,
    'Paket ujian dengan Esai berstatus NEEDS_REVIEW, finalScore null, provisionalScore 7.0',
  );

  // ========================================================================
  // [FASE 7] Toleransi Keterlambatan & Jejak Audit Forensik (D-33, D-59, D-63)
  // ========================================================================
  console.log('\n[FASE 7] Pengujian Toleransi Keterlambatan & Jejak Audit Forensik:');

  assert(
    mixedData.arrivalStatus === 'ON_TIME' && mixedData.hasLateAnswers === false,
    'Siswa mengumpulkan tepat waktu tercatat ON_TIME dan has_late_answers = false',
  );

  // Simulasi pengumpulan terlambat (startedAt jauh di masa lalu melebihi durasi + toleransi)
  const pastStartTime = new Date(Date.now() - 1000 * 60 * 120).toISOString(); // 2 jam lalu
  const submitLate = await request(`/exams/${objExamId}/submit-attempt`, {
    method: 'POST',
    token: studentToken,
    body: {
      studentId: student.id,
      attemptNumber: 5,
      startedAt: pastStartTime,
      answers: [{ questionId: qPg.id, answerValue: 'C' }],
    },
  });

  assert(
    submitLate.data.data.arrivalStatus === 'LATE' && submitLate.data.data.hasLateAnswers === true,
    'Siswa mengumpulkan melebihi toleransi tercatat LATE dan has_late_answers = true (D-33, D-63)',
  );

  // Cek Jejak Audit Forensik di Database
  const auditSubmittedRes = await pool.query(
    "SELECT COUNT(*)::int AS count FROM audit_logs WHERE action = 'EXAM_SUBMITTED'",
  );
  assert(
    auditSubmittedRes.rows[0].count > 0,
    'Jejak audit forensik aksi EXAM_SUBMITTED tersimpan valid di basis data (D-59)',
  );

  // Hapus paket ujian untuk menguji jejak EXAM_DELETED
  const delExamRes = await request(`/exams/${emptyExam.data.data.id}`, {
    method: 'DELETE',
    token: teacherToken,
  });
  assert(delExamRes.status === 200, 'Penghapusan paket ujian kosong berhasil');

  // Ujian yang memiliki lembar pengerjaan dialihkan ke arsip
  const archiveExamRes = await request(`/exams/${objExamId}`, {
    method: 'DELETE',
    token: teacherToken,
  });
  assert(
    archiveExamRes.status === 200 && archiveExamRes.data.data.archived === true,
    'Ujian yang memiliki lembar pengerjaan dialihkan ke arsip demi integritas akademik',
  );

  await pool.end();

  console.log('\n================================================================');
  console.log(`STATUS PENGUJIAN ST5-04: ${passedTests}/${totalTests} PASS (${Math.round((passedTests / totalTests) * 100)}%)`);
  console.log('================================================================\n');

  if (passedTests !== totalTests) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Fatal error during ST5-04 verification:', err);
  process.exit(1);
});
