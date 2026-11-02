# ST4-07 — Dokumen Persiapan & Panduan Handoff Implementasi Kontrol Akses Ujian (D-39, D-59), Sesi Operasional Harian (D-28, D-43), dan Hak Remedial (D-11, D-42)

**Tujuan Dokumen:** Memberikan spesifikasi teknis presisi, aturan baku yang telah dikunci (*locked decisions*), kontrak API, struktur DTO, dan panduan langkah demi langkah bagi pelaksana koding untuk mengeksekusi tiket **ST4-07 (Kontrol Akses Ujian Per Rombel Kelas, Sesi Operasional Global Sekolah, Izin Remedial Siswa, dan Mesin Evaluasi Akses 4-Variabel D-46)**.  
**Tanggal Penyusunan:** 2026-11-02  
**Branch Kerja:** `stage4/st4-07-access-and-remedial`  
**Commit Acuan (HEAD):** `3708cbc` (ST4-06 Checkpoint Dokumentasi & Audit)  
**Status Kesiapan:** **READY FOR IMPLEMENTATION (SIAP DIKERJAKAN)**  

---

## A. Ringkasan Fondasi dari ST4-01 s.d. ST4-06

Pelaksana koding bekerja di atas fondasi yang telah diverifikasi secara fisik dan empiris:
1. **Database Aktif:** PostgreSQL 16 (`eduji_db`) pada `127.0.0.1:5432` dengan 18 tabel DDL lengkap (ST4-01).
2. **Koneksi Least-Privilege:** Backend menggunakan runtime user `eduji_app_user` (ST4-02).
3. **Data Master Tersedia (ST4-03 & ST4-05):**
   - 8 Rombel aktif (`3A` s.d. `6B`).
   - 5 Mata Pelajaran aktif (`Matematika`, `Bahasa Indonesia`, `Pendidikan Agama Islam`, `Ilmu Pengetahuan Alam`, `Bahasa Arab`).
   - Profil Sekolah: `'SDIT Al-Farih'`.
   - Akun Pengguna Bawaan: `admin` (Role `'ADMIN'`), `guru` (Role `'TEACHER'`).
   - Sesi Operasional Singleton awal telah di-seed (`id: ed08240b-0050-4f31-8f21-1835409e7b70`, `lock_time: 16:00:00`, `is_manually_closed: false`).
4. **Modul Bank Soal & Wadah Ujian Aktif (ST4-06):**
   - Modul `questions` dan `exams` telah terpasang dan lolos 85 unit tests + 68 E2E tests.
   - Guard keamanan `JwtAuthGuard`, `RolesGuard`, dan decorator `@CurrentUser()` siap memproteksi seluruh alur kontrol akses.

---

## B. Batasan & Prinsip Wajib Pemilik Proyek (Locked Decisions)

### 1. Pemisahan Wadah Ujian vs Akses Operasional Kelas (`D-30`, `D-39`, `D-40`)
- `exams`: Hanya menyimpan metadata ujian (judul, mapel, pembuat, daftar butir soal).
- `exam_class_accesses`: Memegang status operasional per kelas secara terisolasi (`access_status IN ('NOT_OPEN', 'OPEN', 'ACCESS_CLOSED', 'COMPLETED')`).
- Saat ujian pertama kali dikaitkan ke sebuah rombel kelas, status awalnya adalah `'NOT_OPEN'`.
- Guru membuat wadah ujian; wewenang operasional membuka ujian (`OPEN`), menutup sementara (`ACCESS_CLOSED`), atau menyelesaikan (`COMPLETED`) dipegang oleh **Admin** (`D-32`, `D-39`).

### 2. Prioritas Override Manual Admin & Proteksi Status `COMPLETED` (`D-59`)
- Database memiliki constraint konsistensi override ketat `chk_exam_class_accesses_override_consistency`:
  ```sql
  (is_manual_override = FALSE AND manual_override_status IS NULL)
  OR
  (is_manual_override = TRUE AND manual_override_status IS NOT NULL AND manual_override_status IN ('LOCKED_CLOSED', 'FORCE_OPEN'))
  ```
- Jika Admin melakukan aksi override manual:
  - `FORCE_OPEN`: Ujian dipaksa buka terlepas dari jadwal `auto_open_at`.
  - `LOCKED_CLOSED`: Ujian dipaksa tutup terkunci terlepas dari jadwal `auto_close_at`.
- Admin dapat melakukan aksi **Reset Override** (`POST /override/reset`) untuk mengembalikan kontrol akses ke jadwal otomatis (`is_manual_override = false, manual_override_status = null`).
- Status `'COMPLETED'` kebal dan tidak boleh diubah secara otomatis oleh scheduler latar belakang.

### 3. Sesi Operasional Global Sekolah (`D-07`, `D-28`, `D-43`)
- Tabel `operational_sessions` bersifat singleton (`chk_operational_sessions_singleton CHECK (is_singleton = TRUE)`).
- Menetapkan `lock_time` (default `'16:00:00'` WITA / Asia/Makassar).
- Admin memiliki tombol darurat (*kill-switch*) `is_manually_closed` (`D-43`).
- **Aturan Pengerjaan Siswa:**
  - Saat sesi operasional tertutup (lewat `lock_time` atau `is_manually_closed = true`), sistem menolak dimulainya sesi ujian baru bagi siswa umum.
  - Namun, sesi pengerjaan siswa yang sudah berjalan (`IN_PROGRESS`) **dilarang diputus paksa** dan tidak mengubah status ujian menjadi `COMPLETED`.
  - Siswa remedial dengan flag `allows_outside_operational_hours = true` tetap diizinkan memulai ujian meskipun sesi operasional sekolah telah ditutup (`D-42`).

### 4. Integritas Hak Remedial Guru (`D-11`, `D-12`, `D-42`, `D-50`)
- Remedial adalah hak akademik yang **murni dikelola oleh Guru** (`@Roles('TEACHER')`). Admin dilarang membuat atau mengelola izin remedial (`D-50`).
- **Formula Remedial:** 1 Izin (`RemedialGrant`) = 1 Siswa + 1 Ujian + 1 Percobaan Tambahan (`attempt_number >= 2`).
- Percobaan pertama (`attempt_number = 1`) adalah ujian standar/reguler dan dilarang menggunakan `remedial_grant_id` (`chk_exam_attempts_remedial_grant_logic`).
- Siswa hanya dapat diberikan remedial jika sudah menyelesaikan atau memulai attempt 1.
- `expiry_mode` mendukung 2 jenis:
  1. `'END_OF_SCHOOL_DAY'`: `valid_until` dihitung otomatis oleh server berdasarkan tanggal hari ini + `lock_time` dari `operational_sessions`.
  2. `'CUSTOM_DATETIME'`: Guru menentukan waktu kedaluwarsa spesifik (wajib bernilai di masa depan).
- Opsi `allows_outside_operational_hours` default bernilai `FALSE`.
- Guru dapat mencabut (*revoke*) izin remedial yang berstatus `'ACTIVE'` sebelum digunakan oleh siswa. Izin yang sudah berstatus `'USED'` atau `'EXPIRED'` dilarang dicabut.

### 5. Mesin Evaluasi Akses 4-Variabel (`D-46`)
Sebelum siswa diizinkan memulai atau menyambung pengerjaan ujian, backend mengevaluasi kombinasi 4 variabel secara ketat:
1. **Siswa & Rombel:** Siswa aktif (`is_active = TRUE`), terdaftar di rombel kelas yang ditautkan ke ujian tersebut di `exam_class_accesses`.
2. **Status Akses Kelas (`ExamClassAccess`):**
   - Jika `is_manual_override = TRUE`:
     - `LOCKED_CLOSED` $\rightarrow$ Ditolak (`EXAM_CLASS_LOCKED`).
     - `FORCE_OPEN` $\rightarrow$ Akses Terbuka.
   - Jika `is_manual_override = FALSE`:
     - `COMPLETED` $\rightarrow$ Ditolak (`EXAM_COMPLETED`).
     - `ACCESS_CLOSED` $\rightarrow$ Ditolak (`EXAM_CLASS_ACCESS_CLOSED`).
     - `NOT_OPEN` $\rightarrow$ Ditolak (`EXAM_CLASS_NOT_OPEN`), kecuali jika dalam rentang jadwal otomatis (`auto_open_at <= NOW() < auto_close_at`).
     - `OPEN` $\rightarrow$ Akses Terbuka, kecuali jika telah melewati `auto_close_at` (`EXAM_CLASS_EXPIRED`).
3. **Sesi Operasional Sekolah (`OperationalSession`):**
   - Jika `is_manually_closed = TRUE` atau waktu server lokal saat ini $> lock_time$:
     - Ditolak (`OPERATIONAL_SESSION_CLOSED`), **kecuali** siswa memiliki `remedial_grant` aktif dengan `allows_outside_operational_hours = TRUE`.
4. **Riwayat Percobaan & Izin Remedial:**
   - Jika siswa memiliki attempt berstatus `IN_PROGRESS` $\rightarrow$ Diizinkan menyambung (`RESUME`).
   - Jika siswa memiliki 0 attempt $\rightarrow$ Diizinkan memulai attempt 1 (`START_FIRST_ATTEMPT`).
   - Jika siswa telah menyelesaikan attempt $\ge 1$ (semua `SUBMITTED`):
     - Memeriksa tabel `remedial_grants` untuk `(student_id, exam_id)` dengan `status = 'ACTIVE'` dan `valid_until >= NOW()`.
     - Jika ada $\rightarrow$ Diizinkan memulai remedial (`START_REMEDIAL`, menyertakan `remedial_grant_id` dan `allowed_attempt_number`).
     - Jika tidak ada $\rightarrow$ Ditolak (`ATTEMPT_ALREADY_USED`).

---

## C. Kontrak Spesifikasi REST API ST4-07

Prefix global: `/api/v1`

### 1. Sesi Operasional Sekolah (`/api/v1/operational-session`)
- `GET /api/v1/operational-session`
  - Akses: Publik / Authenticated (Admin, Teacher, Student).
  - Respons:
    ```json
    {
      "success": true,
      "data": {
        "id": "ed08240b-0050-4f31-8f21-1835409e7b70",
        "lock_time": "16:00:00",
        "is_manually_closed": false,
        "is_open": true,
        "server_time": "2026-11-02T13:00:00.000Z"
      }
    }
    ```
- `PATCH /api/v1/operational-session`
  - Akses: `JwtAuthGuard`, `@Roles('ADMIN')` (Khusus Admin, guru ditolak 403).
  - Request:
    ```json
    {
      "lock_time": "15:30:00",
      "is_manually_closed": false
    }
    ```
  - Menyimpan `updated_by = req.user.id`, `updated_at = NOW()`.

---

### 2. Kontrol Akses Ujian Per Kelas (`/api/v1/exam-access`)
- `GET /api/v1/exam-access`
  - Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`.
  - Query params: `exam_id` (opsional), `class_group_id` (opsional), `access_status` (opsional).
  - Mengembalikan daftar rekaman akses kelas lengkap dengan nama rombel, judul ujian, dan status override.
- `GET /api/v1/exam-access/:id`
  - Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`.
- `POST /api/v1/exam-access`
  - Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')` (Menautkan rombel ke wadah ujian).
  - Request:
    ```json
    {
      "exam_id": "uuid-ujian",
      "class_group_id": "uuid-rombel",
      "auto_open_at": "2026-11-03T07:30:00.000Z",
      "auto_close_at": "2026-11-03T09:30:00.000Z"
    }
    ```
  - Validasi: Status default `'NOT_OPEN'`. Validasi urutan waktu: `auto_close_at > auto_open_at`.
- `PATCH /api/v1/exam-access/:id`
  - Akses: `JwtAuthGuard`, `@Roles('ADMIN')` (Khusus Admin, guru ditolak 403 `D-39`).
  - Request:
    ```json
    {
      "access_status": "OPEN",
      "auto_open_at": "2026-11-03T07:30:00.000Z",
      "auto_close_at": "2026-11-03T09:30:00.000Z"
    }
    ```
  - Mutasi otomatis timestamp:
    - Jika `access_status` berubah ke `'OPEN'`: set `opened_at = NOW()` (jika belum terisi).
    - Jika `access_status` berubah ke `'ACCESS_CLOSED'`: set `closed_at = NOW()`.
    - Jika `access_status` berubah ke `'COMPLETED'`: set `completed_at = NOW()`.
- `POST /api/v1/exam-access/:id/override`
  - Akses: `JwtAuthGuard`, `@Roles('ADMIN')` (Khusus Admin `D-59`).
  - Request:
    ```json
    {
      "override_status": "FORCE_OPEN"
    }
    ```
    *(Pilihan nilai: `'FORCE_OPEN'` atau `'LOCKED_CLOSED'`)*.
  - Memperbarui `is_manual_override = true`, `manual_override_status = override_status`, `updated_by = req.user.id`.
- `POST /api/v1/exam-access/:id/reset-override`
  - Akses: `JwtAuthGuard`, `@Roles('ADMIN')` (Khusus Admin `D-59`).
  - Mereset kembali: `is_manual_override = false`, `manual_override_status = null`, `updated_by = req.user.id`.

---

### 3. Izin Remedial Siswa (`/api/v1/remedial-grants`)
- `GET /api/v1/remedial-grants`
  - Akses: `JwtAuthGuard`, `@Roles('ADMIN', 'TEACHER')`.
  - Query params: `exam_id` (opsional), `student_id` (opsional), `status` (opsional).
  - Mengembalikan daftar izin remedial lengkap dengan nama siswa, nama rombel, judul ujian, dan nama guru pemberi.
- `POST /api/v1/remedial-grants`
  - Akses: `JwtAuthGuard`, `@Roles('TEACHER')` (Khusus Guru `D-42`, `D-50`, Admin ditolak 403).
  - Request:
    ```json
    {
      "student_id": "uuid-siswa",
      "exam_id": "uuid-ujian",
      "expiry_mode": "END_OF_SCHOOL_DAY",
      "valid_until": null,
      "allows_outside_operational_hours": false,
      "note": "Remedial Bab 1 Pecahan"
    }
    ```
  - Aturan Logika & Validasi Backend:
    1. Siswa wajib aktif (`is_active = TRUE`).
    2. Rombel siswa wajib terdaftar di `exam_class_accesses` untuk ujian tersebut.
    3. Perhitungan `allowed_attempt_number`:
       - Menghitung riwayat attempt siswa dari `exam_attempts` atau `remedial_grants`.
       - Jika siswa belum pernah mengikuti attempt 1 (`count == 0`), tolak HTTP 400 (`"Siswa belum pernah mengikuti ujian reguler (Attempt 1). Remedial hanya berlaku untuk attempt ke-2 ke atas."`).
       - `allowed_attempt_number = max(attempt_number) + 1` (paling sedikit 2).
    4. Jika siswa masih memiliki izin remedial berstatus `'ACTIVE'` untuk ujian ini, tolak HTTP 400 (`"Siswa masih memiliki izin remedial aktif yang belum digunakan."`).
    5. Validasi Masa Berlaku:
       - Jika `expiry_mode == 'END_OF_SCHOOL_DAY'`: server mengambil `lock_time` dari `operational_sessions` dan menyusun `valid_until` hari ini pukul `lock_time`.
       - Jika `expiry_mode == 'CUSTOM_DATETIME'`: `valid_until` wajib diisi dan harus di masa depan (`valid_until > NOW()`).
    6. `granted_by = req.user.id`, `status = 'ACTIVE'`.
- `PATCH /api/v1/remedial-grants/:id/revoke`
  - Akses: `JwtAuthGuard`, `@Roles('TEACHER')` (Khusus Guru `D-42`, Admin ditolak 403).
  - Request: `{ "note": "Dicabut karena siswa tidak hadir" }` (opsional).
  - Validasi: Jika status sudah `'USED'` atau `'EXPIRED'`, tolak HTTP 400 (`"Tidak dapat mencabut izin remedial yang sudah digunakan atau kedaluwarsa."`).
  - Memperbarui `status = 'REVOKED'`, `revoked_at = NOW()`, `revoked_by = req.user.id`.

---

### 4. Evaluasi Akses 4-Variabel (`/api/v1/exam-access/evaluate`)
- `POST /api/v1/exam-access/evaluate`
  - Akses: `JwtAuthGuard` atau Siswa (Public/Student Auth).
  - Request:
    ```json
    {
      "student_id": "uuid-siswa",
      "exam_id": "uuid-ujian"
    }
    ```
  - Respons:
    ```json
    {
      "success": true,
      "data": {
        "allowed": true,
        "action": "START_FIRST_ATTEMPT",
        "attempt_number": 1,
        "remedial_grant_id": null,
        "reason": null
      }
    }
    ```
  - Jika ditolak:
    ```json
    {
      "success": true,
      "data": {
        "allowed": false,
        "action": "BLOCKED",
        "attempt_number": null,
        "remedial_grant_id": null,
        "reason": "OPERATIONAL_SESSION_CLOSED"
      }
    }
    ```

---

## D. Struktur Berkas yang Direkomendasikan

```
backend/src/modules/
├── operational-session/
│   ├── dto/
│   │   └── update-operational-session.dto.ts
│   ├── operational-session.controller.ts
│   ├── operational-session.service.ts
│   ├── operational-session.module.ts
│   └── operational-session.service.spec.ts
├── exam-access/
│   ├── dto/
│   │   ├── create-exam-class-access.dto.ts
│   │   ├── update-exam-class-access.dto.ts
│   │   ├── override-exam-class-access.dto.ts
│   │   └── evaluate-access.dto.ts
│   ├── exam-access.controller.ts
│   ├── exam-access.service.ts
│   ├── exam-access.module.ts
│   └── exam-access.service.spec.ts
└── remedial-grants/
    ├── dto/
    │   ├── create-remedial-grant.dto.ts
    │   └── revoke-remedial-grant.dto.ts
    ├── remedial-grants.controller.ts
    ├── remedial-grants.service.ts
    ├── remedial-grants.module.ts
    └── remedial-grants.service.spec.ts
```

Seluruh modul didaftarkan ke `app.module.ts`.

---

## E. Rencana Pengujian Otomatis

1. **Unit Tests:**
   - Evaluasi singleton sesi operasional & toggle kill-switch `is_manually_closed`.
   - Validasi constraint override manual `is_manual_override` & status `FORCE_OPEN` / `LOCKED_CLOSED` (`D-59`).
   - Logika nomor percobaan remedial (`allowed_attempt_number >= 2`) dan validasi masa berlaku `END_OF_SCHOOL_DAY` vs `CUSTOM_DATETIME` (`D-42`).
   - Algoritma evaluasi 4-variabel (`D-46`) dengan seluruh skenario tepi: override manual, jam operasional ditutup, remedial luar jam operasional, dan siswa yang sudah selesai.

2. **E2E Integration Tests (`test/exam-access-and-remedial.e2e-spec.ts`):**
   - Admin mengubah jam operasional dan mengaktifkan emergency shutdown (`D-43`). Guru mencoba mengubah sesi operasional $\rightarrow$ ditolak HTTP 403.
   - Admin menautkan rombel kelas ke ujian (`NOT_OPEN`), lalu membuka akses (`OPEN`), kemudian menutup (`ACCESS_CLOSED`), dan menyelesaikan (`COMPLETED`).
   - Admin mengaktifkan override manual `FORCE_OPEN` dan `LOCKED_CLOSED`, kemudian mereset override (`D-59`).
   - Guru memberikan remedial grant kepada siswa yang telah menyelesaikan attempt 1. Percobaan kedua (`attempt_number = 2`) terdaftar.
   - Admin mencoba membuat remedial grant $\rightarrow$ ditolak HTTP 403 (`D-50`).
   - Guru mencoba memberikan remedial kepada siswa yang belum pernah mengikuti ujian $\rightarrow$ ditolak HTTP 400.
   - Guru mencabut remedial grant aktif $\rightarrow$ status berubah `REVOKED`. Percobaan mencabut grant yang sudah `REVOKED` ditolak HTTP 400.
   - Pengujian evaluasi akses 4-variabel (`POST /api/v1/exam-access/evaluate`) membuktikan:
     - Ditolak jika ujian `NOT_OPEN` atau `ACCESS_CLOSED`.
     - Lolos jika `OPEN` atau `is_manual_override = true` dengan `FORCE_OPEN`.
     - Ditolak jika sesi operasional sekolah ditutup, kecuali jika siswa remedial memiliki `allows_outside_operational_hours = true`.
     - Lolos resume jika siswa memiliki attempt `IN_PROGRESS`.
