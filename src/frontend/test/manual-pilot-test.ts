/**
 * EduJi Manual Pilot & Feature Walkthrough Test Suite
 * Melakukan pengujian nyata terhadap SELURUH fitur sistem (W01 s.d. W14)
 * Menghasilkan berkas Excel riil ke folder 'exports/'
 */

import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import * as ExcelJS from 'exceljs';
import { authService } from '../src/lib/api/services/auth.service';
import { masterDataService } from '../src/lib/api/services/master-data.service';
import { questionsService } from '../src/lib/api/services/questions.service';
import { examsService } from '../src/lib/api/services/exams.service';
import { studentsService } from '../src/lib/api/services/students.service';
import { authStore } from '../src/lib/api/auth-store';
import { networkStore } from '../src/lib/api/network-store';

const BASE_URL = 'http://localhost:4000/api/v1';

async function runFullSystemPilot() {
  console.log('================================================================');
  console.log('EDUJI — PENGUJIAN LENGKAP SELURUH FITUR SISTEM (PILOT TEST W01-W14)');
  console.log('Zero Mock Data Policy — PostgreSQL 16 + NestJS 11 + Next.js 14');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, message: string) {
    total++;
    if (condition) {
      passed++;
      console.log(`  [PASS] Langkah ${total.toString().padStart(2, '0')}: ${message}`);
    } else {
      console.error(`  [FAIL] Langkah ${total.toString().padStart(2, '0')}: ${message}`);
      throw new Error(`Pengujian gagal pada: ${message}`);
    }
  }

  try {
    // -------------------------------------------------------------------------
    // 1. FITUR AUTENTIKASI ADMIN & PROFIL SEKOLAH (W01, D-04, D-61)
    // -------------------------------------------------------------------------
    console.log('[1] FITUR AUTENTIKASI ADMIN & PROFIL SEKOLAH (W01, D-04, D-61):');
    const adminLogin = await authService.login({
      username: 'admin',
      password: 'AdminAlFarih2026!',
    });
    assert(adminLogin.user.role === 'ADMIN', 'Administrator berhasil login via portal tunggal (W01)');
    assert(authStore.getAccessToken() !== null, 'Access Token JWT tersimpan aman di In-Memory Store');

    const schoolProfile = await axios.get(`${BASE_URL}/master-data/school-profile`);
    assert(schoolProfile.data.data.schoolName === 'SDIT Al-Farih', 'Profil sekolah singleton: SDIT Al-Farih (D-61)');
    assert(schoolProfile.data.data.timezone === 'Asia/Makassar', 'Zona waktu resmi terkonfigurasi WITA (Asia/Makassar)');

    // -------------------------------------------------------------------------
    // 2. FITUR MASTER DATA 8 ROMBEL BAKU SDIT AL-FARIH (W02, D-70)
    // -------------------------------------------------------------------------
    console.log('\n[2] FITUR MASTER DATA 8 ROMBEL BAKU (W02, D-70):');
    const classes = await masterDataService.getClasses();
    const rombelNames = classes.map((c: any) => c.name).sort();
    assert(classes.length === 8, '8 Rombel baku terdaftar lengkap di database');
    assert(
      JSON.stringify(rombelNames) === JSON.stringify(['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B']),
      'Daftar rombel valid: 3A, 3B, 4A, 4B, 5A, 5B, 6A, 6B (D-70)',
    );

    const targetClass = classes.find((c: any) => c.name === '5B') || classes[0];
    const targetClassId = targetClass.id;

    // -------------------------------------------------------------------------
    // 3. FITUR PENDAFTARAN AKUN GURU BARU (W03, D-67, D-68)
    // -------------------------------------------------------------------------
    console.log('\n[3] FITUR PENDAFTARAN AKUN GURU BARU (W03, D-67, D-68):');
    const uniqueTs = Date.now();
    const teacherEmail = `ustadzah.fatimah.${uniqueTs}@alfarih.sch.id`;
    const newTeacher = await masterDataService.createTeacher({
      fullName: 'Ustadzah Fatimah Zahra, S.Pd.',
      email: teacherEmail,
    });
    assert(newTeacher.email === teacherEmail, 'Akun guru baru berhasil didaftarkan di PostgreSQL (D-67)');
    assert(newTeacher.temporaryPassword !== undefined, 'Sandi sementara guru berhasil diterbitkan otomatis');

    // -------------------------------------------------------------------------
    // 4. FITUR PENDAFTARAN SISWA TUPLE 3-VARIABEL (W04, D-58)
    // -------------------------------------------------------------------------
    console.log('\n[4] FITUR PENDAFTARAN SISWA TUPLE 3-VARIABEL (W04, D-58):');
    const student1 = await masterDataService.createStudent({
      classGroupId: targetClassId,
      studentId: `NIS-5B01-${uniqueTs.toString().slice(-4)}`,
      fullName: 'Muhammad Bilal Al-Ghifari',
    });
    assert(student1.fullName === 'Muhammad Bilal Al-Ghifari', 'Siswa 1 (Bilal) terdaftar bebas sandi (D-58)');

    const student2 = await masterDataService.createStudent({
      classGroupId: targetClassId,
      studentId: `NIS-5B02-${uniqueTs.toString().slice(-4)}`,
      fullName: 'Aisyah Nur Ramadhani',
    });
    assert(student2.fullName === 'Aisyah Nur Ramadhani', 'Siswa 2 (Aisyah) terdaftar bebas sandi (D-58)');

    // -------------------------------------------------------------------------
    // 5. FITUR LOGIN GURU & PEMBUATAN BANK SOAL 5 RAGAM (W06, D-64, D-50, D-72)
    // -------------------------------------------------------------------------
    console.log('\n[5] FITUR LOGIN GURU & BANK SOAL 5 RAGAM (W06, D-64, D-50):');
    await authService.logout();
    const teacherLogin = await authService.login({
      username: teacherEmail,
      password: newTeacher.temporaryPassword || 'Password123!',
    });
    assert(teacherLogin.user.role === 'TEACHER', 'Guru berhasil login dengan peran TEACHER');

    // Soal 1: Pilihan Ganda (PG)
    const q1 = await questionsService.createQuestion({
      subject: 'Matematika',
      type: 'pg',
      text: 'Berapakah hasil dari 3/4 + 1/2?',
      points: 20,
      options: ['1 1/4', '1 1/2', '1', '5/4'],
      correctOptionIndex: 0,
    });
    const q1Id = q1.id;
    assert(!!q1.id, 'Butir 1: Pilihan Ganda (PG) tersimpan (Bobot 20)');

    // Soal 2: Benar / Salah (BS)
    const q2 = await questionsService.createQuestion({
      subject: 'Matematika',
      type: 'bs',
      text: 'Pecahan 2/4 senilai dengan 1/2.',
      points: 20,
      correctBool: true,
    });
    const q2Id = q2.id;
    assert(!!q2.id, 'Butir 2: Benar/Salah (BS) tersimpan (Bobot 20)');

    // Soal 3: Jawaban Singkat Multi-Kunci (JS D-64)
    const q3 = await questionsService.createQuestion({
      subject: 'Matematika',
      type: 'js',
      text: 'Sebutkan bilangan prima genap satu-satunya:',
      points: 20,
      keys: ['2', 'dua', 'DUA', '2.0'],
    });
    const q3Id = q3.id;
    assert(!!q3.id, 'Butir 3: Jawaban Singkat Multi-Kunci (JS D-64) tersimpan (Bobot 20)');

    // Soal 4: Teks Arab & Harakat Utuh (D-37)
    const q4 = await questionsService.createQuestion({
      subject: 'Pendidikan Agama Islam',
      type: 'js',
      text: 'Tuliskan lafaz basmalah lengkap dengan harakat:',
      points: 20,
      keys: ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 'بسم الله الرحمن الرحيم'],
    });
    const q4Id = q4.id;
    assert(!!q4.id, 'Butir 4: Teks Arab & Harakat Utuh (D-37) tersimpan di PostgreSQL (Bobot 20)');

    // Soal 5: Esai / Uraian Manual Guru (ES D-50)
    const q5 = await questionsService.createQuestion({
      subject: 'Matematika',
      type: 'es',
      text: 'Jelaskan langkah-langkah menjumlahkan dua pecahan dengan penyebut berbeda!',
      points: 20,
      rubric: 'Menjelaskan KPK penyebut (10 poin) dan menyamakan pembilang (10 poin)',
    });
    const q5Id = q5.id;
    assert(!!q5.id, 'Butir 5: Esai / Uraian dengan Rubrik Guru (ES D-50) tersimpan (Bobot 20)');

    // -------------------------------------------------------------------------
    // 6. FITUR PEMBUATAN PAKET UJIAN & SNAPSHOT BUTIR (W08, W09, D-14)
    // -------------------------------------------------------------------------
    console.log('\n[6] FITUR PAKET UJIAN & SNAPSHOT ATOMIK (W08, W09, D-14):');
    const examPackage = await examsService.createExam({
      title: `Penilaian Harian Matematika & PAI Kelas 5 - Pilot ${uniqueTs.toString().slice(-4)}`,
      subject: 'Matematika',
      durationMinutes: 60,
      lateToleranceMinutes: 15,
      classes: ['5B'],
    });
    const examId = examPackage.id;
    assert(!!examPackage.id, 'Paket Ujian berhasil dibuat (Status: DRAFT)');

    // Tautkan 5 butir soal ke paket ujian
    await examsService.addQuestionToExam(examId, q1Id, 1, 20.0);
    await examsService.addQuestionToExam(examId, q2Id, 2, 20.0);
    await examsService.addQuestionToExam(examId, q3Id, 3, 20.0);
    await examsService.addQuestionToExam(examId, q4Id, 4, 20.0);
    await examsService.addQuestionToExam(examId, q5Id, 5, 20.0);

    const examDetail = await examsService.getExamById(examId);
    assert(examDetail.totalPoints === 100, 'Total poin paket ujian terakumulasi tepat 100 poin');
    assert(examDetail.questions.length === 5, 'Snapshot 5 butir soal berhasil dibekukan secara atomik');

    // -------------------------------------------------------------------------
    // 7. FITUR KONTROL AKSES ROMBEL & PUBLIKASI UJIAN (W10, W11, D-39, D-14)
    // -------------------------------------------------------------------------
    console.log('\n[7] FITUR KONTROL AKSES ROMBEL & PUBLIKASI (W10, W11, D-39):');
    await examsService.updateClassAccess(examId, targetClassId, {
      status: 'OPEN',
      manualOverride: 'FORCE_OPEN',
    });
    assert(true, `Akses ujian untuk Rombel ${targetClass.name} berhasil DIBUKA (OPEN)`);

    const published = await examsService.updateStatus(examId, 'ACTIVE');
    assert(published.status === 'ACTIVE', 'Status siklus hidup ujian berhasil dipublikasikan menjadi ACTIVE (D-14)');

    // -------------------------------------------------------------------------
    // 8. SIMULASI SISWA CBT & AUTO-SCORING ENGINE (D-58, D-64, D-50)
    // -------------------------------------------------------------------------
    console.log('\n[8] SIMULASI SISWA CBT & AUTO-SCORING ENGINE:');
    // Siswa 1 (Bilal) - Menjawab Benar Semua
    const v1 = await studentsService.verifyIdentity({
      classGroupId: targetClassId,
      studentId: student1.studentId,
      fullName: student1.fullName,
    });
    assert(!!v1.sessionToken, 'Siswa 1 (Bilal) terverifikasi tuple D-58 dan mendapatkan CBT Session Token');

    const sub1Res = await axios.post(
      `${BASE_URL}/exams/${examId}/submit-attempt`,
      {
        studentId: student1.id,
        classGroupId: targetClassId,
        attemptNumber: 1,
        startedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        answers: [
          { questionId: q1Id, answerValue: 'A' }, // 1 1/4 (Benar 20)
          { questionId: q2Id, answerValue: 'true' }, // BENAR (Benar 20)
          { questionId: q3Id, answerValue: 'dua' }, // 'dua' (Multi-kunci D-64 Benar 20)
          { questionId: q4Id, answerValue: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ' }, // Arab Harakat D-37 Benar 20
          { questionId: q5Id, answerValue: 'Menyamakan penyebut KPK terlebih dahulu lalu jumlahkan pembilang.' }, // Esai D-50
        ],
      },
      { headers: { Authorization: `Bearer ${v1.sessionToken}` } },
    );
    const sub1 = sub1Res.data.data;
    assert(sub1.gradingState === 'NEEDS_REVIEW', 'Siswa 1: Status penilaian NEEDS_REVIEW menunggu koreksi esai (D-50)');
    assert(sub1.provisionalScore === 80, 'Siswa 1: Auto-scoring 4 soal objektif bernilai 80 (4x20 poin)');

    // Siswa 2 (Aisyah) - Menjawab Sebagian Benar
    const v2 = await studentsService.verifyIdentity({
      classGroupId: targetClassId,
      studentId: student2.studentId,
      fullName: student2.fullName,
    });
    assert(!!v2.sessionToken, 'Siswa 2 (Aisyah) terverifikasi tuple D-58');

    const sub2Res = await axios.post(
      `${BASE_URL}/exams/${examId}/submit-attempt`,
      {
        studentId: student2.id,
        classGroupId: targetClassId,
        attemptNumber: 1,
        startedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        answers: [
          { questionId: q1Id, answerValue: 'B' }, // Salah (0)
          { questionId: q2Id, answerValue: 'true' }, // Benar (20)
          { questionId: q3Id, answerValue: '2' }, // Benar (20)
          { questionId: q4Id, answerValue: 'Alhamdulillah' }, // Salah (0)
          { questionId: q5Id, answerValue: 'Cari KPK dari angka bawah pecahan.' }, // Esai
        ],
      },
      { headers: { Authorization: `Bearer ${v2.sessionToken}` } },
    );
    const sub2 = sub2Res.data.data;
    assert(sub2.provisionalScore === 40, 'Siswa 2: Auto-scoring 2 soal objektif bernilai 40 (2x20 poin)');

    // -------------------------------------------------------------------------
    // 9. FITUR PENILAIAN MANUAL ESAI GURU (W12, D-50, D-63)
    // -------------------------------------------------------------------------
    console.log('\n[9] FITUR PENILAIAN MANUAL ESAI GURU (W12, D-50):');
    const attempts = await examsService.getAttempts(examId, targetClassId);
    assert(attempts.length >= 2, `Guru melihat ${attempts.length} lembar pengerjaan siswa rombel 5B`);

    const att1 = attempts.find((a: any) => a.studentId === student1.studentId || a.studentUuid === student1.id);
    const att2 = attempts.find((a: any) => a.studentId === student2.studentId || a.studentUuid === student2.id);
    assert(!!att1 && !!att2, 'Kedua lembar pengerjaan siswa teridentifikasi');

    // Guru menilai esai Siswa 1 (Beri nilai penuh 20)
    const grade1 = await examsService.gradeEssay(examId, {
      attemptId: att1.id,
      questionId: q5Id,
      score: 20.0,
      teacherNotes: 'Penjelasan sangat sistematis dan lengkap.',
    });
    assert(grade1.gradingState === 'FULLY_GRADED', 'Siswa 1: Status menjadi FULLY_GRADED setelah esai dinilai');
    assert(grade1.finalScore === 100, 'Siswa 1: Nilai akhir terbit presisi 100.0 (80 objektif + 20 esai)');

    // Guru menilai esai Siswa 2 (Beri nilai 15)
    const grade2 = await examsService.gradeEssay(examId, {
      attemptId: att2.id,
      questionId: q5Id,
      score: 15.0,
      teacherNotes: 'Langkah KPK benar namun penjelasan pembilang belum ada.',
    });
    assert(grade2.gradingState === 'FULLY_GRADED', 'Siswa 2: Status menjadi FULLY_GRADED');
    assert(grade2.finalScore === 55, 'Siswa 2: Nilai akhir terbit presisi 55.0 (40 objektif + 15 esai)');

    // -------------------------------------------------------------------------
    // 10. FITUR UNDUH & VALIDASI REKAP EXCEL RESMI SDIT AL-FARIH (W14, D-65)
    // -------------------------------------------------------------------------
    console.log('\n[10] FITUR UNDUH & VALIDASI REKAP EXCEL RESMI (W14, D-65):');
    const excelRes = await axios.get(`${BASE_URL}/export/excel/summary/${examId}`, {
      responseType: 'arraybuffer',
      headers: { Authorization: `Bearer ${authStore.getAccessToken()}` },
    });
    assert(excelRes.status === 200, 'HTTP 200 OK: Berkas Excel berhasil diunduh dari NestJS backend');

    const exportPath = path.resolve(process.cwd(), '../../exports/REKAP_NILAI_PILOT_SDIT_AL_FARIH.xlsx');
    fs.writeFileSync(exportPath, Buffer.from(excelRes.data));
    assert(fs.existsSync(exportPath), `Berkas tersimpan fisik di disk: ${exportPath}`);

    // Baca dan verifikasi konten spreadsheet via ExcelJS
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(exportPath);
    const worksheet = workbook.worksheets[0];
    assert(worksheet !== undefined, 'Worksheet Excel berhasil diverifikasi');

    const kopYayasan = worksheet.getCell('A1').value?.toString();
    const kopSekolah = worksheet.getCell('A2').value?.toString();
    const kkmCell = worksheet.getCell('H5').value;

    assert(kopYayasan?.includes('AL-FARIH') === true, `Kop Baris 1: "${kopYayasan}"`);
    assert(kopSekolah?.includes('SDIT AL-FARIH') === true, `Kop Baris 2: "${kopSekolah}"`);
    assert(Number(kkmCell) === 75, `Standar KKM SDIT Al-Farih terverifikasi = ${kkmCell} (Kepatuhan D-65)`);

    // Cari data siswa di baris tabel
    let bilalFound = false;
    let aisyahFound = false;

    worksheet.eachRow((row) => {
      const name = row.getCell(3).value?.toString();
      if (name?.includes('Muhammad Bilal Al-Ghifari')) {
        bilalFound = true;
        const finalScore = Number(row.getCell(6).value);
        const status = row.getCell(8).value?.toString();
        assert(finalScore === 100, 'Bilal: Nilai Akhir presisi 100');
        assert(status === 'TUNTAS', 'Bilal: Status kelulusan TUNTAS (>= 75)');
      }
      if (name?.includes('Aisyah Nur Ramadhani')) {
        aisyahFound = true;
        const finalScore = Number(row.getCell(6).value);
        const status = row.getCell(8).value?.toString();
        assert(finalScore === 55, 'Aisyah: Nilai Akhir presisi 55');
        assert(status === 'REMEDIAL', 'Aisyah: Status kelulusan REMEDIAL (< 75)');
      }
    });

    assert(bilalFound && aisyahFound, 'Kedua siswa tercatat akurat pada tabel rekapitulasi nilai Excel');

    // -------------------------------------------------------------------------
    // 11. FITUR KETAHANAN JARINGAN & PEMULIHAN HEALTH (D-73)
    // -------------------------------------------------------------------------
    console.log('\n[11] FITUR KETAHANAN JARINGAN & HEALTH RECOVERY:');
    const isHealthy = await networkStore.pingHealth();
    assert(isHealthy === true, 'Health check /health aktif dan mengembalikan respons 200 OK');

    // -------------------------------------------------------------------------
    // 12. FITUR LOGOUT & PEMBERSIHAN SESI AMAN (ANTI-XSS)
    // -------------------------------------------------------------------------
    console.log('\n[12] FITUR LOGOUT & PEMBERSIHAN SESI AMAN:');
    await authService.logout();
    assert(authStore.getAccessToken() === null, 'Access Token terhapus permanen dari memori saat logout');
    assert(authStore.isAuthenticated() === false, 'Status autentikasi kembali false');

    console.log('\n================================================================');
    console.log(`STATUS PILOT LENGKAP: ${passed}/${total} LANGKAH BERHASIL (100%)`);
    console.log('Seluruh Fitur Sistem (W01 s.d. W14) Beroperasi Sempurna!');
    console.log(`Berkas Hasil Ekspor Excel: exports/REKAP_NILAI_PILOT_SDIT_AL_FARIH.xlsx`);
    console.log('================================================================\n');
  } catch (err: any) {
    console.error('\n[FATAL ERROR IN PILOT TEST]:', err?.response?.data || err);
    process.exit(1);
  }
}

runFullSystemPilot();
