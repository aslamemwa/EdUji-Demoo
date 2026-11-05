# PROSEDUR AUDIT DAN CHECKLIST VERIFIKASI PER SUBSTAGE
**Protokol Audit Independen, Standar Bukti Empiris, dan Lembar Verifikasi Kelulusan (Stage 4 s/d 7)**  
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Tanggal Pengesahan: 5 November 2026**  
**Status: STANDAR VERIFIKASI RESMI (QUALITY GATE AUDIT PROTOCOL)**

---

## DAFTAR ISI
1. [Kerangka Kerja & 4 Dimensi Audit Substage](#1-kerangka-kerja--4-dimensi-audit-substage)
2. [Format Baku Laporan Audit (Substage Audit Card)](#2-format-baku-laporan-audit-substage-audit-card)
3. [Checklist Audit Spesifik STAGE 4: Frontend Website Admin & Guru](#3-checklist-audit-spesifik-stage-4-frontend-website-admin--guru)
4. [Checklist Audit Spesifik STAGE 5: Backend & Database Management](#4-checklist-audit-spesifik-stage-5-backend--database-management)
5. [Checklist Audit Spesifik STAGE 6: Integrasi Penuh & End-to-End](#5-checklist-audit-spesifik-stage-6-integrasi-penuh--end-to-end)
6. [Checklist Audit Spesifik STAGE 7: Aplikasi Android Siswa](#6-checklist-audit-spesifik-stage-7-aplikasi-android-siswa)
7. [Prosedur Eskalasi jika Audit Berstatus FAIL atau BLOCKED](#7-prosedur-eskalasi-jika-audit-berstatus-fail-atau-blocked)

---

## 1. KERANGKA KERJA & 4 DIMENSI AUDIT SUBSTAGE

Setiap substage yang diajukan oleh AI wajib diaudit melalui **4 Dimensi Pengujian Empiris**:

```mermaid
flowchart TD
    subgraph 4 Dimensi Audit Wajib
        D1["Dimensi 1: Kepatuhan Dokumen Produk\n(Baseline D-01..D-75, PRD, AppFlow)"]
        D2["Dimensi 2: Kesetiaan Visual 100%\n(Side-by-Side dengan Prototype Stage 3)"]
        D3["Dimensi 3: Integritas Kontrak & Data\n(Canonical Glossary, DTO, Database)"]
        D4["Dimensi 4: Kualitas Teknis & Build\n(Kompilasi 0 Error, Lint 0, Zero CDN)"]
    end
    D1 --> Gate["STAGE GATE DECISION\n(PASS / FAIL / BLOCKED)"]
    D2 --> Gate
    D3 --> Gate
    D4 --> Gate
```

1. **Dimensi 1: Kepatuhan Dokumen Produk (Product Compliance):**  
   Memastikan fitur tidak melanggar batasan `PROJECT_BASELINE.md` (misal: dilarang ada realtime timer D-07, login tuple siswa tanpa password D-58, format rekap Excel D-65).
2. **Dimensi 2: Kesetiaan Visual 100% (Visual Fidelity & Anti-Drift):**  
   Membandingkan hasil koding Next.js berdampingan (*side-by-side*) dengan [prototype/web/index.html](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/index.html). Seluruh warna, padding, border, dan font wajib identik.
3. **Dimensi 3: Integritas Kontrak & Data (Data Contract Integrity):**  
   Nama field dan tipe data wajib mematuhi *Canonical Glossary* MTADP (`exam_id`, `question_id`, `student_id VARCHAR(50)`, `answer_value TEXT`). Dilarang mengarang nama field baru.
4. **Dimensi 4: Kualitas Teknis & Build (Technical Rigor & Zero CDN):**  
   Kompilasi bersih (`npm run build`), tidak ada warning TypeScript yang diabaikan, dan seluruh font/ikon di-bundle lokal (tanpa dependensi internet luar).

---

## 2. FORMAT BAKU LAPORAN AUDIT (SUBSTAGE AUDIT CARD)

Pada **Langkah 6 (Independent Audit)** sebelum penetapan kelulusan, AI wajib menyajikan laporan audit dengan format standar berikut:

```markdown
### [LAPORAN AUDIT SUBSTAGE: <ID_SUBSTAGE>]
- Tanggal & Waktu: <YYYY-MM-DD HH:MM WITA>
- Branch Git: <Nama Branch>
- File yang Diubah: <Daftar file>

| No | Parameter Pemeriksaan | Target Standar | Hasil Aktual | Status |
|:--:|:----------------------|:---------------|:-------------|:------:|
| 1  | Kompilasi & Build     | 0 Error, 0 Warning | Build Sukses 100% | PASS |
| 2  | Kepatuhan Visual      | Identik Stage 3 | Side-by-Side Cocok | PASS |
| 3  | Kepatuhan Baseline    | Rujukan D-xx   | Terpenuhi    | PASS |
| 4  | Integritas Field      | Canonical Glossary | Sesuai Kamus | PASS |
| 5  | Offline Independence  | Zero CDN Asset | Font/Ikon Lokal | PASS |

- Bukti Empiris: <Log terminal, cuplikan hasil build, atau perbandingan visual>
- Rekomendasi Keputusan: [PASS / FAIL / BLOCKED]
```

---

## 3. CHECKLIST AUDIT SPESIFIK STAGE 4: FRONTEND WEBSITE ADMIN & GURU

---

### [ST4-00] Audit Fondasi Proyek, Tailwind, & Shell Layout
* **Yang Wajib Diaudit:**
  1. Keberadaan `tailwind.config.ts` yang membaca CSS Variables dari `tokens.css`.
  2. File `src/frontend/src/app/globals.css` memuat palet Dark Slate `#0D1526`, Canvas `#F3F5F9`, Border `#E3E8F0`.
  3. Komponen Header (tinggi 52px) dan Sidebar Icon-Rail navigasi.
  4. Font lokal `Inter` atau `Geist` ter-bundle offline via `next/font` (Zero CDN).
* **Metode Verifikasi:** Jalankan `npm run build` di folder `src/frontend`.
* **Kriteria Lulus (Gate PASS):**
  - [ ] Terminal menghasilkan `Compiled successfully` tanpa warning.
  - [ ] Warna background canvas saat halaman dibuka adalah abu-abu Slate `#F3F5F9`.
  - [ ] Sidebar dan Header ter-render persis sesuai Shell di `prototype/web/pages-1.js`.

---

### [ST4-01] Audit Portal Autentikasi Bersama (Layar W01 /login)
* **Yang Wajib Diaudit:**
  1. URL terpadu `/login` untuk Admin dan Guru (Kepatuhan `D-04`).
  2. Input Email/Username (`#em`) dan Input Password (`#pw`).
  3. Tombol toggle intip password (ikon mata) yang mengubah tipe input dari `password` ke `text`.
  4. Validasi form reaktif: pesan error merah muncul jika tombol login diklik saat input kosong.
  5. Desain visual `.auth-card`, logo SDIT Al-Farih, dan tombol masuk biru Slate `#0D1526`.
* **Metode Verifikasi:** Buka `http://localhost:3000/login` berdampingan dengan `prototype/web/index.html` (layar W01).
* **Kriteria Lulus (Gate PASS):**
  - [ ] Tampilan visual 100% kembar identik (padding kartu, radius border, warna tombol).
  - [ ] Form validasi interaktif berfungsi normal tanpa reload halaman.
  - [ ] Tidak ada error console di browser DevTools.

---

### [ST4-02] Audit Portal Admin Core (Layar W02 s.d. W07)
* **Yang Wajib Diaudit:**
  1. `W02` (Dashboard Admin): Metrik total siswa, total guru, status server LAN.
  2. `W03` (Manajemen Guru): Tabel daftar guru, modal tambah/edit guru.
  3. `W04` (Manajemen Kelas): Tabel rombel, modal tambah rombel.
  4. `W05` (Manajemen Siswa): Validasi tuple identitas `(class_group_id, student_id, full_name)` (Kepatuhan `D-58`) dan tombol hapus kondisional/soft delete (Kepatuhan `D-62`).
  5. `W06` (Pengaturan): Slider kuota, konfigurasi nama sekolah.
  6. `W07` (Audit Log): Tabel riwayat aktivitas staf dengan badge waktu.
* **Metode Verifikasi:** Klik navigasi sidebar Admin dari W02 sampai W07, buka dan tutup modal pada masing-masing layar.
* **Kriteria Lulus (Gate PASS):**
  - [ ] Seluruh 6 rute Admin dapat diakses tanpa 404 atau crash.
  - [ ] Seluruh modal form dapat dibuka dan ditutup dengan tombol silang (*Esc* / Cancel).
  - [ ] Tampilan tabel mematuhi styling class `.tbl` Stage 3.

---

### [ST4-03] Audit Portal Guru: Bank Soal & Editor Soal Multi-Tipe (Layar W08 s.d. W10)
* **Yang Wajib Diaudit:**
  1. `W08` (Dashboard Guru): Kartu todo queue, daftar kelas aktif.
  2. `W09` (Daftar Bank Soal): Filter mata pelajaran, kartu bank soal, tombol tambah.
  3. `W10` (Editor Soal Multi-Tipe):
     * Tab tipe soal: Pilihan Ganda (opsi dinamis A/B/C/D), Benar/Salah, Menjodohkan, Esai.
     * Toggle penanda kunci jawaban benar (radio button / switch).
     * Input bobot nilai per butir soal.
     * Live preview kartu soal di panel sebelah kanan.
* **Metode Verifikasi:** Masuk ke editor soal, coba ubah tipe soal dari Pilihan Ganda ke Benar/Salah, tambahkan 1 opsi baru, dan periksa preview kartu soal.
* **Kriteria Lulus (Gate PASS):**
  - [ ] Pergantian tipe soal mengubah layout formulir secara mulus.
  - [ ] Preview kartu soal di sebelah kanan ter-update seketika (*reactive*).
  - [ ] Tampilan kartu editor 100% cocok dengan `prototype/web/pages-2.js:W10`.

---

### [ST4-04] Audit Portal Guru: Jadwal Ujian & Live Monitor (Layar W11 s.d. W13)
* **Yang Wajib Diaudit:**
  1. `W11` (Daftar Ujian): Tabel jadwal dengan badge status (*Draft, Published, Active, Closed*).
  2. `W12` (Form Buat Ujian): Pemilihan bank soal, rombel sasaran, tanggal/jam mulai, durasi menit, opsi acak soal.
  3. `W13` (Live Monitor):
     * Grid pemantauan kartu peserta ujian.
     * Indikator status: Mengerjakan (biru), Selesai (hijau), Putus/Koneksi Mati (kuning), Minta Reset (merah).
     * **Audit Larangan Kritis (D-07):** Tidak boleh ada timer countdown detik per detik yang mengklaim sinkron live ke server.
* **Metode Verifikasi:** Buka layar live monitor, periksa bahwa pembaruan data menggunakan interval polling yang wajar atau status mock tanpa timer live.
* **Kriteria Lulus (Gate PASS):**
  - [ ] Formulir buat ujian memiliki seluruh field wajib.
  - [ ] Grid peserta menampilkan nama, kelas, status pengerjaan, dan tombol reset sesi.
  - [ ] Nol pelanggaran terhadap batasan Baseline D-07.

---

### [ST4-05] Audit Portal Guru: Penilaian Esai & Rekap Nilai Excel Preview (Layar W14 s.d. W15)
* **Yang Wajib Diaudit:**
  1. `W14` (Penilaian Esai): Tampilan jawaban teks siswa berdampingan dengan rubrik penilaian guru, field input skor manual, tombol simpan skor.
  2. `W15` (Rekap Nilai Ujian):
     * Tabel rekapitulasi nilai lengkap: NIS, Nama Siswa, Skor PG, Skor Esai, Nilai Akhir.
     * Tombol "Ekspor Rekap Excel (Format Resmi SDIT Al-Farih)" (Kepatuhan `D-65`).
     * Modal pratinjau struktur kolom Excel sebelum unduh.
* **Metode Verifikasi:** Coba ubah nilai esai seorang siswa di W14, periksa apakah nilai akhir di W15 terhitung secara otomatis.
* **Kriteria Lulus (Gate PASS):**
  - [ ] Skor esai tervalidasi tidak melebihi bobot maksimum soal.
  - [ ] Kolom rekapitulasi nilai mematuhi struktur resmi SDIT Al-Farih.

---

### [ST4-06] Audit Mock Data Provider & Quality Gate Review Stage 4
* **Yang Wajib Diaudit:**
  1. Ketersediaan file `mock-data.ts` dan `mock-service.ts` yang mencakup data demo lengkap.
  2. Seluruh 21 rute web (Admin W01–W07 & Guru W08–W15) dapat dijelajahi (*clickable*) dari ujung ke ujung tanpa putus alur.
  3. Audit visual menyeluruh: Buka seluruh 21 layar berdampingan dengan `prototype/web/index.html`.
* **Metode Verifikasi:** Jalankan inspeksi side-by-side untuk semua 21 layar.
* **Kriteria Lulus (Gate PASS):**
  - [ ] Seluruh 21 layar lolos uji visual identik 1:1.
  - [ ] Build Next.js (`npm run build`) berstatus 100% hijau.
  - [ ] Terbit berkas `Persiapan Pengulangan/BUKTI_AUDIT_STAGE_4_PASS.md`.
  - [ ] Penetapan resmi: **STAGE 4 PASS**.

---

## 4. CHECKLIST AUDIT SPESIFIK STAGE 5: BACKEND & DATABASE MANAGEMENT

---

### [ST5-00 s.d. ST5-05] Audit Backend NestJS & PostgreSQL
* **Yang Wajib Diaudit:**
  1. **Audit Skema Relasional DDL (18 Tabel):**
     * Seluruh tabel memiliki Primary Key (UUID/Serial), Foreign Key konsisten, dan indeks pencarian.
     * Tipe data Canonical Glossary (`student_id VARCHAR(50)`, `answer_value TEXT`, `exam_id UUID`).
  2. **Audit Keamanan Admin Default (Kepatuhan D-57):**
     * Tidak ada kata sandi admin default yang tertulis di kode (*hardcoded*).
     * Akun admin pertama wajib dibuat interaktif via `npm run init-admin`.
  3. **Audit Dual-Token JWT (ST5-01):**
     * Access Token berdurasi pendek (15 menit) disimpan di memory.
     * Refresh Token disimpan dalam `HttpOnly; Secure; SameSite=Strict` cookie.
  4. **Audit Validasi Tuple Siswa (Kepatuhan D-58):**
     * Endpoint login siswa hanya menerima `(class_group_id, student_id, full_name)` tanpa kolom password.
  5. **Audit Excel Generator Service (Kepatuhan D-65):**
     * File `.xlsx` yang di-generate via `exceljs` memiliki header resmi SDIT Al-Farih, daftar nilai terformat, dan formula rata-rata.
  6. **Audit Uji Beban Konkurensi k6 (ST5-05):**
     * Simulasi 300 Virtual Users (VU) mengirimkan batch jawaban secara serentak.
     * Tingkat kegagalan (*HTTP error rate*) wajib **0.00%** dan respon p95 < 500 ms di server lokal.
* **Kriteria Lulus (Gate PASS):**
  - [ ] `npm run test` menghasilkan 100% passing pada unit & e2e test.
  - [ ] Uji beban k6 300 VU lolos tanpa server crash atau koneksi putus.
  - [ ] Penetapan resmi: **STAGE 5 PASS**.

---

## 5. CHECKLIST AUDIT SPESIFIK STAGE 6: INTEGRASI PENUH & END-TO-END

---

### [ST6-01 s.d. ST6-04] Audit Integrasi Web ke API
* **Yang Wajib Diaudit:**
  1. **Zero Mock Data Remaining:**
     * Seluruh mock service di `src/frontend/` telah dialihkan ke API client riil yang memanggil endpoint NestJS.
  2. **Audit Alur Nyata End-to-End:**
     * Admin login ➔ Tambah Guru ➔ Tambah Siswa ➔ Guru login ➔ Buat Bank Soal ➔ Buat Jadwal Ujian ➔ Input Nilai Esai ➔ Unduh Rekap Excel.
     * Seluruh data tersimpan nyata dan terbukti ada di tabel PostgreSQL.
  3. **Audit Ketahanan Jaringan (Network Resilience):**
     * Simulasi backend dimatikan sementara: Web menampilkan pesan *"Server lokal tidak terjangkau"* yang ramah, bukan halaman blank putih.
     * Simulasi Access Token expired: Web secara otomatis memanggil endpoint refresh token tanpa memaksa guru login ulang di tengah pengetikan soal.
* **Kriteria Lulus (Gate PASS):**
  - [ ] Alur penuh dari W01 sampai W15 berfungsi 100% menggunakan data riil database.
  - [ ] Penanganan error jaringan teruji stabil.
  - [ ] Penetapan resmi: **STAGE 6 PASS**.

---

## 6. CHECKLIST AUDIT SPESIFIK STAGE 7: APLIKASI ANDROID SISWA

---

### [ST7-00 s.d. ST7-05] Audit Aplikasi Android Native CBT Client
* **Yang Wajib Diaudit:**
  1. **Audit Kepatuhan Versi Android:**
     * `minSdkVersion = 26` (Android 8.0 Oreo) dan `targetSdkVersion = 34` (Android 14).
  2. **Audit Integritas Offline Room SQLite (local_answers):**
     * Setiap kali siswa memilih opsi A/B/C/D, jawaban tersimpan detik itu juga ke Room DB lokal.
     * **Uji Crash Recovery:** Saat siswa sedang mengerjakan, aplikasi di-kill paksa (*force stop*), HP dimatikan, lalu dinyalakan lagi. Saat aplikasi dibuka kembali, nomor soal dan seluruh jawaban terakhir wajib **tetap utuh 100%**.
  3. **Audit Kiosk / Lock-Task Security Engine:**
     * Tombol Home, Recent Apps, dan Back sistem diblokir.
     * Split-screen dan floating window dinonaktifkan.
     * Jika layar kehilangan fokus (misal notifikasi panggilan darurat), sistem mencatat log peringatan.
  4. **Audit Idempotent Batch Sync (Offline-First):**
     * Pengiriman jawaban berkala dalam batch kecil (< 5 KB per request).
     * Jika koneksi Wi-Fi putus di tengah ujian, aplikasi tidak menampilkan error yang membuat siswa panik; aplikasi terus menyimpan jawaban di storage HP dan menyinkronkannya saat Wi-Fi tersambung kembali.
  5. **Audit Keystore & Sideloading APK:**
     * Build APK Release bertanda tangan resmi (*Signed Keystore*).
     * File APK dapat diunduh langsung via browser laptop/HP tanpa Google Play Store (hemat $25).
* **Kriteria Lulus (Gate PASS):**
  - [ ] Lulus pengujian crash recovery tanpa kehilangan 1 bit jawaban pun.
  - [ ] Kiosk mode terbukti mengunci perangkat siswa secara andal.
  - [ ] Lulus Grand Solo Pilot di rumah pengguna. Penetapan resmi: **STAGE 7 PASS FINAL**.

---

## 7. PROSEDUR ESKALASI JIKA AUDIT BERSTATUS FAIL ATAU BLOCKED

Jika pada Langkah 6 (Audit) ditemukan ketidaksesuaian:

```mermaid
flowchart TD
    AuditFail["TEMUAN AUDIT: STATUS FAIL / BLOCKED"] --> LogDefect["1. Catat Bukti Kegagalan di Defect Log"]
    LogDefect --> StopProgress["2. Hentikan Eksekusi Substage (Dilarang Commit)"]
    StopProgress --> Replan["3. AI Susun Rencana Perbaikan Terfokus (Hotfix Plan)"]
    Replan --> UserReview["4. Minta Persetujuan Perbaikan ke Pengguna"]
    UserReview --> FixAndReaudit["5. Perbaiki Kode & Jalankan Ulang Seluruh Checklist"]
```

1. **Penghentian Seketika:** AI dilarang melakukan commit Git atau melangkah ke substage berikutnya jika ada satu pun parameter audit berstatus merah (FAIL).
2. **Pencatatan Defect:** AI wajib mencatat letak ketidaksesuaian (misal: "Warna tombol di W01 bergeser dari `#0D1526` menjadi `#1E293B`").
3. **Hotfix Terfokus:** AI hanya diizinkan memperbaiki baris kode yang rusak tanpa merombak modul lain.
4. **Re-Audit:** Seluruh 4 Dimensi Audit diuji ulang dari awal sampai seluruh checklist berstatus hijau (**PASS**).

---

*Prosedur audit dan checklist verifikasi ini resmi berlaku sebagai benteng kualitas mutlak bagi seluruh pengerjaan EdUji.*