# ST4-06 — Dokumen Persiapan & Panduan Handoff Implementasi Modul Bank Soal & Wadah Ujian Guru (Multi-Kunci Normalisasi D-64)

**Tujuan Dokumen:** Memberikan spesifikasi teknis presisi, aturan baku yang telah dikunci (*locked decisions*), kontrak API, struktur DTO, dan panduan langkah demi langkah bagi pelaksana koding untuk mengeksekusi tiket **ST4-06 (Bank Soal, Wadah Ujian Guru, Asosiasi Butir Soal, dan Multi-Kunci Normalisasi D-64)**.  
**Tanggal Penyusunan:** 2026-11-02  
**Branch Kerja:** `stage4/st4-06-exam-and-questions`  
**Commit Acuan (HEAD):** `996efe4` (ST4-05 Checkpoint Dokumentasi)  
**Status Kesiapan:** **READY FOR IMPLEMENTATION (SIAP DIKERJAKAN)**  

---

## A. Ringkasan Fondasi dari ST4-01 s.d. ST4-05

Pelaksana koding bekerja di atas fondasi yang telah diverifikasi secara fisik:
1. **Database Aktif:** PostgreSQL 16 (`eduji_db`) pada `127.0.0.1:5432` dengan 18 tabel DDL lengkap (ST4-01).
2. **Koneksi Least-Privilege:** Backend menggunakan runtime user `eduji_app_user` (ST4-02).
3. **Data Master Tersedia (ST4-03 & ST4-05):**
   - 8 Rombel aktif (`3A` s.d. `6B`).
   - 5 Mata Pelajaran aktif (`Matematika`, `Bahasa Indonesia`, `Pendidikan Agama Islam`, `Ilmu Pengetahuan Alam`, `Bahasa Arab`).
   - Profil Sekolah: `'SDIT Al-Farih'`.
   - Akun Pengguna Bawaan: `admin` (Role `'ADMIN'`), `guru` (Role `'TEACHER'`).
4. **Modul Auth & Master Data Aktif (ST4-04 & ST4-05):**
   - `JwtAuthGuard`, `RolesGuard`, `@Roles('ADMIN', 'TEACHER')`, dan `@CurrentUser()` siap memproteksi controller guru/admin.
   - Pipa validasi global `ValidationPipe` aktif di `app.setup.ts`.

---

## B. Batasan & Prinsip Wajib Pemilik Proyek (Locked Decisions)

### 1. Multi-Kunci Jawaban Singkat & Normalisasi Kunci (`D-64`)
- Pada soal tipe `SHORT_ANSWER`, siswa SD sering menjawab dengan variasi ejaan atau kapitalisasi/spasi yang setara.
- Kolom `questions.alt_keys` bertipe `JSONB` wajib memuat array string alternatif jawaban yang sah:
  - Contoh: `answer_key: "Al-Qur'an"`, `alt_keys: ["Al Quran", "Alquran", "al-quran"]`.
- **Aturan Validasi Backend:**
  - Setiap string di dalam `alt_keys` wajib dinormalisasi otomatis (trim, non-kosong).
  - Dilarang memasukkan duplikasi nilai di dalam `alt_keys`.
  - Tipe soal `MULTIPLE_CHOICE` dan `TRUE_FALSE` tidak menggunakan `alt_keys` (default `'[]'::jsonb`).

### 2. Tipe Soal yang Didukung (`chk_questions_type`)
Database membatasi jenis butir soal ke dalam tepat 4 tipe:
1. `'MULTIPLE_CHOICE'`: Pilihan ganda (kunci: opsi huruf, misal `'A'`, `'B'`, `'C'`, `'D'`).
2. `'TRUE_FALSE'`: Benar/Salah (kunci: `'TRUE'` atau `'FALSE'`).
3. `'SHORT_ANSWER'`: Isian singkat (kunci utama `answer_key` + array multi-kunci `alt_keys` `D-64`).
4. `'ESSAY'`: Uraian bebas (kunci jawaban `answer_key` bersifat rubrik panduan bagi guru, `alt_keys: []`).

### 3. Pemisahan Wadah Ujian vs Akses Jadwal Kelas (`D-40` vs `D-39`)
- **Ruang Lingkup ST4-06 Murni:** Mengelola tabel `exams`, `questions`, dan relasi `exam_questions` (penyusunan butir soal ke dalam wadah ujian).
- **Ruang Lingkup ST4-07:** Penjadwalan buka/tutup akses kelas (`exam_class_accesses`), override manual (`D-59`), dan izin remedial (`D-42`). Pelaksana koding ST4-06 **dilarang** mengimplementasikan logika penjadwalan kelas terlebih dahulu.

### 4. Integritas Nomor Urut Soal Ujian (`uq_exam_questions_display_order`)
- Kolom `exam_questions.display_order` bersifat unik per ujian (`UNIQUE (exam_id, display_order)`).
- Urutan soal dimulai dari `1`, `2`, `3`, dst.
- Penambahan, penghapusan, atau penyusunan ulang butir soal wajib menjaga keunikan urutan tampilan ini tanpa melanggar constraint database.

### 5. Snapshot Butir Soal Ujian (`question_snapshot` `OQ-25`)
- Saat soal dimasukkan ke dalam wadah ujian (`exam_questions`), backend menyalin snapshot data soal (konten teks, bobot, kunci jawaban, referensi lampiran) ke dalam kolom `question_snapshot` bertipe `JSONB`.
- Tujuannya: Jika guru mengedit butir soal di Bank Soal di kemudian hari, ujian yang sudah dirancang atau sedang berlangsung tidak mengalami perubahan mendadak.

### 6. Proteksi Rahasia Kunci Jawaban
- Endpoint pengambilan detail ujian untuk siswa (di tiket mendatang) tidak boleh membocorkan `answer_key` atau `alt_keys`.
- Pada ST4-06, seluruh endpoint beroperasi di bawah konteks Guru dan Admin (`@Roles('ADMIN', 'TEACHER')`). Guru pembuat soal atau guru pengampu mapel berhak melihat dan mengelola kunci jawaban.

---

## C. Kontrak Spesifikasi REST API ST4-06

Prefix global: `/api/v1`

### 1. Bank Soal Guru & Admin (`/api/v1/questions`)
- `GET /api/v1/questions` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Query params: `subject_id` (opsional), `question_type` (opsional), `search` (opsional), `include_inactive` (boolean, default false).
  - Mengembalikan daftar soal yang aktif beserta bobot dan tipe.
- `POST /api/v1/questions` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Request:
    ```json
    {
      "subject_id": "uuid-mapel",
      "question_type": "SHORT_ANSWER",
      "content": "Kitab suci umat Islam adalah...",
      "weight": 2.0,
      "answer_key": "Al-Qur'an",
      "alt_keys": ["Al Quran", "Alquran", "al-quran"]
    }
    ```
  - Validasi: `question_type` valid, `subject_id` terdaftar, `weight >= 0`. `created_by` diisi otomatis dari `req.user.id`.
- `GET /api/v1/questions/:id` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Detail butir soal beserta kunci dan metadata lampiran.
- `PATCH /api/v1/questions/:id` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Request: update `content`, `weight`, `answer_key`, `alt_keys`, `is_active`.
- `DELETE /api/v1/questions/:id` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Jika soal sudah terdaftar di `exam_questions` $\rightarrow$ lakukan **Soft Delete** (`is_active = FALSE`).
  - Jika soal belum pernah dimasukkan ke ujian mana pun $\rightarrow$ lakukan **Hard Delete** (`DELETE FROM questions`).

### 2. Wadah Ujian Guru & Admin (`/api/v1/exams`)
- `GET /api/v1/exams` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Query params: `subject_id` (opsional), `is_archived` (boolean, default false).
  - Mengembalikan daftar wadah ujian, nama mapel, pembuat, dan total butir soal.
- `POST /api/v1/exams` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Request:
    ```json
    {
      "title": "Penilaian Harian Bab 1 Matematika",
      "subject_id": "uuid-mapel"
    }
    ```
  - `created_by` disematkan otomatis dari `req.user.id`.
- `GET /api/v1/exams/:id` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Detail wadah ujian beserta daftar butir soal yang telah terasosiasi (terurut berdasarkan `display_order`).
- `PATCH /api/v1/exams/:id` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Request: update `title`, `is_archived`.
- `DELETE /api/v1/exams/:id` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Hapus wadah ujian (ditolak dengan HTTP 400 jika sudah ada rekaman pengerjaan di `exam_attempts` atau sudah memiliki relasi jadwal).

### 3. Asosiasi Butir Soal ke Ujian (`/api/v1/exams/:id/questions`)
- `POST /api/v1/exams/:id/questions` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Menautkan butir soal dari Bank Soal ke wadah ujian:
    ```json
    {
      "question_id": "uuid-soal",
      "display_order": 1,
      "weight_override": 2.5
    }
    ```
  - Server otomatis membekukan `question_snapshot` dari data soal terkini (`OQ-25`).
- `POST /api/v1/exams/:id/questions/batch` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Menautkan beberapa soal sekaligus dalam satu transaksi atomik.
- `DELETE /api/v1/exams/:id/questions/:questionId` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Melepas tautan butir soal dari ujian (sebelum ujian dimulai siswa).
- `PATCH /api/v1/exams/:id/questions/reorder` (Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`)
  - Request: `[{ "question_id": "uuid-soal", "display_order": 1 }, ...]`
  - Menyusun ulang urutan soal secara atomik tanpa memicu konflik unique constraint `uq_exam_questions_display_order`.

---

## D. Struktur Berkas yang Direkomendasikan

```
backend/src/modules/
├── questions/
│   ├── dto/
│   │   ├── create-question.dto.ts
│   │   └── update-question.dto.ts
│   ├── questions.controller.ts
│   ├── questions.service.ts
│   ├── questions.module.ts
│   └── questions.service.spec.ts
└── exams/
    ├── dto/
    │   ├── create-exam.dto.ts
    │   ├── update-exam.dto.ts
    │   ├── add-exam-question.dto.ts
    │   ├── batch-add-exam-questions.dto.ts
    │   └── reorder-exam-questions.dto.ts
    ├── exams.controller.ts
    ├── exams.service.ts
    ├── exams.module.ts
    └── exams.service.spec.ts
```

---

## E. Rencana Pengujian Otomatis

1. **Unit Tests:**
   - Validasi DTO: penolakan `weight < 0`, validasi tipe soal `chk_questions_type`.
   - Logika normalisasi array `alt_keys` (menghapus string kosong dan duplikasi).
   - Snapshot generator: pembekuan data soal ke `question_snapshot`.
2. **E2E Integration Tests (`test/questions-and-exams.e2e-spec.ts`):**
   - Guru membuat bank soal dengan `SHORT_ANSWER` dan multi-kunci `alt_keys` (`D-64`).
   - Guru membuat wadah ujian dan menautkan soal dengan nomor urut `1, 2, 3`.
   - Pengujian reorder soal secara atomik.
   - Siswa mencoba mengakses endpoint manajemen bank soal/ujian $\rightarrow$ ditolak HTTP 401/403.
   - Pengecekan snapshot `question_snapshot` di PostgreSQL 16.
