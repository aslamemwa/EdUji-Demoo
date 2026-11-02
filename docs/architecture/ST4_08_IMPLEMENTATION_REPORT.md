# ST4-08 — Laporan Audit Empiris & Verifikasi Implementasi API Pengerjaan Siswa, Autosave Idempoten, dan Penanganan Keterlambatan LATE

**Tanggal Audit:** 2026-11-02  
**Branch Kerja:** `stage4/st4-08-student-exam-taking`  
**Commit Acuan (Base):** `dc7df0f` (ST4-07 Checkpoint Dokumentasi & Audit)  
**Status Evaluasi:** **MEMENUHI STANDAR (PASSED 100%) — SIAP COMMIT FASE 5**  
**Auditor Independen:** Antigravity (Strict AI Project Director, Technical Lead & Independent Auditor)

---

## 1. Ringkasan Eksekutif Hasil Pengujian Empiris

| Kategori Pengujian | Parameter Target | Hasil Verifikasi Aktual | Status Audit |
|---|---|---|:---:|
| **Kompilasi Statis** | `tsc -p tsconfig.build.json` | Exit Code `0`, 0 error tipe TypeScript (`strict mode` terpenuhi) | **PASS** |
| **Unit Test Suite** | Seluruh unit test Jest (`npm test`) | **13 passed, 13 total suites** (113 total tests passed) | **PASS** |
| **Integrasi E2E Fisik** | PostgreSQL 16 (`eduji_db`) pada `127.0.0.1:5432` | **8 passed, 8 total suites** (98 total tests passed) | **PASS** |
| **DDL Lock Check** | `database/schema.sql` & migrasi | **0 byte diff** (DDL Lock dihormati 100%) | **PASS** |
| **Sanitasi Kunci Jawaban** | Perlindungan Kunci (`D-47`, `D-64`) | `answer_key`, `alt_keys`, `is_correct`, dan bobot terhapus mutlak | **PASS** |
| **Transisi Multi-Perangkat** | Penolakan Stale Device (`F-01`) | Tablet lama ditolak HTTP 409 Conflict (`STALE_DEVICE_MUTATION`) | **PASS** |
| **Idempotensi Transaksional** | Tabel Logged `idempotency_keys` (`F-03`) | Request identik mengembalikan 200 OK; mismatch ditolak HTTP 422 | **PASS** |
| **Penanganan LATE** | Keterlambatan Kiriman (`D-33`, `D-63`) | Kiriman pasca penutupan diterima server dan ditandai `LATE` | **PASS** |

---

## 2. Pemeriksaan Forensik Butir per Butir (*Item-by-Item Forensic Audit*)

### A. Perlindungan Mutlak Rahasia Soal & Kunci Jawaban (`D-47`, `D-64`, `API_DESIGN.md` §3.2)
- **Metode Pemeriksaan:** Serializer pada `getSanitizedExamQuestions` diuji terhadap 4 jenis butir soal (Pilihan Ganda, Benar/Salah, Isian Singkat, Esai).
- **Hasil Forensik:**
  - Respons `start` dan `resume` terbukti empiris tidak memuat field `answer_key`, `alt_keys`, `weight`, maupun `weight_override`.
  - Array opsi pilihan ganda terbukti tidak menyertakan flag `is_correct` (siswa hanya menerima `id`, `option_label`, dan `content`).
- **Bukti E2E:** Test case `"1. Start Exam: Siswa memulai ujian dan menerima butir soal tersanitasi mutlak"` memeriksa setiap butir soal via asersi eksplisit `toBeUndefined()`. Status: **LULUS (PASS)**.

### B. Transisi Sesi Multi-Perangkat & Penolakan Mutasi Usang (`F-01`)
- **Metode Pemeriksaan:** Siswa memulai pengerjaan di Tablet A (`deviceSessionA`), kemudian melakukan `resume` di Tablet B (`deviceSessionB`). Selanjutnya Tablet A mencoba mengirimkan autosave susulan.
- **Hasil Forensik:**
  - Saat resume, server memperbarui kolom `active_device_session_id` di tabel `exam_attempts` menjadi `deviceSessionB` dan menerbitkan `attempt_token` baru.
  - Saat Tablet A mengirimkan autosave dengan `device_session_id = deviceSessionA`, backend membandingkan `dto.device_session_id !== attempt.active_device_session_id` dan seketika menolak dengan **HTTP 409 Conflict (`STALE_DEVICE_MUTATION`)**.
  - Jawaban sebelumnya yang tersimpan di server terbawa utuh ke Tablet B dengan nomor revisi server (`server_revision = 1`).
- **Bukti E2E:** Test case `"4. Multi-Device Transition (F-01)"`. Status: **LULUS (PASS)**.

### C. Manifes Aset Media Prefetch Siswa (`F-02`)
- **Metode Pemeriksaan:** Butir soal dengan lampiran gambar (`attachment_ref: '/uploads/exams/addition.png'`) diuji pada respons inisialisasi ujian.
- **Hasil Forensik:**
  - Respons menyertakan array `media_assets` dengan metadata lengkap: `id`, `url`, `checksum_sha256`, `size_bytes`, dan `mime_type: 'image/png'`.
  - Format ini memungkinkan aplikasi Android memverifikasi integritas berkas di storage lokal sebelum tombol mulai ujian aktif.
- **Bukti E2E:** Test case `"1. Start Exam"`. Status: **LULUS (PASS)**.

### D. Idempotensi Transaksional Tabel Logged (`F-03`, `D-13`)
- **Metode Pemeriksaan:** Menguji pengiriman autosave dan submit berulang menggunakan header `Idempotency-Key` pada tabel logged PostgreSQL `idempotency_keys`.
- **Hasil Forensik:**
  - Request autosave pertama menyimpan rekaman dengan `status = 'COMPLETED'` dan hash SHA-256 dari payload.
  - Request autosave kedua yang identik dengan key sama menghasilkan respons yang identik tanpa memicu re-eksekusi atau duplikasi increment revisi.
  - Request dengan key sama tetapi body berbeda langsung ditolak dengan **HTTP 422 Unprocessable Entity (`IDEMPOTENCY_KEY_PAYLOAD_MISMATCH`)**.
  - Request submit berulang mengembalikan respons tersimpan idempoten tanpa melakukan scoring ulang.
- **Bukti E2E:** Test case `"3. Idempotent Autosave"` dan `"5. Final Submission & Auto-Scoring"`. Status: **LULUS (PASS)**.

### E. Penanganan Keterlambatan LATE & Auto-Scoring Butir Objektif (`D-33`, `D-54`, `D-63`, `D-64`)
- **Metode Pemeriksaan:** Admin menutup akses ujian (`access_status = 'ACCESS_CLOSED'`) di tengah pengerjaan siswa. Siswa kemudian mengirimkan lembar ujian.
- **Hasil Forensik:**
  - **Server tidak menolak payload siswa (`D-33`):** Backend merespons dengan HTTP 200 OK.
  - **Penetapan Status LATE:** Kolom `exam_attempts.arrival_status` dan `answers.arrival_status` ditandai `'LATE'`, serta `has_late_answers = true` (`D-63`).
  - **Auto-Scoring Normalisasi Multi-Kunci (`D-64`):**
    - Jawaban isian singkat siswa `"   ki   hadjar   dewantara  "` (dengan spasi berlebih dan variasi huruf) berhasil dicocokkan terhadap array `alt_keys: ['Ki Hadjar Dewantara', ...]` via fungsi normalisasi string (`trim().toLowerCase().replace(/\s+/g, ' ')`).
    - Total skor objektif (PG 25 + Benar/Salah 25 + Isian Singkat 25) tersimpan secara akurat sebagai `provisional_score = 75.00` (`D-54`).
    - Soal esai tidak dinilai otomatis (`auto_score = 0`, `review_state = 'NEEDS_REVIEW'`), dan pengerjaan berstatus `grading_state = 'NEEDS_REVIEW'` untuk diteruskan ke antrean Guru.
- **Bukti E2E:** Test case `"5. Final Submission & Auto-Scoring"` dan `"6. LATE Arrival Handling"`. Status: **LULUS (PASS)**.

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

PASS src/modules/operational-session/operational-session.service.spec.ts (9.817 s)
PASS src/modules/questions/questions.service.spec.ts (9.92 s)
PASS src/modules/exam-access/exam-access.service.spec.ts (9.92 s)
PASS src/modules/master-data/master-data.service.spec.ts (10.251 s)
PASS src/modules/students/students.service.spec.ts (10.309 s)
PASS src/modules/student-exam/student-exam.service.spec.ts (10.504 s)
PASS src/config/env.validation.spec.ts
PASS src/modules/remedial-grants/remedial-grants.service.spec.ts
PASS src/modules/exams/exams.service.spec.ts
PASS src/modules/health/health.controller.spec.ts
PASS src/database/db-scripts.spec.ts
PASS src/modules/students/guards/student-auth.guard.spec.ts
PASS src/modules/auth/auth.service.spec.ts (11.605 s)

Test Suites: 13 passed, 13 total
Tests:       113 passed, 113 total
Snapshots:   0 total
Time:        13.221 s
Ran all test suites.
Process exited with code 0.
```

### C. Output Pengujian Integrasi E2E (`npm run test:e2e`)
```text
> eduji-backend@0.1.0 test:e2e
> jest --config ./test/jest-e2e.json --runInBand

PASS test/student-exam-taking.e2e-spec.ts (5.215 s)
PASS test/auth.e2e-spec.ts
PASS test/master-data.e2e-spec.ts
PASS test/questions-and-exams.e2e-spec.ts
PASS test/exam-access-and-remedial.e2e-spec.ts
PASS test/migrations-and-seeders.e2e-spec.ts
PASS test/students-identity.e2e-spec.ts
PASS test/health.e2e-spec.ts

Test Suites: 8 passed, 8 total
Tests:       98 passed, 98 total
Snapshots:   0 total
Time:        16.307 s
Ran all test suites.
Process exited with code 0.
```

### D. Verifikasi Pasca-Test Basis Data
```text
attempts: 0 | answers: 0 | idempotency_keys: 0
operational_sessions: lock_time = '16:00:00', is_manually_closed = false, is_singleton = true
```

---

## 4. Rekomendasi Auditor & Langkah Selanjutnya

Tiket **ST4-08** dinyatakan **LULUS AUDIT EMPIRIS SECARA PENUH (100% PASS)** tanpa temuan kebocoran rahasia soal, tanpa cacat logika multi-perangkat, dan tanpa pelanggaran integritas basis data.

Tiket telah memenuhi seluruh kriteria kelayakan untuk dikunci melalui **Two-Step Commit Checkpoint (Fase 5)**:
- **Commit 1 (Fitur & Pengujian):**
  - Berkas baru modul `student-exam` (Controller, Service, Guard, Decorator, DTOs, Unit Spec).
  - Berkas modifikasi `app.module.ts`.
  - Berkas pengujian `test/student-exam-taking.e2e-spec.ts`.
  - Pesan Commit: `feat(student-exam): implement exam taking api, idempotent autosave, and late handling (ST4-08)`
- **Commit 2 (Dokumentasi Arsitektur & Audit):**
  - `docs/architecture/ST4_08_PRE_CODING_HANDOFF.md`
  - `docs/architecture/ST4_08_IMPLEMENTATION_REPORT.md`
  - Pesan Commit: `docs(architecture): add pre-coding handoff and audit report for ST4-08`
