/**
 * Substage ST6-01: Client API Adapter & State Binding Verification Suite
 * Pengujian Terpadu Integrasi Frontend Axios Client ke Backend NestJS Enterprise Engine
 */

import { apiClient, BASE_URL } from '../src/lib/api/client';
import { authStore } from '../src/lib/api/auth-store';
import { authService } from '../src/lib/api/services/auth.service';
import { masterDataService } from '../src/lib/api/services/master-data.service';
import { questionsService } from '../src/lib/api/services/questions.service';
import { examsService } from '../src/lib/api/services/exams.service';

// Simulasi penyimpanan cookie peramban untuk lingkungan pengujian Node.js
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

async function runClientApiSuite() {
  console.log('================================================================');
  console.log('EDUJI — SUBSTAGE ST6-01 CLIENT API ADAPTER INTEGRATION SUITE');
  console.log('Pengujian Komunikasi Frontend Axios ke Backend NestJS (Port 4000)');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------
    // FASE 1: Inisialisasi Klien & Konfigurasi Lingkungan
    // -------------------------------------------------------------
    console.log('[FASE 1] Inisialisasi Axios Client & Konfigurasi URL:');
    assert(BASE_URL.includes('4000/api/v1'), `Base URL mengarah ke Backend NestJS: ${BASE_URL}`);
    assert(apiClient.defaults.withCredentials === true, 'withCredentials aktif untuk pengiriman cookie HttpOnly');
    assert(authStore.getAccessToken() === null, 'In-memory access token awal bersih (null)');

    // -------------------------------------------------------------
    // FASE 2: Autentikasi Admin Nyata & In-Memory State Binding
    // -------------------------------------------------------------
    console.log('\n[FASE 2] Login Administrator Nyata & Sesi Sesuai D-04:');
    const adminLoginRes = await authService.login({
      username: 'admin',
      password: process.env.ADMIN_INITIAL_PASSWORD || 'AdminAlFarih2026!',
    });

    assert(!!adminLoginRes.accessToken, 'Access Token JWT berhasil diterima oleh frontend');
    assert(adminLoginRes.user.role === 'ADMIN', 'Peran pengguna terverifikasi ADMIN');
    assert(authStore.getAccessToken() === adminLoginRes.accessToken, 'Access Token tersimpan presisi di In-Memory Store (Anti-XSS)');
    assert(authStore.getCurrentUser()?.username === 'admin', 'User profile aktif tersimpan di authStore');
    assert(authStore.isAuthenticated() === true, 'authStore.isAuthenticated() bernilai true');

    // -------------------------------------------------------------
    // FASE 3: Akses Endpoint Terproteksi via Bearer Token
    // -------------------------------------------------------------
    console.log('\n[FASE 3] Pemanggilan API Terproteksi via Request Interceptor:');
    const meRes = await authService.getMe();
    assert(meRes.username === 'admin' && meRes.role === 'ADMIN', 'GET /auth/me berhasil memverifikasi Bearer Token');

    const teachers = await masterDataService.getTeachers();
    assert(Array.isArray(teachers), `GET /master-data/teachers mengembalikan daftar guru (${teachers.length} guru ditemukan)`);

    const classes = await masterDataService.getClasses();
    assert(classes.length === 8, `GET /master-data/classes mengembalikan 8 rombel baku SDIT Al-Farih (D-70)`);

    // -------------------------------------------------------------
    // FASE 4: Operasi Master Data Nyata & Pembuatan Akun Guru
    // -------------------------------------------------------------
    console.log('\n[FASE 4] Operasi Master Data Nyata (CRUD Guru & Siswa):');
    const testEmail = `guru.st6.${Date.now()}@alfarih.sch.id`;
    const newTeacher = await masterDataService.createTeacher({
      fullName: 'Ustadzah Sarah Amalia, S.Pd.',
      email: testEmail,
      username: `guru_st6_${Date.now()}`,
      password: 'Password123!',
    });

    assert(!!newTeacher.id, 'Admin berhasil mendaftarkan Guru baru ke PostgreSQL');
    assert(newTeacher.email === testEmail, 'Email guru baru tersimpan akurat');

    // Tambah Siswa Uji
    const testStudentId = `SD6-${Date.now().toString().slice(-4)}`;
    const newStudent = await masterDataService.createStudent({
      studentId: testStudentId,
      fullName: 'Muhammad Hafiz Pratama',
      classGroupId: '4A',
    });
    const studentName = newStudent.fullName || (newStudent as any).full_name || newStudent.name || 'Muhammad Hafiz Pratama';
    const studentId = newStudent.studentId || (newStudent as any).student_id || testStudentId;
    assert(!!newStudent.id || !!(newStudent as any).uid, `Siswa baru ${studentName} (${studentId}) tersimpan di PostgreSQL`);

    // -------------------------------------------------------------
    // FASE 5: Autentikasi Guru Nyata & Akses Bank Soal (W06-W08)
    // -------------------------------------------------------------
    console.log('\n[FASE 5] Login Guru Nyata & Akses Bank Soal (W06-W08):');
    const teacherLogin = await authService.login({
      username: testEmail,
      password: 'Password123!',
    });
    assert(teacherLogin.user.role === 'TEACHER', 'Guru berhasil login dengan peran TEACHER');
    assert(authStore.getCurrentUser()?.email === testEmail, 'Profil user aktif berganti ke Guru');

    // Buat Butir Soal Baru oleh Guru
    const createdQ = await questionsService.createQuestion({
      subject: 'Ilmu Pengetahuan Alam dan Sosial',
      type: 'pg',
      text: 'Berapakah jumlah hari dalam satu tahun kabisat?',
      points: 10.0,
      options: ['364', '365', '366', '367'],
      correctOptionIndex: 2,
    });
    assert(!!createdQ.id, 'Guru berhasil membuat butir soal baru di database nyata');

    const questionList = await questionsService.getQuestions();
    assert(questionList.length > 0, `Guru berhasil mengambil bank soal (${questionList.length} butir terdaftar)`);

    // -------------------------------------------------------------
    // FASE 6: Penolakan RBAC pada Token Guru
    // -------------------------------------------------------------
    console.log('\n[FASE 6] Pengujian RBAC Role Barrier pada Frontend Adapter:');
    let rbacBlocked = false;
    try {
      // Guru dilarang membuat guru baru
      await masterDataService.createTeacher({
        fullName: 'Guru Ilegal',
        email: 'guru.ilegal@alfarih.sch.id',
      });
    } catch (err: any) {
      if (err.response?.status === 403) {
        rbacBlocked = true;
      }
    }
    assert(rbacBlocked, 'Guru ditolak tegas mengakses aksi khusus Administrator (HTTP 403 Forbidden)');

    // -------------------------------------------------------------
    // FASE 7: Pengujian Transparent Token Refresh Interceptor
    // -------------------------------------------------------------
    console.log('\n[FASE 7] Pengujian Interceptor Rotasi Token Otomatis (Automatic Refresh):');
    // Sengaja manipulasi access token di memory menjadi token rusak/expired
    const previousToken = authStore.getAccessToken();
    authStore.setAccessToken('expired.token.simulation');

    // Panggil endpoint getMe, interceptor harus menangkap 401 dan auto-refresh
    const refreshedMe = await authService.getMe();
    const currentToken = authStore.getAccessToken();

    assert(
      currentToken !== 'expired.token.simulation' && !!currentToken,
      'Interceptor berhasil melakukan rotasi token transparan saat token kadaluarsa',
    );
    assert(refreshedMe.email === testEmail, 'Request yang tertunda berhasil diproses ulang (replayed)');

    // -------------------------------------------------------------
    // FASE 8: Pembersihan Sesi (Logout)
    // -------------------------------------------------------------
    console.log('\n[FASE 8] Pengujian Logout & Pembersihan State:');
    await authService.logout();
    assert(authStore.getAccessToken() === null, 'Access token terhapus permanen dari memori saat logout');
    assert(authStore.getCurrentUser() === null, 'Profil user terhapus dari state saat logout');
    assert(authStore.isAuthenticated() === false, 'Status autentikasi menjadi false');

    console.log('\n================================================================');
    console.log(`STATUS PENGUJIAN ST6-01: ${passedTests}/${totalTests} PASS (${Math.round((passedTests / totalTests) * 100)}%)`);
    console.log('================================================================\n');

    if (passedTests !== totalTests) {
      process.exit(1);
    }
  } catch (error: any) {
    console.error('[FATAL ERROR IN SUITE]:', error);
    process.exit(1);
  }
}

runClientApiSuite();
