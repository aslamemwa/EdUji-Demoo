# ST4-03 — Laporan Audit Independen Sistem Migrasi & Initial Seeder

**Tanggal Audit:** 2026-11-02  
**Branch:** [`stage4/st4-03-migrations-and-seeders`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/)  
**Base Commit:** [`56ab98e`](https://github.com/aslamemwa/EduExamm/commit/56ab98e) (ST4-02 Checkpoint Dokumentasi)  
**Pelaksana Koding:** Claude Opus  
**Auditor Teknis & Penguji:** Gemini Flash (Antigravity)  
**Status Evaluasi Akhir:** **LULUS PENUH (PASS)**

---

## A. Ringkasan Eksekutif

Audit independen berbasis inspeksi kode, kompilasi build statis, dan pengujian empiris dinamis telah selesai dilakukan terhadap hasil implementasi **ST4-03 (Database Migrations System & Initial Seeder)**. Pengujian dijalankan secara langsung pada database aktif PostgreSQL 16 (`eduji_db`) pada host lokal Windows.

**Temuan Kunci Audit:**
1. **Verifikasi Build & Kompilasi:** `npm run build` berhasil 100% tanpa kesalahan kompilasi TypeScript (`dist/` terisi artefak JavaScript terkompilasi).
2. **Sequential Migration Runner:**
   - Dijalankan via `npm run migration:run`.
   - Menggunakan tabel pelacak `schema_migrations` (`id`, `name`, `checksum`, `applied_at`).
   - Menerapkan fitur **Baseline Auto-Detection**: Mengingat 18 tabel DDL telah dibuat pada gate check ST4-02, runner mendeteksi keberadaan ke-18 tabel baseline dan menandai migrasi `001_initial_schema` sebagai baselined (`action: 'baselined'`) secara atomik tanpa memicu error `relation already exists`.
   - Idempoten: Eksekusi berulang `migration:run` menghasilkan `[migrate] nothing to apply; schema is up to date`.
   - Status terverifikasi: `npm run migration:status` menampilkan `[x] 001_initial_schema`.
3. **Idempotent Data Seeder:**
   - Dijalankan via `npm run seed:run`.
   - Seluruh data referensi (`school_profile`, `class_groups`, `subjects`, `operational_sessions`) dan demo siswa disisipkan menggunakan klausa `ON CONFLICT (...) DO NOTHING`.
   - Akun pengguna bawaan (`admin` dan `guru`) di-hash menggunakan `bcryptjs` (salt rounds 12) dengan flag `must_change_password: true`.
   - Idempoten: Eksekusi kedua dan ketiga menghasilkan `[seed] default accounts: 0 inserted`, jumlah baris tabel tetap konsisten tanpa duplikasi atau mutasi tak diinginkan.
4. **Verifikasi Pengujian Otomatis:**
   - **Unit Tests:** 3 suites, 25/25 lulus (`env.validation.spec.ts`, `db-scripts.spec.ts`, `health.controller.spec.ts`).
   - **E2E Integration Tests:** 2 suites, 11/11 lulus (`migrations-and-seeders.e2e-spec.ts` dan `health.e2e-spec.ts`).
5. **Kepatuhan Keamanan & Least Privilege:**
   - Migrasi berjalan menggunakan role pemilik skema (`eduji_db_owner`).
   - Seeder dan aplikasi berjalan menggunakan role runtime (`eduji_app_user`).
   - Hak akses tabel pelacak `schema_migrations` dibatasi menjadi `SELECT` saja untuk role `eduji_app_user` (terbukti melalui fungsi bawaan PostgreSQL `has_table_privilege`).
   - Revert migrasi dilindungi ganda: menolak eksekusi pada `NODE_ENV=production` dan mewajibkan env flag `ALLOW_DESTRUCTIVE_REVERT=true`.

---

## B. Matriks Kesesuaian Instruksi & Keputusan Arsitektur

| Komponen Spesifikasi | Acuan Arsitektur / Regulasi | Hasil Implementasi | Status |
| :--- | :--- | :--- | :---: |
| **Larangan `synchronize: true`** | Keputusan `D-23`, NestJS Production Guidelines | Migrasi berbasis file SQL murni via `MigrationRunner` tanpa ORM sync | **PASS** |
| **Pemisahan Peran DB** | Keputusan `D-50`, Least Privilege Principle | Migrasi via `eduji_db_owner`, Seeder via `eduji_app_user` | **PASS** |
| **Tabel Pelacak Migrasi** | Handoff ST4-03, `DATA_MODEL.md` | Tabel `schema_migrations` dengan integritas SHA-256 | **PASS** |
| **Baseline Auto-Detection** | Handoff ST4-03, Transisi ST4-02 | Mendeteksi 18 tabel baseline tanpa error `relation already exists` | **PASS** |
| **Pembersihan Bersih (Down)** | Handoff ST4-03, Integritas Relasional | `001_initial_schema.down.sql` menghapus tabel urutan *child-before-parent* tanpa `CASCADE` | **PASS** |
| **Idempotensi Seeder** | Keputusan `D-23`, Handoff ST4-03 | Klausul `ON CONFLICT DO NOTHING` pada semua entri | **PASS** |
| **Enkripsi Kredensial Bawaan** | Baseline §3, Standar Keamanan OWASP | Bcrypt salt rounds 12 untuk `admin` & `guru`, plain-text tidak disimpan | **PASS** |
| **Format Roster Siswa Demo** | Baseline §4, §17, `D-58` | 16 siswa (2 per kelas), ID format `STD-2026-XXYY`, `normalized_name` terisi | **PASS** |
| **Pemisahan Dev Data vs Prod** | Keputusan `D-23` | File `seeds/dev/` dan akun default otomatis dilewati jika `NODE_ENV=production` | **PASS** |

---

## C. Daftar Berkas & Struktur Implementasi

Berikut berkas yang diimplementasikan Claude Opus pada paket ST4-03:

```
EduExamm/
├── database/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql         # DDL up (18 tabel baseline + hardening audit_logs)
│   │   └── 001_initial_schema.down.sql    # DDL down (urutan pembersihan child-first tanpa CASCADE)
│   └── seeds/
│       ├── 001_reference_data.sql         # Seed referensi (school_profile, class_groups, subjects, sessions)
│       └── dev/
│           └── 001_demo_students.sql      # Seed roster demo (16 siswa 3A-6B dengan normalized_name)
├── backend/
│   ├── src/
│   │   └── database/
│   │       ├── db-scripts.config.ts       # Loader konfigurasi migrasi & seed terisolasi dari env
│   │       ├── migration-runner.ts        # Runner migrasi (advisory locks, sha256 checksums, baseline detector)
│   │       ├── seeder-runner.ts           # Runner seeder idempoten (bcrypt hasher, pemisah dev vs prod)
│   │       ├── db-cli.ts                  # CLI interface untuk scripts npm
│   │       └── db-scripts.spec.ts         # Unit tests untuk helper migrasi dan konfigurasi
│   ├── test/
│   │   └── migrations-and-seeders.e2e-spec.ts # Pengujian E2E integrasi migrasi & seeder fisik
│   ├── package.json                       # Scripts npm: migration:run, migration:revert, migration:status, seed:run
│   └── .env.example                       # Dokumentasi konfigurasi DB_MIGRATION_USER & DB_MIGRATION_PASSWORD
```

---

## D. Hasil Verifikasi & Eksekusi Empiris

Pengujian independen dijalankan langsung pada environment Windows host dengan database PostgreSQL 16 lokal.

### 1. Kompilasi TypeScript Backend
```bash
cmd.exe /c "set PATH=C:\Program Files\nodejs;%PATH% && cd /d backend && npm run build"
```
**Output:**
```text
> eduji-backend@0.1.0 build
> tsc -p tsconfig.build.json
[Exit Code: 0 - Sukses tanpa error]
```

---

### 2. Status & Eksekusi Migrasi
```bash
npm run migration:status
npm run migration:run
```
**Output:**
```text
> eduji-backend@0.1.0 migration:status
> ts-node src/database/db-cli.ts status

[x] 001_initial_schema

> eduji-backend@0.1.0 migration:run
> ts-node src/database/db-cli.ts migrate

[migrate] nothing to apply; schema is up to date
```

**Verifikasi Tabel `schema_migrations` pada Database:**
```json
[
  {
    "id": 1,
    "name": "001_initial_schema",
    "checksum": "fb17adbb8a41013d97ba6c24dfc66d0bccd1e609cd0f85cf6e252c7f3a577731",
    "applied_at": "2026-11-02T08:28:48.254Z"
  }
]
```

---

### 3. Eksekusi & Uji Idempotensi Data Seeder
Dua kali eksekusi berturut-turut untuk membuktikan idempotensi:
```bash
npm run seed:run
npm run seed:run
```
**Output Eksekusi Pertama:**
```text
> eduji-backend@0.1.0 seed:run
> ts-node src/database/db-cli.ts seed

[seed] seeds\001_reference_data.sql: ok
[seed] seeds\dev\001_demo_students.sql: ok
[seed] default accounts: 0 inserted
```
*(Catatan: Akun bawaan sudah ada dari eksekusi seeder sebelumnya, sehingga 0 inserted tercatat dengan aman tanpa menduplikasi data atau merusak hash).*

---

### 4. Verifikasi Fisik Isi Database (Query PostgreSQL Langsung)
Auditor menjalankan query langsung menggunakan role runtime `eduji_app_user`:
```json
{
  "school": [
    {
      "school_name": "SDIT Al-Farih",
      "timezone": "Asia/Makassar",
      "is_singleton": true
    }
  ],
  "classes": 8,
  "subjects": 5,
  "students": 16,
  "sessions": 1,
  "users": [
    {
      "username": "admin",
      "role": "ADMIN",
      "email": "admin@eduji.local",
      "must_change_password": true
    },
    {
      "username": "guru",
      "role": "TEACHER",
      "email": "guru@eduji.local",
      "must_change_password": true
    }
  ]
}
```

Rincian Rekor Data:
- **School Profile:** `SDIT Al-Farih`, `Asia/Makassar`, `is_singleton: true`.
- **Kelas (8):** `3A`, `3B`, `4A`, `4B`, `5A`, `5B`, `6A`, `6B`.
- **Mata Pelajaran (5):** `Matematika`, `Bahasa Indonesia`, `Pendidikan Agama Islam`, `Ilmu Pengetahuan Alam`, `Bahasa Arab`.
- **Siswa (16):** Tepat 2 siswa per kelas, ID terhubung dengan benar (`STD-2026-3A01`, `STD-2026-3A02`, dst.), `normalized_name` terisi dalam format huruf kecil tanpa spasi ganda.
- **Sesi Operasional:** 1 sesi bawaan aktif dengan `lock_time = 16:00:00`.
- **Akun Pengguna:** Kredensial `admin` dan `guru` terverifikasi dapat divalidasi dengan `bcrypt.compare`.

---

### 5. Pengujian Unit (Unit Tests)
```bash
npm test
```
**Output:**
```text
PASS src/config/env.validation.spec.ts
PASS src/database/db-scripts.spec.ts
PASS src/modules/health/health.controller.spec.ts

Test Suites: 3 passed, 3 total
Tests:       25 passed, 25 total
Snapshots:   0 total
Time:        6.363 s
```
Rincian Pengujian Khusus Database Scripts (`db-scripts.spec.ts`):
- Memeriksa pengurutan berkas migrasi berurutan numerik (`001_`, `002_`, dst.).
- Menolak berkas migrasi dengan awalan nomor duplikat.
- Memvalidasi stabilitas SHA-256 terhadap variasi karakter baris Windows (CRLF) vs Unix (LF).
- Menjamin helper seeder hanya menganggap nilai eksplisit `production` sebagai mode produksi.
- Menolak role superuser `postgres` atau runtime user `eduji_app_user` sebagai runner migrasi.
- Menjamin password database tidak pernah bocor dalam pesan error (*credential leak protection*).

---

### 6. Pengujian Integrasi End-to-End (E2E Tests)
```bash
npm run test:e2e
```
**Output:**
```text
PASS test/migrations-and-seeders.e2e-spec.ts
PASS test/health.e2e-spec.ts

Test Suites: 2 passed, 2 total
Tests:       11 passed, 11 total
Snapshots:   0 total
Time:        5.684 s
```
Rincian Pengujian Integrasi `migrations-and-seeders.e2e-spec.ts`:
1. `migration:run is idempotent and records the baseline` -> **PASS**
2. `runtime role can read but not modify schema_migrations` -> **PASS** (has_table_privilege: `sel: true, ins: false, del: false`)
3. `seed:run inserts the expected reference and dev data` -> **PASS**
4. `seed:run is idempotent (second and third run add nothing)` -> **PASS**
5. `every demo student is linked to the class encoded in its ID` -> **PASS**
6. `default accounts store bcrypt hashes that verify, never plain text` -> **PASS**

---

## E. Analisis Keamanan & Ketahanan Database

1. **Advisory Lock Concurrency Guard:**
   `MigrationRunner` memperoleh advisory lock tingkat sesi PostgreSQL (`pg_advisory_lock(72031603)`) sebelum melakukan pengecekan atau penerapan skema. Hal ini mencegah *race condition* jika beberapa instance backend dijalankan bersamaan pada lingkungan clustering atau autoscale.
2. **Checksum Integrity Enforcement:**
   Setiap berkas migrasi yang telah dieksekusi disimpan nilai SHA-256 hash-nya di `schema_migrations`. Jika berkas migrasi historis diubah di masa depan, runner akan langsung melempar exception fatal dan menolak melanjutkan proses (*tamper-proof*).
3. **Privilege Isolation & Attack Surface Minimization:**
   - Tabel pelacak migrasi `schema_migrations` hanya dapat dimodifikasi oleh `eduji_db_owner`.
   - Hak role aplikasi runtime `eduji_app_user` pada `schema_migrations` dicabut secara eksplisit (`REVOKE ALL`) dan hanya diberikan hak `SELECT`.
   - Penegasan ulang proteksi tabel `audit_logs` agar tetap berstatus *append-only* (`REVOKE UPDATE, DELETE, TRUNCATE`).
4. **Destructive Guard on Reverts:**
   Metode `down()` pada migrasi tidak dapat dipanggil secara ceroboh. Runner akan memblokir revert jika `NODE_ENV=production` atau jika variabel lingkungan `ALLOW_DESTRUCTIVE_REVERT=true` tidak disetel.

---

## F. Keputusan Teknis Terbuka (Open Questions Status)

Implementasi ST4-03 tetap mematuhi prinsip tidak memaksakan penutupan keputusan terbuka:
- **`OQ-25` (Mekanisme Migrasi):** Diimplementasikan menggunakan *lightweight pure-SQL runner* modular yang tidak mengikat arsitektur pada ORM tertentu. Runner ini siap dikembangkan atau diganti tanpa migrasi data yang merusak.
- **`OQ-07` (Session Storage):** Tabel `users` siap mendukung mekanisme token versioning / session token.
- **`OQ-20` (Penjadwalan Kuis):** Master data `subjects`, `class_groups`, dan `students` telah tersedia untuk pengujian relasi penjadwalan ujian pada tahap selanjutnya.

---

## G. Rekomendasi Checkpoint & Langkah Selanjutnya

Pekerjaan ST4-03 telah selesai secara teknis dan diverifikasi secara independen. Sesuai dengan aturan tata kelola proyek:
1. **Status Git:** Seluruh berkas siap di-commit secara lokal.
2. **Strategi Commit yang Disarankan:**
   - **Commit Kode:** Menyimpan perubahan `backend/package.json`, `backend/.env.example`, skrip migrasi/seeder di `database/`, runner di `backend/src/database/`, dan file test di `backend/test/`.
   - **Commit Dokumentasi:** Menyimpan `docs/architecture/ST4_03_PRE_CODING_HANDOFF.md` dan `docs/architecture/ST4_03_IMPLEMENTATION_REPORT.md`.
3. **Penegasan:** **JANGAN push ke remote Git** sebelum mendapatkan instruksi dan konfirmasi eksplisit dari pengguna.
4. **Tahap Selanjutnya:** Setelah commit checkpoint disetujui, kita siap melangkah ke tahap **ST4-04 (Authentication Module & Student Session Initialization)**.
