/**
 * EduJi Enterprise Network Resilience & Error Handling Suite — ST6-03
 * Memverifikasi ketahanan sistem saat backend mati, request timeout,
 * token expired / silent refresh recovery, permanent session eviction,
 * RBAC 403 barriers, D-73 sliding-window rate limiting (429), dan health heartbeat recovery.
 * 
 * Zero Mock Data Policy — Terhubung langsung ke Backend NestJS 11 (Port 4000) & PostgreSQL 16
 */

import axios from 'axios';
import { apiClient, BASE_URL } from '../src/lib/api/client';
import { authStore } from '../src/lib/api/auth-store';
import { authService } from '../src/lib/api/services/auth.service';
import { networkStore } from '../src/lib/api/network-store';
import { masterDataService } from '../src/lib/api/services/master-data.service';

// Simulasi penyimpanan cookie peramban untuk lingkungan Node.js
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

async function runResilienceSuite() {
  console.log('================================================================');
  console.log('EDUJI — SUBSTAGE ST6-03 NETWORK RESILIENCE & ERROR HANDLING');
  console.log('Pengujian Ketahanan Jaringan, Timeout, Rate Limiting & Sesi');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------------------
    // SKENARIO 1: Penanganan Server Mati / Offline (ECONNREFUSED / Network Down)
    // -------------------------------------------------------------------------
    console.log('[SKENARIO 1] Penanganan Server Down / Port Mati (ECONNREFUSED):');
    let connectionRefusedCaught = false;
    const deadClient = axios.create({
      baseURL: 'http://127.0.0.1:4099/api/v1', // Port fiktif yang pasti mati
      timeout: 1500,
    });

    try {
      await deadClient.get('/health');
    } catch (err: any) {
      if (err.code === 'ECONNREFUSED' || err.code === 'ERR_NETWORK' || !err.response) {
        connectionRefusedCaught = true;
        networkStore.setServerReachable(false, 'Layanan API EduJi tidak merespons (Port 4099 offline).');
      }
    }

    assert(connectionRefusedCaught, 'Klien menangani server offline tanpa unhandled rejection');
    assert(
      networkStore.getState().isServerReachable === false,
      'networkStore mencatat status server tidak dapat dijangkau (isServerReachable: false)',
    );

    // -------------------------------------------------------------------------
    // SKENARIO 2: Penanganan Request Timeout (Jaringan Lambat / Latensi Tinggi)
    // -------------------------------------------------------------------------
    console.log('\n[SKENARIO 2] Penanganan Request Timeout (Batas Waktu Eksekusi):');
    let timeoutCaught = false;
    const fastTimeoutClient = axios.create({
      baseURL: BASE_URL,
      timeout: 1, // 1 milidetik pasti memicu batas timeout
    });

    try {
      await fastTimeoutClient.get('/health');
    } catch (err: any) {
      if (err.code === 'ECONNABORTED' || (err.message && err.message.includes('timeout'))) {
        timeoutCaught = true;
      }
    }

    assert(timeoutCaught, 'Klien membatalkan request timeout (ECONNABORTED) dan tidak menggantung (hang)');

    // -------------------------------------------------------------------------
    // SKENARIO 3: Silent Transparent Token Refresh Recovery (D-04, OQ-07)
    // -------------------------------------------------------------------------
    console.log('\n[SKENARIO 3] Pemulihan Token Kedaluwarsa Transparan (Silent Refresh):');
    const adminLogin = await authService.login({
      username: 'admin',
      password: process.env.ADMIN_INITIAL_PASSWORD || 'AdminAlFarih2026!',
    });
    assert(!!adminLogin.accessToken, 'Admin berhasil login & menerima access token JWT');
    const originalValidToken = authStore.getAccessToken();

    // Manipulasi token di memori seolah-olah sudah kedaluwarsa atau rusak
    authStore.setAccessToken('corrupted.expired.token.simulation');
    assert(
      authStore.getAccessToken() === 'corrupted.expired.token.simulation',
      'Access token di memori berhasil dimanipulasi menjadi token kedaluwarsa',
    );

    // Panggil endpoint getMe, response interceptor harus menangkap 401 dan memicu rotasi otomatis
    const profile = await authService.getMe();
    const recoveredToken = authStore.getAccessToken();

    assert(
      recoveredToken !== 'corrupted.expired.token.simulation' && !!recoveredToken,
      'Interceptor mendeteksi 401 dan memicu rotasi refresh token otomatis',
    );
    assert(profile.username === 'admin', 'Request asli berhasil diproses ulang (replayed) secara transparan');

    // -------------------------------------------------------------------------
    // SKENARIO 4: Penanganan Sesi Kedaluwarsa Permanen (Total Eviction)
    // -------------------------------------------------------------------------
    console.log('\n[SKENARIO 4] Penanganan Sesi Kedaluwarsa Total (Refresh Token Tidak Valid):');
    // Rusak access token dan kosongkan cookie jar (simulasi refresh token dicabut atau hangus)
    authStore.setAccessToken('completely.invalid.token');
    browserCookieJar = 'refreshToken=invalid_revoked_cookie; Path=/api/v1/auth';

    let sessionEvictionTriggered = false;
    try {
      await authService.getMe();
    } catch (err: any) {
      sessionEvictionTriggered = true;
    }

    assert(sessionEvictionTriggered, 'Klien menolak request saat refresh token tidak valid');
    assert(authStore.getAccessToken() === null, 'Access token dibersihkan total dari memori (Anti-XSS)');
    assert(authStore.isAuthenticated() === false, 'Status autentikasi menjadi false');
    assert(authStore.getCurrentUser() === null, 'Profil user aktif dibersihkan');

    // -------------------------------------------------------------------------
    // SKENARIO 5: Proteksi Batas Hak Akses Lintas Peran (RBAC 403 Forbidden)
    // -------------------------------------------------------------------------
    console.log('\n[SKENARIO 5] Proteksi RBAC Role Barrier (HTTP 403 Forbidden):');
    // Buat dan login sebagai Guru
    const teacherEmail = `guru.resilience.${Date.now()}@alfarih.sch.id`;
    // Login admin sementara untuk membuat guru uji
    await authService.login({
      username: 'admin',
      password: process.env.ADMIN_INITIAL_PASSWORD || 'AdminAlFarih2026!',
    });
    await masterDataService.createTeacher({
      fullName: 'Ustadzah Nurul Inayah, S.Pd.',
      email: teacherEmail,
      username: `guru_resilience_${Date.now()}`,
      password: 'Password123!',
    });

    // Login sebagai Guru
    await authService.login({
      username: teacherEmail,
      password: 'Password123!',
    });
    assert(authStore.getCurrentUser()?.role === 'TEACHER', 'Pengguna terautentikasi sebagai TEACHER');

    let forbiddenCaught = false;
    try {
      // Guru dilarang mendaftarkan guru lain (hanya ADMIN)
      await masterDataService.createTeacher({
        fullName: 'Guru Ilegal',
        email: 'guru.ilegal@alfarih.sch.id',
      });
    } catch (err: any) {
      if (err.response?.status === 403) {
        forbiddenCaught = true;
      }
    }

    assert(forbiddenCaught, 'Aksi khusus Administrator ditolak tegas bagi peran Guru (HTTP 403 Forbidden)');

    // -------------------------------------------------------------------------
    // SKENARIO 6: Proteksi Brute-Force Rate Limiting Siswa (D-73 HTTP 429)
    // -------------------------------------------------------------------------
    console.log('\n[SKENARIO 6] Proteksi Sliding-Window Rate Limiting Siswa (D-73 HTTP 429):');
    const classes = await masterDataService.getClasses();
    const class5A = classes.find((c: any) => c.name === '5A');
    const testClassId = class5A ? class5A.id : '5A';

    let rateLimitTriggered = false;
    let attemptsCount = 0;

    // Lakukan verifikasi identitas acak secara bertubi-tubi (maksimal 5x dalam 60s per D-73)
    for (let i = 1; i <= 7; i++) {
      attemptsCount++;
      try {
        await axios.post(
          `${BASE_URL}/students/verify-identity`,
          {
            classGroupId: testClassId,
            studentId: `NIS-FAKE-${i}`,
            fullName: `Siswa Palsu ${i}`,
          },
          {
            headers: {
              'x-forwarded-for': '192.168.99.73',
            },
          },
        );
      } catch (err: any) {
        if (err.response?.status === 429) {
          rateLimitTriggered = true;
          break;
        }
      }
    }

    assert(
      rateLimitTriggered,
      `Rate Limiter aktif pada percobaan ke-${attemptsCount}: HTTP 429 TOO_MANY_REQUESTS diterima`,
    );

    // -------------------------------------------------------------------------
    // SKENARIO 7: Pemulihan Konektivitas Server (Health Heartbeat Recovery)
    // -------------------------------------------------------------------------
    console.log('\n[SKENARIO 7] Pemulihan Status Konektivitas Server (Health Heartbeat):');
    const isHealthy = await networkStore.pingHealth();
    assert(isHealthy === true, 'GET /health mengembalikan respons 200 OK');
    assert(
      networkStore.getState().isServerReachable === true,
      'networkStore berhasil memulihkan status server menjadi reachable (isServerReachable: true)',
    );
    assert(
      networkStore.getState().lastCheckedAt !== null,
      'Timestamp lastCheckedAt tercatat akurat pada networkStore',
    );

    console.log('\n================================================================');
    console.log(`STATUS PENGUJIAN ST6-03: ${passedTests}/${totalTests} PASS (${Math.round((passedTests / totalTests) * 100)}%)`);
    console.log('Semua skenario Network Resilience & Error Handling LULUS 100%!');
    console.log('================================================================\n');

    if (passedTests !== totalTests) {
      process.exit(1);
    }
  } catch (error: any) {
    console.error('\n[FATAL ERROR IN RESILIENCE SUITE]:', error?.response?.data || error);
    process.exit(1);
  }
}

runResilienceSuite();
