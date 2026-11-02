# ST4-05 — Dokumen Persiapan & Panduan Handoff Implementasi Modul Master Data

**Tujuan Dokumen:** Memberikan spesifikasi teknis presisi, aturan baku yang telah dikunci (*locked decisions*), kontrak API, struktur DTO, dan panduan langkah demi langkah bagi pelaksana koding untuk mengeksekusi tiket **ST4-05 (Master Data: School Profile, Subjects, Classes, Staff Users, & Conditional Student Rostering D-62)**.  
**Tanggal Penyusunan:** 2026-11-02  
**Branch Kerja:** `stage4/st4-05-master-data`  
**Commit Acuan (HEAD):** `64384e0` (ST4-04 Checkpoint Dokumentasi)  
**Status Kesiapan:** **READY FOR IMPLEMENTATION (SIAP DIKERJAKAN)**  

---

## A. Ringkasan Fondasi dari ST4-01 s.d. ST4-04

Pelaksana koding bekerja di atas fondasi yang telah diverifikasi secara fisik:
1. **Database Aktif:** PostgreSQL 16 (`eduji_db`) pada `127.0.0.1:5432` dengan 18 tabel DDL lengkap (ST4-01).
2. **Koneksi Least-Privilege:** Backend menggunakan runtime user `eduji_app_user` (ST4-02).
3. **Data Awal Tersedia:** Telah terisi dan tervalidasi melalui migrasi dan seeder idempoten (ST4-03):
   - Profil Sekolah: `'SDIT Al-Farih'`, timezone `'Asia/Makassar'`.
   - Master Kelas (8 rombel): `3A`, `3B`, `4A`, `4B`, `5A`, `5B`, `6A`, `6B`.
   - Master Mapel (5 mapel): `Matematika`, `Bahasa Indonesia`, `Pendidikan Agama Islam`, `Ilmu Pengetahuan Alam`, `Bahasa Arab`.
   - Roster Siswa Demo: 16 siswa aktif (`STD-2026-3A01` s.d. `STD-2026-6B02`) dengan kolom `normalized_name`.
   - Akun Pengguna Bawaan: `admin` (Role `'ADMIN'`), `guru` (Role `'TEACHER'`).
4. **Fondasi Auth Aktif (ST4-04):**
   - `JwtAuthGuard` dan `RolesGuard` siap digunakan untuk memproteksi endpoint staf sekolah.
   - Decorator `@Roles('ADMIN')`, `@Roles('ADMIN', 'TEACHER')`, dan `@CurrentUser()` siap pakai.
   - Pipa validasi global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` aktif di `app.setup.ts`.

---

## B. Batasan & Prinsip Wajib Pemilik Proyek (Locked Decisions)

### 1. Perlindungan Penghapusan Siswa Bersyarat (`D-62`)
- **Aturan Mutlak:** Foreign Key database pada `exam_attempts` dan `remedial_grants` memiliki klausul `ON DELETE RESTRICT`. Backend wajib mengimplementasikan **logika penghapusan adaptif dua cabang**:
  - **Cabang A (Ada Riwayat):** Jika siswa memiliki $\ge 1$ rekaman pada `exam_attempts` ATAU `remedial_grants`:
    - **DILARANG KERAS** menjalankan `DELETE FROM students`.
    - Lakukan **SOFT DELETE**: `UPDATE students SET is_active = FALSE, deactivated_at = NOW(), updated_at = NOW() WHERE id = $1`.
    - Respon: HTTP 200 `{ success: true, action: "DEACTIVATED", message: "Siswa dinonaktifkan karena memiliki riwayat ujian (D-62)." }`.
  - **Cabang B (Nol Riwayat):** Jika siswa memiliki 0 rekaman riwayat ujian:
    - Eksekusi **HARD DELETE**: `DELETE FROM students WHERE id = $1`.
    - Respon: HTTP 200 `{ success: true, action: "DELETED", message: "Siswa berhasil dihapus permanen dari master data." }`.

### 2. Normalisasi Nama Otomatis pada Siswa (`D-58`)
- Setiap kali siswa ditambahkan (`POST`) atau namanya diubah (`PATCH`):
  Backend wajib secara otomatis menghitung kolom `normalized_name`:
  `normalized_name = full_name.trim().toLowerCase().replace(/\s+/g, ' ')`.
- `student_id` (nomor siswa permanen) wajib unik secara global (`uq_students_student_id`).

### 3. Singleton Profil Sekolah (`D-61`)
- Tabel `school_profile` dilindungi check constraint `chk_school_profile_singleton` dan `uq_school_profile_singleton (is_singleton = TRUE)`.
- Backend **DILARANG** menyediakan endpoint `POST` (create) atau `DELETE` untuk profil sekolah.
- Operasi hanya `GET /api/v1/school-profile` (publik/auth) dan `PATCH /api/v1/school-profile` (khusus role `ADMIN`).

### 4. Pemisahan Hak Akses Admin vs Guru (`D-50`)
- **Role `ADMIN`:** Memiliki izin penuh (CRUD) pada Profil Sekolah, Master Kelas, Master Mapel, Akun Staf/Guru, dan Roster Siswa.
- **Role `TEACHER`:** Memiliki izin **READ-ONLY** (GET) untuk melihat daftar kelas, daftar siswa, mapel, dan profil sekolah. Guru **DILARANG** memutasi (POST/PATCH/DELETE) master data sekolah (HTTP 403 Forbidden).

---

## C. Kontrak Spesifikasi REST API ST4-05

Prefix global: `/api/v1`

### 1. Profil Sekolah (`/api/v1/school-profile`)
- `GET /api/v1/school-profile` (Akses: Publik / Authenticated)
  - Mengambil data profil tunggal sekolah (`school_name`, `timezone`, `logo_path`).
- `PATCH /api/v1/school-profile` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Request: `{ "school_name"?: string, "timezone"?: string, "logo_path"?: string }`
  - Memperbarui profil singleton dan menyematkan `updated_by = req.user.id`.

### 2. Master Kelas (`/api/v1/classes`)
- `GET /api/v1/classes` (Akses: Wajib `JwtAuthGuard`)
  - Mengambil seluruh daftar rombel (`id`, `name`, `grade_level`, jumlah siswa aktif).
- `POST /api/v1/classes` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Request: `{ "name": "3A", "grade_level": 3 }`
  - Validasi: `grade_level` antara 1 s.d. 6 (`chk_class_groups_grade`). `name` unik.
- `GET /api/v1/classes/:id` (Akses: Wajib `JwtAuthGuard`)
  - Detail kelas beserta daftar siswa aktif di dalamnya.
- `PATCH /api/v1/classes/:id` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Request: `{ "name"?: string, "grade_level"?: number }`
- `DELETE /api/v1/classes/:id` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Tolak dengan HTTP 400 jika kelas masih memiliki siswa. Hapus jika 0 siswa.

### 3. Master Mata Pelajaran (`/api/v1/subjects`)
- `GET /api/v1/subjects` (Akses: Wajib `JwtAuthGuard`)
  - Daftar mata pelajaran (`id`, `name`, `is_active`).
- `POST /api/v1/subjects` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Request: `{ "name": "Matematika" }`
- `PATCH /api/v1/subjects/:id` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Request: `{ "name"?: string, "is_active"?: boolean }`
- `DELETE /api/v1/subjects/:id` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Hapus mapel (ditolak jika sudah ada ujian terkait).

### 4. Manajemen Akun Staf / Guru (`/api/v1/admin/users`)
- `GET /api/v1/admin/users` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Daftar pengguna staf (`id`, `username`, `email`, `full_name`, `role`, `is_active`, `token_version`).
- `POST /api/v1/admin/users` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Request: `{ "username": string, "email": string, "full_name": string, "role": "TEACHER"|"ADMIN", "password": string }`
  - Password di-hash menggunakan `bcryptjs` (min 10 salt rounds). Default `must_change_password = true`.
- `PATCH /api/v1/admin/users/:id` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Request: `{ "full_name"?: string, "role"?: string, "is_active"?: boolean }`
  - **Efek Samping Revokasi:** Jika akun dinonaktifkan (`is_active: false`), naikkan `token_version` agar sesi pengguna langsung terputus (`D-52`).

### 5. Manajemen Roster Siswa (`/api/v1/admin/students`)
- `GET /api/v1/admin/students` (Akses: Wajib `JwtAuthGuard`)
  - Query params: `class_group_id` (opsional), `search` (opsional, nama/NIS), `include_inactive` (boolean, default false).
- `POST /api/v1/admin/students` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Request: `{ "student_id": "STD-2026-3A03", "class_group_id": "uuid", "full_name": "Siti Nurhaliza" }`
  - Auto-normalisasi `normalized_name`.
- `POST /api/v1/admin/students/bulk` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Request: `{ "class_group_id": "uuid", "students": [ { "student_id": "...", "full_name": "..." }, ... ] }`
  - Eksekusi atomik dalam transaksi `BEGIN ... COMMIT`.
- `PATCH /api/v1/admin/students/:id` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - Request: `{ "full_name"?: string, "class_group_id"?: string, "is_active"?: boolean }`
  - Jika nama berubah, `normalized_name` wajib dihitung ulang secara otomatis.
- `DELETE /api/v1/admin/students/:id` (Akses: Wajib `JwtAuthGuard`, `@Roles('ADMIN')`)
  - **PENEGAKAN D-62:** Cek keberadaan di `exam_attempts` dan `remedial_grants`. Jika ada $\rightarrow$ Soft Delete (`is_active = FALSE`). Jika kosong $\rightarrow$ Hard Delete.

---

## D. Struktur Berkas yang Direkomendasikan

```
backend/src/modules/
├── master-data/
│   ├── dto/
│   │   ├── update-school-profile.dto.ts
│   │   ├── create-class-group.dto.ts
│   │   ├── update-class-group.dto.ts
│   │   ├── create-subject.dto.ts
│   │   ├── update-subject.dto.ts
│   │   ├── create-user.dto.ts
│   │   └── update-user.dto.ts
│   ├── school-profile.controller.ts
│   ├── class-groups.controller.ts
│   ├── subjects.controller.ts
│   ├── users-admin.controller.ts
│   ├── master-data.service.ts
│   └── master-data.module.ts
└── students/
    ├── dto/
    │   ├── create-student.dto.ts
    │   ├── bulk-create-student.dto.ts
    │   └── update-student.dto.ts
    ├── students-admin.controller.ts
    └── (students.service.ts diperluas dengan CRUD D-62)
```

---

## E. Rencana Pengujian Otomatis

1. **Unit Tests:**
   - Logika normalisasi nama otomatis saat insert/update.
   - Logika percabangan `deleteStudent`: memvalidasi panggilan soft delete vs hard delete berdasarkan mock count riwayat.
   - Proteksi singleton `school_profile` dari penambahan record baru.
2. **E2E Integration Tests (`test/master-data.e2e-spec.ts`):**
   - Guru mencoba create class atau delete student $\rightarrow$ ditolak HTTP 403 Forbidden (`D-50`).
   - Admin membuat rombel dan siswa baru $\rightarrow$ siswa berhasil verifikasi di `POST /api/v1/students/verify-identity`.
   - Admin menghapus siswa yang bersih 0 riwayat $\rightarrow$ terhapus permanen dari tabel `students` (Hard Delete).
   - Admin menghapus siswa yang memiliki riwayat `exam_attempts` $\rightarrow$ tabel tetap menyimpan barisnya namun `is_active = false` dan `deactivated_at != null` (Soft Delete `D-62`).
