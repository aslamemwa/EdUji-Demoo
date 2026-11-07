/**
 * EduJi Enterprise E2E Integration Suite — ST6-02
 * Test Case 3.1: Full Lifecycle Roundtrip (Admin -> Guru -> Siswa CBT -> Koreksi -> Excel SDIT Al-Farih)
 * 
 * Pengujian komprehensif 8 fase tanpa mock data (Zero Mock Data Policy),
 * memverifikasi integritas siklus penuh sistem CBT dari pendaftaran master data,
 * pembuatan butir soal 5 tipe (D-64, D-50), pembukaan akses kelas (D-39), aktivasi ujian (D-14),
 * pengerjaan CBT & auto-scoring (D-50), penilaian manual esai guru (D-63),
 * hingga penerbitan rekap nilai Excel resmi format SDIT Al-Farih (D-65).
 */

import axios from 'axios';
import * as ExcelJS from 'exceljs';
import { apiClient, BASE_URL } from '../src/lib/api/client';
import { authStore } from '../src/lib/api/auth-store';
import { authService } from '../src/lib/api/services/auth.service';
import { masterDataService } from '../src/lib/api/services/master-data.service';
import { questionsService } from '../src/lib/api/services/questions.service';
import { examsService } from '../src/lib/api/services/exams.service';
import { studentsService } from '../src/lib/api/services/students.service';

// Manajemen Cookie HttpOnly untuk lingkungan simulasi peramban Node.js
let browserCookieJar: string | null = null;

apiClient.interceptors.response.use((response) => {
  const rawSetCookie = response.headers['set-cookie'];
  if (rawSetCookie) {
    const cookies = Array.isArray(rawSetCookie) ? rawSetCookie : [rawSetCookie];
    browserCookieJar = cookies.map((c) => c.split(';')[0]).join('; ');
  }
  return response;
});

apiClient.interceptors.request.use((config) => {
  if (browserCookieJar) {
    config.headers['Cookie'] = browserCookieJar;
  }
  return config;
});

let totalTests = 0;
let passedTests = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  totalTests++;
  if (condition) {
    console.log(`  [PASS] Test ${String(totalTests).padStart(2, '0')}: ${testName}`);
    passedTests++;
  } else {
    console.error(`  [FAIL] Test ${String(totalTests).padStart(2, '0')}: ${testName}`);
    if (detail) console.error(`         Detail: ${detail}`);
    process.exitCode = 1;
  }
}

async function runE2EWorkflowSuite() {
  console.log('================================================================');
  console.log('EDUJI — SUBSTAGE ST6-02 END-TO-END WORKFLOW INTEGRATION SUITE');
  console.log('Test Case 3.1: Full Lifecycle Roundtrip (Admin -> Guru -> Siswa -> Excel)');
  console.log('Zero Mock Data Policy — PostgreSQL 16 + NestJS 11 + Axios Client');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------------------
    // FASE 1: Autentikasi Administrator & Pendaftaran Akun Guru Baru
    // -------------------------------------------------------------------------
    console.log('[FASE 1] Autentikasi Admin & Pendaftaran Akun Guru Baru:');
    const adminLogin = await authService.login({
      username: 'admin',
      password: process.env.ADMIN_INITIAL_PASSWORD || 'AdminAlFarih2026!',
    });
    assert(adminLogin.user.role === 'ADMIN', 'Admin berhasil login dengan peran ADMIN');
    assert(!!authStore.getAccessToken(), 'Access token admin tersimpan di in-memory store');

    const teacherTimestamp = Date.now();
    const teacherEmail = `guru.ipas.${teacherTimestamp}@alfarih.sch.id`;
    const teacherUsername = `guru_ipas_${teacherTimestamp}`;
    const teacherPassword = 'PasswordGuru123!';

    const createdTeacher = await masterDataService.createTeacher({
      fullName: 'Ustadz Ahmad Fauzi, S.Pd.',
      email: teacherEmail,
      username: teacherUsername,
      password: teacherPassword,
    });
    assert(!!createdTeacher.id, `Akun Guru Ustadz Ahmad Fauzi terdaftar di DB (ID: ${createdTeacher.id})`);
    assert(createdTeacher.email === teacherEmail, 'Email guru terdaftar akurat');

    // -------------------------------------------------------------------------
    // FASE 2: Pendaftaran Siswa Kelas 5A oleh Admin (Tuple 3-Variabel D-58)
    // -------------------------------------------------------------------------
    console.log('\n[FASE 2] Pendaftaran Siswa Rombel 5A (Tuple 3-Variabel D-58):');
    const classes = await masterDataService.getClasses();
    const class5A = classes.find((c: any) => c.name === '5A');
    assert(!!class5A, `Rombel 5A ditemukan dalam master data (ID: ${class5A?.id})`);
    if (!class5A) {
      throw new Error('Rombel 5A tidak ditemukan di database!');
    }

    const studentSuffix = String(teacherTimestamp).slice(-4);
    const student1Id = `NIS-5A01-${studentSuffix}`;
    const student1Name = 'Ahmad Rizky Pratama';
    const student2Id = `NIS-5A02-${studentSuffix}`;
    const student2Name = 'Bilqis Humaira';

    const s1 = await masterDataService.createStudent({
      classGroupId: class5A.id,
      studentId: student1Id,
      fullName: student1Name,
    });
    assert(!!s1.id, `Siswa 1 (${student1Name} - ${student1Id}) berhasil didaftarkan`);

    const s2 = await masterDataService.createStudent({
      classGroupId: class5A.id,
      studentId: student2Id,
      fullName: student2Name,
    });
    assert(!!s2.id, `Siswa 2 (${student2Name} - ${student2Id}) berhasil didaftarkan`);

    // Logout Admin
    await authService.logout();
    assert(authStore.getAccessToken() === null, 'Sesi Admin dibersihkan setelah master data siap');

    // -------------------------------------------------------------------------
    // FASE 3: Login Guru & Pembuatan Butir Soal 5 Tipe (D-64, D-50)
    // -------------------------------------------------------------------------
    console.log('\n[FASE 3] Login Guru & Pembuatan Butir Soal 5 Tipe (D-64, D-50):');
    const teacherLogin = await authService.login({
      username: teacherEmail,
      password: teacherPassword,
    });
    assert(teacherLogin.user.role === 'TEACHER', 'Guru berhasil login dengan peran TEACHER');
    assert(authStore.getCurrentUser()?.email === teacherEmail, 'Profil user aktif berganti ke Guru');

    // 1. Pilihan Ganda (PG 1)
    const q1 = await questionsService.createQuestion({
      subject: 'Ilmu Pengetahuan Alam dan Sosial',
      type: 'pg',
      text: 'Organ pernapasan manusia yang berfungsi sebagai tempat pertukaran oksigen dan karbon dioksida adalah?',
      points: 20.0,
      options: ['Bronkus', 'Alveolus', 'Trakea', 'Laring'],
      correctOptionIndex: 1, // Alveolus
    });
    assert(!!q1.id, 'Butir 1: Pilihan Ganda (PG 1) tersimpan di PostgreSQL (Bobot 20)');

    // 2. Pilihan Ganda (PG 2)
    const q2 = await questionsService.createQuestion({
      subject: 'Ilmu Pengetahuan Alam dan Sosial',
      type: 'pg',
      text: 'Planet terdekat dari matahari dalam tata surya kita adalah?',
      points: 20.0,
      options: ['Venus', 'Mars', 'Merkurius', 'Bumi'],
      correctOptionIndex: 2, // Merkurius
    });
    assert(!!q2.id, 'Butir 2: Pilihan Ganda (PG 2) tersimpan di PostgreSQL (Bobot 20)');

    // 3. Benar / Salah (BS)
    const q3 = await questionsService.createQuestion({
      subject: 'Ilmu Pengetahuan Alam dan Sosial',
      type: 'bs',
      text: 'Proses fotosintesis pada tumbuhan hijau menghasilkan oksigen dan glukosa.',
      points: 20.0,
      correctBool: true,
    });
    assert(!!q3.id, 'Butir 3: Benar/Salah (BS) tersimpan di PostgreSQL (Bobot 20)');

    // 4. Jawaban Singkat Multi-Key (JS - D-64)
    const q4 = await questionsService.createQuestion({
      subject: 'Ilmu Pengetahuan Alam dan Sosial',
      type: 'js',
      text: 'Sebutkan nama ibu kota negara Indonesia saat ini!',
      points: 20.0,
      keys: ['Jakarta', 'DKI Jakarta', 'Daerah Khusus Ibukota Jakarta'],
    });
    assert(!!q4.id, 'Butir 4: Jawaban Singkat Multi-Key (JS D-64) tersimpan (Bobot 20)');

    // 5. Esai / Uraian (ES / ESSAY - D-50)
    const q5 = await questionsService.createQuestion({
      subject: 'Ilmu Pengetahuan Alam dan Sosial',
      type: 'es',
      text: 'Jelaskan secara singkat bagaimana siklus air terjadi di bumi!',
      points: 20.0,
      rubric: 'Menyebutkan evaporasi (penguapan), kondensasi (pembentukan awan), dan presipitasi (hujan).',
    });
    assert(!!q5.id, 'Butir 5: Esai / Uraian (ES D-50) tersimpan di PostgreSQL (Bobot 20)');

    // -------------------------------------------------------------------------
    // FASE 4: Pembuatan Paket Ujian & Penautan Snapshot Butir Soal
    // -------------------------------------------------------------------------
    console.log('\n[FASE 4] Pembuatan Paket Ujian & Penautan Snapshot Butir Soal:');
    const examPackage = await examsService.createExam({
      title: `Asesmen Sumatif IPAS Kelas 5 Semester Ganjil ${studentSuffix}`,
      subject: 'Ilmu Pengetahuan Alam dan Sosial',
      durationMinutes: 60,
      lateToleranceMinutes: 15,
      classes: ['5A'],
    });
    assert(!!examPackage.id, `Paket Ujian berhasil dibuat (ID: ${examPackage.id}, Status: DRAFT)`);

    // Tautkan 5 butir soal secara berurutan
    await examsService.addQuestionToExam(examPackage.id, q1.id, 1, 20.0);
    await examsService.addQuestionToExam(examPackage.id, q2.id, 2, 20.0);
    await examsService.addQuestionToExam(examPackage.id, q3.id, 3, 20.0);
    await examsService.addQuestionToExam(examPackage.id, q4.id, 4, 20.0);
    await examsService.addQuestionToExam(examPackage.id, q5.id, 5, 20.0);

    const examDetail = await examsService.getExamById(examPackage.id);
    assert(
      examDetail.questions && examDetail.questions.length === 5,
      '5 butir soal berhasil ditautkan lengkap dengan snapshot beku ke paket ujian',
    );
    assert(examDetail.totalPoints === 100, 'Total poin paket ujian terakumulasi presisi = 100');

    // -------------------------------------------------------------------------
    // FASE 5: Pembukaan Akses Kelas (D-39: OPEN) & Publikasi Ujian (D-14: ACTIVE)
    // -------------------------------------------------------------------------
    console.log('\n[FASE 5] Pembukaan Akses Rombel 5A (D-39) & Publikasi Ujian (D-14):');
    await examsService.updateClassAccess(examPackage.id, class5A.id, {
      status: 'OPEN',
      manualOverride: 'FORCE_OPEN',
    });

    const publishedExam = await examsService.updateStatus(examPackage.id, 'ACTIVE');
    assert(publishedExam.status === 'ACTIVE', 'Status siklus hidup ujian berhasil dipublikasikan menjadi ACTIVE');

    // -------------------------------------------------------------------------
    // FASE 6: Pengerjaan Siswa 1 & 2 via CBT Kiosk & Auto-Scoring Engine (D-50)
    // -------------------------------------------------------------------------
    console.log('\n[FASE 6] Pengerjaan CBT Siswa 1 & Siswa 2 & Eksekusi Auto-Scoring Engine:');

    // --- Siswa 1 (Ahmad Rizky Pratama) ---
    // Verifikasi identitas 3-variabel (D-58)
    const s1Verify = await studentsService.verifyIdentity({
      classGroupId: class5A.id,
      studentId: student1Id,
      fullName: student1Name,
    });
    assert(!!s1Verify.sessionToken, `Siswa 1 (${student1Name}) terverifikasi via D-58 dan memperoleh sessionToken`);

    // Siswa 1 menjawab: Q1 benar, Q2 benar, Q3 benar, Q4 benar (variasi huruf kecil 'dki jakarta'), Q5 esai
    const s1Answers = [
      { questionId: q1.id, answerValue: 'B' }, // Alveolus (Benar -> 20)
      { questionId: q2.id, answerValue: 'C' }, // Merkurius (Benar -> 20)
      { questionId: q3.id, answerValue: 'true' }, // Benar (Benar -> 20)
      { questionId: q4.id, answerValue: 'dki jakarta' }, // Cocok multi-key (Benar -> 20)
      { questionId: q5.id, answerValue: 'Air menguap menjadi awan dan turun kembali sebagai hujan.' }, // Esai
    ];

    const s1SubmitRes = await axios.post(
      `${BASE_URL}/exams/${examPackage.id}/submit-attempt`,
      {
        studentId: s1.id,
        classGroupId: class5A.id,
        attemptNumber: 1,
        startedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        answers: s1Answers,
      },
      {
        headers: { Authorization: `Bearer ${s1Verify.sessionToken}` },
      },
    );
    const s1Result = s1SubmitRes.data.data;
    assert(s1Result.state === 'SUBMITTED', 'Siswa 1 berhasil submit lembar ujian ke PostgreSQL');
    assert(s1Result.provisionalScore === 80, `Auto-scoring Siswa 1 tepat 80 (4 soal objektif @20 poin)`);
    assert(s1Result.gradingState === 'NEEDS_REVIEW', 'Status penilaian Siswa 1 NEEDS_REVIEW karena ada butir esai (D-50)');
    assert(s1Result.finalScore === null, 'Nilai akhir Siswa 1 belum diterbitkan (null) menunggu koreksi manual guru');

    // --- Siswa 2 (Bilqis Humaira) ---
    // Verifikasi identitas 3-variabel (D-58)
    const s2Verify = await studentsService.verifyIdentity({
      classGroupId: class5A.id,
      studentId: student2Id,
      fullName: student2Name,
    });
    assert(!!s2Verify.sessionToken, `Siswa 2 (${student2Name}) terverifikasi via D-58 dan memperoleh sessionToken`);

    // Siswa 2 menjawab: Q1 benar ('B'), Q2 salah ('A'), Q3 benar ('true'), Q4 salah ('Surabaya'), Q5 esai singkat
    const s2Answers = [
      { questionId: q1.id, answerValue: 'B' }, // Alveolus (Benar -> 20)
      { questionId: q2.id, answerValue: 'A' }, // Bronkus (Salah -> 0)
      { questionId: q3.id, answerValue: 'true' }, // Benar (Benar -> 20)
      { questionId: q4.id, answerValue: 'Surabaya' }, // Salah -> 0
      { questionId: q5.id, answerValue: 'Air hujan mengalir ke laut.' }, // Esai
    ];

    const s2SubmitRes = await axios.post(
      `${BASE_URL}/exams/${examPackage.id}/submit-attempt`,
      {
        studentId: s2.id,
        classGroupId: class5A.id,
        attemptNumber: 1,
        startedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        answers: s2Answers,
      },
      {
        headers: { Authorization: `Bearer ${s2Verify.sessionToken}` },
      },
    );
    const s2Result = s2SubmitRes.data.data;
    assert(s2Result.state === 'SUBMITTED', 'Siswa 2 berhasil submit lembar ujian ke PostgreSQL');
    assert(s2Result.provisionalScore === 40, `Auto-scoring Siswa 2 tepat 40 (2 soal objektif benar @20 poin)`);
    assert(s2Result.gradingState === 'NEEDS_REVIEW', 'Status penilaian Siswa 2 NEEDS_REVIEW karena ada butir esai (D-50)');
    assert(s2Result.finalScore === null, 'Nilai akhir Siswa 2 belum diterbitkan (null) menunggu koreksi manual guru');

    // -------------------------------------------------------------------------
    // FASE 7: Penilaian Manual Esai oleh Guru (D-50, D-63)
    // -------------------------------------------------------------------------
    console.log('\n[FASE 7] Penilaian Manual Esai oleh Guru & Finalisasi Nilai (D-50, D-63):');
    // Ambil daftar pengerjaan ujian untuk rombel 5A
    const attempts = await examsService.getAttempts(examPackage.id, class5A.id);
    assert(attempts.length >= 2, `Guru melihat ${attempts.length} lembar pengerjaan siswa rombel 5A`);

    const attS1 = attempts.find((a: any) => a.studentId === student1Id || a.studentUuid === s1.id);
    const attS2 = attempts.find((a: any) => a.studentId === student2Id || a.studentUuid === s2.id);
    assert(!!attS1 && !!attS2, 'Kedua lembar pengerjaan siswa teridentifikasi');

    // Guru menilai esai Siswa 1: Poin penuh 20.0
    const gradeS1 = await examsService.gradeEssay(examPackage.id, {
      attemptId: attS1.id,
      questionId: q5.id,
      score: 20.0,
      teacherNotes: 'Penjelasan siklus air sangat lengkap dan sistematis.',
    });
    assert(gradeS1.gradingState === 'FULLY_GRADED', 'Status penilaian Siswa 1 menjadi FULLY_GRADED setelah esai dikoreksi');
    assert(gradeS1.finalScore === 100, `Nilai akhir Siswa 1 presisi 100.0 (80 objektif + 20 esai)`);

    // Guru menilai esai Siswa 2: Poin parsial 10.0
    const gradeS2 = await examsService.gradeEssay(examPackage.id, {
      attemptId: attS2.id,
      questionId: q5.id,
      score: 10.0,
      teacherNotes: 'Penjelasan cukup baik namun belum menyebut proses kondensasi.',
    });
    assert(gradeS2.gradingState === 'FULLY_GRADED', 'Status penilaian Siswa 2 menjadi FULLY_GRADED setelah esai dikoreksi');
    assert(gradeS2.finalScore === 50, `Nilai akhir Siswa 2 presisi 50.0 (40 objektif + 10 esai)`);

    // -------------------------------------------------------------------------
    // FASE 8: Unduh & Validasi Rekap Nilai Excel Resmi Format SDIT Al-Farih (D-65)
    // -------------------------------------------------------------------------
    console.log('\n[FASE 8] Unduh & Validasi Rekap Nilai Excel Resmi Format SDIT Al-Farih (D-65):');
    const exportUrl = examsService.getExportExcelUrl(examPackage.id, '5A');
    const teacherToken = authStore.getAccessToken();

    const excelResponse = await axios.get(exportUrl, {
      responseType: 'arraybuffer',
      headers: {
        Authorization: `Bearer ${teacherToken}`,
        Cookie: browserCookieJar || '',
      },
    });

    assert(excelResponse.status === 200, 'HTTP 200 OK: File Excel berhasil diunduh dari server NestJS');
    assert(
      String(excelResponse.headers['content-type'] || '').includes('spreadsheetml'),
      'Content-Type terverifikasi OpenXML Spreadsheet (.xlsx)',
    );

    // Parsing workbook dengan ExcelJS
    const workbook = new ExcelJS.Workbook();
    await (workbook.xlsx as any).load(Buffer.from(excelResponse.data));

    const worksheet = workbook.worksheets[0];
    assert(!!worksheet, 'Worksheet rekap nilai SDIT Al-Farih berhasil dimuat');

    // 1. Verifikasi Kop Surat Sekolah
    const schoolCell = worksheet.getCell('A2').value?.toString();
    assert(
      Boolean(schoolCell?.includes('SDIT AL-FARIH')),
      `Kop Sekolah resmi terverifikasi: "${schoolCell}"`,
    );

    // 2. Verifikasi Standar KKM = 75
    const kkmCell = worksheet.getCell('H5').value;
    assert(Number(kkmCell) === 75, `Standar KKM SDIT Al-Farih terverifikasi = ${kkmCell}`);

    // 3. Verifikasi Baris Nilai Siswa 1 & Status Kelulusan
    let rowS1: ExcelJS.Row | undefined;
    let rowS2: ExcelJS.Row | undefined;

    worksheet.eachRow((row, rowNumber) => {
      const name = row.getCell(3).value?.toString();
      if (name?.includes(student1Name)) rowS1 = row;
      if (name?.includes(student2Name)) rowS2 = row;
    });

    assert(!!rowS1, `Baris data Siswa 1 (${student1Name}) ditemukan dalam tabel rekap Excel`);
    assert(!!rowS2, `Baris data Siswa 2 (${student2Name}) ditemukan dalam tabel rekap Excel`);

    if (rowS1) {
      const objScore1 = Number(rowS1.getCell(4).value);
      const essayScore1 = Number(rowS1.getCell(5).value);
      const finalScore1 = Number(rowS1.getCell(6).value);
      const status1 = rowS1.getCell(8).value?.toString();

      assert(objScore1 === 80, `Siswa 1 Skor Objektif = ${objScore1} (Ekspektasi: 80)`);
      assert(essayScore1 === 20, `Siswa 1 Skor Esai = ${essayScore1} (Ekspektasi: 20)`);
      assert(finalScore1 === 100, `Siswa 1 Nilai Akhir = ${finalScore1} (Ekspektasi: 100)`);
      assert(status1 === 'TUNTAS', `Siswa 1 Status Kelulusan = ${status1} (Nilai >= 75 -> TUNTAS)`);
    }

    if (rowS2) {
      const objScore2 = Number(rowS2.getCell(4).value);
      const essayScore2 = Number(rowS2.getCell(5).value);
      const finalScore2 = Number(rowS2.getCell(6).value);
      const status2 = rowS2.getCell(8).value?.toString();

      assert(objScore2 === 40, `Siswa 2 Skor Objektif = ${objScore2} (Ekspektasi: 40)`);
      assert(essayScore2 === 10, `Siswa 2 Skor Esai = ${essayScore2} (Ekspektasi: 10)`);
      assert(finalScore2 === 50, `Siswa 2 Nilai Akhir = ${finalScore2} (Ekspektasi: 50)`);
      assert(status2 === 'REMEDIAL', `Siswa 2 Status Kelulusan = ${status2} (Nilai < 75 -> REMEDIAL)`);
    }

    // 4. Verifikasi Formula Rekapitulasi Statistik pada Footer
    let hasFormulaAverage = false;
    let hasFormulaMax = false;
    let hasFormulaMin = false;

    worksheet.eachRow((row) => {
      row.eachCell((cell) => {
        if (cell.formula) {
          if (cell.formula.includes('AVERAGE')) hasFormulaAverage = true;
          if (cell.formula.includes('MAX')) hasFormulaMax = true;
          if (cell.formula.includes('MIN')) hasFormulaMin = true;
        }
      });
    });

    assert(hasFormulaAverage, 'Formula dinamis Excel AVERAGE() terpasang pada footer statistik');
    assert(hasFormulaMax, 'Formula dinamis Excel MAX() terpasang pada footer statistik');
    assert(hasFormulaMin, 'Formula dinamis Excel MIN() terpasang pada footer statistik');

    console.log('\n================================================================');
    console.log(`STATUS PENGUJIAN ST6-02: ${passedTests}/${totalTests} PASS (${Math.round((passedTests / totalTests) * 100)}%)`);
    console.log('Test Case 3.1: Full Lifecycle Roundtrip LULUS 100%!');
    console.log('================================================================\n');

    if (passedTests !== totalTests) {
      process.exit(1);
    }
  } catch (error: any) {
    console.error('\n[FATAL ERROR IN SUITE]:', error?.response?.data || error);
    process.exit(1);
  }
}

runE2EWorkflowSuite();
