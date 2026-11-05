# PROSEDUR PENGETESAN DAN VALIDASI SISTEM EDUJI
**Buku Induk Protokol Pengujian: Unit, Integrasi, Visual Side-by-Side, Beban Konkurensi k6, dan Keamanan Hardware**  
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Tanggal Pengesahan: 5 November 2026**  
**Status: DOKUMEN MUTLAK STANDAR PENGUJIAN (MASTER TEST SUITE PROCEDURE)**

---

## DAFTAR ISI
1. [Prinsip Dasar Pengujian EdUji (Zero-Assumption Testing)](#1-prinsip-dasar-pengujian-eduji-zero-assumption-testing)
2. [Prosedur Uji Lapis 1: Frontend Website Admin & Guru (Stage 4)](#2-prosedur-uji-lapis-1-frontend-website-admin--guru-stage-4)
3. [Prosedur Uji Lapis 2: Backend & Database Management (Stage 5)](#3-prosedur-uji-lapis-2-backend--database-management-stage-5)
4. [Prosedur Uji Lapis 3: Integrasi End-to-End & Ketahanan Jaringan (Stage 6)](#4-prosedur-uji-lapis-3-integrasi-end-to-end--ketahanan-jaringan-stage-6)
5. [Prosedur Uji Lapis 4: Aplikasi Android Siswa & Kiosk Security (Stage 7)](#5-prosedur-uji-lapis-4-aplikasi-android-siswa--kiosk-security-stage-7)
6. [Prosedur Uji Lapis 5: Uji Coba Mandiri (Pilot) & Lingkungan Sekolah](#6-prosedur-uji-lapis-5-uji-coba-mandiri-pilot--lingkungan-sekolah)
7. [Matriks Kasus Uji Kritis Baseline (D-01 s/d D-73)](#7-matriks-kasus-uji-kritis-baseline-d-01-sd-d-73)
8. [Format Baku Lembar Bukti Hasil Pengujian (Test Run Report)](#8-format-baku-lembar-bukti-hasil-pengujian-test-run-report)

---

## 1. PRINSIP DASAR PENGUJIAN EDUJI (ZERO-ASSUMPTION TESTING)

Sistem EdUji adalah aplikasi *mission-critical* yang menentukan nilai akademik ratusan siswa. Satu kesalahan kecil (misalnya jawaban siswa hilang saat koneksi putus atau layout tombol bergeser) dapat menggagalkan pelaksanaan ujian sekolah.

Oleh karena itu, **Prosedur Pengetesan** dikunci dengan 4 Prinsip Mutlak:

1. **Empirical Evidence Only (Haram Klaim Tanpa Bukti):**  
   Pengembang atau AI dilarang keras menyatakan "fitur sudah berfungsi" atau "sudah dites" tanpa menyertakan log terminal, output tes hijau, atau tangkapan layar komparasi fisik.
2. **Four-Layer Defense (Pertahanan Empat Lapis):**  
   Setiap fitur wajib diuji pada 4 level:
   * *Unit Test:* Menguji kebenaran algoritma dan logika terisolasi (scoring, parsing, validasi).
   * *Integration Test:* Menguji komunikasi antar-komponen (Controller ➔ Service ➔ Database PostgreSQL).
   * *Visual Regression Test:* Menguji tampilan pixel-by-pixel berdampingan dengan Prototype Stage 3.
   * *Chaos & Fault-Tolerance Test:* Menguji perilaku sistem saat terjadi bencana (mati lampu, Wi-Fi terputus, restart HP mendadak).
3. **Strict Baseline Adherence:**  
   Setiap tes wajib memvalidasi nomor keputusan spesifik di [PROJECT_BASELINE.md](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/PROJECT_BASELINE.md) dan [docs/DECISION_LOG.md](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/DECISION_LOG.md) (misal: `D-07`, `D-50`, `D-58`, `D-63`, `D-73`).
4. **Independent Physical Verification:**  
   Pengguna memegang hak veto terakhir. Tes baru dianggap SAH jika pengguna dan konsultan telah memverifikasinya secara langsung pada perangkat fisik.

---

## 2. PROSEDUR UJI LAPIS 1: FRONTEND WEBSITE ADMIN & GURU (STAGE 4)

Pengujian frontend berfokus pada **peniadaan styling drift**, kepatuhan visual terhadap Prototype Stage 3, dan keandalan antarmuka pengguna pada laptop sekolah.

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 1.1: VISUAL REGRESSION & PIXEL-PERFECT SIDE-BY-SIDE          │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Memastikan tampilan Next.js 100% kembar identik    │
│                   │ dengan Prototype Stage 3 tanpa pergeseran layout.  │
├───────────────────┼────────────────────────────────────────────────────┤
│ Alat Uji          │ Google Chrome DevTools (Mode Dua Tab Berdampingan).│
├───────────────────┼────────────────────────────────────────────────────┤
│ Langkah Pengujian │ 1. Buka Tab Kiri: `http://localhost:3000/[rute]`   │
│                   │ 2. Buka Tab Kanan: `prototype/web/index.html#[id]` │
│                   │ 3. Periksa warna background canvas: `#F3F5F9`.     │
│                   │ 4. Periksa warna tombol utama: Dark Slate `#0D1526`│
│                   │ 5. Periksa border sel tabel & card: `#E3E8F0`.     │
│                   │ 6. Periksa padding tombol dan ukuran ikon Lucide.  │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ Visual kedua tab identik; pergeseran posisi < 2px; │
│ (PASS)            │ warna dan tipografi Inter lokal 100% cocok.        │
└───────────────────┴────────────────────────────────────────────────────┘
```

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 1.2: SCREEN RESPONSIVENESS (VIEWPORT MATRIX)                 │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Memastikan aplikasi nyaman digunakan pada laptop   │
│                   │ guru beresolusi rendah tanpa scroll horizontal.    │
├───────────────────┼────────────────────────────────────────────────────┤
│ Alat Uji          │ Chrome DevTools Device Mode (Atur dimensi layar).  │
├───────────────────┼────────────────────────────────────────────────────┤
│ Langkah Pengujian │ 1. Uji Viewport A: **1366 × 768** (Laptop Standar).│
│                   │ 2. Uji Viewport B: **1920 × 1080** (Desktop Lab).  │
│                   │ 3. Uji Viewport C: **768 × 1024** (Tablet Guru).   │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ Tidak ada teks bertumpuk; sidebar collapsible      │
│ (PASS)            │ berfungsi mulus; tabel memiliki scroll internal    │
│                   │ tanpa merusak layout induk halaman.                │
└───────────────────┴────────────────────────────────────────────────────┘
```

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 1.3: FORM VALIDATION & REACTIVE ERROR STATES                 │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Memastikan seluruh form merespons input yang salah │
│                   │ dengan pesan peringatan merah yang jelas.          │
├───────────────────┼────────────────────────────────────────────────────┤
│ Langkah Pengujian │ 1. Pada form Login W01: Klik Masuk saat field      │
│                   │    kosong ➔ Cek pesan error merah.                 │
│                   │ 2. Ketik password ➔ Klik ikon mata ➔ Cek apakah    │
│                   │    teks password berubah menjadi terlihat.         │
│                   │ 3. Pada form Bank Soal W10: Coba simpan soal tanpa │
│                   │    memilih kunci jawaban ➔ Sistem wajib menolak.   │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ Pesan validasi muncul instan tanpa reload halaman; │
│ (PASS)            │ tombol submit disabled saat status sedang loading. │
└───────────────────┴────────────────────────────────────────────────────┘
```

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 1.4: ZERO-CDN OFFLINE INTEGRITY AUDIT                        │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Memastikan website dapat berjalan 100% tanpa       │
│                   │ memerlukan koneksi internet luar (CBT Offline).    │
├───────────────────┼────────────────────────────────────────────────────┤
│ Langkah Pengujian │ 1. Buka DevTools Network Tab.                      │
│                   │ 2. Centang opsi **Offline** pada Network Throttling│
│                   │ 3. Lakukan hard refresh (`Ctrl + F5`).             │
│                   │ 4. Periksa apakah ada request merah ke luar server │
│                   │    (misal: fonts.googleapis.com, cdnjs, unpkg).    │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ Seluruh aset font, css, js, dan ikon termuat lokal │
│ (PASS)            │ dari server lokal. Zero external CDN dependency.   │
└───────────────────┴────────────────────────────────────────────────────┘
```

---

## 3. PROSEDUR UJI LAPIS 2: BACKEND & DATABASE MANAGEMENT (STAGE 5)

Pengujian backend berfokus pada **integritas transaksional PostgreSQL ACID**, penegakan hak akses RBAC, dan ketahanan terhadap beban konkurensi 300 siswa serentak.

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 2.1: DATABASE DDL & RELATIONAL CONSTRAINT INTEGRITY          │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Memverifikasi 18 tabel relasional, Primary Key     │
│                   │ UUID, Foreign Key, dan skema Canonical Glossary.   │
├───────────────────┼────────────────────────────────────────────────────┤
│ Alat Uji          │ Terminal psql / DBeaver Community Client.          │
├───────────────────┼────────────────────────────────────────────────────┤
│ Langkah Pengujian │ 1. Eksekusi script DDL: `001_initial_schema.sql`.  │
│                   │ 2. Cek apakah ada tabel tanpa Primary Key.         │
│                   │ 3. Cek foreign key constraints (coba insert data   │
│                   │    jawaban dengan `student_id` palsu ➔ wajib tolak)│
│                   │ 4. Verifikasi tipe data: `student_id VARCHAR(50)`, │
│                   │    `answer_value TEXT`, `class_group_id UUID`.     │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ DDL tereksekusi 100% tanpa error; constraint FK    │
│ (PASS)            │ aktif menolak data yatim (*orphan records*).       │
└───────────────────┴────────────────────────────────────────────────────┘
```

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 2.2: ROLE-BASED ACCESS CONTROL (RBAC) & PERMISSION BOUNDARY │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Memastikan batas wewenang Admin dan Guru tidak     │
│                   │ bocor sesuai Baseline D-50, D-67, D-71.            │
├───────────────────┼────────────────────────────────────────────────────┤
│ Alat Uji          │ Automated Jest / Supertest (`npm test:e2e`).       │
├───────────────────┼────────────────────────────────────────────────────┤
│ Langkah Pengujian │ 1. Skenario A: Login sebagai Admin ➔ Panggil API   │
│                   │    penilaian esai (`POST /api/grading`) ➔ Server   │
│                   │    wajib tolak dengan **HTTP 403 Forbidden** (D-50)│
│                   │ 2. Skenario B: Login sebagai Guru ➔ Panggil API    │
│                   │    sesi operasional global ➔ Wajib tolak HTTP 403. │
│                   │ 3. Skenario C: Admin panggil API tambah staf       │
│                   │    dengan `role: 'ADMIN'` ➔ Wajib tolak (D-67).    │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ Seluruh rute terlindungi guard; tidak ada celah    │
│ (PASS)            │ eskalasi hak akses antar-peran.                    │
└───────────────────┴────────────────────────────────────────────────────┘
```

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 2.3: SCORING ENGINE & MULTI-KEY NORMALIZATION                │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Menguji kalkulasi otomatis nilai PG, Benar/Salah,  │
│                   │ dan normalisasi jawaban singkat (D-64).            │
├───────────────────┼────────────────────────────────────────────────────┤
│ Langkah Pengujian │ 1. PG: Siswa jawab opsi benar ➔ Skor penuh.        │
│                   │    Siswa jawab salah ➔ Skor 0.                     │
│                   │ 2. Jawaban Singkat: Kunci jawaban guru = "tiga"    │
│                   │    dan alternatif = "3".                           │
│                   │    * Siswa ketik " tiga " (spasi) ➔ Wajib Cocok.   │
│                   │    * Siswa ketik "TIGA" (kapital) ➔ Wajib Cocok.   │
│                   │    * Siswa ketik "3" ➔ Wajib Cocok.                │
│                   │    * Siswa ketik "empat" ➔ Wajib Salah.            │
│                   │ 3. Esai: Skor awal = 0; status = `NEEDS_REVIEW`.   │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ Kalkulasi nilai 100% presisi matematika; normalisasi│
│ (PASS)            │ trim + toLowerCase() berjalan tanpa error semantik. │
└───────────────────┴────────────────────────────────────────────────────┘
```

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 2.4: CONCURRENCY LOAD TESTING (k6 BENCHMARK 300 SISWA)       │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Membuktikan server lokal sekolah sanggup menampung │
│                   │ 300 siswa mengirim jawaban bersamaan tanpa crash.  │
├───────────────────┼────────────────────────────────────────────────────┤
│ Alat Uji          │ k6 CLI (Skrip `load-test-300-students.js`).        │
├───────────────────┼────────────────────────────────────────────────────┤
│ Tahapan Beban     │ Bertahap: 10 VU ➔ 30 VU ➔ 100 VU ➔ 200 VU ➔ 300 VU.│
├───────────────────┼────────────────────────────────────────────────────┤
│ Skenario Uji      │ 300 virtual users melakukan:                       │
│                   │ 1. Download paket soal 50 butir (termasuk gambar). │
│                   │ 2. Kirim batch jawaban per 30 detik.               │
│                   │ 3. Submit final secara bersamaan di menit akhir.   │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ • Error Rate: **0.00%** (tidak ada request putus). │
│ (PASS)            │ • Latency p95: **< 1500 ms** pada PC server lokal. │
│                   │ • RAM Node.js & PostgreSQL stabil tanpa leak.      │
└───────────────────┴────────────────────────────────────────────────────┘
```

---

## 4. PROSEDUR UJI LAPIS 3: INTEGRASI END-TO-END & KETAHANAN JARINGAN (STAGE 6)

Pengujian integrasi membuktikan bahwa sistem Web, API, dan Database telah tersambung utuh tanpa mock data, serta tahan terhadap gangguan jaringan.

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 3.1: FULL LIFECYCLE ROUNDTRIP (ALUR BISNIS LENGKAP)          │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Memvalidasi alur nyata dari pembuatan akun sampai  │
│                   │ pengunduhan rekap nilai Excel resmi sekolah.       │
├───────────────────┼────────────────────────────────────────────────────┤
│ Langkah Pengujian │ 1. Admin login ➔ Buat Guru baru & 1 rombel (5A).   │
│                   │ 2. Admin input 5 siswa baru dengan tuple D-58.     │
│                   │ 3. Guru baru login ➔ Buat bank soal IPA (5 soal).  │
│                   │ 4. Guru jadwalkan ujian untuk kelas 5A.            │
│                   │ 5. Admin buka akses ujian kelas 5A (`OPEN`).       │
│                   │ 6. Simulasikan pengerjaan soal siswa ➔ Submit.     │
│                   │ 7. Guru buka panel W14 ➔ Input nilai esai manual.  │
│                   │ 8. Guru buka W15 ➔ Klik Ekspor Excel (D-65).       │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ Seluruh data tersimpan valid di PostgreSQL; file   │
│ (PASS)            │ `.xlsx` terunduh dengan kop dan nilai yang akurat. │
└───────────────────┴────────────────────────────────────────────────────┘
```

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 3.2: NETWORK CHAOS & SUDDEN SERVER CRASH SIMULATION          │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Memastikan data pengguna tidak hilang saat terjadi │
│                   │ mati lampu mendadak atau service backend restart.  │
├───────────────────┼────────────────────────────────────────────────────┤
│ Langkah Pengujian │ 1. Buka editor soal W10 di browser, ketik teks soal│
│                   │    panjang dan 4 opsi jawaban.                     │
│                   │ 2. Matikan paksa service NestJS di terminal (`^C`).│
│                   │ 3. Klik tombol "Simpan Soal" di browser.           │
│                   │ 4. Periksa respon antarmuka pengguna.              │
│                   │ 5. Nyalakan kembali service NestJS.                │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ Teks yang sedang diketik guru TIDAK HILANG; muncul │
│ (PASS)            │ notifikasi ramah: *"Koneksi terputus, data aman    │
│                   │ di draft lokal"*; klik simpan ulang sukses saat ON.│
└───────────────────┴────────────────────────────────────────────────────┘
```

---

## 5. PROSEDUR UJI LAPIS 4: APLIKASI ANDROID SISWA & KIOSK SECURITY (STAGE 7)

Pengujian Android berfokus pada **integritas penyimpanan offline**, penguncian layar anti-contek, dan pembatasan brute force.

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 4.1: ROOM DB CRASH & AIRPLANE MODE PERSISTENCE TEST          │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Membuktikan jawaban siswa tersimpan detik per detik│
│                   │ di storage HP dan aman dari mati lampu / HP drop.  │
├───────────────────┼────────────────────────────────────────────────────┤
│ Alat Uji          │ HP Android fisik pengembang.                       │
├───────────────────┼────────────────────────────────────────────────────┤
│ Langkah Pengujian │ 1. Siswa login di HP, mulai ujian.                 │
│                   │ 2. Aktifkan **Airplane Mode** (putus total Wi-Fi). │
│                   │ 3. Jawab soal 1 (opsi A), soal 2 (opsi C).         │
│                   │ 4. Matikan paksa aplikasi via Pengaturan HP        │
│                   │    (*Force Stop*) atau tekan tombol Power Restart. │
│                   │ 5. Nyalakan HP kembali ➔ Buka aplikasi EdUji.      │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ Aplikasi langsung memulihkan sesi ujian; opsi A di │
│ (PASS)            │ nomor 1 dan opsi C di nomor 2 tetap terpilih 100%. │
└───────────────────┴────────────────────────────────────────────────────┘
```

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 4.2: KIOSK LOCK-TASK & ANTI-CHEAT HARDWARE LOCKDOWN          │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Memastikan siswa SD tidak bisa browsing, split     │
│                   │ screen, membuka recent apps, atau screenshot.      │
├───────────────────┼────────────────────────────────────────────────────┤
│ Langkah Pengujian │ 1. Saat ujian berjalan, coba tekan tombol **Home**.│
│                   │ 2. Coba tekan tombol **Recent Apps**.              │
│                   │ 3. Coba sapukan jari dari atas (Notifikasi bar).   │
│                   │ 4. Coba tekan Power + Vol Down untuk Screenshot.   │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ • Tombol navigasi diblokir sistem Android.         │
│ (PASS)            │ • Screenshot ditolak: *"Tangkapan layar diblokir". │
│                   │ • Notifikasi status bar terkunci tidak bisa turun. │
└───────────────────┴────────────────────────────────────────────────────┘
```

```
┌────────────────────────────────────────────────────────────────────────┐
│ TEST CASE 4.3: RATE LIMITING BRUTE FORCE PROTECTION (D-73)             │
├───────────────────┬────────────────────────────────────────────────────┤
│ Tujuan Pengujian  │ Menguji perlindungan endpoint login siswa terhadap │
│                   │ tebakan SATU ID siswa (5 req per 60 detik).        │
├───────────────────┼────────────────────────────────────────────────────┤
│ Langkah Pengujian │ 1. Masukkan data tuple siswa dengan SATU ID salah. │
│                   │ 2. Klik Masuk secara beruntun sebanyak 6 kali      │
│                   │    dalam waktu kurang dari 60 detik.               │
├───────────────────┼────────────────────────────────────────────────────┤
│ Kriteria Lolos    │ Pada percobaan ke-6, server membalas **HTTP 429    │
│ (PASS)            │ Too Many Requests**; aplikasi menampilkan hitung   │
│                   │ mundur tunggu 60 detik sebelum boleh mencoba lagi. │
└───────────────────┴────────────────────────────────────────────────────┘
```

---

## 6. PROSEDUR UJI LAPIS 5: UJI COBA MANDIRI (PILOT) & LINGKUNGAN SEKOLAH

Sebelum sistem dinyatakan siap produksi di SDIT Al-Farih, wajib melewati 2 tahapan pilot lapangan:

### A. Protokol Grand Solo Pilot (Uji Mandiri Pengguna di Rumah)
1. Pengguna menginstal berkas `eduji-release.apk` di HP Android pribadi.
2. Pengguna menjalankan server di laptop yang dibuka via *Cloudflare Tunnel* atau jaringan lokal rumah (Environment 2).
3. Pengguna melakukan pengerjaan ujian nyata 50 butir soal secara mandiri:
   * Menguji rasa nyaman membaca teks soal dan tombol navigasi soal.
   * Mensimulasikan mode pesawat, berjalan ke area tanpa sinyal, lalu menyambungkan kembali.
   * Menekan tombol Selesai Ujian.
4. Pengguna memeriksa Dashboard Guru di laptop: memastikan seluruh jawaban masuk, nilai otomatis terhitung, dan file Excel terunduh rapi.

### B. Protokol Uji Kesiapan Sekolah (School Production Readiness)
1. **Verifikasi AP Client Isolation (`D-60`):** Pengawas menghubungkan 2 laptop ke Wi-Fi sekolah. Laptop 1 mencoba me-ping atau memindai port Laptop 2 ➔ Router sekolah wajib memblokir (*Host Unreachable*). Siswa tidak bisa saling sadap.
2. **Verifikasi Firewall Port:** Coba akses port database PostgreSQL (`5432`) dan SSH (`22`) dari HP siswa ➔ Firewall server sekolah wajib menolak koneksi.
3. **Verifikasi Backup 1-Klik:** Eksekusi skrip backup `pg_dump -Fc` ➔ Hasilkan file `.sql.dump`. Simulasikan hapus database ➔ Jalankan restore `pg_restore` ➔ Database pulih 100% tanpa kehilangan data ujian.

---

## 7. MATRIKS KASUS UJI KRITIS BASELINE (D-01 S/D D-73)

| ID Keputusan | Aturan Bisnis yang Diuji | Cara Membuktikannya | Kriteria Kelulusan |
| :---: | :--- | :--- | :--- |
| **D-04 & D-58** | Siswa tanpa akun mandiri & validasi tuple identitas. | Panggil endpoint verifikasi dengan `(class_id, student_id, full_name)`. | Siswa login sukses tanpa password/PIN; nama ganda terpisah deterministik oleh student_id. |
| **D-07** | Dilarang klaim realtime timer per detik di web monitor. | Buka layar W13 saat ujian berjalan. | Grid hanya menampilkan status pengerjaan siswa; tidak ada countdown timer WebSocket yang memberatkan server. |
| **D-11 & D-42** | Remedial terisolasi 1 siswa 1 ujian 1 attempt. | Berikan remedial untuk Siswa A pada Ujian Matematika. | Siswa B tetap tidak bisa buka ujian; Siswa A mendapat attempt baru tanpa menimpa nilai lama. |
| **D-33 & D-63** | Penanganan jawaban terlambat (`LATE`) murni hak Guru. | Siswa submit jawaban setelah jam operasional sekolah berakhir. | Server menyimpan jawaban dengan status `arrival_status = 'LATE'`; Guru berhak menentukan skornya. |
| **D-43** | Jam penguncian tidak memutus ujian yang sedang berjalan. | Jam server melewati jam kunci operasional saat siswa sedang mengerjakan. | Siswa baru ditolak mulai ujian; siswa yang sedang `IN_PROGRESS` diizinkan lanjut sampai submit. |
| **D-50 & D-71** | Otoritas penilaian murni milik Guru; Admin dilarang edit nilai. | Coba panggil API koreksi nilai menggunakan JWT token Admin. | Server menolak tegas dengan status HTTP 403 Forbidden. |
| **D-61** | Nama produk EdUji terkunci; `schoolName` dapat diedit Admin. | Buka halaman pengaturan Admin W06. | Label EdUji terkunci sistem; nama sekolah SDIT Al-Farih dapat disunting dan tersimpan di database. |
| **D-62** | Penghapusan siswa bersyarat (soft delete jika ada riwayat). | Hapus siswa yang sudah pernah mengikuti ujian. | Siswa hilang dari roster aktif, namun `is_active = FALSE`; riwayat ujian lama di database tetap utuh. |
| **D-65** | Standarisasi ekspor Excel resmi rapi tanpa template kaku. | Unduh rekap nilai ujian dari portal Guru W15. | File `.xlsx` terbuka sempurna di Excel/LibreOffice dengan kolom identitas, skor butir, dan nilai akhir. |
| **D-73** | Rate limiting login siswa 5 percobaan per 60 detik. | Submit login salah 6 kali berturut-turut di aplikasi Android. | Percobaan ke-6 menghasilkan HTTP 429 dengan waktu cooldown 60 detik. |

---

## 8. FORMAT BAKU LEMBAR BUKTI HASIL PENGUJIAN (TEST RUN REPORT)

Setiap pengujian wajib didokumentasikan menggunakan format terstandar berikut:

```markdown
# LAPORAN HASIL PENGUJIAN: <NAMA_TEST_SUITE>
- **ID Pengujian:** TS-<STAGE>-<NOMOR>
- **Tanggal & Jam Uji:** <Contoh: 5 November 2026, 21:00 WITA>
- **Lingkungan Uji:** [ Local Dev / Cloud Pilot / LAN Sekolah ]
- **Penguji:** Pengembang & Antigravity AI
- **Hasil Akhir:** [ PASS / FAIL / BLOCKED ]

### 1. DAFTAR KASUS UJI YANG DIEKSEKUSI
| No | Kasus Uji | Rujukan Baseline | Status | Catatan / Temuan |
|---|---|---|:---:|---|
| 1 | Visual Side-by-Side W01 | D-48 | PASS | 100% Cocok dengan Stage 3 |
| 2 | Rate Limiting 5x/60s | D-73 | PASS | HTTP 429 pada klik ke-6 |
| 3 | Room DB Crash Recovery | D-13 | PASS | Jawaban utuh setelah restart |

### 2. BUKTI EMPIRIS LOG TERMINAL / TEST RUNNER
```
<Tempelkan potongan output konsol npm test / k6 / build di sini>
```

### 3. CATATAN DEFECT & TINDAKAN PERBAIKAN (JIKA ADA)
- Defect Ditemukan: <Jelaskan jika ada bug>
- Tindakan Rework: <Langkah perbaikan yang dilakukan>

### 4. PERSETUJUAN SIGN-OFF
- Status Kelulusan: **DISETUJUI (PASS)**
- Tanda Tangan Digital Penguji: `Aslam Azlan & Antigravity AI`
```

---

*Buku Induk Prosedur Pengetesan ini resmi menjadi tolak ukur kelulusan teknis mutlak bagi seluruh stage dan substage EdUji.*