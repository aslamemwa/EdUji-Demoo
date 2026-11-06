import { Pool } from 'pg';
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

async function runMasterDataVerification() {
  console.log('================================================================');
  console.log('EDUJI — SUBSTAGE ST5-02 MASTER DATA MANAGEMENT AUDIT SUITE');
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

  // 1. Dapatkan Token Admin untuk Operasi Master Data
  const loginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'admin',
      password: 'AdminAlFarih2026!',
    }),
  });
  const loginData: any = await loginRes.json();
  const adminToken = loginData.data?.accessToken;
  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${adminToken}`,
  };

  try {
    // ========================================================================
    // FASE 1: MANAJEMEN AKUN GURU (D-67, D-68)
    // ========================================================================
    console.log('[FASE 1] Pengujian CRUD Akun Guru (D-67, D-68):');
    const teacherUsername = `guru_${Date.now()}`;
    const teacherEmail = `${teacherUsername}@alfarih.sch.id`;

    // Buat Guru Baru
    const createTeacherRes = await fetch(`${API_BASE}/master-data/teachers`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        fullName: 'Ustadzah Maryam Syafiqah, S.Pd.',
        username: teacherUsername,
        email: teacherEmail,
        password: 'GuruAlFarih2026!',
      }),
    });
    const createTeacherData: any = await createTeacherRes.json();
    assert(createTeacherRes.status === 201 || createTeacherRes.status === 200, 'Admin berhasil mendaftarkan Guru baru');
    assert(createTeacherData.data?.role === 'TEACHER', 'Peran guru terkunci mutlak TEACHER (D-67)');
    const createdTeacherId = createTeacherData.data?.id;

    // Ambil Daftar Guru
    const listTeacherRes = await fetch(`${API_BASE}/master-data/teachers`, { headers: authHeaders });
    const listTeacherData: any = await listTeacherRes.json();
    assert(listTeacherRes.status === 200, 'GET /master-data/teachers mengembalikan HTTP 200');
    assert(Array.isArray(listTeacherData.data) && listTeacherData.data.some((t: any) => t.id === createdTeacherId), 'Guru baru muncul pada daftar guru');

    // Update Guru
    const updateTeacherRes = await fetch(`${API_BASE}/master-data/teachers/${createdTeacherId}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        fullName: 'Ustadzah Maryam Syafiqah, M.Pd.',
      }),
    });
    const updateTeacherData: any = await updateTeacherRes.json();
    assert(updateTeacherData.data?.name === 'Ustadzah Maryam Syafiqah, M.Pd.', 'Pembaruan data guru berhasil');

    // Tambah Guru Menggunakan Format Form Frontend W04 (name & email saja tanpa sandi/username)
    const frontendTeacherRes = await fetch(`${API_BASE}/master-data/teachers`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        name: 'Ustadz Zaidan Al-Anshari, S.Pd.I.',
        email: `zaidan_${Date.now()}@alfarih.sch.id`,
      }),
    });
    const frontendTeacherData: any = await frontendTeacherRes.json();
    assert(frontendTeacherRes.status === 201 || frontendTeacherRes.status === 200, 'Pendaftaran guru via form frontend (tanpa sandi/username awal) sukses');
    assert(typeof frontendTeacherData.data?.temporaryPassword === 'string', 'Sandi sementara guru berhasil diterbitkan otomatis');

    // Reset Kata Sandi Guru (W04 Modal Reset)
    const resetPwRes = await fetch(`${API_BASE}/master-data/teachers/${createdTeacherId}/reset-password`, {
      method: 'POST',
      headers: authHeaders,
    });
    const resetPwData: any = await resetPwRes.json();
    assert(resetPwRes.status === 200 || resetPwRes.status === 201, 'Reset kata sandi guru berhasil (POST /reset-password)');
    assert(typeof resetPwData.data?.temporaryPassword === 'string', 'Sandi sementara baru berhasil diterbitkan');

    // ========================================================================
    // FASE 2: MANAJEMEN ROMBEL KELAS (D-70)
    // ========================================================================
    console.log('\n[FASE 2] Pengujian 8 Rombel Baku SDIT Al-Farih (D-70):');
    const classesRes = await fetch(`${API_BASE}/master-data/classes`);
    const classesData: any = await classesRes.json();
    assert(classesRes.status === 200, 'GET /master-data/classes (Akses Publik Kiosk) mengembalikan HTTP 200');
    assert(classesData.data?.length >= 8, '8 Rombel baku 3A s.d. 6B terdaftar lengkap');
    const class3A = classesData.data?.find((c: any) => c.name === '3A');
    const class4A = classesData.data?.find((c: any) => c.name === '4A');
    assert(!!class3A && !!class4A, 'Rombel 3A dan 4A siap digunakan');

    // Akses Rombel via Endpoint Android Kiosk (GET /students/classes)
    const kioskClassesRes = await fetch(`${API_BASE}/students/classes`);
    const kioskClassesData: any = await kioskClassesRes.json();
    assert(kioskClassesRes.status === 200, 'GET /students/classes (Publik Android Kiosk) mengembalikan HTTP 200');
    assert(kioskClassesData.data?.length >= 8, 'Daftar 8 rombel dapat diakses langsung oleh Android Tablet Kiosk');

    // ========================================================================
    // FASE 3: MANAJEMEN DATA SISWA (D-58, D-51)
    // ========================================================================
    console.log('\n[FASE 3] Pengujian Data Siswa & Validasi Tuple (D-58):');
    const studentId1 = `STD-${Date.now()}-01`;
    const studentName1 = 'Muhammad Rayyan Al-Ghifari';

    // Tambah Siswa Baru
    const createStudentRes = await fetch(`${API_BASE}/master-data/students`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        classGroupId: class3A.id,
        studentId: studentId1,
        fullName: studentName1,
      }),
    });
    const createStudentData: any = await createStudentRes.json();
    assert(createStudentRes.status === 201 || createStudentRes.status === 200, 'Tambah siswa tunggal sukses (D-58 bebas sandi)');
    assert(createStudentData.data?.studentId === studentId1, 'SATU ID permanen siswa terverifikasi cocok');
    const student1Uid = createStudentData.data?.uid;

    // Cek Duplikasi student_id
    const dupStudentRes = await fetch(`${API_BASE}/master-data/students`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        classGroupId: class3A.id,
        studentId: studentId1, // Sama
        fullName: 'Ahmad Duplikat',
      }),
    });
    assert(dupStudentRes.status === 409, 'Duplikasi studentId ditolak tegas HTTP 409 Conflict');

    // Bulk Create Siswa
    const studentId2 = `STD-${Date.now()}-02`;
    const studentId3 = `STD-${Date.now()}-03`;
    const bulkRes = await fetch(`${API_BASE}/master-data/students/bulk`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        students: [
          { classGroupId: class3A.id, studentId: studentId2, fullName: 'Bilal bin Rabah' },
          { classGroupId: class3A.id, studentId: studentId3, fullName: 'Khalid bin Walid' },
        ],
      }),
    });
    const bulkData: any = await bulkRes.json();
    assert(bulkRes.status === 201 || bulkRes.status === 200, 'Impor massal siswa berhasil');
    assert(bulkData.data?.students?.length === 2, '2 siswa massal tersimpan atomik');

    // Salin Roster (D-51) dari 3A ke 4A
    const copyRosterRes = await fetch(`${API_BASE}/master-data/students/copy-roster`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        sourceClassGroupId: class3A.id,
        targetClassGroupId: class4A.id,
      }),
    });
    const copyData: any = await copyRosterRes.json();
    assert(copyRosterRes.status === 200 || copyRosterRes.status === 201, 'Salin roster 3A ke 4A berhasil (D-51)');
    assert(copyData.data?.copiedCount >= 3, 'Siswa berhasil disalin ke rombel tujuan');

    // Pindah Siswa Antar Rombel (Move Students W05)
    const moveRes = await fetch(`${API_BASE}/master-data/students/move`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        studentUids: [bulkData.data?.students[0]?.uid],
        targetClassGroupId: '4B', // Uji resolusi nama kelas '4B'
      }),
    });
    const moveData: any = await moveRes.json();
    assert(moveRes.status === 200 || moveRes.status === 201, 'Pindah siswa massal antar rombel sukses (W05)');
    assert(moveData.data?.movedCount >= 1, 'Siswa berhasil dipindahkan ke rombel tujuan 4B');

    // ========================================================================
    // FASE 4: PENGHAPUSAN BERSYARAT (D-62)
    // ========================================================================
    console.log('\n[FASE 4] Pengujian Kebijakan Penghapusan Bersyarat (D-62):');
    
    // Kondisi 1: Siswa Tanpa Riwayat Ujian -> Hard Delete
    const deleteCleanRes = await fetch(`${API_BASE}/master-data/students/${student1Uid}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    const deleteCleanData: any = await deleteCleanRes.json();
    assert(deleteCleanData.data?.mode === 'HARD_DELETE', 'Siswa tanpa riwayat terhapus fisik (HARD_DELETE)');

    // Kondisi 2: Siswa Dengan Riwayat Ujian -> Wajib Soft Delete
    // 1. Ambil salah satu siswa di 3A
    const list3ARes = await fetch(`${API_BASE}/master-data/students?classGroupId=${class3A.id}`, { headers: authHeaders });
    const list3AData: any = await list3ARes.json();
    const targetStudent = list3AData.data[0];

    // 2. Buat relasi riwayat dummy (exam_attempt) langsung di DB
    const dbClient = await pool.connect();
    // Pastikan subject ada
    const dummySubject = await dbClient.query(`
      INSERT INTO subjects (name, is_active)
      VALUES ('Pendidikan Agama Islam', TRUE)
      ON CONFLICT (name) DO UPDATE SET is_active = TRUE
      RETURNING id
    `);
    const subjectId = dummySubject.rows[0].id;

    // Buat dummy exam
    const dummyExam = await dbClient.query(`
      INSERT INTO exams (title, subject_id, created_by)
      VALUES ('Ujian Simulasi Riwayat', $1, (SELECT id FROM users WHERE role = 'ADMIN' LIMIT 1))
      RETURNING id
    `, [subjectId]);
    const examId = dummyExam.rows[0].id;

    // Buat attempt untuk targetStudent
    await dbClient.query(`
      INSERT INTO exam_attempts (exam_id, student_id, class_group_id, state)
      VALUES ($1, $2, $3, 'SUBMITTED')
      ON CONFLICT DO NOTHING
    `, [examId, targetStudent.uid, class3A.id]);
    dbClient.release();

    // 3. Panggil API Hapus pada siswa yang sudah punya riwayat
    const deleteHistoryRes = await fetch(`${API_BASE}/master-data/students/${targetStudent.uid}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    const deleteHistoryData: any = await deleteHistoryRes.json();
    assert(deleteHistoryData.data?.mode === 'SOFT_DELETE', 'Siswa dengan riwayat ujian dialihkan ke SOFT_DELETE (D-62)');

    // 4. Verifikasi di DB bahwa siswa masih ada tapi is_active = FALSE
    const checkDbStudent = await pool.query('SELECT is_active, deactivated_at FROM students WHERE id = $1', [targetStudent.uid]);
    assert(checkDbStudent.rows[0]?.is_active === false && checkDbStudent.rows[0]?.deactivated_at !== null, 'Integritas arsip akademik siswa tetap utuh di basis data');

    // ========================================================================
    // FASE 5: VERIFIKASI IDENTITAS SISWA & ROSTER ANDROID (D-58, D-73)
    // ========================================================================
    console.log('\n[FASE 5] Pengujian Verifikasi Identitas Siswa & Roster (D-58, D-73):');

    // 1. Roster Publik Kelas 4A
    const rosterRes = await fetch(`${API_BASE}/students/roster/${class4A.id}`);
    const rosterData: any = await rosterRes.json();
    assert(rosterRes.status === 200, 'GET /students/roster/:id mengembalikan daftar roster aktif');
    assert(rosterData.data?.roster?.length > 0, 'Daftar nama siswa muncul untuk dipilih di Android');
    const sampleStudent = rosterData.data?.roster[0];

    // 2. Verifikasi Identitas Tuple Cocok (D-58)
    const studentTestIp = `192.168.10.${Date.now() % 200}`;
    const rateLimitTestIp = `192.168.99.${Date.now() % 200}`;

    const verifySuccessRes = await fetch(`${API_BASE}/students/verify-identity`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': studentTestIp },
      body: JSON.stringify({
        classGroupId: class4A.id,
        studentId: sampleStudent.studentId,
        fullName: sampleStudent.name,
      }),
    });
    const verifySuccessData: any = await verifySuccessRes.json();
    assert(verifySuccessRes.status === 200, 'Verifikasi tuple 3-variabel berhasil (HTTP 200)');
    assert(typeof verifySuccessData.data?.sessionToken === 'string', 'Student session token berhasil diterbitkan untuk CBT Kiosk');

    // 3. Verifikasi Identitas Tuple Salah
    const verifyFailRes = await fetch(`${API_BASE}/students/verify-identity`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': studentTestIp },
      body: JSON.stringify({
        classGroupId: class4A.id,
        studentId: sampleStudent.studentId,
        fullName: 'Nama Salah Total',
      }),
    });
    assert(verifyFailRes.status === 401, 'Tuple identitas tidak cocok ditolak HTTP 401 Unauthorized');

    // 4. Rate Limiting Test (D-73: Maks 5x dalam 60s)
    let rateLimited = false;
    for (let i = 0; i < 6; i++) {
      const rlRes = await fetch(`${API_BASE}/students/verify-identity`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': rateLimitTestIp },
        body: JSON.stringify({
          classGroupId: class4A.id,
          studentId: 'WRONG-ID',
          fullName: 'Testing Rate Limit',
        }),
      });
      if (rlRes.status === 429) {
        rateLimited = true;
        break;
      }
    }
    assert(rateLimited, 'Pembatasan laju verifikasi (D-73) aktif menolak percobaan beruntun (HTTP 429)');

    // ========================================================================
    // FASE 6: PENGATURAN SEKOLAH (W20 — D-61, D-69)
    // ========================================================================
    console.log('\n[FASE 6] Pengujian Pengaturan Sekolah & Jam Sesi (W20 — D-61, D-69):');
    const settingsRes = await fetch(`${API_BASE}/master-data/settings`, { headers: authHeaders });
    const settingsData: any = await settingsRes.json();
    assert(settingsRes.status === 200, 'GET /master-data/settings mengembalikan data singleton');
    assert(settingsData.data?.schoolName === 'SDIT Al-Farih', 'Nama sekolah terverifikasi SDIT Al-Farih (D-61)');

    // Toggle emergency lock
    const updateSettingsRes = await fetch(`${API_BASE}/master-data/settings`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        isManuallyClosed: true,
      }),
    });
    const updateSettingsData: any = await updateSettingsRes.json();
    assert(updateSettingsData.data?.isManuallyClosed === true, 'Penutupan darurat sesi sekolah (D-69) berhasil diaktifkan');

    // Kembalikan ke normal
    await fetch(`${API_BASE}/master-data/settings`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ isManuallyClosed: false }),
    });

    // Uji Endpoint Publik Profil Sekolah (GET /master-data/school-profile per 11_STANDAR_TEKNIS_DAN_DOKUMENTASI)
    const schoolProfileRes = await fetch(`${API_BASE}/master-data/school-profile`);
    const schoolProfileData: any = await schoolProfileRes.json();
    assert(schoolProfileRes.status === 200, 'GET /master-data/school-profile (Akses Publik Tanpa Auth) mengembalikan HTTP 200');
    assert(schoolProfileData.data?.schoolName === 'SDIT Al-Farih', 'Profil publik sekolah valid SDIT Al-Farih (D-61)');

    // ========================================================================
    // FASE 7: JEJAK AUDIT MUTASI MASTER DATA (D-59)
    // ========================================================================
    console.log('\n[FASE 7] Pengujian Jejak Audit Forensik Master Data (D-59):');
    const auditRes = await pool.query(`
      SELECT DISTINCT action 
      FROM audit_logs 
      WHERE action IN (
        'TEACHER_CREATED', 'TEACHER_PASSWORD_RESET', 'STUDENT_CREATED', 'STUDENT_BULK_CREATED', 
        'STUDENTS_MOVED', 'ROSTER_COPIED', 'STUDENT_HARD_DELETED', 'STUDENT_SOFT_DELETED', 'SETTINGS_UPDATED'
      )
    `);
    const recordedActions = auditRes.rows.map((r: any) => r.action);
    assert(recordedActions.includes('TEACHER_CREATED'), 'Aksi TEACHER_CREATED tercatat di audit_logs');
    assert(recordedActions.includes('TEACHER_PASSWORD_RESET'), 'Aksi TEACHER_PASSWORD_RESET tercatat di audit_logs');
    assert(recordedActions.includes('STUDENT_CREATED'), 'Aksi STUDENT_CREATED tercatat di audit_logs');
    assert(recordedActions.includes('STUDENTS_MOVED'), 'Aksi STUDENTS_MOVED tercatat di audit_logs');
    assert(recordedActions.includes('ROSTER_COPIED'), 'Aksi ROSTER_COPIED tercatat di audit_logs');
    assert(recordedActions.includes('STUDENT_HARD_DELETED'), 'Aksi STUDENT_HARD_DELETED tercatat di audit_logs');
    assert(recordedActions.includes('STUDENT_SOFT_DELETED'), 'Aksi STUDENT_SOFT_DELETED tercatat di audit_logs');
    assert(recordedActions.includes('SETTINGS_UPDATED'), 'Aksi SETTINGS_UPDATED tercatat di audit_logs');

    console.log('\n================================================================');
    console.log(`STATUS PENGUJIAN ST5-02: ${passedTests}/${totalTests} PASS (${Math.round((passedTests / totalTests) * 100)}%)`);
    console.log('================================================================\n');

  } catch (err: any) {
    console.error('Error saat eksekusi verifikasi master data:', err.message);
  } finally {
    await pool.end();
  }
}

runMasterDataVerification();
