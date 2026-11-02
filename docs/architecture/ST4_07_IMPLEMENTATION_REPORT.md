# ST4-07 — Laporan Audit Empiris & Verifikasi Implementasi Kontrol Akses Ujian, Sesi Operasional Harian, dan Hak Remedial Siswa

**Tanggal Audit:** 2026-11-02  
**Branch Kerja:** `stage4/st4-07-access-and-remedial`  
**Commit Acuan (Base):** `3708cbc` (ST4-06 Checkpoint Dokumentasi)  
**Status Evaluasi:** **MEMENUHI STANDAR (PASSED 100%) — SIAP COMMIT FASE 5**  
**Auditor Independen:** Antigravity (Strict AI Project Director, Technical Lead & Independent Auditor)

---

## 1. Ringkasan Eksekutif Hasil Pengujian Empiris

| Kategori Pengujian | Parameter Target | Hasil Verifikasi Aktual | Status Audit |
|---|---|---|:---:|
| **Kompilasi Statis** | `tsc -p tsconfig.build.json` | Exit Code `0`, 0 error tipe TypeScript | **PASS** |
| **Unit Test Suite** | Seluruh unit test Jest (`npm test`) | **12 passed, 12 total suites** (105 total tests passed) | **PASS** |
| **Integrasi E2E Fisik** | PostgreSQL 16 (`eduji_db`) pada `127.0.0.1:5432` | **7 passed, 7 total suites** (91 total tests passed) | **PASS** |
| **DDL Lock Check** | `database/schema.sql` & migrasi | **0 byte diff** (DDL Lock dihormati 100%) | **PASS** |
| **Pemisahan Peran RBAC** | Admin vs Guru vs Siswa (`D-50`) | Mutasi Sesi/Override ditolak Guru (403); Remedial ditolak Admin (403) | **PASS** |
| **Evaluasi Akses 4-Variabel** | Kombinasi Sesi, Kelas, Attempt, Remedial (`D-46`) | 5 skenario akses teruji empiris dan akurat | **PASS** |

---

## 2. Pemeriksaan Forensik Butir per Butir (*Item-by-Item Forensic Audit*)

### A. Sesi Operasional Global Sekolah (`D-07`, `D-28`, `D-43`)
- **Verifikasi Singleton:**
  Constraint `chk_operational_sessions_singleton` dan `uq_operational_sessions_singleton` tetap mengunci tabel agar hanya memuat tepat satu baris rekaman. Modul beroperasi pada baris seeded `id: ed08240b-0050-4f31-8f21-1835409e7b70`.
- **Perhitungan Jam Penguncian (`lock_time`):**
  Metode `isTimeOpen()` membandingkan waktu lokal server (zona waktu `Asia/Makassar` / WITA sesuai profil sekolah `D-29`) terhadap kolom `lock_time` secara presisi (`HH:mm:ss`).
- **Tombol Darurat (*Kill-Switch*) `is_manually_closed`:**
  Jika Admin menyetel `is_manually_closed = TRUE`, nilai `is_open` seketika berubah menjadi `false` terlepas dari jam lokal.
- **Proteksi Siswa Sedang Mengerjakan (`IN_PROGRESS`):**
  Siswa yang memiliki attempt `IN_PROGRESS` tetap diizinkan menyambung (`RESUME`) meskipun sesi operasional sekolah ditutup darurat (`D-43`), membuktikan sesi pengerjaan tidak diputus paksa.

### B. Kontrol Akses Ujian Per Rombel Kelas & Override Manual (`D-30`, `D-39`, `D-59`)
- **Pemisahan Wadah vs Operasional Kelas:**
  Tabel `exams` murni menyimpan susunan butir soal, sedangkan `exam_class_accesses` memegang status operasional per kelas (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`).
- **Urutan Penjadwalan Otomatis:**
  Constraint `chk_exam_class_accesses_schedule_order` diuji dan terbukti menolak jika `auto_close_at <= auto_open_at` (HTTP 400).
- **Integritas Override Manual Admin (`D-59`):**
  Constraint `chk_exam_class_accesses_override_consistency` terpenuhi sempurna:
  - Mode `FORCE_OPEN`: `is_manual_override = true, manual_override_status = 'FORCE_OPEN'`.
  - Mode `LOCKED_CLOSED`: `is_manual_override = true, manual_override_status = 'LOCKED_CLOSED'`.
  - Aksi `Reset Override`: Berhasil mereset kembali menjadi `is_manual_override = false, manual_override_status = null`.

### C. Integritas Hak Remedial Guru (`D-11`, `D-12`, `D-42`, `D-50`)
- **Pemisahan Wewenang Mutlak Guru:**
  Endpoint `POST /api/v1/remedial-grants` dan `PATCH /api/v1/remedial-grants/:id/revoke` diproteksi secara keras oleh `@Roles('TEACHER')`. Saat akun Admin mencoba memicu endpoint ini, backend merespons dengan **HTTP 403 Forbidden** (`D-50`).
- **Prasyarat Ujian Reguler (Attempt 1):**
  Jika siswa belum pernah menyelesaikan atau memulai Attempt 1 (`count == 0`), pemberian remedial ditolak dengan **HTTP 400 Bad Request** (`"Siswa belum pernah mengikuti ujian reguler (Attempt 1). Remedial hanya berlaku untuk attempt ke-2 ke atas."`).
- **Penomoran Percobaan Otomatis:**
  Siswa yang telah menyelesaikan Attempt 1 secara otomatis mendapatkan `allowed_attempt_number = 2`, memenuhi aturan `chk_remedial_grants_attempt_number (allowed_attempt_number >= 2)`.
- **Pencabutan Izin (*Revoke*):**
  Guru berhasil mencabut izin aktif menjadi `status = 'REVOKED'`, dan backend menolak pencabutan berulang terhadap izin yang telah dicabut dengan HTTP 400.

### D. Mesin Evaluasi Akses Ujian 4-Variabel (`D-46`)
Endpoint `POST /api/v1/exam-access/evaluate` terbukti secara empiris mengevaluasi seluruh skenario:
1. **Siswa bukan dari rombel ujian:** Ditolak dengan `reason: 'EXAM_NOT_ASSIGNED_TO_CLASS'`.
2. **Akses kelas belum dibuka (`NOT_OPEN`):** Ditolak dengan `reason: 'EXAM_CLASS_NOT_OPEN'`.
3. **Override manual terkunci (`LOCKED_CLOSED`):** Ditolak dengan `reason: 'EXAM_CLASS_LOCKED'`.
4. **Siswa baru (0 attempt), akses kelas buka, sesi buka:** Diizinkan dengan `action: 'START_FIRST_ATTEMPT', attempt_number: 1`.
5. **Siswa memiliki pengerjaan aktif:** Diizinkan dengan `action: 'RESUME', attempt_number: 1`.
6. **Sesi sekolah ditutup darurat:** Siswa umum diblokir dengan `reason: 'OPERATIONAL_SESSION_CLOSED'`, sedangkan siswa remedial dengan flag `allows_outside_operational_hours = true` tetap diizinkan memulai remedial dengan `action: 'START_REMEDIAL', attempt_number: 2`.

---

## 3. Bukti Verifikasi Terminal (*Terminal Evidence*)

### A. Output Kompilasi Statis (`npm run build`)
```text
> eduji-backend@0.1.0 build
> tsc -p tsconfig.build.json

Process exited with code 0.
```

### B. Output Pengujian Unit (`npm test`)
```text
> eduji-backend@0.1.0 test
> jest

PASS src/modules/operational-session/operational-session.service.spec.ts (14.345 s)
PASS src/modules/questions/questions.service.spec.ts (14.318 s)
PASS src/modules/remedial-grants/remedial-grants.service.spec.ts (14.434 s)
PASS src/modules/exam-access/exam-access.service.spec.ts (14.551 s)
PASS src/modules/master-data/master-data.service.spec.ts (14.772 s)
PASS src/modules/students/students.service.spec.ts (15.085 s)
PASS src/database/db-scripts.spec.ts
PASS src/modules/health/health.controller.spec.ts
PASS src/config/env.validation.spec.ts
PASS src/modules/exams/exams.service.spec.ts
PASS src/modules/students/guards/student-auth.guard.spec.ts
PASS src/modules/auth/auth.service.spec.ts (16.471 s)

Test Suites: 12 passed, 12 total
Tests:       105 passed, 105 total
Snapshots:   0 total
Time:        18.634 s
Ran all test suites.
Process exited with code 0.
```

### C. Output Pengujian Integrasi E2E (`npm run test:e2e`)
```text
> eduji-backend@0.1.0 test:e2e
> jest --config ./test/jest-e2e.json --runInBand

PASS test/exam-access-and-remedial.e2e-spec.ts (6.765 s)
PASS test/auth.e2e-spec.ts
PASS test/master-data.e2e-spec.ts
PASS test/questions-and-exams.e2e-spec.ts
PASS test/migrations-and-seeders.e2e-spec.ts
PASS test/students-identity.e2e-spec.ts
PASS test/health.e2e-spec.ts

Test Suites: 7 passed, 7 total
Tests:       91 passed, 91 total
Snapshots:   0 total
Time:        16.695 s
Ran all test suites.
Process exited with code 0.
```

### D. Verifikasi Pasca-Test Basis Data
```text
accesses: 0 | grants: 0 | attempts: 0
operational_sessions: lock_time = '16:00:00', is_manually_closed = false, is_singleton = true
```

---

## 4. Rekomendasi Auditor & Langkah Selanjutnya

Status tiket **ST4-07** dinyatakan **LULUS AUDIT EMPIRIS SECARA PENUH (100% PASS)** tanpa temuan cacat fungsional, tanpa celah keamanan RBAC, dan tanpa pelanggaran integritas data DDL.

Tiket telah memenuhi kriteria kelayakan untuk dikunci melalui **Two-Step Commit Checkpoint (Fase 5)**:
- **Commit 1 (Fitur & Pengujian):**
  - Berkas baru modul `operational-session`, `exam-access`, `remedial-grants`.
  - Berkas modifikasi `app.module.ts`.
  - Berkas pengujian `test/exam-access-and-remedial.e2e-spec.ts`.
  - Pesan Commit: `feat(access): implement exam class access control, operational session, and remedial grants (ST4-07)`
- **Commit 2 (Dokumentasi Arsitektur & Audit):**
  - `docs/architecture/ST4_07_PRE_CODING_HANDOFF.md`
  - `docs/architecture/ST4_07_IMPLEMENTATION_REPORT.md`
  - Pesan Commit: `docs(architecture): add pre-coding handoff and audit report for ST4-07`
