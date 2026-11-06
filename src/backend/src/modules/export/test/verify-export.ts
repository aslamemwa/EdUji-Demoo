/**
 * Substage ST5-05: ExcelJS Reporting Service Verification Suite
 * Pengujian Empiris Generator File Rekap Nilai Resmi SDIT Al-Farih (Kepatuhan D-65)
 */

import * as http from 'http';
import * as dotenv from 'dotenv';
import { Pool } from 'pg';
import * as ExcelJS from 'exceljs';

dotenv.config();

const BASE_URL = 'http://localhost:4000/api/v1';

const pool = new Pool({
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  user: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'eduji_db',
});

function request(
  endpoint: string,
  method: string,
  body?: any,
  token?: string,
  isBinary = false,
): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: any; buffer?: Buffer }> {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + endpoint);
    const postData = body ? JSON.stringify(body) : undefined;

    const headers: Record<string, string> = {
      'x-forwarded-for': '127.0.0.55',
    };
    if (postData) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(postData).toString();
    }
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method,
        headers,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        res.on('end', () => {
          const totalBuffer = Buffer.concat(chunks);
          if (isBinary) {
            resolve({
              status: res.statusCode || 500,
              headers: res.headers,
              body: null,
              buffer: totalBuffer,
            });
          } else {
            const rawStr = totalBuffer.toString('utf8');
            let parsed = rawStr;
            try {
              parsed = JSON.parse(rawStr);
            } catch {}
            resolve({
              status: res.statusCode || 500,
              headers: res.headers,
              body: parsed,
              buffer: totalBuffer,
            });
          }
        });
      },
    );

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

let passedTests = 0;
let totalTests = 0;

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

async function runExportSuite() {
  console.log('================================================================');
  console.log('EDUJI — SUBSTAGE ST5-05 EXCEL REPORTING SERVICE AUDIT SUITE (D-65)');
  console.log('================================================================\n');

  try {
    // 1. Login Admin & Teacher
    console.log('[FASE 1] Autentikasi Pengguna & Penyiapan Data Ujian:');
    const adminPass = process.env.ADMIN_INITIAL_PASSWORD || 'AdminAlFarih2026!';
    const loginAdmin = await request('/auth/login', 'POST', {
      username: 'admin',
      password: adminPass,
    });
    const adminToken = loginAdmin.body?.data?.accessToken;
    assert(loginAdmin.status === 200 && !!adminToken, 'Login Administrator berhasil');

    // Buat guru penguji
    const teacherEmail = `guru.export.${Date.now()}@alfarih.sch.id`;
    const createTeacher = await request(
      '/master-data/teachers',
      'POST',
      {
        fullName: 'Ustadzah Nurul Hidayah, S.Pd.',
        email: teacherEmail,
        username: `guru_export_${Date.now()}`,
        password: 'Password123!',
      },
      adminToken,
    );

    const loginTeacher = await request('/auth/login', 'POST', {
      username: teacherEmail,
      password: 'Password123!',
    });
    const teacherToken = loginTeacher.body?.data?.accessToken;
    const teacherId = loginTeacher.body?.data?.user?.id;
    assert(loginTeacher.status === 200 && !!teacherToken, 'Login Guru pengampu berhasil');

    // Buat Paket Ujian untuk Ekspor
    const createExam = await request(
      '/exams',
      'POST',
      {
        title: 'Penilaian Akhir Semester IPAS Kelas 4',
        subject: 'Ilmu Pengetahuan Alam dan Sosial',
        durationMinutes: 90,
        lateToleranceMinutes: 15,
        classes: ['4A', '4B'],
      },
      teacherToken,
    );
    const examId = createExam.body?.data?.id;
    assert(createExam.status === 201 && !!examId, 'Paket ujian untuk ekspor berhasil dibuat');

    // Tautkan soal objektif ke ujian
    const createQ1 = await request(
      '/questions',
      'POST',
      {
        subject: 'Ilmu Pengetahuan Alam dan Sosial',
        type: 'pg',
        text: 'Apakah organ pernapasan utama manusia?',
        points: 50.0,
        options: ['Jantung', 'Paru-paru', 'Hati', 'Lambung'],
        correctOptionIndex: 1,
      },
      teacherToken,
    );
    const q1Id = createQ1.body?.data?.id;

    const createQ2 = await request(
      '/questions',
      'POST',
      {
        subject: 'Ilmu Pengetahuan Alam dan Sosial',
        type: 'bs',
        text: 'Air mendidih pada suhu 100 derajat Celcius pada tekanan normal.',
        points: 50.0,
        correctBool: true,
      },
      teacherToken,
    );
    const q2Id = createQ2.body?.data?.id;

    await request(`/exams/${examId}/questions`, 'POST', { questionId: q1Id, displayOrder: 1 }, teacherToken);
    await request(`/exams/${examId}/questions`, 'POST', { questionId: q2Id, displayOrder: 2 }, teacherToken);

    // Publikasikan ujian
    await request(`/exams/${examId}/status`, 'PATCH', { status: 'ACTIVE' }, teacherToken);

    // Siapkan 2 siswa uji dari rombel 4A
    const st1Code = `NIS-${Date.now().toString().slice(-5)}1`;
    const st2Code = `NIS-${Date.now().toString().slice(-5)}2`;

    const createSt1 = await request(
      '/master-data/students',
      'POST',
      {
        studentId: st1Code,
        fullName: 'Fathir Ahmad Pratama',
        classGroupId: '4A',
      },
      adminToken,
    );
    const st1Id = createSt1.body?.data?.uid || createSt1.body?.data?.id || st1Code;

    const createSt2 = await request(
      '/master-data/students',
      'POST',
      {
        studentId: st2Code,
        fullName: 'Zahra Bilqis Humaira',
        classGroupId: '4A',
      },
      adminToken,
    );
    const st2Id = createSt2.body?.data?.uid || createSt2.body?.data?.id || st2Code;

    // Siswa 1 Submit Jawaban Sempurna (100 -> TUNTAS)
    const submit1 = await request(
      `/exams/${examId}/submit-attempt`,
      'POST',
      {
        studentId: st1Id,
        answers: [
          { questionId: q1Id, answerValue: 'B' },
          { questionId: q2Id, answerValue: 'TRUE' },
        ],
      },
      teacherToken,
    );
    assert(submit1.status === 200, 'Siswa 1 berhasil submit lembar ujian');
    assert(submit1.body?.data?.finalScore === 100, 'Siswa 1 mendapatkan nilai akhir 100');

    // Siswa 2 Submit Jawaban Salah Sebagian (50 -> REMEDIAL)
    const submit2 = await request(
      `/exams/${examId}/submit-attempt`,
      'POST',
      {
        studentId: st2Id,
        answers: [
          { questionId: q1Id, answerValue: 'A' }, // Salah
          { questionId: q2Id, answerValue: 'TRUE' }, // Benar
        ],
      },
      teacherToken,
    );
    assert(submit2.status === 200, 'Siswa 2 berhasil submit lembar ujian');
    assert(submit2.body?.data?.finalScore === 50, 'Siswa 2 mendapatkan nilai akhir 50 (Remedial)');

    // 2. Pengujian Endpoint Kanonis Resmi: GET /export/excel/summary/:examId
    console.log('\n[FASE 2] Pengujian Endpoint Kanonis Resmi (/export/excel/summary/:examId):');
    const resSummary = await request(`/export/excel/summary/${examId}`, 'GET', undefined, teacherToken, true);
    if (resSummary.status !== 200) {
      console.log('resSummary Error status:', resSummary.status, 'Body:', resSummary.buffer?.toString('utf8'));
    }

    assert(resSummary.status === 200, 'Endpoint kanonis mengembalikan HTTP 200 OK');
    assert(
      resSummary.headers['content-type'] === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Type adalah application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );

    const contentDisp = String(resSummary.headers['content-disposition'] || '');
    assert(contentDisp.includes('attachment;') && contentDisp.includes('.xlsx'), 'Header Content-Disposition memuat nama berkas .xlsx');
    assert(!!resSummary.buffer && resSummary.buffer.length > 1000, `Ukuran biner berkas valid (${resSummary.buffer?.length} bytes)`);

    // 3. Pengujian Integritas Isi Berkas Excel (ExcelJS Parser)
    console.log('\n[FASE 3] Pengujian Integritas Struktur & Konten Spreadsheet (D-65):');
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(resSummary.buffer as any);

    const worksheet = workbook.worksheets[0];
    assert(!!worksheet, 'Worksheet Excel berhasil dimuat');

    // Validasi Kop Sekolah
    const row1Val = String(worksheet.getCell('A1').value || '');
    const row2Val = String(worksheet.getCell('A2').value || '');
    const row3Val = String(worksheet.getCell('A3').value || '');

    assert(row1Val.includes('YAYASAN AL-FARIH'), `Kop baris 1 memuat nama yayasan: "${row1Val}"`);
    assert(row2Val.includes('SDIT AL-FARIH'), `Kop baris 2 memuat nama sekolah: "${row2Val}"`);
    assert(row3Val.includes('REKAPITULASI'), `Kop baris 3 memuat judul resmi: "${row3Val}"`);

    // Validasi Metadata
    const cellMapel = String(worksheet.getCell('B5').value || '');
    const cellKKM = Number(worksheet.getCell('H5').value);
    const cellJudul = String(worksheet.getCell('B6').value || '');

    assert(cellMapel.toLowerCase().includes('alam'), `Metadata mata pelajaran cocok: "${cellMapel}"`);
    assert(cellKKM === 75, `Standar KKM bernilai 75 (Kepatuhan D-65)`);
    assert(cellJudul.includes('IPAS Kelas 4'), `Judul paket ujian cocok: "${cellJudul}"`);

    // Validasi Header Kolom Baris 8
    const colA8 = String(worksheet.getCell('A8').value || '');
    const colB8 = String(worksheet.getCell('B8').value || '');
    const colC8 = String(worksheet.getCell('C8').value || '');
    const colD8 = String(worksheet.getCell('D8').value || '');
    const colE8 = String(worksheet.getCell('E8').value || '');
    const colF8 = String(worksheet.getCell('F8').value || '');
    const colG8 = String(worksheet.getCell('G8').value || '');
    const colH8 = String(worksheet.getCell('H8').value || '');

    assert(colA8 === 'No' && colB8.includes('NISN') && colC8.includes('Nama'), 'Header kolom A-C (No, NISN, Nama) valid');
    assert(colD8.includes('Skor') && colF8.includes('Nilai Akhir') && colG8 === 'KKM', 'Header kolom D-G valid');
    assert(colH8 === 'Keterangan', 'Header kolom H adalah Keterangan');

    // Validasi Data Siswa
    const st1Row = worksheet.getRow(9);
    const st1Name = String(st1Row.getCell(3).value || '');
    const st1Score = Number(st1Row.getCell(6).value);
    const st1Status = String(st1Row.getCell(8).value || '');

    assert(st1Name.includes('Fathir'), `Baris siswa 1 mencatat nama Fathir Ahmad: "${st1Name}"`);
    assert(st1Score === 100, `Nilai siswa 1 tercatat 100`);
    assert(st1Status === 'TUNTAS', `Status siswa 1 adalah TUNTAS (>= 75)`);

    const st2Row = worksheet.getRow(10);
    const st2Name = String(st2Row.getCell(3).value || '');
    const st2Score = Number(st2Row.getCell(6).value);
    const st2Status = String(st2Row.getCell(8).value || '');

    assert(st2Name.includes('Zahra'), `Baris siswa 2 mencatat nama Zahra Bilqis: "${st2Name}"`);
    assert(st2Score === 50, `Nilai siswa 2 tercatat 50`);
    assert(st2Status === 'REMEDIAL', `Status siswa 2 adalah REMEDIAL (< 75)`);

    // Validasi Rumus Statistik Footer (D-65 Kepatuhan Nilai Akhir & Rekapitulasi)
    const avgCell = worksheet.getCell('B13').value as any;
    const maxCell = worksheet.getCell('B14').value as any;
    const minCell = worksheet.getCell('B15').value as any;
    const passCell = worksheet.getCell('B16').value as any;
    const remCell = worksheet.getCell('B17').value as any;

    const avgFormula = avgCell?.formula || String(avgCell);
    const maxFormula = maxCell?.formula || String(maxCell);
    const minFormula = minCell?.formula || String(minCell);
    const passFormula = passCell?.formula || String(passCell);
    const remFormula = remCell?.formula || String(remCell);

    assert(avgFormula.includes('AVERAGE(F9:F10)'), `Formula rata-rata mengacu ke kolom Nilai Akhir (F): "${avgFormula}"`);
    assert(maxFormula.includes('MAX(F9:F10)'), `Formula nilai tertinggi valid: "${maxFormula}"`);
    assert(minFormula.includes('MIN(F9:F10)'), `Formula nilai terendah valid: "${minFormula}"`);
    assert(passFormula.includes('COUNTIF(H9:H10') && passFormula.includes('TUNTAS'), `Formula jumlah siswa tuntas valid: "${passFormula}"`);
    assert(remFormula.includes('COUNTIF(H9:H10') && remFormula.includes('REMEDIAL'), `Formula jumlah siswa remedial valid: "${remFormula}"`);

    // 4. Pengujian Endpoint Alias Kompatibilitas: GET /exams/:id/export
    console.log('\n[FASE 4] Pengujian Endpoint Alias Kompatibilitas (/exams/:id/export):');
    const resAlias = await request(`/exams/${examId}/export`, 'GET', undefined, adminToken, true);

    assert(resAlias.status === 200, 'Endpoint alias mengembalikan HTTP 200 OK');
    assert(
      resAlias.headers['content-type'] === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Type alias valid .xlsx',
    );
    const wbAlias = new ExcelJS.Workbook();
    await wbAlias.xlsx.load(resAlias.buffer as any);
    assert(wbAlias.worksheets.length > 0 && resAlias.buffer!.length > 5000, 'Berkas biner alias tervalidasi sebagai spreadsheet utuh');

    // 5. Pengujian Filter Rombel Kelas (?className=4A)
    console.log('\n[FASE 5] Pengujian Filter Rombel Kelas (?className=4A):');
    const resFiltered = await request(`/export/excel/summary/${examId}?className=4A`, 'GET', undefined, teacherToken, true);
    assert(resFiltered.status === 200, 'Ekspor terfilter rombel 4A mengembalikan HTTP 200');

    const wbFiltered = new ExcelJS.Workbook();
    await wbFiltered.xlsx.load(resFiltered.buffer as any);
    const wsFiltered = wbFiltered.worksheets[0];
    assert(wsFiltered.name.includes('4A'), `Nama worksheet mencerminkan rombel kelas: "${wsFiltered.name}"`);

    // 6. Pengujian Otorisasi & Pembatasan Peran (RBAC Guard)
    console.log('\n[FASE 6] Pengujian Otorisasi & Perlindungan Keamanan:');

    // Akses tanpa token ditolak HTTP 401
    const unauthReq = await request(`/export/excel/summary/${examId}`, 'GET');
    assert(unauthReq.status === 401, 'Akses tanpa autentikasi ditolak HTTP 401 Unauthorized');

    // Siswa login & mencoba unduh rekap nilai (Ditolak HTTP 403 Forbidden)
    const studentVerify = await request('/students/verify-identity', 'POST', {
      classGroupId: '4A',
      studentId: st1Code,
      fullName: 'Fathir Ahmad Pratama',
    });
    const studentToken = studentVerify.body?.data?.sessionToken;

    const studentReq = await request(`/export/excel/summary/${examId}`, 'GET', undefined, studentToken);
    assert(studentReq.status === 403, 'Siswa ditolak tegas mengunduh rekap nilai ujian (HTTP 403 Forbidden)');

    // Ujian tidak ditemukan mengembalikan HTTP 404
    const notFoundReq = await request('/export/excel/summary/00000000-0000-0000-0000-000000000000', 'GET', undefined, teacherToken);
    assert(notFoundReq.status === 404, 'Paket ujian fiktif mengembalikan HTTP 404 Not Found');

    console.log('\n================================================================');
    console.log(`STATUS PENGUJIAN ST5-05: ${passedTests}/${totalTests} PASS (${Math.round((passedTests / totalTests) * 100)}%)`);
    console.log('================================================================\n');
  } catch (error: any) {
    console.error('[FATAL ERROR IN SUITE]:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runExportSuite();
