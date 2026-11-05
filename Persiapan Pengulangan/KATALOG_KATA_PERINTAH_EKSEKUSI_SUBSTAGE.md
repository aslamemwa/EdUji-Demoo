# KATALOG KATA PERINTAH EKSEKUSI PER STAGE & SUBSTAGE
**Buku Saku Perintah Siap Pakai (Prompt Playbook) untuk Mengendalikan AI secara Disiplin dan Presisi**  
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Tanggal Pengesahan: 5 November 2026**  
**Status: PEDOMAN OPERASIONAL PENGGUNA (READY-TO-USE PROMPT CATALOG)**

---

## PANDUAN PENGGUNAAN
Katalog ini berisi **kata perintah (prompt) standar siap salin-tempel (copy-paste)**. Setiap kata perintah sudah dilengkapi dengan **pagar pembatas (*guardrails*)**, rujukan dokumen mutlak, dan format laporan bukti agar asisten AI tidak bisa lagi melompat koding atau mengubah desain sesuka hati.

---

## 1. KATA PERINTAH INISIALISASI STAGE 4 (FRONTEND WEBSITE)

### Perintah Buka Branch Stage 4
```text
Inisialisasi Stage 4:
Buat branch kerja baru bernama "stage4/frontend" dari branch "main".
Pastikan direktori kerja bersih dan merujuk ke MTADP serta SOP pelaksanaan.
Laporkan bukti bahwa branch baru sudah aktif di Git sebelum melangkah ke ST4-00.
```

---

## 2. KATALOG KATA PERINTAH STAGE 4: FRONTEND WEBSITE ADMIN & GURU

---

### [ST4-00] Fondasi Proyek, Konfigurasi Tailwind, & Shell Layout

#### Perintah Fase A & B (Audit & Rencana)
```text
Eksekusi Substage ST4-00 - Fase A & B:
1. Rujukan Dokumen: tokens.css, web.css, dan pages-1.js (W01/W02 Shell Layout) dari Stage 3 Prototype.
2. Tugas: Lakukan audit token visual dan ajukan proposal rencana pembuatan folder "src/frontend" menggunakan Next.js 14, React 18, Tailwind CSS v3.4.14, dan shadcn/ui.
3. Batasan Mutlak: Jangan buat atau ubah file kode apa pun sebelum proposal ini gue setujui. Tampilkan blok [KONTROL SUBSTAGE: ST4-00] lengkap dengan daftar file target.
```

#### Perintah Fase C & D (Implementasi & Verifikasi)
```text
Lanjut Substage ST4-00 - Fase C & D:
Proposal disetujui. Silakan implementasikan inisialisasi Next.js 14 di "src/frontend", pasang token CSS Stage 3 ke tailwind.config.ts dan globals.css, serta bangun komponen Shell Layout (Header 52px dan Sidebar).
Setelah koding selesai, jalankan "npm run build" dan uji render visual. Tampilkan bukti log terminal bahwa build 0 error dan layout shell tampil sempurna.
```

---

### [ST4-01] Portal Autentikasi Bersama (Layar W01 /login)

#### Perintah Fase A & B (Audit & Rencana)
```text
Eksekusi Substage ST4-01 - Fase A & B:
1. Rujukan Dokumen: prototype/web/pages-1.js (fungsi render W01), PROJECT_BASELINE.md (D-04: Single login URL), dan APP_FLOW.md.
2. Tugas: Audit form login (#em, #pw, tombol submit, logo) dan ajukan rencana pembuatan halaman "src/frontend/src/app/login/page.tsx".
3. Batasan Mutlak: Tampilan wajib 100% kembar identik dengan W01 Stage 3. Sertakan blok [KONTROL SUBSTAGE: ST4-01]. Dilarang koding sebelum persetujuan.
```

#### Perintah Fase C & D (Implementasi & Uji Side-by-Side)
```text
Lanjut Substage ST4-01 - Fase C & D:
Proposal disetujui. Implementasikan halaman login W01 dengan Tailwind CSS + token Stage 3, toggle intip password, validasi input kosong, dan simulasi loading submit.
Jalankan uji build dan buka berdampingan dengan prototype/web/index.html (layar W01). Tunjukkan bukti bahwa visualnya 100% identik dan tidak ada error console.
```

---

### [ST4-02] Portal Admin Core (Layar W02 s.d. W07)

#### Perintah Fase A & B (Audit & Rencana)
```text
Eksekusi Substage ST4-02 - Fase A & B:
1. Rujukan Dokumen: prototype/web/pages-1.js (W02 Dashboard, W03 Guru, W04 Kelas, W05 Siswa, W06 Settings, W07 Audit) dan Baseline (D-58, D-62).
2. Tugas: Audit struktur tabel .tbl, modal form, filter rombel, dan badge status. Ajukan rencana pembuatan rute-rute Admin di folder "src/frontend/src/app/admin/".
3. Batasan Mutlak: Tampilkan blok [KONTROL SUBSTAGE: ST4-02]. Dilarang koding sebelum gue setujui.
```

#### Perintah Fase C & D (Implementasi & Uji Responsif)
```text
Lanjut Substage ST4-02 - Fase C & D:
Proposal disetujui. Implementasikan keenam layar Admin (W02–W07) lengkap dengan modal tambah/edit data, pencarian reaktif, dan tabel siswa mock.
Jalankan "npm run build" dan verifikasi side-by-side dengan prototype Stage 3 pada resolusi laptop 1366x768. Tampilkan bukti bahwa seluruh modal dan tabel berjalan mulus.
```

---

### [ST4-03] Portal Guru: Bank Soal & Editor Soal Multi-Tipe (Layar W08 s.d. W10)

#### Perintah Fase A & B (Audit & Rencana)
```text
Eksekusi Substage ST4-03 - Fase A & B:
1. Rujukan Dokumen: prototype/web/pages-2.js (W08 Dashboard Guru, W09 Daftar Bank Soal, W10 Editor Soal Lengkap) dan PRD (4 tipe soal: PG, BS, Menjodohkan, Esai).
2. Tugas: Audit mekanisme editor soal, penambahan opsi dinamis, toggle kunci jawaban benar, dan live preview soal. Ajukan proposal rute "/teacher/dashboard", "/teacher/question-banks", dan "/teacher/question-banks/[id]/edit".
3. Batasan Mutlak: Tampilkan blok [KONTROL SUBSTAGE: ST4-03]. Dilarang koding sebelum ada kata setuju.
```

#### Perintah Fase C & D (Implementasi & Uji Editor Soal)
```text
Lanjut Substage ST4-03 - Fase C & D:
Proposal disetujui. Implementasikan Dashboard Guru, Daftar Bank Soal, dan Editor Soal 4 tipe di "src/frontend/src/app/teacher/". Pastikan form menyesuaikan secara dinamis saat guru berganti tipe soal.
Jalankan build test dan buktikan dengan uji coba input butir soal di antarmuka. Tampilkan bukti bahwa layout kartu preview soal 100% cocok dengan prototype Stage 3.
```

---

### [ST4-04] Portal Guru: Jadwal Ujian & Live Monitor (Layar W11 s.d. W13)

#### Perintah Fase A & B (Audit & Rencana)
```text
Eksekusi Substage ST4-04 - Fase A & B:
1. Rujukan Dokumen: prototype/web/pages-3.js (W11 Jadwal Ujian, W12 Form Buat Ujian, W13 Live Monitor Grid) dan Baseline (D-07: Tanpa klaim timer realtime per detik).
2. Tugas: Audit form pemilihan rombel/durasi/opsi acak serta grid status peserta ujian. Ajukan proposal rencana pembuatan rute "/teacher/exams", "/teacher/exams/create", dan "/teacher/exams/[id]/monitor".
3. Batasan Mutlak: Tampilkan blok [KONTROL SUBSTAGE: ST4-04]. Dilarang koding sebelum disetujui.
```

#### Perintah Fase C & D (Implementasi & Uji Live Grid)
```text
Lanjut Substage ST4-04 - Fase C & D:
Proposal disetujui. Implementasikan antarmuka penjadwalan ujian dan grid monitoring peserta di "src/frontend/src/app/teacher/exams/". Pastikan status pengerjaan siswa tampil jelas dengan badge warna Slate Stage 3.
Jalankan uji build dan uji visual side-by-side dengan prototype Stage 3. Tampilkan bukti log dan tangkapan layar verifikasi.
```

---

### [ST4-05] Portal Guru: Penilaian Esai & Rekap Nilai Excel Preview (Layar W14 s.d. W15)

#### Perintah Fase A & B (Audit & Rencana)
```text
Eksekusi Substage ST4-05 - Fase A & B:
1. Rujukan Dokumen: prototype/web/pages-3.js (W14 Grading Panel, W15 Rekap Nilai & Export Dialog) dan Baseline (D-65: Format rekap Excel resmi SDIT Al-Farih).
2. Tugas: Audit panel input skor esai guru dan tabel rekapitulasi nilai akhir. Ajukan proposal rute "/teacher/exams/[id]/grading" dan "/teacher/exams/[id]/results".
3. Batasan Mutlak: Tampilkan blok [KONTROL SUBSTAGE: ST4-05]. Dilarang koding sebelum izin turun.
```

#### Perintah Fase C & D (Implementasi & Uji Kalkulasi Skor)
```text
Lanjut Substage ST4-05 - Fase C & D:
Proposal disetujui. Implementasikan panel koreksi esai manual dan tabel rekap nilai di "src/frontend/src/app/teacher/exams/[id]/". Pastikan kalkulasi nilai akhir di antarmuka berjalan akurat saat skor esai diinput.
Jalankan build test dan buktikan kalkulasi skor di browser. Tampilkan bukti uji kelulusan.
```

---

### [ST4-06] Mock Data Provider & Stage 4 Quality Gate PASS

#### Perintah Integrasi & Audit Menyeluruh
```text
Eksekusi Substage ST4-06 - Final UAT Stage 4:
1. Tugas: Bangun Mock Data Store terpusat di "src/frontend/src/mocks/" yang menghubungkan seluruh 21 layar (Admin & Guru) sehingga seluruh aplikasi web dapat diklik alurnya dari login hingga unduh rekap nilai.
2. Lakukan audit komparasi 21 layar berdampingan dengan prototype/web/index.html.
3. Jika seluruh 21 layar lolos uji visual dan alur simulasi mulus:
   - Tetapkan status resmi: STAGE 4 PASS.
   - Buat berkas laporan: "Persiapan Pengulangan/BUKTI_AUDIT_STAGE_4_PASS.md".
   - Lakukan commit Git dan ajukan penggabungan (merge) branch "stage4/frontend" ke "main".
```

---

## 3. KATA PERINTAH JEDA UJI COBA MANDIRI 1 (PENGGUNA DI RUMAH)

```text
Status: Memasuki Jeda Uji Coba Mandiri 1 (Solo Web Navigation Test).
Tugas AI: Jalankan server dev lokal Next.js ("npm run dev" di port 3000) dan pastikan tidak ada proses background yang error.
Gue akan membuka browser di laptop untuk mencoba mandiri seluruh 21 layar: login, berpindah menu admin, membuat soal di bank soal, dan memeriksa kenyamanan visual.
AI stand-by dan jangan mengubah kode apa pun sampai gue memberikan catatan hasil uji mandiri.
```

---

## 4. KATALOG KATA PERINTAH STAGE 5: BACKEND & DATABASE MANAGEMENT

### Perintah Buka Branch Stage 5
```text
Inisialisasi Stage 5:
Buat branch baru "stage5/backend" dari branch "main" yang sudah memuat hasil Stage 4 PASS.
Siapkan direktori "src/backend" dengan NestJS 11, Node 20 LTS, dan PostgreSQL 16.
Tampilkan konfirmasi branch aktif sebelum masuk ke ST5-00.
```

### [ST5-00] Inisialisasi NestJS, DDL 18 Tabel, & Admin Seeder
```text
Eksekusi Substage ST5-00:
1. Rujukan Dokumen: MTADP Bab 3 & 6, DDL 18 Tabel PostgreSQL di Dokumen 11, dan Baseline (D-57: Zero default admin password, D-58).
2. Tugas: Setup proyek NestJS 11 di "src/backend", buat skrip DDL 18 tabel di PostgreSQL lokal, dan buat script "npm run init-admin".
3. Batasan Mutlak: Nama kolom wajib 100% mematuhi Canonical Glossary (exam_id, question_id, student_id, answer_value).
4. Bukti Uji: Tampilkan bukti eksekusi DDL di DBeaver/terminal bebas error dan seeder admin sukses.
```

### [ST5-01 s.d. ST5-05] Perintah Modul Backend
```text
Eksekusi Substage [ST5-xx]:
1. Rujukan Dokumen: MTADP Bab 6 dan Dokumen 11 (API Contract & Data Dictionary).
2. Tugas: Implementasikan modul [Auth / Master Data / Question Bank / Exam Engine / ExcelJS & k6].
3. Batasan Mutlak: Tulis DTO dengan class-validator yang ketat, sertakan unit test Jest, dan pastikan tidak ada endpoint yang melenceng dari spesifikasi OpenAPI.
4. Bukti Uji: Tampilkan hasil uji "npm run test" dan verifikasi endpoint via cURL/Bruno dengan status HTTP 200/201.
```

---

## 5. KATA PERINTAH JEDA UJI COBA MANDIRI 2 (LOCAL SERVER PILOT)

```text
Status: Memasuki Jeda Uji Coba Mandiri 2 (Web + Local Backend Pilot).
Tugas AI: Pastikan backend NestJS (port 4000) dan database PostgreSQL lokal aktif dan terhubung dengan frontend Web.
Gue akan mencoba mandiri: login akun asli, input data rombel nyata, buat soal ujian asli, dan mengunduh berkas Excel rekap nilai resmi SDIT Al-Farih (kepatuhan D-65).
AI stand-by untuk mencatat jika ada perbaikan logika bisnis.
```

---

## 6. KATALOG KATA PERINTAH STAGE 6: INTEGRASI PENUH (END-TO-END)

### [ST6-01 s.d. ST6-04] Eksekusi Integrasi Web ke API
```text
Eksekusi Substage [ST6-xx]:
1. Rujukan Dokumen: MTADP Bab 6, 7, dan 9.
2. Tugas: Hubungkan frontend Next.js ke backend NestJS menggunakan API client adapter. Lepaskan ketergantungan mock provider secara bertahap.
3. Batasan Mutlak: Tangani seluruh kemungkinan network error (server offline, token expired, 401/403) dengan banner/toast yang ramah.
4. Bukti Uji: Tampilkan bukti alur utuh E2E berjalan mulus dari browser hingga data tersimpan di PostgreSQL. Tetapkan status STAGE 6 PASS.
```

---

## 7. KATALOG KATA PERINTAH STAGE 7: APLIKASI ANDROID SISWA (CBT CLIENT)

### Perintah Buka Branch Stage 7
```text
Inisialisasi Stage 7:
Buat branch baru "stage7/android" dari branch "main".
Siapkan proyek Android Native di "src/android" menggunakan Kotlin 1.9, Jetpack Compose, Room SQLite, dan minSdkVersion 26 (Android 8.0).
Tampilkan konfirmasi branch sebelum melangkah ke ST7-00.
```

### [ST7-00 s.d. ST7-05] Eksekusi CBT Android Siswa
```text
Eksekusi Substage [ST7-xx]:
1. Rujukan Dokumen: MTADP Bab 3, Dokumen 08 (Android & Kiosk Guard), Dokumen 09 (Room DB local_answers), dan Baseline (D-58: Login tuple tanpa password).
2. Tugas: Implementasikan [Setup Room DB / M01-M02 Auth / M03 Exam Sheet / Kiosk Lock-Task Mode / Batch Sync Worker / Release APK Signing].
3. Batasan Mutlak:
   - Jawaban wajib tersimpan detik demi detik ke Room SQLite lokal (offline-first).
   - Kiosk mode wajib native Lock-Task (blokir recent apps, tombol home, split screen).
   - Dilarang membuat timer sinkron live ke server (kepatuhan D-07).
4. Bukti Uji: Jalankan Android Unit Test dan build Release APK signed.
```

---

## 8. KATA PERINTAH GRAND SOLO PILOT (UJI MANDIRI ANDROID DI RUMAH)

```text
Status: Memasuki Grand Solo Pilot Android (Uji Coba Mandiri di Rumah).
Tugas AI: Berikan link unduhan atau lokasi berkas APK Release bertanda tangan ("app-release.apk"). Pastikan Cloudflare Tunnel / Server aktif.
Gue akan menginstal APK ini di HP pribadi dan melakukan simulasi lapangan:
1. Mengerjakan soal saat offline (mode pesawat aktif).
2. Mematikan paksa HP di tengah ujian dan menyalakannya kembali.
3. Menyalakan internet kembali dan memeriksa apakah jawaban tersinkronisasi otomatis ke server.
4. Memeriksa kenyamanan mata dan antarmuka untuk anak SDIT Al-Farih.
AI stand-by menunggu konfirmasi kelulusan Grand Pilot dari gue sebelum persiapan deployment ke komputer sekolah.
```

---

*Buku saku kata perintah ini siap dipakai kapan saja untuk memandu jalannya proyek dengan presisi sempurna.*