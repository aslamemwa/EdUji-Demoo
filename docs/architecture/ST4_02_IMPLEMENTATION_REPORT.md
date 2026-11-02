# ST4-02 — Laporan Audit Independen Implementasi Backend Foundation

**Tanggal Audit:** 2026-11-02  
**Branch:** [`stage4/st4-02-backend-init`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/)  
**Commit HEAD:** [`25a3620`](https://github.com/aslamemwa/EduExamm/commit/25a362007c0e51ef076246ce19cc17947bda8db6)  
**Pelaksana Koding:** Claude Opus  
**Auditor Teknis:** Antigravity (AI Coding Assistant)  
**Status Evaluasi Akhir:** **LULUS PENUH (PASS)**

---

## A. Ringkasan Eksekutif

Audit independen berbasis pengujian empiris dan inspeksi kode telah dilakukan terhadap hasil pekerjaan koding **ST4-02 Backend Foundation**. Seluruh klaim yang dilaporkan oleh Claude Opus telah diuji ulang secara mandiri langsung pada mesin Windows host dan database aktif PostgreSQL 16 (`eduji_db`).

**Hasil Kunci Audit:**
1. **Verifikasi Build & Kompilasi:** `npm.cmd run build` berhasil 100% tanpa kesalahan kompilasi TypeScript, menghasilkan artefak bersih di direktori `backend/dist/`.
2. **Verifikasi Pengujian Otomatis:**
   - **Unit Test:** 17/17 lulus (2 test suites: `env.validation.spec.ts` dan `health.controller.spec.ts`).
   - **E2E Integration Test:** 5/5 lulus terhadap database aktif PostgreSQL 16.
3. **Verifikasi Live Server:** Server NestJS berhasil dijalankan, mendengarkan di port 3000, dan endpoint `GET /api/v1/health` mengembalikan HTTP 200 dengan payload `{"status":"ok","services":{"database":"connected"}}`.
4. **Keamanan & Otorisasi Database:** Terbukti secara fisik bahwa backend terhubung menggunakan role `eduji_app_user` (bukan superuser). Upaya mengubah variabel lingkungan menjadi role istimewa (`postgres` atau `eduji_db_owner`) ditolak keras saat startup (*fail-fast*).
5. **Kebersihan Ruang Lingkup:** Tidak ada kode bisnis, modul autentikasi siswa/guru, atau fitur ujian yang dibuat di luar cakupan ST4-02. Seluruh file berada di dalam `backend/`.

---

## B. Kesesuaian dengan Instruksi ST4-02

| Komponen Instruksi Handoff | Target Spesifikasi | Status Hasil Implementasi | Evaluasi |
| :--- | :--- | :--- | :---: |
| **Framework Backend** | NestJS (Express adapter) + TypeScript (`OQ-19`) | NestJS v11 + Express + TypeScript v5.7 | **SESUAI (PASS)** |
| **Database Driver** | PostgreSQL 16 via driver `pg.Pool` murni | `pg` v8.13.0, tanpa ORM dengan `synchronize` | **SESUAI (PASS)** |
| **Role Runtime** | Wajib `eduji_app_user` (`D-50`) | Diverifikasi via query `current_user` dan blokir startup | **SESUAI (PASS)** |
| **Portabilitas Zero-Rebuild** | Seluruh konfigurasi via `.env` (`D-57`) | `ConfigModule` memuat `.env`, tanpa hardcoding | **SESUAI (PASS)** |
| **API Prefix** | Wajib `/api/v1` (`API_DESIGN.md`) | `app.setGlobalPrefix('api/v1')` aktif | **SESUAI (PASS)** |
| **Endpoint Health Check** | `GET /api/v1/health` cek DB | HTTP 200 saat DB aktif, HTTP 503 jika DB putus | **SESUAI (PASS)** |
| **Disiplin Ruang Lingkup** | Nol modul bisnis, hanya fondasi | Hanya config, database, dan health check | **SESUAI (PASS)** |

---

## C. Daftar File dan Fungsi Implementasi

Seluruh file yang dibuat Claude Opus berlokasi di dalam folder `backend/`:

| No | Lokasi Berkas | Kategori | Fungsi Teknis |
| :---: | :--- | :---: | :--- |
| 1 | `backend/package.json` | Konfigurasi | Manifest dependensi NestJS 11, pg, helmet, jest, dan build scripts. |
| 2 | `backend/package-lock.json` | Konfigurasi | Kunci versi dependensi npm (tercatat 443 packages). |
| 3 | `backend/tsconfig.json` | Konfigurasi | Konfigurasi TypeScript target ES2022, decorator metadata, strict mode. |
| 4 | `backend/tsconfig.build.json` | Konfigurasi | Konfigurasi kompilasi build produksi (mengecualikan tests). |
| 5 | `backend/nest-cli.json` | Konfigurasi | Skema build NestJS CLI. |
| 6 | `backend/src/app.setup.ts` | Arsitektur | *Shared setup* antara `main.ts` dan E2E test (prefix, helmet, cookie-parser, CORS, shutdown hooks). |
| 7 | `backend/src/main.ts` | Entrypoint | Bootstrap server NestJS, logging port & prefix, dan fail-fast handler. |
| 8 | `backend/src/app.module.ts` | Root Module | Menggabungkan `AppConfigModule`, `DatabaseModule`, dan `HealthModule`. |
| 9 | `backend/src/config/env.validation.ts` | Validasi | Skema validasi `.env`, pengecekan tipe/rentang angka, dan blokir role istimewa. |
| 10 | `backend/src/config/env.validation.spec.ts` | Pengujian | 6 unit test untuk validasi env (termasuk uji anti-leak password). |
| 11 | `backend/src/config/config.module.ts` | Konfigurasi | Wrapper `@nestjs/config` global dengan validator kustom. |
| 12 | `backend/src/database/database.constants.ts` | Database | Token injection `DATABASE_POOL` berbasis Symbol. |
| 13 | `backend/src/database/database.service.ts` | Database | Service pembungkus pool, fungsi `ping()` (`SELECT 1`), dan `onApplicationShutdown()`. |
| 14 | `backend/src/database/database.module.ts` | Database | Provider global `pg.Pool` dengan listener penangkap idle client error. |
| 15 | `backend/src/modules/health/health.service.ts` | Health Check | Layanan pengecekan status konektivitas database. |
| 16 | `backend/src/modules/health/health.controller.ts` | Health Check | Handler `GET /health` (menghasilkan `/api/v1/health`), status 200/503. |
| 17 | `backend/src/modules/health/health.module.ts` | Health Check | Modul NestJS untuk registrasi controller dan service health. |
| 18 | `backend/src/modules/health/health.controller.spec.ts` | Pengujian | 11 unit test untuk controller, service, dan shutdown logic. |
| 19 | `backend/test/jest-e2e.json` | Pengujian | Konfigurasi Jest untuk pengujian integrasi E2E. |
| 20 | `backend/test/health.e2e-spec.ts` | Pengujian | 5 E2E integration test terhadap server & database PostgreSQL nyata. |

---

## D. Hasil Verifikasi Build dan Test Independen

Auditor menjalankan ulang seluruh pengujian secara independen di PowerShell:

### 1. Kompilasi TypeScript (`npm.cmd run build`)
- **Perintah:** `cd backend; npm.cmd run build`
- **Exit Code:** `0`
- **Output:** Bersih tanpa error kompilasi. Direktori `dist/` terisi 20 file compiled JavaScript dan source maps.

### 2. Unit Testing (`npm.cmd test`)
- **Perintah:** `cd backend; npm.cmd test`
- **Exit Code:** `0`
- **Hasil:**
  - `PASS src/config/env.validation.spec.ts` (6 tests)
  - `PASS src/modules/health/health.controller.spec.ts` (11 tests)
  - **Total:** **2 Test Suites passed, 17 Tests passed, 0 failed.**

### 3. E2E Testing Terhadap Database PostgreSQL 16 (`npm.cmd run test:e2e`)
- **Perintah:** `cd backend; npm.cmd run test:e2e`
- **Exit Code:** `0`
- **Hasil:**
  - `√ GET /api/v1/health returns 200 with database connected`
  - `√ applies security headers (helmet)`
  - `√ routes without the /api/v1 prefix are not served` (verifikasi 404 pada `/health`)
  - `√ runtime pool connects as eduji_app_user (not owner, not superuser)`
  - `√ runtime role cannot modify audit_logs (append-only)`
  - **Total:** **1 Test Suite passed, 5 Tests passed, 0 failed.**

---

## E. Verifikasi Koneksi PostgreSQL dan Keamanan Role

### 1. Penegakan Least-Privilege Role
Koneksi pool diverifikasi langsung melalui query `current_user`:
```sql
SELECT current_user, r.rolsuper FROM pg_roles r WHERE r.rolname = current_user;
```
Hasil pada runtime pool aplikasi:
- `current_user`: `eduji_app_user`
- `rolsuper`: `false`

### 2. Validasi Anti-Eskalasi saat Bootstrap
Kode pada `src/config/env.validation.ts` memuat daftar larangan eksplisit:
```typescript
export const FORBIDDEN_RUNTIME_DB_USERS = ['postgres', 'eduji_db_owner'] as const;
```
Pengujian negatif independen dilakukan dengan menjalankan `main.js` di bawah variabel `DB_USER=eduji_db_owner`:
- **Hasil Eksekusi:** Aplikasi langsung mati (*fail-fast*) dengan exit code 1.
- **Pesan Log:** `Error: Invalid environment configuration: - DB_USER "eduji_db_owner" is not allowed for the runtime pool; use the least-privilege role (eduji_app_user)`.
- **Kerahasiaan:** Tidak ada token atau password yang bocor di log pesan kesalahan.

### 3. Proteksi Mutasi `audit_logs`
Pengujian hak akses tabel pada sesi pool membuktikan:
- `has_table_privilege('audit_logs', 'INSERT')`: `true`
- `has_table_privilege('audit_logs', 'UPDATE')`: `false`
- `has_table_privilege('audit_logs', 'DELETE')`: `false`
- `has_table_privilege('audit_logs', 'TRUNCATE')`: `false`

---

## F. Verifikasi Health-Check dan Konfigurasi

### 1. Uji Respons Live Server (`GET /api/v1/health`)
Server dijalankan di latar belakang dan diuji dengan HTTP request riil:
- **Status HTTP:** `200 OK`
- **Payload Response:**
  ```json
  {
    "status": "ok",
    "timestamp": "2026-11-02T07:29:21.870Z",
    "services": {
      "database": "connected"
    }
  }
  ```

### 2. Verifikasi Header Keamanan (Helmet)
Header HTTP yang dikembalikan live server memuat:
- `X-Content-Type-Options: nosniff` (Aktif)
- `X-Frame-Options: SAMEORIGIN` (Aktif)
- `Strict-Transport-Security: max-age=31536000; includeSubDomains` (Aktif)
- `X-Powered-By`: Dihapus secara otomatis oleh Helmet (mencegah fingerprinting framework).

### 3. Verifikasi CORS & Routing Prefix
- Permintaan ke `/api/v1/health`: Mengembalikan `200 OK` dengan header `Access-Control-Allow-Credentials: true`.
- Permintaan tanpa prefix ke `/health`: Mengembalikan `404 Not Found`.

---

## G. Audit Dependency dan Lockfile

1. **Konsistensi Dependensi:**
   - Seluruh dependensi produksi (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `@nestjs/config`, `pg`, `helmet`, `cookie-parser`) berstatus *pinned* dengan rapi pada `package.json`.
   - File `package-lock.json` terbuat secara sah melalui instalasi npm.
2. **Evaluasi Penambahan Dependensi:**
   - Claude Opus menambahkan `@nestjs/testing` pada `devDependencies`. Penambahan ini **sangat sah dan tepat**, karena diperlukan oleh runner E2E Jest untuk mengompilasi modul pengujian tanpa mengotori dependensi produksi.
3. **Hasil `npm audit`:**
   - Ditemukan 23 advisories (21 pada devDependencies tooling Jest/ts-jest seperti `deepmerge` dan `minimatch`; 2 pada dependensi transitif `multer` di `@nestjs/platform-express`).
   - **Tindakan:** Dilarang menjalankan `npm audit fix --force` karena akan menurunkan Jest ke v25 yang merusak kompatibilitas `ts-jest` dan TypeScript 5.7. Kerentanan ini tidak terekspos di level produksi saat ini karena modul upload file belum dibuka.

---

## H. Kondisi Git dan File Sensitif

1. **Pemeriksaan File Sensitif (`.gitignore`):**
   - Perintah `git status --ignored --short` mengonfirmasi:
     - `!! backend/.env` (Diabaikan dengan benar)
     - `!! backend/dist/` (Diabaikan dengan benar)
     - `!! backend/node_modules/` (Diabaikan dengan benar)
   - Tidak ada kredensial atau password lokal yang masuk ke staging area Git.
2. **Pembersihan Proses:**
   - Pengecekan `Get-NetTCPConnection -LocalPort 3000` mengonfirmasi tidak ada proses server yang menggantung di port 3000.
3. **Penyebab Exit Code 1 pada Perintah Pemeriksaan Git Sebelumnya:**
   - Exit code 1 pada sesi Opus sebelumnya disebabkan oleh pemanggilan `Get-NetTCPConnection` di PowerShell ketika port 3000 dalam kondisi tidak mendengarkan (tidak ada koneksi), bukan akibat kegagalan Git. Perintah `git status` murni berstatus exit code 0.

---

## I. Temuan dan Evaluasi Tambahan Implementasi

| No | Hal Khusus yang Diperiksa | Analisis & Evaluasi Auditor | Status |
| :---: | :--- | :--- | :---: |
| 1 | **Pemisahan `src/app.setup.ts`** | Memisahkan konfigurasi middleware antara `main.ts` dan test adalah *best practice* NestJS untuk mencegah deviasi perilaku antara pengujian dan produksi. | **SANGAT BAIK** |
| 2 | **Penambahan `@nestjs/testing`** | Mutlak diperlukan untuk pengujian integrasi NestJS (`Test.createTestingModule`). | **TEPAT** |
| 3 | **Blokir `postgres` & `eduji_db_owner`** | Menegakkan keamanan D-50 pada lapis aplikasi agar developer tidak salah menggunakan akun saat dev. | **SANGAT BAIK** |
| 4 | **Stack Trace Validasi Env** | Tidak membocorkan nilai password; hanya menampilkan daftar nama key yang tidak valid. | **AMAN** |
| 5 | **Graceful Shutdown Pool** | Mengimplementasikan `onApplicationShutdown` dan `enableShutdownHooks()` sehingga koneksi DB tertutup rapi saat server mati. | **SOLID** |

---

## J. Status Kriteria Penerimaan (*Acceptance Criteria*)

| No | Kriteria Penerimaan ST4-02 | Status Pengujian | Bukti Verifikasi |
| :---: | :--- | :---: | :--- |
| 1 | Scaffold proyek NestJS bersih & dapat di-build | **PASS** | `npm.cmd run build` exit code 0, dist/ lengkap |
| 2 | Konfigurasi fail-fast pada missing/invalid env | **PASS** | Startup tertolak saat env salah, password aman |
| 3 | Connection pool PostgreSQL 16 tangguh | **PASS** | `pg.Pool` aktif dengan pool config & idle listener |
| 4 | Penegakan role least-privilege `eduji_app_user` | **PASS** | Query `current_user` terverifikasi; blokir D-50 aktif |
| 5 | Endpoint `GET /api/v1/health` memverifikasi DB | **PASS** | HTTP 200 dengan payload `"database":"connected"` |
| 6 | Graceful shutdown koneksi database | **PASS** | `pool.end()` terpanggil pada shutdown hook |
| 7 | Pengujian otomatis unit & integrasi | **PASS** | 17 unit test + 5 E2E test lulus 100% |
| 8 | Disiplin batasan lingkup (tanpa modul bisnis) | **PASS** | Hanya memuat config, database, dan health check |

---

## K. Kekurangan dan Risiko Tersisa

1. **Audit Security Tooling:**
   - Dependensi pengembangan Jest v29 memiliki dependensi transitif dengan advisory moderat pada `minimatch` dan `deepmerge`. Hal ini tidak berdampak pada runtime aplikasi backend di produksi sekolah.
2. **Ketergantungan Data Awal (ST4-03):**
   - Database `eduji_db` saat ini memiliki 18 tabel kosong tanpa data referensi (belum ada akun admin/guru awal, belum ada kelas atau profil sekolah). Pengisian data awal ini memang merupakan tugas paket berikutnya (**ST4-03 Seeder & Migration**).

---

## L. Rekomendasi Langkah Berikutnya

1. **Pengesahan ST4-02:**
   - Paket pekerjaan **ST4-02 Backend Foundation dinyatakan LULUS (PASS) SECARA RESMI**. Seluruh kriteria penerimaan telah terpenuhi dengan bukti empiris yang solid.
2. **Commit Git:**
   - Seluruh artefak backend dan dokumen laporan ST4-02 siap untuk di-commit ke branch `stage4/st4-02-backend-init`.
3. **Kesiapan Menuju ST4-03:**
   - Tahap berikutnya adalah **ST4-03 (Database Migrations & Initial Seeder)** untuk memasukkan data awal profil sekolah, akun pengguna default, dan roster kelas awal.
