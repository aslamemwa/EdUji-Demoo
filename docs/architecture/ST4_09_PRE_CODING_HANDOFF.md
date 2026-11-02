# ST4-09 — Dokumen Persiapan & Panduan Handoff Implementasi Modul Penilaian Manual Guru, Koreksi Esai, dan Publikasi Hasil Murni Wewenang Guru (D-50, D-54)

**Tujuan Dokumen:** Memberikan spesifikasi teknis presisi, aturan baku yang telah dikunci (*locked decisions*), kontrak REST API, struktur DTO, dan panduan langkah demi langkah bagi pelaksana koding untuk mengeksekusi tiket **ST4-09 (Antrean Penilaian Guru, Koreksi Esai & Penyesuaian Nilai Butir Soal, Akumulasi Nilai Akhir final_score, Publikasi Hasil Murni Guru D-50, dan Visibilitas Nilai Sementara Siswa D-54)**.  
**Tanggal Penyusunan:** 2026-11-02  
**Branch Kerja:** `stage4/st4-09-grading-and-publishing`  
**Commit Acuan (HEAD):** `7ede4f8` (ST4-08 Checkpoint Dokumentasi & Audit)  
**Status Kesiapan:** **READY FOR IMPLEMENTATION (SIAP DIKERJAKAN)**  

---

## A. Ringkasan Fondasi dari ST4-01 s.d. ST4-08

Pelaksana koding bekerja di atas fondasi yang telah diverifikasi secara fisik dan empiris:
1. **Database Aktif:** PostgreSQL 16 (`eduji_db`) pada `127.0.0.1:5432` dengan 18 tabel DDL lengkap (ST4-01).
2. **Data Pengerjaan Siswa Tersedia (ST4-08):**
   - Tabel `exam_attempts` memuat status `state = 'SUBMITTED'`, `arrival_status`, `provisional_score`, `grading_state` (`UNGRADED`, `NEEDS_REVIEW`, `FULLY_GRADED`), `final_score`, dan `is_published`.
   - Tabel `answers` memuat seluruh jawaban siswa per butir soal, `auto_score` (dari skoring objektif instan ST4-08), `final_score`, `review_state` (`NEEDS_REVIEW`, `AUTO_GRADED`, `REVIEWED`), `teacher_notes`, dan `graded_by`.
3. **Modul Pengguna & Autentikasi Aktif:**
   - Akun Pengguna Bawaan: `admin` (Role `'ADMIN'`), `guru` (Role `'TEACHER'`).
   - `JwtAuthGuard`, `RolesGuard`, decorator `@Roles('TEACHER')`, dan `@CurrentUser()`.
   - `StudentAuthGuard` untuk visibilitas hasil siswa (`D-54`).

---

## B. Batasan & Prinsip Wajib Pemilik Proyek (Locked Decisions)

### 1. Wewenang Penilaian & Koreksi Nilai Murni Milik Guru (`D-50`, `D-63`)
- **Prinsip Utama:** Hanya Guru (`@Roles('TEACHER')`) yang berwenang memeriksa lembar jawaban, mengoreksi nilai esai, memberikan catatan koreksi (`teacher_notes`), menetapkan nilai akhir (`final_score`), dan memublikasikan hasil ujian (`is_published`).
- **Larangan Keras Admin:** Akun dengan role `'ADMIN'` **DITOLAK MUTLAK dengan HTTP 403 Forbidden** jika mencoba mengakses endpoint penilaian (`/api/v1/teacher/grading/*`) atau publikasi (`/api/v1/teacher/publish/*`). Admin dilarang menyunting nilai akademik siswa dalam kondisi apa pun.
- **Penanganan Jawaban Terlambat (`D-63`):** Seluruh jawaban yang berstatus `arrival_status = 'LATE'` dinilai murni oleh Guru tanpa memerlukan permohonan dispensasi ke Admin (mekanisme `AnswerExceptionRequest` telah resmi *superseded* oleh `D-63`).

### 2. Visibilitas Nilai Sementara kepada Siswa (`D-54`)
- Siswa berhak melihat hasil pengerjaannya sebelum dan sesudah publikasi resmi:
  1. **Sebelum Dipublikasikan (`is_published = FALSE`):**
     - Siswa melihat: (a) Nilai sementara otomatis (`provisional_score`), (b) Jumlah butir soal yang belum selesai diperiksa Guru (`unreviewed_essay_count`), dan (c) Keterangan resmi bahwa nilai masih bersifat sementara dan dapat berubah setelah pemeriksaan Guru selesai.
     - Rincian koreksi esai dan kunci jawaban belum dapat dilihat siswa sebelum publikasi.
  2. **Setelah Dipublikasikan (`is_published = TRUE`):**
     - Siswa melihat: (a) Nilai akhir resmi (`final_score`), (b) Nilai per butir soal, (c) Catatan guru (`teacher_notes`), dan (d) Tanggal publikasi (`published_at`).

### 3. Batasan Nilai Butir Soal & Integritas Akumulasi Nilai
- Koreksi nilai esai (`final_score` pada `answers`) dibatasi: `0 <= final_score <= bobot_maksimal_soal` (mengacu pada `weight_override` di `exam_questions` atau `weight` di snapshot soal).
- Setelah semua butir soal berstatus `AUTO_GRADED` atau `REVIEWED`:
  - Akumulasi total nilai akhir (`exam_attempts.final_score`) dihitung secara otomatis sebagai penjumlahan nilai seluruh butir soal.
  - Status penilaian lembar pengerjaan berubah menjadi `exam_attempts.grading_state = 'FULLY_GRADED'`.

### 4. Publikasi Hasil Ujian (`OQ-12`, `D-50`)
- Guru dapat memublikasikan hasil pengerjaan:
  1. **Per Attempt Siswa (`POST /api/v1/teacher/publish/attempts/:id`):** Memublikasikan lembar pengerjaan siswa individual yang telah berstatus `FULLY_GRADED`.
  2. **Massal Per Ujian & Kelas (`POST /api/v1/teacher/publish/exams/:id`):** Memublikasikan seluruh attempt siswa yang telah selesai dinilai (`FULLY_GRADED`) pada ujian dan rombel kelas tertentu.
  3. **Pembatalan Publikasi (`POST /api/v1/teacher/publish/attempts/:id/unpublish`):** Guru dapat membatalkan status publikasi jika ditemukan kesalahan penilaian (`is_published = false, published_at = null`).

---

## C. Kontrak Spesifikasi REST API ST4-09

Prefix global: `/api/v1`

### 1. Antrean Penilaian Ujian Guru (`/api/v1/teacher/grading`)

- `GET /api/v1/teacher/grading/exams/:examId/attempts`
  - **Akses:** `JwtAuthGuard`, `RolesGuard`, `@Roles('TEACHER')` (Admin ditolak 403).
  - **Query Params:** `class_group_id` (opsional), `grading_state` (opsional: `'NEEDS_REVIEW'`, `'FULLY_GRADED'`), `arrival_status` (opsional: `'ON_TIME'`, `'LATE'`), `is_published` (boolean opsional).
  - **Respons (200 OK):**
    ```json
    {
      "success": true,
      "data": [
        {
          "attempt_id": "uuid-attempt",
          "student_id": "uuid-siswa",
          "student_nis": "STD-2026-3A01",
          "student_name": "Ahmad Fadhil",
          "class_group_id": "uuid-kelas",
          "class_name": "3A",
          "attempt_number": 1,
          "state": "SUBMITTED",
          "arrival_status": "ON_TIME",
          "provisional_score": 75.00,
          "final_score": null,
          "grading_state": "NEEDS_REVIEW",
          "is_published": false,
          "unreviewed_essay_count": 1,
          "submitted_at": "2026-11-02T13:45:00.000Z"
        }
      ]
    }
    ```

- `GET /api/v1/teacher/grading/attempts/:attemptId`
  - **Akses:** `JwtAuthGuard`, `RolesGuard`, `@Roles('TEACHER')` (Admin ditolak 403).
  - **Respons (200 OK):** Mengembalikan detail attempt lengkap beserta daftar seluruh butir soal dan jawaban siswa:
    - Informasi soal: `question_id`, `display_order`, `question_type`, `content`, `weight`, `answer_key`, `alt_keys`.
    - Informasi jawaban: `answer_id`, `answer_value`, `auto_score`, `final_score`, `review_state`, `teacher_notes`, `arrival_status`.

---

### 2. Koreksi Nilai Butir Soal Guru (`/api/v1/teacher/grading`)

- `PATCH /api/v1/teacher/grading/attempts/:attemptId/answers/:answerId`
  - **Akses:** `JwtAuthGuard`, `RolesGuard`, `@Roles('TEACHER')` (Admin ditolak 403).
  - **Request Body:**
    ```json
    {
      "final_score": 20.00,
      "teacher_notes": "Jawaban lengkap dan penjelasan logis."
    }
    ```
  - **Validasi:**
    - `final_score >= 0` dan tidak boleh melebihi bobot soal.
    - Set `review_state = 'REVIEWED'`, `graded_by = req.user.id`.
    - Otomatis mengecek apakah seluruh butir soal pada attempt ini telah dinilai. Jika ya, set `exam_attempts.grading_state = 'FULLY_GRADED'` dan perbarui akumulasi `exam_attempts.final_score`.

- `POST /api/v1/teacher/grading/attempts/:attemptId/batch-grade`
  - **Akses:** `JwtAuthGuard`, `RolesGuard`, `@Roles('TEACHER')` (Admin ditolak 403).
  - **Request Body:**
    ```json
    {
      "grades": [
        {
          "answer_id": "uuid-answer-1",
          "final_score": 25.00,
          "teacher_notes": "Sempurna"
        }
      ]
    }
    ```

---

### 3. Publikasi Hasil Ujian Murni Wewenang Guru (`/api/v1/teacher/publish`)

- `POST /api/v1/teacher/publish/attempts/:attemptId`
  - **Akses:** `JwtAuthGuard`, `RolesGuard`, `@Roles('TEACHER')` (Admin ditolak 403).
  - **Logika:**
    - Memeriksa attempt berstatus `SUBMITTED`.
    - Jika `grading_state !== 'FULLY_GRADED'` dan `final_score` belum ada $\rightarrow$ tolak HTTP 400 (`"Lembar pengerjaan belum selesai diperiksa seluruhnya."`).
    - Update `is_published = TRUE, published_at = NOW()`.
  - **Respons (200 OK):**
    ```json
    {
      "success": true,
      "data": {
        "attempt_id": "uuid-attempt",
        "is_published": true,
        "published_at": "2026-11-02T14:30:00.000Z",
        "final_score": 95.00
      },
      "message": "Hasil ujian siswa berhasil dipublikasikan."
    }
    ```

- `POST /api/v1/teacher/publish/exams/:examId`
  - **Akses:** `JwtAuthGuard`, `RolesGuard`, `@Roles('TEACHER')` (Admin ditolak 403).
  - **Request Body:**
    ```json
    {
      "class_group_id": "uuid-rombel" // Opsional, jika omitted publikasikan semua kelas
    }
    ```
  - **Logika:** Memublikasikan seluruh attempt berstatus `FULLY_GRADED` yang belum dipublikasikan (`is_published = FALSE`). Mengembalikan jumlah attempt yang berhasil dipublikasikan (`published_count`).

- `POST /api/v1/teacher/publish/attempts/:attemptId/unpublish`
  - **Akses:** `JwtAuthGuard`, `RolesGuard`, `@Roles('TEACHER')` (Admin ditolak 403).
  - **Logika:** Membatalkan publikasi (`is_published = FALSE, published_at = NULL`).

---

### 4. Visibilitas Hasil Siswa (`/api/v1/student-exam/attempts/:id/result`, `D-54`)

- `GET /api/v1/student-exam/attempts/:id/result`
  - **Akses:** Siswa (`StudentAuthGuard`, header `Authorization: Bearer <identity_token>`).
  - **Logika & Respons Sesuai Status Publikasi:**
    - Jika `is_published == false`:
      ```json
      {
        "success": true,
        "data": {
          "attempt_id": "uuid-attempt",
          "exam_title": "Penilaian Harian PAI Bab 1",
          "is_published": false,
          "provisional_score": 75.00,
          "unreviewed_essay_count": 1,
          "status_message": "Nilai Masih Sementara Otomatis. Terdapat 1 butir soal esai yang menunggu pemeriksaan Guru (D-54)."
        }
      }
      ```
    - Jika `is_published == true`:
      ```json
      {
        "success": true,
        "data": {
          "attempt_id": "uuid-attempt",
          "exam_title": "Penilaian Harian PAI Bab 1",
          "is_published": true,
          "published_at": "2026-11-02T14:30:00.000Z",
          "final_score": 95.00,
          "answers": [
            {
              "question_id": "uuid-soal",
              "display_order": 1,
              "question_type": "MULTIPLE_CHOICE",
              "content": "Berapakah 10 + 15?",
              "student_answer": "A",
              "score": 25.00,
              "teacher_notes": null
            },
            {
              "question_id": "uuid-soal-esai",
              "display_order": 4,
              "question_type": "ESSAY",
              "content": "Jelaskan manfaat belajar rajin!",
              "student_answer": "Belajar rajin membuat ilmu bertambah.",
              "score": 20.00,
              "teacher_notes": "Bagus sekali!"
            }
          ]
        }
      }
      ```

---

## D. Struktur Berkas yang Direkomendasikan

```
backend/src/modules/
├── grading/
│   ├── dto/
│   │   ├── grade-answer.dto.ts
│   │   ├── batch-grade-answers.dto.ts
│   │   └── publish-exam.dto.ts
│   ├── grading.controller.ts
│   ├── grading.service.ts
│   ├── grading.module.ts
│   └── grading.service.spec.ts
└── student-exam/
    └── (Tambahkan endpoint getAttemptResult pada controller dan service)
```

Berkas pengujian integrasi E2E:
`backend/test/grading-and-publishing.e2e-spec.ts`

---

## E. Rencana Pengujian Otomatis

1. **Unit Tests (`grading.service.spec.ts`):**
   - Validasi batas nilai: penolakan `final_score < 0` atau `final_score > max_weight`.
   - Akumulasi nilai akhir otomatis: transisi status dari `NEEDS_REVIEW` ke `FULLY_GRADED` saat seluruh butir esai selesai diperiksa.
   - Penolakan publikasi pada attempt yang belum selesai dinilai (`NEEDS_REVIEW`).
   - Logika penayangan hasil siswa (`D-54`): nilai sementara sebelum publikasi vs nilai resmi setelah publikasi.

2. **E2E Integration Tests (`test/grading-and-publishing.e2e-spec.ts`):**
   - Penolakan Keras Admin: Admin mencoba mengakses antrean penilaian (`GET /teacher/grading/...`), koreksi nilai (`PATCH`), atau publikasi (`POST /teacher/publish/...`) $\rightarrow$ terbukti ditolak **HTTP 403 Forbidden** (`D-50`).
   - Alur Penilaian Guru:
     - Guru mengambil antrean lembar jawaban pengerjaan siswa.
     - Guru mengoreksi butir esai dan memberikan catatan guru.
     - Akumulasi skor akhir tersimpan di PostgreSQL fisik (`exam_attempts.final_score`).
   - Alur Publikasi Guru:
     - Guru memublikasikan hasil attempt siswa individual.
     - Guru memublikasikan hasil ujian massal per rombel kelas.
     - Guru membatalkan publikasi (`unpublish`).
   - Alur Siswa Melihat Hasil (`D-54`):
     - Sebelum publikasi: Siswa hanya dapat melihat `provisional_score` dan `unreviewed_essay_count`.
     - Setelah publikasi: Siswa dapat melihat `final_score` dan catatan guru.
