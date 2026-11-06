import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

dotenv.config();

const API_BASE = 'http://localhost:4000/api/v1';

const pool = new Pool({
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  user: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'eduji_db',
});

async function runAuthVerification() {
  console.log('================================================================');
  console.log('EDUJI — SUBSTAGE ST5-01 AUTH & RBAC VERIFICATION SUITE');
  console.log('================================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`  [PASS] Test ${String(totalTests).padStart(2, '0')}: ${testName}`);
    } else {
      console.error(`  [FAIL] Test ${String(totalTests).padStart(2, '0')}: ${testName}`);
      if (detail) console.error(`         Detail: ${detail}`);
    }
  }

  // Siapkan akun Guru uji untuk pengujian RBAC barrier
  const client = await pool.connect();
  const testTeacherEmail = 'guru.test@alfarih.sch.id';
  const testTeacherUser = 'gurutest';
  const testTeacherPw = 'GuruAlFarih2026!';
  const pwHash = await bcrypt.hash(testTeacherPw, 12);

  await client.query(
    `INSERT INTO users (username, email, password_hash, full_name, role, is_active, must_change_password)
     VALUES ($1, $2, $3, 'Ustadzah Fatimah, S.Pd.', 'TEACHER', TRUE, FALSE)
     ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [testTeacherUser, testTeacherEmail, pwHash],
  );
  client.release();

  let adminAccessToken = '';
  let adminRefreshTokenCookie = '';
  let teacherAccessToken = '';

  try {
    // 1. Uji Login Administrator Sukses
    console.log('[FASE 1] Pengujian Login Administrator & Amplop Respons:');
    const loginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin',
        password: 'AdminAlFarih2026!',
      }),
    });

    const loginData: any = await loginRes.json();
    assert(loginRes.status === 200, 'Login Administrator mengembalikan HTTP 200');
    assert(loginData.success === true, 'Amplop respons memiliki success: true');
    assert(loginData.statusCode === 200, 'Amplop respons memiliki statusCode: 200');
    assert(typeof loginData.data?.accessToken === 'string' && loginData.data.accessToken.length > 20, 'Access Token JWT berhasil diterbitkan');
    assert(loginData.data?.user?.role === 'ADMIN', 'Peran pengguna terverifikasi ADMIN');
    assert(loginData.data?.user?.email === 'admin@alfarih.sch.id', 'Email pengguna terverifikasi admin@alfarih.sch.id');

    // Cek Set-Cookie Refresh Token
    const rawCookies = loginRes.headers.get('set-cookie');
    assert(!!rawCookies && rawCookies.includes('refresh_token='), 'Header Set-Cookie memuat refresh_token');
    assert(!!rawCookies && rawCookies.includes('HttpOnly'), 'Cookie refresh_token memiliki atribut HttpOnly');
    assert(!!rawCookies && (rawCookies.includes('SameSite=Strict') || rawCookies.includes('SameSite=Lax')), 'Cookie refresh_token memiliki atribut SameSite');

    // 1b. Uji Login menggunakan field Email (Kompatibilitas Form W01)
    const emailLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@alfarih.sch.id',
        password: 'AdminAlFarih2026!',
      }),
    });
    const emailLoginData: any = await emailLoginRes.json();
    assert(emailLoginRes.status === 200, 'Login via field email berhasil (Kompatibel W01)');
    assert(typeof emailLoginData.data?.accessToken === 'string', 'Access token login via email valid');

    adminAccessToken = loginData.data?.accessToken;
    adminRefreshTokenCookie = rawCookies ? rawCookies.split(';')[0] : '';

    // 2. Uji Login Kredensial Salah
    console.log('\n[FASE 2] Pengujian Penolakan Kredensial Salah & Error Envelope:');
    const badLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin',
        password: 'SandiSalahTotal123!',
      }),
    });
    const badLoginData: any = await badLoginRes.json();
    assert(badLoginRes.status === 401, 'Login sandi salah mengembalikan HTTP 401 Unauthorized');
    assert(badLoginData.success === false, 'Error envelope memiliki success: false');
    assert(badLoginData.statusCode === 401, 'Error envelope memiliki statusCode: 401');

    // 3. Uji Validasi Input DTO (Payload Kosong)
    const emptyPayloadRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const emptyData: any = await emptyPayloadRes.json();
    assert(emptyPayloadRes.status === 400, 'Payload kosong ditolak HTTP 400 Bad Request');
    assert(emptyData.success === false && emptyData.error === 'Bad Request', 'Pesan validasi class-validator aktif');

    // 4. Uji Endpoint Profil Terproteksi GET /auth/me
    console.log('\n[FASE 3] Pengujian Otorisasi Bearer Token (GET /auth/me):');
    const meRes = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${adminAccessToken}` },
    });
    const meData: any = await meRes.json();
    assert(meRes.status === 200, 'GET /auth/me dengan Bearer token mengembalikan HTTP 200');
    assert(meData.data?.user?.username === 'admin', 'Data profil pengguna cocok');

    // Uji GET /auth/me tanpa token
    const unauthMeRes = await fetch(`${API_BASE}/auth/me`);
    assert(unauthMeRes.status === 401, 'GET /auth/me tanpa token ditolak HTTP 401 Unauthorized');

    // 5. Uji RBAC Barrier (ADMIN vs TEACHER)
    console.log('\n[FASE 4] Pengujian RBAC Role Barrier:');
    // Login sebagai Guru
    const teacherLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: testTeacherUser,
        password: testTeacherPw,
      }),
    });
    const teacherLoginData: any = await teacherLoginRes.json();
    teacherAccessToken = teacherLoginData.data?.accessToken;
    assert(teacherLoginData.data?.user?.role === 'TEACHER', 'Guru berhasil login dengan peran TEACHER');

    // Admin akses test/admin-only -> Harus 200 OK
    const adminCheckRes = await fetch(`${API_BASE}/auth/test/admin-only`, {
      headers: { Authorization: `Bearer ${adminAccessToken}` },
    });
    assert(adminCheckRes.status === 200, 'ADMIN berhasil mengakses endpoint khusus Admin (HTTP 200)');

    // Guru akses test/admin-only -> Harus 403 Forbidden!
    const teacherBarrierRes = await fetch(`${API_BASE}/auth/test/admin-only`, {
      headers: { Authorization: `Bearer ${teacherAccessToken}` },
    });
    const barrierData: any = await teacherBarrierRes.json();
    assert(teacherBarrierRes.status === 403, 'TEACHER ditolak mengakses endpoint khusus Admin (HTTP 403 Forbidden)');
    assert(barrierData.success === false, 'Error envelope 403 Forbidden memiliki format kanonis');

    // Guru akses test/teacher-only -> Harus 200 OK
    const teacherCheckRes = await fetch(`${API_BASE}/auth/test/teacher-only`, {
      headers: { Authorization: `Bearer ${teacherAccessToken}` },
    });
    assert(teacherCheckRes.status === 200, 'TEACHER berhasil mengakses endpoint khusus Guru (HTTP 200)');

    // 6. Uji Rotasi Token (POST /auth/refresh)
    console.log('\n[FASE 5] Pengujian Rotasi Refresh Token:');
    const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: {
        Cookie: adminRefreshTokenCookie,
      },
    });
    const refreshData: any = await refreshRes.json();
    assert(refreshRes.status === 200, 'POST /auth/refresh dengan cookie mengembalikan HTTP 200');
    assert(typeof refreshData.data?.accessToken === 'string', 'Access token baru berhasil dirotasi');
    const rotatedCookie = refreshRes.headers.get('set-cookie');
    assert(!!rotatedCookie && rotatedCookie.includes('refresh_token='), 'Refresh token baru dipasang via cookie baru');

    // 7. Uji Logout & Pembersihan Cookie
    console.log('\n[FASE 6] Pengujian Logout & Sesi Revocation:');
    const logoutRes = await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminAccessToken}`,
      },
    });
    const logoutData: any = await logoutRes.json();
    assert(logoutRes.status === 200, 'POST /auth/logout mengembalikan HTTP 200');
    assert(logoutData.message === 'Sesi berhasil diakhiri.', 'Pesan logout kanonis terverifikasi');

    // 8. Uji Jejak Audit Forensik (D-59)
    console.log('\n[FASE 7] Pengujian Jejak Audit Forensik (D-59):');
    const auditRes = await pool.query("SELECT action, entity_type FROM audit_logs WHERE action IN ('AUTH_LOGIN', 'AUTH_LOGOUT')");
    assert(auditRes.rows.length >= 1, 'Aktivitas autentikasi tercatat di tabel audit_logs (D-59)');

    console.log('\n================================================================');
    console.log(`STATUS PENGUJIAN ST5-01: ${passedTests}/${totalTests} PASS (${Math.round((passedTests / totalTests) * 100)}%)`);
    console.log('================================================================\n');

  } catch (err: any) {
    console.error('Error saat eksekusi verifikasi auth:', err.message);
  } finally {
    // Bersihkan user pengujian
    const cleanClient = await pool.connect();
    await cleanClient.query('DELETE FROM users WHERE email = $1', [testTeacherEmail]);
    cleanClient.release();
    await pool.end();
  }
}

runAuthVerification();
