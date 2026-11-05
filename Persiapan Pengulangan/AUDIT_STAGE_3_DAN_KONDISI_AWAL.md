# DOKUMEN AUDIT MASTER: STAGE 3 DAN KONDISI AKTUAL PROYEK
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Lokasi Berkas: `Persiapan Pengulangan/AUDIT_STAGE_3_DAN_KONDISI_AWAL.md`**  
**Tanggal Audit: 5 November 2026**  
**Status: Dokumen Resmi Persiapan Pengulangan & Rekonstruksi Frontend**

---

## 1. KONDISI AKTUAL STAGE 3 (ACUAN RESMI / GOLDEN MASTER)

Stage 3 adalah fase perancangan visual, tata letak, dan purwarupa interaktif yang diselesaikan pada **1 November 2026** dengan konsep desain **"Clean Slate & Calm Precision"** (Slate/Zinc `#0D1526`, border halus `#E3E8F0`, tipografi ramah anak dan guru).

### A. Komponen Prototype yang Tersedia di `prototype/`
1. **Prototype Web Guru & Admin (`prototype/web/`):**
   * Menggabungkan 24 alur kerja (Layar **W01 hingga W24**) dalam satu aplikasi Single Page Application (SPA) mandiri.
   * Dilengkapi fitur pengubah peran (*Role Switcher*) di header demo: peran `Admin` atau `Teacher` (Guru), yang secara dinamis menampilkan hak akses menu, tombol aksi, dan pesan penolakan (*denied message*).
   * Memiliki simulasi state global (5 status wajib: *Normal, Loading, Empty, Error, Denied*).
2. **Prototype Android Siswa (`prototype/android/`):**
   * Berkas `index.html`, `android.js`, dan `android.css` yang mereplikasi tampilan tablet/HP siswa: layar login PIN & NIS, panduan ujian, lembar pengerjaan butir soal, navigasi daftar soal, dialog konfirmasi kirim, dan penguncian sesi.
3. **Simulasi Penyimpanan Data (`prototype/assets/sim-store.js`):**
   * Memuat data contoh lengkap SDIT Al-Farih: 8 rombel kelas (3A sampai 6B), daftar mata pelajaran (PAI, Bahasa Arab, Matematika, IPAS, PJOK), bank soal contoh (PG, Isian, Benar/Salah, Esai Arab/Indonesia), serta riwayat sesi ujian.
4. **Kumpulan Skenario Uji Visual (`prototype/tests/`):**
   * Terdapat 8 berkas HTML pengujian mandiri: `stage3-tests.html`, `uat-scenarios.html`, `editor-visual-showcase.html`, `test-editor-features.html`, `test-fn01-d62.html`, `test-fn02-d64.html`, `test-fn03-d50.html`, dan `test-fn04-d63.html`.

### B. Matriks 24 Layar Prototype Stage 3 (W01–W24)
* **W01:** Login Guru / Admin (Nucleus layout, logo 3-balok EdUji `#0D1526`, input `.nucleus-field`).
* **W02:** Ganti Kata Sandi Pertama Kali (Wajib ganti password dev).
* **W03:** Kerangka Aplikasi (Two-pane scroll, Collapsible Icon-Rail 60px $\leftrightarrow$ 264px, Header 52px, Jam WITA).
* **W04:** Dashboard Utama Administrator (Ringkasan operasional ujian sekolah lintas kelas).
* **W05:** Dashboard Utama Guru (Kartu metrik Slate, antrean tugas esai `.todo`, kartu kelas 4 baris `.cls-card`).
* **W06:** Bank Soal (Repositori butir soal guru, pencarian, filter mapel).
* **W07:** Pembuat Soal (Editor 4 tipe soal: Pilihan Ganda, Benar/Salah, Isian Singkat, Esai Panjang).
* **W08:** Pratinjau Keterbacaan Siswa (Font 16px, dukungan deteksi teks Arab RTL & font Amiri).
* **W09:** Wadah Ujian (Paket ujian guru, status draf, aktif, diarsipkan).
* **W10:** Wizard Buat Wadah Ujian Baru (Pengisian judul, pilihan kelas target, alokasi butir soal).
* **W11:** Kontrol Akses Ujian Admin (Buka/tutup akses kelas, token aktivasi dinamis).
* **W12:** Pemantauan Langsung Ujian (Live monitoring per kelas & per ujian).
* **W13:** Rekap Nilai & Hasil Ujian (Nilai otomatis server, indikator keterlambatan LATE).
* **W14:** Rincian Lembar Jawaban Siswa (Pemeriksaan per butir, kunci rujukan staf).
* **W15:** Pemeriksaan Manual Esai (Fast Grading: penilaian skor cepat dan catatan evaluasi).
* **W16:** Ringkasan / Berita Acara Ujian & Kartu Peserta.
* **W17:** Publikasi Hasil Ujian (Kewenangan guru mempublikasikan nilai per rombel ke siswa).
* **W18:** Pengelolaan Izin Remedial (Guru menerbitkan/mencabut izin remedial tanpa izin admin).
* **W19:** Data Master Sekolah Admin (Kelola akun guru, roster siswa 8 kelas 3A-6B, mapel).
* **W20:** Pengaturan Operasional & Profil Sekolah (Jam kunci sesi operasional sekolah).
* **W21:** Audit Log & Peristiwa Keamanan (Indikasi perpindahan tab, deviasi waktu, audit jejak staf).
* **W22:** Pusat Notifikasi Operasional (Pemberitahuan lembar jawaban masuk, esai butuh periksa).
* **W23:** Pengaturan Akun Pribadi (Profil pengguna dan pembaruan kata sandi).
* **W24:** Galeri 5 State Global (Visualisasi Empty State, Loading, Error State, Denied).

---

## 2. TEKNOLOGI YANG DIGUNAKAN DI SETIAP SUBSISTEM

Berikut adalah pemetaan teknologi secara detail di setiap bagian repository EduExamm:

```
EduExamm/
├── prototype/          → Vanilla HTML5, Vanilla JS, Custom CSS murni (~70KB), Google Fonts CDN
├── backend/            → NestJS 11, TypeScript 5.6, PostgreSQL 16, pg Driver, bcryptjs, JWT
├── frontend/teacher/   → Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS 3.4
├── frontend/admin/     → Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS 3.4
└── android/            → Android Native, Kotlin, Gradle Kotlin DSL, Room SQLite
```

### Rincian Perbandingan Teknologi:

| Parameter | 1. Prototype Stage 3 (`prototype/`) | 2. Backend Produksi (`backend/`) | 3. Portal Guru (`frontend/teacher/`) | 4. Portal Admin (`frontend/admin/`) | 5. Klien Siswa (`android/`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Framework** | **TIDAK ADA** (Vanilla HTML5) | **NestJS 11** (Express Platform) | **Next.js 14.2.15** (App Router) | **Next.js 14** (App Router) | **Android SDK** (Gradle Native) |
| **Bahasa** | Vanilla JS (ES5 / ES6 Polos) | **TypeScript 5.6** (Strict Mode) | **TypeScript 5.6.3** | **TypeScript 5.6** | **Kotlin** |
| **Mesin UI / Styling** | **Custom CSS Murni** (`tokens.css` + `web.css` 3.368 baris) | N/A (Headless REST API) | **Tailwind CSS 3.4.14** | **Tailwind CSS 3.4** | XML Layout / Material Design |
| **Komponen shadcn/ui**| **TIDAK PAKAI** (Hanya inspirasi desain) | N/A | **TIDAK PAKAI** (Hanya class Tailwind kustom) | **TIDAK PAKAI** | N/A |
| **Database / Storage** | In-Memory Object (`sim-store.js`) | **PostgreSQL 16** via `pg` Pool (Port 5432) | In-Memory Token + HttpOnly Cookie | In-Memory Token + HttpOnly Cookie | **Room SQLite** (Offline-First) |
| **Autentikasi** | Simulasi switch variabel `S.role` | **JWT Dual-Token** (Access 15m, Refresh 7d) | Axios Interceptor + Single-flight refresh | Axios Interceptor | Session Token Siswa |
| **Ikonografi** | Inline SVG String | N/A | `lucide-react 0.453` | `lucide-react` | Vector Drawables Android |
| **Validasi & Form** | Validasi manual JavaScript | `class-validator` + `class-transformer` | `react-hook-form` + `zod 3.23` | `react-hook-form` + `zod` | Kotlin Data Validation |
| **Dependensi Eksternal**| **0 npm package** (Murni browser) | 16 packages (`exceljs`, `bcryptjs`, dll.) | 10 packages (`axios`, `clsx`, dll.) | 10 packages | Android Jetpack Libraries |

---

## 3. STRUKTUR PROYEK (TREE DIRECTORY & INTERKONEKSI)

```text
c:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm\
├── android/                             # Proyek Asli Aplikasi Android Siswa (Kotlin / Gradle)
│   ├── app/src/main/                    # Kode sumber Kotlin, Room Database, UI Siswa
│   └── build.gradle.kts                 # Konfigurasi build sistem Android
├── backend/                             # Server REST API EdUji (NestJS + PostgreSQL 16)
│   ├── src/
│   │   ├── auth/                        # Modul Autentikasi JWT, Passport, Refresh Cookie
│   │   ├── database/                    # Runner migrasi, seeder akun dev, pg pool
│   │   ├── exams/                       # Manajemen wadah ujian & pembukaan akses rombel
│   │   ├── grading/                     # Kalkulasi nilai otomatis & batch grade esai guru
│   │   ├── questions/                   # Bank soal guru (4 tipe soal & media)
│   │   ├── remedial-grants/             # Penerbitan dan pencabutan izin remedial
│   │   ├── operational-session/         # Penguncian jam operasional sekolah harian
│   │   └── export/                      # Pembuat berkas Excel (.xlsx) standar D-65
│   └── package.json                     # Port: 3000 (Prefix: /api/v1)
├── frontend/
│   ├── teacher/                         # Portal Guru Next.js (Port: 3002)
│   │   ├── src/app/                     # Halaman: Login, Dashboard, Bank Soal, Wadah, Pantau, Nilai, Remedial
│   │   ├── src/components/              # Layout shell, sidebar icon-rail, header, form soal
│   │   └── src/lib/                     # api-client Axios, auth-context, utils
│   └── admin/                           # Portal Administrator Next.js (Port: 3001)
│       └── src/app/                     # Halaman: Login, Dashboard Admin, Master Siswa, Staf, Sesi, Audit
├── prototype/                           # GOLDEN REFERENCE (Arsip Visual Stage 3 - Terkunci)
│   ├── assets/                          # tokens.css, web.css, sim-store.js, config.js
│   ├── web/                             # index.html, web-core.js, pages-1/2/3.js (W01-W24)
│   ├── android/                         # index.html, android.js, android.css (Simulasi Siswa)
│   └── tests/                           # 8 berkas HTML uji visual & skenario UAT
├── database/                            # Skrip SQL DDL & Seeder Referensi Sekolah
│   ├── schema/                          # DDL skema database PostgreSQL
│   └── seeds/                           # Data awal akun, kelas SDIT Al-Farih, mapel
├── docs/                                # Dokumentasi Lengkap Proyek (PRD, Arsitektur, Kontrak)
└── Persiapan Pengulangan/               # DOKUMEN AUDIT & PERSIAPAN REKONSTRUKSI
    └── AUDIT_STAGE_3_DAN_KONDISI_AWAL.md
```

### Jalur Interkoneksi Subsistem:
1. **Frontend Guru (`localhost:3002`)** $\rightarrow$ Request API proxy `/api/v1/*` ke **Backend NestJS (`localhost:3000`)**.
2. **Frontend Admin (`localhost:3001`)** $\rightarrow$ Request API proxy `/api/v1/*` ke **Backend NestJS (`localhost:3000`)**.
3. **Backend NestJS (`localhost:3000`)** $\rightarrow$ Eksekusi query database via TCP socket `127.0.0.1:5432` ke **PostgreSQL 16**.
4. **Prototype (`prototype/web/`)** $\rightarrow$ Berjalan independen di browser (port 8080 statis) sebagai pembanding visual.

---

## 4. FITUR YANG SUDAH ADA DAN BERFUNGSI PENUH

### A. Fitur pada Backend NestJS (`backend/`):
* **Autentikasi & Keamanan Sesi (OQ-07, D-07):**
  * Login identifier (username atau email), verifikasi kata sandi bcrypt (12 rounds).
  * Pengiriman short-lived Access Token (15 menit) dan HttpOnly Refresh Token Cookie (7 hari).
  * Silent refresh token endpoint (`/api/v1/auth/refresh`) dan logout instan.
* **Data Master Sekolah & Roster Siswa (W19):**
  * Manajemen 8 rombel kelas (Kelas 3A sampai 6B), mata pelajaran, akun guru, dan data siswa.
* **Manajemen Bank Soal Guru (W06–W08):**
  * CRUD butir soal mendukung 4 tipe: Pilihan Ganda (PG), Benar/Salah (BS), Isian Singkat (IS), dan Esai (ES).
  * Dukungan bobot soal kustom dan penyimpanan media gambar lokal.
* **Wadah Ujian & Kontrol Akses (W09–W11):**
  * Pembuatan wadah ujian oleh Guru, penautan butir soal bank, dan pemilihan kelas target.
  * Otorisasi pembukaan/penutupan jadwal ujian per kelas khusus akun Administrator (D-32, D-40).
* **Mesin Penilaian Otomatis & Penilaian Esai Manual (W13–W15):**
  * Nilai sementara otomatis dihitung langsung oleh server untuk butir PG, B/S, dan Isian.
  * Endpoint `/batch-grade` untuk penyimpanan massal nilai esai guru beserta catatan evaluasi.
  * Pencatatan timestamp server untuk deteksi lembar jawaban terlambat (status `LATE` - D-63).
* **Publikasi Hasil & Ekspor Excel Bersih (W17, D-65):**
  * Endpoint publikasi nilai per rombel ke portal siswa.
  * Generator berkas Excel `.xlsx` standar menggunakan `exceljs` yang memuat NIS, Nama, Skor Otomatis, Status Koreksi, dan Nilai Akhir.
* **Pengelolaan Izin Remedial (W18, D-40):**
  * Hak prerogatif Guru menerbitkan izin remedial per siswa tanpa persetujuan Admin.
* **Penguncian Sesi Operasional Sekolah (D-33):**
  * Scheduler otomatis mengunci aktivitas ujian di luar jam operasional harian sekolah.

### B. Fitur pada Prototype Stage 3 (`prototype/`):
* 24 Layar visual interaktif lengkap (W01–W24) dengan tata letak presisi.
* Collapsible Icon-Rail 60px / 264px dengan tooltip mengambang dan transisi halus.
* Format tipografi Arab RTL otomatis untuk soal PAI/Bahasa Arab SDIT Al-Farih.
* Skenario alur UAT lengkap untuk simulasi pengerjaan siswa hingga pemeriksaan guru.

---

## 5. BAGIAN YANG BELUM SELESAI / GAP AKTUAL

Meskipun backend telah selesai dan prototype memiliki desain lengkap, berikut adalah celah (*gap*) yang masih tersisa dan menjadi sumber ketidaksesuaian saat ini:

### 1. Disparitas Visual Frontend Next.js vs Prototype (Masalah Utama)
* **Kerapatan & Spasi Melenceng:** Pada `frontend/teacher`, pembuatan UI menggunakan class Tailwind utilitas menghasilkan proporsi padding, font-size, dan shadow yang tidak 1:1 dengan `web.css` milik prototype.
* **Sisa Elemen Template Pra-Rework:** Struktur kartu, tabel, dan warna pada portal guru implementasi lama masih terasa beraroma "template bawaan", belum sepenuhnya memancarkan estetika tenang ala Stage 3 (*Clean Slate*). Rework Stage 4 Rencana Kedua merekonstruksi ulang seluruh antarmuka ini.

### 2. Klien Siswa Android Native (`android/`):
* Berkas native Android di folder `android/` belum tuntas dihubungkan secara end-to-end dengan backend NestJS port 3000 melalui protokol jaringan offline LAN sekolah. Saat ini pengerjaan siswa baru berupa simulasi di `prototype/android/`.

### 3. Pemisahan Aplikasi Admin vs Guru:
* Prototype menggabungkan Guru dan Admin dalam satu shell menggunakan tombol switch demo.
* Di kodingan nyata, aplikasi terpecah menjadi `frontend/admin` (port 3001) dan `frontend/teacher` (port 3002). Layar admin (W04 Dashboard Admin, W11 Kontrol Akses, W19 Master Data, W20 Profil Sekolah, W21 Audit Log) belum diselaraskan ke standar Stage 3.

### 4. Template Cetak Fisik / Kartu Ujian (W16):
* Berkas cetak fisik kartu peserta ujian dan berita acara belum memiliki stylesheet `@media print` resmi di frontend.

### 5. Pengujian Beban Bersamaan (Concurrent Load Test):
* Belum dilakukan simulasi beban nyata (*stress test*) untuk 100+ koneksi siswa serentak pada perangkat server Mini PC offline.

---

## 6. BUKTI AUDIT & MASALAH YANG MASIH TERSISA

### A. Bukti Audit Empiris (Empirical Evidence)
1. **Bukti Integritas Git Tag Prototype:**
   * Commit acuan resmi prototype: `b7835d06ab8bdc497ed8edac65061241acb0cfd2` (1 Nov 2026).
   * Tag pelindung yang telah terpasang: `golden-prototype-stage3`.
   * Perintah `git diff golden-prototype-stage3 -- prototype/` menghasilkan **0 baris perbedaan** (100% utuh).
2. **Bukti Keutuhan Backend (Backend Freeze):**
   * Perintah `git diff checkpoint-pre-frontend-alignment -- backend/` menghasilkan output **KOSONG** (0 byte berubah). Seluruh kode backend, skema PostgreSQL, dan API contracts tidak ada yang terganggu selama pengerjaan frontend.
3. **Bukti Zero External CDN:**
   * Pemindaian seluruh file di `frontend/teacher/src/` membuktikan **tidak ada satu pun pemanggilan URL CDN eksternal** (`http://` atau `https://`). Seluruh font dan ikon berjalan secara lokal (memenuhi syarat CBT Offline-First).
4. **Bukti Kesiapan Database & Backend:**
   * Layanan Windows `postgresql-x64-16` berstatus **Running**.
   * Backend NestJS pada port 3000 berhasil melakukan autentikasi login untuk akun `guru` dan `admin` dengan status respons HTTP `200 OK (success: true)`.

### B. Masalah yang Masih Tersisa (Remaining Issues) & Catatan Kritis
1. **Perbedaan Mesin Styling (Akar Masalah):**
   * Mengonversi 3.368 baris CSS kustom (`web.css`) ke class Tailwind utilitas secara tebak-tebakan terbukti menghasilkan tampilan yang tidak memuaskan pengguna.
   * **Rekomendasi Teknis:** Pada persiapan pengulangan, pendekatan terbaik adalah **mengimpor langsung berkas `tokens.css` dan `web.css` milik prototype ke dalam Next.js**, sehingga komponen React merender class CSS yang sama persis tanpa distorsi.
2. **Ketergantungan Sesi Dev Server:**
   * Saat proses build atau server restart, sesi browser lokal di port 3002 ter-reset sehingga pengguna harus memasukkan kembali akun `guru` / `GuruEduJi2026!`.
3. **Metodologi Pengerjaan yang Harus Diubah:**
   * Pengerjaan massal (banyak layar sekaligus) menimbulkan risiko ketidaksesuaian yang sulit dikontrol.
   * **Solusi Pengulangan:** Pengerjaan wajib dilakukan **1 layar demi 1 layar**, diuji berdampingan dengan prototipe port 8080, dan diverifikasi langsung oleh pengguna sebelum lanjut ke layar berikutnya.

---

*Dokumen ini menyajikan kondisi faktual apa adanya, tanpa klaim palsu, sebagai landasan resmi sebelum langkah pengulangan dimulai.*
