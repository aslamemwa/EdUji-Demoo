# DOKUMEN KONTRAK API RESMI — WEB PORTAL ADMIN (ST4-11)

> **Dokumen Identifikasi:** `docs/architecture/ST4_11_API_CONTRACT.md`  
> **Status:** LOCKED & DEFINITIF (Acuan Kontrak Antarmuka Frontend Next.js)  
> **Tanggal Rilis:** 3 November 2026  
> **Target Konsumen:** Frontend Web Portal Admin (`ST4-11`)  
> **Basis Implementasi Backend:** Stage 4 Fase B (`ST4-04`, `ST4-05`, `ST4-07`, `ST4-10`)  
> **Total Endpoint Terdaftar:** 34 Endpoint Fungsional Admin + 1 Health Probe System (Total 35 Endpoint)

---

## DAFTAR ISI

1. [Ketentuan Umum & Arsitektur Jaringan](#1-ketentuan-umum--arsitektur-jaringan)
2. [Format Envelope & Penanganan Galat](#2-format-envelope--penanganan-galat)
3. [Manajemen Sesi, JWT, dan Cookie Refresh](#3-manajemen-sesi-jwt-dan-cookie-refresh)
4. [Zona Waktu, Formatting Tanggal, dan Lokalisasi](#4-zona-waktu-formatting-tanggal-dan-lokalisasi)
5. [Spesifikasi Rinci 34 Endpoint Fungsional Admin + 1 Health Probe System (Total 35 Endpoint)](#5-spesifikasi-rinci-34-endpoint-fungsional-admin--1-health-probe-system-total-35-endpoint)
   - [5.1 Modul Autentikasi & Sesi Pengguna Staf (`/auth`)](#51-modul-autentikasi--sesi-pengguna-staf-auth)
   - [5.2 Modul Profil Sekolah / Lembaga (`/school-profile`)](#52-modul-profil-sekolah--lembaga-school-profile)
   - [5.3 Modul Manajemen Rombel Kelas (`/classes`)](#53-modul-manajemen-rombel-kelas-classes)
   - [5.4 Modul Manajemen Mata Pelajaran (`/subjects`)](#54-modul-manajemen-mata-pelajaran-subjects)
   - [5.5 Modul Manajemen Pengguna Staf Guru & Admin (`/admin/users`)](#55-modul-manajemen-pengguna-staf-guru--admin-adminusers)
   - [5.6 Modul Manajemen Roster Siswa (`/admin/students`)](#56-modul-manajemen-roster-siswa-adminstudents)
   - [5.7 Modul Pengaturan Sesi Operasional & Scheduler (`/operational-session`, `/scheduler`)](#57-modul-pengaturan-sesi-operasional--scheduler-operational-session-scheduler)
   - [5.8 Modul Log Audit & Keamanan Sistem (`/audit-logs`, `/security-events`)](#58-modul-log-audit--keamanan-sistem-audit-logs-security-events)
   - [5.9 Endpoint Probe Kesehatan Sistem (`/health`)](#59-endpoint-probe-kesehatan-sistem-health)
   - [5.10 Modul Kontrol Akses Ujian Per Kelas (`/exam-access`, `/exams`)](#510-modul-kontrol-akses-ujian-per-kelas-exam-access-exams)
6. [Keterbatasan Fitur & Hal yang Belum Terdefinisi](#6-keterbatasan-fitur--hal-yang-belum-terdefinisi)

---

## 1. KETENTUAN UMUM & ARSITEKTUR JARINGAN

### 1.1 Base URL dan Prefix API
- **Prefix Wajib:** Seluruh endpoint REST API diakses melalui path `/api/v1/`.
- **Rute Tanpa Prefix:** Permintaan HTTP tanpa prefix `/api/v1/` akan ditolak dengan `404 Not Found`.
- **URL Pengembangan Lokal:** `http://localhost:3000/api/v1` (Backend NestJS).

### 1.2 Konfigurasi CORS, Credentials, dan Kebijakan Cookie

#### A. Konfigurasi Origin & Header Server:
- **Variabel Lingkungan Backend:** `CORS_ORIGIN` pada `backend/.env`.
- **Daftar Origin yang Diizinkan:**
  - *Lingkungan Development:* `http://localhost:3000` (Frontend Next.js port default), `http://localhost:3001` (Next.js secondary/dev port), `http://127.0.0.1:3000`.
  - *Lingkungan Production:* Subdomain resmi sekolah (misal `https://admin.eduji.id`, `https://ujian.sdit-alfarih.sch.id`).
- **Header CORS yang Dikirimkan Backend:**
  - `Access-Control-Allow-Origin: <origin>` — Wajib mencocokkan origin pemanggil secara spesifik (tidak boleh wildcard `*` ketika kredensial aktif).
  - `Access-Control-Allow-Credentials: true` — Wajib bernilai `true` agar browser mengizinkan pertukaran header cookie HttpOnly.
  - `Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS`.
  - `Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With`.

#### B. Perilaku Cookie `SameSite=Lax` & Solusi Arsitektur:
- Cookie `refresh_token` diterbitkan dengan atribut `SameSite=Lax`.
- **Batasan Browser:** Pada request AJAX/Fetch lintas origin (*cross-site*), browser modern **TIDAK MENGIRIMKAN** cookie berstatus `SameSite=Lax` pada pemanggilan asinkronus (POST), kecuali permintaan terjadi pada origin yang sama (*same-site*).
- **Strategi Koneksi Frontend-Backend:**
  1. **Pada Mode Pengembangan (Development):**  
     Konfigurasikan fitur *Rewrites* bawaan Next.js pada file `next.config.js`:
     ```javascript
     // next.config.js
     module.exports = {
       async rewrites() {
         return [
           {
             source: '/api/v1/:path*',
             destination: 'http://localhost:3000/api/v1/:path*', // URL Backend NestJS
           },
         ];
       },
     };
     ```
     Dengan rewrites ini, browser mengirim request ke `http://localhost:3000/api/v1/...` (bersifat *same-origin* bagi klien), sehingga browser selalu mengirimkan cookie HttpOnly `refresh_token` tanpa hambatan cross-origin.
  2. **Pada Mode Produksi (Production):**  
     Gunakan reverse proxy (Nginx atau Cloudflare) yang melayani frontend dan backend di bawah satu domain yang sama (misalnya `https://eduji.sdit-alfarih.sch.id/` untuk frontend dan `/api/v1/` untuk API backend).

---

## 2. FORMAT ENVELOPE & PENANGANAN GALAT

### 2.1 Success Envelope (Respons Sukses)
Seluruh respons sukses HTTP 2xx (kecuali `/health`) dibungkus dalam envelope JSON konsisten:

#### A. Format Objek Tunggal / Mutasi:
```json
{
  "success": true,
  "data": {
    "id": "c1a2b3c4-0000-0000-0000-000000000001",
    "name": "3A"
  },
  "message": "Kelas berhasil dibuat."
}
```

#### B. Format Daftar Tanpa Paginasi:
```json
{
  "success": true,
  "data": [
    { "id": "uuid-1", "name": "3A" },
    { "id": "uuid-2", "name": "3B" }
  ]
}
```

#### C. Format Daftar Berpaginasi (`/audit-logs`, `/security-events`):
```json
{
  "success": true,
  "data": [ ... ],
  "meta": {
    "total": 45,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  }
}
```

#### D. Format Khusus Impor Massal Siswa (`POST /api/v1/admin/students/bulk`):
> [!IMPORTANT]
> **PERHATIAN UNTUK PENGEMBANG FRONTEND:**  
> Properti `count` berada pada **tingkat atas respons** (*top-level property*), sejajar dengan `data` dan `message`.  
> Frontend membaca `response.count`, **BUKAN** `response.data.count`.
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": "student-uuid-1",
      "student_id": "STD-2026-3A27",
      "full_name": "Khadijah Azzahra",
      "normalized_name": "khadijah azzahra"
    },
    {
      "id": "student-uuid-2",
      "student_id": "STD-2026-3A28",
      "full_name": "Fatimah Azzahra",
      "normalized_name": "fatimah azzahra"
    }
  ],
  "message": "2 siswa berhasil ditambahkan."
}
```

### 2.2 Error Envelope (Respons Galat)
> [!IMPORTANT]
> **PERHATIAN UNTUK PENGEMBANG FRONTEND:**  
> Backend NestJS mengembalikan format galat standar tanpa atribut `{ success: false }`. Frontend dilarang bergantung pada pengecekan `if (!res.success)`, melainkan harus memeriksa kode status HTTP `res.ok === false` atau menangkap HTTP error status code $\ge 400$.

#### A. Format Galat Domain / Otorisasi / Sistem (HTTP 401, 403, 404, 409):
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```
*Catatan:* Pada beberapa galat bisnis, properti `message` berisi kode konstan string spesifik seperti:
- `"CLASS_NOT_EMPTY"` (400 saat menghapus kelas yang masih memiliki siswa)
- `"SUBJECT_IN_USE"` (400 saat menghapus mapel yang sudah memiliki butir soal)
- `"TOKEN_REVOKED"` (401 saat access token sudah di-revoke akibat logout atau perubahan token_version)
- `"INVALID_CREDENTIALS"` (401 saat username/password salah)
- `"REFRESH_TOKEN_REQUIRED"` (401 saat endpoint refresh dipanggil tanpa cookie)

#### B. Format Galat Validasi Formulir (HTTP 400 dari class-validator):
```json
{
  "statusCode": 400,
  "message": [
    "student_id must match regex",
    "full_name should not be empty"
  ],
  "error": "Bad Request"
}
```
*Ketentuan Frontend:* API Client helper wajib memiliki parser error yang mampu menerima `message: string | string[]`. Jika berupa array, tampilkan gabungan string atau petakan ke field input formulir masing-masing.

---

## 3. MANAJEMEN SESI, JWT, DAN COOKIE REFRESH

```
+------------------+         POST /auth/login         +------------------+
|                  | -------------------------------> |                  |
|                  | <------------------------------- |                  |
|                  |    200 OK + access_token (body)  |                  |
|                  |    + Set-Cookie: refresh_token   |                  |
|                  |      (HttpOnly, path=/auth)      |                  |
|     Next.js      |                                  |   NestJS API     |
|   Admin Client   |         GET /classes             |    Backend       |
|                  | -------------------------------> |                  |
|                  |    Authorization: Bearer <token> |                  |
|                  |                                  |                  |
|                  |     401 Unauthorized (Expired)   |                  |
|                  | <------------------------------- |                  |
|                  |                                  |                  |
|                  |         POST /auth/refresh       |                  |
|                  | -------------------------------> |                  |
|                  |   Cookie: refresh_token otomatis |                  |
|                  |                                  |                  |
|                  |    200 OK + new access_token     |                  |
|                  | <------------------------------- |                  |
+------------------+                                  +------------------+
```

### 3.1 Access Token JWT
- **Penyimpanan:** Disimpan di dalam state aplikasi React (Zustand / React Context / Memory). **Dilarang keras menyimpan access token di localStorage** untuk mencegah serangan XSS.
- **Header Pengiriman:** `Authorization: Bearer <access_token>`
- **Masa Aktif:** 15 menit (`900 detik`).
- **Payload JWT:**
  ```json
  {
    "sub": "user-uuid-string",
    "username": "admin",
    "role": "ADMIN",
    "token_version": 1,
    "iat": 1730600000,
    "exp": 1730600900
  }
  ```

### 3.2 Refresh Token HttpOnly Cookie
- **Nama Cookie:** `refresh_token`
- **Atribut Keamanan:**
  - `httpOnly: true` (JavaScript browser tidak dapat mengakses `document.cookie`).
  - `sameSite: 'lax'`
  - `secure: true` (pada production), `false` (pada development HTTP).
  - `path: '/api/v1/auth'` — **BATASAN KRITIS:** Browser **HANYA** mengirimkan cookie ini jika URL request diawali dengan `/api/v1/auth/` (yaitu `/api/v1/auth/refresh` dan `/api/v1/auth/logout`).
  - `maxAge: 604800000` (7 hari).

### 3.3 Penanganan Penyegaran Sesi Otomatis & Strategi Single-Flight Refresh

> [!WARNING]
> **PERHATIAN ARSITEKTUR NEXT.JS:**  
> Next.js Edge Middleware tidak dapat mengakses memori JavaScript browser (Zustand). Seluruh pengelolaan access token dan penanganan refresh sesi dikendalikan pada sisi klien (*Client-Side HTTP Interceptor & Auth Provider*) bersama guard backend.

Untuk menangani situasi ketika beberapa request konkuren menerima HTTP 401 secara bersamaan (misalnya saat pengguna membuka halaman Dashboard yang memicu pemanggilan siswa, rombel, dan staf sekaligus), API Client wajib mengimplementasikan pola **Single-Flight Refresh**:

```
Request 1 (GET /classes) ---------> [401 Expired] ---+
                                                      |--> Memicu SATU POST /auth/refresh
Request 2 (GET /students) --------> [401 Expired] ---+    (Request 2 & 3 menunggu promise yang sama)
                                                      |
Request 3 (GET /admin/users) -----> [401 Expired] ---+
                                                      |
[200 OK Token Baru Diterima] <------------------------+
  |
  +---> Retry Request 1 dengan token baru (200 OK)
  +---> Retry Request 2 dengan token baru (200 OK)
  +---> Retry Request 3 dengan token baru (200 OK)
```

#### Aturan Pelaksanaan Single-Flight Interceptor:
1. **Pemeriksaan Status Galat:** Tangkap seluruh respons berstatus `HTTP 401`.
2. **Pengecualian Rute:** Abaikan error 401 jika terjadi pada rute `/auth/login` (kredensial salah) atau `/auth/refresh` (cookie sesi kadaluarsa).
3. **Mekanisme Shared Promise:**
   - Gunakan variabel global pada modul client: `let refreshPromise: Promise<string> | null = null;`.
   - Jika request pertama mendeteksi 401 dan `refreshPromise === null`:
     - Buat panggilan tunggal: `refreshPromise = axios.post('/api/v1/auth/refresh', {}, { credentials: 'include' }).then(res => res.data.data.access_token);`.
   - Request konkuren lainnya yang menerima 401 pada saat bersamaan **wajib menunggu** penyelesaian `refreshPromise` tersebut.
4. **Batas Pengulangan (*Max 1 Retry Per Request*):**
   - Setiap konfigurasi request asli disematkan penanda `config._retry = true`.
   - Jika request yang gagal sudah memiliki penanda `_retry === true`, **DILARANG ME-RETRY ULANG** untuk mencegah siklus rekursi tak terbatas (*infinite loop*).
5. **Penanganan Keberhasilan:**
   - Setelah `refreshPromise` menghasilkan access token baru, simpan token ke store memori aplikasi klien.
   - Perbarui header `Authorization: Bearer <new_token>` pada setiap request yang tertunda, lalu jalankan kembali request tersebut.
6. **Penanganan Kegagalan Total:**
   - Jika `refreshPromise` ditolak (galat 401 `REFRESH_TOKEN_REQUIRED` atau server error):
     - Bersihkan seluruh state otentikasi di memori klien (`user = null`, `accessToken = null`).
     - Batalkan seluruh request antrean dengan pesan penolakan sesi.
     - Arahkan pengguna seketika ke halaman `/login`.
7. **Pembersihan State Interceptor:**  
   Pada blok `finally`, kosongkan referensi `refreshPromise = null`.

---

## 4. ZONA WAKTU, FORMATTING TANGGAL, DAN LOKALISASI

### 4.1 Standar Stempel Waktu Backend
- Seluruh kolom tanggal/waktu di PostgreSQL (`created_at`, `updated_at`, `occurred_at`) bertipe `TIMESTAMPTZ`.
- API serialisasi mengembalikan string format **ISO 8601 UTC** berakhiran `Z`, contoh:  
  `"2026-11-03T01:15:00.000Z"`
- Waktu penguncian operasional (`lock_time`) berformat string 24-jam: `"16:00:00"`.

### 4.2 Aturan Konversi UI Frontend
- Sekolah SDIT Al-Farih beroperasi pada zona waktu **Asia/Makassar (WITA, UTC+8)**.
- **Aturan:** Frontend **TIDAK BOLEH** langsung memformat tanggal menggunakan timezone lokal bawaan perangkat pengguna tanpa parameter zona waktu (misalnya browser di Jakarta UTC+7 atau Tokyo UTC+9).
- **Implementasi:** Gunakan helper formatting terpusat berbasis library seperti `date-fns-tz` atau `dayjs` dengan parameter baku `'Asia/Makassar'` sehingga jam operasional, audit log, dan insiden keamanan selalu tampil dalam waktu WITA yang valid.

---

## 5. SPESIFIKASI RINCI 34 ENDPOINT FUNGSIONAL ADMIN + 1 HEALTH PROBE SYSTEM (TOTAL 35 ENDPOINT)

### 5.1 Modul Autentikasi & Sesi Pengguna Staf (`/auth`)

#### 1. `POST /api/v1/auth/login`
- **Tujuan:** Autentikasi staf (Admin/Guru) menggunakan username/email dan password.
- **Otorisasi:** Publik.
- **Request Body:**
  ```json
  {
    "username": "admin",
    "password": "AdminEduJi2026!"
  }
  ```
  *(Catatan: Field username dapat menggunakan `username`, `usernameOrEmail`, atau `identifier`).*
- **Respons Sukses (HTTP 200 OK):**
  - Set-Cookie: `refresh_token=...; Path=/api/v1/auth; HttpOnly; SameSite=Lax`
  ```json
  {
    "success": true,
    "data": {
      "access_token": "eyJhbGciOi...",
      "expires_in": 900,
      "user": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "username": "admin",
        "email": "admin@eduji.id",
        "full_name": "Administrator EdUji",
        "role": "ADMIN",
        "must_change_password": false
      }
    }
  }
  ```
- **Respons Galat:**
  - `401 Unauthorized`: `{ "statusCode": 401, "message": "INVALID_CREDENTIALS", "error": "Unauthorized" }`

#### 2. `POST /api/v1/auth/refresh`
- **Tujuan:** Memperbarui access token yang telah kadaluarsa menggunakan cookie refresh.
- **Otorisasi:** Publik (memerlukan cookie `refresh_token` valid).
- **Request Body:** Kosong (`{}`).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "access_token": "eyJhbGciOi...",
      "expires_in": 900
    }
  }
  ```
- **Respons Galat:**
  - `401 Unauthorized`: `{ "statusCode": 401, "message": "REFRESH_TOKEN_REQUIRED", "error": "Unauthorized" }`

#### 3. `POST /api/v1/auth/logout`
- **Tujuan:** Mengakhiri sesi pengguna, menaikkan `token_version` (revokasi instan D-52), dan menghapus cookie.
- **Otorisasi:** `@UseGuards(JwtAuthGuard)` (Staf aktif).
- **Request Body:** Kosong (`{}`).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "message": "Sesi berhasil diakhiri."
  }
  ```

#### 4. `GET /api/v1/auth/me`
- **Tujuan:** Mengambil data profil pengguna yang sedang login.
- **Otorisasi:** `@UseGuards(JwtAuthGuard)`.
- **Query / Body:** Kosong.
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "username": "admin",
      "email": "admin@eduji.id",
      "full_name": "Administrator EdUji",
      "role": "ADMIN",
      "is_active": true,
      "must_change_password": false,
      "created_at": "2026-11-01T00:00:00.000Z"
    }
  }
  ```

---

### 5.2 Modul Profil Sekolah / Lembaga (`/school-profile`)

#### 5. `GET /api/v1/school-profile`
- **Tujuan:** Mengambil informasi lembaga sekolah singleton (ID = 1).
- **Otorisasi:** Publik (tidak memerlukan token; untuk splash screen & header branding).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "school-profile-uuid",
      "school_name": "SDIT Al-Farih",
      "timezone": "Asia/Makassar",
      "logo_path": "/assets/logo.png",
      "created_at": "2026-11-01T00:00:00.000Z",
      "updated_at": "2026-11-01T00:00:00.000Z",
      "updated_by": null
    }
  }
  ```

#### 6. `PATCH /api/v1/school-profile`
- **Tujuan:** Memperbarui nama sekolah, zona waktu, atau URI logo sekolah.
- **Otorisasi:** `@UseGuards(JwtAuthGuard, RolesGuard)` dengan `@Roles('ADMIN')`.
- **Request Body:**
  ```json
  {
    "school_name": "SDIT Al-Farih Unggulan",
    "timezone": "Asia/Makassar",
    "logo_path": "/uploads/logo.png"
  }
  ```
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "school-profile-uuid",
      "school_name": "SDIT Al-Farih Unggulan",
      "timezone": "Asia/Makassar",
      "logo_path": "/uploads/logo.png",
      "updated_by": "admin-uuid"
    },
    "message": "Profil sekolah berhasil diperbarui."
  }
  ```

---

### 5.3 Modul Manajemen Rombel Kelas (`/classes`)

#### 7. `GET /api/v1/classes`
- **Tujuan:** Mengambil daftar seluruh rombel kelas beserta agregasi jumlah siswa terdaftar.
- **Otorisasi:** `@UseGuards(JwtAuthGuard)` (Admin atau Guru).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "c1a2b3c4-0000-0000-0000-000000000001",
        "name": "3A",
        "grade_level": 3,
        "student_count": 25,
        "created_at": "2026-11-01T00:00:00.000Z"
      }
    ]
  }
  ```

#### 8. `GET /api/v1/classes/:id`
- **Tujuan:** Mengambil rincian rombel kelas lengkap beserta daftar siswa di dalamnya.
- **Otorisasi:** `@UseGuards(JwtAuthGuard)`.
- **Param:** `:id` (UUID kelas).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "c1a2b3c4-0000-0000-0000-000000000001",
      "name": "3A",
      "grade_level": 3,
      "students": [
        {
          "id": "student-uuid-1",
          "student_id": "STD-2026-3A01",
          "full_name": "Ahmad Fadhil",
          "normalized_name": "ahmad fadhil",
          "is_active": true
        }
      ]
    }
  }
  ```

#### 9. `POST /api/v1/classes`
- **Tujuan:** Membuat rombel kelas baru.
- **Otorisasi:** `@UseGuards(JwtAuthGuard, RolesGuard)` dengan `@Roles('ADMIN')`.
- **Request Body:**
  ```json
  {
    "name": "1A",
    "grade_level": 1
  }
  ```
  *(Validasi: `name` string max 20, `grade_level` integer 1-6).*
- **Respons Sukses (HTTP 201 Created):**
  ```json
  {
    "success": true,
    "data": {
      "id": "new-class-uuid",
      "name": "1A",
      "grade_level": 1
    },
    "message": "Kelas berhasil dibuat."
  }
  ```
- **Respons Galat:**
  - `400 Bad Request`: `grade_level` di luar 1-6.
  - `409 Conflict`: Nama kelas sudah digunakan.

#### 10. `PATCH /api/v1/classes/:id`
- **Tujuan:** Mengubah nama atau tingkat kelas rombel.
- **Otorisasi:** `@Roles('ADMIN')`.
- **Param:** `:id` (UUID kelas).
- **Request Body:**
  ```json
  {
    "name": "1A Unggulan",
    "grade_level": 1
  }
  ```
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "class-uuid",
      "name": "1A Unggulan",
      "grade_level": 1
    },
    "message": "Kelas berhasil diperbarui."
  }
  ```

#### 11. `DELETE /api/v1/classes/:id`
- **Tujuan:** Menghapus rombel kelas (hanya boleh jika kosong).
- **Otorisasi:** `@Roles('ADMIN')`.
- **Param:** `:id` (UUID kelas).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "message": "Kelas berhasil dihapus."
  }
  ```
- **Respons Galat:**
  - `400 Bad Request`: `{ "statusCode": 400, "message": "CLASS_NOT_EMPTY", "error": "Bad Request" }`

---

### 5.4 Modul Manajemen Mata Pelajaran (`/subjects`)

#### 12. `GET /api/v1/subjects`
- **Tujuan:** Mengambil daftar seluruh mata pelajaran.
- **Otorisasi:** `@UseGuards(JwtAuthGuard)` (Admin atau Guru).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "sub-uuid-1",
        "name": "Matematika",
        "is_active": true,
        "created_at": "2026-11-01T00:00:00.000Z"
      }
    ]
  }
  ```

#### 13. `POST /api/v1/subjects`
- **Tujuan:** Mendaftarkan mata pelajaran baru.
- **Otorisasi:** `@Roles('ADMIN')`.
- **Request Body:**
  ```json
  {
    "name": "Bahasa Arab",
    "is_active": true
  }
  ```
- **Respons Sukses (HTTP 201 Created):**
  ```json
  {
    "success": true,
    "data": {
      "id": "new-sub-uuid",
      "name": "Bahasa Arab",
      "is_active": true
    },
    "message": "Mata pelajaran berhasil dibuat."
  }
  ```
- **Respons Galat:** `409 Conflict` jika nama mapel sudah ada.

#### 14. `PATCH /api/v1/subjects/:id`
- **Tujuan:** Mengubah nama mapel atau status aktif mapel.
- **Otorisasi:** `@Roles('ADMIN')`.
- **Param:** `:id` (UUID mapel).
- **Request Body:**
  ```json
  {
    "name": "Bahasa Arab Dasar",
    "is_active": true
  }
  ```
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "sub-uuid",
      "name": "Bahasa Arab Dasar",
      "is_active": true
    },
    "message": "Mata pelajaran berhasil diperbarui."
  }
  ```

#### 15. `DELETE /api/v1/subjects/:id`
- **Tujuan:** Menghapus mata pelajaran (hanya jika tidak memiliki butir soal terkait).
- **Otorisasi:** `@Roles('ADMIN')`.
- **Param:** `:id` (UUID mapel).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "message": "Mata pelajaran berhasil dihapus."
  }
  ```
- **Respons Galat:**
  - `400 Bad Request`: `{ "statusCode": 400, "message": "SUBJECT_IN_USE", "error": "Bad Request" }`

---

### 5.5 Modul Manajemen Pengguna Staf Guru & Admin (`/admin/users`)

#### 16. `GET /api/v1/admin/users`
- **Tujuan:** Mengambil daftar seluruh staf sekolah (Admin dan Guru).
- **Otorisasi:** `@Roles('ADMIN')` (Guru ditolak 403 Forbidden).
- **Query:** Tidak ada query paginasi bawaan (mengembalikan array terurut `created_at DESC`).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "user-uuid-1",
        "username": "guru_matematika",
        "email": "guru_mtk@eduji.id",
        "full_name": "Ustadz Ahmad, S.Pd.",
        "role": "TEACHER",
        "is_active": true,
        "must_change_password": false,
        "token_version": 1,
        "last_login_at": "2026-11-02T10:00:00.000Z",
        "created_at": "2026-11-01T00:00:00.000Z"
      }
    ]
  }
  ```
  *(Catatan Keamanan: Kolom `password_hash` dieliminasi dari kueri SQL dan tidak pernah diekspos).*

#### 17. `POST /api/v1/admin/users`
- **Tujuan:** Mendaftarkan akun Guru baru oleh Admin (`role: 'TEACHER'` per D-67; sekolah hanya memiliki 1 Admin sehingga pembuatan Admin lain ditiadakan).
- **Otorisasi:** `@Roles('ADMIN')`.
- **Request Body:**
  ```json
  {
    "username": "guru_ipa",
    "email": "guru_ipa@eduji.id",
    "full_name": "Ustadzah Fatimah, S.Si.",
    "role": "TEACHER",
    "password": "PasswordAwal2026!"
  }
  ```
  *(Catatan Kebijakan D-67 & D-68: Form UI khusus `role: 'TEACHER'`. Kredensial awal diberikan oleh Admin dan guru tidak diwajibkan ganti sandi pada login pertama).*
- **Respons Sukses (HTTP 201 Created):**
  ```json
  {
    "success": true,
    "data": {
      "id": "new-user-uuid",
      "username": "guru_ipa",
      "email": "guru_ipa@eduji.id",
      "full_name": "Ustadzah Fatimah, S.Si.",
      "role": "TEACHER",
      "is_active": true,
      "must_change_password": true,
      "token_version": 1
    },
    "message": "Pengguna staf berhasil dibuat."
  }
  ```
- **Respons Galat:** 
  - `400 Bad Request`: Jika `role` bernilai `'ADMIN'` (penolakan mutlak kebijakan Admin tunggal D-67) atau data tidak valid.
  - `409 Conflict`: Jika username atau email sudah digunakan.

#### 18. `PATCH /api/v1/admin/users/:id`
- **Tujuan:** Memperbarui data pengguna atau menonaktifkan pengguna (`is_active: false`). Pengubahan peran menjadi `ADMIN` dilarang mutlak (D-67).
- **Otorisasi:** `@Roles('ADMIN')`.
- **Param:** `:id` (UUID pengguna).
- **Request Body:**
  ```json
  {
    "full_name": "Ustadzah Fatimah Azzahra, S.Si.",
    "role": "TEACHER",
    "is_active": false
  }
  ```
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "user-uuid",
      "username": "guru_ipa",
      "full_name": "Ustadzah Fatimah Azzahra, S.Si.",
      "role": "TEACHER",
      "is_active": false,
      "token_version": 2
    },
    "message": "Data pengguna staf berhasil diperbarui."
  }
  ```
- **Respons Galat:**
  - `400 Bad Request`: Jika mencoba mengubah `role` menjadi `'ADMIN'` (D-67).
  - `404 Not Found`: Jika ID pengguna tidak ditemukan.
  *(Perilaku D-52: Mengubah `is_active = false` otomatis menaikkan `token_version` sehingga seluruh sesi aktif pengguna langsung revoked).*

---

### 5.6 Modul Manajemen Roster Siswa (`/admin/students`)

#### 19. `GET /api/v1/admin/students`
- **Tujuan:** Mengambil daftar siswa terdaftar dengan filter rombel dan pencarian nama/ID.
- **Otorisasi:** `@UseGuards(JwtAuthGuard)` (Admin dan Guru).
- **Query Parameters:**
  - `class_group_id` *(opsional, UUID)*: Filter berdasarkan rombel kelas.
  - `search` *(opsional, string)*: Pencarian nama lengkap atau student_id.
  - `include_inactive` *(opsional, string `'true'` | `'1'`)*: Menampilkan siswa yang dinonaktifkan (default: hanya siswa aktif).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "student-uuid-1",
        "student_id": "STD-2026-3A01",
        "class_group_id": "class-3a-uuid",
        "class_name": "3A",
        "full_name": "Ahmad Fadhil",
        "normalized_name": "ahmad fadhil",
        "is_active": true,
        "created_at": "2026-11-01T00:00:00.000Z"
      }
    ]
  }
  ```

#### 20. `POST /api/v1/admin/students`
- **Tujuan:** Mendaftarkan satu siswa baru ke rombel kelas sesuai asas keputusan **D-58** (SATU ID Permanen Siswa SD).
- **Otorisasi:** `@Roles('ADMIN')`.
- **Alur Antarmuka & DTO (D-58 & Prototype W19 L848):**
  - Pada formulir antarmuka, Admin memilih rombel kelas, menginput nama lengkap siswa, dan memasukkan/menetapkan SATU ID Permanen Siswa (`student_id` / NIS resmi, misal `SD-1009`, `1024`, dsb.).
  - Sesuai D-58 dan Prototype W19 L848, siswa SD tidak membuat akun atau ID sendiri. Untuk sekolah yang belum memiliki penomoran mandiri, antarmuka menyediakan tombol bantuan opsional (*"Buat Format Standar"*) yang dapat mengisi kolom NIS secara instan, namun kolom `student_id` tetap terbuka untuk diedit oleh Admin.
  - Backend memvalidasi `CreateStudentDto` (`student_id: string NOT NULL`) dan otomatis mengkalkulasi `normalized_name` untuk toleransi pencarian.
- **Request Body:**
  ```json
  {
    "student_id": "STD-2026-3A26",
    "class_group_id": "class-3a-uuid",
    "full_name": "   Muhammad   Husain   Ali   "
  }
  ```
- **Respons Sukses (HTTP 201 Created):**
  ```json
  {
    "success": true,
    "data": {
      "id": "new-student-uuid",
      "student_id": "STD-2026-3A26",
      "class_group_id": "class-3a-uuid",
      "full_name": "Muhammad   Husain   Ali",
      "normalized_name": "muhammad husain ali",
      "is_active": true
    },
    "message": "Siswa berhasil ditambahkan."
  }
  ```
  *(Frontend menampilkan modal sukses yang menonjolkan kode `student_id` yang dibangkitkan sistem bersama tombol "Salin Kode" agar Admin dapat mencatatnya).*
- **Respons Galat:** `409 Conflict` jika `student_id` sudah ada.

#### 21. `POST /api/v1/admin/students/bulk`
- **Tujuan:** Mengimpor banyak siswa sekaligus secara atomik dalam satu transaksi basis data.
- **Otorisasi:** `@Roles('ADMIN')`.
- **Alur Antarmuka & DTO (D-58):**
  - Admin memilih rombel kelas dan mengunggah/memasukkan daftar nama siswa.
  - Modul impor klien secara otomatis membangkitkan `student_id` unik berurutan untuk setiap baris nama siswa.
- **Request Body:**
  ```json
  {
    "class_group_id": "class-3a-uuid",
    "students": [
      { "student_id": "STD-2026-3A27", "full_name": "Khadijah Azzahra" },
      { "student_id": "STD-2026-3A28", "full_name": "Fatimah Azzahra" }
    ]
  }
  ```
- **Respons Sukses (HTTP 201 Created):**
  > [!IMPORTANT]
  > **STRUKTUR RESPON TINGKAT ATAS:**  
  > Properti `count` berada di tingkat atas objek respons (`response.count`), sejajar dengan `data` dan `message`.
  ```json
  {
    "success": true,
    "count": 2,
    "data": [
      {
        "id": "uuid-1",
        "student_id": "STD-2026-3A27",
        "full_name": "Khadijah Azzahra",
        "normalized_name": "khadijah azzahra"
      },
      {
        "id": "uuid-2",
        "student_id": "STD-2026-3A28",
        "full_name": "Fatimah Azzahra",
        "normalized_name": "fatimah azzahra"
      }
    ],
    "message": "2 siswa berhasil ditambahkan."
  }
  ```

#### 22. `PATCH /api/v1/admin/students/:id`
- **Tujuan:** Memperbarui nama siswa, memindahkan rombel kelas, atau mengubah status aktif.
- **Otorisasi:** `@Roles('ADMIN')`.
- **Param:** `:id` (UUID siswa).
- **Request Body:**
  ```json
  {
    "full_name": "Muhammad Husain Ali Pratama",
    "class_group_id": "class-3b-uuid",
    "is_active": true
  }
  ```
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "student-uuid",
      "student_id": "STD-2026-3A26",
      "class_group_id": "class-3b-uuid",
      "full_name": "Muhammad Husain Ali Pratama",
      "normalized_name": "muhammad husain ali pratama",
      "is_active": true,
      "updated_at": "2026-11-03T02:00:00.000Z"
    },
    "message": "Data siswa berhasil diperbarui."
  }
  ```
- **Batasan UI & Integritas Referensial D-62:**
  - **Siswa dengan Riwayat Ujian ($\ge 1$ attempt):** Dropdown rombel kelas pada modal antarmuka **DIKUNCI / NONAKTIF (DISABLED)**. Backend PostgreSQL memiliki constraint kunci asing komposit `fk_exam_attempts_student_class (student_id, class_group_id)` yang secara ketat menolak mutasi kelas siswa berriwayat ujian demi menjaga keabsahan arsip ujian lampau.
  - **Siswa Tanpa Riwayat Ujian (0 attempt):** Pemindahan rombel kelas bebas dilakukan oleh Admin.
  - Pembaruan nama (`full_name`) dan status keaktifan (`is_active`) selalu diizinkan untuk seluruh siswa.

#### 23. `DELETE /api/v1/admin/students/:id`
- **Tujuan:** Menghapus data siswa secara bersyarat sesuai aturan **D-62**:
  - Jika 0 riwayat ujian: **HARD DELETE** (dihapus permanen dari DB).
  - Jika memiliki riwayat ujian: **SOFT DELETE** (`is_active = FALSE`, `deactivated_at = NOW()`).
- **Otorisasi:** `@Roles('ADMIN')`.
- **Param:** `:id` (UUID siswa).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "action": "DELETED",
    "message": "Data siswa berhasil dihapus permanen (0 riwayat pengerjaan)."
  }
  ```
  *Atau (jika memiliki riwayat ujian):*
  ```json
  {
    "success": true,
    "action": "DEACTIVATED",
    "message": "Siswa memiliki riwayat pengerjaan ujian. Akun dinonaktifkan secara aman (D-62) tanpa menghapus data historis."
  }
  ```

---

### 5.7 Modul Pengaturan Sesi Operasional & Scheduler (`/operational-session`, `/scheduler`)

#### 24. `GET /api/v1/operational-session`
- **Tujuan:** Mengambil status sesi operasional harian dan batas jam penguncian ujian.
- **Otorisasi:** Publik / Staf.
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "session-uuid",
      "lock_time": "16:00:00",
      "is_manually_closed": false,
      "is_open": true,
      "updated_at": "2026-11-01T00:00:00.000Z"
    }
  }
  ```

#### 25. `PATCH /api/v1/operational-session`
- **Tujuan:** Mengubah jam batas penguncian operasional atau melakukan penutupan darurat sesi.
- **Otorisasi:** `@Roles('ADMIN')`.
- **Request Body:**
  ```json
  {
    "lock_time": "17:00:00",
    "is_manually_closed": false
  }
  ```
  *(Validasi: `lock_time` harus berformat `HH:mm:ss` atau `HH:mm`).*
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "session-uuid",
      "lock_time": "17:00:00",
      "is_manually_closed": false,
      "updated_by": "admin-uuid"
    },
    "message": "Sesi operasional sekolah berhasil diperbarui."
  }
  ```

#### 35. `POST /api/v1/scheduler/run-evaluations`
- **Tujuan:** Admin memicu eksekusi manual evaluasi jadwal operasional ujian (buka/tutup otomatis per rombel kelas) secara instan tanpa menunggu giliran siklus cron worker latar belakang.
- **Otorisasi:** `@UseGuards(JwtAuthGuard, RolesGuard)` dengan `@Roles('ADMIN')` (Guru ditolak 403 Forbidden).
- **Header Wajib:** `Authorization: Bearer <access_token>`, `Content-Type: application/json`.
- **Request Body:** `{}` (Kosong).
- **Kode Status HTTP:**
  - `200 OK` — Evaluasi terjadwal berhasil dieksekusi.
  - `401 Unauthorized` — Token tidak ada atau kedaluwarsa.
  - `403 Forbidden` — Peran bukan ADMIN.
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "message": "Evaluasi terjadwal berhasil dieksekusi.",
    "data": {
      "actions_evaluated": 2,
      "opened_accesses": 1,
      "closed_accesses": 1
    }
  }
  ```

---

### 5.8 Modul Log Audit & Keamanan Sistem (`/audit-logs`, `/security-events`)

#### 26. `GET /api/v1/audit-logs`
- **Tujuan:** Menampilkan riwayat log audit mutasi administratif append-only (D-20).
- **Otorisasi:** `@Roles('ADMIN')` (Guru ditolak 403 Forbidden).
- **Query Parameters:**
  - `page` *(opsional, default: 1)*
  - `limit` *(opsional, default: 50, max: 100)*
  - `action` *(opsional, string)*: Filter tindakan (e.g., `'STUDENT_CREATED'`, `'SESSION_LOCKED'`).
  - `actor_user_id` *(opsional, UUID)*: Filter staf pelaksana.
  - `entity_type` *(opsional, string)*: Filter tipe entitas (e.g., `'students'`, `'users'`).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "audit-uuid-1",
        "actor_user_id": "admin-uuid",
        "actor_username": "admin",
        "action": "STUDENT_UPDATED",
        "entity_type": "students",
        "entity_id": "student-uuid",
        "reason": "Perubahan nama oleh Admin",
        "payload_before": { "full_name": "Ahmad" },
        "payload_after": { "full_name": "Ahmad Fadhil" },
        "ip_address": "127.0.0.1",
        "created_at": "2026-11-03T02:00:00.000Z"
      }
    ],
    "meta": {
      "total": 128,
      "page": 1,
      "limit": 50,
      "totalPages": 3
    }
  }
  ```

#### 27. `GET /api/v1/security-events`
- **Tujuan:** Memantau rekaman insiden anomali keamanan ujian siswa (perpindahan aplikasi, stale session).
- **Otorisasi:** `@Roles('ADMIN', 'TEACHER')`.
- **Query Parameters:**
  - `page` *(opsional, default: 1)*
  - `limit` *(opsional, default: 50)*
  - `event_type` *(opsional, string)*: Filter tipe insiden (e.g., `'APP_SWITCH_DETECTED'`, `'STALE_DEVICE_SESSION'`).
  - `student_id` *(opsional, UUID)*
  - `exam_attempt_id` *(opsional, UUID)*
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "event-uuid-1",
        "exam_attempt_id": "attempt-uuid",
        "student_id": "student-uuid",
        "student_name": "Muhammad Husain Ali",
        "event_type": "APP_SWITCH_DETECTED",
        "detail": "Aplikasi diminimize selama 4 detik",
        "occurred_at": "2026-11-03T02:15:00.000Z"
      }
    ],
    "meta": {
      "total": 12,
      "page": 1,
      "limit": 50,
      "totalPages": 1
    }
  }
  ```

---

### 5.9 Endpoint Probe Kesehatan Sistem (`/health`)

#### 28. `GET /api/v1/health`
- **Tujuan:** Memeriksa kesiapan aplikasi (*health / readiness probe*) dan konektivitas database fisik.
- **Otorisasi:** Publik.
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "status": "ok",
    "services": {
      "database": "connected"
    },
    "timestamp": "2026-11-03T01:46:38.000Z"
  }
  ```
  *(Catatan: Endpoint ini tidak dibungkus envelope `{ success: true, data }` untuk kepatuhan probe orkestrator standar).*

---

### 5.10 Modul Kontrol Akses Ujian Per Kelas (`/exam-access`, `/exams`)

Modul ini melayani halaman **Kontrol Akses Ujian (W11)** pada Portal Admin. Sesuai mandat `APP_FLOW.md` §3 dan keputusan `D-39`, `D-59`, Admin memegang wewenang penuh atas pembukaan, penutupan, penyelesaian permanen, dan override manual akses ujian per rombel kelas.

#### 29. `GET /api/v1/exams`
- **Tujuan:** Mengambil daftar wadah ujian untuk ditampilkan pada selector ujian atau tabel kontrol akses.
- **Otorisasi:** `@UseGuards(JwtAuthGuard, RolesGuard)` dengan `@Roles('ADMIN', 'TEACHER')`.
- **Query Parameter:**
  - `subject_id` *(opsional, UUID)*: Filter berdasarkan mata pelajaran.
  - `is_archived` *(opsional, boolean string)*: `false` (default) untuk ujian aktif, `true` untuk arsip.
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "exam-uuid-1",
        "title": "Penilaian Harian Matematika Pecahan",
        "subject_id": "subject-uuid",
        "subject_name": "Matematika",
        "created_by": "teacher-uuid",
        "creator_name": "Budi Santoso, S.Pd.",
        "duration_minutes": 60,
        "is_archived": false,
        "created_at": "2026-11-01T08:00:00.000Z"
      }
    ]
  }
  ```

#### 30. `GET /api/v1/exam-access`
- **Tujuan:** Mengambil daftar status akses kelas ujian (`ExamClassAccess`) dengan filter kelas atau ujian untuk merender tabel W11.
- **Otorisasi:** `@UseGuards(JwtAuthGuard, RolesGuard)` dengan `@Roles('ADMIN', 'TEACHER')`.
- **Query Parameter:**
  - `class_group_id` *(opsional, UUID)*: Filter rombel kelas (misal Kelas 3A).
  - `exam_id` *(opsional, UUID)*: Filter ujian spesifik.
  - `access_status` *(opsional, string)*: Filter status (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "access-uuid-1",
        "exam_id": "exam-uuid-1",
        "exam_title": "Penilaian Harian Matematika Pecahan",
        "subject_id": "subject-uuid",
        "subject_name": "Matematika",
        "class_group_id": "class-3a-uuid",
        "class_group_name": "3A",
        "grade_level": 3,
        "access_status": "OPEN",
        "auto_open_at": "2026-11-03T08:00:00.000Z",
        "auto_close_at": "2026-11-03T10:00:00.000Z",
        "is_manual_override": false,
        "manual_override_status": "NONE",
        "opened_at": "2026-11-03T08:00:00.000Z",
        "closed_at": null,
        "completed_at": null
      }
    ]
  }
  ```

#### 31. `GET /api/v1/exam-access/:id`
- **Tujuan:** Mengambil detail satu record `ExamClassAccess` berdasarkan ID (UUID).
- **Otorisasi:** `@UseGuards(JwtAuthGuard, RolesGuard)` dengan `@Roles('ADMIN', 'TEACHER')`.
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "access-uuid-1",
      "exam_id": "exam-uuid-1",
      "class_group_id": "class-3a-uuid",
      "access_status": "OPEN",
      "auto_open_at": "2026-11-03T08:00:00.000Z",
      "auto_close_at": "2026-11-03T10:00:00.000Z",
      "is_manual_override": false,
      "manual_override_status": "NONE"
    }
  }
  ```

#### 32. `PATCH /api/v1/exam-access/:id`
- **Tujuan:** Admin memperbarui status akses kelas ujian (`access_status`) dan/atau mengatur jadwal buka/tutup otomatis (`auto_open_at`, `auto_close_at`).
- **Otorisasi:** `@UseGuards(JwtAuthGuard, RolesGuard)` khusus `@Roles('ADMIN')`. Guru ditolak HTTP 403 Forbidden.
- **Request Body (`UpdateExamClassAccessDto`):**
  ```json
  {
    "access_status": "OPEN",
    "auto_open_at": "2026-11-03T08:00:00.000Z",
    "auto_close_at": "2026-11-03T10:00:00.000Z"
  }
  ```
  *(Catatan: Semua field bersifat opsional).*
- **Transisi Legal Status:**
  - `NOT_OPEN` $\rightarrow$ `OPEN`
  - `OPEN` $\rightarrow$ `ACCESS_CLOSED`, `COMPLETED`
  - `ACCESS_CLOSED` $\rightarrow$ `OPEN`, `COMPLETED`
  - `COMPLETED` bersifat final (kebal dari scheduler otomatis dan penutupan ulang).
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "access-uuid-1",
      "access_status": "OPEN",
      "auto_open_at": "2026-11-03T08:00:00.000Z",
      "auto_close_at": "2026-11-03T10:00:00.000Z"
    },
    "message": "Status akses kelas berhasil diperbarui."
  }
  ```

#### 33. `POST /api/v1/exam-access/:id/override`
- **Tujuan:** Admin mengaktifkan override manual persisten dengan preseden tertinggi (`D-59`) untuk memaksa ujian terbuka (`FORCE_OPEN`) atau terkunci rapat (`LOCKED_CLOSED`). Scheduler latar belakang otomatis mengabaikan record ini (`WHERE is_manual_override = FALSE`).
- **Otorisasi:** `@UseGuards(JwtAuthGuard, RolesGuard)` khusus `@Roles('ADMIN')`.
- **Request Body (`OverrideExamClassAccessDto`):**
  ```json
  {
    "override_status": "FORCE_OPEN"
  }
  ```
  *(Nilai yang valid: `"FORCE_OPEN"` atau `"LOCKED_CLOSED"`).*
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "access-uuid-1",
      "is_manual_override": true,
      "manual_override_status": "FORCE_OPEN",
      "access_status": "OPEN"
    },
    "message": "Override manual FORCE_OPEN berhasil diterapkan."
  }
  ```

#### 34. `POST /api/v1/exam-access/:id/reset-override`
- **Tujuan:** Admin menghapus override manual agar status akses kembali dievaluasi mengikuti jadwal otomatis scheduler (`auto_open_at`/`auto_close_at`).
- **Otorisasi:** `@UseGuards(JwtAuthGuard, RolesGuard)` khusus `@Roles('ADMIN')`.
- **Request Body:** Tidak ada body.
- **Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "access-uuid-1",
      "is_manual_override": false,
      "manual_override_status": "NONE"
    },
    "message": "Override manual berhasil di-reset ke jadwal otomatis."
  }
  ```

---

## 6. KETERBATASAN FITUR & HAL YANG BELUM TERDEFINISI

| Fitur / Parameter | Status di Backend Saat Ini | Rekomendasi Penanganan Frontend |
| :--- | :--- | :--- |
| **Upload File Logo Sekolah** | `BELUM TERDEFINISI` (Hanya menerima string URL pada DTO) | Gunakan asset statis default `/logo.png` atau input teks URL, hingga modul upload media terpasang pada `ST4-12`. |
| **Ekspor Excel Data Master** | `BELUM TERDEFINISI` di backend | Fitur tombol ekspor di portal Admin dapat ditunda ke Stage 4 Phase C (bersama `ExportModule` `exceljs`). |
| **Notifikasi Realtime (SSE/WebSocket)** | `BELUM TERDEFINISI` di backend | Portal Admin cukup menggunakan refetching / polling berkala saat admin membuka halaman data. |
| **Paginasi Roster Siswa** | Unpaginated (mengembalikan seluruh siswa per filter rombel) | Frontend Next.js melakukan client-side table pagination untuk roster siswa rombel. |
| **Manajemen `student_id` (NIS)** | Wajib diisi pada DTO backend (`@IsNotEmpty()`) | Selaras 100% dengan D-58 & Prototype W19 L848: Admin menginput NIS/ID permanen siswa sekolah (atau menggunakan tombol bantuan generate format standar opsional). |
| **Endpoint Reset Password Staf** | Belum ada rute khusus reset password mandiri | Admin dapat membuat akun baru atau mengedit user. Guru menerima kredensial awal langsung dari Admin tanpa kewajiban pemblokiran ganti sandi pada login pertama (D-68). |

---

## 7. KEPUTUSAN RESMI KEBIJAKAN TERKAIT KONTRAK API (3 NOVEMBER 2026)
1. **Wewenang Pembuatan Akun Staf (D-67):** Form penambahan staf pada Web Admin secara eksklusif hanya untuk pendaftaran akun Guru (`role = 'TEACHER'`). Form tidak menyediakan opsi membuat Admin baru karena sekolah hanya memiliki 1 Admin.
2. **Alur Password Guru (D-68):** Guru menerima kredensial awal dari Admin dan TIDAK diwajibkan mengganti kata sandi pada login pertama (`must_change_password` tidak memblokir akses). Penggantian kata sandi bersifat opsional.
3. **Prioritas Penutupan Sesi Darurat (D-69):** Penutupan darurat sesi operasional global (`is_manually_closed = true` pada `operational_sessions`) berlaku mutlak mengesampingkan status override `FORCE_OPEN` kelas. Saat darurat aktif, seluruh ujian baru diblokir.
4. **Data Rombel Baku Sekolah (D-70):** Rombel baku sekolah terdiri dari tepat 8 rombel: 3A, 3B, 4A, 4B, 5A, 5B, 6A, dan 6B. Sistem dan seeder tidak mengasumsikan kelas 1A–2B.
5. **Batasan Hak Akses W11 vs W13 (D-71 per Opsi B):** Admin memegang kontrol akses operasional kelas via W11 (`/kontrol-akses`) pada ST4-11 (didukung 34 endpoint teruji). Layar W13 (Pemantauan Pengerjaan Siswa) bagi Admin murni bersifat READ-ONLY operasional yang dialokasikan ke tiket **ST4-12** (Portal Guru & Penilaian) dengan spesifikasi:
   - Endpoint backend ST4-12 khusus Admin: `GET /api/v1/admin/monitoring/exams/:id/attempts` (`@Roles('ADMIN')`).
   - Admin dapat melihat status attempt siswa (`IN_PROGRESS`, `SUBMITTED`, `TIME_OUT`), timestamp, dan progress pengerjaan.
   - Admin dilarang keras mengakses endpoint penilaian atau publikasi nilai guru (`POST /api/v1/teacher/grading/*` dan `POST /api/v1/teacher/publish/*` melempar HTTP 403 Forbidden per D-50).
   - Pada halaman W11 ST4-11, disiapkan slot tombol navigasi *"Pantau Pengerjaan Siswa"* menuju W13.
