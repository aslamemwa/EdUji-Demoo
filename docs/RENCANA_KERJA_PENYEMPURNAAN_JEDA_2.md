# RENCANA KERJA KOMPREHENSIF PENYEMPURNAAN SISTEM JEDA 2 (LOCAL PILOT REFINEMENT)
## Eliminasi Sampah Simulasi, Rich-Text Editor Soal, Ergonomi Tabel Modern, & Optimasi Navigasi
**Proyek:** EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)  
**Tanggal Penyusunan:** 7 November 2026  
**Status:** Dokumen Perencanaan Resmi (Tahap Jeda Uji Coba Mandiri 2)  
**Prinsip Utama:** Bebas Regresi (*Zero Regression*), Sesuai PRD & App Flow, Menjaga Kesinambungan 294 Test Suite Menuju Stage 7.

---

## 1. TUJUAN DAN PRINSIP KERJA

Tahap penyempurnaan pada Jeda Uji Coba Mandiri 2 ini bertujuan untuk mentransformasi antarmuka EdUji dari **tampilan prototipe semi-simulasi** menjadi **antarmuka web operasional sekolah yang murni profesional, responsif, cepat, dan siap pakai**, tanpa mengubah arsitektur database PostgreSQL 16 maupun kontrak REST API NestJS 11 yang telah diverifikasi lulus pada Stage 5 dan Stage 6.

### 4 Pilar Kesinambungan (*Continuity Guardrails*):
1. **Zero Backend Regression:** Tidak mengubah endpoint API, skema 18 tabel PostgreSQL, maupun model data kanonis. Seluruh 294 pengujian otomatis (`test:api`, `test:e2e`, `test:resilience`, `db:verify`) wajib tetap lulus 100%.
2. **Kepatuhan PRD & Decision Log:** Mengacu secara mutlak pada ketetapan `D-04` (Login Tunggal), `D-50` (Wewenang Nilai Guru), `D-58` (Tuple Siswa), `D-61` (Profil SDIT Al-Farih & WITA), `D-64` (Multi-Kunci), `D-67`–`D-71` (Admin Tunggal & 8 Rombel), dan `D-72` (Batas 5 MB & WebP).
3. **Pembersihan Bersih (Clean Production UI):** Menghapus seluruh residu kode tiket (`W01`–`W24`), lencana teks `SIMULASI`, `CONTOH`, dan referensi keputusan internal developer `(D-07, D-43)` dari pandangan pengguna.
4. **Ergonomi & Performa:** Menghilangkan keleletan navigasi menu dan menyederhanakan tabel data agar nyaman dioperasikan di layar HP, tablet, maupun PC.

---

## 2. DIAGRAM ALUR 4 FASE PELAKSANAAN

```mermaid
flowchart TD
    FA["FASE A: Audit Pemetaan Residu & Titik Lambat\n(Scan seluruh file .tsx: label tiket, ISO dates, double events)"] --> FB["FASE B: Spesifikasi Komponen & Kontrak Perbaikan\n(Desain RichEditor, ActionIconGroup, DateFormatter)"]
    FB --> FC["FASE C: Eksekusi Terstruktur 6 Klaster\n(Klaster 1 Login s/d Klaster 6 Dashboard)"]
    FC --> FD["FASE D: Verifikasi Regresi, Build & Quality Gate\n(Multi-suite tests 294 PASS, build 43/43 pages, Uji Browser)"]
```

---

## 3. RINCIAN 6 KLASTER PENYEMPURNAAN

### KLASTER 1: Pembersihan Autentikasi Staf & Eliminasi Simulasi Login (`W01`)
* **Masalah:** Halaman login masih memuat tombol pembantu *"Quick Fill Admin"*, *"Quick Fill Guru"*, dan lencana *"W01 LIVE API"* yang mengesankan sistem simulasi.
* **Tindakan Perbaikan:**
  1. Hapus seluruh tombol pembantu `handleQuickFill`.
  2. Hapus badge `W01` dan tag `LIVE API`.
  3. Desain form login bersih profesional: Logo EdUji $\rightarrow$ Input Nama Pengguna / Email $\rightarrow$ Input Kata Sandi $\rightarrow$ Tombol "Masuk ke Akun".
  4. Pertahankan penanganan sesi aman: Anti-XSS (in-memory access token), Cookie HttpOnly, dan alert sesi kedaluwarsa `session_expired=1`.
  5. Alur operasional murni: Admin membuat akun guru di menu Data Guru $\rightarrow$ Guru masuk dengan akun tersebut $\rightarrow$ Guru dapat mengganti sandi mandiri di profilnya (`D-68`).

### KLASTER 2: Optimasi Performa Navigasi & Responsivitas Sidebar
* **Masalah:** Tombol menu sidebar dan navigasi antar-halaman terasa ada jeda (*lelet*).
* **Penyebab:**
  - Duplikasi event navigasi: elemen `<Link href="...">` dipasangi event `onClick: onNavigate()` yang memanggil `router.push()` secara ganda.
  - On-demand dev compilation di atas sinkronisasi folder OneDrive.
* **Tindakan Perbaikan:**
  1. Bersihkan duplikasi navigasi pada `src/frontend/src/components/layout/sidebar.tsx`: biarkan `<Link href="...">` menangani routing Next.js secara native tanpa bentrok `router.push()`.
  2. Tambahkan `prefetch={true}` pada link navigasi utama sidebar agar halaman di-preload secara instan.
  3. Pastikan transisi menu berlangsung seketika tanpa blocking render.

### KLASTER 3: Pengembalian Rich-Text Editor Soal & Dukungan Teks Arab
* **Masalah:** Form pembuatan soal di Next.js saat ini hanya berupa `<textarea>` polos, kehilangan kapabilitas format per rentang teks (*Selection/Range API*) dan arah teks Arab yang pernah ada di Stage 3 (`prototype/assets/rich.js`).
* **Tindakan Perbaikan:**
  1. Bangun komponen editor modular yang mendukung:
     - **Format Teks Seleksi:** Bold (`<b>`), Italic (`<i>`), Underline (`<u>`).
     - **Ukuran Font Seleksi:** Memperbesar/memperkecil ukuran font dalam piksel (`px`) pada teks yang di-block saja tanpa merusak teks lain.
     - **Arah Teks & Aksara Arab:** Tombol toggle arah penulisan RTL (*Right-to-Left*) dan LTR (*Left-to-Right*), dengan styling font Arab resmi (**Sakkal Majalla / Amiri**) dan *line-height* $\ge 1.85$ agar harakat tidak terpotong.
  2. Hapus tombol palsu *"Simulasi gagal unggah"* pada form lampiran media gambar.
  3. Integrasikan penyimpanan HTML berformat tersebut secara aman ke kolom `question_text` di PostgreSQL tanpa merusak validasi API.

### KLASTER 4: Sanitasi Seluruh Sampah Teks Simulasi di Semua Layar
* **Masalah:** Bertebaran tulisan `SIMULASI`, `CONTOH`, `CONTOH VISUAL`, kode tiket `W01` s.d. `W24`, dan kode teknis `(D-07, D-43)` di berbagai halaman.
* **Tindakan Perbaikan:**
  1. Lakukan pembersihan menyeluruh (*global scan & sanitize*) pada folder `src/frontend/src/app/` dan `components/`:
     - Hapus elemen `<span className="wf">Wxx</span>`.
     - Hapus elemen `<span className="sample">SIMULASI</span>` dan `<span className="sample">CONTOH</span>`.
     - Bersihkan catatan teknis pengembang seperti `(D-07, D-43)`, `(D-64)`, dan sejenisnya dari teks deskripsi UI.
  2. Gantikan dengan kalimat deskripsi sekolah yang profesional, jelas, dan ramah pengguna.

### KLASTER 5: Restrukturisasi Tabel Data & Tindakan Berbasis Ikon + Tooltip
* **Masalah:**
  - Format tanggal menampilkan string ISO mentah yang panjang dan tidak manusiawi (`2026-11-07T01:16:25.698Z`).
  - Kolom mata pelajaran mubazir berdampingan dengan judul ujian.
  - Kolom aksi memuat deretan tombol teks panjang `[Pantau] [Kelola Soal] [Pratinjau] [Arsipkan] [Hapus]` yang memakan tempat dan merusak layout HP/Tablet.
* **Tindakan Perbaikan:**
  1. Buat helper pemformat tanggal resmi: `formatDateWita(isoString)` $\rightarrow$ menghasilkan format rapi: **`7 Nov 2026, 09:16 WITA`**.
  2. Rampingkan tabel: Satukan informasi mata pelajaran ke dalam sub-judul ujian, hilangkan kolom berulang.
  3. Ubah deretan tombol aksi teks menjadi **Kelompok Ikon Kompak + Tooltip Modern**:
     - Ikon Mata (`Eye`) $\rightarrow$ Tooltip: *"Pantau Pengerjaan"*
     - Ikon Pensil (`Edit3`) $\rightarrow$ Tooltip: *"Kelola Butir Soal"*
     - Ikon Dokumen (`FileText`) $\rightarrow$ Tooltip: *"Pratinjau Soal"*
     - Ikon Kotak Arsip (`Archive`) $\rightarrow$ Tooltip: *"Arsipkan Ujian"*
     - Ikon Tong Sampah (`Trash2`) $\rightarrow$ Tooltip: *"Hapus Ujian"*
  4. Bungkus tabel dalam kontainer responsif dengan indikator scroll horizontal yang halus pada resolusi kecil.

### KLASTER 6: Desain Ulang Kartu Sesi Operasional di Dashboard Admin
* **Masalah:** Kotak kartu sesi operasional (`.ses-card`) di dashboard Admin berukuran terlalu raksasa untuk satu kalimat informasi, dan masih memuat teks `(contoh)` serta kode internal `(D-07, D-43)`.
* **Tindakan Perbaikan:**
  1. Desain ulang banner sesi operasional menjadi strip ramping (*compact info banner*) berlatar putih bersih dengan border halus.
  2. Tampilkan status sesi secara elegan: lencana hijau *"Sesi Operasional Aktif"*, jam penguncian *"Terkunci otomatis pukul 16.00 WITA"*, dan tombol *"Pengaturan Sesi"* yang proporsional di sisi kanan.
  3. Hapus seluruh teks `(contoh)` dan referensi kode keputusan developer.

---

## 4. MATRIKS VERIFIKASI & PENGUJIAN REGRESI (FASE D)

Setiap klaster yang diselesaikan wajib melalui pengujian ketat sebelum dinyatakan selesai:

| Komponen Uji | Perintah Eksekusi | Kriteria Lulus |
|---|---|---|
| **Kompilasi TypeScript & Next.js** | `npm run build` (Frontend) | **43/43 rute app terkompilasi, 0 error** |
| **Integrasi Client-Server** | `npm run test:api` (Frontend) | **24/24 PASS (100%)** |
| **End-to-End Workflow** | `npm run test:e2e` (Frontend) | **53/53 PASS (100%)** |
| **Ketahanan Jaringan** | `npm run test:resilience` (Frontend) | **17/17 PASS (100%)** |
| **Backend Integrity** | `npm test` & `db:verify` (Backend) | **Seluruh test suite backend PASS 100%** |
| **Uji Manual Visual di Browser** | Akses via `http://localhost:3000` | Bebas teks simulasi, navigasi cepat, tabel rapi di PC/HP |

---

## 5. RENCANA EKSEKUSI BERTAHAP

Perbaikan akan dieksekusi mengikuti protokol REWORK standar kita:
1. **Langkah 1:** Presentasikan rencana ini kepada Pengguna $\rightarrow$ tunggu persetujuan.
2. **Langkah 2:** Eksekusi Klaster 1 (Login) & Klaster 2 (Performa Navigasi).
3. **Langkah 3:** Eksekusi Klaster 3 (Rich-Text Editor Soal & Arab RTL).
4. **Langkah 4:** Eksekusi Klaster 4 (Sanitasi Sampah Teks Simulasi), Klaster 5 (Tabel Ikon & Tanggal WITA), dan Klaster 6 (Kartu Sesi Dashboard).
5. **Langkah 5:** Cek Ketidaksesuaian $\rightarrow$ Audit Mendalam $\rightarrow$ Verifikasi 294 Test Suite $\rightarrow$ Konfirmasi Akhir $\rightarrow$ Git Commit.
