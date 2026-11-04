# ST4-12 — PRE-CODING HANDOFF: WEB PORTAL GURU & MODUL PENILAIAN

> **Dokumen Identifikasi:** `docs/architecture/ST4_12_PRE_CODING_HANDOFF.md`  
> **Status:** REVIEW & APPROVAL PENDING (Panduan Teknis Pelaksana Koding Antarmuka Guru)  
> **Tanggal Penyusunan:** 3 November 2026  
> **Target Tiket:** `ST4-12` (Web Portal Guru & Modul Penilaian)  
> **Basis Teknologi Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide React  
> **Basis Backend:** REST API NestJS (`/api/v1/`), PostgreSQL 16 (`eduji_db`)  
> **Dokumen Rujukan Pendamping:** [`ST4_12_API_CONTRACT.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_12_API_CONTRACT.md), `docs/DECISION_LOG.md`, `docs/PRD.md`, `docs/APP_FLOW.md`  
> **Direktori Sumber Frontend:** `frontend/teacher/`  
> **Port Dev/Start Frontend:** `3002` (terisolasi dari Admin `3001` dan Backend `3000`)

---

## 1. RUANG LINGKUP PORTAL GURU & KEWENANGAN AKADEMIK

Web Portal Guru EdUji dirancang sebagai pusat kerja akademik terpadu bagi Dewan Guru SDIT Al-Farih. Portal ini memiliki tanggung jawab penuh atas siklus hidup akademik ujian sekolah:

### Batasan Tanggung Jawab & Hak Eksklusif Peran Guru:
1. **Hak Cipta & Repositori Bank Soal (W06, W07, W08):**
   - Guru mengelola bank soal miliknya dengan dukungan 4 variasi tipe soal: Pilihan Ganda (PG), Benar/Salah (B/S), Jawaban Singkat (dengan normalisasi variasi kunci `alt_keys` per `D-64`), dan Esai (dengan pedoman/rubrik penilaian).
   - Menyediakan fitur pratinjau butir soal dengan tipografi keterbacaan siswa (16px) disertai panel informasi kunci jawaban khusus staf pendidik.
   - Mengunggah file fisik gambar ilustrasi butir soal via helper lokal untuk mengisi kolom string `Question.attachment_ref` (selaras dengan penundaan `FileAsset` D-37).
2. **Perakitan Wadah Ujian (W09, W10):**
   - Guru merakit paket ujian, memilih butir soal dari bank soal, menetapkan bobot butir, dan menentukan rombel kelas sasaran (3A s.d. 6B per `D-70`).
   - **Status Awal Tidak Membuka Akses (`D-32`, `D-40`):** Menyimpan wadah ujian secara otomatis mengaitkan rombel kelas sasaran dengan status awal `NOT_OPEN`. Pembukaan akses ujian kepada siswa merupakan domain operasional Administrator di W11 (`/kontrol-akses`).
   - Siklus hidup ujian: dapat dihapus jika 0 attempt, dan diarsipkan (`is_archived: true`) jika telah memiliki riwayat pengerjaan siswa (`D-53`).
3. **Pemeriksaan & Koreksi Nilai Murni Milik Guru (`D-50`):**
   - Seluruh pemeriksaan lembar jawaban esai dan penetapan skor akhir berada 100% pada kewenangan Guru. Admin dilarang menyunting nilai.
   - Seluruh jawaban berstatus terlambat (`arrival_status = 'LATE'`) tetap tersimpan dan dinilai secara independen oleh Guru tanpa memerlukan persetujuan Admin (`D-63`).
   - Setiap koreksi nilai tercatat ke dalam histori penilaian audit (`teacher_notes`, skor lama, skor baru).
4. **Publikasi Hasil Ujian & Ekspor Excel Bersih (W17, `D-65`):**
   - Guru mempublikasikan hasil ujian per kelas setelah koreksi esai selesai (`D-50`).
   - Pengunduhan berkas rekapitulasi nilai format Excel (`.xlsx`) standar yang bersih, rapi, dan mudah diedit di LibreOffice Calc / MS Excel / Google Sheets (`D-65`).
5. **Pemberian & Pencabutan Izin Remedial Siswa (W18, `D-40`):**
   - Guru berwenang memberikan izin remedial (percobaan ke-2) kepada siswa tertentu, mengatur batas waktu berlaku, dan menetapkan opsi pengerjaan di luar jam sekolah.
   - Guru dapat mencabut izin remedial sebelum digunakan siswa.
6. **Layar Pemantauan Bersama W13 & Read-Only Admin (`D-71`):**
   - Layar W13 menyajikan rekap status pengerjaan siswa (`IN_PROGRESS`, `SUBMITTED`, `LATE`), skor sementara otomatis, dan status koreksi esai.
   - Admin diberikan endpoint kueri khusus read-only (`GET /api/v1/exams/:id/monitoring`) agar dapat memantau status pengerjaan siswa tanpa memiliki akses ke tombol koreksi atau mutasi skor.

---

## 2. DAFTAR HALAMAN DAN ROUTING NEXT.JS (APP ROUTER)

Struktur perutean file Next.js ditempatkan pada direktori `frontend/teacher/src/app/` (Total: **12 Rute Halaman Definitif**):

| No | Path Route URL | Berkas Halaman Next.js | Nama Halaman | Fungsi & Target Interaksi | Akses Guard |
|:---:|:---|:---|:---|:---|:---:|
| 1 | `/login` | `app/login/page.tsx` | Masuk Log Guru | Formulir login akun guru. Menerbitkan access token dan refresh cookie. | Publik (Guest) |
| 2 | `/` | `app/page.tsx` | Dashboard Utama | Ringkasan tugas guru: antrean esai perlu diperiksa, wadah ujian aktif, bank soal, dan remedial aktif. | Auth (TEACHER) |
| 3 | `/bank-soal` | `app/bank-soal/page.tsx` | Bank Soal | Tabel repositori butir soal dengan filter mapel, tipe soal, pencarian, dan tombol aksi. | Auth (TEACHER) |
| 4 | `/bank-soal/buat` | `app/bank-soal/buat/page.tsx` | Buat Soal Baru | Editor soal komprehensif: 4 tipe soal, kunci jawaban, variasi `alt_keys`, rubrik esai, dan unggah gambar. | Auth (TEACHER) |
| 5 | `/bank-soal/[id]` | `app/bank-soal/[id]/page.tsx` | Detail & Edit Soal | Pratinjau soal (mode siswa 16px & kunci staf) serta penyuntingan butir soal yang sudah ada. | Auth (TEACHER) |
| 6 | `/wadah-ujian` | `app/wadah-ujian/page.tsx` | Daftar Wadah Ujian | Tabel daftar paket ujian, filter mapel, status arsip, dan tombol buat wadah ujian baru. | Auth (TEACHER) |
| 7 | `/wadah-ujian/buat` | `app/wadah-ujian/buat/page.tsx`| Buat Wadah Ujian | Wizard perakitan ujian: judul, mapel, kelas target (3A–6B), pilih soal dari bank soal, dan susun urutan. | Auth (TEACHER) |
| 8 | `/wadah-ujian/[id]` | `app/wadah-ujian/[id]/page.tsx`| Detail & Susunan Ujian | Rincian wadah ujian, daftar soal terpasang, bobot, pengurutan ulang, dan status akses rombel. | Auth (TEACHER) |
| 9 | `/pemantauan` | `app/pemantauan/page.tsx` | Pemantauan & Rekap Hasil| Layar W12/W13: status live pengerjaan siswa, filter kelas, skor sementara otomatis vs nilai akhir. | Auth (TEACHER) |
| 10 | `/penilaian/[id]` | `app/penilaian/[id]/page.tsx` | Koreksi Jawaban Esai | Layar W14/W15: lembar periksa detail jawaban siswa, input nilai esai, catatan guru, dan toleransi keterlambatan. | Auth (TEACHER) |
| 11 | `/publikasi` | `app/publikasi/page.tsx` | Publikasi & Ekspor Nilai | Layar W17: tabel status kelulusan koreksi per kelas, tombol Publikasikan Nilai, dan tombol Ekspor Excel (.xlsx). | Auth (TEACHER) |
| 12 | `/remedial` | `app/remedial/page.tsx` | Manajemen Remedial | Layar W18: tabel izin remedial siswa, modal terbitkan remedial baru, konfigurasi batas waktu, dan cabut izin. | Auth (TEACHER) |

---

## 3. NAVIGASI, LAYOUT, DAN HAK AKSES GUARD

### 3.1 Struktur Shell Layout Guru
1. **Sidebar Navigasi Tetap (Desktop Left Sidebar):**
   - Logo & Nama Produk: `EdUji` (dikunci sistem per `D-61`).
   - Identitas Lembaga: `SDIT Al-Farih` (diambil dari `GET /school-profile`).
   - Badge Peran: `PORTAL GURU` (warna tema: Emerald / Indigo elegan).
   - Menu Navigasi:
     1. Dashboard (`/`)
     2. Bank Soal (`/bank-soal`)
     3. Wadah Ujian (`/wadah-ujian`)
     4. Pemantauan & Hasil (`/pemantauan`)
     5. Publikasi & Ekspor (`/publikasi`)
     6. Izin Remedial (`/remedial`)
2. **Top Header Bar:**
   - Indikator Status Sesi Operasional Sekolah (Waktu WITA Asia/Makassar).
   - Profil Guru Aktif (Nama Guru, NIP/Username).
   - Tombol Keluar Log (`Logout`).
3. **Penyekat Hak Akses (`useAuthGuard`):**
   - Jika pengguna belum login $\rightarrow$ redirect ke `/login`.
   - Jika pengguna login dengan peran `ADMIN` $\rightarrow$ tampilkan banner edukasi: *"Anda masuk sebagai Administrator. Halaman ini khusus untuk Dewan Guru. Silakan menuju Portal Admin di port 3001."* dengan tautan langsung.

---

## 4. ARSITEKTUR KOMPONEN UI & DESIGN SYSTEM

1. **Prinsip Tampilan 5 State Global (W24):**
   - **Loading:** Tampilkan Skeleton placeholder beranimasi halus.
   - **Empty:** Tampilkan ilustrasi/ikon ramah dengan pesan aksi kontekstual (misal: *"Bank soal masih kosong. Buat soal pertama Anda."*).
   - **Error:** Pesan galat deskriptif dengan tombol coba lagi.
   - **Offline / Disconnected:** Indikator visual bahwa jaringan terputus.
   - **Success Feedback:** Toast notifikasi hijau setelah operasi simpan/publikasi.
2. **Tipografi Soal (Keterbacaan Siswa 16px):**
   - Pada Pratinjau Soal (W08), teks konten soal menggunakan ukuran font minimal `16px` (`text-base` / `leading-relaxed`) agar mencerminkan keterbacaan aktual pada tablet/layar siswa.
3. **Pembedaan Nilai Transparan (W13):**
   - Tiga kolom nilai wajib disajikan secara eksplisit tanpa penggabungan semu:
     1. `Nilai Sementara (Otomatis)`: Hasil perhitungan mesin untuk butir PG, B/S, dan Isian Singkat.
     2. `Status Koreksi`: Indikator `Perlu Diperiksa (N Esai)` atau `Selesai Diperiksa`.
     3. `Nilai Akhir`: Bertuliskan *"Belum Final"* hingga seluruh butir esai dinilai dan dinyatakan final oleh Guru.

---

## 5. SPESIFIKASI BACKEND PENDUKUNG DIKERJAKAN DI ST4-12

Untuk mendukung fitur antarmuka Guru secara optimal, backend NestJS dilengkapi dengan 3 modul/fitur pendukung:

### 5.1 Modul Media Storage Helper (`MediaModule` — `POST /api/v1/media/upload`)
- **Status Keputusan D-37:** Entitas tabel database `FileAsset` tetap ditunda untuk MVP per D-37. Modul ini berfungsi murni sebagai helper lokal untuk memproses upload fisik gambar soal dan mengembalikan string path untuk disimpan ke dalam kolom `Question.attachment_ref`.
- **Implementasi:** Controller `media.controller.ts` dengan multer disk storage pada direktori lokal `backend/uploads/questions/`.
- **Fungsi:** Menyimpan file gambar JPG/PNG/WebP untuk butir soal dan mengembalikan URL statis `/uploads/questions/...`.
- **Pengamanan (D-72):** Validasi MIME type dan batasan ukuran maksimal 5 MB (5 * 1024 * 1024 byte). File di bawah dan tepat 5 MB diterima; di atas 5 MB ditolak.

### 5.2 Modul Ekspor Excel (`ExportModule` — `GET /api/v1/export/exams/:id/grades`)
- **Implementasi:** Controller `export.controller.ts` dan service `export.service.ts` menggunakan library `exceljs`.
- **Fungsi:** Membaca data attempt siswa, memformat baris kolom rapi ber-border, header kolom berwarna, dan streaming response biner `.xlsx` per keputusan `D-65`.

### 5.3 Endpoint Kueri Read-Only Admin (`GET /api/v1/exams/:id/monitoring`)
- **Implementasi:** Endpoint pada `ExamsController` atau `GradingService` yang mengizinkan peran `ADMIN` dan `TEACHER` membaca data antrean pengerjaan siswa tanpa mengekspos endpoint mutasi skor.

---

## 6. RENCANA PENGUJIAN FRONTEND (JEST)

Pengujian unit test klien ditempatkan pada `frontend/teacher/src/lib/`:
1. `api-client.spec.ts`: Pengujian interceptor Axios, single-flight mutex refresh saat 401 ganda, dan base URL.
2. `utils.spec.ts`: Pengujian konversi waktu WITA Asia/Makassar, normalisasi `alt_keys` klien, kalkulasi skor bobot, dan CSS helper (`cn`).

---

## 7. KRITERIA PENERIMAAN TEKNIS (AC-ST4-12-01 s.d. AC-ST4-12-08)

- **`AC-ST4-12-01` (RBAC Mutlak Guru):** Seluruh aksi pembuatan soal, wadah ujian, penilaian esai, dan publikasi nilai hanya dapat diakses oleh peran `TEACHER`. Admin dilarang menyunting nilai.
- **`AC-ST4-12-02` (Dukungan 4 Tipe Soal & Alt Keys):** Editor soal mendukung PG, B/S, Isian Singkat, dan Esai; normalisasi `alt_keys` diterapkan sesuai `D-64`.
- **`AC-ST4-12-03` (Pemisahan Status Wadah Ujian):** Wadah ujian baru otomatis berstatus `NOT_OPEN` pada rombel target (`D-32`, `D-40`).
- **`AC-ST4-12-04` (Penilaian Esai & Histori Koreksi):** Lembar periksa W15 memungkinkan input skor esai, catatan guru, dan menyimpan jejak audit mutasi skor (`D-50`).
- **`AC-ST4-12-05` (Kemandirian Jawaban Terlambat):** Lembar jawaban `LATE` dapat dinilai langsung oleh Guru tanpa alur permohonan ke Admin (`D-63`).
- **`AC-ST4-12-06` (Ekspor Excel Bersih):** Tombol ekspor mengunduh file `.xlsx` standar yang rapi dan memuat seluruh metrik pengerjaan siswa (`D-65`).
- **`AC-ST4-12-07` (Izin Remedial Siswa):** Guru dapat memberikan dan mencabut izin remedial siswa dengan batas waktu dan opsi luar jam sekolah (`D-40`).
- **`AC-ST4-12-08` (Read-Only W13 untuk Admin):** Endpoint monitoring mengizinkan Admin memantau progres siswa tanpa hak koreksi/nilai (`D-71`).

---

## 8. PROTOKOL EKSEKUSI FASE 2 (PURE EXECUTION)

Sesuai instruksi mutlak Pemilik Proyek:
> **PADA FASE 2 IMPLEMENTASI CODING:**
> - **TIDAK ADA** pembuatan branch baru (branch `stage4/st4-12-teacher-portal` sudah aktif).
> - **TIDAK ADA** aktivitas membaca file berulang atau riset tambahan.
> - **LANGSUNG MENULIS KODE:** Menginisialisasi proyek `frontend/teacher`, menulis seluruh 12 rute halaman, komponen UI, API client, modul backend pendukung, hingga selesai 100%.

---
*Dokumen ini disahkan sebagai cetak biru resmi Fase 1 ST4-12.*
