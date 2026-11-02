# ST4-05 — Laporan Implementasi & Hasil Audit Independen

**Nama Modul:** Master Data & Conditional Student Rostering (D-62)  
**ID Tiket:** ST4-05  
**Fase:** Fase 4 (Empirical Audit, Security Verification & Implementation Report)  
**Branch:** `stage4/st4-05-master-data`  
**Base Commit:** `64384e0` (docs(architecture): add pre-coding handoff and audit report for ST4-04)  
**Tanggal Audit:** 2026-11-02  
**Auditor:** AI Project Director & Senior Database Architect  
**Status Audit:** **PASS (MEMENUHI SELURUH STANDAR MUTU)**

---

## A. Ringkasan Eksekutif

Pekerjaan pada tiket **ST4-05** bertujuan untuk mengimplementasikan modul Master Data lengkap yang mencakup:
1. **Profil Sekolah (School Profile):** Entitas tunggal (*singleton*) sekolah dengan kontrol pembaruan oleh Administrator.
2. **Kelompok Rombel (Class Groups):** CRUD kelas jenjang SD (Grade 1–6) dengan validasi relasi terhadap siswa.
3. **Mata Pelajaran (Subjects):** CRUD mata pelajaran sekolah dengan proteksi referensi butir soal ujian.
4. **Manajemen Akun Staf (Staff Users Management):** Pengelolaan akun Admin dan Guru dengan enkripsi password `bcryptjs` dan mekanisme pembatalan sesi (*token revocation* D-52).
5. **Roster Siswa (Student Rostering Management):** Registrasi mandiri maupun massal (*bulk*) siswa SD tanpa akun mandiri, normalisasi nama otomatis (D-58), dan penegakan hukum penghapusan bersyarat dua cabang (D-62).

Seluruh implementasi telah diuji secara menyeluruh melalui kompilasi TypeScript statis tanpa toleransi error (`strict`), pengujian unit berbasis Jest (71 tes lulus, 100%), dan pengujian integrasi E2E terhadap engine PostgreSQL 16 fisik (`eduji_db`) yang mencakup 47 tes tanpa regresi.

---

## B. Matriks Kesesuaian Regulasi & Batasan Arsitektur

| Kode Regulasi | Deskripsi Regulasi | Status Implementasi | Bukti Empiris Verifikasi |
|---|---|---|---|
| **D-50** | Pemisahan Peran Keras (Admin Full Mutasi, Guru Read-Only) | **SESUAI (PASS)** | Guard `@Roles('ADMIN')` menolak mutasi POST/PATCH/DELETE oleh Teacher dengan HTTP 403 Forbidden. Pengujian E2E membuktikan 8 rute mutasi master data memblokir role TEACHER namun mengizinkan GET. |
| **D-52** | Revokasi Sesi Instan Pengguna Staf | **SESUAI (PASS)** | Pada endpoint `PATCH /api/v1/admin/users/:id`, menonaktifkan pengguna (`is_active: false`) secara otomatis mengeksekusi `token_version = token_version + 1` pada PostgreSQL. |
| **D-58** | Auto-Normalisasi Nama Siswa & Identitas Permanen | **SESUAI (PASS)** | Backend menerapkan formula `full_name.trim().toLowerCase().replace(/\s+/g, ' ')` pada registrasi single, bulk, maupun update nama. Siswa dapat login di `/verify-identity` menggunakan variasi spasi/kapitalisasi. |
| **D-61** | Singleton Profil Sekolah | **SESUAI (PASS)** | Rute dibatasi hanya pada `GET` dan `PATCH /api/v1/school-profile`. Dilarang dan tidak disediakan rute `POST` atau `DELETE`. Database constraint `is_singleton = TRUE` terjaga. |
| **D-62** | Penghapusan Siswa Bersyarat (*Conditional Rostering*) | **SESUAI (PASS)** | **Cabang A (Ada Riwayat Ujian):** Dideteksi dari hitungan `exam_attempts` + `remedial_grants`. Backend mengeksekusi SOFT DELETE (`is_active = FALSE, deactivated_at = NOW()`), mengembalikan HTTP 200 `{ action: 'DEACTIVATED' }`. Siswa tertolak di verifikasi identitas (403).<br>**Cabang B (Nol Riwayat):** Backend mengeksekusi HARD DELETE (`DELETE FROM students WHERE id = $1`), mengembalikan HTTP 200 `{ action: 'DELETED' }`. Baris terhapus permanen dari PostgreSQL. |
| **DDL Lock** | Larangan Mengubah Skema Database DDL | **SESUAI (PASS)** | `git diff database/` menghasilkan 0 baris diff (0 byte modifikasi). DDL `database/schema.sql` tetap terkunci. |

---

## C. Daftar Berkas Implementasi & Whitelist Repositori

### 1. Modul Master Data (`backend/src/modules/master-data/`):
- `dto/update-school-profile.dto.ts`: Validasi payload perubahan nama sekolah, timezone, dan logo.
- `dto/create-class-group.dto.ts`: Validasi pembuatan rombel dengan batasan `grade_level` 1–6.
- `dto/update-class-group.dto.ts`: Validasi pengubahan nama dan jenjang rombel.
- `dto/create-subject.dto.ts`: Validasi nama mata pelajaran.
- `dto/update-subject.dto.ts`: Validasi pengubahan status dan nama mata pelajaran.
- `dto/create-user.dto.ts`: Validasi data staf baru (username, email, role ADMIN/TEACHER, min length password).
- `dto/update-user.dto.ts`: Validasi pengubahan staf dan toggle keaktifan.
- `school-profile.controller.ts`: Endpoint publik/auth GET dan PATCH profil sekolah.
- `class-groups.controller.ts`: Endpoint GET, POST, GET :id, PATCH :id, DELETE :id rombel kelas.
- `subjects.controller.ts`: Endpoint GET, POST, PATCH :id, DELETE :id mata pelajaran.
- `users-admin.controller.ts`: Endpoint GET, POST, PATCH :id manajemen staf sekolah.
- `master-data.service.ts`: Logika bisnis query database, bcrypt hashing, dan revokasi sesi D-52.
- `master-data.module.ts`: Pendaftaran sub-modul Master Data.
- `master-data.service.spec.ts`: Unit test komprehensif sub-modul Master Data.

### 2. Ekstensi Modul Siswa (`backend/src/modules/students/`):
- `dto/create-student.dto.ts`: Validasi pendaftaran single siswa SD.
- `dto/bulk-create-student.dto.ts`: Validasi pendaftaran kolektif (bulk array) rombel siswa.
- `dto/update-student.dto.ts`: Validasi pemindahan kelas atau perbaikan nama siswa.
- `students-admin.controller.ts`: Endpoint GET, POST, POST bulk, PATCH :id, DELETE :id roster siswa.
- `students.service.ts`: Penambahan logika query filter, bulk insert transaksi atomik (`BEGIN ... COMMIT`), dan percabangan D-62.
- `students.module.ts`: Integrasi `AuthModule` dan pendaftaran `StudentsAdminController`.
- `students.service.spec.ts`: Penambahan unit test untuk D-58, bulk import, dan D-62.

### 3. Konfigurasi Aplikasi & Pengujian Integrasi:
- `backend/src/app.module.ts`: Mendaftarkan `MasterDataModule`.
- `backend/test/master-data.e2e-spec.ts`: Pengujian integrasi E2E end-to-end terhadap PostgreSQL 16 fisik.

---

## D. Hasil Verifikasi Empiris Terminal & Database Live

### 1. Kompilasi Statis TypeScript (`npm run build`)
```text
> eduji-backend@0.1.0 build
> tsc -p tsconfig.build.json

Exit Code: 0 (Sukses tanpa error tipe atau kompilasi)
```

### 2. Pengujian Unit Otomatis (`npm test`)
```text
Test Suites: 7 passed, 7 total
Tests:       71 passed, 71 total
Snapshots:   0 total
Time:        15.849 s
Ran all test suites.
Exit Code: 0 (100% PASS)
```
*Rincian Suite:*
- `src/config/env.validation.spec.ts` (PASS)
- `src/database/db-scripts.spec.ts` (PASS)
- `src/modules/health/health.controller.spec.ts` (PASS)
- `src/modules/students/guards/student-auth.guard.spec.ts` (PASS)
- `src/modules/students/students.service.spec.ts` (PASS)
- `src/modules/master-data/master-data.service.spec.ts` (PASS)
- `src/modules/auth/auth.service.spec.ts` (PASS)

### 3. Pengujian Integrasi E2E Dinamis (`npm run test:e2e`)
```text
Test Suites: 5 passed, 5 total
Tests:       47 passed, 47 total
Snapshots:   0 total
Time:        19.74 s
Ran all test suites.
Exit Code: 0 (100% PASS terhadap database eduji_db fisik)
```
*Rincian Skenario E2E ST4-05:*
- Verifikasi penolakan mutasi data oleh Guru (403 Forbidden).
- Verifikasi izin pembacaan data kelas, mapel, siswa, dan profil oleh Guru (200 OK).
- Verifikasi update Profil Sekolah singleton dan pencatatan audit `updated_by`.
- Verifikasi CRUD rombel kelas dan penolakan penghapusan kelas berpenghuni (`CLASS_NOT_EMPTY`).
- Verifikasi CRUD mata pelajaran dan penolakan duplikasi nama mapel.
- Verifikasi pendaftaran staf baru, autentikasi bcrypt, dan kenaikan `token_version` saat dinonaktifkan (D-52).
- Verifikasi auto-normalisasi spasi/huruf siswa SD dan verifikasi login identitas (D-58).
- Verifikasi transaksi atomik bulk import siswa.
- Verifikasi empiris D-62: Siswa bersih terhapus permanen (`DELETED`), siswa berriwayat diubah statusnya menjadi nonaktif (`DEACTIVATED`).

### 4. Status Data Live Database PostgreSQL 16
Inspeksi data aktual pada PostgreSQL 16 `eduji_db`:
- **Profil Sekolah:** 1 baris (`SDIT Al-Farih`, timezone `Asia/Makassar`, `is_singleton = true`).
- **Kelompok Kelas:** 8 rombel (`3A` s.d. `6B`).
- **Mata Pelajaran:** 5 mapel pokok.
- **Akun Pengguna:** 1 Admin (`admin`), 1 Guru (`guru`).
- **Roster Siswa:** 16 siswa demo aktif, 100% data terisi `normalized_name` yang valid.

---

## E. Kesimpulan & Rekomendasi Fase 5

### Kesimpulan Audit:
Implementasi modul Master Data pada tiket **ST4-05** telah mematuhi seluruh spesifikasi teknis dan batasan regulasi proyek EdUji:
1. Skema DDL terkunci utuh tanpa modifikasi tak berizin (0 byte diff).
2. Kebijakan otorisasi peran RBAC (D-50) dan pembatalan sesi instan staf (D-52) bekerja presisi.
3. Hak istimewa siswa SD bebas password dan bebas ketergantungan jaringan terjaga utuh.
4. Logika penghapusan siswa bersyarat (D-62) terbukti secara fisik melindungi integritas rekam jejak nilai ujian siswa tanpa melanggar batasan `ON DELETE RESTRICT`.

### Rekomendasi Auditor:
**STATUS: LAYAK COMMIT (PROCEED TO FASE 5)**  
Seluruh perubahan kode dan dokumentasi direkomendasikan untuk dikunci ke dalam repositori Git lokal melalui prosedur **Two-Step Commit Checkpoint** (Commit 1: Fitur & Test, Commit 2: Dokumentasi & Laporan Audit) tanpa melakukan push ke remote origin.
