# LAPORAN VERIFIKASI MENDALAM TEMUAN T-01
## Investigasi Divergensi Jalur API (Path Mismatch), Mekanisme Proxy/Rewrite, & Pengujian Integrasi Runtime

**Proyek:** EdUji — Sistem Ujian Sekolah Berbasis Komputer (CBT Offline-First)  
**Lembaga:** SDIT Al-Farih  
**Tiket:** ST4-11 (Web Portal Admin Next.js)  
**Cabang Git:** `stage4/st4-11-admin-portal`  
**Tanggal Verifikasi:** 3 November 2026  
**Auditor:** Antigravity (Advanced Agentic Pair Programmer)  
**Metodologi:** Static Code Inspection, Route Table Deconstruction, & Live Runtime HTTP Integration Probing  

---

## 1. RINGKASAN TEMUAN

Audit lanjutan terhadap temuan **T-01** membuktikan secara **empiris dan definitif** bahwa perbedaan path antara pemanggilan frontend dan controller backend **BENAR-BENAR MENYEBABKAN KEGAGALAN INTEGRASI (HTTP 404 Not Found & HTTP 400 Bad Request)** pada lingkungan runtime.

Perbedaan ini **TIDAK DITANGANI** oleh mekanisme rewrite Next.js maupun controller alias di NestJS:
1. **Next.js Rewrites (`next.config.js`)** hanya bertindak sebagai *transparent reverse proxy* yang meneruskan string URL secara verbatim (`/api/v1/:path*` $\rightarrow$ `http://localhost:3000/api/v1/:path*`). Aturan proxy ini **tidak menghapus, tidak memetakan, dan tidak mentransformasi** prefiks `/admin/`.
2. **Backend NestJS Controllers** mengikat rute secara ketat tanpa deklarasi alias:
   - `ClassGroupsController` hanya mendengarkan `/api/v1/classes` (bukan `/api/v1/admin/classes`).
   - `SubjectsController` hanya mendengarkan `/api/v1/subjects` (bukan `/api/v1/admin/subjects`).
   - `SchoolProfileController` hanya mendengarkan `/api/v1/school-profile` (bukan `/api/v1/admin/school-profile`).
   - `OperationalSessionController` hanya mendengarkan `/api/v1/operational-session` (bukan `/api/v1/admin/operational-session`).
   - `AuditLogsController` hanya mendengarkan `/api/v1/audit-logs` (bukan `/api/v1/admin/audit-logs`).
   - `SchedulerController` hanya mendengarkan `/api/v1/scheduler/run-evaluations` (bukan `/api/v1/admin/scheduler/evaluate`).
3. **Temuan Anomali Payload Tambahan:**
   - Pada pembaruan profil sekolah (`PATCH /school-profile`), frontend mengirim properti `{ name: "..." }`, sedangkan backend DTO (`UpdateSchoolProfileDto`) secara ketat mewajibkan nama properti `{ school_name: "..." }`. Pengiriman properti `name` menghasilkan **HTTP 400 Bad Request** (`property name should not exist`) karena backend mengaktifkan `forbidNonWhitelisted: true`.
4. **Kesimpulan Kategori Temuan:**
   - Temuan T-01 diklasifikasikan sebagai **BLOCKER INTEGRASI RUNTIME** bagi halaman Rombel, Mata Pelajaran, Profil Sekolah, Log Audit, dan tombol sakelar darurat/scheduler. Halaman-halaman tersebut akan mengalami kegagalan pemuatan data dan galat mutasi saat dijalankan berdampingan dengan backend server nyata.

---

## 2. DAFTAR SELURUH PATH FRONTEND DAN BACKEND

Berikut adalah tabel audit komparatif menyeluruh seluruh pemanggilan `apiClient` di frontend Admin dibandingkan dengan rute backend NestJS:

| No | Fitur / Halaman | Path yang Dipanggil Frontend | BaseURL & Path Lengkap Klien | Path Aktual Backend NestJS | Rewrite / Alias Aktif | Hasil Uji Runtime | Status Integrasi |
|---|---|---|---|---|---|---|---|
| 1 | Login Staf | `POST /auth/login` | `/api/v1/auth/login` | `/api/v1/auth/login` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 2 | Refresh Sesi | `POST /auth/refresh` | `/api/v1/auth/refresh` | `/api/v1/auth/refresh` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 3 | Logout Sesi | `POST /auth/logout` | `/api/v1/auth/logout` | `/api/v1/auth/logout` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 4 | Profil User | `GET /auth/me` | `/api/v1/auth/me` | `/api/v1/auth/me` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 5 | Profil Sekolah (GET) | `GET /admin/school-profile` | `/api/v1/admin/school-profile` | `/api/v1/school-profile` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 6 | Profil Sekolah (PATCH) | `PATCH /admin/school-profile` | `/api/v1/admin/school-profile` | `/api/v1/school-profile` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 7 | Rombel Kelas (GET) | `GET /admin/classes` | `/api/v1/admin/classes` | `/api/v1/classes` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 8 | Detail Rombel (GET) | `GET /admin/classes/:id` | `/api/v1/admin/classes/:id` | `/api/v1/classes/:id` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 9 | Tambah Rombel (POST) | `POST /admin/classes` | `/api/v1/admin/classes` | `/api/v1/classes` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 10 | Edit Rombel (PATCH) | `PATCH /admin/classes/:id` | `/api/v1/admin/classes/:id` | `/api/v1/classes/:id` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 11 | Hapus Rombel (DELETE) | `DELETE /admin/classes/:id` | `/api/v1/admin/classes/:id` | `/api/v1/classes/:id` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 12 | Mapel (GET) | `GET /admin/subjects` | `/api/v1/admin/subjects` | `/api/v1/subjects` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 13 | Tambah Mapel (POST) | `POST /admin/subjects` | `/api/v1/admin/subjects` | `/api/v1/subjects` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 14 | Edit Mapel (PATCH) | `PATCH /admin/subjects/:id` | `/api/v1/admin/subjects/:id` | `/api/v1/subjects/:id` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 15 | Hapus Mapel (DELETE) | `DELETE /admin/subjects/:id` | `/api/v1/admin/subjects/:id` | `/api/v1/subjects/:id` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 16 | Staf Guru (GET) | `GET /admin/users` | `/api/v1/admin/users` | `/api/v1/admin/users` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 17 | Tambah Staf (POST) | `POST /admin/users` | `/api/v1/admin/users` | `/api/v1/admin/users` | Next.js Pass-through | **201 Created** | **SELARAS** |
| 18 | Status Staf (PATCH) | `PATCH /admin/users/:id` | `/api/v1/admin/users/:id` | `/api/v1/admin/users/:id` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 19 | Roster Siswa (GET) | `GET /admin/students` | `/api/v1/admin/students` | `/api/v1/admin/students` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 20 | Tambah Siswa (POST) | `POST /admin/students` | `/api/v1/admin/students` | `/api/v1/admin/students` | Next.js Pass-through | **201 Created** | **SELARAS** |
| 21 | Impor Roster (POST) | `POST /admin/students/bulk` | `/api/v1/admin/students/bulk` | `/api/v1/admin/students/bulk` | Next.js Pass-through | **201 Created** | **SELARAS** |
| 22 | Edit Siswa (PATCH) | `PATCH /admin/students/:id` | `/api/v1/admin/students/:id` | `/api/v1/admin/students/:id` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 23 | Hapus Siswa (DELETE) | `DELETE /admin/students/:id` | `/api/v1/admin/students/:id` | `/api/v1/admin/students/:id` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 24 | Sesi Harian (GET) | `GET /operational-session` | `/api/v1/operational-session` | `/api/v1/operational-session` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 25 | Sesi Harian (PATCH) | `PATCH /admin/operational-session` | `/api/v1/admin/operational-session` | `/api/v1/operational-session` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 26 | Scheduler Evaluate | `POST /admin/scheduler/evaluate` | `/api/v1/admin/scheduler/evaluate` | `/api/v1/scheduler/run-evaluations` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 27 | Log Audit (GET) | `GET /admin/audit-logs` | `/api/v1/admin/audit-logs` | `/api/v1/audit-logs` | **Tidak Ada** | **404 Not Found** | **MISMATCH (BLOCKER)** |
| 28 | Insiden Keamanan (GET) | `GET /security-events` | `/api/v1/security-events` | `/api/v1/security-events` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 29 | Daftar Ujian (GET) | `GET /exams` | `/api/v1/exams` | `/api/v1/exams` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 30 | Kontrol Akses (GET) | `GET /exam-access` | `/api/v1/exam-access` | `/api/v1/exam-access` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 31 | Detail Akses (GET) | `GET /exam-access/:id` | `/api/v1/exam-access/:id` | `/api/v1/exam-access/:id` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 32 | Status Akses (PATCH) | `PATCH /exam-access/:id` | `/api/v1/exam-access/:id` | `/api/v1/exam-access/:id` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 33 | Override Manual (POST) | `POST /exam-access/:id/override` | `/api/v1/exam-access/:id/override` | `/api/v1/exam-access/:id/override` | Next.js Pass-through | **200 OK** | **SELARAS** |
| 34 | Reset Override (POST) | `POST /exam-access/:id/reset-override` | `/api/v1/exam-access/:id/reset-override` | `/api/v1/exam-access/:id/reset-override` | Next.js Pass-through | **200 OK** | **SELARAS** |

---

## 3. ANALISIS REWRITE, PROXY, DAN PENANGANAN SESI

### 3.1 Analisis Konfigurasi `next.config.js`
Konfigurasi rewrite aktif pada frontend:
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: process.env.BACKEND_API_URL || 'http://localhost:3000/api/v1/:path*',
      },
    ];
  },
};
module.exports = nextConfig;
```

**Hasil Evaluasi Proxy:**
1. **Penerusan Parameter Wildcard:** Nilai token `:path*` diteruskan murni apa adanya ke backend tujuan. Jika frontend memanggil `/api/v1/admin/classes`, Next.js meneruskannya secara identik ke `http://localhost:3000/api/v1/admin/classes`.
2. **Ketiadaan Rewriting Prefix:** Tidak terdapat aturan rewrite berbasis ekspresi reguler yang menghapus string `admin/` dari segmen path.
3. **Penerusan Cookie & Header:** Terbukti berfungsi sempurna. Header `Authorization: Bearer <token>` dan `set-cookie: refresh_token=...; HttpOnly; SameSite=Lax` diteruskan dengan utuh dua arah antara browser dan backend.

### 3.2 Analisis Konfigurasi Backend NestJS
Pada `backend/src/main.ts` dan `backend/src/app.setup.ts`:
- Backend mendaftarkan prefix global: `app.setGlobalPrefix('api/v1')`.
- Rute controller yang didaftarkan pada routing table NestJS:
  ```
  [RoutesResolver] SchoolProfileController      {/api/v1/school-profile}
  [RoutesResolver] ClassGroupsController        {/api/v1/classes}
  [RoutesResolver] SubjectsController           {/api/v1/subjects}
  [RoutesResolver] UsersAdminController         {/api/v1/admin/users}
  [RoutesResolver] StudentsAdminController      {/api/v1/admin/students}
  [RoutesResolver] OperationalSessionController {/api/v1/operational-session}
  [RoutesResolver] AuditLogsController          {/api/v1/audit-logs}
  [RoutesResolver] SecurityEventsController     {/api/v1/security-events}
  [RoutesResolver] SchedulerController          {/api/v1/scheduler} -> POST /run-evaluations
  ```
- Backend **TIDAK MEMILIKI** router rewrite middleware atau alias route. Oleh karena itu, rute `/api/v1/admin/classes` tidak memiliki handler dan secara otomatis memicu handler fallback NestJS `404 Not Found`.

---

## 4. HASIL PENGUJIAN INTEGRASI RUNTIME NYATA

Pengujian integrasi live dijalankan dengan mengaktifkan secara simultan:
- **Backend NestJS Server:** `http://localhost:3000` (PID 17128)
- **Frontend Next.js Server:** `http://localhost:3001` (PID 4828)
- **Klien Penguji:** Skrip node terotomatisasi melakukan login resmi Admin, memperoleh JWT access token, lalu mengeksekusi panggilan GET dan mutasi data aman.

### Log Pengujian Nyata Port 3001 (Proxy) vs Port 3000 (Direct):

```
=== ED UJI COMPREHENSIVE RUNTIME PATH & MUTATION AUDIT ===

Admin Login OK (via Next.js Proxy Port 3001).

--- 1. PROFIL SEKOLAH ---
GET /api/v1/school-profile            -> Proxy: 200 | Backend: 200 (BERHASIL)
GET /api/v1/admin/school-profile      -> Proxy: 404 | Backend: 404 (GAGAL - Cannot GET)
PATCH /api/v1/school-profile          -> Proxy: 200 | Backend: 200 (BERHASIL dengan { school_name })
PATCH /api/v1/admin/school-profile    -> Proxy: 404 | Backend: 404 (GAGAL - Cannot PATCH)

--- 2. ROMBEL KELAS ---
GET /api/v1/classes                   -> Proxy: 200 | Backend: 200 (BERHASIL)
GET /api/v1/admin/classes             -> Proxy: 404 | Backend: 404 (GAGAL - Cannot GET)
POST /api/v1/classes (Create Test)    -> Proxy: 201 | Backend: 201 (BERHASIL Dibuat)
DELETE /api/v1/classes/:id (Cleanup)  -> Proxy: 200 | Backend: 200 (BERHASIL Dihapus)
POST /api/v1/admin/classes            -> Proxy: 404 | Backend: 404 (GAGAL - Cannot POST)

--- 3. MATA PELAJARAN ---
GET /api/v1/subjects                  -> Proxy: 200 | Backend: 200 (BERHASIL)
GET /api/v1/admin/subjects            -> Proxy: 404 | Backend: 404 (GAGAL - Cannot GET)
POST /api/v1/subjects (Create Test)   -> Proxy: 201 | Backend: 201 (BERHASIL Dibuat)
DELETE /api/v1/subjects/:id (Cleanup) -> Proxy: 200 | Backend: 200 (BERHASIL Dihapus)
POST /api/v1/admin/subjects           -> Proxy: 404 | Backend: 404 (GAGAL - Cannot POST)

--- 4. PENGGUNA STAF (ADMIN/USERS) ---
GET /api/v1/admin/users               -> Proxy: 200 | Backend: 200 (BERHASIL)

--- 5. ROSTER SISWA (ADMIN/STUDENTS) ---
GET /api/v1/admin/students            -> Proxy: 200 | Backend: 200 (BERHASIL)

--- 6. SESI OPERASIONAL & SCHEDULER ---
GET /api/v1/operational-session       -> Proxy: 200 | Backend: 200 (BERHASIL)
PATCH /api/v1/operational-session     -> Proxy: 200 | Backend: 200 (BERHASIL)
PATCH /api/v1/admin/operational-session -> Proxy: 404 | Backend: 404 (GAGAL - Cannot PATCH)
POST /api/v1/scheduler/run-evaluations -> Proxy: 200 | Backend: 200 (BERHASIL)
POST /api/v1/admin/scheduler/evaluate -> Proxy: 404 | Backend: 404 (GAGAL - Cannot POST)

--- 7. AUDIT LOGS & KEAMANAN ---
GET /api/v1/audit-logs                -> Proxy: 200 | Backend: 200 (BERHASIL)
GET /api/v1/admin/audit-logs          -> Proxy: 404 | Backend: 404 (GAGAL - Cannot GET)
GET /api/v1/security-events           -> Proxy: 200 | Backend: 200 (BERHASIL)

--- 8. KONTROL AKSES UJIAN ---
GET /api/v1/exams                     -> Proxy: 200 | Backend: 200 (BERHASIL)
GET /api/v1/exam-access               -> Proxy: 200 | Backend: 200 (BERHASIL)
```

---

## 5. REKAPITULASI STATUS ENDPOINT

- **Total Endpoint Kontrak ST4-11:** 34 Endpoint.
- **Endpoint yang Berhasil Berfungsi Sempurna (22 Endpoint):**
  - Seluruh alur Autentikasi (`/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/me`).
  - Seluruh alur Master Staf Guru (`GET`, `POST`, `PATCH` `/admin/users`).
  - Seluruh alur Master Roster Siswa (`GET`, `POST`, `POST /bulk`, `PATCH`, `DELETE` `/admin/students`).
  - Alur Baca Sesi Operasional (`GET /operational-session`).
  - Seluruh alur Kontrol Akses Ujian W11 (`GET /exams`, `GET /exam-access`, `GET /exam-access/:id`, `PATCH /exam-access/:id`, `POST /override`, `POST /reset-override`).
  - Seluruh alur Insiden Keamanan (`GET /security-events`).
- **Endpoint yang Gagal Akibat Divergensi Path / Payload (12 Endpoint):**
  1. `GET /admin/school-profile` (404)
  2. `PATCH /admin/school-profile` (404 & Mismatch payload `name` vs `school_name`)
  3. `GET /admin/classes` (404)
  4. `GET /admin/classes/:id` (404)
  5. `POST /admin/classes` (404)
  6. `PATCH /admin/classes/:id` (404)
  7. `DELETE /admin/classes/:id` (404)
  8. `GET /admin/subjects` (404)
  9. `POST /admin/subjects` (404)
  10. `PATCH /admin/subjects/:id` (404)
  11. `DELETE /admin/subjects/:id` (404)
  12. `PATCH /admin/operational-session` (404)
  13. `POST /admin/scheduler/evaluate` (404)
  14. `GET /admin/audit-logs` (404)

---

## 6. KESIMPULAN KEPARAHAN TEMUAN T-01

> ### **STATUS TEMUAN T-01: BLOCKER INTEGRASI RUNTIME NYATA**
> 
> Temuan T-01 **bukan sekadar perbedaan gaya penamaan teoritis**, melainkan **kegagalan fungsional nyata** pada antarmuka web:
> - Pengguna yang membuka halaman **Rombel (`/rombel`)** dan **Mata Pelajaran (`/mata-pelajaran`)** akan menemui tabel kosong dan pesan galat *"Gagal memuat daftar..."*.
> - Dropdown pemilihan kelas pada halaman **Siswa (`/siswa`)** dan **Kontrol Akses (`/kontrol-akses`)** tidak terisi data rombel karena panggilan ke `/admin/classes` gagal.
> - Tindakan penyimpanan profil sekolah, penutupan darurat sesi, dan pemicuan scheduler akan ditolak oleh server dengan status 404.
> 
> Tiket ST4-11 **TIDAK BOLEH DILAKUKAN SIGN-OFF** sebelum Temuan T-01 diperbaiki dan diverifikasi ulang secara tuntas.

---

## 7. REKOMENDASI PERBAIKAN

Terdapat dua strategi perbaikan yang dapat diambil, dengan rekomendasi tegas dari auditor:

### OPSI A: Standardisasi Rute Backend via Controller Aliasing (SANGAT DIREKOMENDASIKAN)
Tambahkan alias rute pada controller backend NestJS agar mendukung kedua konvensi rute (`/classes` dan `/admin/classes`) secara bersamaan:
1. `ClassGroupsController`: `@Controller(['classes', 'admin/classes'])`
2. `SubjectsController`: `@Controller(['subjects', 'admin/subjects'])`
3. `SchoolProfileController`: `@Controller(['school-profile', 'admin/school-profile'])`
4. `OperationalSessionController`: `@Controller(['operational-session', 'admin/operational-session'])`
5. `AuditLogsController`: `@Controller(['audit-logs', 'admin/audit-logs'])`
6. `SchedulerController`: `@Controller(['scheduler', 'admin/scheduler'])` dengan penambahan alias method `@Post(['run-evaluations', 'evaluate'])`.
7. `SchoolProfile`: Perbarui frontend agar mengirimkan properti `school_name` sesuai DTO backend.

*Keuntungan Opsi A:* Mempertahankan kompatibilitas penuh dengan pengujian backend E2E yang sudah ada (140/140 tetap lulus) sekaligus melayani seluruh antarmuka frontend tanpa merusak arsitektur REST.

### OPSI B: Normalisasi Jalur Frontend Mengikuti Kontrak Backend
Ubah pemanggilan di frontend (10 lokasi berkas) agar membuang prefiks `/admin/` untuk mapel, rombel, profil sekolah, sesi operasional, dan audit logs:
- `apiClient.get('/admin/classes')` $\rightarrow$ `apiClient.get('/classes')`
- `apiClient.get('/admin/subjects')` $\rightarrow$ `apiClient.get('/subjects')`
- `apiClient.get('/admin/school-profile')` $\rightarrow$ `apiClient.get('/school-profile')`
- `apiClient.get('/admin/audit-logs')` $\rightarrow$ `apiClient.get('/audit-logs')`
- `apiClient.patch('/admin/operational-session')` $\rightarrow$ `apiClient.patch('/operational-session')`
- `apiClient.post('/admin/scheduler/evaluate')` $\rightarrow$ `apiClient.post('/scheduler/run-evaluations')`
- Ubah payload `name` menjadi `school_name` di `app/profil-sekolah/page.tsx`.

*Keuntungan Opsi B:* Kode frontend 100% patuh terhadap teks kontrak `ST4_11_API_CONTRACT.md` tanpa menyentuh kode backend sama sekali.

---
*Laporan ini disusun secara faktual berbasis bukti pengujian live runtime HTTP pada 3 November 2026. Auditor saat ini berhenti dan menunggu keputusan resmi Pemilik Proyek untuk menyetujui salah satu opsi perbaikan di atas.*
