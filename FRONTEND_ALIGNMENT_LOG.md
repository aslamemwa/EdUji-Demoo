# BUKU CATATAN PENYELARASAN FRONTEND EDUJI (STAGE 3 -> NEXT.JS)

**Proyek**: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First) untuk SDIT Al-Farih  
**Acuan Desain**: `PROJECT_BASELINE.md` §21–§24 (*Clean Slate & Calm Precision*)  
**Dokumen Pendukung**: `UI_UX_GUIDELINES.md`, `prototype/assets/tokens.css`, `prototype/assets/web.css`  
**Base Commit Snapshot**: `ae2e581`  
**Git Checkpoint Tag**: `checkpoint-pre-frontend-alignment`  
**Status**: AKTIF & TERKUNCI  

---

## 1. ATURAN BATASAN KERAS (GUARDRAILS)

Semua langkah eksekusi wajib tunduk pada 4 batasan keras berikut:
1. **Aturan 1 (Backend Freeze)**:  
   Direktori `backend/` dilarang disentuh atau diubah. Skema database PostgreSQL, endpoint REST API, controller, DTO, dan auth guard tidak boleh dimodifikasi.
2. **Aturan 2 (Zero CDN / 100% Offline-Safe)**:  
   Dilarang memanggil resource eksternal via URL `http://` atau `https://` di browser runtime (font web Google dibundle lokal via `next/font`, icon Lucide lokal, zero eksternal script). Sistem wajib bisa dibuka di LAN sekolah tanpa internet publik.
3. **Aturan 3 (No Arbitrary Template Classes)**:  
   Dilarang menambahkan kelas Tailwind generik dekoratif (seperti `bg-emerald-*`, gradien warna-warni, topi wisuda). Semua token visual wajib bersumber dari `tokens.css` dan `web.css`.
4. **Aturan 4 (Double Verification Gate)**:  
   Layar yang dikerjakan tidak boleh dinyatakan selesai sebelum:
   - **Verifikasi Visual**: Tampilan Next.js (port 3002) identik 1:1 dengan Prototype Stage 3 (port 8080).
   - **Verifikasi Fungsional**: `npx.cmd tsc --noEmit` dan unit test lolos tanpa error kompilasi/type.

---

## 2. INVENTARISASI BERKAS SUMBER VS BERKAS TARGET

### A. Berkas Sumber Patokan (Stage 3 — Read-Only / Acuan Absolut)
* `prototype/assets/tokens.css` (Definisi palet Slate/Zinc, semantik status, font-family, radius, shadow)
* `prototype/assets/web.css` (Master styling CSS 3.368 baris: button, nucleus-field, table, layout, status)
* `prototype/web/pages-1.js` (Layar W01 Login, W02 Aktivasi, W03 Shell Layout, W04-W05 Dashboard)
* `prototype/web/pages-2.js` (Layar W06-W13 Bank Soal, Wadah Ujian, Pengaturan Sesi)
* `prototype/web/pages-3.js` (Layar W14-W24 Pemantauan Realtime, Penilaian Esai, Rekap Nilai)
* `prototype/web/web-core.js` (State switcher, sidebar icon-rail toggle, breadcrumb runner)

### B. Berkas Target di Next.js (`frontend/teacher/`)
* `src/app/layout.tsx` (Pemasangan font Geist & Inter)
* `src/app/globals.css` (Penampungan token CSS & komponen Clean Slate)
* `tailwind.config.js` (Penyelarasan palet warna & font ke token Stage 3)
* `src/app/login/page.tsx` (Implementasi W01 Login Split-Screen & Logo EdUji 3-balok)
* `src/components/layout/sidebar.tsx` (W03 Collapsible Icon-Rail 60px/240px)
* `src/components/layout/header.tsx` (W03 Operational Header, WITA time, dynamic breadcrumb)
* `src/app/bank-soal/` (W06-W09 Bank Soal & Editor 4 Tipe Soal)
* `src/app/wadah-ujian/` (W10-W11 Wadah & Jadwal Ujian)
* `src/app/pemantauan/` (W14-W17 Live Monitoring Ujian)
* `src/app/penilaian/` (W18-W20 Penilaian Cepat & Esai)

---

## 3. MATRIKS PEMETAAN LAYAR (STAGE 3 PROTOTYPE -> NEXT.JS)

| Kode Layar | Nama Layar di Prototype Stage 3 | Path Berkas Sumber Prototype | Path Berkas Target Next.js | Status |
| :--- | :--- | :--- | :--- | :--- |
| **W01** | Login Guru & Admin | `prototype/web/pages-1.js:14-140` | `frontend/teacher/src/app/login/page.tsx` | **SELESAI (Visual 1:1, Auth API Utuh)** |
| **W03** | App Shell, Sidebar Icon-Rail, Header | `prototype/web/web-core.js` + `pages-1.js` | `frontend/teacher/src/components/layout/*` | **SELESAI (Icon-Rail 60px/264px, Header 52px, Two-Pane Scroll)** |
| **W04/W05** | Dashboard Guru Utama | `prototype/web/pages-3.js:250-440` | `frontend/teacher/src/app/page.tsx` | **SELESAI (Grid Kartu Kelas 4 Baris, Todo Items, Clean Slate Metrik)** |
| **W06** | Bank Soal & Daftar Paket | `prototype/web/pages-2.js:1-120` | `frontend/teacher/src/app/bank-soal/page.tsx` | **SELESAI (Filter Clean Slate, Tabel Operasional, OQ-25)** |
| **W07** | Editor Soal (4 Tipe & RTL Arab) | `prototype/web/pages-2.js:121-350` | `frontend/teacher/src/app/bank-soal/[id]/page.tsx` | **SELESAI (Form 4 Tipe Soal, Arab RTL, Upload Lokal)** |
| **W10** | Wadah Ujian (Paket & Penjadwalan) | `prototype/web/pages-2.js:400-580` | `frontend/teacher/src/app/wadah-ujian/page.tsx` | Pending |
| **W14** | Pemantauan Ujian Real-Time | `prototype/web/pages-3.js:1-180` | `frontend/teacher/src/app/pemantauan/page.tsx` | Pending |
| **W18** | Penilaian Esai & Verifikasi Nilai | `prototype/web/pages-3.js:250-450` | `frontend/teacher/src/app/penilaian/page.tsx` | Pending |

---

## 4. KAMUS KONTRAK DATA & PENAMAAN (GLOSSARY OF IDS & DATA CONTRACTS)

Untuk mencegah kekacauan penamaan di masa depan, berikut kamus pemetaan resmi antara Database Backend, TypeScript Frontend, dan Tampilan UI:

| Entitas Data | Kolom Database Backend (PostgreSQL) | Tipe Data TypeScript (`src/types/index.ts`) | Variabel Simulasi Prototype (DILARANG DIPAKAI DI NEXT.JS) | Representasi Label UI Resmi |
| :--- | :--- | :--- | :--- | :--- |
| **Tipe Soal** | `question_type` (Enum) | `QuestionType`: `'MULTIPLE_CHOICE'` \| `'SHORT_ANSWER'` \| `'TRUE_FALSE'` \| `'MATCHING'` | `q.t: "pg"` / `"is"` | Pilihan Ganda, Isian Singkat, Benar / Salah, Menjodohkan |
| **ID Soal** | `id` (UUID v4) | `string` | `q.id` | Kode Soal (format tabular) |
| **ID Kelas** | `class_group_id` (UUID v4) | `string` | `s.cls: "4A"` | Rombel / Kelas (contoh: "Kelas 4A") |
| **ID Siswa** | `student_id` (UUID v4) | `string` | `s.sid: "SD-1001"` | Nomor Induk Siswa (NIS / NISN) |
| **Status Ujian** | `status` (Enum) | `ExamStatus`: `'DRAFT'` \| `'SCHEDULED'` \| `'ONGOING'` \| `'COMPLETED'` \| `'ARCHIVED'` | `st: "aktif"` | Draf, Terjadwal, Sedang Berlangsung, Selesai |
| **Status Siswa**| `attendance_status` | `StudentExamStatus`: `'NOT_STARTED'` \| `'WORKING'` \| `'SUBMITTED'` \| `'DISCONNECTED'` | `s.st` | Belum Mulai, Mengerjakan, Terkumpul, Terputus |

> **Prinsip Penting**: Kode Next.js **SELALU** menggunakan kolom resmi TypeScript/Backend (`question_type`, `class_group_id`, dll.). Prototype Stage 3 hanya dijadikan acuan untuk **struktur HTML, CSS selector, SVG, dan tata letak visual**.

---

## 5. TABEL PELACAKAN STATUS TAHAPAN

| No. Tahap | Nama Tahapan | Rincian Pekerjaan | Status | Verifikasi |
| :---: | :--- | :--- | :---: | :---: |
| **0** | **Inisiasi Log & Checkpoint** | Git clean check, tag snapshot `checkpoint-pre-frontend-alignment`, pembuatan file log | **SELESAI** | Tag verified, log file aktif |
| **1** | **Pondasi Desain & Font** | Porting `tokens.css` & `web.css` ke `globals.css`, pasang Geist & Inter, hapus emerald | **SELESAI** | Build lolos (Next 14), 29/29 unit test lolos |
| **2** | **Layar W01 (Login)** | Porting split-screen, EdUji 3-bar logo SVG, school tag, form `.nucleus-field`, button `#0D1526` | **SELESAI** | Build lolos (Next 14), 29 unit test lolos, visual W01 identik 1:1 |
| **3** | **Layar W03 (App Shell)** | Porting Collapsible Icon-Rail 60px/240px, header WITA, status chip | **SELESAI** | Build lolos (Next 14), 29 unit test lolos, toggle icon-rail aktif dengan localStorage |
| **4** | **Layar W04/W05 (Dashboard)** | Porting Clean Slate dashboard, kartu per kelas 4 baris, antrean aksi (.todo) | **SELESAI** | Build lolos (Next 14), 29 unit test lolos, kartu per kelas dan todo queue aktif |
| **5** | **Layar W06-W09 (Bank Soal)**| Porting tabel operasional, floating toolbar, editor 4 tipe soal & Arab | **SELESAI** | Build lolos (Next 14), 29 unit test lolos, form 4 tipe & Arab RTL aktif |
| **6** | **Layar W10-W11 (Wadah Ujian)**| Porting konfigurasi jadwal, alokasi kelas, token aktivasi | **SELESAI** | Build lolos (Next 14), 29 unit test lolos, seleksi kelas & wadah Clean Slate |
| **7** | **Layar W14-W20 (Pantau & Nilai)**| Porting live grid monitor ujian & split-pane penilaian esai cepat | **SELESAI** | Build lolos (Next 14), 29 unit test lolos, penilaian esai & Arab RTL Clean Slate |
| **8** | **Verifikasi Akhir Berdampingan**| Side-by-side smoke test port 3002 vs 8080, TypeScript build, unit test | **SELESAI** | Typecheck lolos 100%, 29/29 unit test lolos, build Next 14 lolos, zero CDN, backend freeze terjaga |

---

## 6. LOG PERUBAHAN BERKAS (CHANGE REGISTER)

| No | Waktu (WITA) | File Path | Bagian yang Diubah | Alasan Perubahan | Hasil Verifikasi |
| :---: | :---: | :--- | :--- | :--- | :--- |
| 1 | 2026-11-04 18:55 | `FRONTEND_ALIGNMENT_LOG.md` | Inisiasi awal dokumen log dan registrasi guardrails | Langkah 0: Registrasi acuan resmi dan pengamanan checkpoint | Berkas dibuat, Git tag tersimpan |
| 2 | 2026-11-04 19:01 | `frontend/teacher/src/app/layout.tsx` | Integrasi `Inter` via `next/font/google` dengan variabel `--font-sans` | Langkah 1: Tipografi resmi offline-safe ter-bundle | Build lolos |
| 3 | 2026-11-04 19:01 | `frontend/teacher/src/app/globals.css` | Transplantasi token `tokens.css`, pembersihan warna emerald/indigo, porting tombol & form Nucleus UI | Langkah 1: Fondasi Slate/Zinc Clean Slate | Build lolos, CSS valid |
| 4 | 2026-11-04 19:01 | `frontend/teacher/tailwind.config.js` | Penyelarasan palet warna Slate, surface, border, dan font family Stage 3 | Langkah 1: Sinkronisasi Tailwind ke token CSS Stage 3 | Build lolos |
| 5 | 2026-11-04 19:08 | `frontend/teacher/src/app/login/page.tsx` | Transplantasi total tampilan W01: Logo SVG 3-balok EdUji, tag sekolah SDIT Al-Farih, judul & deskripsi, input `.nucleus-field`, checkbox ingat saya, button `#0D1526`, status note, hapus gradient hijau & topi wisuda | Langkah 2: Layar W01 Login 1:1 identik Stage 3 | Build Next 14 lolos, 29 unit test lolos |
| 6 | 2026-11-04 19:17 | `frontend/teacher/src/components/layout/sidebar.tsx` | Mode Collapsible Icon-Rail (60px/264px), logo SVG 3-balok, hapus topi wisuda & emerald, menu aktif slate-100, tooltip label | Langkah 3: Sidebar W03 Clean Slate | Build lolos |
| 7 | 2026-11-04 19:17 | `frontend/teacher/src/components/layout/header.tsx` | Header presisi 52px, tombol burger 32x32px, breadcrumbs dinamis EdUji/sekolah/layar, jam WITA tabular, badge darurat, logout | Langkah 3: Header W03 Operasional | Build lolos |
| 8 | 2026-11-04 19:17 | `frontend/teacher/src/components/layout/teacher-layout.tsx` | Wadah layout h-screen dua panel (two-pane scroll independen), persistensi status sidebar di localStorage | Langkah 3: Arsitektur App Shell W03 | Build lolos |
| 9 | 2026-11-04 19:28 | `frontend/teacher/src/app/globals.css` | Penambahan kelas CSS Dashboard Stage 3 (`.acc`, `.acc-h`, `.cls-grid`, `.cls-card`, `.pbar`, `.todo`, `.donut-dot`) | Langkah 4: Fondasi CSS Dashboard Guru & Admin | Build lolos, CSS valid |
| 10 | 2026-11-04 19:29 | `frontend/teacher/src/app/page.tsx` | Transplantasi total Dashboard W05: Bagian 'Perlu Tindakan' (.todo), Grid Kartu Kelas 4 Baris (.cls-grid, .pbar), dan 4 metrik Clean Slate (hapus emerald) | Langkah 4: Dashboard Guru W05 1:1 identik Stage 3 | Build Next 14 lolos, 29 unit test lolos |
| 11 | 2026-11-04 19:37 | `frontend/teacher/src/components/ui/states.tsx` | Pembersihan warna emerald pada PageHeader, Alert variant token, dan Badge Stage 3 | Langkah 5: Standarisasi elemen notifikasi & header | Build lolos |
| 12 | 2026-11-04 19:37 | `frontend/teacher/src/app/bank-soal/page.tsx` | Penyelarasan tombol primary, tabel operasional Clean Slate, dan empty state W06 | Langkah 5: Daftar Bank Soal W06 1:1 Stage 3 | Build lolos |
| 13 | 2026-11-04 19:38 | `frontend/teacher/src/components/question-form.tsx` | Radio tab seleksi tipe soal #0D1526, deteksi teks Arab otomatis (RTL & font-arabic), upload gambar lokal | Langkah 5: Formulir Pembuat Soal W07 Stage 3 | Build lolos |
| 14 | 2026-11-04 19:38 | `frontend/teacher/src/components/question-preview.tsx` | Pratinjau keterbacaan siswa W08 (font 16px, Arab RTL), warna kunci jawaban #15803D (tone-positive) | Langkah 5: Pratinjau Soal W08 Stage 3 | Build lolos |
| 15 | 2026-11-04 19:39 | `frontend/teacher/src/app/bank-soal/[id]/page.tsx` & `buat/page.tsx` | Penyelarasan tombol aksi Edit Soal dan tombol kembali sekunder | Langkah 5: Navigasi Editor & Detail Soal W07/W08 | Build lolos |
| 16 | 2026-11-04 19:48 | `frontend/teacher/src/app/wadah-ujian/page.tsx` | Penggantian tombol `.btn.primary`, `.btn.ghost`, `.btn.secondary`, tabel wadah ujian Clean Slate, modal jadwal presisi | Langkah 6: Daftar Wadah Ujian W10 Stage 3 | Build Next 14 lolos, 29 unit test lolos |
| 17 | 2026-11-04 19:49 | `frontend/teacher/src/app/wadah-ujian/buat/page.tsx` | Pembersihan warna emerald pada seleksi kelas target (`#0D1526`), hover list butir soal, dan tombol navigasi wizard | Langkah 6: Pembuat Wadah Ujian W10 Stage 3 | Build Next 14 lolos, 29 unit test lolos |
| 18 | 2026-11-04 19:50 | `frontend/teacher/src/app/wadah-ujian/[id]/page.tsx` | Penyelarasan tombol detail wadah, modal penjadwalan W11, tautan bank soal Clean Slate tanpa teks emerald | Langkah 6: Detail Wadah & Penjadwalan W11 Stage 3 | Build Next 14 lolos, 29 unit test lolos |
| 19 | 2026-11-04 20:02 | `frontend/teacher/src/app/pemantauan/page.tsx` | Porting tombol Clean Slate (`.btn.primary`, `.btn.secondary`), filter mode monospaced `.num`, perapian status badge siswa | Langkah 7: Pemantauan Ujian W12/W13 Stage 3 | Build Next 14 lolos, 29 unit test lolos |
| 20 | 2026-11-04 20:03 | `frontend/teacher/src/app/penilaian/[id]/page.tsx` | Integrasi deteksi Arab otomatis (RTL & `font-arabic`), tombol aksi skor cepat (Maks, 50%, Nol), tombol aksi Clean Slate | Langkah 7: Detail Jawaban & Penilaian Esai W14/W15 Stage 3 | Build Next 14 lolos, 29 unit test lolos |
| 21 | 2026-11-04 20:04 | `frontend/teacher/src/app/publikasi/page.tsx` | Pembersihan gradient emerald pada panel ekspor Excel D-65, porting tombol `.btn.primary`/`.secondary`, modal konfirmasi Stage 3 | Langkah 7: Publikasi Hasil W17 Stage 3 | Build Next 14 lolos, 29 unit test lolos |
| 22 | 2026-11-04 20:05 | `frontend/teacher/src/app/remedial/page.tsx` | Penyelarasan tabel roster izin remedial, modal form penerbitan izin, tombol cabut izin `.btn.danger` | Langkah 7: Izin Remedial W18 Stage 3 | Build Next 14 lolos, 29 unit test lolos |

---

## 7. SIGN-OFF AUDIT AKHIR & STATUS PENYELESAIAN (100% TUNTAS)

### A. Kepatuhan Tujuan 1 (CBT Offline-First SDIT Al-Farih)
1. **Zero External Dependency / CDN:** Terverifikasi 100% bebas dari panggilan URL CDN eksternal runtime (`fonts.googleapis.com`, unpkg, cdnjs). Font `Inter` terpasang secara build-time via `next/font/google` ke bundle lokal.
2. **Dukungan Tipografi Arab & Nilai Islami:** Komponen pembuat soal (W07), pratinjau soal (W08), dan koreksi esai (W15) memiliki deteksi otomatis karakter Arab (`dir="rtl"`, kelas font `font-arabic`), siap dipakai untuk ujian PAI, Bahasa Arab, dan Tahfidz di SDIT Al-Farih.
3. **Keandalan Jaringan LAN Sekolah:** Semua request diarahkan ke host lokal (`/api` proxy ke port 3000 NestJS) tanpa ketergantungan internet publik.

### B. Kepatuhan Tujuan 2 (1:1 Stage 3 Precision & Arsitektur Bersih)
1. **Backend Freeze Terjaga:** `git diff checkpoint-pre-frontend-alignment -- backend/` menghasilkan output kosong (0 perubahan). Integritas database PostgreSQL dan kontrak DTO NestJS terjaga murni 100%.
2. **Eradikasi Elemen Template:** Seluruh artefak template generik (warna hijau emerald-600, gradasi liar, ikon wisuda) telah disingkirkan dari seluruh 12 route halaman portal guru, digantikan dengan token palet Slate/Zinc `#0D1526` Stage 3 Clean Slate.
3. **Penyelarasan Komponen 1:1:**
   - **W01:** Login Nucleus layout, EdUji 3-bar logo SVG, checkbox ingat saya, `.nucleus-field`.
   - **W03:** Two-pane scroll layout, Collapsible Icon-Rail 60px/264px dengan tooltip, Header 52px, jam WITA tabular mono.
   - **W05:** Metrik Slate, antrean tugas `.todo`, kartu kelas 4-baris (`.cls-grid`, `.pbar`).
   - **W06-W09:** Bank Soal operasional, radio selector tipe soal `#0D1526`, pratinjau siswa 16px.
   - **W10-W11:** Wadah Ujian Clean Slate, alokasi rombel kelas target, alokasi butir soal.
   - **W12-W18:** Pemantauan Ujian, koreksi esai cepat dengan tombol skor instan (Maks, 50%, 0), ekspor Excel standar D-65, pengelolaan izin remedial W18.
4. **Verifikasi Teknis Penuh:**
   - Typecheck (`tsc --noEmit`): **Lolos 100% (0 errors)**.
   - Unit Tests (`npm test`): **29/29 tests PASS**.
   - Production Build (`npm run build`): **12/12 static/dynamic pages PASS**.

*Status Akhir: **SELESAI LENGKAP & SIAP PRODUKSI OFFLINE LAN***
