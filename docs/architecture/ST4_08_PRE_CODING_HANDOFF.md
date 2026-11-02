# ST4-08 — Dokumen Persiapan & Panduan Handoff Implementasi API Pengerjaan Siswa, Autosave Idempoten, dan Penanganan Keterlambatan LATE (D-13, D-33, D-63)

**Tujuan Dokumen:** Memberikan spesifikasi teknis presisi, aturan arsitektur yang telah dikunci (*locked decisions*), kontrak API, struktur DTO, dan panduan langkah demi langkah bagi pelaksana koding untuk mengeksekusi tiket **ST4-08 (API Pengerjaan Ujian Siswa, Pengalihan Sesi Multi-Perangkat F-01, Prefetch Media F-02, Autosave Idempoten F-03, Penanganan LATE D-33/D-63, dan Auto-Scoring Butir Objektif D-54/D-64)**.  
**Tanggal Penyusunan:** 2026-11-02  
**Branch Kerja:** `stage4/st4-08-student-exam-taking`  
**Commit Acuan (HEAD):** `dc7df0f` (ST4-07 Checkpoint Dokumentasi & Audit)  
**Status Kesiapan:** **READY FOR IMPLEMENTATION (SIAP DIKERJAKAN)**  

---

## A. Ringkasan Fondasi dari ST4-01 s.d. ST4-07

Pelaksana koding bekerja di atas fondasi yang telah diverifikasi secara fisik dan empiris:
1. **Database Aktif:** PostgreSQL 16 (`eduji_db`) pada `127.0.0.1:5432` dengan 18 tabel DDL lengkap (ST4-01).
2. **Tabel Domain Terpasang:**
   - `exam_attempts`: Memuat `active_device_session_id`, `attempt_number`, `state`, `arrival_status`, `provisional_score`, `grading_state`, dan composite foreign keys.
   - `answers`: Memuat `revision_number`, `device_session_id`, `arrival_status`, `auto_score`, `review_state`, `received_at`, dan `client_recorded_at`.
   - `idempotency_keys`: Tabel logged ACID yang memuat `(attempt_id, scope, key)`, `request_hash`, `status`, `response_code`, dan `response_body` (F-03).
3. **Modul & Service Pendukung Siap Pakai:**
   - `StudentAuthGuard` (ST4-04): Memverifikasi JWT identitas siswa SD tanpa kata sandi (`request.student`).
   - `ExamAccessService.evaluateAccess()` (ST4-07): Mesin evaluasi 4-variabel (`D-46`) siap dipanggil sebelum memulai atau menyambung ujian.
   - `OperationalSessionService` (ST4-07): Penyedia status sesi operasional global sekolah.

---

## B. Batasan & Prinsip Wajib Pemilik Proyek (Locked Decisions)

### 1. Perlindungan Mutlak Rahasia Soal & Kunci Jawaban (`D-47`, `D-64`, `API_DESIGN.md` §3.2)
- Saat mengembalikan daftar soal kepada siswa (pada `start` maupun `resume`), backend **DILARANG KERAS** menyertakan atribut:
  - `answer_key`
  - `alt_keys`
  - `is_correct` (pada opsi pilihan ganda)
  - `weight` dan `weight_override`
- Siswa hanya berhak menerima: `id`, `display_order`, `question_type`, `content`, `attachment_ref`, `server_revision` (revisi jawaban saat ini di server), `current_answer` (jika sudah tersimpan), dan `options` (tanpa flag benar).

### 2. Transisi Multi-Perangkat & Penolakan Mutasi Usang (`F-01`)
- Jika tablet siswa (Tablet A) mati atau kehabisan baterai, siswa dapat berpindah ke tablet cadangan (Tablet B) dan melakukan aksi `resume`.
- Backend mencatat `active_device_session_id = B` dan menerbitkan `attempt_token` baru yang terikat pada Device B.
- Jika Tablet A menyala kembali dan mencoba mengirimkan autosave dengan `device_session_id = A`:
  - Backend membandingkan `dto.device_session_id !== attempt.active_device_session_id`.
  - Backend **wajib menolak mutasi dari Tablet A dengan HTTP 409 Conflict (`STALE_DEVICE_MUTATION`)**. Hal ini mencegah penimpaan data usang (*split-brain / stale writes*) antar-perangkat.

### 3. Manifes Media Prefetch (`F-02`)
- Endpoint `start` dan `resume` mengembalikan array `media_assets` yang memuat seluruh berkas gambar (`attachment_ref`) pada ujian tersebut beserta hash SHA-256 dan ukuran byte (`size_bytes`).
- Format respons:
  ```json
  "media_assets": [
    {
      "id": "asset_img_01",
      "url": "/uploads/exams/sample.png",
      "checksum_sha256": "...",
      "size_bytes": 145200,
      "mime_type": "image/png"
    }
  ]
  ```

### 4. Idempotensi Transaksional & Deteksi Mismatch (`F-03`, `D-13`)
- Setiap request autosave dan submit **wajib** menyertakan header `Idempotency-Key: <UUID>`.
- Server menghitung `request_hash = SHA256(JSON.stringify(request_body))` dan memeriksa tabel logged `idempotency_keys` untuk tuple `(attempt_id, scope, key)`:
  1. Jika kunci ditemukan dengan `request_hash` yang **sama** dan `status == 'COMPLETED'`:
     - Kembalikan langsung `response_body` yang tersimpan tanpa mengeksekusi ulang operasi database.
  2. Jika kunci ditemukan tetapi `request_hash` **berbeda**:
     - Tolak keras dengan **HTTP 422 Unprocessable Entity (`IDEMPOTENCY_KEY_PAYLOAD_MISMATCH`)**.
  3. Seluruh mutasi pengerjaan dan pencatatan idempotensi dieksekusi dalam satu transaksi atomik database (`BEGIN ... COMMIT`) agar kebal terhadap crash server mendadak.

### 5. Penanganan Keterlambatan LATE (`D-33`, `D-63`)
- Jika pengumpulan ujian (`submit`) atau autosave tiba saat status akses kelas telah `ACCESS_CLOSED` / `COMPLETED` atau sesi operasional sekolah telah lewat `lock_time` / ditutup manual:
  1. **Server tidak pernah menolak payload siswa** (`D-33`).
  2. Server menandai `arrival_status = 'LATE'`, `has_late_answers = true`, dan mencatat `received_at = NOW()`.
  3. Lembar jawaban tetap diproses ke antrean penilaian Guru (`D-50`, `D-63`). Admin dilarang mengubah status keterlambatan atau menilai jawaban siswa.

### 6. Auto-Scoring Butir Objektif & Nilai Sementara (`D-47`, `D-54`, `D-64`)
- Saat ujian dikumpulkan (`submit`), backend melakukan penilaian otomatis instan terhadap butir soal objektif:
  - `MULTIPLE_CHOICE`: Mencocokkan `answer_value` dengan `answer_key`. Jika cocok, nilai = bobot butir soal.
  - `TRUE_FALSE`: Mencocokkan `answer_value` (`'TRUE'` / `'FALSE'`) dengan `answer_key`.
  - `SHORT_ANSWER` (`D-64`):
    - Normalisasi jawaban siswa: `trim().toLowerCase().replace(/\s+/g, ' ')`.
    - Cocokkan dengan `answer_key` yang telah dinormalisasi ATAU salah satu entri di array `alt_keys` yang telah dinormalisasi. Jika cocok, nilai = bobot butir soal.
  - `ESSAY`: Tidak dinilai otomatis (`auto_score = 0`, `review_state = 'NEEDS_REVIEW'`).
- Total nilai objektif disimpan ke dalam kolom `exam_attempts.provisional_score` (`D-54`).
- Nilai ini berstatus sementara dan terpisah mutlak dari nilai akhir resmi Guru (`final_score`).

---

## C. Kontrak Spesifikasi REST API ST4-08

Prefix global: `/api/v1/student-exam`

### 1. Mulai Ujian Baru (`POST /api/v1/student-exam/exams/:id/start`)
- **Autentikasi:** Siswa (`StudentAuthGuard`, header `Authorization: Bearer <identity_token>`).
- **Body:**
  ```json
  {
    "device_session_id": "b1c2d3e4-0000-0000-0000-000000000002"
  }
  ```
- **Logika Eksekusi:**
  1. Panggil `ExamAccessService.evaluateAccess({ student_id: req.student.sub, exam_id: param.id })`.
  2. Jika `allowed == false`: Tolak dengan HTTP 403 Forbidden menyertakan kode `reason` (mis. `OPERATIONAL_SESSION_CLOSED`, `EXAM_CLASS_NOT_OPEN`, dll.).
  3. Jika `action !== 'START_FIRST_ATTEMPT' && action !== 'START_REMEDIAL'`: Tolak HTTP 400 (`Gunakan endpoint resume jika attempt sedang berjalan`).
  4. Buat rekaman `exam_attempts`:
     - `exam_id`: ID Ujian
     - `student_id`: `req.student.student_uid`
     - `class_group_id`: `req.student.class_group_id`
     - `attempt_number`: Nilai dari evaluasi akses (`1` atau remedial `2+`)
     - `remedial_grant_id`: Nilai dari evaluasi akses (jika remedial)
     - `active_device_session_id`: `dto.device_session_id`
     - `state`: `'IN_PROGRESS'`
  5. Terbitkan `attempt_token` (JWT bertipe `attempt`, memuat `sub: attempt.id, attempt_id, student_id, exam_id, device_session_id, role: 'STUDENT'`).
  6. Kembalikan daftar soal terurut (`display_order`) dengan **seluruh kunci & bobot dihapus**, serta manifes `media_assets`.

---

### 2. Sambung Pengerjaan Ujian (`POST /api/v1/student-exam/attempts/:id/resume`)
- **Autentikasi:** Siswa (`StudentAuthGuard`, header `Authorization: Bearer <identity_token>`).
- **Body:**
  ```json
  {
    "device_session_id": "c2d3e4f5-0000-0000-0000-000000000003"
  }
  ```
- **Logika Eksekusi:**
  1. Cari attempt berdasarkan `:id`. Pastikan milik siswa yang bersangkutan (`student_id == req.student.sub`).
  2. Pastikan `state === 'IN_PROGRESS'`. Jika sudah `SUBMITTED`, tolak HTTP 400.
  3. Lakukan pengalihan sesi perangkat (*Device Transition* `F-01`):
     - Update `active_device_session_id = dto.device_session_id`.
  4. Terbitkan `attempt_token` baru terikat ke perangkat baru.
  5. Ambil butir soal beserta jawaban yang sudah tersimpan di server (`current_answer`) dan nomor revisi terkini (`server_revision`). Kunci jawaban tetap dibersihkan 100%.

---

### 3. Autosave Jawaban Parsial (`PUT /api/v1/student-exam/attempts/:id/answers`)
- **Autentikasi:** Siswa (`AttemptAuthGuard`, header `Authorization: Bearer <attempt_token>`).
- **Header Wajib:** `Idempotency-Key: <UUID>`
- **Body:**
  ```json
  {
    "device_session_id": "b1c2d3e4-0000-0000-0000-000000000002",
    "answers": [
      {
        "question_id": "uuid-soal-1",
        "answer_value": "opt_2",
        "base_revision": 0,
        "local_mutation_seq": 1,
        "client_recorded_at": "2026-11-02T13:45:00.000Z"
      }
    ]
  }
  ```
- **Logika Eksekusi:**
  1. Cek idempotensi `(attempt_id, 'AUTOSAVE_ANSWERS', key)`:
     - Hash sama & COMPLETED $\rightarrow$ langsung kembalikan respons tersimpan.
     - Hash beda $\rightarrow$ tolak HTTP 422 `IDEMPOTENCY_KEY_PAYLOAD_MISMATCH`.
  2. Kunci attempt (`FOR UPDATE`):
     - Pastikan `state === 'IN_PROGRESS'`.
     - Validasi perangkat: Jika `dto.device_session_id !== attempt.active_device_session_id`, tolak **HTTP 409 Conflict (`STALE_DEVICE_MUTATION`)**.
  3. Untuk setiap butir jawaban:
     - Cari rekaman di tabel `answers` untuk `(exam_attempt_id, question_id)`.
     - Jika ditemukan dan `base_revision == current_server_revision`:
       Update `answer_value = item.answer_value`, `revision_number = current_server_revision + 1`, `client_recorded_at = item.client_recorded_at`, `received_at = NOW()`.
     - Jika belum ada:
       Insert ke `answers` dengan `revision_number = 1`.
     - Jika `base_revision < current_server_revision`:
       Abaikan (karena server sudah memiliki revisi yang lebih baru).
  4. Simpan status idempotensi `COMPLETED` dan kembalikan `{ synced_count, updated_revisions }`.

---

### 4. Pengumpulan Final Ujian (`POST /api/v1/student-exam/attempts/:id/submit`)
- **Autentikasi:** Siswa (`AttemptAuthGuard`, header `Authorization: Bearer <attempt_token>`).
- **Header Wajib:** `Idempotency-Key: <UUID>`
- **Body:** Opsional (bisa array jawaban terakhir atau kosong `{}`).
- **Logika Eksekusi:**
  1. Cek idempotensi `(attempt_id, 'SUBMIT_ATTEMPT', key)` $\rightarrow$ jika sudah pernah diproses identik, kembalikan respons tersimpan (200 OK idempoten).
  2. Kunci attempt (`FOR UPDATE`):
     - Jika attempt sudah berstatus `'SUBMITTED'`, kembalikan status saat ini tanpa error.
  3. Evaluasi keterlambatan (`D-33`, `D-63`):
     - Ambil status `exam_class_accesses` dan `operational_sessions`.
     - Jika status kelas `ACCESS_CLOSED` / `COMPLETED` atau jam sekolah telah lewat `lock_time` / ditutup manual:
       `arrivalStatus = 'LATE'`, `hasLateAnswers = true`.
     - Jika masih dalam batas waktu operasional:
       `arrivalStatus = 'ON_TIME'`.
  4. Auto-Scoring Butir Objektif:
     - Hitung skor PG, Benar/Salah, dan Isian Singkat multi-kunci `alt_keys` (`D-64`).
     - Hitung `provisional_score` (`D-54`).
     - Tentukan `grading_state`: Jika ada butir esai $\rightarrow$ `'NEEDS_REVIEW'`; jika semua objektif $\rightarrow$ `'NEEDS_REVIEW'` / `'AUTO_GRADED'`.
  5. Update attempt:
     - `state = 'SUBMITTED'`, `submitted_at = NOW()`, `received_at = NOW()`, `arrival_status = arrivalStatus`, `provisional_score = provisionalScore`.
  6. Simpan idempotensi `COMPLETED` dan kembalikan respon final submission.

---

## D. Struktur Berkas yang Direkomendasikan

```
backend/src/modules/student-exam/
├── dto/
│   ├── start-attempt.dto.ts
│   ├── resume-attempt.dto.ts
│   ├── autosave-answers.dto.ts
│   └── submit-attempt.dto.ts
├── guards/
│   └── attempt-auth.guard.ts
├── decorators/
│   └── current-attempt.decorator.ts
├── student-exam.controller.ts
├── student-exam.service.ts
├── student-exam.module.ts
└── student-exam.service.spec.ts
```

Berkas pengujian integrasi E2E:
`backend/test/student-exam-taking.e2e-spec.ts`

---

## E. Rencana Pengujian Otomatis

1. **Unit Tests (`student-exam.service.spec.ts`):**
   - Sanitasi payload soal: pembuktian `answer_key`, `alt_keys`, dan bobot terhapus mutlak.
   - Deteksi payload mismatch pada idempotensi (HTTP 422).
   - Penolakan mutasi sesi usang (`STALE_DEVICE_MUTATION` $\rightarrow$ HTTP 409).
   - Auto-scoring isian singkat `SHORT_ANSWER` dengan variasi multi-kunci normalisasi `alt_keys` (`D-64`).
   - Penetapan `arrival_status = 'LATE'` saat pengerjaan tiba di luar jam operasional.

2. **E2E Integration Tests (`test/student-exam-taking.e2e-spec.ts`):**
   - Alur Lengkap: Verifikasi identitas $\rightarrow$ Mulai Ujian $\rightarrow$ Verifikasi tidak ada kunci bocor $\rightarrow$ Autosave berkala $\rightarrow$ Pengalihan perangkat Tablet A ke Tablet B $\rightarrow$ Penolakan Tablet A usang (409) $\rightarrow$ Pengumpulan Ujian $\rightarrow$ Verifikasi `provisional_score` dan status pengerjaan di database PostgreSQL 16 fisik.
   - Uji Idempotensi: Pengiriman ulang submit dengan `Idempotency-Key` sama mengembalikan respons 200 OK identik tanpa scoring ganda.
   - Uji Keterlambatan LATE: Admin menutup akses ujian saat siswa sedang mengerjakan $\rightarrow$ Siswa mengumpulkan ujian $\rightarrow$ Diterima server dengan status `LATE` (`D-33`, `D-63`).
