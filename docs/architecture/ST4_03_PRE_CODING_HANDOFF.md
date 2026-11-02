# ST4-03 — Dokumen Persiapan & Panduan Handoff Implementasi Database Migrations & Initial Seeder

**Tujuan Dokumen:** Memberikan instruksi presisi, batasan ketat, verifikasi prasyarat, dan panduan langkah demi langkah bagi **Claude Opus** untuk mengeksekusi implementasi koding **ST4-03 (Database Migrations System & Idempotent Initial Seeder)**.  
**Tanggal Penyusunan:** 2026-11-02  
**Branch Kerja:** [`stage4/st4-03-migrations-and-seeders`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/)  
**Commit Acuan (HEAD):** [`56ab98e`](https://github.com/aslamemwa/EduExamm/commit/56ab98e93713fd111f67d954145e489deec9abcd)  
**Status Kesiapan:** **READY FOR IMPLEMENTATION (SIAP DIKERJAKAN)**

---

## A. Ringkasan Fondasi dari ST4-01 & ST4-02

Claude Opus dapat langsung mulai tanpa mengulang analisis repositori karena fondasi teknis telah terpasang dan diverifikasi secara independen:
1. **Engine Database:** PostgreSQL 16.15 aktif pada `127.0.0.1:5432` dengan database `eduji_db`.
2. **Pemisahan Role Database:**
   - Role `eduji_db_owner`: Pemilik skema `public` dan seluruh tabel DDL (kredensial di dev: password `eduji_owner_secret_dev`). **Role ini yang berhak mengeksekusi migrasi DDL**.
   - Role `eduji_app_user`: Akun runtime backend least-privilege (password `eduji_app_secret_dev`). Terbukti fisik menolak `UPDATE/DELETE/TRUNCATE` pada `audit_logs`.
3. **Backend Host:** Node.js `v26.13.0` (LTS), `npm` `11.20.0`, dan scaffold NestJS v11 aktif di direktori `backend/` dengan build & tests 100% hijau.

---

## B. Aturan Baku & Keputusan Teknis ST4-03 (Wajib Dipatuhi)

1. **Prinsip *Zero-Data-Loss Migration* (`D-23` & `SECURITY_OFFLINE_DESIGN.md` §4.4):**
   - **DILARANG KERAS** menggunakan fitur `synchronize: true` pada ORM apa pun di lingkungan produksi sekolah.
   - Seluruh perubahan skema wajib melalui **skrip migrasi berurutan (*sequential database migrations*)** yang memiliki prosedur maju (`up`) dan mundur (`down` / rollback).
   - Riwayat migrasi wajib dicatat pada tabel pelacak versi: `schema_migrations`.
2. **Prinsip Pemisahan Role untuk Migrasi vs Seeder:**
   - **Migrasi DDL:** Dijalankan menggunakan koneksi `eduji_db_owner` (karena membutuhkan hak `CREATE TABLE`, `ALTER TABLE`, `DROP TABLE`).
   - **Seeder Data Operasional:** Dapat dijalankan menggunakan `eduji_app_user` atau script runner terpisah.
3. **Prinsip Idempotensi Seeder Mutlak:**
   - Seluruh perintah seeder **wajib idempoten** (`ON CONFLICT (...) DO NOTHING` atau `DO UPDATE`).
   - Jika perintah seeder dijalankan 2x, 3x, atau lebih, proses **tidak boleh gagal akibat konflik unique key (*zero duplicate key error*)**, dan data tidak boleh terduplikasi.
4. **Keamanan Password Akun Bawaan:**
   - Password untuk akun bawaan (`users`) **wajib di-hash menggunakan `bcryptjs` (salt rounds minimal 10)**.
   - Dilarang keras menyimpan password dalam bentuk teks polos (*plain text*).

---

## C. Spesifikasi Rinci Data Awal Seeder

Seeder data awal untuk EdUji SDIT Al-Farih wajib memuat entitas-entitas berikut:

### 1. Profil Sekolah (`school_profile`)
- `school_name`: `'SDIT Al-Farih'`
- `timezone`: `'Asia/Makassar'`
- `is_singleton`: `true`
- Idempotency target: `uq_school_profile_singleton` (`is_singleton`).

### 2. Akun Pengguna Bawaan (`users`)
- **Admin Default:**
  - `username`: `'admin'`
  - `email`: `'admin@eduji.local'`
  - `role`: `'ADMIN'`
  - `full_name`: `'Administrator Sekolah'`
  - `password_hash`: Hash bcrypt dari password default dev: `'AdminEduJi2026!'`
  - `is_active`: `true`
- **Guru Default:**
  - `username`: `'guru'`
  - `email`: `'guru@eduji.local'`
  - `role`: `'TEACHER'`
  - `full_name`: `'Guru Pengampu Standar'`
  - `password_hash`: Hash bcrypt dari password default dev: `'GuruEduJi2026!'`
  - `is_active`: `true`
- Idempotency target: `uq_users_username` (`username`).

### 3. Master Kelas (`class_groups`)
Membuat tepat **8 rombongan belajar (rombel)** sesuai profil SDIT Al-Farih (Tingkat 3 s.d. 6):
- Kelas 3: `3A` (Grade 3), `3B` (Grade 3)
- Kelas 4: `4A` (Grade 4), `4B` (Grade 4)
- Kelas 5: `5A` (Grade 5), `5B` (Grade 5)
- Kelas 6: `6A` (Grade 6), `6B` (Grade 6)
- `academic_year`: `'2026/2027'`
- Idempotency target: `uq_class_groups_name` (`name`).

### 4. Master Mata Pelajaran (`subjects`)
Membuat 5 mata pelajaran dasar SD:
- `Matematika` (Code: `MTK`)
- `Bahasa Indonesia` (Code: `BIN`)
- `Pendidikan Agama Islam` (Code: `PAI`)
- `Ilmu Pengetahuan Alam` (Code: `IPA`)
- `Bahasa Arab` (Code: `BAR`)
- Idempotency target: `uq_subjects_name` (`name`).

### 5. Roster Siswa Awal (`students`)
Menyediakan minimal 2 siswa per kelas (total 16 siswa) untuk validasi kartu ujian dan alur `D-58`:
- Format `student_id`: `STD-2026-3A01`, `STD-2026-3A02`, `STD-2026-3B01`, dst.
- `full_name`: Nama anak SD realistis (contoh: Ahmad Fadhil, Siti Aisyah, Muhammad Rizky, dsb.).
- `class_group_id`: Menghubungkan secara dinamis ke ID kelas terkait.
- `is_active`: `true`, `sync_version`: `1`.
- Idempotency target: `uq_students_student_id` (`student_id`).

### 6. Sesi Operasional Awal (`operational_sessions`)
- `is_singleton`: `true`
- `school_day_date`: Tanggal hari ini (`CURRENT_DATE`)
- `is_active`: `false` (sesi default berstatus terkunci/tutup di luar jam operasional)
- Idempotency target: `uq_operational_sessions_singleton` (`is_singleton`).

---

## D. Daftar File yang Boleh Dibuat atau Diubah

Claude Opus **HANYA diizinkan** membuat atau menyunting berkas berikut:

### 1. Di Direktori `database/`:
- `database/migrations/001_initial_schema.sql` (skrip `up` baseline DDL 18 tabel)
- `database/migrations/001_initial_schema.down.sql` (skrip `down` pembersihan tabel terbalik)
- `database/seeds/001_initial_seed.sql` (atau file seeder SQL modular)

### 2. Di Direktori `backend/`:
- `backend/package.json` & `backend/package-lock.json`:
  - Menambahkan dependensi `bcryptjs` dan `@types/bcryptjs`.
  - Menambahkan npm scripts:
    - `"migration:run"`: Menjalankan seluruh migrasi yang belum diaplikasikan.
    - `"migration:revert"`: Menjalankan rollback 1 migrasi terakhir.
    - `"seed:run"`: Menjalankan seeder awal secara idempoten.
- `backend/src/database/migration-runner.ts` (atau service/script runner migrasi berbasis `pg`)
- `backend/src/database/seeder-runner.ts` (atau service/script runner seeder)
- `backend/test/migrations-and-seeders.e2e-spec.ts` (pengujian integrasi E2E migrasi & seeder)

---

## E. Daftar File yang DILARANG KERAS Diubah

- `PROJECT_BASELINE.md`
- Dokumen inti: `docs/PRD.md`, `docs/APP_FLOW.md`, `docs/ARCHITECTURE.md`, `docs/SECURITY.md`, `docs/DECISION_LOG.md`.
- Dokumen arsitektur: `docs/architecture/DATA_MODEL.md`, `API_DESIGN.md`, `SYSTEM_ARCHITECTURE.md`, `STAGE_4_OPEN_DECISIONS.md`.
- File verifikasi terdahulu: `ST4_01_DDL_AUDIT_REPORT.md`, `ST4_02_GATE_CHECK_REPORT.md`, `ST4_02_INDEPENDENT_GATE_RECHECK_REPORT.md`, `ST4_02_PRE_CODING_HANDOFF.md`, `ST4_02_IMPLEMENTATION_REPORT.md`.
- File skrip ST4-01 & ST4-02: `database/schema.sql`, `database/00_init_roles_and_permissions.sql`, `database/run_gate_check.ps1`.
- Direktori prototipe UI: `prototype/**`.

---

## F. Urutan Langkah Implementasi untuk Claude Opus

```mermaid
flowchart TD
    Step1["1. Pasang dependensi bcryptjs di backend/"] --> Step2["2. Siapkan direktori database/migrations/ (up & down)"]
    Step2 --> Step3["3. Implementasi Migration Runner di backend/ (tabel schema_migrations)"]
    Step3 --> Step4["4. Siapkan berkas database/seeds/ & Seeder Runner Idempoten"]
    Step4 --> Step5["5. Daftarkan script migration:run, migration:revert, seed:run di package.json"]
    Step5 --> Step6["6. Eksekusi migration & seeder (pastikan idempoten saat dijalankan berulang)"]
    Step6 --> Step7["7. Tulis dan jalankan test/migrations-and-seeders.e2e-spec.ts"]
```

### Panduan Teknis Runner:
1. **Migration Runner (`database/migrations/`):**
   - Runner memeriksa keberadaan tabel `schema_migrations`. Jika belum ada, buat otomatis:
     ```sql
     CREATE TABLE IF NOT EXISTS schema_migrations (
       id SERIAL PRIMARY KEY,
       name VARCHAR(255) NOT NULL UNIQUE,
       applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     );
     ```
   - Membaca berkas `.sql` berurutan.
   - Karena tabel 18 entitas sudah ada di `eduji_db` dari gate check ST4-02, runner harus cerdas: jika tabel sudah ada, migrasi `001_initial_schema` otomatis ditandai sebagai `applied` di `schema_migrations` tanpa menyebabkan error `relation already exists`.
   - Gunakan koneksi `eduji_db_owner` (password `eduji_owner_secret_dev`) untuk migrasi.
2. **Seeder Runner (`database/seeds/`):**
   - Menghubungkan ke `eduji_db`.
   - Menjalankan seed idempoten:
     - 1 School Profile
     - 2 Users (Admin & Guru, password hash bcrypt)
     - 8 Class Groups (3A–6B)
     - 5 Subjects
     - 16 Students (2 siswa per kelas, terhubung ke class_group_id yang sah)
     - 1 Operational Session
   - Menggunakan klausa `ON CONFLICT (...) DO NOTHING` / `DO UPDATE`.
3. **Pengujian E2E (`backend/test/migrations-and-seeders.e2e-spec.ts`):**
   - Menjalankan kueri verifikasi langsung ke database:
     - Memverifikasi jumlah rombel tepat 8.
     - Memverifikasi jumlah mapel tepat 5.
     - Memverifikasi jumlah siswa awal tepat 16.
     - Memverifikasi bahwa `admin` dan `guru` tersimpan dengan password hash valid (uji `bcrypt.compare`).
     - Memverifikasi eksekusi ulang seeder tidak menghasilkan duplikasi baris.

---

## G. Perintah Verifikasi dan Kriteria Keberhasilan

Claude Opus wajib menjalankan perintah-perintah berikut dan memastikan semuanya lolos:

1. **Jalankan Migrasi:**
   ```powershell
   cd backend
   npm.cmd run migration:run
   ```
   *Kriteria:* Output mencatat migrasi berhasil diaplikasikan dan tabel `schema_migrations` terisi.

2. **Jalankan Seeder (Uji Pertama):**
   ```powershell
   npm.cmd run seed:run
   ```
   *Kriteria:* Data profil sekolah, 2 user, 8 kelas, 5 mapel, 16 siswa, dan 1 sesi operasional berhasil masuk.

3. **Jalankan Seeder (Uji Idempotensi Kedua):**
   ```powershell
   npm.cmd run seed:run
   ```
   *Kriteria:* **WAJIB SUKSES 100% tanpa error `unique_violation`**, dan total baris data di tabel tidak bertambah ganda.

4. **Jalankan Seluruh Test (Unit & E2E):**
   ```powershell
   npm.cmd test
   npm.cmd run test:e2e
   ```
   *Kriteria:* Seluruh test (health check terdahulu + test migrasi/seeder baru) berjalan **100% HIJAU (PASS)**.

---

## H. Instruksi Singkat untuk Claude Opus

> **Pesan untuk Claude Opus:**  
> 1. Langsung mulai dari direktori `backend/` pada branch `stage4/st4-03-migrations-and-seeders`.  
> 2. Pasang `bcryptjs` dan `@types/bcryptjs` via `npm.cmd install bcryptjs` dan `npm.cmd install -D @types/bcryptjs`.  
> 3. Buat skrip migrasi berurutan (`001_initial_schema.sql` up/down) dan runner migrasi berbasis tabel `schema_migrations`.  
> 4. Buat skrip seeder awal yang **mutlak idempoten** untuk: profil sekolah, akun admin & guru (password hash), 8 kelas (3A-6B), 5 mapel, 16 siswa, dan sesi operasional.  
> 5. Daftarkan script `migration:run`, `migration:revert`, dan `seed:run` di `package.json`.  
> 6. Pastikan `npm.cmd run seed:run` sukses dijalankan berulang kali tanpa error duplikasi.  
> 7. Pastikan seluruh unit test dan E2E test lulus 100%.  
> 8. **Jangan commit atau push.** Setelah implementasi selesai dan diverifikasi, serahkan kembali hasilnya ke Gemini Flash untuk audit independen.
