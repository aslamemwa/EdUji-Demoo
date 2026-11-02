# ST4-04 — Dokumen Persiapan & Panduan Handoff Implementasi Modul Autentikasi & Verifikasi Identitas Siswa

**Tujuan Dokumen:** Memberikan spesifikasi teknis presisi, aturan baku yang telah dikunci (*locked decisions*), kontrak API, struktur DTO, dan panduan implementasi langkah demi langkah bagi **Claude Opus** untuk mengeksekusi koding pada tiket **ST4-04 (Authentication Module & Student Identity Verification)**.  
**Tanggal Penyusunan:** 2026-11-02  
**Branch Kerja:** [`stage4/st4-04-auth-and-student-session`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/)  
**Commit Acuan (HEAD):** [`c359665`](https://github.com/aslamemwa/EduExamm/commit/c359665)  
**Status Kesiapan:** **READY FOR IMPLEMENTATION (SIAP DIKERJAKAN)**  

---

## A. Ringkasan Fondasi dari ST4-01 s.d. ST4-03

Claude Opus dapat langsung bekerja di atas fondasi yang telah diverifikasi secara fisik:
1. **Database Aktif:** PostgreSQL 16 (`eduji_db`) pada `127.0.0.1:5432` dengan 18 tabel DDL lengkap (ST4-01).
2. **Koneksi Least-Privilege:** Backend menggunakan runtime user `eduji_app_user` yang terbukti aman (ST4-02).
3. **Data Awal Tersedia:** Telah terisi dan tervalidasi melalui migrasi dan seeder idempoten (ST4-03):
   - Profil Sekolah: `'SDIT Al-Farih'`, timezone `'Asia/Makassar'`.
   - Master Kelas (8 kelas): `3A`, `3B`, `4A`, `4B`, `5A`, `5B`, `6A`, `6B`.
   - Master Mapel (5 mapel): `Matematika`, `Bahasa Indonesia`, `Pendidikan Agama Islam`, `Ilmu Pengetahuan Alam`, `Bahasa Arab`.
   - Roster Siswa Demo: 16 siswa aktif (2 siswa per kelas, format ID `STD-2026-3A01` s.d. `STD-2026-6B02`) dengan kolom `normalized_name` dan `is_active = TRUE`.
   - Akun Pengguna Bawaan:
     - `admin` (`admin@eduji.local`, role `'ADMIN'`, password `'AdminEduJi2026!'`, `token_version = 1`).
     - `guru` (`guru@eduji.local`, role `'TEACHER'`, password `'GuruEduJi2026!'`, `token_version = 1`).

---

## B. Batasan & Prinsip Wajib Pemilik Proyek (Locked Decisions)

Seluruh implementasi koding wajib menaati prinsip-prinsip mutlak berikut tanpa kompromi:

### 1. Bebas Jaringan / Network-Agnostic (Keputusan Pemilik)
- **DILARANG KERAS** mengikat sesi autentikasi, verifikasi identitas, token, atau validasi guard ke alamat IP tertentu, subnet lokal sekolah, atau topologi Wi-Fi tertentu.
- Siswa dan guru bebas menggunakan koneksi internet apa pun (tethering hotspot seluler, kuota paket data pribadi, Wi-Fi sekolah berganti-ganti, maupun akses dari rumah).
- Token JWT **TIDAK BOLEH** memuat klaim alamat IP (`client_ip`) yang divalidasi secara kaku.
- Mekanisme perlindungan laju (*rate limiting*) pada verifikasi siswa **TIDAK BOLEH** menerapkan blokir IP ketat yang berpotensi memblokir seluruh kelas (misalnya saat 30 siswa mengakses server melalui 1 IP gateway NAT Wi-Fi sekolah yang sama).

### 2. Pemisahan Peran Keras (`D-04`, `D-50`, Baseline §3)
- **Staf Sekolah (Admin & Guru):**
  - Memiliki akun individual pada tabel `users`.
  - Masuk (*login*) menggunakan kredensial: `identifier` (username atau email) dan `password`.
  - Kata sandi diuji menggunakan `bcrypt.compare` terhadap `password_hash`.
- **Siswa SDIT Al-Farih (`D-58`):**
  - **MUTLAK TIDAK MEMILIKI AKUN ATAU PASSWORD** pada tabel `users`.
  - Siswa masuk murni melalui **Verifikasi Identitas Tuple 3 Variabel**:
    `class_group_id` + `student_id` (SATU ID permanen) + `full_name`.
  - Klien Android siswa mengirim tuple ini untuk memperoleh `identity_token`.

### 3. Toleransi Spasi & Huruf Besar/Kecil Siswa (`D-58`)
- Nama siswa yang diketikkan di perangkat Android wajib dinormalisasi di backend sebelum pencocokan:
  `normalized_name = full_name.trim().toLowerCase().replace(/\s+/g, ' ')`.
- Dicocokkan secara tepat ke kolom `students.normalized_name`.

### 4. Proteksi Siswa Dinonaktifkan / Soft Delete (`D-62`)
- Jika siswa ditemukan namun memiliki flag `is_active = FALSE`, backend wajib menolak verifikasi dengan status **HTTP 403 Forbidden** dan kode error spesifik: `STUDENT_DEACTIVATED`.

### 5. Revokasi Sesi Instan Staf via `token_version` (`D-52`)
- Setiap kali admin menonaktifkan akun staf (`is_active = FALSE`) atau staf melakukan logout:
  Nilai `token_version` di tabel `users` dinaikkan (`token_version = token_version + 1`).
- `JwtStrategy` wajib memeriksa `token_version` dari payload terhadap nilai terkini di database. Jika tidak cocok atau akun nonaktif, akses langsung ditolak (HTTP 401) seketika tanpa menunggu kedaluwarsa JWT.

---

## C. Kontrak Spesifikasi REST API

Prefix global API: `/api/v1`

```mermaid
sequenceDiagram
    autonumber
    actor Staf as Admin / Guru (Web)
    actor Siswa as Siswa SD (Android)
    participant API as NestJS Backend (/api/v1)
    participant DB as PostgreSQL 16 (eduji_db)

    Note over Staf, DB: Alur 1: Autentikasi Staf Berakun
    Staf->>API: POST /api/v1/auth/login { identifier, password }
    API->>DB: SELECT * FROM users WHERE (username = $1 OR email = $1)
    API->>API: bcrypt.compare(password, password_hash)
    API->>DB: UPDATE users SET last_login_at = NOW()
    API-->>Staf: HTTP 200 { access_token (15m), user_profile } + Cookie refresh_token (7d)
    
    Staf->>API: GET /api/v1/auth/me (Bearer access_token)
    API->>DB: SELECT * FROM users WHERE id = $1 AND is_active = true
    API-->>Staf: HTTP 200 { user_profile }

    Staf->>API: POST /api/v1/auth/logout
    API->>DB: UPDATE users SET token_version = token_version + 1
    API-->>Staf: HTTP 200 { success: true } (Clear Cookie)

    Note over Siswa, DB: Alur 2: Verifikasi Identitas Siswa Tanpa Akun
    Siswa->>API: POST /api/v1/students/verify-identity { class_group_id, student_id, full_name }
    API->>API: normalize(full_name)
    API->>DB: SELECT s.*, cg.name FROM students s JOIN class_groups cg ...
    alt Siswa Tidak Ditemukan
        API-->>Siswa: HTTP 404 { statusCode: 404, message: "STUDENT_NOT_FOUND" }
    else Nama Tidak Cocok
        API-->>Siswa: HTTP 400 { statusCode: 400, message: "NAME_MISMATCH" }
    else Siswa Nonaktif (is_active = false)
        API-->>Siswa: HTTP 403 { statusCode: 403, message: "STUDENT_DEACTIVATED" }
    else Valid & Aktif
        API-->>Siswa: HTTP 200 { identity_token (4h), student_profile }
    end
```

### 1. `POST /api/v1/auth/login` (Staf: Admin & Guru)
- **Deskripsi:** Autentikasi kredensial pengguna berbasis password bcrypt.
- **Akses:** Publik (tanpa token).
- **Request Body (JSON):**
  ```json
  {
    "identifier": "admin",
    "password": "AdminEduJi2026!"
  }
  ```
  *(Catatan: `identifier` menerima `username` atau `email`).*
- **Logika Server:**
  1. Cari user berdasarkan `username = identifier OR email = identifier`.
  2. Jika user tidak ditemukan $\rightarrow$ HTTP 401 `INVALID_CREDENTIALS`.
  3. Periksa status user: jika `is_active = FALSE` $\rightarrow$ HTTP 401 `ACCOUNT_INACTIVE`.
  4. Periksa kecocokan password dengan `bcrypt.compare()`. Jika salah $\rightarrow$ HTTP 401 `INVALID_CREDENTIALS`.
  5. Perbarui `last_login_at = NOW()`.
  6. Terbitkan **Access Token (JWT)** berumur 15 menit (`15m` / 900 detik):
     - Payload:
       ```json
       {
         "sub": "user-uuid",
         "username": "admin",
         "role": "ADMIN",
         "token_version": 1,
         "type": "access"
       }
       ```
  7. Terbitkan **Refresh Token (JWT)** berumur 7 hari (`7d` / 604800 detik) dan sematkan pada HTTP-only Secure Cookie (`refresh_token`):
     - Payload: `{ "sub": "user-uuid", "token_version": 1, "type": "refresh" }`
     - Cookie flags: `httpOnly: true, sameSite: 'lax', path: '/api/v1/auth'` (dan `secure: true` jika pada lingkungan HTTPS).
- **Respons Berhasil (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "access_token": "eyJhbGciOi...",
      "expires_in": 900,
      "user": {
        "id": "c1a2b3c4-0000-0000-0000-000000000001",
        "username": "admin",
        "email": "admin@eduji.local",
        "full_name": "Administrator Sekolah",
        "role": "ADMIN",
        "must_change_password": true
      }
    }
  }
  ```

---

### 2. `POST /api/v1/auth/refresh` (Staf: Admin & Guru)
- **Deskripsi:** Memperbarui Access Token berumur pendek secara senyap (*silent refresh*) menggunakan cookie HttpOnly `refresh_token` tanpa mengharuskan pengguna mengetik ulang kredensial.
- **Akses:** Publik / Membaca Cookie `refresh_token`.
- **Logika Server:**
  1. Ekstrak `refresh_token` dari HTTP-Only Cookie. Jika tidak ada $\rightarrow$ HTTP 401 `REFRESH_TOKEN_REQUIRED`.
  2. Verifikasi tanda tangan kriptografis token menggunakan `JWT_REFRESH_SECRET`.
  3. Pastikan `payload.type === 'refresh'`.
  4. Query database memastikan user masih aktif (`is_active = TRUE`) dan `token_version` cocok. Jika tidak cocok $\rightarrow$ HTTP 401 `TOKEN_REVOKED_OR_USER_INACTIVE` dan bersihkan cookie.
  5. Terbitkan Access Token baru berumur 15 menit (`15m` / 900 detik).
- **Respons Berhasil (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "access_token": "eyJhbGciOi...",
      "expires_in": 900
    }
  }
  ```

---

### 3. `POST /api/v1/auth/logout` (Staf: Admin & Guru)
- **Deskripsi:** Mengakhiri sesi staf dan membatalkan seluruh token aktif secara instan.
- **Akses:** Memerlukan `JwtAuthGuard` (atau membaca refresh cookie).
- **Logika Server:**
  1. Ambil `user.id` dari token aktif.
  2. Eksekusi query inkremen:
     `UPDATE users SET token_version = token_version + 1, updated_at = NOW() WHERE id = $1`.
  3. Bersihkan cookie `refresh_token` dengan menyertakan opsi cookie lengkap yang identik (`httpOnly: true`, `secure: ...`, `sameSite: 'lax'`, `path: '/api/v1/auth'`):
     ```typescript
     res.clearCookie('refresh_token', {
       httpOnly: true,
       secure: process.env.NODE_ENV === 'production',
       sameSite: 'lax',
       path: '/api/v1/auth',
     });
     ```
- **Respons Berhasil (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "message": "Logged out successfully"
  }
  ```

---

### 4. `GET /api/v1/auth/me` (Staf: Admin & Guru)
- **Deskripsi:** Mengambil data profil sesi pengguna yang sedang terautentikasi.
- **Akses:** Wajib header `Authorization: Bearer <access_token>` (`JwtAuthGuard`).
- **Logika Server:**
  1. Validasi access token via `JwtStrategy`.
  2. Query database memastikan user masih aktif dan `token_version` cocok.
  3. Kembalikan data profil (tanpa hash kata sandi).
- **Respons Berhasil (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "id": "c1a2b3c4-0000-0000-0000-000000000001",
      "username": "admin",
      "email": "admin@eduji.local",
      "full_name": "Administrator Sekolah",
      "role": "ADMIN",
      "must_change_password": true
    }
  }
  ```

---

### 5. `POST /api/v1/students/verify-identity` (Siswa SD)
- **Deskripsi:** Memverifikasi identitas siswa SD tanpa akun menggunakan tuple kelas, nomor siswa permanen, dan nama lengkap.
- **Akses:** Publik / Klien Siswa (Bebas topologi jaringan / *network-agnostic*).
- **Request Body (JSON):**
  ```json
  {
    "class_group_id": "c1a2b3c4-0000-0000-0000-000000000003",
    "student_id": "STD-2026-3A01",
    "full_name": "Ahmad Fadhil"
  }
  ```
- **Logika Server:**
  1. Proteksi Brute-force ramah Wi-Fi: Periksa apakah tuple `${class_group_id}:${student_id.toLowerCase()}` sedang dalam masa cooldown. Jika ya $\rightarrow$ tolak dengan HTTP 429 Too Many Requests (`TOO_MANY_ATTEMPTS`).
     - *Manajemen Memori:* Mekanisme in-memory throttle wajib dilengkapi fungsi pembersih berkala (`sweepExpiredThrottleEntries()`) untuk menghapus record yang cooldown-nya telah kedaluwarsa sehingga memori Node.js tidak bocor (*zero memory leak*).
  2. Normalisasi nama input: `input_normalized = full_name.trim().toLowerCase().replace(/\s+/g, ' ')`.
  3. Query database:
     ```sql
     SELECT s.id, s.student_id, s.full_name, s.normalized_name, s.is_active,
            cg.id AS class_group_id, cg.name AS class_name
     FROM students s
     JOIN class_groups cg ON cg.id = s.class_group_id
     WHERE s.student_id = $1 AND s.class_group_id = $2;
     ```
  4. **Penanganan Kasus & Kode Status:**
     - Jika baris tidak ditemukan: HTTP 404 Not Found  
       Payload: `{ "statusCode": 404, "message": "STUDENT_NOT_FOUND" }`
     - Jika baris ditemukan namun `s.is_active = FALSE` (`D-62`): HTTP 403 Forbidden  
       Payload: `{ "statusCode": 403, "message": "STUDENT_DEACTIVATED" }`
     - Jika baris ditemukan namun `s.normalized_name !== input_normalized`: HTTP 400 Bad Request  
       Payload: `{ "statusCode": 400, "message": "NAME_MISMATCH" }`  
       *(Catatan: Setiap kali nama salah ketik, naikkan counter kegagalan. Jika mencapai 5x berurutan, set cooldown 2 menit).*
  5. Terbitkan **Identity Token (JWT)** berumur 4 jam (`4h` / 14400 detik) dan bersihkan counter kegagalan:
     - Payload:
       ```json
       {
         "sub": "student-uuid",
         "student_id": "STD-2026-3A01",
         "class_group_id": "c1a2b3c4-0000-0000-0000-000000000003",
         "class_name": "3A",
         "full_name": "Ahmad Fadhil",
         "role": "STUDENT",
         "type": "identity"
       }
       ```
- **Respons Berhasil (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "student_uid": "student-uuid",
      "student_id": "STD-2026-3A01",
      "full_name": "Ahmad Fadhil",
      "class_group": "3A",
      "identity_token": "eyJhbGciOi..."
    }
  }
  ```
  ```

---

## D. Spesifikasi DTO & Validasi Input

Implementasi menggunakan `class-validator` dan `class-transformer`.  
Pipa validasi global wajib diaktifkan pada `backend/src/app.setup.ts` via:
```typescript
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);
```

### 1. `LoginDto` (`backend/src/modules/auth/dto/login.dto.ts`)
- `identifier`: `@IsOptional()`, `@IsString()`, `@MaxLength(100)`
- `username`: `@IsOptional()`, `@IsString()`, `@MaxLength(100)` *(alias fleksibel untuk kompatibilitas frontend, wajib memuat salah satu antara `identifier` atau `username`)*
- `password`: `@IsNotEmpty()`, `@IsString()`, `@MinLength(6)`, `@MaxLength(100)`
- Getter pendukung: `get resolvedIdentifier(): string` untuk mengekstrak string kredensial yang valid.

### 2. `VerifyIdentityDto` (`backend/src/modules/students/dto/verify-identity.dto.ts`)
- `class_group_id`: `@IsNotEmpty()`, `@IsUUID()`
- `student_id`: `@IsNotEmpty()`, `@IsString()`, `@MaxLength(50)`
- `full_name`: `@IsNotEmpty()`, `@IsString()`, `@MaxLength(100)`

---

## E. Spesifikasi NestJS Guards & Strategi Autentikasi

### 1. `JwtStrategy` (`backend/src/modules/auth/jwt.strategy.ts`)
- Memperluas `PassportStrategy(Strategy)`.
- Mengekstrak token dari `ExtractJwt.fromAuthHeaderAsBearerToken()`.
- Menggunakan secret dari `JWT_SECRET` di `.env`.
- **Logika Validasi (`validate(payload)`):**
  1. Jika `payload.type !== 'access'`, tolak dengan `UnauthorizedException`.
  2. Query user dari database: `SELECT id, username, email, full_name, role, is_active, must_change_password, token_version FROM users WHERE id = $1`.
  3. Jika user tidak ditemukan atau `!user.is_active`, lempar `UnauthorizedException('User is inactive or not found')`.
  4. Jika `user.token_version !== payload.token_version`, lempar `UnauthorizedException('Token has been revoked')` (`D-52`).
  5. Kembalikan objek user bersih ke `req.user`.

### 2. `JwtAuthGuard` (`backend/src/modules/auth/guards/jwt-auth.guard.ts`)
- Memperluas `AuthGuard('jwt')`.
- Digunakan untuk melindungi rute internal staf sekolah.

### 3. `RolesGuard` (`backend/src/modules/auth/guards/roles.guard.ts`)
- Menggunakan `Reflector` untuk membaca metadata `@Roles('ADMIN', 'TEACHER')`.
- Memeriksa apakah `req.user.role` termasuk dalam peran yang diizinkan. Jika tidak $\rightarrow$ lempar `ForbiddenException`.

### 4. `StudentIdentityGuard` (`backend/src/modules/students/guards/student-identity.guard.ts`)
- Memvalidasi token dengan `type === 'identity'` dan `role === 'STUDENT'`.
- Menempatkan payload siswa pada `req.student`.

---

## F. Dependensi Resmi yang Diizinkan

Claude Opus wajib menambahkan paket dependensi berikut ke `backend/package.json`:

```json
{
  "dependencies": {
    "@nestjs/jwt": "^11.0.0",
    "@nestjs/passport": "^11.0.0",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1",
    "class-validator": "^0.14.1",
    "class-transformer": "^0.5.1"
  },
  "devDependencies": {
    "@types/passport-jwt": "^4.0.1"
  }
}
```

---

## G. Whitelist Berkas yang Boleh Dibuat / Diubah

Hanya berkas-berkas berikut yang diizinkan ditulis oleh Claude Opus:

```
backend/
├── package.json                                       # Tambah dependensi JWT, Passport, Validator
├── package-lock.json
├── src/
│   ├── app.setup.ts                                   # Aktifkan ValidationPipe global
│   ├── app.module.ts                                  # Registrasi AuthModule & StudentsModule
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── dto/
│   │   │   │   └── login.dto.ts
│   │   │   ├── guards/
│   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   └── roles.guard.ts
│   │   │   ├── decorators/
│   │   │   │   ├── roles.decorator.ts
│   │   │   │   └── current-user.decorator.ts
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.module.ts
│   │   │   └── auth.service.spec.ts                   # Unit test auth service
│   │   └── students/
│   │       ├── dto/
│   │       │   └── verify-identity.dto.ts
│   │       ├── guards/
│   │       │   └── student-identity.guard.ts
│   │       ├── students.service.ts
│   │       ├── students.controller.ts
│   │       ├── students.module.ts
│   │       └── students.service.spec.ts               # Unit test student verification
│   └── (dilarang membuat file bisnis ujian di luar scope)
└── test/
    ├── auth.e2e-spec.ts                               # E2E test staf login, me, logout, revokasi
    └── students-identity.e2e-spec.ts                  # E2E test verifikasi siswa tuple D-58 & D-62
```

---

## H. Rencana Pengujian Otomatis (Unit & E2E Test Suite)

### 1. Unit Tests (`npm test`)
- **`auth.service.spec.ts`:**
  - Login berhasil dengan username maupun email.
  - Login gagal jika password salah atau akun nonaktif (`is_active = false`).
  - Generate JWT access token dan refresh cookie.
  - Logout menaikkan `token_version`.
- **`students.service.spec.ts`:**
  - Normalisasi nama (trim spasi, lowercase, penanganan spasi ganda).
  - Verifikasi berhasil untuk siswa valid.
  - Verifikasi gagal (404) jika siswa tidak ada di kelas.
  - Verifikasi gagal (400) jika nama salah ketik (`NAME_MISMATCH`).
  - Verifikasi gagal (403) jika siswa soft-deleted (`is_active = false`).

### 2. E2E Integration Tests (`npm run test:e2e`)
- **`auth.e2e-spec.ts`:**
  - `POST /api/v1/auth/login` dengan `admin` dan `guru` mengembalikan access token dan user profile.
  - `GET /api/v1/auth/me` mengembalikan profil user yang login.
  - `POST /api/v1/auth/logout` berhasil menaikkan `token_version`. Token lama ditolak pada pemanggilan `/me` berikutnya (HTTP 401).
- **`students-identity.e2e-spec.ts`:**
  - Menguji siswa demo dari seeder (`STD-2026-3A01` / `Ahmad Fadhil` di kelas 3A).
  - Menguji variasi spasi: `"  ahmad   fadhil  "` berhasil lolos dan menerima `identity_token`.
  - Menguji nama salah: `"Ahmad Salah"` ditolak HTTP 400 `NAME_MISMATCH`.
  - Menguji deaktifasi siswa sementara: ditolak HTTP 403 `STUDENT_DEACTIVATED`.

---

## I. Larangan Keras bagi Pelaksana Koding (Claude Opus)

1. **JANGAN MENYENTUH FITUR UJIAN:** Dilarang membuat modul `exams`, `attempts`, `questions`, atau `grading` pada tiket ST4-04.
2. **JANGAN MERUSAK DDL:** Dilarang menjalankan `ALTER TABLE` atau mengubah file `database/schema.sql` atau file migrasi `001_initial_schema.sql`.
3. **JANGAN COMMIT ATAU PUSH:** Biarkan seluruh perubahan berada di working tree agar dapat diaudit secara independen oleh Gemini Flash.
