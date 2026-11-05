# BUKU PANDUAN KATA PERINTAH, FASE, DAN PROSEDUR AUDIT (STAGE 4 S/D 7)
**Standar Baku Eksekusi: Kata Perintah Pengguna, 4 Fase Internal, dan Prosedur Audit per Substage**  
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Tanggal Pengesahan: 5 November 2026**  
**Status: PANDUAN OPERASIONAL LENGKAP (ALL-STAGE PLAYBOOK)**

---

## DAFTAR ISI
1. [Protokol Kata Perintah & Aturan Respons AI](#1-protokol-kata-perintah--aturan-respons-ai)
2. [STAGE 4: Frontend Website Admin & Guru (ST4-00 s/d ST4-06)](#2-stage-4-frontend-website-admin--guru-st4-00-sd-st4-06)
3. [STAGE 5: Backend & Database Management (ST5-00 s/d ST5-05)](#3-stage-5-backend--database-management-st5-00-sd-st5-05)
4. [STAGE 6: Integrasi Penuh & Pengujian End-to-End (ST6-01 s/d ST6-04)](#4-stage-6-integrasi-penuh--pengujian-end-to-end-st6-01-sd-st6-04)
5. [STAGE 7: Aplikasi Android Siswa CBT Client (ST7-00 s/d ST7-05)](#5-stage-7-aplikasi-android-siswa-cbt-client-st7-00-sd-st7-05)
6. [Format Baku Laporan Audit Substage (PASS / FAIL / BLOCKED)](#6-format-baku-laporan-audit-substage-pass--fail--blocked)

---

## 1. PROTOKOL KATA PERINTAH & ATURAN RESPONS AI

Agar tidak terjadi lagi koding liar tanpa arah, setiap instruksi menggunakan **Kata Perintah Baku** yang terstandar.

### Aturan Wajib Respons AI Saat Menerima Kata Perintah:
1. **Dilarang langsung menulis kode** pada saat menerima perintah inisiasi substage.
2. AI **wajib** merespons dengan menampilkan blok **Audit Kontrol Substage**:
   ```markdown
   ### [KONTROL AUDIT SUBSTAGE: <ID_SUBSTAGE>]
   - Status: FASE A (AUDIT) & FASE B (PROPOSAL)
   - Ruang Lingkup File Target: <Daftar file yang akan dibuat/diedit>
   - Rujukan Dokumen: <Baseline D-xx, PRD Bab x, AppFlow Layar x, Prototype file.js>
   - Standar Teknis: <Kesesuaian dengan MTADP & Canonical Glossary>
   - Janji Disiplin: "Belum ada file yang diubah sebelum ada kata 'Setuju' dari Pengguna."
   ```
3. AI memaparkan rencana teknis, lalu **berhenti dan menunggu persetujuan pengguna**.
4. Pengguna membalas dengan kata persetujuan:  
   `"Rencana disetujui, silakan eksekusi Fase C (Implementasi) untuk <ID_SUBSTAGE>."`

---

## 2. STAGE 4: FRONTEND WEBSITE ADMIN & GURU (ST4-00 S/D ST4-06)

---

### SUBSTAGE ST4-00: Inisialisasi Fondasi, Setup Next.js, Token Stage 3, & Shell Layout

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST4-00: Inisialisasi fondasi frontend Next.js 14, masukkan token CSS Stage 3 ke Tailwind, dan siapkan Shell Layout Header dan Sidebar sesuai prototype. Jalankan Fase A dan Fase B terlebih dahulu."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit & Kesiapan):** Periksa [tokens.css](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/tokens.css) dan [pages-1.js](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-1.js) untuk markup Header 52px dan Sidebar rail.
* **Fase B (Proposal & Izin):** Ajukan rencana folder `src/frontend/`, konfigurasi `tailwind.config.ts`, dan layout root `layout.tsx`. Tunggu izin.
* **Fase C (Implementasi Presisi):** Pasang dependensi Next.js 14.2.15, React 18.3.1, Tailwind 3.4.14, Lucide React; buat `globals.css` dengan token Slate/Zinc; susun komponen Header dan Sidebar.
* **Fase D (Verifikasi & Audit Gate):** Jalankan build dan verifikasi tampilan shell kosong.

#### C. Prosedur Audit Khusus ST4-00:
1. **Audit Build:** Jalankan `npm run build` di `src/frontend/`. Wajib lolos 0 error kompilasi dan 0 type error.
2. **Audit Offline Fonts:** Pastikan font `Inter` di-import via `next/font/local` tanpa memanggil Google CDN internet (kepatuhan CBT Offline-First).
3. **Audit Token Warna:** Cek `globals.css` dan `tailwind.config.ts`. Pastikan warna Dark Slate `#0D1526`, Surface `#FFFFFF`, Canvas `#F3F5F9`, dan Border `#E3E8F0` aktif dan terbaca.
4. **Audit Visual Shell:** Buka `http://localhost:3000` bandingkan dengan [index.html](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/index.html). Header wajib tepat 52px dan lebar sidebar rail tepat sesuai prototype.

---

### SUBSTAGE ST4-01: Portal Autentikasi Bersama (Layar W01)

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST4-01: Bangun antarmuka Login Bersama Layar W01 pada rute /login untuk Admin dan Guru sesuai prototype Stage 3 dan Baseline D-04. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Baca fungsi render W01 di `prototype/web/pages-1.js`, identifikasi form `#em`, `#pw`, tombol login, dan logo SDIT Al-Farih.
* **Fase B (Proposal):** Ajukan komponen `src/frontend/src/app/login/page.tsx` dan `login-form.tsx`.
* **Fase C (Implementasi):** Koding form dengan class Tailwind persis Stage 3, state toggle intip password, validasi field kosong reaktif (teks merah), state loading saat tombol ditekan.
* **Fase D (Verifikasi):** Uji coba browser dan komparasi side-by-side.

#### C. Prosedur Audit Khusus ST4-01:
1. **Audit Kepatuhan D-04:** Pastikan hanya ada SATU halaman login bersama di URL `/login` (tidak boleh ada `/admin/login` atau `/teacher/login` terpisah).
2. **Audit Form Validation:**
   * Klik tombol Masuk saat field kosong ➔ Wajib muncul pesan merah *"Email/Username wajib diisi"* dan *"Password wajib diisi"*.
   * Masukkan password ➔ Klik ikon mata ➔ Password berubah jadi teks biasa (*visible*).
3. **Audit Visual Side-by-Side:** Buka tab 1 `http://localhost:3000/login` dan tab 2 [index.html](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/index.html) (layar W01). Card login, padding, bayangan (*shadow*), dan warna tombol `#0D1526` wajib kembar identik 100%.

---

### SUBSTAGE ST4-02: Portal Admin Core (Layar W02 s.d. W07)

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST4-02: Bangun 6 layar inti Portal Admin (W02 Dashboard, W03 Guru, W04 Kelas/Rombel, W05 Siswa, W06 Pengaturan, W07 Log Audit) sesuai prototype Stage 3 dan Baseline D-58, D-62. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Ekstraksi struktur HTML W02–W07 dari `pages-1.js` (komponen `.tbl`, badge tone, modal pop-up tambah siswa/guru).
* **Fase B (Proposal):** Ajukan 6 berkas halaman rute dan komponen modal terpakai.
* **Fase C (Implementasi):** Koding tabel data mock, filter pencarian reaktif, modal buka/tutup, dan aksi edit/hapus.
* **Fase D (Verifikasi):** Audit visual 6 layar berdampingan dengan prototype Stage 3.

#### C. Prosedur Audit Khusus ST4-02:
1. **Audit Kepatuhan D-58:** Pada form tambah siswa (W05), pastikan input wajib menggunakan tuple identitas `(class_group_id, student_id, full_name)` tanpa field password.
2. **Audit Kepatuhan D-62:** Pada tombol hapus siswa, modal konfirmasi wajib menyertakan peringatan status integritas nilai ujian.
3. **Audit Interaksi Modal:** Klik tombol "Tambah Guru" dan "Tambah Siswa" ➔ Modal wajib muncul di tengah layar dengan backdrop gelap transparan; tombol "Batal" atau "X" menutup modal seketika.
4. **Audit Visual Side-by-Side:** Seluruh baris tabel, border sel, badge hijau/abu-abu, dan metrik kartu dashboard wajib identik dengan prototype Stage 3.

---

### SUBSTAGE ST4-03: Portal Guru: Bank Soal & Editor Soal Multi-Tipe (Layar W08 s.d. W10)

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST4-03: Bangun Dashboard Guru W08, Bank Soal W09, dan Editor Soal 4 Tipe W10 sesuai prototype Stage 3 dan PRD. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Baca struktur W08–W10 di `prototype/web/pages-2.js`, periksa form editor 4 tipe soal dan kartu preview soal.
* **Fase B (Proposal):** Ajukan rute `/teacher/dashboard`, `/teacher/question-banks`, `/teacher/question-banks/[id]/edit`, dan komponen editor soal.
* **Fase C (Implementasi):** Koding form dinamis (Pilihan Ganda, Benar/Salah, Menjodohkan, Esai), panel pratinjau kartu soal (*live preview*), dan bobot nilai.
* **Fase D (Verifikasi):** Uji ganti tipe soal dan validasi kunci jawaban.

#### C. Prosedur Audit Khusus ST4-03:
1. **Audit Form 4 Tipe Soal:**
   * Pilih *Pilihan Ganda* ➔ Form menampilkan 4-5 opsi (A, B, C, D) dengan radio button kunci jawaban.
   * Pilih *Benar/Salah* ➔ Form berubah menampilkan pernyataan dan opsi Benar atau Salah.
   * Pilih *Menjodohkan* ➔ Form menampilkan dua kolom pasangan premis dan respon.
   * Pilih *Esai* ➔ Form menampilkan teks soal, rubrik penilaian, dan bobot skor maksimum.
2. **Audit Live Preview:** Setiap karakter yang diketik di pertanyaan langsung ter-render di kartu preview samping.
3. **Audit Visual Side-by-Side:** Editor soal di Next.js wajib memiliki layout dua kolom (*two-pane*) yang identik dengan prototype Stage 3.

---

### SUBSTAGE ST4-04: Portal Guru: Manajemen Jadwal Ujian & Live Monitor (Layar W11 s.d. W13)

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST4-04: Bangun Manajemen Jadwal Ujian W11, Form Buat Ujian W12, dan Layar Pemantauan Ujian W13 sesuai prototype Stage 3 dan Baseline D-07. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Baca W11–W13 di `pages-3.js`, cek grid status peserta ujian dan field form jadwal.
* **Fase B (Proposal):** Ajukan pembuatan rute `/teacher/exams/...` dan komponen grid peserta.
* **Fase C (Implementasi):** Koding tabel jadwal ujian, form pembuat ujian (pilih bank soal, durasi, opsi acak), dan grid kartu siswa yang menampilkan status pengerjaan.
* **Fase D (Verifikasi):** Audit visual dan kepatuhan anti-klaim timer sinkron.

#### C. Prosedur Audit Khusus ST4-04:
1. **Audit Kepatuhan D-07 (Mutlak):** Pastikan grid monitoring ujian TIDAK menampilkan countdown timer yang mengklaim sinkronisasi per detik dengan HP siswa. Tampilan hanya berupa status pengerjaan (*Sedang Mengerjakan*, *Selesai*, *Koneksi Terputus*).
2. **Audit Form Penjadwalan:** Form W12 wajib memiliki input durasi menit, batas toleransi keterlambatan, dan toggle pengacakan urutan soal.
3. **Audit Visual Side-by-Side:** Kartu status siswa di layar W13 wajib memiliki warna pill dan badge yang persis dengan prototype Stage 3.

---

### SUBSTAGE ST4-05: Portal Guru: Penilaian Esai & Rekap Nilai Excel Preview (Layar W14 s.d. W15)

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST4-05: Bangun Panel Penilaian Esai Manual W14 dan Rekap Nilai W15 dengan dialog ekspor Excel resmi sesuai prototype Stage 3 dan Baseline D-65. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Ekstraksi panel koreksi jawaban esai dan tabel rekapitulasi nilai dari `pages-3.js`.
* **Fase B (Proposal):** Ajukan komponen penilaian esai dan dialog ekspor nilai.
* **Fase C (Implementasi):** Koding form input skor guru per butir esai, auto-update nilai total, dan pratinjau tabel nilai.
* **Fase D (Verifikasi):** Uji kalkulasi nilai dan audit visual layout.

#### C. Prosedur Audit Khusus ST4-05:
1. **Audit Kepatuhan D-65:** Tampilan tabel rekap nilai wajib memuat kolom resmi: No, NIS/ID, Nama Siswa, Skor PG, Skor Esai, Nilai Akhir, dan Status Kelulusan (KKM).
2. **Audit Input Skor:** Guru dapat memasukkan angka skor esai dan total nilai siswa langsung terhitung secara otomatis tanpa reload halaman.
3. **Audit Visual Side-by-Side:** Panel grading esai dua kolom dan tabel rekapitulasi nilai wajib kembar identik dengan prototype Stage 3.

---

### SUBSTAGE ST4-06: Mock Data Provider & Full UAT Stage 4 Gate

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST4-06: Hubungkan seluruh 21 layar ke Mock Data Provider terpusat, lakukan audit visual menyeluruh berdampingan dengan index.html Stage 3, dan tetapkan status STAGE 4 GATE. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Periksa keterkaitan data mock antar seluruh layar (data bank soal yang dibuat di W10 harus muncul di dropdown W12).
* **Fase B (Proposal):** Rencana implementasi `mock-service.ts` berbasis React Context / Zustand.
* **Fase C (Implementasi):** Sambungkan 21 layar ke state terpusat.
* **Fase D (Verifikasi Final & Gate):** Uji alur dari W01 sampai W15 secara berurutan; buat laporan bukti audit.

#### C. Prosedur Audit Khusus ST4-06:
1. **Audit Alur End-to-End Mock:**
   * Login di W01 sebagai Admin ➔ Kelola Guru di W03 ➔ Kelola Siswa di W05.
   * Login di W01 sebagai Guru ➔ Buka Bank Soal W09 ➔ Buka Editor W10 ➔ Buat Jadwal di W12 ➔ Buka Monitor W13 ➔ Nilai Esai di W14 ➔ Buka Rekap Nilai W15.
   * Seluruh alur harus berjalan mulus tanpa reload error atau broken link.
2. **Audit Zero Visual Drift (21 Layar):** Buka prototype [index.html](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/index.html) dan Next.js secara berdampingan. Seluruh 21 layar wajib lolos uji kecocokan visual 100%.
3. **Penetapan Gate:** Terbitkan berkas bukti audit dan tetapkan status: **STAGE 4 PASS**.
4. ➔ **MASUK JEDA UJI COBA MANDIRI 1:** Pengguna menguji coba seluruh web di browser laptop pribadi.

---

## 3. STAGE 5: BACKEND & DATABASE MANAGEMENT (ST5-00 S/D ST5-05)

---

### SUBSTAGE ST5-00: Inisialisasi NestJS, DDL 18 Tabel Relasional, & Admin Seeder

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST5-00: Siapkan proyek NestJS 11 di src/backend/, eksekusi DDL 18 tabel PostgreSQL 16 ACID sesuai MTADP, dan siapkan seeder akun admin pertama sesuai Baseline D-57. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Baca Kamus Data (*Data Dictionary*) 18 tabel dan aturan DDL di [11_STANDAR_TEKNIS_DAN_DOKUMENTASI.md](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/Persiapan%20Pengulangan/11_STANDAR_TEKNIS_DAN_DOKUMENTASI.md).
* **Fase B (Proposal):** Ajukan struktur folder NestJS, konfigurasi connection pool `pg`, skrip migrasi SQL, dan skrip `npm run init-admin`.
* **Fase C (Implementasi):** Inisialisasi NestJS, tulis file DDL `.sql` 18 tabel relasional, buat modul database service, buat CLI seeder admin.
* **Fase D (Verifikasi):** Eksekusi migrasi ke PostgreSQL lokal dan verifikasi skema via DBeaver.

#### C. Prosedur Audit Khusus ST5-00:
1. **Audit DDL 18 Tabel:** Periksa database PostgreSQL. Seluruh 18 tabel wajib terbentuk lengkap dengan Primary Key UUID, Foreign Key relasional, dan index pencarian.
2. **Audit Canonical Glossary:** Nama kolom wajib menggunakan `exam_id`, `question_id`, `student_id VARCHAR(50)`, `class_group_id`, `answer_value TEXT`. Tidak boleh ada penyimpangan nama.
3. **Audit Kepatuhan D-57:** Jalankan `npm run init-admin`. Sistem wajib meminta input email dan password interaktif di terminal, tanpa membuat akun admin default dengan password publik (pencegahan celah keamanan).

---

### SUBSTAGE ST5-01: Auth Module & RBAC Security Guard

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST5-01: Bangun Auth Module di NestJS dengan Dual-Token JWT (Access Token in-memory + Refresh Token HttpOnly) dan RBAC Guard Admin/Guru sesuai MTADP dan Baseline D-04. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Baca spesifikasi autentikasi di MTADP Bab 3 dan Bab 6.
* **Fase B (Proposal):** Ajukan `auth.module.ts`, `jwt.strategy.ts`, `roles.guard.ts`, dan DTO login.
* **Fase C (Implementasi):** Koding endpoint `/api/auth/login`, `/api/auth/refresh`, hashing password dengan `bcryptjs` (12 salt rounds), dan cookie parser.
* **Fase D (Verifikasi):** Uji API dengan cURL / Postman / Bruno.

#### C. Prosedur Audit Khusus ST5-01:
1. **Audit Dual-Token Security:**
   * Panggil `POST /api/auth/login` dengan kredensial valid ➔ Response JSON memuat `access_token` (umur pendek 15 menit), dan response header memuat `Set-Cookie: refresh_token=...; HttpOnly; SameSite=Strict`.
2. **Audit RBAC Guard:**
   * Login sebagai Guru ➔ Coba akses rute khusus Admin (`GET /api/admin/audit-logs`) ➔ Server wajib menolak dengan HTTP `403 Forbidden`.
   * Akses endpoint tanpa token ➔ Server wajib menolak dengan HTTP `401 Unauthorized`.

---

### SUBSTAGE ST5-02: Master Data Management APIs

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST5-02: Bangun REST API Master Data Admin (Guru, Kelas/Rombel, Siswa dengan tuple D-58, soft delete D-62, dan Audit Log) sesuai MTADP. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Periksa skema tabel `teachers`, `class_groups`, `students`, `audit_logs`.
* **Fase B (Proposal):** Ajukan module, service, controller, dan class-validator DTO untuk masing-masing entitas.
* **Fase C (Implementasi):** Koding CRUD dengan transaksi database ACID, pencatatan otomatis setiap aksi ke tabel `audit_logs`.
* **Fase D (Verifikasi):** Uji validasi input dan skenario soft delete via test runner Jest.

#### C. Prosedur Audit Khusus ST5-02:
1. **Audit Kepatuhan D-58:** Panggil `POST /api/admin/students` tanpa password ➔ Data tersimpan sukses hanya dengan `class_group_id`, `student_id`, dan `full_name`. Panggil lagi dengan tuple yang sama ➔ Server menolak duplikasi (*Unique Constraint*).
2. **Audit Kepatuhan D-62:** Panggil `DELETE /api/admin/students/:id` pada siswa yang sudah memiliki riwayat ujian ➔ Data tidak dihapus fisik melainkan ditandai `deleted_at = NOW()` demi menjaga integritas rekap nilai.
3. **Audit Audit Trail:** Setiap kali ada data guru/siswa diubah, cek tabel `audit_logs` ➔ Wajib tercatat siapa pengubahnya, waktu, IP address, dan detail perubahan data.

---

### SUBSTAGE ST5-03: Question Bank & Media Management Service

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST5-03: Bangun REST API Bank Soal, CRUD Butir Soal 4 tipe, dan Media Service kompresi WebP lokal / Cloudflare R2 zero-egress sesuai MTADP. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Periksa tabel `question_banks`, `questions`, dan struktur JSON opsi jawaban.
* **Fase B (Proposal):** Ajukan modul bank soal, parser soal multi-tipe, dan upload interceptor dengan kompresi gambar otomatis.
* **Fase C (Implementasi):** Koding REST API bank soal dan service kompresi gambar (konversi otomatis gambar JPEG/PNG ke format WebP < 80 KB).
* **Fase D (Verifikasi):** Upload file gambar resolusi tinggi dan verifikasi hasil kompresi di disk/R2.

#### C. Prosedur Audit Khusus ST5-03:
1. **Audit Kompresi Gambar (Zero Egress/Anti Lag):** Upload gambar ukuran 3 MB ke endpoint media ➔ Gambar wajib tersimpan dalam format `.webp` dengan ukuran berkurang drastis menjadi antara 40 KB hingga 80 KB tanpa pecah.
2. **Audit Integritas 4 Tipe Soal:** Buat soal Pilihan Ganda, Benar/Salah, Menjodohkan, dan Esai ➔ Seluruh opsi dan rubrik penskoran tersimpan valid di PostgreSQL dalam kolom JSONB terstruktur.

---

### SUBSTAGE ST5-04: Exam Engine, Lifecycle, & Auto-Scoring Module

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST5-04: Bangun Exam Engine (siklus ujian Draft, Published, Active, Closed) dan mesin penilaian otomatis untuk PG, Benar/Salah, dan Jawaban Kompleks sesuai MTADP. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Periksa tabel `exams`, `student_exam_attempts`, `student_answers`.
* **Fase B (Proposal):** Ajukan lifecycle state machine ujian dan scoring calculator service.
* **Fase C (Implementasi):** Koding logika pembukaan/penutupan ujian, algoritma pencocokan jawaban siswa dengan kunci jawaban, kalkulasi skor otomatis.
* **Fase D (Verifikasi):** Uji coba kalkulasi nilai menggunakan automated test Jest dengan berbagai variasi jawaban siswa.

#### C. Prosedur Audit Khusus ST5-04:
1. **Audit Auto-Scoring Engine:** Jalankan test suite scoring.
   * Siswa menjawab PG benar ➔ Skor terhitung sesuai bobot soal.
   * Siswa menjawab PG salah ➔ Skor 0.
   * Soal tipe esai ➔ Skor otomatis 0 sampai guru memberikan penilaian manual di Stage 4 W14.
2. **Audit Exam State Machine:** Ujian berstatus *Draft* tidak boleh bisa diakses siswa; ujian berstatus *Active* bisa dikerjakan; ujian berstatus *Closed* menolak pengiriman jawaban baru.

---

### SUBSTAGE ST5-05: ExcelJS Reporting Service & Concurrency Load Test (k6)

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST5-05: Bangun service ekspor Excel rekap nilai resmi SDIT Al-Farih dengan ExcelJS sesuai Baseline D-65, jalankan uji beban k6 simulasi 300 siswa serentak, dan tetapkan STAGE 5 GATE. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Periksa template format rekap nilai Excel SDIT Al-Farih dan skenario beban k6 di MTADP.
* **Fase B (Proposal):** Ajukan `export-excel.service.ts` dan skrip load test `load-test-300-students.js`.
* **Fase C (Implementasi):** Koding pembentukan file `.xlsx` dengan styling header, border, dan formula nilai menggunakan library `exceljs`; susun skrip k6.
* **Fase D (Verifikasi & Gate):** Panggil endpoint unduh Excel; jalankan uji k6 pada server lokal.

#### C. Prosedur Audit Khusus ST5-05:
1. **Audit Kepatuhan D-65 (Ekspor Excel):** Unduh file Excel dari endpoint `/api/teacher/exams/:id/export` ➔ Buka di Microsoft Excel ➔ Format tabel wajib rapi dengan kop sekolah, nama ujian, daftar nilai siswa, rata-rata kelas, dan nilai tertinggi/terendah.
2. **Audit Beban Konkurensi k6 (300 Siswa Serentak):** Jalankan `k6 run load-test-300-students.js` (simulasi 300 virtual users submit batch jawaban serentak).
   * Kriteria Kelulusan: Error rate = 0%, waktu respons p95 < 1500 ms di server lokal, tidak ada crash memori di Node.js/PostgreSQL.
3. **Penetapan Gate:** Terbitkan berkas bukti audit dan tetapkan status: **STAGE 5 PASS**.

---

## 4. STAGE 6: INTEGRASI PENUH & PENGUJIAN END-TO-END (ST6-01 S/D ST6-04)

---

### SUBSTAGE ST6-01: Client API Adapter & State Binding

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST6-01: Ganti Mock Data Provider di Frontend Stage 4 dengan Axios API Client nyata yang terhubung ke Backend NestJS Stage 5, lengkap dengan interceptor token refresh otomatis. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Petakan seluruh mock service di `src/frontend/` ke endpoint API riil di `src/backend/`.
* **Fase B (Proposal):** Ajukan `api-client.ts`, interceptor error HTTP, dan custom hooks pemanggil API.
* **Fase C (Implementasi):** Hubungkan form login W01, CRUD admin W02–W07, dan fitur guru W08–W15 ke API backend nyata.
* **Fase D (Verifikasi):** Uji login nyata di browser dan verifikasi data yang masuk ke PostgreSQL.

#### C. Prosedur Audit Khusus ST6-01:
1. **Audit Token Refresh Interceptor:** Buka browser DevTools Network tab ➔ Tunggu access token kadaluarsa ➔ Lakukan aksi klik ➔ Interceptor wajib otomatis memanggil `/api/auth/refresh` secara transparan tanpa membuat sesi logout tiba-tiba.
2. **Audit Lepas Mock:** Pastikan tidak ada lagi hardcoded data di layar W01–W15. Seluruh data nama guru, rombel, dan bank soal harus ditarik langsung dari database PostgreSQL.

---

### SUBSTAGE ST6-02: End-to-End Workflow Testing

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST6-02: Jalankan pengujian alur kerja end-to-end lengkap dari Admin membuat data sekolah hingga Guru membuat soal dan menjadwalkan ujian di database nyata. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Rancang skenario pengujian alur bisnis utuh SDIT Al-Farih.
* **Fase B (Proposal):** Ajukan skrip pengujian E2E (manual walkthrough dan Playwright E2E script).
* **Fase C (Implementasi):** Eksekusi pengujian alur Admin dan alur Guru pada sistem terintegrasi.
* **Fase D (Verifikasi):** Catat hasil pengujian dan capture bukti log database.

#### C. Prosedur Audit Khusus ST6-02:
1. **Audit Alur Admin:** Admin login ➔ Buat 1 guru baru ➔ Buat 1 rombel baru ➔ Tambah 5 siswa ➔ Logout. Cek PostgreSQL: seluruh baris data tersimpan valid.
2. **Audit Alur Guru:** Guru baru login ➔ Buat bank soal ➔ Input 5 soal (PG, BS, Esai) ➔ Buat jadwal ujian ➔ Terbitkan ujian. Ujian wajib berstatus *Published* di database.

---

### SUBSTAGE ST6-03: Network Resilience & Error Handling Verification

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST6-03: Uji ketahanan frontend web saat terjadi gangguan jaringan (server mati, koneksi Wi-Fi putus, request timeout) dan pastikan data form tidak hilang. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Identifikasi titik-titik rawan data hilang pada form input panjang (khususnya editor soal W10).
* **Fase B (Proposal):** Ajukan mekanisme error banner, auto-draft form, dan retry logic.
* **Fase C (Implementasi):** Koding toast notifikasi error yang ramah pengguna dan proteksi kehilangan draft soal.
* **Fase D (Verifikasi):** Matikan server NestJS saat guru sedang mengisi form, verifikasi pesan error yang muncul.

#### C. Prosedur Audit Khusus ST6-03:
1. **Audit Server Down Handling:** Matikan backend ➔ Klik simpan soal di W10 ➔ Muncul toast *"Koneksi ke server terputus. Data Anda tersimpan di draft lokal."* dan teks form TIDAK terhapus.
2. **Audit Sesi Kadaluarsa:** Hapus cookie refresh token secara paksa di DevTools ➔ Klik navigasi menu ➔ Sistem otomatis mengarahkan ke `/login` dengan notifikasi *"Sesi Anda telah berakhir, silakan masuk kembali."*

---

### SUBSTAGE ST6-04: Stage 6 Verification & Stage Gate PASS

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST6-04: Lakukan verifikasi integrasi final Web + Backend pada server lokal, terbitkan laporan bukti kelulusan, dan tetapkan STAGE 6 GATE PASS. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Periksa log konsol browser dan log server backend dari seluruh pengujian sebelumnya.
* **Fase B (Proposal):** Rencana penyusunan berkas bukti kelulusan integrasi.
* **Fase C (Implementasi):** Pembersihan kode sementara, build test produksi (`npm run build` frontend & backend).
* **Fase D (Verifikasi & Gate):** Penetapan status resmi kelulusan Stage 6.

#### C. Prosedur Audit Khusus ST6-04:
1. **Audit Konsistensi Data End-to-End:** Seluruh nilai yang diinput guru di antarmuka web tersimpan presisi di PostgreSQL dan terunduh presisi pada file Excel rekapitulasi.
2. **Penetapan Gate:** Terbitkan berkas bukti audit dan tetapkan status: **STAGE 6 PASS**.
3. ➔ **MASUK JEDA UJI COBA MANDIRI 2:** Pengguna menguji coba sistem web dan database lokal secara mandiri.

---

## 5. STAGE 7: APLIKASI ANDROID SISWA CBT CLIENT (ST7-00 S/D ST7-05)

---

### SUBSTAGE ST7-00: Inisialisasi Project Android, Compose UI, & Room SQLite

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST7-00: Siapkan proyek Android native di src/android/ dengan Kotlin 1.9, Jetpack Compose, database Room SQLite lokal (tabel local_answers), dan Retrofit sesuai MTADP. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Periksa spesifikasi Android di MTADP Bab 3 dan skema Room DB di [08_PEMBUATAN_DAN_DISTRIBUSI_ANDROID.md](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/Persiapan%20Pengulangan/08_PEMBUATAN_DAN_DISTRIBUSI_ANDROID.md).
* **Fase B (Proposal):** Ajukan `build.gradle.kts` (minSdk 26 Android 8.0 Oreo), entitas Room DB, DAO, dan tema Compose.
* **Fase C (Implementasi):** Setup project Android, tulis entitas `LocalAnswerEntity`, susun `EdujiDatabase.kt`, siapkan Retrofit network client.
* **Fase D (Verifikasi):** Build APK debug dan jalankan unit test Room DB di Android emulator/device.

#### C. Prosedur Audit Khusus ST7-00:
1. **Audit minSdk Compatibility:** Pastikan `minSdkVersion = 26` (kompatibel mulai dari HP Android 8.0 Oreo keluaran 2017 ke atas untuk mencakup HP siswa sekolah).
2. **Audit Room SQLite ACID:** Jalankan unit test penyimpanan jawaban lokal ➔ Data berhasil ditulis dan dibaca kembali dari SQLite fisik perangkat secara instan (< 10 ms).

---

### SUBSTAGE ST7-01: Auth Siswa & Discovery Jadwal Ujian (Layar M01 & M02)

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST7-01: Bangun antarmuka Login Siswa M01 (pilih rombel, input NIS/ID, nama lengkap tanpa password sesuai Baseline D-58) dan Layar Daftar Ujian M02. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Periksa AppFlow alur siswa dan batasan tuple `(class_group_id, student_id, full_name)` tanpa password (D-58).
* **Fase B (Proposal):** Ajukan layar Compose `ClassSelectionScreen.kt`, `StudentLoginScreen.kt`, dan `ExamListScreen.kt`.
* **Fase C (Implementasi):** Koding form pemilihan kelas, input identitas, validasi ke endpoint backend, dan penampilan daftar ujian aktif.
* **Fase D (Verifikasi):** Uji login siswa di emulator/HP nyata.

#### C. Prosedur Audit Khusus ST7-01:
1. **Audit Kepatuhan D-58 (Zero Password Login):** Pastikan siswa dapat masuk ke daftar ujian HANYA dengan memilih rombel, memasukkan NIS/ID, dan nama lengkap. Tidak ada kolom password atau PIN yang mempersulit siswa SD.
2. **Audit Sinkronisasi Jadwal:** Ujian yang berstatus *Active* di server wajib muncul di layar HP siswa lengkap dengan nama mata pelajaran dan durasi pengerjaan.

---

### SUBSTAGE ST7-02: Exam Sheet Engine & Local Storage (Layar M03)

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST7-02: Bangun Layar Pengerjaan Soal CBT M03 dengan penyimpanan jawaban detik demi detik ke Room DB local_answers saat offline sesuai MTADP. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Periksa antarmuka pengerjaan soal tablet/HP, navigasi nomor soal, tombol ragu-ragu, dan opsi jawaban.
* **Fase B (Proposal):** Ajukan `ExamTakingScreen.kt`, `QuestionView.kt`, dan `AnswerStorageManager.kt`.
* **Fase C (Implementasi):** Koding antarmuka lembar soal, penanganan event klik opsi yang otomatis memicu penyimpanan ke Room DB lokal HP.
* **Fase D (Verifikasi):** Uji coba pengerjaan soal saat koneksi internet/Wi-Fi sengaja dimatikan (*airplane mode*).

#### C. Prosedur Audit Khusus ST7-02:
1. **Audit Offline Storage Persistence:** Matikan total Wi-Fi HP ➔ Siswa memilih opsi A pada soal nomor 1 ➔ Matikan paksa aplikasi (*Force Stop*) ➔ Buka kembali aplikasi ➔ Opsi A pada soal nomor 1 WAJIB tetap terpilih dan tersimpan di database lokal HP.
2. **Audit Navigasi Nomor Soal:** Grid nomor soal menampilkan penanda warna: Hijau (Sudah Dijawab), Kuning (Ragu-ragu), Abu-abu (Belum Dijawab).

---

### SUBSTAGE ST7-03: Kiosk / Lock-Task Security Engine

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST7-03: Terapkan Kiosk Lock-Task Mode, pemblokiran tombol navigasi, blokir split-screen, dan deteksi kehilangan fokus layar sesuai Baseline D-01. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Baca API Android `Activity.startLockTask()`, `WindowManager.LayoutParams.FLAG_SECURE`, dan event `onWindowFocusChanged`.
* **Fase B (Proposal):** Ajukan `KioskManager.kt` dan dialog peringatan kecurangan.
* **Fase C (Implementasi):** Koding penguncian layar penuh, pelarangan tangkapan layar (*screenshot blocking*), dan pencatatan log saat siswa berusaha keluar dari aplikasi.
* **Fase D (Verifikasi):** Uji coba menekan tombol Home, tombol Recent Apps, dan split-screen di perangkat fisik.

#### C. Prosedur Audit Khusus ST7-03:
1. **Audit Anti-Contek Hardware (Lock-Task):** Saat ujian dimulai, tombol Home dan Recent Apps terkunci; status bar atas tidak bisa ditarik turun.
2. **Audit Anti-Screenshot:** Saat siswa mencoba menekan tombol Power + Volume Down untuk screenshot, sistem Android menolak dengan pesan *"Tangkapan layar diblokir oleh aplikasi."*
3. **Audit Deteksi Fokus Jendela:** Jika muncul notifikasi panggilan atau pop-up sistem lain ➔ Layar langsung menampilkan peringatan pelanggaran dan mencatat waktu insiden ke log audit.

---

### SUBSTAGE ST7-04: Offline-First Batch Sync Engine

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST7-04: Bangun Background Batch Sync Engine pengiriman jawaban ke backend secara idempotent batching tanpa membebani router sekolah sesuai MTADP Bab 6. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Periksa spesifikasi batch payload di [09_INTEGRASI_KONTRAK_DAN_SINKRONISASI.md](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/Persiapan%20Pengulangan/09_INTEGRASI_KONTRAK_DAN_SINKRONISASI.md).
* **Fase B (Proposal):** Ajukan `AnswerSyncWorker.kt` (Android WorkManager) dan status mutasi jawaban.
* **Fase C (Implementasi):** Koding mekanisme sinkronisasi berkala (tiap 30-60 detik atau saat tombol kumpulkan ditekan), pengiriman batch data terkompresi (< 5 KB per batch).
* **Fase D (Verifikasi):** Uji coba simulasi jaringan putus-nyambung (*flaky Wi-Fi*).

#### C. Prosedur Audit Khusus ST7-04:
1. **Audit Idempotent Sync:** Kirim batch jawaban yang sama sebanyak dua kali ke backend ➔ Server menerima tanpa error dan database tidak mengalami penggandaan data.
2. **Audit Pemulihan Koneksi:** Kerjakan 10 soal secara offline di HP ➔ Nyalakan Wi-Fi ➔ Sistem otomatis mendeteksi koneksi dan menyinkronkan seluruh 10 jawaban ke server dalam hitungan detik; status di Room DB berubah menjadi `SYNCED`.

---

### SUBSTAGE ST7-05: Sideloading Release APK Signing & Grand Solo Pilot

#### A. Kata Perintah Baku Pengguna:
> *"Mulai ST7-05: Lakukan build Release APK bertanda tangan (Keystore resmi), siapkan distribusi sideloading APK, jalankan Grand Solo Pilot di HP pribadi, dan tetapkan status STAGE 7 PASS FINAL. Jalankan Fase A dan Fase B."*

#### B. Rincian 4 Fase Pengerjaan:
* **Fase A (Audit):** Periksa keystore signing config di `build.gradle.kts`.
* **Fase B (Proposal):** Ajukan skrip build rilis `./gradlew assembleRelease` dan portal download APK lokal di web.
* **Fase C (Implementasi):** Generate release keystore mandiri, build APK release teroptimasi ProGuard/R8.
* **Fase D (Verifikasi & Grand Solo Pilot):** Instal APK di HP Android pribadi dan lakukan simulasi ujian penuh di rumah.

#### C. Prosedur Audit Khusus ST7-05:
1. **Audit Release APK Build:** File `eduji-release.apk` ter-generate sukses dengan tanda tangan digital resmi; ukuran APK ramping (< 25 MB).
2. **Audit Grand Solo Pilot (Pelaksanaan Mandiri di Rumah):**
   * Pengguna menginstal APK di HP fisik pribadi via USB/link.
   * Siswa login ➔ Memulai ujian mata pelajaran nyata.
   * Aktifkan *Airplane Mode* di tengah ujian ➔ Selesaikan 10 soal ➔ Matikan HP tiba-tiba.
   * Nyalakan HP kembali ➔ Buka EdUji ➔ Matikan Airplane Mode ➔ Klik Selesai Ujian.
   * Buka Dashboard Guru di Laptop ➔ Seluruh jawaban masuk, nilai otomatis terhitung, dan rekap Excel dapat diunduh tanpa cacat.
3. **Penetapan Gate:** Terbitkan berkas bukti audit dan tetapkan status: **STAGE 7 PASS FINAL (PRODUCTION READY)**.

---

## 6. FORMAT BAKU LAPORAN AUDIT SUBSTAGE (PASS / FAIL / BLOCKED)

Setiap akhir dari substage, AI wajib menyusun ringkasan laporan audit dengan format standar berikut sebelum meminta izin commit Git:

```markdown
# LAPORAN AUDIT KELULUSAN SUBSTAGE: <ID_SUBSTAGE>
- **Nama Substage:** <Nama Substage>
- **Tanggal Uji:** <Tanggal & Jam WITA>
- **Pelaksana:** Antigravity AI & Pengembang
- **Status Akhir:** [ PASS / FAIL / BLOCKED ]

### 1. BUKTI PENGUJIAN TEKNIS
- Build Status: [ Lolos 0 Error / Gagal ]
- Linter & Typecheck: [ 0 Error / Ada Warning ]
- Log Eksekusi:
  ```
  <Tempelkan potongan log output terminal di sini>
  ```

### 2. BUKTI VERIFIKASI VISUAL (KHUSUS STAGE 4)
- Komparasi Prototype: [ 100% Identik / Ada Perbedaan ]
- Detail Audit:
  * Warna Tombol & Card: [ Sesuai Token Stage 3 ]
  * Margin & Padding: [ Tidak bergeser ]
  * Font & Tipografi: [ Inter lokal aktif ]

### 3. KEPATUHAN DOKUMEN MASTER
- Baseline Compliance: [ Memenuhi D-xx ]
- MTADP Compliance: [ Canonical Glossary 100% Cocok ]

### 4. REKOMENDASI TINDAKAN
- [ Jika PASS ]: Siap di-commit ke Git dengan pesan: `feat(<id>): ...`
- [ Jika FAIL ]: Perbaikan yang wajib dilakukan sebelum lanjut: `...`
```

---

*Buku Panduan Kata Perintah dan Audit ini resmi menjadi hukum operasional mutlak di seluruh pengerjaan Stage 4, Stage 5, Stage 6, dan Stage 7 EdUji.*