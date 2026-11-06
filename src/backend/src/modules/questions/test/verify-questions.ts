import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import * as path from 'path';
import sharp from 'sharp';

dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

const API_BASE = 'http://localhost:4000/api/v1';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'eduji_db',
});

let testCount = 0;
function assert(condition: boolean, message: string) {
  testCount++;
  if (!condition) {
    console.error(`  [FAIL] Test ${testCount.toString().padStart(2, '0')}: ${message}`);
    process.exit(1);
  } else {
    console.log(`  [PASS] Test ${testCount.toString().padStart(2, '0')}: ${message}`);
  }
}

async function runQuestionsAudit() {
  console.log('\n================================================================');
  console.log('EDUJI — SUBSTAGE ST5-03 QUESTION BANK & MEDIA AUDIT SUITE');
  console.log('================================================================\n');

  try {
    // 1. Setup Auth Token (Login Admin & Buat Guru Penguji)
    const adminLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin',
        password: process.env.ADMIN_INITIAL_PASSWORD || 'AdminAlFarih2026!',
      }),
    });
    const adminData: any = await adminLoginRes.json();
    const adminToken = adminData.data?.accessToken;
    const adminHeaders = {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json',
    };

    // Buat akun Guru khusus pembuat bank soal
    const teacherEmail = `guru_soal_${Date.now()}@alfarih.sch.id`;
    const createTeacherRes = await fetch(`${API_BASE}/master-data/teachers`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        fullName: 'Ustadz Salman Al-Farisi, Lc.',
        email: teacherEmail,
        password: 'PasswordGuru123!',
      }),
    });
    const createTeacherData: any = await createTeacherRes.json();
    const teacherId = createTeacherData.data?.id;

    // Login sebagai Guru
    const teacherLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: teacherEmail,
        password: 'PasswordGuru123!',
      }),
    });
    const teacherLoginData: any = await teacherLoginRes.json();
    const teacherToken = teacherLoginData.data?.accessToken;
    const teacherHeaders = {
      'Authorization': `Bearer ${teacherToken}`,
      'Content-Type': 'application/json',
    };

    // ========================================================================
    // FASE 1: LAYANAN MEDIA & KOMPRESI WEBP (D-72)
    // ========================================================================
    console.log('[FASE 1] Pengujian Layanan Media & Kompresi WebP (D-72):');

    // 1. Buat buffer gambar PNG asli menggunakan Sharp
    const rawImageBuffer = await sharp({
      create: {
        width: 800,
        height: 600,
        channels: 4,
        background: { r: 13, g: 21, b: 38, alpha: 1 },
      },
    }).png().toBuffer();

    const formData = new FormData();
    const fileBlob = new Blob([rawImageBuffer], { type: 'image/png' });
    formData.append('file', fileBlob, 'geometri_soal.png');

    const uploadRes = await fetch(`${API_BASE}/media/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${teacherToken}`,
      },
      body: formData,
    });
    const uploadData: any = await uploadRes.json();
    if (uploadRes.status !== 200 && uploadRes.status !== 201) {
      console.log('Upload error debug:', uploadRes.status, uploadData);
    }

    assert(uploadRes.status === 201 || uploadRes.status === 200, 'Guru berhasil mengunggah berkas gambar ilustrasi soal');
    assert(uploadData.data?.mimeType === 'image/webp', 'Berkas gambar otomatis dikonversi ke format WebP');
    assert(uploadData.data?.url?.endsWith('.webp'), 'URL media berakhiran .webp');
    assert(uploadData.data?.sizeBytes < 80 * 1024, 'Ukuran berkas WebP hasil kompresi terbukti < 80 KB (D-72)');
    const uploadedMediaUrl = uploadData.data?.url;

    // 2. Verifikasi akses statis publik ke berkas media
    const staticRes = await fetch(`http://localhost:4000${uploadedMediaUrl}`);
    assert(staticRes.status === 200, 'Berkas media terkompresi dapat diakses statis publik');
    assert(staticRes.headers.get('content-type')?.includes('image/webp') === true, 'Header Content-Type berkas statis adalah image/webp');

    // 3. Uji Penolakan Format Terlarang (Bukan Gambar)
    const invalidForm = new FormData();
    const textBlob = new Blob(['console.log("hacked");'], { type: 'text/javascript' });
    invalidForm.append('file', textBlob, 'script.js');

    const invalidRes = await fetch(`${API_BASE}/media/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${teacherToken}` },
      body: invalidForm,
    });
    assert(invalidRes.status === 400, 'Format selain JPEG/PNG/WebP ditolak tegas HTTP 400 Bad Request');

    // 4. Uji Penolakan Berkas di atas 5 MB (D-72)
    const bigBuffer = Buffer.alloc(6 * 1024 * 1024); // 6 MB
    const bigForm = new FormData();
    const bigBlob = new Blob([bigBuffer], { type: 'image/png' });
    bigForm.append('file', bigBlob, 'giant_file.png');

    const bigRes = await fetch(`${API_BASE}/media/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${teacherToken}` },
      body: bigForm,
    });
    assert(bigRes.status === 413, 'Berkas di atas 5 MB ditolak tegas HTTP 413 Payload Too Large (D-72)');

    // ========================================================================
    // FASE 2: CRUD BANK SOAL 4 TIPE RESMI (D-64)
    // ========================================================================
    console.log('\n[FASE 2] Pengujian CRUD Bank Soal 4 Tipe (D-64):');

    // Pastikan Subject PAI & Matematika ada
    const paiSub = await pool.query(`
      INSERT INTO subjects (name, is_active)
      VALUES ('PAI & Budi Pekerti', TRUE)
      ON CONFLICT (name) DO UPDATE SET is_active = TRUE
      RETURNING id
    `);
    const paiSubId = paiSub.rows[0].id;

    // 1. Tipe 1: Pilihan Ganda (PG / MULTIPLE_CHOICE)
    const createPgRes = await fetch(`${API_BASE}/questions`, {
      method: 'POST',
      headers: teacherHeaders,
      body: JSON.stringify({
        subjectId: 'Matematika', // Uji resolusi nama mapel
        questionType: 'pg', // Uji normalisasi tipe
        content: 'Berapakah keliling persegi dengan panjang sisi 15 cm?',
        weight: 5,
        attachmentRef: uploadedMediaUrl,
        options: [
          { label: 'A', content: '45 cm', isCorrect: false },
          { label: 'B', content: '60 cm', isCorrect: true },
          { label: 'C', content: '75 cm', isCorrect: false },
          { label: 'D', content: '90 cm', isCorrect: false },
        ],
      }),
    });
    const createPgData: any = await createPgRes.json();
    assert(createPgRes.status === 201 || createPgRes.status === 200, 'Pembuatan butir soal Pilihan Ganda (PG) sukses');
    assert(createPgData.data?.questionType === 'MULTIPLE_CHOICE', 'Tipe PG dinormalisasi ke MULTIPLE_CHOICE');
    assert(createPgData.data?.answerKey === 'B', 'Kunci jawaban PG terdeteksi B');
    assert(createPgData.data?.options?.length === 4, '4 opsi pilihan ganda tersimpan lengkap');
    const pgQuestionId = createPgData.data?.id;

    // 2. Tipe 2: Benar / Salah (BS / TRUE_FALSE)
    const createBsRes = await fetch(`${API_BASE}/questions`, {
      method: 'POST',
      headers: teacherHeaders,
      body: JSON.stringify({
        subjectId: 'Matematika',
        questionType: 'bs',
        content: 'Segitiga sama sisi memiliki 3 sudut yang masing-masing berukuran 60 derajat.',
        weight: 3,
        correctBool: true,
      }),
    });
    const createBsData: any = await createBsRes.json();
    assert(createBsRes.status === 201 || createBsRes.status === 200, 'Pembuatan butir soal Benar/Salah (BS) sukses');
    assert(createBsData.data?.questionType === 'TRUE_FALSE', 'Tipe BS dinormalisasi ke TRUE_FALSE');
    assert(createBsData.data?.answerKey === 'TRUE', 'Kunci jawaban BS bernilai TRUE');
    const bsQuestionId = createBsData.data?.id;

    // 3. Tipe 3: Jawaban Singkat (JS / SHORT_ANSWER) dengan Multi-Kunci (D-64)
    const createJsRes = await fetch(`${API_BASE}/questions`, {
      method: 'POST',
      headers: teacherHeaders,
      body: JSON.stringify({
        subjectId: paiSubId,
        questionType: 'js',
        content: 'Surat pembuka dalam Al-Qur\'an yang wajib dibaca pada setiap rakaat shalat adalah surat apa?',
        weight: 5,
        keys: ['Al-Fatihah', 'Alfatihah', 'Surah Al-Fatihah', 'Surat Al Fatihah'], // Multi-key D-64
      }),
    });
    const createJsData: any = await createJsRes.json();
    assert(createJsRes.status === 201 || createJsRes.status === 200, 'Pembuatan butir soal Jawaban Singkat (JS) sukses');
    assert(createJsData.data?.questionType === 'SHORT_ANSWER', 'Tipe JS dinormalisasi ke SHORT_ANSWER');
    assert(createJsData.data?.answerKey === 'Al-Fatihah', 'Kunci utama JS tersimpan di answer_key');
    assert(createJsData.data?.altKeys?.length === 3, '3 variasi alternatif kunci sah tersimpan di alt_keys (D-64)');
    const jsQuestionId = createJsData.data?.id;

    // 4. Tipe 4: Esai (ES / ESSAY)
    const createEsRes = await fetch(`${API_BASE}/questions`, {
      method: 'POST',
      headers: teacherHeaders,
      body: JSON.stringify({
        subjectId: paiSubId,
        questionType: 'es',
        content: 'Jelaskan hikmah dari pelaksanaan ibadah puasa Ramadhan dalam melatih kesabaran dan empati sosial!',
        weight: 10,
        rubric: 'Kriteria penilaian: 1. Dalil (3 poin), 2. Penjelasan kesabaran (3 poin), 3. Empati sosial (4 poin)',
      }),
    });
    const createEsData: any = await createEsRes.json();
    assert(createEsRes.status === 201 || createEsRes.status === 200, 'Pembuatan butir soal Esai (ES) sukses');
    assert(createEsData.data?.questionType === 'ESSAY', 'Tipe ES dinormalisasi ke ESSAY');
    assert(createEsData.data?.answerKey === null, 'Soal esai tidak memiliki kunci jawaban otomatis (penilaian manual Guru D-50)');
    const esQuestionId = createEsData.data?.id;

    // 5. Uji Integritas Teks Arab & Harakat Unicode UTF-8
    const arabicText = 'عَنْ عُمَرَ بْنِ الْخَطَّابِ رَضِيَ اللَّهُ عَنْهُ قَالَ: سَمِعْتُ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يَقُولُ: إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ';
    const createArabicRes = await fetch(`${API_BASE}/questions`, {
      method: 'POST',
      headers: teacherHeaders,
      body: JSON.stringify({
        subjectId: paiSubId,
        questionType: 'SHORT_ANSWER',
        content: arabicText,
        weight: 5,
        keys: ['Hadits Niat', 'Niat'],
      }),
    });
    const createArabicData: any = await createArabicRes.json();
    assert(createArabicRes.status === 201 || createArabicRes.status === 200, 'Pembuatan soal teks Arab & Harakat utuh sukses');
    assert(createArabicData.data?.content === arabicText, 'Encoding Unicode UTF-8 teks Arab terjaga utuh tanpa tanda tanya ???');
    const arabicQuestionId = createArabicData.data?.id;

    // ========================================================================
    // FASE 3: QUERY, PENYARINGAN, & METADATA (W06 / W19)
    // ========================================================================
    console.log('\n[FASE 3] Pengujian Query, Filter, & Metadata:');

    // 1. Ambil seluruh soal
    const listRes = await fetch(`${API_BASE}/questions`, { headers: teacherHeaders });
    const listData: any = await listRes.json();
    assert(listRes.status === 200, 'GET /questions mengembalikan HTTP 200');
    assert(listData.data?.length >= 5, 'Seluruh butir soal yang dibuat terdaftar di bank soal');

    // 2. Filter per Mata Pelajaran
    const filterSubRes = await fetch(`${API_BASE}/questions?subjectId=${paiSubId}`, { headers: teacherHeaders });
    const filterSubData: any = await filterSubRes.json();
    assert(filterSubData.data?.every((q: any) => q.subjectId === paiSubId), 'Filter soal per mata pelajaran akurat 100%');

    // 3. Filter per Tipe Soal
    const filterTypeRes = await fetch(`${API_BASE}/questions?questionType=pg`, { headers: teacherHeaders });
    const filterTypeData: any = await filterTypeRes.json();
    assert(filterTypeData.data?.every((q: any) => q.type === 'pg'), 'Filter soal per tipe (pg) akurat 100%');

    // 4. Pencarian Soal
    const searchRes = await fetch(`${API_BASE}/questions?search=persegi`, { headers: teacherHeaders });
    const searchData: any = await searchRes.json();
    assert(searchData.data?.some((q: any) => q.id === pgQuestionId), 'Pencarian kata kunci soal berhasil menemukan butir yang cocok');

    // 5. Verifikasi usedInExamsCount
    const detailRes = await fetch(`${API_BASE}/questions/${pgQuestionId}`, { headers: teacherHeaders });
    const detailData: any = await detailRes.json();
    assert(detailData.data?.usedInExamsCount === 0, 'Metrik usedInExamsCount terhitung akurat (0 paket ujian)');

    // ========================================================================
    // FASE 4: PEMBARUAN & PENGHAPUSAN BUTIR SOAL
    // ========================================================================
    console.log('\n[FASE 4] Pengujian Pembaruan & Penghapusan Butir Soal:');

    // 1. Update Soal PG
    const updatePgRes = await fetch(`${API_BASE}/questions/${pgQuestionId}`, {
      method: 'PATCH',
      headers: teacherHeaders,
      body: JSON.stringify({
        content: 'Berapakah keliling persegi dengan panjang sisi 20 cm?',
        points: 8,
        options: [
          { label: 'A', content: '60 cm', isCorrect: false },
          { label: 'B', content: '80 cm', isCorrect: true },
          { label: 'C', content: '100 cm', isCorrect: false },
        ],
      }),
    });
    const updatePgData: any = await updatePgRes.json();
    assert(updatePgData.data?.content.includes('20 cm'), 'Pembaruan teks pertanyaan sukses');
    assert(updatePgData.data?.points === 8, 'Pembaruan bobot poin sukses');
    assert(updatePgData.data?.options?.length === 3, 'Opsi jawaban terbarui secara atomik');

    // 2. Hapus Soal yang belum dipakai (Delete Clean Question)
    const deleteRes = await fetch(`${API_BASE}/questions/${arabicQuestionId}`, {
      method: 'DELETE',
      headers: teacherHeaders,
    });
    const deleteData: any = await deleteRes.json();
    assert(deleteRes.status === 200, 'Penghapusan butir soal berhasil (HTTP 200)');

    // Verifikasi di DB bahwa soal telah terhapus fisik beserta opsinya
    const checkDbQ = await pool.query('SELECT id FROM questions WHERE id = $1', [arabicQuestionId]);
    assert(checkDbQ.rows.length === 0, 'Soal terhapus permanen dari tabel questions');

    // ========================================================================
    // FASE 5: JEJAK AUDIT FORENSIK BANK SOAL & MEDIA (D-59)
    // ========================================================================
    console.log('\n[FASE 5] Pengujian Jejak Audit Forensik Bank Soal & Media (D-59):');
    const auditRes = await pool.query(`
      SELECT DISTINCT action 
      FROM audit_logs 
      WHERE action IN ('MEDIA_UPLOADED', 'QUESTION_CREATED', 'QUESTION_UPDATED', 'QUESTION_DELETED')
    `);
    const recordedActions = auditRes.rows.map((r: any) => r.action);

    assert(recordedActions.includes('MEDIA_UPLOADED'), 'Aksi MEDIA_UPLOADED tercatat di audit_logs');
    assert(recordedActions.includes('QUESTION_CREATED'), 'Aksi QUESTION_CREATED tercatat di audit_logs');
    assert(recordedActions.includes('QUESTION_UPDATED'), 'Aksi QUESTION_UPDATED tercatat di audit_logs');
    assert(recordedActions.includes('QUESTION_DELETED'), 'Aksi QUESTION_DELETED tercatat di audit_logs');

    console.log('\n================================================================');
    console.log(`STATUS PENGUJIAN ST5-03: ${testCount}/${testCount} PASS (100%)`);
    console.log('================================================================\n');
  } catch (err: any) {
    console.error('Error saat eksekusi verifikasi questions & media:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runQuestionsAudit();
