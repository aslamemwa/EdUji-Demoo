import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * EDUJI CBT — K6 LOAD TESTING BENCHMARK (300 VIRTUAL USERS CONCURRENCY)
 * Sesuai Dokumen 13 §5 & PROSEDUR PENGETESAN DAN VALIDASI SISTEM (Test Case 2.4)
 */

export const options = {
  stages: [
    { duration: '30s', target: 50 },   // Ramp-up ke 50 siswa
    { duration: '1m', target: 150 },   // Ramp-up ke 150 siswa
    { duration: '2m', target: 300 },   // Spike puncak 300 siswa serentak
    { duration: '2m', target: 300 },   // Tahan beban 300 siswa serentak
    { duration: '30s', target: 0 },    // Ramp-down
  ],
  thresholds: {
    // Ambang Batas Lolos Sesuai Dokumen Resmi:
    http_req_failed: ['rate<0.01'],    // Error rate < 1.00% (target 0.00%)
    http_req_duration: ['p(95)<1500'], // Latensi P95 < 1500 ms di server lokal
  },
};

const BASE_URL = __ENV.TARGET_URL || 'http://localhost:4000/api/v1';

export default function () {
  const vuId = __VU;
  const iteration = __ITER;

  // 1. Health check & profil sekolah
  const resHealth = http.get(`${BASE_URL}/health`);
  check(resHealth, {
    'health check status is 200': (r) => r.status === 200,
  });

  // 2. Simulasi verifikasi identitas siswa (Tuple D-58)
  const studentNum = (vuId % 200) + 1;
  const studentCode = `NIS2024${String(studentNum).padStart(4, '0')}`;
  const payloadVerify = JSON.stringify({
    classGroupId: '4A',
    studentId: studentCode,
    fullName: `Siswa Uji Ke-${studentNum}`,
  });

  const resVerify = http.post(`${BASE_URL}/students/verify-identity`, payloadVerify, {
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': `10.0.${Math.floor(vuId / 250)}.${(vuId % 250) + 1}`,
    },
  });

  check(resVerify, {
    'verify identity returned 200 or 404 (not 500)': (r) => r.status === 200 || r.status === 404,
  });

  // Jeda alami pengerjaan siswa
  sleep(1);
}
