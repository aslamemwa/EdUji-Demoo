# ROADMAP FASE DAN RINCIAN SUBSTAGE (STAGE 4 S/D 7)
**Struktur Kerja Detail, Ketergantungan, Hasil Akhir, dan Kriteria Kelulusan per Substage**  
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Tanggal Pengesahan: 5 November 2026**  
**Status: DOKUMEN OPERASIONAL TEKNIS (ROADMAP RESMI)**

---

## DAFTAR ISI
1. [Anatomi 4 Fase Internal di Setiap Substage](#1-anatomi-4-fase-internal-di-setiap-substage)
2. [Roadmap Fase Substage STAGE 4: Frontend Website Admin & Guru](#2-roadmap-fase-substage-stage-4-frontend-website-admin--guru)
3. [Roadmap Fase Substage STAGE 5: Backend & Database Management](#3-roadmap-fase-substage-stage-5-backend--database-management)
4. [Roadmap Fase Substage STAGE 6: Integrasi Penuh & Pengujian End-to-End](#4-roadmap-fase-substage-stage-6-integrasi-penuh--pengujian-end-to-end)
5. [Roadmap Fase Substage STAGE 7: Aplikasi Android Siswa (CBT Client)](#5-roadmap-fase-substage-stage-7-aplikasi-android-siswa-cbt-client)
6. [Matriks Jadwal Uji Coba Mandiri Pengguna (Independent Pilot Periods)](#6-matriks-jadwal-uji-coba-mandiri-pengguna-independent-pilot-periods)

---

## 1. ANATOMI 4 FASE INTERNAL DI SETIAP SUBSTAGE

Setiap substage (baik di Stage 4, 5, 6, maupun 7) **bukanlah satu tugas gelondongan**, melainkan wajib dipecah menjadi **4 Fase Kerja Internal**:

```mermaid
flowchart LR
    Fase1["FASE A: AUDIT & INSPEKSI\n(Cek Baseline, PRD, Prototype)"] --> Fase2["FASE B: PROPOSAL & APPROVAL\n(Kunci File & Izin Pengguna)"]
    Fase2 --> Fase3["FASE C: IMPLEMENTASI PRESISI\n(Koding Khusus Target)"]
    Fase3 --> Fase4["FASE D: VERIFIKASI & GATE PASS\n(Build, Side-by-Side, Commit)"]
```

* **Fase A (Audit & Kesiapan):** Membaca potongan HTML prototype Stage 3 yang relevan, nomor batasan `D-xx` di Baseline, dan DTO di MTADP.
* **Fase B (Proposal & Izin):** AI menyajikan template `[KONTROL SUBSTAGE]` yang merinci file apa saja yang akan dibuat. Menunggu kata **"Setuju / Lanjut"** dari pengguna. Dilarang menulis kode sebelum izin turun.
* **Fase C (Implementasi Presisi):** Koding murni pada file yang disetujui tanpa menyentuh bagian lain.
* **Fase D (Verifikasi & Kelulusan):** Uji build bebas error, uji visual *Side-by-Side* dengan prototype (untuk frontend), verifikasi field dengan *Canonical Glossary*, lalu commit resmi Git.

---

## 2. ROADMAP FASE SUBSTAGE STAGE 4: FRONTEND WEBSITE ADMIN & GURU

Fokus: Mengubah Prototype Stage 3 menjadi aplikasi Next.js 14 yang interaktif, reaktif, dan 100% identik secara visual.

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             STAGE 4 WORK BREAKDOWN                               │
├─────────┬────────────────────────────────────────────────────────┬───────────────┤
│ ID      │ Nama Substage                                          │ Target Layar  │
├─────────┼────────────────────────────────────────────────────────┼───────────────┤
│ ST4-00  │ Fondasi Proyek, Konfigurasi Tailwind & Shell Layout    │ Shell Terpadu │
│ ST4-01  │ Portal Autentikasi Bersama (Dual-Role Login)           │ Layar W01     │
│ ST4-02  │ Portal Admin Core (Dashboard, Guru, Rombel, Siswa)     │ Layar W02–W07 │
│ ST4-03  │ Portal Guru: Bank Soal & Editor Soal Multi-Tipe        │ Layar W08–W10 │
│ ST4-04  │ Portal Guru: Manajemen Jadwal Ujian & Live Monitor     │ Layar W11–W13 │
│ ST4-05  │ Portal Guru: Penilaian Esai & Rekap Nilai Excel Preview │ Layar W14–W15 │
│ ST4-06  │ Integrasi Mock Provider & Full UAT Stage 4 Gate        │ W01 s/d W21   │
└─────────┴────────────────────────────────────────────────────────┴───────────────┘
```

---

### SUBSTAGE ST4-00: Fondasi Proyek, Konfigurasi Tailwind, & Shell Layout
* **Tujuan:** Menyiapkan struktur proyek Next.js 14 bersih di `src/frontend/`, mengunci font lokal, dan mengunci variabel token Stage 3 ke Tailwind.
* **Rujukan Dokumen:** 
  * `prototype/assets/tokens.css` (Slate/Zinc, Brand `#0D1526`, Canvas `#F3F5F9`, Border `#E3E8F0`).
  * `prototype/assets/web.css` (Reset, Typography, Scrollbar, Layout utility).
  * `prototype/web/pages-1.js` (DOM struktur Shell: Header 52px, Sidebar icon-rail).
* **Fase Pengerjaan Internal:**
  * *Fase A:* Audit token warna dan ikon di `prototype/assets/`.
  * *Fase B:* Rencana pembuatan folder `src/frontend/` dengan `package.json` terkunci.
  * *Fase C:* Instalasi Next.js 14.2.15, React 18.3.1, Tailwind 3.4.14, Lucide React, font `Inter` lokal via `next/font`.
  * *Fase D:* Build test (`npm run build`) dan render kosong shell layout.
* **Output Berkas:**
  * `src/frontend/package.json` & `tailwind.config.ts`
  * `src/frontend/src/app/globals.css` (memuat token CSS Stage 3)
  * `src/frontend/src/components/layout/header.tsx` & `sidebar.tsx`
* **Kriteria Kelulusan (DoD):**
  * `npm run build` berhasil 0 error.
  * Header dan sidebar tampil dengan warna Slate `#0D1526` dan border `#E3E8F0` persis Stage 3.

---

### SUBSTAGE ST4-01: Portal Autentikasi Bersama (Layar W01)
* **Tujuan:** Membangun antarmuka login terpadu (`/login`) untuk Admin dan Guru.
* **Rujukan Dokumen:**
  * `prototype/web/pages-1.js` (Fungsi render W01: Login Box, input `#em`, input `#pw`).
  * `PROJECT_BASELINE.md` (`D-04`: Single unified login URL `/login`).
* **Fase Pengerjaan Internal:**
  * *Fase A:* Ekstraksi struktur HTML `.auth-card`, logo SDIT Al-Farih, dan elemen form dari `pages-1.js`.
  * *Fase B:* Ajukan pembuatan komponen `src/frontend/src/app/login/page.tsx`.
  * *Fase C:* Implementasi JSX dengan class Tailwind yang dipetakan ke token Stage 3, toggle intip password (ikon mata), validasi email kosong / password kosong dengan pesan merah, simulasi submit loading spinner.
  * *Fase D:* Verifikasi visual berdampingan dengan `prototype/web/index.html` (layar W01).
* **Output Berkas:**
  * `src/frontend/src/app/login/page.tsx`
  * `src/frontend/src/components/auth/login-form.tsx`
* **Kriteria Kelulusan (DoD):**
  * Tampilan W01 di browser kembar identik 100% dengan prototype Stage 3.
  * Form validasi berjalan reaktif (peringatan muncul jika field kosong).

---

### SUBSTAGE ST4-02: Portal Admin Core (Layar W02 s.d. W07)
* **Tujuan:** Membangun seluruh layar administrasi: Dashboard, Staf Guru, Kelas/Rombel, Siswa, Pengaturan Kuota, dan Log Audit.
* **Rujukan Dokumen:**
  * `prototype/web/pages-1.js` (W02 Dashboard, W03 Guru, W04 Kelas, W05 Siswa, W06 Settings, W07 Audit).
  * `PROJECT_BASELINE.md` (`D-58`: Validasi tuple siswa `(class_group_id, student_id, full_name)`).
  * `PROJECT_BASELINE.md` (`D-62`: Penghapusan siswa kondisional / soft delete).
* **Fase Pengerjaan Internal:**
  * *Fase A:* Ekstraksi markup tabel `.tbl`, badge tone status, dan modal pop-up dari `pages-1.js`.
  * *Fase B:* Ajukan daftar rute: `/admin/dashboard`, `/admin/teachers`, `/admin/classes`, `/admin/students`, `/admin/settings`, `/admin/audit`.
  * *Fase C:* Implementasi komponen tabel, filter pencarian reaktif, modal tambah/edit data, dan tombol aksi.
  * *Fase D:* Audit visual tiap halaman berdampingan dengan prototype Stage 3.
* **Output Berkas:**
  * `src/frontend/src/app/admin/dashboard/page.tsx`
  * `src/frontend/src/app/admin/teachers/page.tsx`
  * `src/frontend/src/app/admin/classes/page.tsx`
  * `src/frontend/src/app/admin/students/page.tsx`
  * `src/frontend/src/app/admin/settings/page.tsx`
  * `src/frontend/src/app/admin/audit/page.tsx`
  * `src/frontend/src/components/ui/table.tsx` & `modal.tsx`
* **Kriteria Kelulusan (DoD):**
  * Keenam layar Admin dapat dibuka tanpa error, modal pop-up berfungsi membuka dan menutup, tabel menampilkan baris data mock yang rapi.

---

### SUBSTAGE ST4-03: Portal Guru: Bank Soal & Editor Soal Multi-Tipe (Layar W08 s.d. W10)
* **Tujuan:** Membangun Dashboard Guru, Daftar Bank Soal, dan Editor Pembuat Soal 4 tipe (Pilihan Ganda, Benar/Salah, Menjodohkan, Esai).
* **Rujukan Dokumen:**
  * `prototype/web/pages-2.js` (W08 Dashboard Guru, W09 Daftar Bank Soal, W10 Editor Soal Lengkap).
  * `docs/PRD.md` (Spesifikasi 4 tipe soal dan opsi penanda kunci jawaban).
* **Fase Pengerjaan Internal:**
  * *Fase A:* Ekstraksi editor tab soal dari `pages-2.js` (input pertanyaan, daftar opsi pilihan, toggle kunci jawaban benar, bobot skor, preview kartu soal).
  * *Fase B:* Rencana pembuatan rute `/teacher/dashboard`, `/teacher/question-banks`, `/teacher/question-banks/[id]/edit`.
  * *Fase C:* Koding form interaktif multi-tipe, penambahan opsi pilihan secara dinamis, dan live preview soal di panel samping.
  * *Fase D:* Pengujian perubahan tipe soal (saat guru ganti tipe ke Benar/Salah atau Menjodohkan, form menyesuaikan seketika).
* **Output Berkas:**
  * `src/frontend/src/app/teacher/dashboard/page.tsx`
  * `src/frontend/src/app/teacher/question-banks/page.tsx`
  * `src/frontend/src/app/teacher/question-banks/[id]/edit/page.tsx`
  * `src/frontend/src/components/question-editor/question-form.tsx`
* **Kriteria Kelulusan (DoD):**
  * Guru dapat menginput teks soal, menambah opsi, memilih kunci jawaban, dan melihat preview kartu soal dengan layout persis prototype Stage 3.

---

### SUBSTAGE ST4-04: Portal Guru: Manajemen Jadwal Ujian & Live Monitor (Layar W11 s.d. W13)
* **Tujuan:** Membangun antarmuka penjadwalan ujian dan pemantauan peserta ujian berjalan.
* **Rujukan Dokumen:**
  * `prototype/web/pages-3.js` (W11 Daftar Ujian, W12 Form Buat Ujian, W13 Live Monitor Grid).
  * `PROJECT_BASELINE.md` (`D-07`: Dilarang membuat klaim realtime timer per detik).
* **Fase Pengerjaan Internal:**
  * *Fase A:* Audit form penjadwalan (pilih rombel, durasi menit, opsi acak soal, token rilis) dan grid pemantauan peserta.
  * *Fase B:* Rencana rute `/teacher/exams`, `/teacher/exams/create`, `/teacher/exams/[id]/monitor`.
  * *Fase C:* Koding form jadwal ujian dan grid kartu siswa yang menampilkan status pengerjaan (Mengerjakan, Selesai, Terputus, Butuh Reset).
  * *Fase D:* Audit visual grid peserta ujian memastikan indikator warna status sesuai token Stage 3.
* **Output Berkas:**
  * `src/frontend/src/app/teacher/exams/page.tsx`
  * `src/frontend/src/app/teacher/exams/create/page.tsx`
  * `src/frontend/src/app/teacher/exams/[id]/monitor/page.tsx`
* **Kriteria Kelulusan (DoD):**
  * Grid live monitor menampilkan daftar peserta dengan status jelas tanpa menggunakan mekanisme timer WebSocket yang melanggar D-07.

---

### SUBSTAGE ST4-05: Portal Guru: Penilaian Esai & Rekap Nilai Excel Preview (Layar W14 s.d. W15)
* **Tujuan:** Membangun antarmuka penilaian jawaban esai secara manual dan pratinjau rekap nilai ujian.
* **Rujukan Dokumen:**
  * `prototype/web/pages-3.js` (W14 Grading Panel, W15 Rekap Nilai & Export Dialog).
  * `PROJECT_BASELINE.md` (`D-65`: Format rekapitulasi nilai Excel resmi SDIT Al-Farih).
* **Fase Pengerjaan Internal:**
  * *Fase A:* Ekstraksi panel koreksi esai (tampilan jawaban siswa vs pedoman penskoran guru) dan tabel rekapitulasi.
  * *Fase B:* Rencana rute `/teacher/exams/[id]/grading` dan `/teacher/exams/[id]/results`.
  * *Fase C:* Koding input skor manual guru, kalkulasi otomatis nilai akhir di antarmuka, dan dialog tombol unduh Excel.
  * *Fase D:* Uji perhitungan total skor dan responsivitas tabel rekap nilai.
* **Output Berkas:**
  * `src/frontend/src/app/teacher/exams/[id]/grading/page.tsx`
  * `src/frontend/src/app/teacher/exams/[id]/results/page.tsx`
  * `src/frontend/src/components/grading/grading-card.tsx`
* **Kriteria Kelulusan (DoD):**
  * Guru dapat menginput nilai esai dengan lancar dan melihat pratinjau tabel rekap nilai lengkap dengan nilai akhir terhitung.

---

### SUBSTAGE ST4-06: Mock Data Provider & Full UAT Stage 4 Gate
* **Tujuan:** Menghubungkan seluruh 21 layar ke dalam *Mock Data Store* terpusat sehingga aplikasi web dapat diuji alur lengkapnya dari login sampai rekap nilai secara mandiri.
* **Fase Pengerjaan Internal:**
  * *Fase A:* Pembuatan mock data generator (data guru, siswa, bank soal demo, jadwal ujian demo).
  * *Fase B:* Pemasangan mock provider pada seluruh komponen halaman.
  * *Fase C:* Uji simulasi alur menyeluruh di browser.
  * *Fase D:* Audit Side-by-Side 21 layar berdampingan dengan `prototype/web/index.html`.
* **Output Berkas:**
  * `src/frontend/src/mocks/mock-data.ts` & `mock-service.ts`
  * `Persiapan Pengulangan/BUKTI_AUDIT_STAGE_4_PASS.md`
* **Kriteria Kelulusan (DoD):**
  * Seluruh 21 layar lolos uji visual 100% identik dengan prototype Stage 3.
  * Status: **STAGE 4 PASS**. Siap lanjut ke Jeda Uji Coba Mandiri 1.

---

## 3. ROADMAP FASE SUBSTAGE STAGE 5: BACKEND & DATABASE MANAGEMENT

Fokus: Membangun server NestJS 11, skema DDL 18 tabel PostgreSQL 16 ACID, autentikasi dual-token JWT, aturan bisnis ujian, dan service rekap Excel.

* **ST5-00: Inisialisasi NestJS, DDL 18 Tabel Relasional, & Admin Seeder**
  * *Target:* Setup `src/backend/`, DDL 18 tabel PostgreSQL, skrip `npm run init-admin` (D-57).
  * *DoD:* Seluruh tabel terbuat di Postgres dengan tipe data Canonical Glossary dan relasi foreign key valid.
* **ST5-01: Auth Module & RBAC Security Guard**
  * *Target:* Endpoint `/api/auth/login`, `/api/auth/refresh`, JWT dual-token, proteksi rute Admin & Guru.
  * *DoD:* Login menghasilkan Access Token & Refresh Token HttpOnly; role guard menolak akses ilegal.
* **ST5-02: Master Data Management APIs**
  * *Target:* CRUD Guru, Rombel, Siswa dengan validasi tuple `(class_group_id, student_id, full_name)` (D-58), soft delete siswa (D-62), audit logging.
  * *DoD:* Semua endpoint master data lulus uji integration test Jest.
* **ST5-03: Question Bank & Media Management Service**
  * *Target:* CRUD Bank Soal, butir soal 4 tipe, kompresi gambar soal WebP lokal / Cloudflare R2 (zero-egress).
  * *DoD:* Soal tersimpan dalam format terstruktur, gambar soal otomatis terkompresi < 80 KB.
* **ST5-04: Exam Lifecycle & Auto-Scoring Engine**
  * *Target:* Lifecycle status ujian (Draft ➔ Published ➔ Active ➔ Closed), mesin kalkulasi nilai otomatis PG, BS, dan Kompleks.
  * *DoD:* Ujian tertutup otomatis saat waktu habis, nilai otomatis terkalkulasi tanpa error.
* **ST5-05: ExcelJS Reporting Service & Concurrency Load Test (k6)**
  * *Target:* Generator file Excel rekapitulasi nilai SDIT Al-Farih (D-65) dan uji beban k6 (300 virtual users sync serentak).
  * *DoD:* Berkas Excel ter-generate sesuai template resmi; server tahan 300 VU serentak dengan error rate 0%. Status: **STAGE 5 PASS**.

---

## 4. ROADMAP FASE SUBSTAGE STAGE 6: INTEGRASI PENUH & PENGUJIAN END-TO-END

Fokus: Mengganti Mock Data Provider di Frontend Stage 4 dengan sambungan API riil ke Backend Stage 5.

* **ST6-01: Client API Adapter & State Binding**
  * *Target:* Mengonfigurasi Axios/Fetch client dengan interceptor token refresh otomatis, mengikat layar W01–W15 ke API NestJS.
  * *DoD:* Web Admin dan Guru menampilkan dan menyimpan data nyata dari PostgreSQL.
* **ST6-02: End-to-End Workflow Testing**
  * *Target:* Uji alur utuh: Admin buat siswa ➔ Guru buat bank soal ➔ Guru jadwalkan ujian ➔ Guru input nilai esai ➔ Guru unduh rekap Excel.
  * *DoD:* Alur dari W01 sampai W15 berjalan mulus tanpa data mock yang tersisa.
* **ST6-03: Network Resilience & Error Handling Verification**
  * *Target:* Simulasi backend mati, koneksi Wi-Fi putus di browser, token kadaluarsa.
  * *DoD:* Muncul toast/banner error yang ramah pengguna, form input tidak hilang saat gagal submit.
* **ST6-04: Stage 6 Verification & Stage Gate PASS**
  * *Target:* Audit menyeluruh performa Web + Backend di server lokal. Status: **STAGE 6 PASS**.

---

## 5. ROADMAP FASE SUBSTAGE STAGE 7: APLIKASI ANDROID SISWA (CBT CLIENT)

Fokus: Membangun aplikasi Android native Kotlin (Jetpack Compose + Room DB) dengan Kiosk Lock-Task Mode untuk pengerjaan soal di HP/tablet siswa.

* **ST7-00: Inisialisasi Project Android, Compose UI, & Room SQLite**
  * *Target:* Setup `src/android/` (minSdk 26 Android 8.0), tabel Room `local_answers`, Retrofit client.
  * *DoD:* Proyek ter-build sukses, database Room SQLite lokal teruji ACID.
* **ST7-01: Auth Siswa & Discovery Jadwal Ujian (Layar M01 & M02)**
  * *Target:* Layar input tuple identitas siswa tanpa password (D-58), kartu daftar ujian aktif.
  * *DoD:* Siswa dapat login hanya dengan memilih kelas, memasukkan NIS/ID, dan nama lengkap.
* **ST7-02: Exam Sheet Engine & Local Storage (Layar M03)**
  * *Target:* Antarmuka lembar soal CBT (tampilan pertanyaan, opsi radio/checkbox, navigasi nomor soal, ragu-ragu).
  * *DoD:* Setiap kali opsi diklik, jawaban tersimpan detik itu juga ke Room SQLite lokal HP.
* **ST7-03: Kiosk / Lock-Task Security Engine**
  * *Target:* Lock-Task mode (menyembunyikan tombol navigasi, blokir split-screen, blokir recent apps, deteksi window focus loss).
  * *DoD:* Siswa tidak bisa keluar dari aplikasi tanpa instruksi pengawas ujian.
* **ST7-04: Offline-First Batch Sync Engine**
  * *Target:* Background worker yang menyinkronkan jawaban lokal ke backend secara *idempotent batching* tanpa membebani router Wi-Fi sekolah.
  * *DoD:* Jawaban terkirim aman saat online; jawaban tetap utuh tersimpan di HP saat Wi-Fi putus.
* **ST7-05: Sideloading Release APK Signing & Grand Solo Pilot**
  * *Target:* Build release signed APK (keystore resmi), distribusi sideloading APK via link web lokal atau USB (hemat biaya Google Play $25).
  * *DoD:* APK terpasang di perangkat nyata, lulus Grand Solo Pilot di rumah. Status: **STAGE 7 PASS FINAL**.

---

## 6. MATRIKS JADWAL UJI COBA MANDIRI PENGGUNA (INDEPENDENT PILOT PERIODS)

Sebelum aplikasi dipasang di komputer sekolah SDIT Al-Farih (Environment 3), ada **3 Titik Jeda Khusus Uji Coba Mandiri** bagi pengguna di rumah:

| Titik Uji Coba | Dilakukan Setelah | Lingkungan Pengujian | Apa yang Diuji oleh Pengguna? | Kriteria Siap Lanjut |
| :--- | :--- | :--- | :--- | :--- |
| **Uji Mandiri 1: Feel & UI Web** | Selesai ST4-06 | Laptop Pribadi (Browser) | Mengklik seluruh 21 layar web, mencoba buka-tutup modal, input form bank soal, navigasi menu. | Tampilan 100% memuaskan, interaksi responsif dan nyaman. |
| **Uji Mandiri 2: Web + Database Nyata** | Selesai ST6-04 | Laptop Pribadi (Local Backend) | Menginput data guru/siswa asli, membuat soal ujian asli, menjadwalkan ujian, mengunduh file Excel rekap nilai resmi format SDIT Al-Farih. | File Excel terunduh dengan format rapi; kalkulasi nilai akurat. |
| **Uji Mandiri 3: Grand Solo Pilot Android** | Selesai ST7-05 | HP Pribadi Siswa / Pengguna (di Rumah) | Menginstal APK di HP, login sebagai siswa, mengerjakan ujian saat mode pesawat aktif, mematikan HP mendadak, menyalakan kembali, dan sinkronisasi via kuota/Wi-Fi rumah via Cloudflare Tunnel. | Jawaban detik terakhir tidak korup/hilang, Kiosk mode aman, nilai masuk ke database. |

---

*Dokumen Roadmap Fase dan Rincian Substage ini menjadi panduan jadwal kerja resmi bagi seluruh eksekusi substage EdUji.*