# ST4-11 — PRE-CODING HANDOFF: WEB PORTAL ADMIN (NEXT.JS)

> **Dokumen Identifikasi:** `docs/architecture/ST4_11_PRE_CODING_HANDOFF.md`  
> **Status:** REVIEW & APPROVAL PENDING (Panduan Teknis Pelaksana Koding Antarmuka)  
> **Tanggal Penyusunan:** 3 November 2026  
> **Target Tiket:** `ST4-11` (Integrasi Frontend Web Portal Admin)  
> **Basis Teknologi:** Next.js (App Router), TypeScript, Tailwind CSS, Lucide React  
> **Basis Backend:** REST API NestJS (`/api/v1/`), PostgreSQL 16 (`eduji_db`)  
> **Dokumen Rujukan Pendamping:** [`ST4_11_API_CONTRACT.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_11_API_CONTRACT.md), `docs/PRD.md`, `docs/APP_FLOW.md`  

---

## 1. RUANG LINGKUP PORTAL ADMIN

Web Portal Admin EdUji dirancang sebagai antarmuka berbasis web desktop (*desktop-first responsive*, resolusi optimal $\ge 1024\times768\text{ px}$) khusus untuk administrator sekolah (Kepala Sekolah, Tata Usaha, dan Koordinator CBT).

### Batasan Tanggung Jawab Peran Admin:
1. **Mengelola Data Kelembagaan:** Profil sekolah (nama, zona waktu, logo), rombel kelas (tepat 8 rombel baku: 3A, 3B, 4A, 4B, 5A, 5B, 6A, 6B per D-70), dan mata pelajaran.
2. **Mengelola Akun Staf Pengguna (D-67, D-68, D-52):** Mendaftarkan akun Guru baru (`role = 'TEACHER'` secara eksklusif per D-67; sekolah hanya memiliki 1 Admin sehingga pembuatan Admin lain ditiadakan). Memberikan kredensial awal kepada guru tanpa kewajiban pemblokiran ganti sandi pada login pertama (D-68). Menonaktifkan pengguna dengan revokasi instan (D-52).
3. **Mengelola Roster Siswa (D-58 & D-62):** 
   - Admin mengelola pendaftaran siswa dengan memilih rombel kelas, menginput nama lengkap siswa, dan menetapkan/memasukkan **SATU ID Permanen Siswa (`student_id` / NIS)** sesuai data resmi sekolah (D-58 & Prototype W19 L848). Siswa tidak membuat ID sendiri dan tidak memiliki username/password.
   - Menyediakan fitur impor massal (bulk import) roster dengan format `student_id, full_name`.
   - Menghapus siswa secara bersyarat (hard delete jika 0 attempt, soft delete/deaktivasi jika memiliki riwayat ujian D-62).
   - **Batasan Mutlak Pemindahan Rombel:** Siswa yang telah memiliki riwayat ujian **DILARANG** dipindahkan rombelnya demi menjaga integritas data historis akademik. Pemindahan rombel hanya aktif untuk siswa dengan 0 riwayat attempt.
4. **Kontrol Akses Ujian Per Kelas (D-39, D-59, APP_FLOW §3):**
   - Mengatur status operasional akses ujian per rombel kelas: `NOT_OPEN` (awal), `OPEN` (buka akses), `ACCESS_CLOSED` (tutup sementara), dan `COMPLETED` (selesai permanen).
   - Mengatur jadwal buka otomatis (`auto_open_at`) dan tutup otomatis (`auto_close_at`) per rombel.
   - Menerapkan **preseden override manual Admin** (`FORCE_OPEN` atau `LOCKED_CLOSED`) yang memiliki prioritas mutlak di atas jadwal scheduler otomatis.
   - Melakukan aksi *Reset Override* agar status akses kembali mengikuti jadwal otomatis.
   - Guru hanya menyiapkan wadah ujian (status awal `NOT_OPEN`); wewenang membuka akses operasional kepada siswa mutlak berada pada Admin.
5. **Mengatur Sesi Operasional Sekolah:** Mengatur batas jam penguncian ujian harian dan memicu penutupan darurat sesi.
6. **Audit & Pengawasan Keamanan Sistem:** Memeriksa log audit administratif append-only (`D-20`) dan memantau insiden kecurangan siswa (`D-21`).
7. **BATASAN MUTLAK RBAC (D-50):**  
   Admin **DILARANG KERAS** memiliki menu/fitur pembuatan butir soal ujian, pemeriksaan/koreksi lembar jawaban esai, dan publikasi nilai ujian siswa. Fitur penilaian dan publikasi nilai merupakan hak prerogatif murni Guru (`ST4-12`).

---

## 2. DAFTAR HALAMAN DAN ROUTING NEXT.JS (APP ROUTER)

Struktur perutean file Next.js ditempatkan pada direktori `frontend/admin/src/app/` (Total: **12 Rute Halaman**):

| Path Route URL | Berkas Halaman Next.js | Nama Halaman | Fungsi & Target Interaksi | Akses Guard |
| :--- | :--- | :--- | :--- | :---: |
| `/login` | `app/login/page.tsx` | Masuk Log Staf | Formulir login username/email & password. Menerbitkan access token dan refresh cookie. | Publik (Guest) |
| `/` | `app/page.tsx` | Dashboard Utama | Ringkasan metrik sekolah: total siswa, rombel, mapel, staf, status sesi operasional, dan grafik ringkas. | Auth (ADMIN) |
| `/kontrol-akses` | `app/kontrol-akses/page.tsx` | Kontrol Akses Ujian | Manajemen status akses kelas ujian (W11: `NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`), jadwal buka/tutup otomatis, override manual, dan reset override (D-39, D-59). | Auth (ADMIN) |
| `/profil-sekolah` | `app/profil-sekolah/page.tsx` | Profil Sekolah | Menampilkan & mengubah nama sekolah, zona waktu (Asia/Makassar), dan logo sekolah singleton. | Auth (ADMIN) |
| `/rombel` | `app/rombel/page.tsx` | Manajemen Rombel | Daftar 8 rombel kelas baku (3A–6B per D-70), modal tambah kelas, edit nama kelas, dan proteksi hapus rombel berkonten (`CLASS_NOT_EMPTY`). | Auth (ADMIN) |
| `/rombel/[id]` | `app/rombel/[id]/page.tsx` | Detail Rombel & Siswa | Melihat rincian satu rombel beserta daftar siswa yang terdaftar di dalamnya. | Auth (ADMIN) |
| `/mata-pelajaran` | `app/mata-pelajaran/page.tsx` | Mata Pelajaran | Daftar mata pelajaran, status aktif, modal tambah mapel, ubah nama, dan proteksi hapus mapel berbutir soal (`SUBJECT_IN_USE`). | Auth (ADMIN) |
| `/staf` | `app/staf/page.tsx` | Manajemen Staf | Daftar staf Guru & Admin, modal tambah akun guru (`role = 'TEACHER'` per D-67), dan tombol nonaktifkan user (D-52 revokasi instan). Form tidak menyediakan opsi membuat Admin baru. | Auth (ADMIN) |
| `/siswa` | `app/siswa/page.tsx` | Roster Siswa Global | Tabel seluruh siswa dengan filter rombel & pencarian nama, modal tambah siswa, modal impor CSV/bulk, modal edit, dan hapus bersyarat D-62. | Auth (ADMIN) |
| `/sesi-operasional`| `app/sesi-operasional/page.tsx` | Sesi Operasional | Pengaturan batas jam penguncian ujian harian (`lock_time`), sakelar tutup sesi darurat global, dan status scheduler worker. | Auth (ADMIN) |
| `/audit-log` | `app/audit-log/page.tsx` | Log Audit Sistem | Tabel riwayat mutasi administratif append-only (D-20), filter tindakan, filter aktor staf, dan pagination. | Auth (ADMIN) |
| `/keamanan` | `app/keamanan/page.tsx` | Insiden Keamanan | Log anomali pengerjaan siswa (pindah aplikasi, multiple device handshake) dengan pagination dan filter tipe event. | Auth (ADMIN) |

---

## 3. NAVIGASI, LAYOUT, DAN HAK AKSES

### 3.1 Layout Shell Aplikasi (`AdminLayout`)
- **Sidebar Navigasi Kiri (Desktop Sticky):**
  - Brand Logo & Nama Sekolah (SDIT Al-Farih).
  - Kelompok Navigasi Utama:
    - *Ringkasan:* Dashboard (`/`)
    - *Operasional Ujian:* Kontrol Akses Ujian (`/kontrol-akses`)
    - *Master Data:* Profil Sekolah (`/profil-sekolah`), Rombel Kelas (`/rombel`), Mata Pelajaran (`/mata-pelajaran`), Roster Siswa (`/siswa`)
    - *Pengguna & Sesi:* Pengguna Staf (`/staf`), Sesi Operasional (`/sesi-operasional`)
    - *Sistem & Audit:* Log Audit (`/audit-log`), Insiden Keamanan (`/keamanan`)
  - Profil User Login & Tombol Keluar (Logout) di bagian bawah sidebar.
- **Header Atas:**
  - Status Koneksi Server (indikator hijau `/health` probe aktif).
  - Indikator Waktu WITA Realtime (`Asia/Makassar`).
  - Badge Peran Pengguna Aktif (`ADMIN`).

### 3.2 Arsitektur Otorisasi & Pelindung Rute (Client-Side Auth Guard)

> [!IMPORTANT]
> **KOREKSI TEKNIS NEXT.JS MIDDLEWARE:**  
> Next.js Server/Edge Middleware berjalan di luar lingkungan browser sehingga **TIDAK DAPAT** membaca state memori JavaScript klien (seperti store Zustand atau variabel memori). Access token tetap disimpan di memori aplikasi klien demi keamanan (mencegah XSS) dan **DILARANG** dipindahkan ke `localStorage` hanya untuk kebutuhan middleware.

Rancangan pelindung rute yang baku dan aman:
1. **Pemeriksaan Sesi Awal (*Bootstrapping Auth Guard*):**
   - Komponen `AuthProvider` membungkus seluruh aplikasi pada root layout (`app/layout.tsx`).
   - Saat halaman dibuka pertama kali, `AuthProvider` memicu inisialisasi sesi: melakukan *silent check* memanggil `GET /api/v1/auth/me` (jika token di memori masih ada) atau memanggil `POST /api/v1/auth/refresh` dengan header `credentials: 'include'`.
   - Selama proses inisialisasi sesi berlangsung, antarmuka menampilkan *Layout Skeleton Loader* (mencegah tampilan rute internal berkedip/terbuka sebelum otentikasi tervalidasi).
2. **Client-Side Route Guard (`useAuthGuard` / `withAuth` HOC):**
   - Rute terproteksi (`/`, `/profil-sekolah`, `/rombel`, `/siswa`, dst.) memeriksa status di client auth store:
     - Jika status `isAuthenticated === false` dan inisialisasi selesai $\rightarrow$ redirect ke `/login`.
     - Jika status `user.role !== 'ADMIN'` (misal akun Guru mencoba masuk ke portal Admin) $\rightarrow$ redirect ke halaman akses ditolak (`/unauthorized`) atau portal guru (`/portal-guru`).
3. **Peran Next.js Middleware (`middleware.ts`):**
   - Middleware difokuskan pada penanganan header keamanan standar (CSP, X-Frame-Options) dan pembacaan cookie penanda sesi non-sensitif (opsional: misal cookie ringan `eduji_session=active`) untuk pengalihan awal di sisi edge jika diinginkan.
   - **Otoritas Keamanan Mutlak:** Tetap berada pada kombinasi **Client Auth Provider** di frontend dan **NestJS `JwtAuthGuard` + `RolesGuard`** di backend. Setiap request API wajib divalidasi oleh backend.

---

## 4. ALUR KERJA ADMIN UTAMA (WORKFLOWS)

```
[1. Login Staf] --> [2. Dashboard Metrik]
                          |
         +----------------+----------------+----------------+
         |                                 |                                 |
 [3. Setup Master Data]            [4. Manajemen Siswa]            [5. Pengawasan Sistem]
  - Profil Sekolah                  - Pendaftaran Mandiri           - Jam Penguncian Sesi
  - Rombel Kelas (1-6)              - Impor Roster Massal           - Log Audit Append-Only
  - Mata Pelajaran                  - Edit & Pindah Rombel          - Monitoring Insiden
  - Tambah Akun Guru                - Hapus Bersyarat (D-62)
```

### Alur 1: Penyiapan Awal Master Data Institusi
1. Admin membuka halaman `/profil-sekolah`, memverifikasi nama "SDIT Al-Farih" dan timezone "Asia/Makassar".
2. Admin membuka `/rombel`, memastikan 8 rombel kelas baku 3A-6B tersedia (D-70), atau membuat kelas baru melalui modal.
3. Admin membuka `/mata-pelajaran`, memeriksa daftar mapel terdaftar (Matematika, Bahasa Indonesia, dll).
4. Admin membuka `/staf`, mendaftarkan akun Guru baru dengan username, email, full_name, dan password awal (D-67). Form khusus role `TEACHER` (Admin tunggal, tidak ada opsi membuat Admin lain).
5. **Kebijakan Sandi Guru Non-Blocking (D-68):** Guru menerima kredensial awal dari Admin dan dapat langsung login serta mengakses portal tanpa pemaksaan ganti sandi di awal. Fitur ganti sandi mandiri bersifat opsional di profil dan bukan blocker alur login.

### Alur 2: Manajemen Roster Siswa & Penghapusan Bersyarat (D-58 & D-62)
1. **Pendaftaran Tunggal (D-58 & Prototype W19 L848):**
   - Admin memilih rombel kelas (misal `3A`), memasukkan nama lengkap siswa (misal `Ahmad Fadhil`), dan memasukkan **SATU ID Permanen Siswa / NIS** (misal `STD-2026-3A01` atau nomor induk sekolah).
   - Antarmuka menyediakan tombol pembantu opsional *"Generate Format Standar"* untuk kemudahan Admin jika sekolah belum memiliki format penomoran sendiri.
   - Backend memproses penyisipan, memverifikasi keunikan `student_id`, dan secara otomatis menghitung `normalized_name` (`ahmad fadhil`) untuk keperluan lookup toleran.
   - Antarmuka menampilkan notifikasi toast/dialog sukses bahwa siswa berhasil terdaftar pada roster kelas.
2. **Pendaftaran Massal / Impor Roster (D-58):**
   - Admin memilih rombel kelas tujuan, lalu memasukkan/mengunggah daftar siswa dalam format dua kolom: `student_id, full_name` (CSV atau baris teks).
   - Klien mengirim batch terformat ke backend `POST /api/v1/admin/students/bulk`.
   - Respons mengembalikan properti tingkat atas `count` dan daftar siswa yang terbentuk.
3. **Pembaruan Siswa & Proteksi Pemindahan Rombel (D-62):**
   - Admin menekan tombol Edit Siswa pada tabel roster.
   - **Kondisi Siswa Tanpa Riwayat Ujian (0 Attempt):** Dropdown pilihan rombel kelas **AKTIF**. Admin bebas mengubah nama maupun memindahkan rombel siswa.
   - **Kondisi Siswa Dengan Riwayat Ujian ($\ge 1$ Attempt):** Dropdown pilihan rombel kelas **DIKUNCI / NONAKTIF (DISABLED)** dengan keterangan bantuan: *"Rombel kelas tidak dapat diubah karena siswa memiliki rekam jejak ujian aktif/lampau. Integritas data akademik dilindungi (D-62)."*
   - Pembaruan nama lengkap (`full_name`) dan status keaktifan (`is_active`) tetap dapat diubah kapan saja.
4. **Penghapusan Siswa Bersyarat (D-62):**
   - Admin menekan tombol Hapus.
   - Jika siswa memiliki 0 riwayat attempt: dialog konfirmasi "Hapus Permanen". Backend mengeksekusi hard delete (200 OK `action: 'DELETED'`).
   - Jika siswa memiliki $\ge 1$ riwayat attempt: dialog konfirmasi "Nonaktifkan Siswa (Arsip Akademik Utuh)". Backend mengeksekusi soft delete (200 OK `action: 'DEACTIVATED'`).

### Alur 3: Manajemen Sesi Operasional & Audit Trail
1. Admin memeriksa status penguncian harian di `/sesi-operasional`.
2. Admin dapat memperpanjang atau mempercepat jam batas penguncian (e.g. mengubah dari `16:00:00` ke `17:00:00`).
3. Admin dapat memicu penutupan sesi darurat (*emergency close*) yang membekukan pembukaan ujian baru di sekolah.
4. Seluruh tindakan administratif ini tercatat otomatis dan dapat ditinjau oleh Admin di halaman `/audit-log`.

### Alur 4: Kontrol Akses Ujian Per Kelas & Override Manual (D-39, D-59)
1. **Pemeriksaan Status Ujian Siap:** Admin membuka `/kontrol-akses`, memilih rombel kelas (misal Kelas 3A s.d. 6B). Sistem menampilkan wadah ujian yang telah disiapkan Guru dengan status akses terkini per kelas (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`).
2. **Pembukaan & Penutupan Akses Kelas:**
   - Admin menekan tombol "Buka Akses" (`OPEN`) untuk mengizinkan siswa di rombel tersebut memulai pengerjaan.
   - Admin dapat menutup akses sementara (`ACCESS_CLOSED`) saat ujian berakhir atau istirahat.
   - Admin dapat menyelesaikan permanen (`COMPLETED`). Status `COMPLETED` dilindungi mutlak dari perubahan otomatis oleh scheduler.
3. **Penjadwalan Otomatis & Preseden Override Manual (D-59, D-69):**
   - Admin dapat menyetel jadwal buka otomatis (`auto_open_at`) dan tutup otomatis (`auto_close_at`) per rombel.
   - Jika terjadi keadaan khusus, Admin dapat mengaktifkan **Override Manual**:
     - `FORCE_OPEN`: Memaksa ujian tetap terbuka meskipun scheduler mencoba menutupnya. **Catatan Penting (D-69):** Penutupan darurat sesi operasional global (`is_manually_closed = true`) memiliki prioritas mutlak yang melampaui `FORCE_OPEN`. Jika darurat aktif, seluruh akses tertutup.
     - `LOCKED_CLOSED`: Memaksa ujian terkunci rapat meskipun jadwal otomatis mencoba membukanya.
   - Override manual ini tersimpan persisten (`is_manual_override = true`) dan memiliki prioritas tertinggi di atas scheduler.
   - Admin dapat menekan tombol **"Reset Override"** kapan saja agar status akses kembali mengikuti jadwal otomatis (`is_manual_override = false, manual_override_status = 'NONE'`).

---

## 5. KOMPONEN UTAMA DAN STATE MANAGEMENT UI

### 5.1 Arsitektur State Management & Single-Flight Refresh
- **Auth Store (`useAuthStore` via Zustand):**
  - `user: UserProfile | null`
  - `accessToken: string | null` (tersimpan HANYA di memori JavaScript)
  - `isAuthenticated: boolean`
  - `login(credentials): Promise<void>`
  - `logout(): Promise<void>`
  - `setAccessToken(token: string): void`
- **Strategi Single-Flight Silent Refresh & Anti-Infinite-Loop:**
  - *Masalah:* Saat pengguna membuka Dashboard, beberapa pemanggilan API berjalan secara paralel (misal request daftar siswa, rombel, dan staf). Jika token telah kadaluarsa, ketiga request akan menerima HTTP 401 secara serentak.
  - *Mekanisme Single-Flight:*
    1. Klien API memelihara flag `isRefreshing: boolean` dan referensi `refreshPromise: Promise<string> | null`.
    2. Ketika request pertama menangkap galat HTTP 401 (dan bukan rute `/auth/login` atau `/auth/refresh`):
       - Jika belum ada proses refresh yang berjalan, buat satu *flight* `refreshPromise` memanggil `POST /api/v1/auth/refresh` dengan header `credentials: 'include'`.
       - Request paralel lainnya yang menyusul menerima 401 tidak memicu refresh baru, melainkan ikut menunggu (`await`) promise yang sama.
    3. Setiap request yang gagal ditandai dengan flag `_retry = true`. Request **HANYA BOLEH DIULANG MAKSIMAL SATU KALI** untuk mencegah pengulangan tanpa batas (*infinite retry loop*).
    4. Setelah `refreshPromise` berhasil: simpan access token baru ke store memori, lalu jalankan kembali seluruh request yang tertunda dengan token baru tersebut.
    5. Jika `refreshPromise` gagal (misalnya refresh cookie kadaluarsa atau ditolak 401):
       - Bersihkan sesi di client store (`user = null`, `accessToken = null`).
       - Batalkan antrean request yang tertunda.
       - Arahkan pengguna ke halaman `/login`.
    6. Reset `refreshPromise = null` dan `isRefreshing = false` pada blok `finally`.
- **Server Cache & Data Fetching:** Menggunakan TanStack Query (React Query v5) atau SWR untuk *caching*, *deduplication*, dan *automatic refetching* pada daftar master data dan log.

### 5.2 Komponen UI Inti yang Dibutuhkan
1. **`DataTable<T>`:** Komponen tabel data universal dengan header terurut, pagination controls, pencarian instan, dan status skeleton loading.
2. **`ConfirmDialog`:** Modal dialog konfirmasi untuk aksi destruktif (hapus kelas, nonaktifkan staf, hapus siswa bersyarat D-62).
3. **`StatusBadge`:** Komponen pil penanda status:
   - Aktif / Nonaktif (`is_active`)
   - Role Staf (`ADMIN`, `TEACHER`)
   - Status Akses Sesi (`BUKA`, `TERKUNCI`)
   - Tipe Audit / Insiden Keamanan
4. **`TimezoneDisplay`:** Komponen pemformat tanggal/waktu yang otomatis mengonversi string ISO UTC ke tampilan WITA (`dd MMM yyyy, HH:mm WITA`).

---

## 6. FORM DAN ATURAN VALIDASI KLIEN (ZOD SCHEMA)

Frontend Next.js wajib mengimplementasikan validasi formulir sisi klien menggunakan library **Zod** dan **React Hook Form** yang 100% selaras dengan DTO backend:

### 6.1 Schema Validasi Zod

```typescript
import { z } from 'zod';

// 1. Login Form Schema
export const loginSchema = z.object({
  usernameOrEmail: z.string().min(1, 'Username atau email wajib diisi'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
});

// 2. Class Group Form Schema
export const classGroupSchema = z.object({
  name: z.string().min(1, 'Nama kelas wajib diisi').max(20, 'Nama kelas maksimal 20 karakter'),
  grade_level: z.coerce.number().int().min(1, 'Tingkat kelas minimal 1').max(6, 'Tingkat kelas maksimal 6'),
});

// 3. Subject Form Schema
export const subjectSchema = z.object({
  name: z.string().min(1, 'Nama mata pelajaran wajib diisi').max(100),
  is_active: z.boolean().default(true),
});

// 4. Staff User Form Schema (D-67: Admin form murni mendaftarkan akun Guru)
export const userSchema = z.object({
  username: z.string().min(3, 'Username minimal 3 karakter').max(50),
  email: z.string().email('Format email tidak valid'),
  full_name: z.string().min(1, 'Nama lengkap staf wajib diisi').max(100),
  role: z.literal('TEACHER').default('TEACHER'),
  password: z.string().min(6, 'Password awal minimal 6 karakter'),
});

// 5. Student Form Schema (Input Formulir Admin D-58 & Prototype W19 L848)
// Admin mengelola nama, kelas, dan satu ID permanen (NIS/student_id).
export const studentFormSchema = z.object({
  class_group_id: z.string().uuid('Pilih rombel kelas yang valid'),
  full_name: z.string().min(1, 'Nama lengkap siswa wajib diisi').max(100),
  student_id: z.string().min(1, 'ID Siswa / NIS wajib diisi').max(50),
});

// 6. Operational Session Form Schema
export const operationalSessionSchema = z.object({
  lock_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, 'Format waktu harus HH:mm:ss atau HH:mm'),
  is_manually_closed: z.boolean(),
});
```

---

## 7. STATE VISUAL: LOADING, EMPTY, SUCCESS, DAN ERROR STATES

Setiap halaman di Web Portal Admin wajib menangani 4 status tampilan secara eksplisit:

1. **Loading State:**
   - Skeleton placeholder animasi (`animate-pulse`) berbentuk baris tabel, kartu metrik, atau blok form.
   - Tombol submit formulir menampilkan spinner mini dan status `disabled` saat pengiriman data berlangsung.
2. **Empty State:**
   - Jika data tabel bernilai kosong (`data.length === 0`), tampilkan ilustrasi ikon kosong (misal: `FolderOpen` dari lucide-react), pesan informatif ("Belum ada data siswa di rombel ini"), dan tombol aksi cepat (*Quick Action Call-to-Action*).
3. **Success State:**
   - Notifikasi toast sukses (*toast notification*) di pojok kanan atas layar dengan pesan sesuai properti `message` dari respons backend (contoh: `"Siswa berhasil ditambahkan."`).
   - Khusus pendaftaran siswa: dialog modal sukses yang menampilkan kode identitas permanen (`student_id`) dengan tombol "Salin Kode" (D-58).
   - Modal form otomatis tertutup dan data tabel di-*refetch* secara otomatis.
4. **Error State:**
   - Menampilkan alert banner merah jika terjadi galat sistem (500) atau koneksi putus.
   - Menampilkan pesan error validasi spesifik di bawah input masing-masing jika terjadi galat 400 Bad Request.
   - Dialog peringatan khusus jika terjadi penolakan referensial (seperti pesan `"CLASS_NOT_EMPTY"` atau `"SUBJECT_IN_USE"`).

---

## 8. PEMETAAN API CLIENT (API MAPPING) SETIAP HALAMAN

Rujukan pemanggilan endpoint untuk setiap halaman:

| Halaman | Aksi Pengguna | Metode & Endpoint Backend | Data Request (Payload) | Respons yang Digunakan |
| :--- | :--- | :--- | :--- | :--- |
| `/login` | Submit formulir login | `POST /api/v1/auth/login` | `{ usernameOrEmail, password }` | Simpan `access_token` di memori, simpan profil user, redirect ke `/`. |
| Layout Shell | Klik tombol Keluar | `POST /api/v1/auth/logout` | `{}` (dengan Bearer token) | Bersihkan store memori, redirect ke `/login`. |
| Layout Shell | Init aplikasi | `GET /api/v1/auth/me` | Tanpa payload | Verifikasi integritas sesi & role ADMIN. |
| Layout Shell | Status server | `GET /api/v1/health` | Tanpa payload | Status DB green check. |
| `/profil-sekolah` | Buka halaman | `GET /api/v1/school-profile` | Tanpa payload | Tampilkan form data profil sekolah. |
| `/profil-sekolah` | Simpan profil | `PATCH /api/v1/school-profile`| `{ school_name, timezone, logo_path }` | Update state, tampilkan toast sukses. |
| `/rombel` | Buka halaman | `GET /api/v1/classes` | Tanpa payload | Render tabel rombel dengan jumlah siswa. |
| `/rombel` | Tambah rombel | `POST /api/v1/classes` | `{ name, grade_level }` | Tambah baris baru, tutup modal. |
| `/rombel` | Edit rombel | `PATCH /api/v1/classes/:id` | `{ name, grade_level }` | Update baris kelas. |
| `/rombel` | Hapus rombel | `DELETE /api/v1/classes/:id` | Tanpa payload | Hapus baris atau tampilkan alert jika ada siswa. |
| `/rombel/[id]` | Buka detail | `GET /api/v1/classes/:id` | Param `:id` | Tampilkan detail kelas & daftar siswa di dalamnya. |
| `/mata-pelajaran` | Buka halaman | `GET /api/v1/subjects` | Tanpa payload | Render tabel daftar mata pelajaran. |
| `/mata-pelajaran` | Tambah mapel | `POST /api/v1/subjects` | `{ name, is_active }` | Tambah baris mapel baru. |
| `/mata-pelajaran` | Edit mapel | `PATCH /api/v1/subjects/:id` | `{ name, is_active }` | Update nama / status mapel. |
| `/mata-pelajaran` | Hapus mapel | `DELETE /api/v1/subjects/:id` | Tanpa payload | Hapus mapel (dicegah jika berpaut soal). |
| `/staf` | Buka halaman | `GET /api/v1/admin/users` | Tanpa payload | Render tabel staf (password_hash aman/tersembunyi). |
| `/staf` | Tambah guru | `POST /api/v1/admin/users` | `{ username, email, full_name, role: 'TEACHER', password }` | Tambah akun guru baru (D-67). Password awal diberikan langsung tanpa paksaan ganti sandi pada login pertama (D-68). |
| `/staf` | Nonaktifkan | `PATCH /api/v1/admin/users/:id` | `{ is_active: false }` | Update status, revokasi instan D-52. |
| `/siswa` | Buka halaman | `GET /api/v1/admin/students` | Query: `class_group_id`, `search` | Render tabel roster siswa. |
| `/siswa` | Tambah tunggal (D-58)| `POST /api/v1/admin/students` | `{ class_group_id, full_name, student_id }` | Tambah siswa dengan ID permanen/NIS resmi, auto-normalisasi nama di backend. |
| `/siswa` | Impor massal (D-58)| `POST /api/v1/admin/students/bulk` | `{ class_group_id, students: [{ student_id, full_name }, ...] }` | Gunakan properti tingkat atas: `response.count` dan `response.data`. |
| `/siswa` | Ubah siswa (D-62)| `PATCH /api/v1/admin/students/:id` | `{ full_name, class_group_id (jika 0 attempt), is_active }` | Pindah rombel diblokir UI jika siswa punya riwayat ujian. |
| `/siswa` | Hapus siswa (D-62)| `DELETE /api/v1/admin/students/:id` | Tanpa payload | Eksekusi D-62 (hard delete jika 0 attempt, deaktifasi jika ada riwayat). |
| `/sesi-operasional`| Buka halaman | `GET /api/v1/operational-session` | Tanpa payload | Tampilkan jam penguncian & toggle sesi. |
| `/sesi-operasional`| Simpan sesi | `PATCH /api/v1/operational-session`| `{ lock_time, is_manually_closed }` | Simpan jam batas ujian baru & penutupan darurat. |
| `/kontrol-akses` | Buka halaman | `GET /api/v1/classes`<br>`GET /api/v1/exams`<br>`GET /api/v1/exam-access` | Query: `class_group_id` | Render tabel status akses ujian kelas (W11), chip rombel, dan daftar ujian siap Guru. |
| `/kontrol-akses` | Ubah status / jadwal | `PATCH /api/v1/exam-access/:id` | `{ access_status, auto_open_at, auto_close_at }` | Buka akses (OPEN), tutup (ACCESS_CLOSED), selesai (COMPLETED), atau simpan jadwal otomatis. |
| `/kontrol-akses` | Pasang override manual | `POST /api/v1/exam-access/:id/override` | `{ override_status: 'FORCE_OPEN' \| 'LOCKED_CLOSED' }` | Terapkan override manual preseden tertinggi (D-59). |
| `/kontrol-akses` | Reset override | `POST /api/v1/exam-access/:id/reset-override` | Tanpa payload | Kembalikan evaluasi akses ke jadwal otomatis scheduler. |
| `/audit-log` | Buka halaman | `GET /api/v1/audit-logs` | Query: `page`, `limit`, `action` | Render tabel audit log append-only & pagination. |
| `/keamanan` | Buka halaman | `GET /api/v1/security-events` | Query: `page`, `limit`, `event_type` | Render tabel insiden keamanan siswa. |

---

## 9. KRITERIA PENERIMAAN UI DAN INTEGRASI (ACCEPTANCE CRITERIA)

Pengembangan tiket `ST4-11` dinyatakan selesai jika memenuhi seluruh kriteria berikut:

1. **AC-ST4-11-01 (Autentikasi & Guard Client-Side):**
   - Admin berhasil login, menyimpan access token secara eksklusif di memori aplikasi, dan menerima HttpOnly cookie `refresh_token`.
   - Single-flight silent refresh berjalan mulus saat beberapa request konkuren menerima HTTP 401, dengan batas retry maksimal 1 kali dan penanganan pembersihan sesi terarah ke `/login` jika refresh gagal.
   - Client-side Auth Provider mengamankan rute internal tanpa bergantung pada pembacaan memori oleh Next.js edge middleware.
2. **AC-ST4-11-02 (Manajemen Data Master Institusi):**
   - Halaman `/profil-sekolah`, `/rombel`, dan `/mata-pelajaran` mampu menampilkan data, melakukan penambahan, perubahan, dan penolakan operasi yang melanggar integritas (seperti grade > 6 atau hapus rombel berkonten).
3. **AC-ST4-11-03 (Manajemen Akun Staf & Revokasi D-52):**
   - Halaman `/staf` berhasil menampilkan daftar staf tanpa mengekspos `password_hash`.
   - Mengubah status staf ke nonaktif (`is_active: false`) langsung memutuskan sesi staf yang bersangkutan di backend.
4. **AC-ST4-11-04 (Roster Siswa D-58 & D-62):**
   - Pendaftaran siswa tunggal dan impor massal menerima input NIS / `student_id` resmi sekolah sesuai D-58 dan Prototype W19 L848 (disediakan tombol bantu format ID standar jika dibutuhkan). Kode permanen ditampilkan dengan tombol salin kode pada modal sukses.
   - Pemindahan rombel kelas otomatis dinonaktifkan (disabled) pada UI jika siswa telah memiliki riwayat ujian lampau, dengan penjelasan visual yang jelas (D-62).
   - Tombol hapus siswa secara otomatis menerapkan logika D-62: menghapus bersih jika 0 attempt, atau menonaktifkan akun jika telah memiliki riwayat ujian.
5. **AC-ST4-11-05 (Sesi Operasional & Audit Trail):**
   - Halaman `/sesi-operasional` dapat memperbarui jam penguncian ujian harian dan memicu penutupan darurat sesi.
   - Halaman `/audit-log` dan `/keamanan` menampilkan data dengan paginasi, filter, dan stempel waktu berzona waktu `Asia/Makassar` (WITA).
6. **AC-ST4-11-06 (Bebas dari Modul Soal & Nilai D-50):**
   - Tidak ada satu pun navigasi, tombol, atau formulir untuk pembuatan soal, penilaian jawaban siswa, atau publikasi nilai pada Web Portal Admin.
7. **AC-ST4-11-07 (Kontrol Akses Ujian Per Kelas D-39 & D-59):**
   - Halaman `/kontrol-akses` (W11) berhasil menampilkan daftar ujian siap pakai per rombel kelas beserta status aksesnya (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`).
   - Admin dapat membuka, menutup sementara, menyelesaikan permanen, menyetel jadwal buka/tutup otomatis, mengaktifkan override manual (`FORCE_OPEN` / `LOCKED_CLOSED`), dan me-reset override ke jadwal otomatis.

---

## 10. DEPENDENSI DAN HAL YANG MASIH TERBUKA (OPEN QUESTIONS)

1. **Status OQ-01 (Jam Penguncian Default):**  
   Batas jam operasional bawaan `16:00:00` adalah nilai konfigurasi awal dinamis pada `operational_sessions`, bukan hardcode mati. Antarmuka `/sesi-operasional` memungkinkan Admin mengubahnya sewaktu-waktu sesuai kebijakan SDIT Al-Farih.
2. **Kejelasan Cakupan Pemantauan Pengerjaan Ujian (W13 per D-71):**  
   - Pada prototype Stage 3, W13 (`/results` / `/monitoring`) adalah antarmuka pemantauan status pengerjaan siswa yang terhubung dengan antrean nilai Guru.
   - Pada backend, kueri daftar percobaan siswa dilayani oleh `GradingController.getGradingQueue` yang dibatasi `@Roles('TEACHER')`. Admin ditolak 403 Forbidden demi mematuhi `D-50`.
   - **Keputusan Resmi (D-71):**
     - *Pemantauan Status Akses & Jadwal Rombel:* Ditangani 100% oleh halaman `/kontrol-akses` (W11) yang masuk ke dalam lingkup ST4-11.
     - *Pemantauan Percobaan Individu Siswa (W13):* Dialokasikan ke tiket `ST4-12` (Portal Guru & Penilaian) dengan mencakup hak akses read-only bagi Admin.
     - **Syarat Wajib ST4-12:**
       1. Admin bisa melihat status pengerjaan siswa (`IN_PROGRESS`, `SUBMITTED`, dsb.).
       2. Admin tidak bisa menilai jawaban siswa.
       3. Admin tidak bisa mengubah atau menerbitkan nilai.
       4. Backend menyediakan otorisasi read-only khusus Admin (dilarang membuka endpoint grading Guru untuk Admin demi kepatuhan RBAC D-50).
     - **Dampak terhadap ST4-11:** W13 **bukan alasan otomatis untuk menahan ST4-11**. Tiket ST4-11 tetap fokus pada 12 rute inti Admin dan W11 (`/kontrol-akses`), sementara slot tombol navigasi disiapkan untuk menghubungkan W13 saat ST4-12 selesai.
3. **Ketiadaan Modul Upload Multipart Media:**  
   Formulir profil sekolah hanya menyediakan input teks untuk URI logo (`logo_path`). Fitur unggah file fisik gambar di-drop dan ditunda hingga implementasi media storage pada tiket `ST4-12` (`D-37`).
4. **Pemberitahuan Ekspor Excel:**  
   Tombol ekspor data roster/staf ke format Excel `.xlsx` ditunda ke pengerjaan modul terpusat `ExportModule` pada Fase C (`ST4-12`).
5. **Keputusan Resmi Pemilik Proyek atas Pertanyaan Kebijakan (3 November 2026):**
   - *Q1 (Kebijakan Admin Tunggal / D-67):* Sekolah SDIT Al-Farih hanya memiliki 1 akun Admin. Form penambahan staf murni hanya untuk pendaftaran Guru (`role = 'TEACHER'`). Form tidak menyediakan opsi membuat Admin lain.
   - *Q2 (Kebijakan Sandi Guru / D-68):* Sandi awal dibuat/diberikan langsung oleh Admin. Guru TIDAK diwajibkan mengganti kata sandi saat login pertama kali (`must_change_password` tidak memblokir akses). Penggantian kata sandi bersifat opsional dan ditangani terpisah.
   - *Q3 (Prioritas Penutupan Darurat Global / D-69):* Sakelar penutupan darurat sesi operasional global (`is_manually_closed = true`) berlaku mutlak mengesampingkan status override manual kelas individual (`FORCE_OPEN`). Seluruh pembukaan ujian baru tertutup saat penutupan darurat aktif.
   - *Q4 (Struktur Baku 8 Rombel Kelas / D-70):* Rombel sekolah terdiri dari tepat 8 kelas: 3A, 3B, 4A, 4B, 5A, 5B, 6A, dan 6B. Sistem dan seeder tidak mengasumsikan kelas 1A–2B.
   - *Q5 (Batasan Peran Admin vs Guru, Layar W11, dan Pemantauan W13 / D-71 — OPSI B DISETUJUI PEMILIK PROYEK):* Admin memegang kendali operasional via W11 (`/kontrol-akses`) pada ST4-11 (12 rute definitif). Sesuai pilihan resmi Pemilik Proyek (Opsi B), layar W13 (Pemantauan Pengerjaan Siswa) dialokasikan ke tiket ST4-12 (Portal Guru & Penilaian) sebagai modul bersama Guru & Admin. Pada ST4-12, backend menyediakan kueri read-only attempt yang dapat diakses Admin tanpa hak penilaian. Halaman W11 di ST4-11 menyiapkan slot tombol "Pantau Siswa" sebagai tautan navigasi.
