# ST4-10 — Dokumen Persiapan & Panduan Handoff Implementasi Modul Audit Log Append-Only, Security Events, dan Background Scheduler Worker

**Tujuan Dokumen:** Memberikan spesifikasi teknis presisi, aturan baku yang telah dikunci (*locked decisions*), kontrak REST API, arsitektur modul, dan panduan langkah demi langkah bagi pelaksana koding untuk mengeksekusi tiket **ST4-10 (Audit Log Append-Only D-20, Pemantauan Security Events D-21/F-01, dan Background Scheduler Worker D-59/OQ-33/D-42)**.  
**Tanggal Penyusunan:** 2026-11-02  
**Branch Kerja:** `stage4/st4-10-audit-and-scheduler`  
**Commit Acuan (HEAD):** `4375321` (ST4-09 Checkpoint Dokumentasi & Laporan Audit)  
**Status Kesiapan:** **READY FOR IMPLEMENTATION (SIAP DIKERJAKAN)**  

---

## A. Ringkasan Fondasi dari ST4-01 s.d. ST4-09

Pelaksana koding bekerja di atas fondasi backend dan basis data yang telah teruji secara fisik dan empiris:
1. **Basis Data PostgreSQL 16 (`eduji_db` di `127.0.0.1:5432`):**
   - Skema DDL 18 tabel lengkap (ST4-01) termasuk: `audit_logs`, `security_events`, `idempotency_keys`, `exam_class_accesses`, `remedial_grants`, `operational_sessions`.
   - **DDL Lock Ketat:** Dilarang mengubah `database/schema.sql` atau membuat migrasi baru tanpa persetujuan arsitek.
2. **Modul Pengguna, Auth & Sesi Siswa (ST4-04 & ST4-08):**
   - Akun Pengguna Bawaan: `admin` (`ADMIN`), `guru` (`TEACHER`).
   - `JwtAuthGuard`, `RolesGuard`, `@Roles()`, dan `StudentAuthGuard`.
3. **Modul Akses Ujian & Remedial (ST4-07):**
   - Logika status akses (`NOT_OPEN`, `OPEN`, `CLOSED`, `COMPLETED`), perlindungan `is_manual_override` (`D-59`), serta status grant remedial (`D-42`).
4. **Modul Pengerjaan & Penilaian (ST4-08 & ST4-09):**
   - Tabel `idempotency_keys` untuk autosave dan submit attempt (`F-03`).
   - Sesi ujian siswa berstatus `SUBMITTED`, nilai sementara, dan publikasi nilai guru (`D-50`, `D-54`).

---

## B. Batasan & Prinsip Wajib Pemilik Proyek (Locked Decisions)

### 1. Prinsip Append-Only Mutlak pada Audit Log (`D-20`)
- **Struktur & Sifat:** Tabel `audit_logs` bersifat murni *append-only* (hanya mendukung `INSERT` dan `SELECT`).
- **Larangan Modifikasi:** Service `AuditLogService` **DILARANG** menyediakan metode `update` atau `delete`.
- **Hak Akses Baca:** Hanya Admin (`@Roles('ADMIN')`) yang berhak membaca riwayat audit log melalui endpoint `GET /api/v1/audit-logs`.
- **Cakupan Pencatatan (Audit Trail):**
  - Perubahan status akses ujian manual (`ACCESS_OVERRIDE`, `D-59`).
  - Perubahan sesi operasional sekolah (`OPERATIONAL_SESSION_UPDATE`, `D-28`).
  - Penerbitan atau pencabutan remedial grant (`REMEDIAL_GRANT_CREATED`, `REMEDIAL_GRANT_REVOKED`, `D-42`).
  - Publikasi dan pembatalan publikasi nilai ujian (`EXAM_PUBLISHED`, `EXAM_UNPUBLISHED`, `D-50`).

### 2. Pencatatan Peristiwa Keamanan (*Security Events*) (`D-21`, `D-22`, `F-01`)
- **Tujuan:** Menyediakan transparansi bagi Guru Pengawas dan Admin terhadap anomali pengerjaan ujian siswa. Log berfungsi sebagai **alat bantu transparansi**, bukan vonis diskualifikasi otomatis tanpa pertimbangan manusia (`D-22`).
- **Integritas Relasional:** Foreign key `student_id` dan `exam_attempt_id` menggunakan `ON DELETE RESTRICT` (DDL ST4-01) agar siswa atau sesi yang memiliki catatan insiden keamanan tidak dapat dihapus sembarangan.
- **Kategori Event (`event_type`):**
  - `APP_SWITCH_DETECTED`: Dilaporkan oleh aplikasi Android saat siswa meninggalkan aplikasi/berpindah jendela.
  - `STALE_DEVICE_MUTATION`: Terjadi saat sesi tablet lama mencoba mengirimkan sinkronisasi susulan setelah siswa berpindah ke tablet baru (`F-01`).
  - `IDEMPOTENCY_PAYLOAD_MISMATCH`: Terjadi saat request idempoten dikirim ulang dengan payload yang berbeda (`F-03`).
  - `UNAUTHORIZED_ACCESS_ATTEMPT`: Upaya akses tidak sah antar-siswa atau pelanggaran endpoint.
- **Hak Akses:**
  - Siswa/Klien: Dapat melaporkan insiden melalui `POST /api/v1/security-events` (dilengkapi `StudentAuthGuard`).
  - Guru & Admin: Dapat memonitor daftar insiden melalui `GET /api/v1/security-events` (`@Roles('TEACHER', 'ADMIN')`).

### 3. Background Scheduler Worker & Pengecualian Override Manual (`D-59`, `OQ-33`, `D-42`)
- **Teknologi:** Menggunakan `@nestjs/schedule` (instal via `npm install @nestjs/schedule`).
- **Tugas Terjadwal (Scheduler Jobs):**
  1. **Evaluasi Jendela Akses Ujian Otomatis (`D-39`, `D-59`):**
     - Membuka akses ujian yang telah memasuki rentang waktu:
       ```sql
       UPDATE exam_class_accesses
       SET access_status = 'OPEN', opened_at = NOW(), updated_at = NOW()
       WHERE access_status = 'NOT_OPEN'
         AND auto_open_at <= NOW()
         AND (auto_close_at IS NULL OR auto_close_at > NOW())
         AND is_manual_override = FALSE;
       ```
     - Menutup akses ujian yang telah melewati batas waktu penutupan:
       ```sql
       UPDATE exam_class_accesses
       SET access_status = 'CLOSED', closed_at = NOW(), updated_at = NOW()
       WHERE access_status = 'OPEN'
         AND auto_close_at <= NOW()
         AND is_manual_override = FALSE
         AND access_status != 'COMPLETED';
       ```
     - **PENTING (`D-59`):** Kueri scheduler **WAJIB MENGECEK `is_manual_override = FALSE`**. Baris yang telah di-override secara manual oleh Admin TIDAK BOLEH diubah secara otomatis oleh scheduler!
  2. **Pembersihan Retensi Kunci Idempoten (*Idempotency TTL Purge*) (`OQ-33`):**
     - Menghapus kunci idempoten yang telah kadaluarsa agar tabel `idempotency_keys` tidak membengkak tanpa batas:
       ```sql
       DELETE FROM idempotency_keys WHERE expires_at < NOW();
       ```
  3. **Evaluasi Masa Berlaku Remedial Grant (`D-42`):**
     - Mengubah status grant remedial yang telah melewati masa berlaku:
       ```sql
       UPDATE remedial_grants
       SET status = 'EXPIRED', updated_at = NOW()
       WHERE status = 'ACTIVE' AND valid_until < NOW();
       ```
- **Endpoint Trigger Manual untuk Uji & Audit:**
  - `POST /api/v1/scheduler/run-evaluations` (Khusus `@Roles('ADMIN')`): Menjalankan satu siklus evaluasi scheduler secara langsung tanpa harus menunggu interval cron, mempermudah pengujian integrasi E2E yang deterministik.

---

## C. Kontrak Spesifikasi REST API ST4-10

Prefix global: `/api/v1`

### 1. Modul Audit Log (`/api/v1/audit-logs`)

- `GET /api/v1/audit-logs`
  - **Akses:** `JwtAuthGuard`, `RolesGuard`, `@Roles('ADMIN')` (Guru ditolak HTTP 403).
  - **Query Params:**
    - `actor_user_id` (UUID opsional)
    - `action` (string opsional, misal: `'ACCESS_OVERRIDE'`)
    - `entity_type` (string opsional, misal: `'EXAM_CLASS_ACCESS'`)
    - `entity_id` (UUID opsional)
    - `limit` (integer opsional, default 50, max 100)
    - `offset` (integer opsional, default 0)
  - **Respons (200 OK):**
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "uuid-log",
          "actor_user_id": "uuid-admin",
          "actor_name": "Administrator",
          "action": "ACCESS_OVERRIDE",
          "entity_type": "EXAM_CLASS_ACCESS",
          "entity_id": "uuid-access",
          "reason": "Perpanjangan waktu ujian karena gangguan listrik",
          "payload_before": { "access_status": "OPEN", "auto_close_at": "2026-11-02T10:00:00Z" },
          "payload_after": { "access_status": "OPEN", "auto_close_at": "2026-11-02T11:00:00Z", "is_manual_override": true },
          "ip_address": "127.0.0.1",
          "created_at": "2026-11-02T09:45:00.000Z"
        }
      ],
      "meta": {
        "total": 1,
        "limit": 50,
        "offset": 0
      }
    }
    ```

---

### 2. Modul Security Events (`/api/v1/security-events`)

- `POST /api/v1/security-events`
  - **Akses:** Siswa aktif (`StudentAuthGuard`) atau Pengguna Terautentikasi (`JwtAuthGuard`).
  - **Request Body:**
    ```json
    {
      "exam_attempt_id": "uuid-attempt", // Opsional jika diluar attempt
      "event_type": "APP_SWITCH_DETECTED",
      "detail": "Siswa berpindah jendela aplikasi selama 12 detik",
      "client_reported_at": "2026-11-02T10:15:20.000Z"
    }
    ```
  - **Respons (201 Created):**
    ```json
    {
      "success": true,
      "message": "Insiden keamanan berhasil dicatat.",
      "data": {
        "id": "uuid-event",
        "event_type": "APP_SWITCH_DETECTED",
        "occurred_at": "2026-11-02T10:15:21.000Z"
      }
    }
    ```

- `GET /api/v1/security-events`
  - **Akses:** `JwtAuthGuard`, `RolesGuard`, `@Roles('TEACHER', 'ADMIN')`.
  - **Query Params:** `exam_attempt_id` (opsional), `student_id` (opsional), `event_type` (opsional), `limit`, `offset`.
  - **Respons (200 OK):** Mengembalikan daftar insiden terurut descending berdasarkan `occurred_at`.

---

### 3. Modul Scheduler Worker (`/api/v1/scheduler`)

- `POST /api/v1/scheduler/run-evaluations`
  - **Akses:** `JwtAuthGuard`, `RolesGuard`, `@Roles('ADMIN')`.
  - **Logika:** Memicu eksekusi langsung seluruh evaluasi terjadwal (Akses Ujian, TTL Idempotency, Remedial Grant).
  - **Respons (200 OK):**
    ```json
    {
      "success": true,
      "message": "Evaluasi terjadwal berhasil dieksekusi.",
      "data": {
        "opened_accesses": 2,
        "closed_accesses": 1,
        "purged_idempotency_keys": 5,
        "expired_remedial_grants": 1,
        "executed_at": "2026-11-02T15:00:00.000Z"
      }
    }
    ```

---

## D. Struktur Berkas yang Direkomendasikan

```
backend/src/modules/
├── audit-logs/
│   ├── dto/
│   │   ├── create-audit-log.dto.ts
│   │   └── query-audit-log.dto.ts
│   ├── audit-logs.controller.ts
│   ├── audit-logs.service.ts
│   ├── audit-logs.module.ts
│   └── audit-logs.service.spec.ts
├── security-events/
│   ├── dto/
│   │   ├── create-security-event.dto.ts
│   │   └── query-security-event.dto.ts
│   ├── security-events.controller.ts
│   ├── security-events.service.ts
│   ├── security-events.module.ts
│   └── security-events.service.spec.ts
└── scheduler/
    ├── scheduler.controller.ts
    ├── scheduler.service.ts
    ├── scheduler.module.ts
    └── scheduler.service.spec.ts
```

Berkas pengujian integrasi E2E:
`backend/test/audit-and-scheduler.e2e-spec.ts`

---

## E. Rencana Pengujian Otomatis

1. **Unit Tests:**
   - `audit-logs.service.spec.ts`: Memvalidasi logika penambahan log append-only (pembatasan tidak ada method update/delete), filter kueri log, dan pemetaan data.
   - `security-events.service.spec.ts`: Memvalidasi pencatatan event anomali dan penolakan query yang tidak valid.
   - `scheduler.service.spec.ts`: Memvalidasi pembaruan akses ujian otomatis, penghormatan status `is_manual_override = true` (`D-59`), pembersihan TTL idempoten (`OQ-33`), dan transisi `EXPIRED` pada remedial grant (`D-42`).

2. **E2E Integration Tests (`test/audit-and-scheduler.e2e-spec.ts`):**
   - **Audit Log:**
     - Admin berhasil mencatat dan membaca audit log.
     - Guru ditolak dengan HTTP 403 Forbidden saat mengakses audit log.
   - **Security Events:**
     - Siswa berhasil mengirimkan laporan `APP_SWITCH_DETECTED`.
     - Guru dan Admin berhasil membaca daftar event keamanan berdasarkan `exam_attempt_id`.
   - **Scheduler Worker:**
     - Akses ujian berstatus `NOT_OPEN` dengan `auto_open_at <= NOW()` otomatis berubah ke `OPEN`.
     - Akses ujian berstatus `OPEN` dengan `auto_close_at <= NOW()` otomatis berubah ke `CLOSED`.
     - **Verifikasi D-59:** Akses ujian yang memiliki `is_manual_override = TRUE` terbukti **TIDAK TERPENGARUH** oleh evaluasi scheduler.
     - Kunci idempoten yang melewati `expires_at` terhapus bersih dari database.
     - Grant remedial yang melewati `valid_until` bertransisi ke status `EXPIRED`.

---

## F. Petunjuk Eksekusi Koding untuk Agen Eksekutor

1. Buat branch baru dari `4375321`:
   ```powershell
   git checkout -b stage4/st4-10-audit-and-scheduler
   ```
2. Pasang paket `@nestjs/schedule`:
   ```powershell
   cd backend
   npm install @nestjs/schedule
   ```
3. Daftarkan `ScheduleModule.forRoot()` pada `backend/src/app.module.ts`.
4. Implementasikan modul `audit-logs`, `security-events`, dan `scheduler`.
5. Tulis unit test dan integrasi E2E.
6. Jalankan `npm run build`, `npm test`, dan `npm run test:e2e` untuk memverifikasi seluruh fungsionalitas.
