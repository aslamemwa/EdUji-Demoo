# MASTER TECHNICAL ARCHITECTURE & DELIVERY PLAN (MTADP)
**Dokumen Induk Arsitektur Teknis dan Rencana Pelaksanaan EdUji**  
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Versi: 1.0.0 (Master Release)**  
**Tanggal Pengesahan: 5 November 2026**  
**Status: DOKUMEN INDUK RESMI (SINGLE SOURCE OF TECHNICAL TRUTH)**

---

## DAFTAR ISI
1. [Latar Belakang & Kedudukan Dokumen](#1-latar-belakang--kedudukan-dokumen)
2. [Perbedaan & Hubungan dengan Dokumen Produk](#2-perbedaan--hubungan-dengan-dokumen-produk)
3. [Keputusan Fondasi Teknologi (Technology Stack Register)](#3-keputusan-fondasi-teknologi-technology-stack-register)
4. [Perangkat Kerja & Development Tools Register](#4-perangkat-kerja--development-tools-register)
5. [Rancangan Tiga Lingkungan Server & Pengujian (Environment Plan)](#5-rancangan-tiga-lingkungan-server--pengujian-environment-plan)
6. [Arsitektur Sistem & Alur Komunikasi Komponen](#6-arsitektur-sistem--alur-komunikasi-komponen)
7. [Standar Kesinambungan Stage 4–7 (Traceability & Contracts)](#7-standar-kesinambungan-stage-47-traceability--contracts)
8. [Standar Pengujian & Kriteria Kelulusan (Quality & Stage Gates)](#8-standar-pengujian--kriteria-kelulusan-quality--stage-gates)
9. [Peta Pelaksanaan Stage 4–7 & SOP Substage 7-Langkah](#9-peta-pelaksanaan-stage-47--sop-substage-7-langkah)
10. [Struktur Tata Kelola Dokumentasi Induk](#10-struktur-tata-kelola-dokumentasi-induk)

---

## 1. LATAR BELAKANG & KEDUDUKAN DOKUMEN

Kegagalan implementasi Stage 4 sebelumnya terjadi karena tim pengembang langsung melakukan koding berdasarkan asumsi sepihak, tanpa adanya kesepakatan teknis yang mengikat antara frontend, backend, database, dan aplikasi Android. Akibatnya terjadi:
1. *Styling Drift*: Frontend Next.js mengabaikan CSS Prototype Stage 3 yang sudah disetujui, sehingga menghasilkan tampilan visual yang melenceng.
2. *Contract Mismatch*: Nama-nama kolom, tipe data, dan format respons API tidak sinkron antara backend dan antarmuka pengguna.
3. *Blind Implementation*: Tidak adanya kriteria lulus/gagal (*quality gate*) yang terukur sebelum kode di-commit.

**MTADP (Master Technical Architecture & Delivery Plan)** hadir sebagai **cetak biru teknis tertinggi** yang menjembatani dokumen kebutuhan produk (`PROJECT_BASELINE.md`, `PRD.md`, `APP_FLOW.md`) ke dalam instruksi eksekusi teknis yang presisi untuk **Stage 4 (Frontend), Stage 5 (Backend & DB), Stage 6 (Integrasi), dan Stage 7 (Android Siswa)**.

> **Prinsip Dasar:**  
> Tidak ada kode yang ditulis, tidak ada perubahan skema database, dan tidak ada endpoint API yang dirilis sebelum memenuhi spesifikasi yang tercantum di dalam MTADP ini.

---

## 2. PERBEDAAN & HUBUNGAN DENGAN DOKUMEN PRODUK

MTADP tidak menggantikan dokumen yang sudah ada, melainkan menjadi pelaksana teknisnya:

| Dokumen | Pertanyaan Inti yang Dijawab | Peran dalam Sistem |
| :--- | :--- | :--- |
| **PROJECT_BASELINE.md** | *Produk ini sebenarnya mau dibuat seperti apa?* | Menetapkan batasan mutlak produk (`D-01` s.d. `D-75`), filosofi *offline-first*, dan aturan bisnis utama SDIT Al-Farih. |
| **PRD (Product Requirements Document)** | *Fitur dan persyaratan sistemnya apa saja?* | Mendetailkan spesifikasi kebutuhan fungsional dan non-fungsional aplikasi. |
| **APP_FLOW.md** | *Bagaimana alur interaksi dan perpindahan layar pengguna?* | Mengatur alur navigasi pengguna (Guru, Admin, Siswa) dari satu layar ke layar berikutnya. |
| **MTADP (Dokumen Ini)** | *Teknologi, arsitektur, tools, server, dan cara membangunnya bagaimana?* | Mengunci arsitektur teknis, kontrak integrasi, lingkungan server, dan tata cara pembangunan. |
| **Engineering Standards** | *Aturan teknis apa yang menjaga agar semua stage konsisten?* | Mengatur konvensi koding, standar penamaan, kamus data (*data dictionary*), dan format API. |
| **Substage Execution SOP** | *Prosedur apa yang wajib dijalankan sebelum, saat, dan sesudah koding?* | Tata tertib 7 langkah kerja AI & developer untuk menjamin kualitas hasil kerja. |

---

## 3. KEPUTUSAN FONDASI TEKNOLOGI (TECHNOLOGY STACK REGISTER)

Semua teknologi dipilih berdasarkan **Target Biaya Rp0**, kemampuan PC sekolah, variasi HP siswa, dan jaminan keamanan ujian:

| Layer Aplikasi | Teknologi Terpilih | Versi Terkunci | Alasan Pemilihan & Mitigasi Risiko |
| :--- | :--- | :--- | :--- |
| **Frontend Language** | TypeScript | `v5.6.3` | Mencegah runtime error, menjamin *type safety* 100% sinkron dengan DTO backend. |
| **Frontend Framework** | Next.js (App Router) + React | `v14.2.15` / `v18.3.1` | Standar industri modern. Di PC offline sekolah diekspor sebagai file statis (`output: 'export'`) agar hemat RAM. |
| **Frontend Styling** | Tailwind CSS + Token Stage 3 | `v3.4.14` | **Zero Styling Drift**: Mengimpor utuh `tokens.css` dan `web.css` Stage 3. Class Tailwind dikunci ke variabel CSS token. |
| **Frontend Icons & Font** | Lucide React + Local Fonts | `v0.453.0` | **Zero CDN**: Seluruh font (`Inter`) dan ikon dibundle lokal, tidak bergantung pada koneksi internet luar. |
| **Backend Language & Runtime** | Node.js (LTS) + TypeScript | `v20.18.0` / `v5.6.3` | Event-driven non-blocking I/O yang sangat efisien menampung konkurensi 300 siswa serentak. |
| **Backend Framework** | NestJS (Express Engine) | `v11.0.0` | Arsitektur modular *enterprise* (Controller, Service, DTO) menjamin keteraturan kode jangka panjang. |
| **Database Management** | PostgreSQL | `v16.4` | Transaksi ACID murni menjamin tidak ada lembar jawaban yang korup atau hilang. Support JSONB untuk opsi soal fleksibel. |
| **Aplikasi Android Siswa** | Native Kotlin + Jetpack Compose | `v1.9.24` / `BOM 2024.09` | Akses native ke hardware Android untuk **Kiosk Lock-Task Mode** (anti contek, anti split-screen, blokir tombol home). |
| **Penyimpanan Lokal HP** | Room SQLite | `v2.6.1` | *Offline-First*: Seluruh jawaban siswa tersimpan detik demi detik ke storage lokal HP, aman jika koneksi Wi-Fi putus. |
| **Protokol Integrasi** | REST API (JSON) + Dual JWT | Standar HTTP/1.1 | *Stateless* dan *idempotent*. Tidak memakai WebSocket agar router Wi-Fi sekolah tidak mengalami *socket exhaustion*. |
| **Export / Reporting** | ExcelJS | `v4.4.0` | Menghasilkan berkas rekap nilai Excel resmi format SDIT Al-Farih (kepatuhan D-65). |

---

## 4. PERANGKAT KERJA & DEVELOPMENT TOOLS REGISTER

Seluruh tools pengembangan wajib menggunakan lisensi gratis/open source yang efisien:
* **IDE & Agent:** Visual Studio Code + Antigravity AI (Pair Programmer berdisiplin tinggi).
* **Version Control:** Git v2.40+ terhubung ke GitHub Repository privat ([EduExamm](https://github.com/aslamemwa/EduExamm.git)).
* **Android IDE:** Android Studio (Koala / Ladybug) + Android SDK Platform 34.
* **Database Management Tool:** DBeaver Community Edition (alat inspeksi visual skema PostgreSQL).
* **API Testing Client:** Bruno / Postman Free / cURL CLI untuk verifikasi endpoint tanpa asumsi.
* **Browser Verification:** Google Chrome & Microsoft Edge DevTools (responsif 1366×768 dan 1920×1080).
* **Load Testing Engine:** k6 CLI (skrip simulasi 300 siswa serentak mengirimkan jawaban).

---

## 5. RANCANGAN TIGA LINGKUNGAN SERVER & PENGUJIAN (ENVIRONMENT PLAN)

Sistem EdUji dirancang untuk beroperasi pada 3 lingkungan yang berbeda:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        TIGA LINGKUNGAN KERJA EDUJI                          │
├──────────────────────────┬──────────────────────────┬───────────────────────┤
│ 1. LOCAL DEVELOPMENT     │ 2. INDEPENDENT TESTING   │ 3. SCHOOL PRODUCTION  │
├──────────────────────────┼──────────────────────────┼───────────────────────┤
│ • Laptop/PC Pengembang   │ • Uji Mandiri Tanpa      │ • PC/Laptop Server di │
│ • Port 3000 & 4000       │   Komputer Sekolah       │   Lab SDIT Al-Farih   │
│ • Database Lokal         │ • Web di Vercel (Rp0)    │ • Jaringan LAN/Wi-Fi  │
│ • Fitur & Unit Test      │ • Backend Cloud/Tunnel   │   Sekolah (No Net)    │
│                          │ • Sideload APK ke HP     │ • IP Statis Lokal     │
│                          │ • Verifikasi Mandiri     │ • Ujian 300 Siswa     │
└──────────────────────────┴──────────────────────────┴───────────────────────┘
```

1. **Environment 1: Local Development**
   * Lokasi: Mesin lokal pengembang.
   * Fungsi: Pembuatan komponen UI, pembuatan endpoint NestJS, migrasi skema tabel, dan penulisan unit test.
2. **Environment 2: Independent Testing / Pilot (Uji Mandiri)**
   * Lokasi: Lingkungan cloud gratis / hybrid tunnel.
   * Fungsi: Menguji coba aplikasi Android di perangkat nyata secara mandiri tanpa harus pergi ke sekolah.
   * Infrastruktur Rp0: Vercel (Frontend Web), Cloudflare Tunnel / Supabase Free (Backend & DB), Cloudflare R2 (Media Soal).
3. **Environment 3: School Production (Lingkungan Nyata Sekolah)**
   * Lokasi: Komputer server sekolah SDIT Al-Farih terhubung ke Access Point Wi-Fi lokal.
   * Karakteristik: **100% Offline (Zero Internet Dependency)**. Seluruh backend, frontend statis, dan database berjalan lokal di IP LAN sekolah (misal: `192.168.1.100:4000`).

---

## 6. ARSITEKTUR SISTEM & ALUR KOMUNIKASI KOMPONEN

```
  [ PORTAL WEB ADMIN & GURU ]                 [ APLIKASI ANDROID SISWA ]
   (Next.js 14 / TypeScript)                   (Native Kotlin + Compose)
   - 21 Layar Sesuai Stage 3                   - Kiosk Mode (Lock-Task)
   - Manajemen Soal & Peserta                  - Room SQLite (local_answers)
   - Live Monitor & Rekap Excel                - Layar Pengerjaan Soal (M01-M05)
               │                                           │
               │ REST API (JSON)                           │ REST API (Batch Sync)
               │ Auth: Bearer JWT                          │ Auth: Student Device Token
               ▼                                           ▼
  ┌─────────────────────────────────────────────────────────────────────────┐
  │                        BACKEND SERVER (NestJS)                          │
  │  - Auth Guard & RBAC (Admin, Guru)                                      │
  │  - Exam Lifecycle Engine (Draft, Published, Active, Closed, Archived)   │
  │  - Answer Batch Ingestion & Idempotent Conflict Resolver                │
  │  - Auto-Scoring Engine (Pilihan Ganda, Benar/Salah, Kompleks)           │
  │  - Excel Generator Service (ExcelJS)                                    │
  └────────────────────┬───────────────────────────────┬────────────────────┘
                       │                               │
                       ▼                               ▼
            [ POSTGRESQL 16 ACID ]          [ STORAGE LOKAL / R2 ]
            - 18 Tabel Relasional           - Gambar butir soal (WebP)
            - Log Audit & Hasil Nilai       - File Backup Database .sql
```

### Aturan Komunikasi & Sinkronisasi:
1. **Idempotent Submission:** Pengiriman jawaban dari Android menggunakan penanda unik `(attempt_id, question_id, local_mutation_seq)`. Jika paket jawaban terkirim dua kali karena sinyal tidak stabil, server menolak duplikasi tanpa menimbulkan error.
2. **No Realtime Timer Claims (Kepatuhan D-07):** Server tidak memaksakan sinkronisasi timer per detik via WebSocket. Durasi ujian dihitung berdasarkan selisih waktu lokal perangkat yang diverifikasi dengan waktu mulai/selesai resmi di server.
3. **Bandwidth Optimization:** Paket sinkronisasi jawaban berupa JSON berukuran sangat kecil (< 5 KB per batch), menjamin Wi-Fi sekolah tidak mengalami *congestion* (macet jaringan).

---

## 7. STANDAR KESINAMBUNGAN STAGE 4–7 (TRACEABILITY & CONTRACTS)

Untuk menjamin tidak ada perbedaan istilah, tipe data, atau perilaku antarmuka:

### A. Canonical Glossary (Kamus Istilah Resmi)
Semua layer (Database, Backend, Frontend, Android) **wajib menggunakan nama atribut berikut secara mutlak**:
* `exam_id` : UUID Primary Key sesi ujian.
* `question_id` : UUID Primary Key butir soal.
* `student_id` : `VARCHAR(50)` Pengenal unik siswa (NIS/NISN).
* `class_group_id` : UUID ID rombongan belajar / kelas.
* `attempt_id` : UUID sesi pengerjaan ujian siswa.
* `answer_value` : `TEXT` Nilai jawaban siswa (disimpan seragam dalam teks/JSON string).
* `base_revision` : `INTEGER` Versi revisi soal saat diunduh.
* `local_mutation_seq` : `INTEGER` Nomor urut mutasi jawaban di Room DB lokal.
* `client_recorded_at` : `TIMESTAMP` Waktu pencatatan jawaban di perangkat siswa.
* `arrival_status` : Status kedatangan jawaban di server (`ACCEPTED`, `REVISE_REQUIRED`, `DUPLICATE`).

### B. Screen & Component Registry (W01–W21)
Seluruh 21 layar web pada Stage 4 wajib mereplikasi struktur DOM dan class CSS dari file prototype:
* `W01`: Halaman Login Bersama (`/login`)
* `W02`: Dashboard Admin (`/admin/dashboard`)
* `W03`: Manajemen Guru (`/admin/teachers`)
* `W04`: Manajemen Kelas & Rombel (`/admin/classes`)
* `W05`: Manajemen Siswa (`/admin/students`)
* `W06`: Pengaturan Sistem & Kuota (`/admin/settings`)
* `W07`: Log Audit & Keamanan (`/admin/audit`)
* `W08`: Dashboard Guru (`/teacher/dashboard`)
* `W09`: Bank Soal Guru (`/teacher/question-banks`)
* `W10`: Editor Soal Multi-Tipe (`/teacher/question-banks/[id]/edit`)
* `W11`: Manajemen Jadwal Ujian (`/teacher/exams`)
* `W12`: Pembuat Jadwal Ujian Baru (`/teacher/exams/create`)
* `W13`: Monitor Ujian Berjalan (`/teacher/exams/[id]/monitor`)
* `W14`: Panel Penilaian Esai Manual (`/teacher/exams/[id]/grading`)
* `W15`: Rekap Nilai & Ekspor Excel (`/teacher/exams/[id]/results`)
* `W16–W21`: Modal Konfirmasi, Dialog Import/Export, dan Panel Bantuan.

---

## 8. STANDAR PENGUJIAN & KRITERIA KELULUSAN (QUALITY & STAGE GATES)

Setiap substage wajib melewati pintu evaluasi (*Stage Gate*) dengan kriteria berbasis bukti empiris:

### A. Kriteria Evaluasi Gate
* **PASS (Lolos):**
  1. Build frontend/backend lolos kompilasi tanpa error TypeScript (`npm run build`).
  2. Seluruh unit test dan integration test menghasilkan output hijau (*All Passed*).
  3. Tampilan visual frontend Next.js lolos uji **Side-by-Side** berdampingan dengan `prototype/web/index.html` (zero visual drift).
* **FAIL (Gagal):**
  1. Terdapat error kompilasi atau peringatan type-check yang diabaikan (`any` tidak berizin).
  2. Desain visual melenceng dari prototype Stage 3 (warna tombol, padding, ukuran font, atau layout berbeda).
  3. Terjadi inkonsistensi nama field dengan *Canonical Glossary*.
* **BLOCKED (Tertahan):**
  1. Substage terhenti karena dependensi sebelumnya belum berstatus PASS.
  2. Terdapat kebutuhan bisnis baru yang belum tercantum di `PROJECT_BASELINE.md`.

---

## 9. PETA PELAKSANAAN STAGE 4–7 & SOP SUBSTAGE 7-LANGKAH

### A. Pembagian Fokus Stage
* **Stage 4: Frontend Website Admin & Guru**
  * Salin struktur HTML dan aset visual `tokens.css` + `web.css` Stage 3 ke Next.js 14.
  * Bangun state interaktif, validasi formulir, dan mock service berbasis kontrak API.
* **Stage 5: Backend & Database Management**
  * Eksekusi DDL PostgreSQL 18 tabel relasional.
  * Bangun modul NestJS, autentikasi JWT dual-token, RBAC, dan logika penilaian otomatis.
* **Stage 6: Integrasi Penuh & Pengujian End-to-End**
  * Sambungkan frontend Stage 4 ke backend Stage 5.
  * Uji alur lengkap: buat soal -> jadwalkan ujian -> pantau ujian -> kalkulasi nilai -> ekspor Excel.
* **Stage 7: Aplikasi Android Siswa (CBT Client)**
  * Bangun aplikasi Android native Kotlin dengan Jetpack Compose.
  * Terapkan Kiosk Lock-Task Mode, database Room SQLite, dan batch sync ke backend.

### B. Prosedur Wajib Setiap Substage (7 Langkah Disiplin)
1. **Inspection:** Memeriksa kesesuaian Baseline, PRD, AppFlow, dan Prototype sebelum koding.
2. **Planning:** Menyusun daftar perubahan file dan batasan ruang lingkup yang diajukan ke pengguna.
3. **Review & Approval:** Menunggu persetujuan resmi dari pengguna sebelum memodifikasi berkas kode.
4. **Implementation:** Melakukan koding secara terbatas hanya pada modul yang disetujui.
5. **Testing & Evidence:** Menjalankan test runner dan mencatat bukti empiris keberhasilan.
6. **Independent Audit:** Memeriksa kembali kepatuhan kode terhadap MTADP dan standar teknis.
7. **Stage Gate:** Menetapkan status akhir (PASS/FAIL/BLOCKED) dan membuat catatan commit Git yang terverifikasi.

---

## 10. STRUKTUR TATA KELOLA DOKUMENTASI INDUK

Untuk menjaga kerapian jangka panjang, repositori EdUji dikelola dengan hierarki dokumentasi terpadu:

```
EduExamm/
├── PROJECT_BASELINE.md             # Baseline Absolut Produk (D-01 s.d. D-75)
├── docs/                           # Dokumentasi Fungsional & Desain
│   ├── PRD.md                      # Product Requirements Document
│   ├── APP_FLOW.md                 # Alur Pengguna & Navigasi Layar
│   └── DECISION_LOG.md             # Log Keputusan Produk Historis
│
├── Persiapan Pengulangan/          # MASTER TECHNICAL DOCUMENTATION (MTADP)
│   ├── MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md  # [DOKUMEN INI]
│   ├── 02_FONDASI_TECH_STACK_DAN_VERSI_TERKUNCI.md
│   ├── 03_FONDASI_TOOLS_PENGEMBANGAN.md
│   ├── 04_INFRASTRUKTUR_HOSTING_DAN_DOMAIN.md
│   ├── 05_INFRASTRUKTUR_BACKEND_DAN_API.md
│   ├── 06_INFRASTRUKTUR_DATABASE_DAN_PENYIMPANAN.md
│   ├── 07_INFRASTRUKTUR_SERVER_DAN_LINGKUNGAN_UJI.md
│   ├── 08_PEMBUATAN_DAN_DISTRIBUSI_ANDROID.md
│   ├── 09_INTEGRASI_KONTRAK_DAN_SINKRONISASI.md
│   ├── 10_KEAMANAN_DAN_OPERASIONAL.md
│   ├── 11_STANDAR_TEKNIS_DAN_DOKUMENTASI.md
│   ├── 12_PELAKSANAAN_SOP_DAN_STAGE_GATE.md
│   └── 13_HAL_TAMBAHAN_KONSULTAN_DAN_STRATEGI_BISNIS.md
│
├── prototype/                      # GOLDEN VISUAL SOURCE (TERKUNCI)
│   ├── assets/ (tokens.css, web.css)
│   └── web/ (index.html, pages-1.js, pages-2.js, pages-3.js)
│
└── src/                            # IMPLEMENTASI APLIKASI
    ├── frontend/                   # Target Stage 4
    ├── backend/                    # Target Stage 5
    └── android/                    # Target Stage 7
```

---

*Dokumen MTADP ini dinyatakan sah dan berlaku sebagai pedoman mutlak seluruh pelaksanaan rekonstruksi EdUji mulai dari Stage 4 hingga selesai.*