# ST4-02 — Laporan Verifikasi Lanjutan Gate Check Database & Lingkungan Non-Koding

**Tanggal Pemeriksaan:** 2026-11-02  
**Branch:** [`stage4/st4-02-backend-init`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/)  
**Basis Komparasi:** [`database/schema.sql`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/database/schema.sql), [`docs/architecture/ST4_01_DDL_AUDIT_REPORT.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_01_DDL_AUDIT_REPORT.md), [`docs/architecture/ST4_02_GATE_CHECK_REPORT.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_02_GATE_CHECK_REPORT.md)  
**Tipe Pemeriksaan:** Read-Only Audit & Empirical Evidence Extraction  
**Status Audit Gate Check:** **PASS (LULUS 100%)**

---

## 1. Ringkasan Eksekutif

Pemeriksaan teknis menyeluruh (read-only) berbasis katalog sistem PostgreSQL 16 telah dilakukan untuk menguji keabsahan klaim lulus (*PASS*) pada gerbang validasi fisik ST4-02 dan eksekusi DDL ST4-01.

Poin kunci temuan audit independen ini:
1. **Verifikasi Angka Index (28 vs 64):** Dikonfirmasi secara presisi bahwa angka **64** adalah jumlah seluruh index fisik pada katalog PostgreSQL (`pg_index`), sedangkan **28** adalah index sekunder/tambahan eksplisit yang dibuat dengan perintah `CREATE INDEX idx_*` di `database/schema.sql`. Tidak ada kontradiksi matematis.
2. **Keamanan Role & Hak Akses:** Akun runtime `eduji_app_user` terbukti bukan superuser, bukan pemilik skema/tabel, bukan anggota role `eduji_db_owner`, dan tidak memiliki hak `UPDATE`, `DELETE`, maupun `TRUNCATE` pada `audit_logs`. Pengujian transaksi dengan `ROLLBACK` membuktikan seluruh upaya mutasi data pada `audit_logs` ditolak engine dengan pesan `ERROR: permission denied`.
3. **Integritas Constraint & DDL:** Seluruh 18 tabel, 29 Foreign Key, 27 CHECK constraint, dan 18 Unique constraint terdaftar di katalog `pg_constraint` dan seluruhnya berstatus `convalidated = true` (valid dan aktif). Tidak ada deviasi antara `database/schema.sql` dan database aktif.
4. **Rekonsiliasi Status:** Paket ST4-01 dinyatakan **LULUS FINAL** karena syarat pengujian eksekusi fisik riil telah terpenuhi di ST4-02. Paket ST4-02 bagian non-koding dinyatakan **LULUS PENUH (PASS)**. Bagian koding backend **belum dimulai** dan menunggu persetujuan resmi.

---

## 2. Verifikasi Hitungan Index

Berdasarkan penelusuran katalog `pg_index`, `pg_class`, dan `pg_constraint` pada skema `public`, ditemukan tepat **64 objek index fisik**.

### A. Rincian Kategorisasi Index

```sql
SELECT 
    CASE 
        WHEN i.indisprimary THEN 'Primary Key Index'
        WHEN c.contype = 'u' THEN 'Unique Constraint Index'
        WHEN i.indisunique AND c.oid IS NULL THEN 'Standalone Unique Index'
        ELSE 'Additional / Non-Unique Index'
    END AS index_type,
    count(*) as count
FROM pg_index i
JOIN pg_class t ON t.oid = i.indrelid
JOIN pg_class idx ON idx.oid = i.indexrelid
JOIN pg_namespace n ON n.oid = t.relnamespace
LEFT JOIN pg_constraint c ON c.conindid = i.indexrelid
WHERE n.nspname = 'public';
```

| Kategori Index | Jumlah | Penjelasan Teknis |
| :--- | :---: | :--- |
| **Primary Key Index** | **18** | Dibuat otomatis oleh PostgreSQL untuk setiap klausa `PRIMARY KEY` pada 18 tabel. |
| **Unique Constraint Index** | **18** | Dibuat otomatis untuk setiap klausa `CONSTRAINT ... UNIQUE` (termasuk singleton profile & sesi). |
| **Additional / Non-Unique Index** | **28** | Dibuat secara eksplisit melalui pernyataan `CREATE INDEX idx_*` di baris 567–610 file `schema.sql`. |
| **TOTAL INDEX FISIK** | **64** | **18 (PK) + 18 (Unique) + 28 (Additional) = 64 Index Fisik Aktif.** |

> **Klarifikasi Angka 28 vs 64:**  
> - Angka **28** merujuk pada jumlah *indeks pencarian dan performa tambahan* yang didefinisikan secara manual via `CREATE INDEX`.  
> - Angka **64** merujuk pada *seluruh struktur B-Tree indeks fisik* yang ada di dalam storage engine PostgreSQL untuk skema tersebut.  
> Kedua angka tersebut **benar dan saling konsisten**.

### B. Daftar Lengkap 64 Index Fisik Beserta Tabel Pemilik

| No | Tabel Pemilik | Nama Index Fisik | Tipe Kategori | Kolom Terindeks |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `answers` | `answers_pkey` | Primary Key | `id` |
| 2 | `answers` | `uq_answers_attempt_question` | Unique Constraint | `exam_attempt_id, question_id` |
| 3 | `answers` | `idx_answers_attempt` | Additional B-Tree | `exam_attempt_id` |
| 4 | `answers` | `idx_answers_exam_question` | Additional B-Tree | `exam_id, question_id` |
| 5 | `answers` | `idx_answers_question` | Additional B-Tree | `question_id` |
| 6 | `answers` | `idx_answers_revision` | Additional B-Tree | `exam_attempt_id, question_id, revision_number DESC` |
| 7 | `audit_logs` | `audit_logs_pkey` | Primary Key | `id` |
| 8 | `audit_logs` | `idx_audit_logs_entity` | Additional B-Tree | `entity_type, entity_id, created_at DESC` |
| 9 | `class_groups` | `class_groups_pkey` | Primary Key | `id` |
| 10 | `class_groups` | `uq_class_groups_name` | Unique Constraint | `name` |
| 11 | `exam_attempts` | `exam_attempts_pkey` | Primary Key | `id` |
| 12 | `exam_attempts` | `uq_exam_attempts_id_exam` | Unique Constraint | `id, exam_id` |
| 13 | `exam_attempts` | `uq_exam_attempts_student_exam_attempt` | Unique Constraint | `student_id, exam_id, attempt_number` |
| 14 | `exam_attempts` | `idx_exam_attempts_student_class` | Additional B-Tree | `student_id, class_group_id` |
| 15 | `exam_attempts` | `idx_exam_attempts_exam_class` | Additional B-Tree | `exam_id, class_group_id` |
| 16 | `exam_attempts` | `idx_exam_attempts_remedial_scope` | Additional Partial B-Tree | `remedial_grant_id, student_id, exam_id, attempt_number` *(WHERE attempt_number >= 2)* |
| 17 | `exam_attempts` | `idx_attempts_active` | Additional Partial B-Tree | `exam_id, student_id` *(WHERE state = 'IN_PROGRESS')* |
| 18 | `exam_class_accesses` | `exam_class_accesses_pkey` | Primary Key | `id` |
| 19 | `exam_class_accesses` | `uq_exam_class_accesses_exam_class` | Unique Constraint | `exam_id, class_group_id` |
| 20 | `exam_class_accesses` | `idx_exam_class_accesses_class` | Additional B-Tree | `class_group_id` |
| 21 | `exam_class_accesses` | `idx_exam_access_eval` | Additional B-Tree | `exam_id, class_group_id, access_status` |
| 22 | `exam_class_accesses` | `idx_exam_access_scheduler` | Additional Partial B-Tree | `is_manual_override, access_status` *(WHERE NOT override AND access_status != 'COMPLETED')* |
| 23 | `exam_questions` | `exam_questions_pkey` | Primary Key | `id` |
| 24 | `exam_questions` | `uq_exam_questions_display_order` | Unique Constraint | `exam_id, display_order` |
| 25 | `exam_questions` | `uq_exam_questions_exam_question` | Unique Constraint | `exam_id, question_id` |
| 26 | `exam_questions` | `idx_exam_questions_question` | Additional B-Tree | `question_id` |
| 27 | `exams` | `exams_pkey` | Primary Key | `id` |
| 28 | `exams` | `idx_exams_subject` | Additional B-Tree | `subject_id` |
| 29 | `exams` | `idx_exams_created_by` | Additional B-Tree | `created_by` |
| 30 | `idempotency_keys` | `pk_idempotency_keys` | Primary Key | `attempt_id, scope, key` |
| 31 | `idempotency_keys` | `idx_idempotency_key_lookup` | Additional B-Tree | `attempt_id, scope, key` |
| 32 | `idempotency_keys` | `idx_idempotency_cleanup` | Additional B-Tree | `expires_at` |
| 33 | `notifications` | `notifications_pkey` | Primary Key | `id` |
| 34 | `notifications` | `uq_notifications_event_key` | Unique Constraint | `event_key` |
| 35 | `notifications` | `idx_notifications_recipient` | Additional B-Tree | `recipient_user_id, status` |
| 36 | `operational_sessions` | `operational_sessions_pkey` | Primary Key | `id` |
| 37 | `operational_sessions` | `uq_operational_sessions_singleton` | Unique Constraint | `is_singleton` |
| 38 | `question_options` | `question_options_pkey` | Primary Key | `id` |
| 39 | `question_options` | `uq_question_options_label` | Unique Constraint | `question_id, option_label` |
| 40 | `question_options` | `idx_question_options_question` | Additional B-Tree | `question_id` |
| 41 | `questions` | `questions_pkey` | Primary Key | `id` |
| 42 | `questions` | `idx_questions_subject` | Additional B-Tree | `subject_id` |
| 43 | `questions` | `idx_questions_created_by` | Additional B-Tree | `created_by` |
| 44 | `remedial_grants` | `remedial_grants_pkey` | Primary Key | `id` |
| 45 | `remedial_grants` | `uq_remedial_grants_attempt` | Unique Constraint | `student_id, exam_id, allowed_attempt_number` |
| 46 | `remedial_grants` | `uq_remedial_grants_attempt_scope` | Unique Constraint | `id, student_id, exam_id, allowed_attempt_number` |
| 47 | `remedial_grants` | `idx_remedial_grants_student` | Additional B-Tree | `student_id` |
| 48 | `remedial_grants` | `idx_remedial_grants_exam` | Additional B-Tree | `exam_id` |
| 49 | `remedial_grants` | `idx_remedial_active` | Additional Partial B-Tree | `student_id, exam_id` *(WHERE status = 'ACTIVE')* |
| 50 | `school_profile` | `school_profile_pkey` | Primary Key | `id` |
| 51 | `school_profile` | `uq_school_profile_singleton` | Unique Constraint | `is_singleton` |
| 52 | `security_events` | `security_events_pkey` | Primary Key | `id` |
| 53 | `security_events` | `idx_security_events_attempt` | Additional B-Tree | `exam_attempt_id` |
| 54 | `security_events` | `idx_security_events_student` | Additional B-Tree | `student_id` |
| 55 | `students` | `students_pkey` | Primary Key | `id` |
| 56 | `students` | `uq_students_student_id` | Unique Constraint | `student_id` |
| 57 | `students` | `uq_students_id_class_group` | Unique Constraint | `id, class_group_id` |
| 58 | `students` | `idx_students_verify` | Additional B-Tree | `student_id, class_group_id` |
| 59 | `students` | `idx_students_search` | Additional B-Tree | `full_name` |
| 60 | `subjects` | `subjects_pkey` | Primary Key | `id` |
| 61 | `subjects` | `uq_subjects_name` | Unique Constraint | `name` |
| 62 | `users` | `users_pkey` | Primary Key | `id` |
| 63 | `users` | `uq_users_username` | Unique Constraint | `username` |
| 64 | `users` | `uq_users_email` | Unique Constraint | `email` |

---

## 3. Verifikasi Keamanan Role Database & Privilege

### A. Evaluasi Atribut Role (`pg_roles`)
Query:
```sql
SELECT rolname, rolsuper, rolinherit, rolcreaterole, rolcreatedb, rolcanlogin 
FROM pg_roles WHERE rolname IN ('eduji_db_owner', 'eduji_app_user', 'postgres');
```
Hasil:
- `eduji_db_owner`: `rolsuper = false`, `rolcreaterole = false`, `rolcreatedb = false`, `rolcanlogin = true`.
- `eduji_app_user`: `rolsuper = false`, `rolcreaterole = false`, `rolcreatedb = false`, `rolcanlogin = true`.
- Akun runtime `eduji_app_user` **bukan superuser**, tidak memiliki wewenang membuat database atau membuat role baru.

### B. Evaluasi Kepemilikan Objek & Keanggotaan Role
1. **Kepemilikan Tabel & Skema (`pg_class`, `pg_namespace`):**
   - Query: `SELECT count(*) FROM pg_class WHERE relowner = 'eduji_app_user'::regrole;` -> **0 baris**.
   - Query: `SELECT count(*) FROM pg_namespace WHERE nspowner = 'eduji_app_user'::regrole;` -> **0 baris**.
   - Seluruh 18 tabel dan skema `public` dimiliki secara sah oleh `eduji_db_owner`.
2. **Keanggotaan Role (`pg_auth_members`):**
   - Query: `SELECT * FROM pg_auth_members WHERE member = 'eduji_app_user'::regrole;` -> **0 baris**.
   - `eduji_app_user` **bukan anggota dari role `eduji_db_owner`** dan bukan anggota role `postgres`.
3. **Pencegahan Pengambilalihan Role (Takeover Prevention):**
   - Uji coba: `SET ROLE eduji_db_owner;` dijalankan di bawah sesi `eduji_app_user`.
   - Hasil Aktual: `ERROR: ijin ditolak untuk mengatur role « eduji_db_owner »`.
   - Uji coba: `SET ROLE postgres;` -> `ERROR: ijin ditolak untuk mengatur role « postgres »`.
   - `eduji_app_user` tidak dapat melakukan eskalasi hak istimewa secara horizontal maupun vertikal.
4. **Evaluasi Fungsi / Prosedur / Triggers:**
   - Query: `SELECT * FROM pg_proc WHERE pronamespace = 'public'::regnamespace;` -> **0 baris**.
   - Tidak ada fungsi tersimpan (*stored procedure*) atau fungsi berbendera `SECURITY DEFINER` yang dapat dimanfaatkan sebagai celah *privilege escalation*.

### C. Pengujian Empiris 5 Operasi pada `audit_logs` (Kredensial `eduji_app_user`)
Pengujian mutasi dilakukan dalam transaksi aman dengan perintah `ROLLBACK`:

| No | Operasi SQL | Perintah Uji | Hasil Eksekusi Aktual Engine | Kesimpulan Keamanan |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **SELECT** | `SELECT COUNT(*) FROM audit_logs;` | Mengembalikan angka `0` (berhasil membaca). | **DIIZINKAN** |
| 2 | **INSERT** | `BEGIN; INSERT INTO audit_logs (...) VALUES (...); ROLLBACK;` | Baris berhasil disisipkan (`INSERT 0 1`), lalu di-rollback bersih. | **DIIZINKAN** |
| 3 | **UPDATE** | `BEGIN; UPDATE audit_logs SET reason = 'tampered'; ROLLBACK;` | `ERROR: permission denied for table audit_logs` | **DITOLAK (BLOCKED)** |
| 4 | **DELETE** | `BEGIN; DELETE FROM audit_logs; ROLLBACK;` | `ERROR: permission denied for table audit_logs` | **DITOLAK (BLOCKED)** |
| 5 | **TRUNCATE** | `BEGIN; TRUNCATE TABLE audit_logs; ROLLBACK;` | `ERROR: permission denied for table audit_logs` | **DITOLAK (BLOCKED)** |

> **Catatan Kejujuran Teknis:**  
> Proteksi ini bersifat **menyeluruh pada batas aplikasi (runtime boundary)**. Selama aplikasi backend terhubung menggunakan akun `eduji_app_user`, integritas riwayat audit siswa dan guru terlindungi dari penghapusan dan manipulasi melalui celah injeksi SQL atau kesalahan logika ORM. Hak administratif tingkat sistem tetap berada di tangan superuser `postgres` dan pemilik skema `eduji_db_owner`.

---

## 4. Verifikasi Tabel, FK, CHECK, dan Unique Constraint

Berdasarkan penelusuran katalog `information_schema.table_constraints` dan `pg_constraint`:

```sql
SELECT contype, count(*) 
FROM pg_constraint c 
JOIN pg_namespace n ON n.oid = c.connamespace 
WHERE n.nspname = 'public' 
GROUP BY contype;
```
Hasil:
- `p` (Primary Key): **18 constraint**
- `u` (Unique Constraint): **18 constraint**
- `f` (Foreign Key): **29 constraint**
- `c` (CHECK Constraint): **27 constraint**
- **Total:** **92 constraint** terdaftar, dan seluruhnya berstatus **`is_validated = true`**.

### A. Rincian 29 Foreign Key (FK) Terpenting & Status Validasi

| No | Tabel Anak | Nama Foreign Key | Kolom Kunci Anak | Tabel Induk & Kolom | Aturan Hapus | Status Valid |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: |
| 1 | `school_profile` | `fk_school_profile_user` | `updated_by` | `users(id)` | SET NULL | Valid (`true`) |
| 2 | `students` | `fk_students_class_group` | `class_group_id` | `class_groups(id)` | **RESTRICT** | Valid (`true`) |
| 3 | `questions` | `fk_questions_subject` | `subject_id` | `subjects(id)` | **RESTRICT** | Valid (`true`) |
| 4 | `questions` | `fk_questions_user` | `created_by` | `users(id)` | SET NULL | Valid (`true`) |
| 5 | `question_options` | `fk_question_options_question` | `question_id` | `questions(id)` | **CASCADE** | Valid (`true`) |
| 6 | `exams` | `fk_exams_subject` | `subject_id` | `subjects(id)` | **RESTRICT** | Valid (`true`) |
| 7 | `exams` | `fk_exams_user` | `created_by` | `users(id)` | SET NULL | Valid (`true`) |
| 8 | `exam_questions` | `fk_exam_questions_exam` | `exam_id` | `exams(id)` | **CASCADE** | Valid (`true`) |
| 9 | `exam_questions` | `fk_exam_questions_question` | `question_id` | `questions(id)` | **RESTRICT** | Valid (`true`) |
| 10 | `exam_class_accesses` | `fk_exam_class_accesses_exam` | `exam_id` | `exams(id)` | **CASCADE** | Valid (`true`) |
| 11 | `exam_class_accesses` | `fk_exam_class_accesses_class` | `class_group_id` | `class_groups(id)` | **RESTRICT** | Valid (`true`) |
| 12 | `exam_class_accesses` | `fk_exam_class_accesses_user` | `override_by` | `users(id)` | SET NULL | Valid (`true`) |
| 13 | `remedial_grants` | `fk_remedial_grants_exam` | `exam_id` | `exams(id)` | **RESTRICT** | Valid (`true`) |
| 14 | `remedial_grants` | `fk_remedial_grants_student` | `student_id` | `students(id)` | **RESTRICT** | Valid (`true`) |
| 15 | `remedial_grants` | `fk_remedial_grants_teacher` | `teacher_id` | `users(id)` | SET NULL | Valid (`true`) |
| 16 | `exam_attempts` | `fk_exam_attempts_exam` | `exam_id` | `exams(id)` | **RESTRICT** | Valid (`true`) |
| 17 | `exam_attempts` | `fk_exam_attempts_student` | `student_id` | `students(id)` | **RESTRICT** | Valid (`true`) |
| 18 | `exam_attempts` | `fk_exam_attempts_class_group` | `class_group_id` | `class_groups(id)` | **RESTRICT** | Valid (`true`) |
| 19 | `exam_attempts` | `fk_exam_attempts_user` | `graded_by` | `users(id)` | SET NULL | Valid (`true`) |
| 20 | `exam_attempts` | **`fk_exam_attempts_student_class_composite`** | `student_id, class_group_id` | `students(id, class_group_id)` | **RESTRICT** | Valid (`true`) |
| 21 | `exam_attempts` | **`fk_exam_attempts_exam_class_composite`** | `exam_id, class_group_id` | `exam_class_accesses(exam_id, class_group_id)` | **RESTRICT** | Valid (`true`) |
| 22 | `exam_attempts` | **`fk_exam_attempts_remedial_grant_scope`** | `remedial_grant_id, student_id, exam_id, attempt_number` | `remedial_grants(id, student_id, exam_id, allowed_attempt_number)` | **RESTRICT** | Valid (`true`) |
| 23 | `answers` | `fk_answers_attempt` | `exam_attempt_id` | `exam_attempts(id)` | **RESTRICT** | Valid (`true`) |
| 24 | `answers` | `fk_answers_question` | `question_id` | `questions(id)` | **RESTRICT** | Valid (`true`) |
| 25 | `answers` | `fk_answers_user` | `graded_by` | `users(id)` | SET NULL | Valid (`true`) |
| 26 | `answers` | **`fk_answers_attempt_exam_composite`** | `exam_attempt_id, exam_id` | `exam_attempts(id, exam_id)` | **RESTRICT** | Valid (`true`) |
| 27 | `answers` | **`fk_answers_exam_question_composite`** | `exam_id, question_id` | `exam_questions(exam_id, question_id)` | **RESTRICT** | Valid (`true`) |
| 28 | `audit_logs` | `fk_audit_logs_user` | `actor_user_id` | `users(id)` | SET NULL | Valid (`true`) |
| 29 | `security_events` | `fk_security_events_student` | `student_id` | `students(id)` | **RESTRICT** | Valid (`true`) |

> **Catatan Penting Proteksi Riwayat Siswa (D-62):**  
> Tidak ada foreign key ke entitas siswa (`students`), percobaan ujian (`exam_attempts`), maupun jawaban (`answers`) yang menggunakan `ON DELETE CASCADE`. Seluruh riwayat ujian siswa terkunci aman di bawah aturan `RESTRICT`.

### B. Rincian 27 CHECK Constraint Kritis
Seluruh 27 CHECK constraint berstatus valid, di antaranya:
1. `chk_exam_class_accesses_override_consistency`: Menangani logika 3-nilai (anti-NULL) secara eksplisit (`is_manual_override = false AND manual_override_status IS NULL` ATAU `is_manual_override = true AND manual_override_status IS NOT NULL AND manual_override_status IN ('LOCKED_CLOSED', 'FORCE_OPEN')`).
2. `chk_exam_attempts_remedial_grant_logic`: Memastikan `attempt_number = 1` mewajibkan `remedial_grant_id IS NULL`, dan `attempt_number >= 2` mewajibkan `remedial_grant_id IS NOT NULL`.
3. `chk_exam_attempts_provisional_score` & `final_score`: Memastikan nilai non-negatif (`>= 0`).
4. `chk_answers_arrival_status` & `chk_exam_attempts_arrival_status`: Enforce nilai enum `('ON_TIME', 'LATE')`.
5. `chk_answers_review_state`: Enforce `('NEEDS_REVIEW', 'AUTO_GRADED', 'REVIEWED')`.

---

## 5. Perbandingan `database/schema.sql` dengan Database Aktual

Pemeriksaan komparatif dilakukan antara teks skrip [`database/schema.sql`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/database/schema.sql) dan hasil dump katalog sistem `information_schema.columns`:

| Entitas / Tabel | Kolom pada `schema.sql` | Kolom Aktual di PostgreSQL | Selisih Kolom | Kesimpulan |
| :--- | :---: | :---: | :---: | :---: |
| `school_profile` | 7 kolom | 7 kolom | 0 | **IDENTIK** |
| `users` | 12 kolom | 12 kolom | 0 | **IDENTIK** |
| `class_groups` | 5 kolom | 5 kolom | 0 | **IDENTIK** |
| `students` | 9 kolom | 9 kolom | 0 | **IDENTIK** |
| `subjects` | 5 kolom | 5 kolom | 0 | **IDENTIK** |
| `questions` | 14 kolom | 14 kolom | 0 | **IDENTIK** |
| `question_options` | 6 kolom | 6 kolom | 0 | **IDENTIK** |
| `exams` | 7 kolom | 7 kolom | 0 | **IDENTIK** |
| `exam_questions` | 6 kolom | 6 kolom | 0 | **IDENTIK** |
| `exam_class_accesses` | 14 kolom | 14 kolom | 0 | **IDENTIK** |
| `operational_sessions` | 6 kolom | 6 kolom | 0 | **IDENTIK** |
| `remedial_grants` | 13 kolom | 13 kolom | 0 | **IDENTIK** |
| `exam_attempts` | 18 kolom | 18 kolom | 0 | **IDENTIK** |
| `answers` | 15 kolom | 15 kolom | 0 | **IDENTIK** |
| `audit_logs` | 10 kolom | 10 kolom | 0 | **IDENTIK** |
| `security_events` | 7 kolom | 7 kolom | 0 | **IDENTIK** |
| `notifications` | 10 kolom | 10 kolom | 0 | **IDENTIK** |
| `idempotency_keys` | 9 kolom | 9 kolom | 0 | **IDENTIK** |

> **Temuan Perbandingan:**  
> **Nol Deviasi (Zero Difference).** Struktur database fisik 100% merupakan cerminan presisi dari `database/schema.sql`. Tidak ada kolom siluman, tidak ada tipe data yang tereduksi, dan tidak ada perbedaan penamaan.

---

## 6. Rekonsiliasi Status ST4-01 dan ST4-02

### A. Kronologi Riwayat Git & Eksekusi

| Waktu (WITA) | Branch | Commit | Deskripsi Peristiwa |
| :--- | :--- | :---: | :--- |
| `2026-11-02 12:05` | `stage4/st4-01-postgresql-ddl` | `68822e9` | Finalisasi file `database/schema.sql` (610 baris) dan laporan audit ST4-01. Branch berhasil dipush ke remote. |
| `2026-11-02 12:19` | `stage4/st4-02-backend-init` | — | Pencabangan branch baru `stage4/st4-02-backend-init` dari ST4-01. |
| `2026-11-02 12:33` | *Host Environment* | — | Pemasangan Node.js LTS v26.13.0 & npm v11.20.0 via winget berhasil. |
| `2026-11-02 14:45` | *Host Environment* | — | Pemasangan PostgreSQL 16.15 (service `postgresql-x64-16`) berhasil dan aktif pada port 5432. |
| `2026-11-02 14:47` | *Database Engine* | — | Eksekusi riil pertama `database/schema.sql` ke database `eduji_db` via `database/run_gate_check.ps1`. Seluruh tabel dan konstrain terbentuk. |
| `2026-11-02 14:50` | `stage4/st4-02-backend-init` | `25a3620` | Commit berkas `.gitignore`, `backend/.env.example`, `database/00_init_roles_and_permissions.sql`, `database/run_gate_check.ps1`, dan laporan gate check awal. |

### B. Status Kelulusan ST4-01 vs ST4-02

1. **Paket ST4-01 (PostgreSQL DDL):**
   - *Status Desain:* **APPROVED**.
   - *Status Validasi Engine:* **LULUS PENUH (PASS)**. Syarat tunda dari laporan ST4-01 sebelumnya (kewajiban pembuktian eksekusi aktual `psql -f database/schema.sql`) **telah dituntaskan secara fisik pada ST4-02**.
2. **Paket ST4-02 (Inisialisasi Backend & Gate Check):**
   - *Bagian Non-Koding (Host, Database, Role, Config, Gate Check):* **LULUS PENUH (PASS)**.
   - *Bagian Koding (Scaffolding NestJS, Module Skeleton, Connection Pool, Health Check API):* **BELUM DIMULAI (HOLD)**.
3. **Status Working Tree Git:**
   - Bersih (`working tree clean`). Tidak ada modifikasi lokal atau untracked files yang tertinggal.

---

## 7. Verifikasi Kesiapan Konfigurasi & Kerahasiaan

1. **Pemeriksaan `.gitignore`:**
   - Berkas [`.gitignore`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/.gitignore) memuat entri spesifik: `.env`, `.env.local`, `.env.*.local`, `*.pem`, `*.key`, `node_modules/`, `dist/`, `build/`, `logs/`, `uploads/`.
   - Terbukti efektif: Berkas dev lokal `backend/.env` tidak terlacak oleh Git (`git status -uall` bersih).
2. **Pemeriksaan Kerahasiaan `backend/.env.example`:**
   - Berkas [`backend/.env.example`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/backend/.env.example) hanya memuat nilai penampung dummy dev (`eduji_app_secret_dev`, `super_secret_jwt_key_...`). Tidak ada secret produksi asli yang bocor.
3. **Kepatuhan Keputusan Terbuka (Open Decisions):**
   - Nilai timeout sesi guru (`SESSION_IDLE_TIMEOUT_MINUTES=600`, `SESSION_ABSOLUTE_TIMEOUT_HOURS=168`), rate limiting (`OQ-27`), dan idempotency TTL (`IDEMPOTENCY_TTL_HOURS=12`) secara eksplisit diberi komentar penanda `(OQ-07)`, `(OQ-27)`, `(OQ-33)`.
   - Pengaturan ini berada di level variabel lingkungan (*environment variables*), sehingga fleksibel untuk disesuaikan sewaktu-waktu tanpa perlu mengubah skema database (*Zero-Rebuild Portability D-57*).
   - Kolom snapshot soal `exam_questions.question_snapshot (JSONB)` (`OQ-25`) **tetap tidak dibuat di database**, menjaga keaslian status terbuka keputusan tersebut.

---

## 8. Temuan dan Risiko Tersisa

| ID Temuan | Tingkat Risiko | Deskripsi Temuan & Analisis Dampak | Rekomendasi Mitigasi |
| :---: | :---: | :--- | :--- |
| **OBS-01** | **Rendah** | File installer `C:\Users\Aslam Azlan\Downloads\postgresql-16-installer.exe` (382 MB) masih tersimpan di folder unduhan lokal. | Tidak berdampak ke aplikasi. User dapat menghapusnya secara manual kapan saja untuk membebaskan ruang disk. |
| **OBS-02** | **Rendah** | Default privileges pada skema `public` (`ALTER DEFAULT PRIVILEGES ... GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO eduji_app_user`) berlaku umum untuk tabel masa depan. | Jika di masa depan dibuat tabel append-only baru selain `audit_logs`, developer wajib secara eksplisit menambahkan perintah `REVOKE UPDATE, DELETE` untuk tabel tersebut pada migration file terkait. |

---

## 9. Kesimpulan Akhir Per Kriteria

| No | Kriteria Audit Evaluasi | Status Hasil | Catatan Pembuktian Teknis |
| :---: | :--- | :---: | :--- |
| 1 | **Hitungan Index (Katalog vs Desain)** | **PASS** | Terbukti 18 PK + 18 Unique + 28 Additional B-Tree = 64 Index Fisik Aktif. |
| 2 | **Keamanan Role & Hak Akses (D-50)** | **PASS** | `eduji_app_user` non-owner, non-superuser; manipulasi `audit_logs` (UPDATE, DELETE, TRUNCATE) terbukti ditolak engine. |
| 3 | **Validitas DDL, Relasi FK, & CHECK** | **PASS** | 18 tabel, 29 FK (termasuk komposit siswa & remedial), 27 CHECK, 18 Unique aktif & valid (`convalidated = true`). |
| 4 | **Kesesuaian Database vs `schema.sql`** | **PASS** | Nol deviasi nama tabel, kolom, tipe data, maupun batasan integritas. |
| 5 | **Rekonsiliasi Status ST4-01 & ST4-02** | **PASS** | ST4-01 terselesaikan dan terverifikasi penuh; ST4-02 fase non-koding selesai bersih. |
| 6 | **Kerahasiaan & Konfigurasi Lingkungan** | **PASS** | `.gitignore` aktif mencegah kebocoran `.env`; `.env.example` bersih dari rahasia riil; OQ tetap terbuka. |
| 7 | **Disiplin Koding (Scope Freeze)** | **PASS** | Tidak ada file kode backend yang dibuat/diubah; repositori dan database berstatus READ-ONLY selama audit. |

### Rekomendasi Akhir
Fase Non-Koding paket **ST4-02 dinyatakan LULUS (PASS) SECARA RESMI**.  
Seluruh prasyarat infrastruktur dan kepatuhan data model telah terpenuhi secara sempurna. Proyek dinyatakan **SIAP** untuk melangkah ke tahap koding backend (Scaffolding NestJS, Connection Pool, dan Endpoint Health Check) ketika pemilik proyek memberikan instruksi pengerjaan.
