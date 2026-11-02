# ST4-02 — Dokumen Persiapan & Panduan Handoff Implementasi Backend Foundation

**Tujuan Dokumen:** Memberikan instruksi presisi, batasan ketat, verifikasi prasyarat, dan panduan langkah demi langkah bagi **Claude Opus** untuk mengeksekusi implementasi koding **ST4-02 (Backend Foundation, Configuration, Connection Pool, & Health Check)**.  
**Tanggal Penyusunan:** 2026-11-02  
**Branch Kerja:** [`stage4/st4-02-backend-init`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/)  
**Commit Acuan (HEAD):** [`25a3620`](https://github.com/aslamemwa/EduExamm/commit/25a362007c0e51ef076246ce19cc17947bda8db6)  
**Status Kesiapan:** **READY FOR IMPLEMENTATION (SIAP DIKERJAKAN)**

---

## A. Kondisi Repository Sebelum Coding

Audit status fisik sebelum koding menghasilkan data faktual berikut:

1. **Git State:**
   - Branch aktif: `stage4/st4-02-backend-init`.
   - Commit HEAD: `25a3620` (*feat(stage-4): inisialisasi lingkungan db postgresql 16, setup role, dan laporan gate check fisik (ST4-02)*).
   - Tracked files: Bersih (`clean`).
   - Untracked files: Berkas laporan audit fisik sebelumnya (`docs/architecture/ST4_02_INDEPENDENT_GATE_RECHECK_REPORT.md`).
2. **Kondisi Direktori `backend/`:**
   - Hanya berisi berkas template konfigurasi:
     - [`backend/.env.example`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/backend/.env.example) (Tracked Git)
     - `backend/.env` (Lokal, telah diabaikan oleh `.gitignore`)
   - **Belum ada scaffold aplikasi:** Belum ada `package.json`, `tsconfig.json`, direktori `src/`, maupun `node_modules/`.
3. **Kesiapan Runtime Host & Tools:**
   - **Node.js:** Versi `v26.13.0` (LTS 64-bit) terpasang di `C:\Program Files\nodejs`.
   - **npm:** Versi `11.20.0`. *(Catatan: Di PowerShell Windows, gunakan `npm.cmd` jika terhalang policy script execution)*.
   - **PostgreSQL 16:** Engine `PostgreSQL 16.15` aktif sebagai Windows Service `postgresql-x64-16` di `127.0.0.1:5432`.
4. **Kesiapan Database & Role:**
   - Database `eduji_db` telah terbentuk dan encoding `UTF8`.
   - Seluruh 18 tabel DDL ST4-01 telah dieksekusi dan terverifikasi di database.
   - Role `eduji_app_user` telah aktif dengan hak akses least-privilege (terbukti tidak bisa UPDATE/DELETE pada `audit_logs`).

---

## B. Instruksi Asli dan Kriteria Penerimaan ST4-02

Sesuai dokumen [`STAGE_4_0_READINESS_REPORT.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/STAGE_4_0_READINESS_REPORT.md), paket pekerjaan **ST4-02** berfokus pada:
> *"Inisialisasi struktur proyek backend (`backend/`), konfigurasi `.env`, dan connection pool database."*

### Kriteria Penerimaan (*Acceptance Criteria*):
1. **Scaffold Bersih:** Direktori `backend/` memiliki struktur proyek TypeScript NestJS (Modular Monolith) yang valid dan dapat di-build (`npm run build` berhasil tanpa error).
2. **Konfigurasi Fail-Fast:** Aplikasi memvalidasi variabel `.env` saat bootstrap; jika konfigurasi database atau JWT tidak valid/hilang, aplikasi gagal *start* secara eksplisit dengan log error yang informatif.
3. **Connection Pool Tangguh:** Koneksi ke database PostgreSQL 16 menggunakan driver `pg` dengan konfigurasi pool (`max`, `idleTimeoutMillis`, `connectionTimeoutMillis`) sesuai `.env`.
4. **Penegakan Role Aplikasi:** Runtime backend **wajib terhubung menggunakan akun `eduji_app_user`**, dilarang keras menggunakan superuser `postgres` atau `eduji_db_owner`.
5. **Endpoint Health Check:** Endpoint `GET /api/v1/health` aktif dan mengembalikan HTTP 200 dengan status JSON mengonfirmasi database terkoneksi (`"status": "ok"`, `"services": { "database": "connected" }`). Jika database putus, kembalikan HTTP 503.
6. **Graceful Shutdown:** Aplikasi menutup seluruh koneksi pool database secara bersih saat proses menerima sinyal terminasi (`SIGTERM` / `SIGINT`).
7. **Pengujian Otomatis:** Terdapat minimal 1 pengujian integrasi/smoke test otomatis yang memverifikasi endpoint health check dan koneksi database.

---

## C. Keputusan Teknis yang Sudah Final (TIDAK BOLEH DIUBAH)

Claude Opus dilarang memperdebatkan atau meminta persetujuan ulang atas keputusan berikut:

1. **Backend Framework:** NestJS (Modular Monolith) dengan Express adapter & TypeScript (`OQ-19`).
2. **Database Engine:** PostgreSQL 16 murni (`D-57`).
3. **Pemisahan Role Database:** Backend hanya boleh login sebagai `eduji_app_user` (`D-50`). Role `eduji_db_owner` hanya untuk DDL/migrasi, dilarang dipakai di connection pool aplikasi.
4. **Portabilitas Zero-Rebuild:** Seluruh parameter port, koneksi database, timeout, dan secret dibaca murni dari environment variables (`D-57`), tanpa hardcoding nilai di dalam source code.
5. **API Prefix Standard:** Seluruh route API menggunakan prefix `/api/v1` (contoh: `/api/v1/health`), sesuai [`API_DESIGN.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/API_DESIGN.md).
6. **Keputusan Terbuka Tetap Terbuka:** OQ-25 (snapshot JSONB), OQ-07 (timeout 10 jam/7 hari), OQ-27 (rate limit kelas), dan OQ-33 (TTL idempotensi) tetap diperlakukan sebagai variabel konfigurasi di `.env`, jangan dikunci secara kaku dalam logika skema.

---

## D. Daftar File yang Boleh Dibuat atau Diubah

Claude Opus **HANYA diizinkan** membuat atau menyunting file di dalam folder `backend/` dan 1 file laporan ST4-02:

### File Scaffold & Konfigurasi di `backend/`:
- `backend/package.json`
- `backend/package-lock.json`
- `backend/tsconfig.json`
- `backend/tsconfig.build.json`
- `backend/nest-cli.json`
- `backend/src/main.ts`
- `backend/src/app.module.ts`
- `backend/src/config/` (modul konfigurasi & schema validation)
- `backend/src/database/` (modul connection pool PostgreSQL)
- `backend/src/modules/health/` (modul, controller, service health check)
- `backend/test/` (pengujian jest / e2e smoke test)

### File Laporan Dokumentasi:
- `docs/architecture/ST4_02_IMPLEMENTATION_REPORT.md` (Laporan hasil koding ST4-02 setelah seluruh tes lolos).

---

## E. Daftar File yang DILARANG KERAS Diubah

Claude Opus **DILARANG KERAS** mengubah berkas-berkas berikut:
- `PROJECT_BASELINE.md`
- Seluruh file di `docs/PRD.md`, `docs/APP_FLOW.md`, `docs/ARCHITECTURE.md`, `docs/SECURITY.md`, `docs/DECISION_LOG.md`
- Seluruh file di `docs/architecture/DATA_MODEL.md`, `docs/architecture/API_DESIGN.md`, `docs/architecture/SYSTEM_ARCHITECTURE.md`, `docs/architecture/STAGE_4_OPEN_DECISIONS.md`
- `database/schema.sql` (DDL final ST4-01 yang sudah terverifikasi)
- `database/00_init_roles_and_permissions.sql`
- `database/run_gate_check.ps1`
- Seluruh file di direktori `prototype/` (prototipe Stage 3)
- Berkas audit terdahulu: `ST4_01_DDL_AUDIT_REPORT.md`, `ST4_02_GATE_CHECK_REPORT.md`, `ST4_02_INDEPENDENT_GATE_RECHECK_REPORT.md`.

---

## F. Urutan Langkah Implementasi (Step-by-Step)

Claude Opus wajib mengeksekusi implementasi dengan urutan sistematis berikut:

```mermaid
flowchart TD
    Step1["1. Inisialisasi package.json & tsconfig.json di backend/"] --> Step2["2. Instalasi Minimal Dependencies (NestJS core, pg, config)"]
    Step2 --> Step3["3. Implementasi ConfigModule & Environment Validation"]
    Step3 --> Step4["4. Implementasi DatabaseModule (pg.Pool Connection Provider)"]
    Step4 --> Step5["5. Implementasi HealthModule & GET /api/v1/health Controller"]
    Step5 --> Step6["6. Konfigurasi Entry Point src/main.ts (CORS, Prefix, Helmet)"]
    Step6 --> Step7["7. Eksekusi Unit & Integration Test"]
    Step7 --> Step8["8. Verifikasi Live Server & curl /api/v1/health"]
    Step8 --> Step9["9. Penyusunan ST4_02_IMPLEMENTATION_REPORT.md"]
```

### Rincian Setiap Langkah:

#### Langkah 1: Inisialisasi Paket Backend
- Di direktori `backend/`, buat `package.json` terstandar dengan script: `build`, `start`, `start:dev`, `test`, `test:e2e`.
- Buat `tsconfig.json` dan `tsconfig.build.json` dengan konfigurasi target ES2022, `emitDecoratorMetadata: true`, `experimentalDecorators: true`, dan module resolution node.

#### Langkah 2: Instalasi Dependencies
Dependencies minimum yang diizinkan untuk ST4-02:
- Production dependencies:
  - `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `reflect-metadata`, `rxjs`
  - `@nestjs/config` (atau validator Zod/Joi)
  - `pg`, `@types/pg`
  - `helmet`, `cookie-parser`
- Dev dependencies:
  - `typescript`, `@types/node`, `@types/express`, `ts-node`
  - `jest`, `@types/jest`, `ts-jest`, `supertest`, `@types/supertest`

#### Langkah 3: Konfigurasi & Validasi Environment (`src/config/`)
- Muat variabel dari berkas `.env` yang sudah tersedia.
- Validasi keberadaan variabel wajib: `PORT`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`.
- Pastikan aplikasi gagal start dengan pesan error yang jelas jika variabel wajib tidak terisi.

#### Langkah 4: Database Connection Pool Provider (`src/database/`)
- Gunakan `pg.Pool` murni (tanpa ORM berat yang memerlukan `synchronize`).
- Inject token provider `DATABASE_POOL` yang menyediakan instance `pg.Pool`.
- Konfigurasi parameter pool dari ConfigService:
  ```typescript
  {
    host: config.get<string>('DB_HOST'),
    port: config.get<number>('DB_PORT'),
    database: config.get<string>('DB_NAME'),
    user: config.get<string>('DB_USER'), // eduji_app_user
    password: config.get<string>('DB_PASSWORD'),
    max: config.get<number>('DB_POOL_MAX', 20),
    idleTimeoutMillis: config.get<number>('DB_POOL_IDLE_TIMEOUT_MS', 30000),
    connectionTimeoutMillis: config.get<number>('DB_POOL_CONN_TIMEOUT_MS', 5000),
  }
  ```
- Implementasikan `OnApplicationShutdown` pada service database untuk memanggil `pool.end()`.

#### Langkah 5: Health Check Module (`src/modules/health/`)
- Buat `HealthController` dengan route `@Get('health')`.
- Panggil `SELECT 1` atau cek koneksi via database provider.
- Kembalikan respons standar:
  ```json
  {
    "status": "ok",
    "timestamp": "2026-11-02T07:20:00.000Z",
    "services": {
      "database": "connected"
    }
  }
  ```
- Jika query database gagal, kembalikan HTTP 503 dengan status `"database": "disconnected"`.

#### Langkah 6: Entrypoint (`src/main.ts`)
- Panggil `NestFactory.create(AppModule)`.
- Set global API prefix: `app.setGlobalPrefix('api/v1')`.
- Pasang middleware dasar: `helmet()`, `cookieParser()`.
- Pasang CORS sesuai `CORS_ORIGIN` dari konfigurasi.
- Pasang `enableShutdownHooks()`.
- Listen pada `PORT` (default 3000).

---

## G. Perintah Test dan Kriteria Keberhasilan

Claude Opus wajib menjalankan perintah-perintah berikut untuk pembuktian keberhasilan:

1. **Uji Kompilasi TypeScript:**
   ```powershell
   cd backend
   npm.cmd run build
   ```
   *Kriteria:* Output folder `dist/` terbentuk tanpa pesan error compiler TS.
2. **Uji Otomatis (Jest Integration / Unit Test):**
   ```powershell
   cd backend
   npm.cmd test
   ```
   *Kriteria:* 100% test pass. Minimal memverifikasi health check service dan controller.
3. **Uji Live Server & Endpoint Health Check:**
   Jalankan server di latar belakang atau terminal terpisah, lalu kirim permintaan HTTP:
   ```powershell
   Invoke-RestMethod -Uri "http://127.0.0.1:3000/api/v1/health" -Method Get
   ```
   *Kriteria:* Respons mengembalikan HTTP 200 dengan payload:
   ```json
   {
     "status": "ok",
     "services": {
       "database": "connected"
     }
   }
   ```

---

## H. Risiko, Ketergantungan, dan Hal yang Harus Dihindari

1. **Risiko Script Execution Policy di Windows:**
   - Di PowerShell Windows, script `npm` berbasis `.ps1` mungkin terblokir policy.
   - **Solusi:** Selalu gunakan eksekusi `npm.cmd` (bukan bare `npm`).
2. **Risiko Kebocoran Rahasia ke Git:**
   - Dilarang menambahkan berkas `.env` lokal ke staging Git. Pastikan `.gitignore` tetap mengabaikan `.env`.
3. **Risiko Scope Creep (Pelebaran Ruang Lingkup):**
   - **DILARANG** membuat endpoint otentikasi siswa/guru, logika ujian, tabel baru, atau DTO bisnis di ST4-02.
   - ST4-02 murni mengenai **Fondasi Backend & Health Check**. Seluruh logika bisnis berada di ST4-04 sampai ST4-10.
4. **Risiko Penggunaan Role yang Salah:**
   - Pastikan backend connect menggunakan `eduji_app_user`. Jangan pernah menggunakan `postgres` atau `eduji_db_owner`.

---

## I. Instruksi Singkat untuk Claude Opus

> **Pesan untuk Claude Opus:**  
> 1. Bacalah bagian **D (File yang Boleh Diubah)** dan **E (File yang Dilarang Diubah)** sebelum memulai.  
> 2. Kerjakan hanya pekerjaan koding di dalam direktori `backend/`.  
> 3. Gunakan koneksi pool murni `pg` terhubung ke database `eduji_db` dengan user `eduji_app_user`.  
> 4. Pastikan `npm.cmd run build` dan `npm.cmd test` berjalan 100% hijau.  
> 5. Verifikasi live endpoint `GET /api/v1/health`.  
> 6. Dokumentasikan hasil implementasi di `docs/architecture/ST4_02_IMPLEMENTATION_REPORT.md`.  
> 7. Jangan menyentuh DDL, database, atau logika bisnis fitur ujian di luar ST4-02.
