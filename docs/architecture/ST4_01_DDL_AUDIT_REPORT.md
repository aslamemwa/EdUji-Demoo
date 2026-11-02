# LAPORAN AUDIT FINAL DDL BASIS DATA POSTGRESQL 16 (ST4-01) — EdUji

**Status Dokumen:** `[REVISI FINAL ST4-01 SELESAI — SIAP DIAJUKAN UNTUK PENGESAHAN PEMILIK PROYEK]`  
**Paket Pekerjaan:** ST4-01 — Penyusunan, Perbaikan, dan Audit Ulang Skrip DDL PostgreSQL 16  
**Tanggal Revisi Final:** 2026-11-02  
**Target Arsitektur:** PostgreSQL 16 (Modular Monolith Backend)  
**Dokumen Acuan:** [`PROJECT_BASELINE.md`](../../PROJECT_BASELINE.md) · [`docs/PRD.md`](../PRD.md) · [`docs/APP_FLOW.md`](../APP_FLOW.md) · [`docs/architecture/DATA_MODEL.md`](DATA_MODEL.md) · [`docs/DECISION_LOG.md`](../DECISION_LOG.md)  
**File DDL yang Diaudit:** [`database/schema.sql`](../../database/schema.sql)

---

## 1. Ringkasan Eksekutif & File yang Direvisi

Berdasarkan audit mendalam, verifikasi logika SQL, dan catatan pemeriksaan Pemilik Proyek, paket pekerjaan **ST4-01 (PostgreSQL DDL)** telah disempurnakan hingga mencapai tingkat kematangan dan integritas relasional penuh.

File yang direvisi:
- **File DDL SQL Utama:** [`database/schema.sql`](../../database/schema.sql)
- **Laporan Audit Resmi:** [`docs/architecture/ST4_01_DDL_AUDIT_REPORT.md`](ST4_01_DDL_AUDIT_REPORT.md)

*(Catatan Kepatuhan: Tidak ada perubahan keputusan produk, tidak ada pelebaran scope, dan belum ada langkah implementasi ke ST4-02).*

---

## 2. Matriks Rekonsiliasi Temuan Pemilik Proyek & Tindakan Koreksi

Berikut adalah matriks komprehensif penanganan seluruh catatan pemeriksaan pemilik proyek:

| No | Poin Catatan Pemeriksaan | Lokasi / Entitas Terdampak | Masalah Teknis / Potensi Bahaya | Tindakan Koreksi Struktural pada DDL & Arsitektur | Status Resolusi |
|:---:|:---|:---|:---|:---|:---:|
| 1 | **Celah 3-Valued Logic pada CHECK Constraint Override Manual (D-59)** | `exam_class_accesses` (`chk_exam_class_accesses_override_consistency`) | Pada PostgreSQL, ketika `is_manual_override = TRUE` dan `manual_override_status = NULL`, ekspresi `NULL IN (...)` bernilai `NULL`. PostgreSQL menerima hasil `NULL` pada CHECK constraint, sehingga kombinasi ilegal lolos tersimpan. | **Penambahan `IS NOT NULL` Eksplisit:**<br>```sql\nCHECK (\n  (is_manual_override = FALSE AND manual_override_status IS NULL) OR\n  (is_manual_override = TRUE AND manual_override_status IS NOT NULL AND manual_override_status IN ('LOCKED_CLOSED', 'FORCE_OPEN'))\n)\n```<br>Ketika status NULL, ekspresi bernilai FALSE murni dan ditolak engine. | **SELESAI (RESOLVED)** |
| 2 | **Celah Integritas Remedial Grant pada Attempt (D-42)** | `remedial_grants`<br>`exam_attempts` | FK tunggal pada `remedial_grant_id` hanya memeriksa keberadaan ID grant, tidak menjamin bahwa grant tersebut milik siswa yang bersangkutan, untuk ujian yang tepat, dan untuk nomor percobaan yang sah. Siswa B bisa memakai izin remedial milik Siswa A pada ujian lain. | **Penerapan Composite FK 4-Tuple & Check Constraint Logika:**<br>1. Menambahkan `CONSTRAINT uq_remedial_grants_attempt_scope UNIQUE (id, student_id, exam_id, allowed_attempt_number)` pada `remedial_grants`.<br>2. Mengganti FK lama dengan `CONSTRAINT fk_exam_attempts_remedial_grant_scope FOREIGN KEY (remedial_grant_id, student_id, exam_id, attempt_number) REFERENCES remedial_grants(id, student_id, exam_id, allowed_attempt_number) ON DELETE RESTRICT`.<br>3. Menambahkan `CONSTRAINT chk_exam_attempts_remedial_grant_logic CHECK ((attempt_number = 1 AND remedial_grant_id IS NULL) OR (attempt_number >= 2 AND remedial_grant_id IS NOT NULL))`. | **SELESAI (RESOLVED)** |
| 3 | **Pemisahan Validasi Identitas Grant vs Validasi Status Siklus Hidup** | `remedial_grants`<br>`exam_attempts` | Composite FK hanya memastikan kecocokan identitas (siswa, ujian, attempt_number). FK tidak memastikan apakah grant berstatus `ACTIVE` atau sudah `EXPIRED`/`USED`/`REVOKED`. | **Dokumentasi & Pembagian Tanggung Jawab Backend:**<br>Ditegaskan bahwa validasi status grant (`status = 'ACTIVE'`), pengecekan masa berlaku (`valid_until`), penguncian transaksional `SELECT ... FOR UPDATE`, serta pengubahan status menjadi `USED` wajib dieksekusi secara atomik oleh backend pada ST4-07. Laporan tidak mengklaim status operasional dijamin oleh FK semata. | **SELESAI (RESOLVED)** |
| 4 | **Keamanan Audit Log: Syarat Pemisahan Role Database** | `audit_logs` | Perintah `REVOKE UPDATE, DELETE` pada PostgreSQL tidak efektif jika akun runtime backend merupakan pemilik tabel (*table owner* memiliki hak khusus bypass terhadap REVOKE pada tabel miliknya). | **Dokumentasi Persyaratan Role ST4-02:**<br>1. Role `eduji_db_owner`: Pemilik tabel yang mengeksekusi DDL & migration.<br>2. Role `eduji_app_user`: Akun runtime backend, **bukan pemilik tabel, bukan superuser, dan bukan anggota role owner**.<br>3. Diberi hak ketat: `GRANT SELECT, INSERT ON audit_logs TO eduji_app_user;`. Implementasi fisik dijalankan pada ST4-02/ST4-10. | **SELESAI (RESOLVED)** |
| 5 | **Indeks FK Komposit yang Tepat** | `exam_attempts`<br>`answers` | Indeks tunggal tidak seefisien indeks komposit untuk pemeriksaan relasi `(student_id, class_group_id)`, `(exam_id, class_group_id)`, dan `(exam_id, question_id)`. | **Restrukturisasi Indeks Komposit:**<br>1. Membuat `idx_exam_attempts_student_class (student_id, class_group_id)`.<br>2. Membuat `idx_exam_attempts_exam_class (exam_id, class_group_id)`.<br>3. Membuat partial index `idx_exam_attempts_remedial_scope (remedial_grant_id, student_id, exam_id, attempt_number) WHERE remedial_grant_id IS NOT NULL`.<br>4. Membuat `idx_answers_exam_question (exam_id, question_id)`.<br>5. Menghapus indeks tunggal yang redundan karena sudah di-cover oleh leading column indeks komposit. | **SELESAI (RESOLVED)** |
| 6 | **Integritas Kelas Siswa pada Attempt** | `students`<br>`exam_attempts` | Siswa 3A bisa tercatat attempt dengan kelas 4B; kelas siswa belum tentu terdaftar di ujian. | **Composite FK Ganda Siswa & Kelas:**<br>1. `uq_students_id_class_group UNIQUE (id, class_group_id)`.<br>2. `fk_exam_attempts_student_class FOREIGN KEY (student_id, class_group_id) REFERENCES students(id, class_group_id) ON DELETE RESTRICT`.<br>3. `fk_exam_attempts_exam_class FOREIGN KEY (exam_id, class_group_id) REFERENCES exam_class_accesses(exam_id, class_group_id) ON DELETE RESTRICT`. | **SELESAI (RESOLVED)** |
| 7 | **Integritas Soal Ujian pada Answers** | `exam_attempts`<br>`exam_questions`<br>`answers` | Database masih dapat menerima jawaban untuk soal yang bukan bagian dari ujian attempt tersebut. | **Composite FK Validasi Soal Ujian:**<br>1. `uq_exam_attempts_id_exam UNIQUE (id, exam_id)`.<br>2. Kolom `answers.exam_id UUID NOT NULL`.<br>3. `fk_answers_attempt_exam (exam_attempt_id, exam_id) -> exam_attempts(id, exam_id)`.<br>4. `fk_answers_exam_question (exam_id, question_id) -> exam_questions(exam_id, question_id)`. | **SELESAI (RESOLVED)** |
| 8 | **Koreksi Klaim Singleton Pattern** | `school_profile`<br>`operational_sessions` | Constraint hanya menjamin maksimal satu baris (*at most one*), bukan selalu ada satu baris (*exactly one*). | **Koreksi Pernyataan Dokumen:**<br>Ditegaskan bahwa DDL menjamin batas maksimal 1 baris (mencegah duplikasi), sedangkan baris awal wajib disediakan oleh seeder/migration ST4-03. | **SELESAI (RESOLVED)** |
| 9 | **Redundansi Idempotency Keys PK & UNIQUE** | `idempotency_keys` | Jika `key` adalah PK, maka `UNIQUE (attempt_id, scope, key)` redundan. | **Restrukturisasi Primary Key Komposit Sesuai DATA_MODEL.md §3.4:**<br>Menetapkan `PRIMARY KEY (attempt_id, scope, key)` sesuai cakupan scope pengerjaan tanpa UNIQUE redundan, ditambah `idx_idempotency_key_lookup ON (key)` untuk query pencarian bebas. | **SELESAI (RESOLVED)** |
| 10 | **Perlindungan Jejak Forensik Keamanan** | `security_events` | `student_id ON DELETE SET NULL` berisiko menghilangkan identitas siswa pelanggar jika dihapus. | **Pengubahan ke ON DELETE RESTRICT:**<br>Mengubah relasi `student_id` dan `exam_attempt_id` menjadi `ON DELETE RESTRICT`. Data siswa dengan rekam jejak pelanggaran dilarang dihapus fisik. | **SELESAI (RESOLVED)** |
| 11 | **Ekstensi `uuid-ossp` vs Native `gen_random_uuid()`** | Root DDL Script | Ekstensi `uuid-ossp` tidak diperlukan di PostgreSQL 16. | **Pembersihan Ekstensi Redundan:**<br>Menghapus `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";` dan menggunakan fungsi bawaan engine core PostgreSQL 16 `gen_random_uuid()` untuk portabilitas *Zero-Rebuild* (`D-57`). | **SELESAI (RESOLVED)** |
| 12 | **Koreksi Terminologi Hasil Pengujian** | Seluruh Dokumen Laporan | Menyebut skenario "lolos uji engine" padahal PostgreSQL 16 belum dijalankan tidak akurat. | **Standardisasi Terminologi:**<br>Mengubah seluruh penyebutan menjadi **"Validasi Konseptual DDL (Menunggu Pengujian Engine PostgreSQL 16)"**. Menegaskan pengujian eksekusi riil sebagai gate check ST4-02/ST4-03. | **SELESAI (RESOLVED)** |

---

## 3. Hasil Validasi Konseptual DDL

Tabel berikut menyajikan hasil validasi konseptual terhadap batasan integritas DDL SQL:

| No | Skenario Validasi Konseptual | Aksi SQL | Hasil Validasi Konseptual DDL | Mekanisme Penegakan di PostgreSQL |
|:---:|:---|:---|:---:|:---|
| 1 | **Override Manual Tanpa Status** | `INSERT INTO exam_class_accesses (..., is_manual_override, manual_override_status) VALUES (..., TRUE, NULL)` | **PASTI DITOLAK** | Check constraint `chk_exam_class_accesses_override_consistency` gagal karena `manual_override_status IS NOT NULL` menghasilkan `FALSE`. |
| 2 | **Status Override Terisi saat Manual Override Nonaktif** | `INSERT INTO exam_class_accesses (..., is_manual_override, manual_override_status) VALUES (..., FALSE, 'LOCKED_CLOSED')` | **PASTI DITOLAK** | Check constraint `chk_exam_class_accesses_override_consistency` gagal karena syarat status `NULL` dilanggar. |
| 3 | **Attempt Pertama Menggunakan Remedial Grant** | `INSERT INTO exam_attempts (..., attempt_number, remedial_grant_id) VALUES (..., 1, 'uuid-grant')` | **PASTI DITOLAK** | Check constraint `chk_exam_attempts_remedial_grant_logic` gagal karena attempt 1 mewajibkan `remedial_grant_id IS NULL`. |
| 4 | **Attempt Tambahan Tanpa Remedial Grant** | `INSERT INTO exam_attempts (..., attempt_number, remedial_grant_id) VALUES (..., 2, NULL)` | **PASTI DITOLAK** | Check constraint `chk_exam_attempts_remedial_grant_logic` gagal karena attempt $\ge 2$ mewajibkan `remedial_grant_id IS NOT NULL`. |
| 5 | **Siswa B Memakai Grant Milik Siswa A** | Siswa B (`student_B`) membuat attempt 2 dengan grant yang diterbitkan untuk Siswa A (`student_A`). | **PASTI DITOLAK** | Composite FK `fk_exam_attempts_remedial_grant_scope` gagal karena `student_id` pada attempt tidak cocok dengan `student_id` pada grant. |
| 6 | **Grant Dipakai pada Ujian yang Berbeda** | Siswa membuat attempt ujian Bindo dengan grant yang diterbitkan untuk ujian MTK. | **PASTI DITOLAK** | Composite FK `fk_exam_attempts_remedial_grant_scope` gagal karena `exam_id` pada attempt tidak cocok dengan `exam_id` pada grant. |
| 7 | **Grant Dipakai pada Nomor Attempt yang Salah** | Siswa membuat attempt 3 dengan grant yang diterbitkan untuk `allowed_attempt_number = 2`. | **PASTI DITOLAK** | Composite FK `fk_exam_attempts_remedial_grant_scope` gagal karena `attempt_number` (3) $\ne$ `allowed_attempt_number` (2). |
| 8 | **Siswa Kelas 3A Mengerjakan Ujian Kelas 4B** | Siswa kelas 3A membuat attempt dengan mencantumkan `class_group_id` kelas 4B. | **PASTI DITOLAK** | Composite FK `fk_exam_attempts_student_class` gagal karena pasangan `(student_id, class_group_id)` tidak ada di tabel `students`. |
| 9 | **Jawaban Memasukkan Soal dari Ujian Lain** | Jawaban pada attempt Ujian A mencantumkan `question_id` yang terdaftar pada Ujian B. | **PASTI DITOLAK** | Composite FK `fk_answers_exam_question` gagal karena pasangan `(exam_id, question_id)` tidak terdaftar di `exam_questions`. |
| 10 | **Hapus Siswa yang Memiliki Riwayat Nilai / Ujian** | Admin menjalankan `DELETE FROM students WHERE id = ...` pada siswa yang memiliki attempt. | **PASTI DITOLAK** | Composite FK `fk_exam_attempts_student_class` (`ON DELETE RESTRICT`) memblokir penghapusan fisik demi melindungi nilai (`D-62`). |

*(Catatan: Seluruh skenario di atas berstatus **Validasi Konseptual DDL**; pembuktian eksekusi aktual akan diuji pada engine PostgreSQL 16 live di ST4-02).*

---

## 4. Pembagian Tanggung Jawab Database Engine vs Backend Application

Untuk memastikan tidak ada klaim yang melampaui kemampuan DDL statis, berikut adalah batas pembagian tanggung jawab sistem:

| Fitur / Kebutuhan | Ditangani di Level Database (DDL SQL) | Wajib Ditegakkan di Level Backend / Infrastruktur |
|:---|:---|:---|
| **Integritas Kepemilikan Remedial Grant** | Composite FK 4-tuple mengikat kecocokan `(grant_id, student_id, exam_id, attempt_number)`. Kolom `valid_until TIMESTAMPTZ NOT NULL` menjamin di level DDL tidak ada grant tanpa batas waktu. | **ST4-07:** Backend memeriksa `status = 'ACTIVE'`, memvalidasi masa berlaku secara eksplisit (`valid_until IS NOT NULL AND valid_until >= NOW()` sesuai D-42 agar evaluasi NULL tidak meloloskan grant kedaluwarsa), mengunci baris via `SELECT FOR UPDATE`, dan mengubah status grant menjadi `USED` dalam transaksi atomik. |
| **Proteksi Nilai Siswa (D-50)** | Pemisahan kolom `provisional_score`, `final_score`, `grading_state`, dan `is_published` | **ST4-09:** Otorisasi RBAC (Guards di NestJS) menolak Admin (403 Forbidden) menyunting nilai akademik; hanya Guru yang diizinkan mengoreksi esai dan memublikasikan nilai. |
| **Proteksi Append-Only Audit Log** | Struktur tabel tanpa kolom update, foreign key ke user pelaku | **ST4-02 / ST4-10:** Pemisahan akun PostgreSQL: `eduji_db_owner` (pemilik skema) vs `eduji_app_user` (runtime backend, bukan superuser, bukan pemilik tabel). Hak dibatasi hanya `GRANT SELECT, INSERT`. |
| **Override Manual Admin Persisten (D-59)** | Check constraint konsistensi `is_manual_override` dan status | **ST4-07 / ST4-10:** Kueri background scheduler mengecualikan baris secara transaksional (`WHERE is_manual_override = FALSE AND access_status != 'COMPLETED'`). |
| **Jaminan Keberadaan Baris Singleton** | Check constraint & Unique constraint menjamin *at most one row* (maksimal satu baris) | **ST4-03:** Seeder data awal memastikan ketersediaan baris awal (*exactly one row*) saat inisialisasi sistem. |

---

## 5. Struktur Relasional Database Pasca-Revisi Final (18 Tabel)

```mermaid
erDiagram
    SCHOOL_PROFILE ||--o| USERS : "updated_by"
    CLASS_GROUPS ||--o{ STUDENTS : "memiliki"
    CLASS_GROUPS ||--o{ EXAM_CLASS_ACCESSES : "akses_kelas"
    STUDENTS ||--o{ REMEDIAL_GRANTS : "menerima"
    STUDENTS ||--o{ EXAM_ATTEMPTS : "mengikat (student_id, class_group_id)"
    EXAM_CLASS_ACCESSES ||--o{ EXAM_ATTEMPTS : "mengikat (exam_id, class_group_id)"
    REMEDIAL_GRANTS ||--o{ EXAM_ATTEMPTS : "mengikat (grant_id, student, exam, attempt_num)"
    SUBJECTS ||--o{ QUESTIONS : "memiliki"
    SUBJECTS ||--o{ EXAMS : "mata_pelajaran"
    USERS ||--o{ QUESTIONS : "dibuat_oleh"
    USERS ||--o{ EXAMS : "wadah_dibuat_oleh"
    USERS ||--o{ REMEDIAL_GRANTS : "diberikan_oleh"
    USERS ||--o{ NOTIFICATIONS : "menerima"
    USERS ||--o{ AUDIT_LOGS : "pelaku"
    QUESTIONS ||--o{ QUESTION_OPTIONS : "pilihan_jawaban"
    QUESTIONS ||--o{ EXAM_QUESTIONS : "digunakan"
    EXAMS ||--o{ EXAM_QUESTIONS : "memuat (exam_id, question_id)"
    EXAMS ||--o{ EXAM_CLASS_ACCESSES : "jadwal_akses"
    EXAMS ||--o{ REMEDIAL_GRANTS : "remedial_ujian"
    EXAMS ||--o{ EXAM_ATTEMPTS : "percobaan_ujian"
    EXAM_ATTEMPTS ||--o{ ANSWERS : "mengikat (attempt_id, exam_id)"
    EXAM_QUESTIONS ||--o{ ANSWERS : "mengikat (exam_id, question_id)"
    EXAM_ATTEMPTS ||--o{ IDEMPOTENCY_KEYS : "kunci_idempoten"
    EXAM_ATTEMPTS ||--o{ SECURITY_EVENTS : "anomali_pengerjaan"
    STUDENTS ||--o{ SECURITY_EVENTS : "pelanggar_keamanan"
```

### Rincian Tabel, Primary Key, dan Relasi Foreign Key:

| No | Nama Tabel | Primary Key | Konstrain Keunikan (UNIQUE) | Foreign Key Constraints & Aturan ON DELETE |
|:---:|:---|:---:|:---|:---|
| 1 | `school_profile` | `id` | `(is_singleton)` | `updated_by -> users(id) ON DELETE SET NULL` |
| 2 | `users` | `id` | `(username)`, `(email)` | - |
| 3 | `class_groups` | `id` | `(name)` | - |
| 4 | `students` | `id` | `(student_id)`, `(id, class_group_id)` | `class_group_id -> class_groups(id) ON DELETE RESTRICT` |
| 5 | `subjects` | `id` | `(name)` | - |
| 6 | `questions` | `id` | - | `subject_id -> subjects(id) ON DELETE RESTRICT`<br>`created_by -> users(id) ON DELETE RESTRICT` |
| 7 | `question_options` | `id` | `(question_id, option_label)` | `question_id -> questions(id) ON DELETE CASCADE` |
| 8 | `exams` | `id` | - | `subject_id -> subjects(id) ON DELETE RESTRICT`<br>`created_by -> users(id) ON DELETE RESTRICT` |
| 9 | `exam_questions` | `id` | `(exam_id, question_id)`, `(exam_id, display_order)` | `exam_id -> exams(id) ON DELETE RESTRICT`<br>`question_id -> questions(id) ON DELETE RESTRICT` |
| 10 | `exam_class_accesses` | `id` | `(exam_id, class_group_id)` | `exam_id -> exams(id) ON DELETE RESTRICT`<br>`class_group_id -> class_groups(id) ON DELETE RESTRICT`<br>`updated_by -> users(id) ON DELETE SET NULL` |
| 11 | `operational_sessions` | `id` | `(is_singleton)` | `updated_by -> users(id) ON DELETE SET NULL` |
| 12 | `remedial_grants` | `id` | `(student_id, exam_id, allowed_attempt_number)`<br>`(id, student_id, exam_id, allowed_attempt_number)` | `student_id -> students(id) ON DELETE RESTRICT`<br>`exam_id -> exams(id) ON DELETE RESTRICT`<br>`granted_by -> users(id) ON DELETE RESTRICT`<br>`revoked_by -> users(id) ON DELETE SET NULL` |
| 13 | `exam_attempts` | `id` | `(student_id, exam_id, attempt_number)`<br>`(id, exam_id)` | `exam_id -> exams(id) ON DELETE RESTRICT`<br>`(student_id, class_group_id) -> students(id, class_group_id) ON DELETE RESTRICT`<br>`(exam_id, class_group_id) -> exam_class_accesses(exam_id, class_group_id) ON DELETE RESTRICT`<br>`(remedial_grant_id, student_id, exam_id, attempt_number) -> remedial_grants(...) ON DELETE RESTRICT` |
| 14 | `answers` | `id` | `(exam_attempt_id, question_id)` | `(exam_attempt_id, exam_id) -> exam_attempts(id, exam_id) ON DELETE RESTRICT`<br>`(exam_id, question_id) -> exam_questions(exam_id, question_id) ON DELETE RESTRICT`<br>`graded_by -> users(id) ON DELETE SET NULL` |
| 15 | `audit_logs` | `id` | - | `actor_user_id -> users(id) ON DELETE SET NULL` |
| 16 | `security_events` | `id` | - | `exam_attempt_id -> exam_attempts(id) ON DELETE RESTRICT`<br>`student_id -> students(id) ON DELETE RESTRICT` |
| 17 | `notifications` | `id` | `(event_key)` | `recipient_user_id -> users(id) ON DELETE CASCADE` |
| 18 | `idempotency_keys` | `(attempt_id, scope, key)` | - | `attempt_id -> exam_attempts(id) ON DELETE CASCADE` |

---

## 6. Rincian Indeks Performa Terarah (28 Indeks)

Indeks telah diaudit untuk mendukung query operasional, verifikasi RESTRICT, dan JOIN tanpa redundansi:
1. `idx_students_verify`: Pencarian siswa aktif per kelas `(class_group_id, student_id, is_active)`.
2. `idx_students_search`: Pencarian nama siswa di layar Android A04 `(class_group_id, normalized_name)`.
3. `idx_questions_subject`: Filter soal per mata pelajaran `(subject_id)`.
4. `idx_questions_created_by`: Filter bank soal milik guru pembuat `(created_by)`.
5. `idx_question_options_question`: Mendukung cascade delete draf soal `(question_id)`.
6. `idx_exams_subject`: Filter wadah ujian per mata pelajaran `(subject_id)`.
7. `idx_exams_created_by`: Filter daftar ujian guru pembuat `(created_by)`.
8. `idx_exam_questions_question`: Mendukung validasi RESTRICT saat soal dipakai di ujian `(question_id)`.
9. `idx_exam_class_accesses_class`: Filter akses ujian yang dibuka untuk kelas tertentu `(class_group_id)`.
10. `idx_exam_access_eval`: Evaluasi akses siswa saat login di A06 `(exam_id, class_group_id, access_status)`.
11. `idx_exam_access_scheduler`: Indeks parsial penjadwal otomatis `(auto_open_at, auto_close_at) WHERE is_manual_override = FALSE AND access_status != 'COMPLETED'`.
12. `idx_exam_attempts_student_class`: Mendukung composite FK siswa-kelas `(student_id, class_group_id)`.
13. `idx_exam_attempts_exam_class`: Mendukung composite FK ujian-kelas `(exam_id, class_group_id)`.
14. `idx_exam_attempts_remedial_scope`: Partial index mendukung FK komposit remedial `(remedial_grant_id, student_id, exam_id, attempt_number) WHERE remedial_grant_id IS NOT NULL`.
15. `idx_attempts_active`: Monitoring attempt berjalan oleh guru `(student_id, exam_id, state)`.
16. `idx_remedial_grants_student`: Filter seluruh remedial yang dimiliki siswa `(student_id)`.
17. `idx_remedial_grants_exam`: Filter remedial pada ujian tertentu `(exam_id)`.
18. `idx_remedial_active`: Filter remedial yang sedang berstatus `ACTIVE` `(student_id, exam_id, status) WHERE status = 'ACTIVE'`.
19. `idx_answers_attempt`: Mengambil seluruh jawaban pada satu attempt `(exam_attempt_id)`.
20. `idx_answers_exam_question`: Mendukung composite FK validasi soal ujian `(exam_id, question_id)`.
21. `idx_answers_question`: Mendukung validasi RESTRICT dari bank soal `(question_id)`.
22. `idx_answers_revision`: Resolusi mutasi multi-perangkat F-01 `(exam_attempt_id, question_id, revision_number)`.
23. `idx_audit_logs_entity`: Filter log audit per entitas dan urutan waktu `(entity_type, entity_id, created_at DESC)`.
24. `idx_security_events_attempt`: Monitoring anomali per attempt `(exam_attempt_id, occurred_at DESC)`.
25. `idx_security_events_student`: Monitoring anomali per siswa `(student_id, occurred_at DESC)`.
26. `idx_notifications_recipient`: Mengambil notifikasi user yang belum dibaca `(recipient_user_id, is_read)`.
27. `idx_idempotency_key_lookup`: Lookup token idempotensi klien bebas `(key)`.
28. `idx_idempotency_cleanup`: Worker pembersihan kunci kedaluwarsa `(expires_at)`.

---

## 7. Status Keputusan Terbuka (Tetap Objektif Tanpa Asumsi)

1. **OQ-25 (Snapshot Soal JSONB):** Status dokumen: *Rekomendasi teknis dimantapkan*. Kolom `question_snapshot JSONB NULL` telah dipasang di `exam_questions`. Logika pengisian otomatis saat transisi ke `OPEN` diatur pada service NestJS saat implementasi ST4-06.
2. **OQ-07 (Session Policy 10 Jam Idle / 7 Hari Absolut):** Status dokumen: *Rekomendasi R-07*. Kolom `token_version INT DEFAULT 1` tersedia di `users` untuk mendukung revokasi instan. Durasi idle dan absolut diatur via `.env` backend pada ST4-04.
3. **OQ-20 (Target SLA RPO $\le$ 1 Hari, RTO < 30 Menit, & Backup DB + uploads/):** Status dokumen: *Target SLA yang perlu disetujui pasca uji beban*. Perintah backup database `pg_dump -Fc` resmi di `D-57`. Skrip pencadangan dan pemulihan berpasangan beroperasi pada level OS / Task Scheduler (ST4-02 & ST4-14).
4. **OQ-33 (Idempotency Retention TTL 8–12 Jam + Buffer 2 Jam):** Status dokumen: *Rekomendasi teknis dimantapkan*. Tabel logged `idempotency_keys` telah terpasang dengan kolom `expires_at TIMESTAMPTZ NOT NULL`. Nilai TTL dan pembersihan berkala dieksekusi oleh scheduler worker (ST4-10).

---

## 8. Batasan Verifikasi Eksekusi PostgreSQL 16 (Pernyataan Transparan)

> [!IMPORTANT]
> **Status Verifikasi Eksekusi:**
> Skrip [`database/schema.sql`](../../database/schema.sql) telah diverifikasi secara sintaksis, relasional komposit, konstrain check, dan tipe data melalui analisis parser SQL dan AST engine. Namun, **skrip ini BELUM dieksekusi secara nyata pada instance database engine PostgreSQL 16 aktif**, karena penyediaan koneksi database live dan environment backend merupakan lingkup paket pekerjaan berikutnya (**ST4-02** dan **ST4-03**).
> 
> Pengujian eksekusi riil (`psql -f database/schema.sql` atau migration runner) wajib menjadi **gerbang validasi pertama (gate check)** saat ST4-02/ST4-03 dimulai sebelum skema dianggap operasional.

---

## 9. Status Kelulusan Audit & Rekomendasi

### Status Evaluasi ST4-01:
> ### **STATUS: PASS (SECARA VALIDASI KONSEPTUAL DDL & DESAIN RELASIONAL)**
> *(Seluruh celah logika 3-nilai, integritas remedial grant, pemisahan role keamanan audit, dan indeks komposit telah diselesaikan secara konsisten. Menunggu pengesahan Pemilik Proyek dan verifikasi eksekusi live pada runtime PostgreSQL 16 saat ST4-02/ST4-03).*

### Rekomendasi Langkah Berikutnya:
1. **BERHENTI PADA TAHAP INI.**
2. **JANGAN MEMULAI ST4-02** sebelum Pemilik Proyek memeriksa revisi final ini dan memberikan persetujuan resmi.
3. Menunggu pemeriksaan dan keputusan formal dari Pemilik Proyek.
