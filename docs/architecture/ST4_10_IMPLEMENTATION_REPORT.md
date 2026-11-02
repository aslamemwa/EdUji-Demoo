# ST4-10 — Laporan Audit Empiris & Verifikasi Implementasi Modul AuditLog Append-Only, Security Events, dan Background Scheduler Worker

**Tanggal Audit:** 2026-11-03  
**Branch Kerja:** `stage4/st4-10-audit-and-scheduler`  
**Commit Acuan (Base):** `4375321` (ST4-09 Checkpoint Dokumentasi & Laporan Audit)  
**Status Evaluasi:** **MEMENUHI STANDAR (PASSED 100%) — SIAP COMMIT FASE 5**  
**Auditor Independen:** Antigravity (Strict AI Project Director, Technical Lead & Independent Auditor)

---

## 1. Ringkasan Eksekutif Hasil Pengujian Empiris

| Kategori Pengujian | Parameter Target | Hasil Verifikasi Aktual | Status Audit |
|---|---|---|:---:|
| **Kompilasi Statis** | `tsc -p tsconfig.build.json` | Exit Code `0`, 0 error tipe TypeScript (`strict mode` terpenuhi) | **PASS** |
| **Unit Test Suite** | Seluruh unit test Jest (`npm test`) | **17 passed, 17 total suites** (132 total tests passed, +12 unit test baru) | **PASS** |
| **Integrasi E2E Fisik** | PostgreSQL 16 (`eduji_db`) pada `127.0.0.1:5432` | **10 passed, 10 total suites** (126 total tests passed, +11 E2E tests baru) | **PASS** |
| **DDL Lock Check** | `database/schema.sql` & migrasi | **0 byte diff** (DDL Lock dihormati 100%) | **PASS** |
| **AuditLog Append-Only** | Perlindungan Mutasi (`D-20`) | Murni INSERT & SELECT. Tanpa method update/delete. Guru ditolak **HTTP 403** | **PASS** |
| **Security Events** | Monitoring Anomali (`D-21`, `F-01`) | Siswa lapor `APP_SWITCH_DETECTED`. Guru & Admin dapat memonitor rincian insiden | **PASS** |
| **Akses Ujian Otomatis** | Jendela Buka/Tutup (`D-39`) | `NOT_OPEN` $\rightarrow$ `OPEN`, `OPEN` $\rightarrow$ `ACCESS_CLOSED` tepat waktu | **PASS** |
| **Proteksi Override Admin** | Kekebalan Status Manual (`D-59`) | Baris `is_manual_override = true` terbukti **TIDAK TERPENGARUH** scheduler | **PASS** |
| **Idempotency TTL Purge** | Retensi Kunci Idempoten (`OQ-33`) | Kunci melewati `expires_at` terhapus bersih; kunci aktif dipertahankan | **PASS** |
| **Remedial Expiration** | Batas Masa Berlaku (`D-42`) | Grant remedial yang melewati `valid_until` bertransisi ke status `EXPIRED` | **PASS** |
| **Kebersihan Basis Data** | Teardown Uji Bersih | 0 record pengerjaan tersisa di DB; koneksi database tertutup bersih | **PASS** |

---

## 2. Pemeriksaan Forensik Butir per Butir (*Item-by-Item Forensic Audit*)

### A. Modul AuditLog Append-Only & Proteksi Hak Akses Admin (`D-20`)
- **Metode Pemeriksaan:** Menguji penambahan entri log audit oleh Admin, penolakan akses oleh Guru, penolakan request tanpa autentikasi, serta memastikan service tidak menyediakan operasi mutasi (update/delete).
- **Hasil Forensik:**
  - `AuditLogsController` mengunci rute `GET /api/v1/audit-logs` dengan `@Roles('ADMIN')`:
    - Admin berhasil mengambil riwayat audit log lengkap dengan pagination (`meta: { total, limit, offset }`) dan nama aktor pengguna via `LEFT JOIN users` (21 ms).
    - Guru (`username: guru`, role: `'TEACHER'`) ditolak seketika dengan **HTTP 403 Forbidden** (11 ms).
    - Request tanpa token JWT ditolak dengan **HTTP 401 Unauthorized** (10 ms).
  - Admin dapat mencatat log administratif via `POST /api/v1/audit-logs` (201 Created).
  - `AuditLogsService` terbukti secara arsitektural hanya mengekspos metode `log()` dan `queryAuditLogs()`. Tidak ada metode penyuntingan atau penghapusan data.
- **Bukti E2E:** `test/audit-and-scheduler.e2e-spec.ts` Test Suite 1 (5 test cases). Status: **LULUS (PASS)**.

---

### B. Pencatatan & Pemantauan Peristiwa Keamanan (*Security Events*) (`D-21`, `D-22`, `F-01`)
- **Metode Pemeriksaan:** Menguji pelaporan event dari siswa saat pengerjaan ujian, pencocokan identitas siswa otomatis dari session token, serta akses monitoring oleh Guru dan Admin.
- **Hasil Forensik:**
  - Siswa (`student1`) mengirimkan laporan anomali `POST /api/v1/security-events`:
    ```json
    {
      "exam_attempt_id": "uuid-attempt",
      "event_type": "APP_SWITCH_DETECTED",
      "detail": "Siswa beralih ke aplikasi perpesanan selama 15 detik",
      "client_reported_at": "2026-11-03T00:30:00.000Z"
    }
    ```
    - Server merespons **HTTP 201 Created**.
    - Kolom `student_id` terbukti secara fisik di PostgreSQL terikat otomatis ke UUID siswa yang bersangkutan (`student1Id`) yang diekstrak dari `StudentJwtPayload` (`student.sub`).
  - Guru dan Admin mengakses `GET /api/v1/security-events`:
    - Berhasil menampilkan daftar insiden keamanan dengan detail nama siswa (`student_name: 'Ahmad Fadhil'`), NIS (`student_nis: 'STD-2026-3A01'`), jenis event, dan stempel waktu (23 ms).
  - Siswa mencoba mengakses endpoint monitoring `GET /api/v1/security-events` $\rightarrow$ ditolak dengan **HTTP 401 Unauthorized** (karena rute membaca dilindungi `JwtAuthGuard` untuk staf).
- **Bukti E2E:** `test/audit-and-scheduler.e2e-spec.ts` Test Suite 2 (4 test cases). Status: **LULUS (PASS)**.

---

### C. Background Scheduler Worker: Evaluasi Jendela Akses Ujian Otomatis (`D-39`)
- **Metode Pemeriksaan:** Mengonfigurasi dua entri akses rombel kelas: satu berstatus `NOT_OPEN` dengan `auto_open_at` di masa lalu, dan satu berstatus `OPEN` dengan `auto_close_at` di masa lalu. Kemudian memicu evaluasi scheduler.
- **Hasil Forensik:**
  - Akses 1: `access_status` otomatis bertransisi dari `NOT_OPEN` menjadi `OPEN`, dan kolom `opened_at` terisi stempel waktu aktual.
  - Akses 2: `access_status` otomatis bertransisi dari `OPEN` menjadi `ACCESS_CLOSED` (sesuai nilai baku DDL), dan kolom `closed_at` terisi stempel waktu aktual.
- **Bukti E2E:** `test/audit-and-scheduler.e2e-spec.ts` Test Suite 3. Status: **LULUS (PASS)**.

---

### D. Proteksi Mutlak Override Manual Admin dari Penimpaan Scheduler (`D-59`)
- **Metode Pemeriksaan:** Mengonfigurasi entri akses ujian dengan `is_manual_override = TRUE` dan `manual_override_status = 'LOCKED_CLOSED'` meskipun waktu `auto_open_at` telah berlalu. Lalu menjalankan siklus evaluasi scheduler.
- **Hasil Forensik:**
  - Kueri SQL scheduler pada `evaluateExamAccesses`:
    ```sql
    WHERE ... AND is_manual_override = FALSE
    ```
  - Verifikasi langsung pada PostgreSQL pasca siklus evaluasi:
    - Kolom `access_status` tetap bernilai `NOT_OPEN`.
    - Kolom `is_manual_override` tetap `TRUE`.
    - Kolom `manual_override_status` tetap `'LOCKED_CLOSED'`.
    - Baris data terbukti **100% KEBAL** dari penimpaan otomatis oleh scheduler worker (`D-59`).
- **Bukti E2E:** `test/audit-and-scheduler.e2e-spec.ts` Test Suite 3 (Asersi D-59). Status: **LULUS (PASS)**.

---

### E. Pembersihan Retensi Kunci Idempoten (*Idempotency TTL Purge*) (`OQ-33`)
- **Metode Pemeriksaan:** Menyisipkan dua kunci idempoten ke tabel `idempotency_keys`: satu kunci kadaluarsa (`expires_at = NOW() - interval '1 hour'`) dan satu kunci aktif (`expires_at = NOW() + interval '2 hours'`). Kemudian memicu `purgeExpiredIdempotencyKeys()`.
- **Hasil Forensik:**
  - Kunci yang kadaluarsa terbukti terhapus secara fisik dari tabel `idempotency_keys` (`checkExpiredKey.rows.length === 0`).
  - Kunci yang masih aktif terbukti tetap bertahan utuh di dalam tabel (`checkActiveKey.rows.length === 1`).
- **Bukti E2E:** `test/audit-and-scheduler.e2e-spec.ts` Test Suite 3 (Asersi OQ-33). Status: **LULUS (PASS)**.

---

### F. Evaluasi Masa Berlaku Remedial Grant (*Remedial Expiration*) (`D-42`)
- **Metode Pemeriksaan:** Menyisipkan dua grant remedial ke tabel `remedial_grants`: satu grant yang telah melewati batas waktu (`valid_until` di masa lalu) dan satu grant yang masih berlaku (`valid_until` di masa depan). Kemudian memicu evaluasi scheduler.
- **Hasil Forensik:**
  - Grant yang melewati waktu batas otomatis bertransisi ke status `status = 'EXPIRED'`.
  - Grant yang masih berlaku tetap mempertahankan status `status = 'ACTIVE'`.
- **Bukti E2E:** `test/audit-and-scheduler.e2e-spec.ts` Test Suite 3 (Asersi D-42). Status: **LULUS (PASS)**.

---

### G. Analisis & Resolusi Insiden Teknis Pengujian (*Root Cause Analysis*)
Selama eksekusi Fase 4, terdeteksi anomali pengujian yang menyebabkan pengujian sempat berjalan lama (*hanging*):
1. **Akar Masalah 1 (DB Privilege D-20):** Script uji mencoba mengeksekusi `DELETE FROM audit_logs`. Karena role `eduji_app_user` memiliki restriksi ketat `REVOKE UPDATE, DELETE ON audit_logs` (mandat arsitektur D-20), PostgreSQL menolaknya dengan `permission denied for table audit_logs`.
2. **Akar Masalah 2 (Cron Timer Hanging):** Penolakan izin pada poin 1 menghentikan fungsi `afterAll` sebelum baris `await app.close()` sempat dipanggil. Timer background cron dari `@nestjs/schedule` yang masih aktif di event loop Node.js membuat proses Jest tidak pernah keluar.
3. **Akar Masalah 3 (Skema remedial_grants):** Kueri scheduler sempat merujuk kolom `updated_at` yang tidak ada pada tabel `remedial_grants`.
4. **Tindakan Perbaikan yang Diterapkan:**
   - Menyempurnakan blok `afterAll` dengan membungkus `await app?.close()` di dalam blok `finally` mutlak.
   - Menghapus kueri `DELETE FROM audit_logs` pada teardown uji agar mematuhi aturan append-only D-20.
   - Menyelaraskan kueri `expireRemedialGrants` dengan kolom skema DDL yang valid (`SET status = 'EXPIRED'`).
   - Hasil pasca perbaikan: Test suite berjalan sangat cepat (hanya **16 detik** untuk suite mandiri, dan **69 detik** untuk seluruh 10 suite E2E secara berurutan).

---

## 3. Rekapitulasi Metrik Pengujian Keseluruhan Backend

```
Test Suites: 17 passed, 17 total (Unit Tests)
Tests:       132 passed, 132 total (+12 unit tests baru)
Time:        25.798 s

Test Suites: 10 passed, 10 total (E2E Integration Tests - Live PostgreSQL 16)
Tests:       126 passed, 126 total (+11 E2E tests baru)
Time:        69.597 s

Kompilasi TypeScript: 0 error (Exit Code 0)
DDL Diff: 0 bytes (database/schema.sql & database/migrations utuh)
Database Residue: 0 attempt, 0 security events, 0 idempotency keys tersisa
```

---

## 4. Kesimpulan & Rekomendasi Checklist Fase 5

Seluruh aspek teknis dan kontraktual arsitektur pada tiket **ST4-10** telah diuji secara menyeluruh dan terbukti **100% LULUS** tanpa kompromi kualitas.

Tiket ST4-10 secara resmi menyelesaikan seluruh cakupan **FASE B (Modul Backend & REST API Beruji Kontrak)** pada roadmap Stage 4.0!

Tahapan berikutnya adalah **Fase 5: Two-Step Commit Checkpoint**:
1. **Commit 1 (Features & Tests):**
   - Menambahkan dependensi `@nestjs/schedule` di `backend/package.json` & `package-lock.json`.
   - Mendaftarkan modul di `backend/src/app.module.ts`.
   - Menambahkan modul `backend/src/modules/audit-logs/`.
   - Menambahkan modul `backend/src/modules/security-events/`.
   - Menambahkan modul `backend/src/modules/scheduler/`.
   - Menambahkan berkas pengujian E2E `backend/test/audit-and-scheduler.e2e-spec.ts`.
2. **Commit 2 (Docs & Reports):**
   - Menambahkan spesifikasi handoff `docs/architecture/ST4_10_PRE_CODING_HANDOFF.md`.
   - Menambahkan laporan audit implementasi `docs/architecture/ST4_10_IMPLEMENTATION_REPORT.md`.

*Menunggu konfirmasi perintah dari User untuk mengeksekusi Fase 5.*
