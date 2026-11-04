# SPESIFIKASI KONTRAK API RESMI: TIKET ST4-12
## Web Portal Guru & Modul Penilaian (REST API NestJS — EdUji)

> **Dokumen Identifikasi:** `docs/architecture/ST4_12_API_CONTRACT.md`  
> **Status:** DEFINITIF & DIBEKUKAN (Fase 1 Pre-Coding Specification)  
> **Tanggal Penyusunan:** 3 November 2026  
> **Target Tiket:** `ST4-12` (Web Portal Guru & Modul Penilaian)  
> **Basis Teknologi Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Lucide React  
> **Basis Backend:** REST API NestJS (`/api/v1/`), PostgreSQL 16 (`eduji_db`)  
> **Dokumen Terkait:** `docs/DECISION_LOG.md` (D-50, D-63, D-65, D-70, D-71), `docs/PRD.md`, `docs/APP_FLOW.md`  
> **Total Endpoint Terdaftar:** 37 Endpoint Eksisting + 3 Endpoint Pelengkap ST4-12 (Total 40 Endpoint)

---

## DAFTAR ISI
1. [Prinsip Arsitektur & Kepatuhan RBAC Guru (D-50, D-63, D-71)](#1-prinsip-arsitektur--kepatuhan-rbac-guru-d-50-d-63-d-71)
2. [Format Envelope & Penanganan Galat Standar](#2-format-envelope--penanganan-galat-standar)
3. [Manajemen Sesi, JWT In-Memory, dan Single-Flight Mutex Refresh](#3-manajemen-sesi-jwt-in-memory-dan-single-flight-mutex-refresh)
4. [Zona Waktu WITA Asia/Makassar & Penanganan Keterlambatan D-63](#4-zona-waktu-wita-asiamakassar--penanganan-keterlambatan-d-63)
5. [Spesifikasi Rinci 40 Endpoint Portal Guru & Penilaian](#5-spesifikasi-rinci-40-endpoint-portal-guru--penilaian)
   - [5.1 Modul Autentikasi Staf Guru (`/auth`)](#51-modul-autentikasi-staf-guru-auth)
   - [5.2 Modul Master Data Read-Only (`/classes`, `/subjects`, `/school-profile`, `/operational-session`, `/admin/students`)](#52-modul-master-data-read-only)
   - [5.3 Modul Bank Soal & Butir Ujian (`/questions`)](#53-modul-bank-soal--butir-ujian-questions)
   - [5.4 Modul Wadah Ujian & Perakitan Soal (`/exams`)](#54-modul-wadah-ujian--perakitan-soal-exams)
   - [5.5 Modul Asosiasi Akses Rombel Kelas (`/exam-access`)](#55-modul-asosiasi-akses-rombel-kelas-exam-access)
   - [5.6 Modul Penilaian, Koreksi Esai, & Publikasi Nilai (`/teacher/grading`, `/teacher/publish`)](#56-modul-penilaian-koreksi-esai--publikasi-nilai)
   - [5.7 Modul Manajemen Izin Remedial Siswa (`/remedial-grants`)](#57-modul-manajemen-izin-remedial-siswa-remedial-grants)
   - [5.8 Modul Pengawasan Keamanan Ujian Siswa (`/security-events`)](#58-modul-pengawasan-keamanan-ujian-siswa-security-events)
   - [5.9 Modul Unggah Media Gambar Soal (`/media/upload` — D-37)](#59-modul-unggah-media-gambar-soal-mediaupload--d-37)
   - [5.10 Modul Ekspor Laporan Nilai Excel Bersih (`/export/exams/:id/grades` — D-65)](#510-modul-ekspor-laporan-nilai-excel-bersih-exportexamsidgrades--d-65)
   - [5.11 Modul Pemantauan Percobaan Read-Only Admin (`/exams/:id/monitoring` — D-71)](#511-modul-pemantauan-percobaan-read-only-admin-examsidmonitoring--d-71)
6. [Matriks Penyelarasan Jalur API Frontend vs Backend](#6-matriks-penyelarasan-jalur-api-frontend-vs-backend)

---

## 1. PRINSIP ARSITEKTUR & KEPATUHAN RBAC GURU (D-50, D-63, D-71)

Portal Guru (`frontend/teacher`) mematuhi hukum arsitektur pemisahan wewenang secara mutlak:

1. **Hak Prerogatif Akademik 100% Guru (`D-50`):**
   - Hanya Guru yang berhak membuat butir soal, menentukan kunci jawaban, merakit wadah ujian, memeriksa jawaban esai siswa, mengoreksi nilai, dan menerbitkan/mempublikasikan nilai akhir.
   - Administrator sekolah **DILARANG KERAS** menilai jawaban siswa, mengubah skor, atau mempublikasikan hasil ujian.
2. **Kemandirian Koreksi Jawaban Terlambat (`D-63`):**
   - Lembar jawaban siswa berpenanda `arrival_status = 'LATE'` tetap disimpan persisten dan butir otomatis menghasilkan nilai sementara (`provisional_score`).
   - Guru memegang kewenangan independen penuh untuk menilai jawaban esai dan menetapkan nilai akhir tanpa perlu mengajukan izin/persetujuan ke Admin (`AnswerExceptionRequest` dicabut/superseded).
3. **Format Standar Ekspor Excel Bersih (`D-65`):**
   - Hasil ujian dapat diekspor ke dalam file biner Excel (`.xlsx`) standar yang bersih, rapi, dan mudah diedit di LibreOffice Calc / MS Excel / Google Sheets tanpa template kaku dinas.
4. **Pemisahan Wewenang Kontrol Akses vs Pemantauan (`D-71`):**
   - Guru membuat wadah ujian dan mengaitkannya ke rombel sasaran dengan status awal `NOT_OPEN`.
   - Admin memegang kendali pembukaan akses harian dan override manual di W11 (`/kontrol-akses`).
   - Layar W13 (Pemantauan Siswa) menyediakan mode **Read-Only Operasional** bagi Admin untuk memantau status attempt tanpa akses ke aksi penilaian atau publikasi.

---

## 2. FORMAT ENVELOPE & PENANGANAN GALAT STANDAR

Seluruh respons API NestJS menggunakan format amplop JSON seragam:

### Respons Berhasil (Success Envelope)
```json
{
  "success": true,
  "data": { ... },
  "message": "Operasi berhasil diproses."
}
```
Untuk data koleksi/tabel:
```json
{
  "success": true,
  "count": 25,
  "data": [ ... ],
  "meta": {
    "total": 120,
    "limit": 20,
    "offset": 0
  }
}
```

### Respons Galat (Error Envelope)
```json
{
  "success": false,
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Pesan deskripsi galat yang ramah dan informatif.",
  "timestamp": "2026-11-03T11:00:00.000Z",
  "path": "/api/v1/teacher/grading/..."
}
```

---

## 3. MANAJEMEN SESI, JWT IN-MEMORY, DAN SINGLE-FLIGHT MUTEX REFRESH

1. **Penyimpanan Token:** `access_token` JWT berumur 15 menit disimpan murni di **memory JavaScript klien** (variabel runtime / React Context), bukan di `localStorage` atau `sessionStorage`.
2. **Kredensial Cookie:** `refresh_token` berumur 7 hari disimpan di cookie **HttpOnly, SameSite=Lax, Secure (prod)**. Seluruh pemanggilan Axios/Fetch menyertakan `{ withCredentials: true }`.
3. **Single-Flight Refresh Mutex:** Saat beberapa permintaan API menerima status `401 Unauthorized` bersamaan (misal saat dashboard memuat antrean dan soal sekaligus), interceptor menggunakan shared promise mutex agar hanya terjadi 1 pemanggilan `POST /api/v1/auth/refresh`. Permintaan lain mengantre dan mengulang eksekusi secara transparan setelah token baru diperoleh.

---

## 4. ZONA WAKTU WITA ASIA/MAKASSAR & PENANGANAN KETERLAMBATAN D-63

1. Seluruh stempel waktu (`published_at`, `submitted_at`, `created_at`, `valid_until`) dikirim oleh server dalam format ISO-8601 UTC.
2. Antarmuka web Guru wajib mengonversi dan menampilkan waktu ke zona waktu resmi sekolah **WITA (`Asia/Makassar`, UTC+8)** menggunakan utilitas lokalisasi standar:
   ```typescript
   export function formatWita(dateString: string | null | undefined): string {
     if (!dateString) return '-';
     return new Intl.DateTimeFormat('id-ID', {
       timeZone: 'Asia/Makassar',
       dateStyle: 'medium',
       timeStyle: 'short',
     }).format(new Date(dateString)) + ' WITA';
   }
   ```
3. Indikator keterlambatan (`arrival_status === 'LATE'`) ditampilkan dengan badge peringatan visual `⏱ Diterima Terlambat`, namun tidak mengunci input penilaian guru.

---

## 5. SPESIFIKASI RINCI 40 ENDPOINT PORTAL GURU & PENILAIAN

### 5.1 Modul Autentikasi Staf Guru (`/auth`)

#### 1. `POST /api/v1/auth/login`
- **Tujuan:** Autentikasi staf Guru ke portal.
- **Wewenang:** Publik / Guest Staf.
- **Request Body:**
  ```json
  {
    "username": "guru_matematika",
    "password": "Password123!"
  }
  ```
- **Response Data:**
  ```json
  {
    "success": true,
    "data": {
      "access_token": "eyJhbGciOi...",
      "user": {
        "id": "uuid-guru-1",
        "username": "guru_matematika",
        "full_name": "Fulanah, S.Pd.",
        "role": "TEACHER"
      }
    }
  }
  ```
- **Catatan RBAC:** Jika akun memiliki `role: 'ADMIN'`, frontend portal guru menampilkan pesan edukasi dan mengarahkan pengguna ke Portal Admin (`http://localhost:3001`).

#### 2. `POST /api/v1/auth/refresh`
- **Tujuan:** Memperbarui token sesi menggunakan HttpOnly cookie `refresh_token`.
- **Wewenang:** Publik dengan cookie valid.
- **Request Body:** `{}` (kosong, membaca cookie `credentials: 'include'`).
- **Response Data:**
  ```json
  {
    "success": true,
    "data": {
      "access_token": "eyJhbGciOi..."
    }
  }
  ```

#### 3. `POST /api/v1/auth/logout`
- **Tujuan:** Menghapus sesi login dan merevokasi cookie refresh.
- **Wewenang:** Pengguna Terautentikasi.
- **Response Data:**
  ```json
  {
    "success": true,
    "message": "Logout berhasil."
  }
  ```

#### 4. `GET /api/v1/auth/me`
- **Tujuan:** Mengambil profil identitas pengguna staf saat inisialisasi aplikasi.
- **Wewenang:** Terautentikasi (`TEACHER` / `ADMIN`).
- **Response Data:** Profil pengguna staf saat ini.

---

### 5.2 Modul Master Data Read-Only

Guru membutuhkan akses read-only ke data institusi untuk merakit ujian dan memfilter kelas:

#### 5. `GET /api/v1/classes`
- **Tujuan:** Mengambil daftar 8 rombel kelas baku SDIT Al-Farih (3A s.d. 6B per `D-70`).
- **Wewenang:** Terautentikasi (`TEACHER`, `ADMIN`).
- **Response Data:** Array `ClassGroup` (`id`, `name`, `level`, `academic_year`).

#### 6. `GET /api/v1/classes/:id`
- **Tujuan:** Mengambil informasi detail rombel tunggal.
- **Wewenang:** Terautentikasi (`TEACHER`, `ADMIN`).

#### 7. `GET /api/v1/subjects`
- **Tujuan:** Mengambil daftar mata pelajaran aktif untuk pengelompokan bank soal & wadah ujian.
- **Wewenang:** Terautentikasi (`TEACHER`, `ADMIN`).
- **Response Data:** Array `Subject` (`id`, `name`, `code`, `is_active`).

#### 8. `GET /api/v1/admin/students`
- **Tujuan:** Mengambil daftar siswa per rombel kelas (`?class_group_id=...`) untuk seleksi penerima remedial.
- **Wewenang:** Terautentikasi (`TEACHER`, `ADMIN`).
- **Response Data:** Array `Student` (`id`, `student_id`, `full_name`, `class_group_id`).

#### 9. `GET /api/v1/school-profile`
- **Tujuan:** Mengambil nama lembaga singleton (`school_name`: "SDIT Al-Farih") dan logo untuk header portal.
- **Wewenang:** Terautentikasi.

#### 10. `GET /api/v1/operational-session`
- **Tujuan:** Membaca status sesi operasional harian dan sakelar penutupan darurat global.
- **Wewenang:** Terautentikasi.

---

### 5.3 Modul Bank Soal & Butir Ujian (`/questions`)

#### 11. `GET /api/v1/questions`
- **Tujuan:** Menampilkan repositori bank soal milik guru dengan filter komprehensif.
- **Query Params:**
  - `subject_id` (UUID, opsional)
  - `question_type` (`MULTIPLE_CHOICE` | `TRUE_FALSE` | `SHORT_ANSWER` | `ESSAY`, opsional)
  - `search` (string pencarian teks soal atau kunci, opsional)
  - `include_inactive` (boolean, opsional)
- **Wewenang:** `TEACHER`, `ADMIN` (Admin mode hanya-lihat).
- **Response Data:** Array butir soal lengkap dengan nama mata pelajaran dan nama pembuat.

#### 12. `GET /api/v1/questions/:id`
- **Tujuan:** Mengambil rincian 1 butir soal beserta daftar opsi jawaban (`question_options`).
- **Wewenang:** `TEACHER`, `ADMIN`.
- **Response Data:** Objek `Question` lengkap dengan array `options`.

#### 13. `POST /api/v1/questions`
- **Tujuan:** Membuat butir soal baru (4 variasi tipe soal sesuai `D-64`).
- **Wewenang:** `TEACHER` (Admin ditolak via UI & backend role lock).
- **Request Body (`CreateQuestionDto`):**
  ```json
  {
    "subject_id": "uuid-subject",
    "question_type": "MULTIPLE_CHOICE",
    "content": "<p>Ibu kota provinsi Nusa Tenggara Barat adalah...</p>",
    "weight": 2.0,
    "answer_key": "A",
    "alt_keys": [],
    "attachment_ref": "/uploads/exams/map-ntb.png",
    "options": [
      { "option_label": "A", "content": "Mataram", "is_correct": true, "display_order": 1 },
      { "option_label": "B", "content": "Bima", "is_correct": false, "display_order": 2 },
      { "option_label": "C", "content": "Sumbawa", "is_correct": false, "display_order": 3 },
      { "option_label": "D", "content": "Dompu", "is_correct": false, "display_order": 4 }
    ]
  }
  ```
  *Khusus tipe `SHORT_ANSWER`, backend menormalisasi array `alt_keys` (menghapus string kosong dan menduplikasi secara case-insensitive per `D-64`).*

#### 14. `PATCH /api/v1/questions/:id`
- **Tujuan:** Menyunting butir soal, bobot, atau kunci jawaban.
- **Wewenang:** `TEACHER`.
- **Request Body (`UpdateQuestionDto`):** Bidang opsional yang ingin diubah.

#### 15. `DELETE /api/v1/questions/:id`
- **Tujuan:** Menghapus butir soal (hard delete jika belum digunakan, soft delete/deaktivasi jika telah berelasi).
- **Wewenang:** `TEACHER`.

---

### 5.4 Modul Wadah Ujian & Perakitan Soal (`/exams`)

#### 16. `GET /api/v1/exams`
- **Tujuan:** Menampilkan daftar wadah ujian guru dengan status arsip dan mata pelajaran.
- **Query Params:** `subject_id` (opsional), `is_archived` (boolean, opsional).
- **Wewenang:** `TEACHER`, `ADMIN`.

#### 17. `GET /api/v1/exams/:id`
- **Tujuan:** Mengambil detail lengkap wadah ujian beserta susunan butir soal (`exam_items`).
- **Wewenang:** `TEACHER`, `ADMIN`.
- **Response Data:**
  ```json
  {
    "success": true,
    "data": {
      "id": "uuid-exam",
      "title": "Penilaian Harian Matematika Operasi Pecahan",
      "subject_id": "uuid-subject",
      "subject_name": "Matematika",
      "is_archived": false,
      "items": [
        {
          "id": "uuid-item-1",
          "question_id": "uuid-question-1",
          "display_order": 1,
          "weight": 2.0,
          "question": { ... }
        }
      ]
    }
  }
  ```

#### 18. `POST /api/v1/exams`
- **Tujuan:** Membuat wadah ujian baru (`title`, `subject_id`).
- **Wewenang:** `TEACHER`.
- **Request Body:**
  ```json
  {
    "title": "Sumatif Akhir Semester IPAS Kelas 5",
    "subject_id": "uuid-subject"
  }
  ```

#### 19. `PATCH /api/v1/exams/:id`
- **Tujuan:** Memperbarui judul ujian atau status pengarsipan (`is_archived: true` per `D-53`).
- **Wewenang:** `TEACHER`.

#### 20. `DELETE /api/v1/exams/:id`
- **Tujuan:** Menghapus wadah ujian (hanya diizinkan jika belum ada riwayat pengerjaan siswa per `D-53`).
- **Wewenang:** `TEACHER`.

#### 21. `POST /api/v1/exams/:id/questions`
- **Tujuan:** Menautkan 1 butir soal dari bank soal ke wadah ujian.
- **Request Body:** `{ "question_id": "uuid", "weight": 2.5, "display_order": 1 }`.
- **Wewenang:** `TEACHER`.

#### 22. `POST /api/v1/exams/:id/questions/batch`
- **Tujuan:** Menautkan banyak butir soal sekaligus dari bank soal ke ujian.
- **Request Body:**
  ```json
  {
    "question_ids": ["uuid-q1", "uuid-q2", "uuid-q3"]
  }
  ```
- **Wewenang:** `TEACHER`.

#### 23. `DELETE /api/v1/exams/:id/questions/:questionId`
- **Tujuan:** Melepas butir soal dari wadah ujian.
- **Wewenang:** `TEACHER`.

#### 24. `PATCH /api/v1/exams/:id/questions/reorder`
- **Tujuan:** Mengatur ulang nomor urut tampil butir soal.
- **Request Body:**
  ```json
  {
    "items": [
      { "question_id": "uuid-q1", "display_order": 1 },
      { "question_id": "uuid-q2", "display_order": 2 }
    ]
  }
  ```
- **Wewenang:** `TEACHER`.

---

### 5.5 Modul Asosiasi Akses Rombel Kelas (`/exam-access`)

#### 25. `GET /api/v1/exam-access`
- **Tujuan:** Membaca status akses kelas untuk ujian tertentu (`?exam_id=...`).
- **Wewenang:** `TEACHER`, `ADMIN`.

#### 26. `POST /api/v1/exam-access`
- **Tujuan:** Menautkan rombel kelas target ke wadah ujian saat perakitan ujian oleh Guru.
- **Wewenang:** `TEACHER`, `ADMIN`.
- **Aturan Mutlak:** Status awal selalu otomatis `NOT_OPEN` (`D-32` & `D-40`). Guru menginformasikan bahwa pembukaan operasional dilakukan oleh Admin di W11.
- **Request Body:**
  ```json
  {
    "exam_id": "uuid-exam",
    "class_group_id": "uuid-class-5a"
  }
  ```

---

### 5.6 Modul Penilaian, Koreksi Esai, & Publikasi Nilai

Semua endpoint di bawah ini dikunci secara mutlak hanya untuk peran `TEACHER`:

#### 27. `GET /api/v1/teacher/grading/exams/:examId/attempts`
- **Tujuan:** Menampilkan antrean lembar pengerjaan siswa (W13) dengan 3 status nilai terpisah: `provisional_score`, `grading_state`, dan `final_score`.
- **Query Params:**
  - `class_group_id` (opsional)
  - `grading_state` (`ALL_GRADED` | `NEEDS_REVIEW` | `UNGRADED`, opsional)
  - `arrival_status` (`TIMELY` | `LATE`, opsional)
  - `is_published` (boolean, opsional)
- **Wewenang:** `TEACHER` mutlak.

#### 28. `GET /api/v1/teacher/grading/attempts/:attemptId`
- **Tujuan:** Mengambil lembar periksa detail siswa (W14/W15) berisi rincian jawaban per butir soal, kunci/pedoman jawaban, skor otomatis, dan jawaban esai yang perlu dinilai.
- **Wewenang:** `TEACHER` mutlak.

#### 29. `PATCH /api/v1/teacher/grading/attempts/:attemptId/answers/:answerId`
- **Tujuan:** Memberi atau menyunting skor koreksi butir esai siswa beserta catatan evaluasi guru (`D-50`).
- **Path Parameters:**
  - `attemptId`: UUID v4 (ID percobaan ujian berstatus `SUBMITTED`)
  - `answerId`: UUID v4 (ID baris jawaban siswa yang dinilai)
- **Headers:** `Authorization: Bearer <teacher_access_token>`, `Content-Type: application/json`
- **Wewenang:** `TEACHER` mutlak (Admin ditolak HTTP 403 `INSUFFICIENT_PERMISSIONS`).
- **Aturan DTO Backend (`GradeAnswerDto`):**
  - `final_score`: number, desimal/integer $\ge 0$, wajib (`@IsNumber()`, `@Min(0)`, `@IsNotEmpty()`).
  - `teacher_notes`: string, opsional (`@IsOptional()`, `@IsString()`).
  - *Aturan Ketat ValidationPipe:* Sistem menerapkan `whitelist: true` dan `forbidNonWhitelisted: true`. Pengiriman atribut di luar skema (seperti `score`, `points`, atau `answer_id`) akan langsung ditolak **HTTP 400 Bad Request**.
  - *Batas Bobot Soal:* Nilai `final_score` dilarang melebihi bobot maksimum butir soal ($0 \le \text{final\_score} \le \text{maxWeight}$). Jika melampaui bobot, backend mengembalikan **HTTP 400** dengan pesan `SCORE_EXCEEDS_MAX_WEIGHT`.
  - *Status Sesi:* Attempt wajib berstatus `SUBMITTED` (attempt yang masih `IN_PROGRESS` ditolak HTTP 400 `ATTEMPT_NOT_SUBMITTED`).
- **Contoh Request Body 1 (Lengkap dengan Catatan Guru):**
  ```json
  {
    "final_score": 4.5,
    "teacher_notes": "Penjelasan siklus air sudah runtut dan jelas, namun istilah evaporasi belum disebutkan secara spesifik."
  }
  ```
- **Contoh Request Body 2 (Minimal — Hanya Skor Tanpa Catatan):**
  ```json
  {
    "final_score": 10
  }
  ```
- **Contoh Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "message": "Nilai butir soal berhasil disimpan.",
    "data": {
      "answer_id": "a1b2c3d4-e5f6-4789-8012-3456789abcde",
      "final_score": 4.5,
      "teacher_notes": "Penjelasan siklus air sudah runtut dan jelas, namun istilah evaporasi belum disebutkan secara spesifik."
    }
  }
  ```

#### 30. `POST /api/v1/teacher/grading/attempts/:attemptId/batch-grade`
- **Tujuan:** Menyimpan penilaian untuk beberapa butir esai sekaligus pada lembar attempt yang sama secara atomik dalam satu transaksi database.
- **Path Parameters:**
  - `attemptId`: UUID v4 (ID percobaan ujian berstatus `SUBMITTED`)
- **Headers:** `Authorization: Bearer <teacher_access_token>`, `Content-Type: application/json`
- **Wewenang:** `TEACHER` mutlak (Admin ditolak HTTP 403 `INSUFFICIENT_PERMISSIONS`).
- **Aturan DTO Backend (`BatchGradeAnswersDto` & `GradeItemDto`):**
  - Objek root **wajib membungkus array pada properti `grades`** (`@IsArray()`, `@ValidateNested({ each: true })`, `@Type(() => GradeItemDto)`). Dilarang mengirim array telanjang tanpa wrapper `grades`.
  - Tiap elemen di dalam `grades` wajib mematuhi aturan `GradeItemDto`:
    * `answer_id`: string format **UUID v4 kanonikal** (`@IsUUID('4')`, `@IsNotEmpty()`). Contoh lama seperti `"uuid-ans-1"` adalah TIDAK VALID dan akan ditolak validasi backend.
    * `final_score`: number, desimal/integer $\ge 0$ dan $\le$ bobot butir soal (`@IsNumber()`, `@Min(0)`, `@IsNotEmpty()`).
    * `teacher_notes`: string, opsional (`@IsOptional()`, `@IsString()`).
  - *Aturan Ketat ValidationPipe:* `forbidNonWhitelisted: true` aktif. Properti tambahan apa pun pada root objek maupun pada tiap elemen array akan langsung memicu **HTTP 400 Bad Request**.
  - *Sifat Transaksional:* Seluruh pembaruan nilai butir dieksekusi dalam transaksi atomik (`BEGIN` / `COMMIT`). Jika satu butir gagal validasi bobot, seluruh batch dibatalkan (`ROLLBACK`).
- **Contoh Request Body Aktual (`BatchGradeAnswersDto`):**
  ```json
  {
    "grades": [
      {
        "answer_id": "7b8a1c2d-3e4f-4a5b-9c0d-1e2f3a4b5c6d",
        "final_score": 5.0,
        "teacher_notes": "Jawaban sangat lengkap dan sesuai rubrik penilaian."
      },
      {
        "answer_id": "8c9b2d3e-4f5a-4b6c-8d1e-2f3a4b5c6d7e",
        "final_score": 3.5,
        "teacher_notes": "Langkah pengerjaan benar, hasil akhir kurang teliti."
      }
    ]
  }
  ```
- **Contoh Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "message": "Nilai butir soal berhasil diperbarui secara massal.",
    "data": {
      "graded_count": 2
    }
  }
  ```

#### 31. `POST /api/v1/teacher/publish/attempts/:attemptId`
- **Tujuan:** Mempublikasikan nilai akhir untuk percobaan individual siswa tertentu.
- **Wewenang:** `TEACHER` mutlak.

#### 32. `POST /api/v1/teacher/publish/exams/:examId`
- **Tujuan:** Mempublikasikan nilai ujian secara massal untuk seluruh kelas atau satu rombel tertentu (`D-50`).
- **Wewenang:** `TEACHER` mutlak.
- **Request Body (`PublishExamDto`):**
  ```json
  {
    "class_group_id": "b1a2c3d4-e5f6-4789-8012-3456789abcde"
  }
  ```

#### 33. `POST /api/v1/teacher/publish/attempts/:attemptId/unpublish`
- **Tujuan:** Menarik kembali publikasi nilai jika terdapat revisi koreksi.
- **Wewenang:** `TEACHER` mutlak.

---

### 5.7 Modul Manajemen Izin Remedial Siswa (`/remedial-grants`)

#### 34. `GET /api/v1/remedial-grants`
- **Tujuan:** Menampilkan daftar izin remedial yang telah diterbitkan (W18).
- **Query Params:** `exam_id` (opsional), `student_id` (opsional), `status` (`ACTIVE` | `USED` | `REVOKED` | `EXPIRED`).
- **Wewenang:** `TEACHER`, `ADMIN` (Admin mode hanya memantau).

#### 35. `POST /api/v1/remedial-grants`
- **Tujuan:** Guru menerbitkan izin remedial (1 siswa, 1 ujian, 1 percobaan tambahan sesuai `D-40` & `D-42`). Backend secara otomatis menghitung `allowed_attempt_number` sebagai percobaan berikutnya (`max(existing, attempts) + 1`, minimal percobaan ke-2).
- **Headers:** `Authorization: Bearer <teacher_access_token>`, `Content-Type: application/json`
- **Wewenang:** `TEACHER` mutlak (Admin ditolak HTTP 403 `INSUFFICIENT_PERMISSIONS`).
- **Aturan DTO Backend (`CreateRemedialGrantDto`):**
  - `student_id`: string format **UUID v4 kanonikal** (`@IsUUID()`, `@IsNotEmpty()`). Contoh lama `"uuid-student"` adalah TIDAK VALID.
  - `exam_id`: string format **UUID v4 kanonikal** (`@IsUUID()`, `@IsNotEmpty()`). Contoh lama `"uuid-exam"` adalah TIDAK VALID.
  - `expiry_mode`: enum string berisikan salah satu dari dua nilai: `'END_OF_SCHOOL_DAY'` atau `'CUSTOM_DATETIME'` (`@IsIn`).
  - `valid_until`: string format ISO 8601 (`@IsDateString()`, `@IsOptional()`).
    * **PENTING (Koreksi Rekonsiliasi):** Jika `expiry_mode: "END_OF_SCHOOL_DAY"`, field `valid_until` **TIDAK PERLU DIKIRIMKAN** oleh frontend. Backend secara otomatis menghitung batas kedaluwarsa hari itu berdasarkan jam operasional sekolah (`operational_sessions.lock_time`, misal 16:00:00 WITA).
    * Jika `expiry_mode: "CUSTOM_DATETIME"`, field `valid_until` **WAJIB DIISI** dengan string timestamp ISO 8601 di masa depan.
  - `allows_outside_operational_hours`: boolean, opsional (`@IsBoolean()`, `@IsOptional()`), bawaan (*default*) adalah `false`.
  - `note`: string keterangan remedial, opsional (`@IsString()`, `@IsOptional()`).
  - *Perhatian Khusus:* Field `allowed_attempt_number` **DILARANG DIKIRIM** oleh klien karena dikalkulasi secara deterministik oleh server (`max + 1`). Mengirim field ini akan ditolak HTTP 400 akibat aturan `forbidNonWhitelisted: true`.
  - *Prasyarat Siswa:* Siswa wajib telah menyelesaikan Attempt 1 (`state = 'SUBMITTED'`). Jika siswa belum pernah mengikuti ujian reguler, request ditolak **HTTP 400 Bad Request** (`Siswa belum pernah mengikuti ujian reguler (Attempt 1)`).
  - *Pencegahan Duplikasi:* Jika siswa masih memiliki izin remedial aktif untuk ujian tersebut, request ditolak **HTTP 400 Bad Request** (`Siswa masih memiliki izin remedial aktif yang belum digunakan`).
- **Contoh Request Body A (Standar Operasional: `END_OF_SCHOOL_DAY` — Tanpa `valid_until`):**
  ```json
  {
    "student_id": "c1a2b3c4-d5e6-4789-8012-3456789abcde",
    "exam_id": "a1b2c3d4-e5f6-4789-8012-3456789abcde",
    "expiry_mode": "END_OF_SCHOOL_DAY",
    "allows_outside_operational_hours": false,
    "note": "Izin remedial ulangan harian siklus air bab 3."
  }
  ```
- **Contoh Request Body B (Jadwal Khusus: `CUSTOM_DATETIME` — Wajib Menyertakan `valid_until`):**
  ```json
  {
    "student_id": "c1a2b3c4-d5e6-4789-8012-3456789abcde",
    "exam_id": "a1b2c3d4-e5f6-4789-8012-3456789abcde",
    "expiry_mode": "CUSTOM_DATETIME",
    "valid_until": "2026-11-05T20:00:00.000Z",
    "allows_outside_operational_hours": true,
    "note": "Izin remedial susulan malam hari di rumah bagi siswa yang sempat sakit."
  }
  ```
- **Contoh Respons Sukses (HTTP 201 Created):**
  ```json
  {
    "success": true,
    "message": "Izin remedial berhasil diterbitkan.",
    "data": {
      "id": "e2a3b4c5-d6e7-4890-a1b2-c3d4e5f6a7b8",
      "student_id": "c1a2b3c4-d5e6-4789-8012-3456789abcde",
      "exam_id": "a1b2c3d4-e5f6-4789-8012-3456789abcde",
      "allowed_attempt_number": 2,
      "granted_by": "f1a2b3c4-d5e6-4789-8012-3456789abcde",
      "status": "ACTIVE",
      "expiry_mode": "END_OF_SCHOOL_DAY",
      "valid_until": "2026-11-04T16:00:00.000+08:00",
      "allows_outside_operational_hours": false,
      "granted_at": "2026-11-04T09:30:00.000Z",
      "note": "Izin remedial ulangan harian siklus air bab 3."
    }
  }
  ```

#### 36. `PATCH /api/v1/remedial-grants/:id/revoke`
- **Tujuan:** Guru mencabut izin remedial sebelum digunakan siswa.
- **Wewenang:** `TEACHER` mutlak.
- **Request Body:** `{ "note": "Dicabut karena siswa telah mengikuti tugas pengganti." }`.

---

### 5.8 Modul Pengawasan Keamanan Ujian Siswa (`/security-events`)

#### 37. `GET /api/v1/security-events`
- **Tujuan:** Guru memantau insiden kecurangan pengerjaan siswa pada ujian yang diampunya (pindah aplikasi, multiple session handshake per `D-21`).
- **Query Params:** `exam_id` (opsional), `student_id` (opsional), `limit`, `offset`.
- **Wewenang:** `TEACHER`, `ADMIN`.

---

### 5.9 Modul Unggah Media Gambar Soal (`/media/upload` — Selaras Batasan D-37)

#### 38. `POST /api/v1/media/upload`
- **Tujuan:** Mengunggah file fisik gambar ilustrasi butir soal (JPG, PNG, WebP) ke server storage lokal (`uploads/questions/`) untuk mengisi kolom string `Question.attachment_ref`.
- **Status Batasan D-37:** Entitas database `FileAsset` tetap ditunda untuk MVP per D-37. Endpoint ini murni berfungsi sebagai helper lokal tanpa pembuatan tabel relasional `FileAsset`.
- **Wewenang:** `TEACHER` mutlak (Admin ditolak 403 Forbidden).
- **Request Content-Type:** `multipart/form-data` (Field: `file`).
- **Validasi File (D-72):** Maksimal ukuran file 5 MB (5 * 1024 * 1024 byte); MIME types: `image/jpeg`, `image/png`, `image/webp`. File di bawah dan tepat 5 MB diterima; file di atas 5 MB ditolak HTTP 400.
- **Response Data:**
  ```json
  {
    "success": true,
    "data": {
      "url": "/uploads/questions/1730635200000-soal-siklus-air.png",
      "filename": "1730635200000-soal-siklus-air.png",
      "size_bytes": 145020,
      "mime_type": "image/png"
    },
    "message": "Gambar berhasil diunggah."
  }
  ```

---

### 5.10 Modul Ekspor Laporan Nilai Excel Bersih (`/export/exams/:id/grades` — D-65)

#### 39. `GET /api/v1/export/exams/:examId/grades`
- **Tujuan:** Mengunduh berkas biner `.xlsx` rekapitulasi nilai ujian lengkap, rapi, dan mudah diedit per rombel kelas (`D-65`).
- **Query Params:** `class_group_id` (opsional, jika kosong mengunduh seluruh rombel peserta).
- **Wewenang:** `TEACHER`, `ADMIN`.
- **Response Headers:**
  - `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`
  - `Content-Disposition: attachment; filename="Nilai_[JudulUjian]_[Kelas]_[Tanggal].xlsx"`
- **Struktur Kolom Excel Baku (`D-65`):**
  1. No.
  2. NIS Siswa (`student_nis`)
  3. Nama Lengkap Siswa (`student_name`)
  4. Kelas (`class_name`)
  5. Percobaan Ke- (`attempt_number`)
  6. Waktu Pengiriman Server WITA (`submitted_at`)
  7. Status Pengiriman (`arrival_status`: Tepat Waktu / Terlambat)
  8. Nilai Otomatis (`provisional_score`)
  9. Status Koreksi Esai (`grading_state`)
  10. Nilai Akhir Siswa (`final_score`)
  11. Status Publikasi (`is_published`)

---

### 5.11 Modul Pemantauan Percobaan Read-Only Admin (`/exams/:id/monitoring` — D-71)

#### 40. `GET /api/v1/exams/:examId/monitoring`
- **Tujuan:** Menyediakan endpoint kueri antrean percobaan siswa bagi Admin tanpa membuka hak grading (`D-71`).
- **Query Params:** `class_group_id` (opsional).
- **Wewenang:** `ADMIN`, `TEACHER`.
- **Response Data:** Identik dengan data antrean W13, namun murni bersifat read-only untuk pemantauan operasional.
- **Perlindungan Keamanan:** Tidak ada endpoint mutasi atau koreksi skor yang terbuka untuk Admin. Upaya Admin memanggil `PATCH /teacher/grading/*` akan dilempar status **HTTP 403 Forbidden**.

---

## 6. MATRIKS PENYELARASAN JALUR API FRONTEND GURU VS BACKEND

Pemetaan 40 endpoint kontrak backend dikelompokkan secara tegas antara endpoint yang dikonsumsi langsung oleh Web Portal Guru dan endpoint kontrak pelengkap backend / konsumsi Portal Admin:

### 6.1 Matriks 36 Endpoint yang Terintegrasi & Dipanggil oleh Portal Guru (`frontend/teacher/`)

| No | Nama Fitur / Modul | Rute Frontend Teacher | Method | Endpoint Backend NestJS | Role Otorisasi | Keterangan Khusus |
|:---|:---|:---|:---:|:---|:---:|:---|
| 1 | Login Staf | `app/login/page.tsx` | POST | `/api/v1/auth/login` | Publik | Validasi role TEACHER |
| 2 | Silent Refresh | `lib/api-client.ts` | POST | `/api/v1/auth/refresh` | Publik | HttpOnly cookie single-flight mutex |
| 3 | Logout | `components/layout/header.tsx` | POST | `/api/v1/auth/logout` | All | Hapus in-memory state |
| 4 | Profil Pengguna | `lib/auth-context.tsx` | GET | `/api/v1/auth/me` | All | Inisialisasi guard |
| 5 | Master Rombel | `app/wadah-ujian/buat/page.tsx` | GET | `/api/v1/classes` | All | 8 rombel 3A–6B (D-70) |
| 6 | Master Mapel | `app/bank-soal/buat/page.tsx` | GET | `/api/v1/subjects` | All | Seleksi mapel soal |
| 7 | Roster Siswa | `app/remedial/page.tsx` | GET | `/api/v1/admin/students` | All | Pemilihan siswa remedial |
| 8 | Profil Lembaga | `components/layout/teacher-layout.tsx` | GET | `/api/v1/school-profile` | All | Nama SDIT Al-Farih & logo |
| 9 | Status Sesi | `components/layout/header.tsx` | GET | `/api/v1/operational-session` | All | Notifikasi jam penguncian WITA |
| 10 | Tabel Bank Soal | `app/bank-soal/page.tsx` | GET | `/api/v1/questions` | TEACHER, ADMIN | Filter mapel, tipe, search |
| 11 | Detail Butir Soal | `app/bank-soal/[id]/page.tsx` | GET | `/api/v1/questions/:id` | TEACHER, ADMIN | Preview sudut pandang siswa (16px) |
| 12 | Simpan Soal Baru | `app/bank-soal/buat/page.tsx` | POST | `/api/v1/questions` | TEACHER | 4 tipe soal & D-64 alt_keys |
| 13 | Sunting Soal | `app/bank-soal/[id]/page.tsx` | PATCH | `/api/v1/questions/:id` | TEACHER | Update bobot/kunci |
| 14 | Hapus Soal | `app/bank-soal/page.tsx` | DELETE | `/api/v1/questions/:id` | TEACHER | Soft/Hard delete aman |
| 15 | Unggah Gambar | `src/components/question-form.tsx` | POST | `/api/v1/media/upload` | TEACHER | Upload fisik gambar D-37 |
| 16 | Daftar Ujian | `app/wadah-ujian/page.tsx` | GET | `/api/v1/exams` | TEACHER, ADMIN | Filter mapel & arsip |
| 17 | Detail Wadah Ujian| `app/wadah-ujian/[id]/page.tsx`| GET | `/api/v1/exams/:id` | TEACHER, ADMIN | Susunan butir soal |
| 18 | Buat Wadah Ujian | `app/wadah-ujian/buat/page.tsx` | POST | `/api/v1/exams` | TEACHER | Inisialisasi wadah ujian |
| 19 | Sunting Wadah | `app/wadah-ujian/[id]/page.tsx`| PATCH | `/api/v1/exams/:id` | TEACHER | Judul & arsip D-53 |
| 20 | Hapus Wadah | `app/wadah-ujian/page.tsx` | DELETE | `/api/v1/exams/:id` | TEACHER | Proteksi pengerjaan D-53 |
| 21 | Tambah Soal Ujian | `app/wadah-ujian/[id]/page.tsx`| POST | `/api/v1/exams/:id/questions` | TEACHER | Tautkan satu butir soal |
| 22 | Impor Batch Soal | `app/wadah-ujian/buat/page.tsx` | POST | `/api/v1/exams/:id/questions/batch` | TEACHER | Tautkan banyak soal saat buat |
| 23 | Lepas Soal Ujian | `app/wadah-ujian/[id]/page.tsx`| DELETE | `/api/v1/exams/:id/questions/:qId` | TEACHER | Lepas soal dari ujian |
| 24 | Urutkan Soal | `app/wadah-ujian/[id]/page.tsx`| PATCH | `/api/v1/exams/:id/questions/reorder` | TEACHER | Update nomor urut tampil |
| 25 | Status Akses Kelas| `app/wadah-ujian/[id]/page.tsx`| GET | `/api/v1/exam-access` | TEACHER, ADMIN | Baca status NOT_OPEN/OPEN |
| 26 | Tautkan Kelas | `app/wadah-ujian/buat/page.tsx` | POST | `/api/v1/exam-access` | TEACHER, ADMIN | Buat akses awal NOT_OPEN |
| 27 | Antrean Koreksi | `app/pemantauan/page.tsx` | GET | `/api/v1/teacher/grading/exams/:id/attempts` | TEACHER | Rekap W13 tiga kolom nilai |
| 28 | Lembar Periksa | `app/penilaian/[id]/page.tsx` | GET | `/api/v1/teacher/grading/attempts/:id` | TEACHER | Detail jawaban & pedoman esai |
| 29 | Koreksi Nilai Esai| `app/penilaian/[id]/page.tsx` | PATCH | `/api/v1/teacher/grading/attempts/:id/answers/:aId` | TEACHER | Input skor esai & catatan |
| 30 | Batch Koreksi | `app/penilaian/[id]/page.tsx` | POST | `/api/v1/teacher/grading/attempts/:id/batch-grade` | TEACHER | Simpan nilai banyak butir |
| 31 | Publikasi Siswa | `app/pemantauan/page.tsx` | POST | `/api/v1/teacher/publish/attempts/:id` | TEACHER | Terbitkan nilai 1 siswa |
| 32 | Publikasi Kelas | `app/publikasi/page.tsx` | POST | `/api/v1/teacher/publish/exams/:id` | TEACHER | Terbitkan nilai rombel D-50 |
| 33 | Ekspor Excel | `app/publikasi/page.tsx` | GET | `/api/v1/export/exams/:id/grades` | TEACHER, ADMIN | Unduh file .xlsx D-65 |
| 34 | Daftar Remedial | `app/remedial/page.tsx` | GET | `/api/v1/remedial-grants` | TEACHER, ADMIN | Monitor izin aktif/dipakai |
| 35 | Terbitkan Remedial| `app/remedial/page.tsx` | POST | `/api/v1/remedial-grants` | TEACHER | Beri izin attempt tambahan |
| 36 | Cabut Remedial | `app/remedial/page.tsx` | PATCH | `/api/v1/remedial-grants/:id/revoke` | TEACHER | Batalkan izin remedial |

### 6.2 Matriks 4 Endpoint Kontrak Pelengkap Backend & Pengawasan Terkait

| No | Endpoint Kontrak Backend | Method | Modul Backend | Target Konsumen Aktual | Keterangan Pemisahan |
|:---:|:---|:---:|:---|:---|:---|
| 1 | `/api/v1/classes/:id` | GET | Master Data | Backend REST standard | Endpoint detail rombel tunggal disediakan di backend. UI Portal Guru cukup membaca daftar rombel via `GET /classes`. |
| 2 | `/api/v1/security-events` | GET | Keamanan | **Portal Admin (W24)** | Tersedia di backend untuk TEACHER & ADMIN, namun modul pengawasan kecurangan visual dipusatkan pada Portal Admin (`frontend/admin/src/app/keamanan/page.tsx`). |
| 3 | `/api/v1/teacher/publish/attempts/:attemptId/unpublish` | POST | Publikasi | Backend Action (Koreksi) | Disediakan di backend untuk penarikan status publikasi attempt individual bila diperlukan koreksi revisi esai. |
| 4 | `/api/v1/exams/:id/monitoring` | GET | Pemantauan | **Portal Admin (W11/W13 Read-Only per D-71)** | Endpoint ini diimplementasikan pada backend ST4-12 khusus melayani pengawasan operasional Administrator sekolah tanpa wewenang grading (D-71), bukan untuk Portal Guru. |

---
*Dokumen ini dibekukan sebagai acuan teknis definitif untuk pelaksanaan koding Fase 2 ST4-12.*
