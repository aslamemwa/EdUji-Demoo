# PROSEDUR REKONSTRUKSI FRONTEND STAGE 4 (RENCANA KEDUA)
**Pedoman Pelaksanaan, Penyelarasan SOP, Tata Kelola Tipografi, Anti-Template AI, dan Kesinambungan Sistem**  
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Tanggal Pengesahan: 5 November 2026**  
**Status: DOKUMEN OPERASIONAL RESMI (MANDATORY & BINDING)**

---

## DAFTAR ISI
1. [Latar Belakang & Evaluasi Cacat Visual Stage 4 Sebelumnya](#1-latar-belakang--evaluasi-cacat-visual-stage-4-sebelumnya)
2. [Pembedaan Mutlak: Stage 3 (Simulasi) vs Stage 4 (Aplikasi Nyata)](#2-pembedaan-mutlak-stage-3-simulasi-vs-stage-4-aplikasi-nyata)
3. [Matriks Kesinambungan Menyeluruh (Stage 5, 6, 7 & SOP)](#3-matriks-kesinambungan-menyeluruh-stage-5-6-7--sop)
4. [Daftar 7 Ketidaksesuaian Prosedur & Standar Solusinya](#4-daftar-7-ketidaksesuaian-prosedur--standar-solusinya)
5. [Prosedur Kerja Langkah demi Langkah (Rework ST4-00 s/d ST4-06)](#5-prosedur-kerja-langkah-demi-langkah-rework-st4-00-sd-st4-06)
6. [Protokol Pengujian Fisik DevTools & Gerbang Sign-Off Pengguna](#6-protokol-pengujian-fisik-devtools--gerbang-sign-off-pengguna)

---

## 1. LATAR BELAKANG & EVALUASI CACAT VISUAL STAGE 4 SEBELUMNYA

Pada pelaksanaan awal Stage 4 (yang sempat mencapai ST4-06), hasil antarmuka ditolak saat inspeksi visual pengguna karena mengalami penyimpangan mendasar dari **`PROJECT_BASELINE.md`** dan **Prototype Stage 3**:

1. **Kegagalan Pemuatan Font (Font Drift):**
   * Di dalam `src/frontend/src/app/layout.tsx`, modul `next/font` sama sekali tidak diimpor.
   * File `tailwind.config.ts` hanya mendeklarasikan nama fallback string. Akibatnya, browser merender font standar bawaan sistem operasi (Arial / Times New Roman / Segoe UI), bukan **`Inter`** untuk teks antarmuka dan bukan **`JetBrains Mono`** dengan `tabular-nums` untuk angka, skor, dan waktu WITA.
2. **Pola AI Generik pada Komponen Status (AI Slop):**
   * Komponen `status-badge.tsx` mengimplementasikan badge kotak buatan AI dengan border tebal warna-warni (`border-[#BBF7D0]`, `border-[#FDE68A]`) dan titik bulat (`rounded-full w-1.5 h-1.5`).
   * Ini melanggar aturan eksplisit pada `prototype/assets/web.css` baris 1300:
     > *"Status `.st` tetap [ikon SVG] + teks tanpa kotak/border."*
3. **Penyimpangan dari Filosofi Desain Linear & Stripe (Baseline §21–§22):**
   * Desain belum mencerminkan *Quiet Operational Precision*: palet Dark Slate (`#0D1526`), canvas tenang (`#F3F5F9`), border tipis `1px solid #E3E8F0`, serta kepadatan baris tabel 44px padat (*compact*) untuk laptop sekolah beresolusi `1366×768`.
4. **Shell Navigasi Terpecah:**
   * Di Prototype Stage 3, kerangka aplikasi (`AppShell`) memungkinkan navigasi mulus antar-layar. Di implementasi sebelumnya, komponen halaman terasa terfragmentasi per sub-stage.

---

## 2. PEMBEDAAN MUTLAK: STAGE 3 (SIMULASI) VS STAGE 4 (APLIKASI NYATA)

Untuk mencegah kembalinya jebakan simulasi, seluruh tim dan AI wajib memegang teguh perbedaan prinsipil berikut:

| Parameter | Stage 3: Purwarupa / Prototipe | Stage 4: Aplikasi Frontend Nyata (Rencana Kedua) |
| :--- | :--- | :--- |
| **Sifat Sistem** | **Simulasi Statis** di peramban. | **Aplikasi Produksi Nyata** (Production-Grade App). |
| **Teknologi** | Vanilla HTML5 + Custom CSS (~70KB) + Plain JS. | Next.js 14 (App Router), React 18, TypeScript (Strict Mode), Tailwind CSS v3.4. |
| **Penyimpanan Data** | Mock array in-memory di `sim-store.js`. | Typed API Client (`api-client.ts`) berbasis DTO resmi, siap menerima data backend Stage 5. |
| **Validasi Form** | Manipulasi DOM langsung / alert simulasi. | Validasi reaktif berbasis state TypeScript, penanganan error field, sanitasi input. |
| **Tujuan Akhir** | Validasi visual dan alur makro pengguna. | Antarmuka pengguna final yang reaktif, aman, dan siap terhubung ke API LAN sekolah. |

---

## 3. MATRIKS KESINAMBUNGAN MENYELURUH (STAGE 5, 6, 7 & SOP)

Rekonstruksi Stage 4 ini terkunci dan berkesinambungan 100% dengan tahapan lain:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   POHON KESINAMBUNGAN SISTEM                                 │
├───────────────────┬──────────────────────────────────────────────────────────────────────────┤
│ Layer / Stage     │ Titik Kunci Kesinambungan yang Dikunci di Stage 4                        │
├───────────────────┼──────────────────────────────────────────────────────────────────────────┤
│ **Stage 5**       │ 1. Canonical Glossary: Wajib menggunakan `exam_id`, `question_id`,       │
│ (Backend & DB)    │    `student_id VARCHAR(50)` (SATU ID permanen D-58), `class_group_id`,   │
│                   │    `attempt_id`, `answer_value TEXT`, `arrival_status` ('ON_TIME'/'LATE')│
│                   │ 2. API Contract Envelope: Format respon `{ success, statusCode, message, │
│                   │    data, timestamp }` disiapkan pada interface TypeScript frontend.      │
│                   │ 3. Pembatasan RBAC: UI mengunci wewenang nilai 100% milik Guru (D-50).   │
│                   │    Admin dilarang memiliki tombol edit nilai atau publikasi rapor.       │
├───────────────────┼──────────────────────────────────────────────────────────────────────────┤
│ **Stage 6**       │ 1. Lapisan Mock Terisolasi: Komponen UI tidak memanggil array hardcode,  │
│ (Integrasi E2E)   │    melainkan melalui `api-client.ts`. Saat Stage 6 dimulai, cukup ganti  │
│                   │    `NEXT_PUBLIC_USE_MOCK=false` menuju `http://localhost:4000/api`.      │
│                   │ 2. Evaluasi 4 Variabel Status: UI mengevaluasi kombinasi resmi server:   │
│                   │    ExamClassAccess + OperationalSession + RemedialGrant + ExamAttempt.   │
├───────────────────┼──────────────────────────────────────────────────────────────────────────┤
│ **Stage 7**       │ 1. Keselarasan Data Soal: Editor Guru menghasilkan payload 4 tipe soal   │
│ (Android Siswa)   │    (PG, Benar/Salah, Jawaban Singkat, Esai) yang identik dengan Room DB. │
│                   │ 2. Verifikasi Roster Siswa: Penanganan tuple (class_group_id, student_id,│
│                   │    full_name) tanpa akun/password/PIN di Android mengacu master data web.│
│                   │ 3. Remedial Luar Jam: Opsi izin guru terhubung ke logic filter Android.  │
├───────────────────┼──────────────────────────────────────────────────────────────────────────┤
│ **File-File SOP** │ 1. SOP 7-Langkah Substage: Tidak ada baris kode tanpa Proposal Fase B.   │
│ (Persiapan        │ 2. Protokol Audit Pasca-Substage: 5 Lapis pengujian (Build, Scope Check, │
│  Pengulangan)     │    Side-by-Side dengan Prototype, Viewport 1366×768, Form Validation).   │
│                   │ 3. Master Test Suite: Memenuhi Test Case 1.1 s/d 1.5 tanpa asumsi.       │
└───────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

---

## 4. DAFTAR 7 KETIDAKSESUAIAN PROSEDUR & STANDAR SOLUSINYA

Hasil evaluasi audit menemukan 7 ketidaksesuaian yang wajib diluruskan:

1. **Pelanggaran Format Proposal SOP:**
   * *Ketidaksesuaian:* Usulan kerja disajikan dalam narasi bebas tanpa format baku `[KONTROL SUBSTAGE]`.
   * *Standar Solusi:* Setiap substage wajib menyajikan blok kontrol resmi (Fase A & B) memuat ruang lingkup file, rujukan D-xx, dan klausul larangan koding sebelum ada kata sepakat dari pengguna.
2. **Pelanggaran "One Substage, One Scope":**
   * *Ketidaksesuaian:* Menguji ST4-00 di tengah file-file `admin/*` dan `teacher/*` yang belum tervalidasi.
   * *Standar Solusi:* Ruang lingkup ST4-00 difokuskan secara murni pada `layout.tsx`, `globals.css`, `tailwind.config.ts`, `header.tsx`, `sidebar.tsx`, dan `app-shell.tsx`.
3. **Penyimpangan Status Indicator (AI Slop):**
   * *Ketidaksesuaian:* Pembuatan badge kotak berwarna dan titik bulat buatan AI.
   * *Standar Solusi:* Mengembalikan format `.st` asli Prototype Stage 3: Ikon SVG Lucide spesifik + teks label semantik tanpa kotak border tebal.
4. **Ketidakhadiran `next/font` & Font Arabic:**
   * *Ketidaksesuaian:* Font `Inter` tidak terpasang lokal; `JetBrains Mono` dan `Amiri` tidak terdaftar.
   * *Standar Solusi:* Mengonfigurasi `next/font/google` di `layout.tsx` (di-bundle otomatis ke build offline) dan memetakan variabel CSS `--font-sans`, `--font-mono`, serta `--font-arabic-amiri`.
5. **Jebakan Mock Simulasi:**
   * *Ketidaksesuaian:* Membuat array mock statis dengan penamaan acak yang tidak sesuai kontrak Stage 5.
   * *Standar Solusi:* Membangun typed service layer yang mengadopsi format amplop API `{ success, statusCode, message, data, timestamp }` dan *Canonical Glossary*.
6. **Inkonsistensi Pemetaan Layar (21 vs 24 Layar):**
   * *Ketidaksesuaian:* Ambiguitas penomoran antara 24 layar prototype vs 21 layar MTADP.
   * *Standar Solusi:* Mengunci rujukan visual pada Tabel Pemetaan Resmi Bab 4 `PROTOKOL_AUDIT_PASCA_SUBSTAGE_DAN_SIGN_OFF.md` (W01–W21 terpadu).
7. **Bypass Kriteria Stage Gate:**
   * *Ketidaksesuaian:* Mengklaim penyelesaian fitur tanpa lembar audit dan tanpa menunggu kata Sign-Off resmi pengguna.
   * *Standar Solusi:* AI wajib berhenti di Langkah 6, menerbitkan Lembar Bukti Audit, dan hanya melakukan commit setelah pengguna memberikan persetujuan eksplisit.

---

## 5. PROSEDUR KERJA LANGKAH DEMI LANGKAH (REWORK ST4-00 S/D ST4-06)

Rework dimulai dari **SUBSTAGE ST4-00 (Fondasi Proyek, Konfigurasi Tailwind, & Shell Layout)**:

```mermaid
flowchart TD
    S0["LANGKAH 0: Pengajuan Proposal Resmi Fase A & B<br/>(Blok Kontrol ST4-00 diajukan ke Pengguna)"] --> S1
    S1["LANGKAH 1: Koding Terbatas ST4-00 (Fase C)<br/>• next/font: Inter, JetBrains Mono, Amiri<br/>• globals.css & tailwind.config mapping tokens.css<br/>• Refaktor Status .st (buang border kotak & dot bulat)<br/>• AppShell: Header 52px + Sidebar Icon-Rail"] --> S2
    S2["LANGKAH 2: Pengujian Mandiri AI & Penerbitan Audit (Fase D)<br/>• npm run build (0 error, 0 warning)<br/>• Terbitkan Lembar Bukti Audit Pasca-Substage ST4-00"] --> S3
    S3["LANGKAH 3: Verifikasi Fisik Pengguna & Sign-Off PASS<br/>• Cek DevTools Computed font-family: Inter & JetBrains Mono<br/>• Uji Side-by-Side dengan prototype/web/index.html<br/>• Pengguna berikan perintah Sign-Off PASS ➔ Git Commit"] --> S4
    S4["LANGKAH 4: Rework Bertahap Substage ST4-01 s/d ST4-05<br/>• ST4-01: Login Bersama (Layar W01)<br/>• ST4-02: Admin Core W02–W07 (Siswa tuple D-58, Guru, Kelas)<br/>• ST4-03: Guru Bank Soal & Editor W08–W10 (Teks Arab)<br/>• ST4-04: Guru Jadwal & Live Monitor W11–W13 (Kepatuhan D-07)<br/>• ST4-05: Guru Penilaian Esai & Rekap Excel W14–W15 (Format D-65)"] --> S5
    S5["LANGKAH 5: Integrasi Mock Terpusat & Quality Gate 21 Layar (ST4-06)<br/>• Hubungkan W01–W21 ke Canonical Glossary<br/>• Uji Viewport Laptop Sekolah 1366×768 (Bebas Horizontal Scroll)"] --> S6
    S6["LANGKAH 6: Grand Stage 4 Pass & Persiapan Uji Mandiri 1<br/>• Lembar Berita Acara Stage 4 Selesai<br/>• Solo Pilot Period 1 sebelum masuk Stage 5"]
```

---

## 6. PROTOKOL PENGUJIAN FISIK DEVTOOLS & GERBANG SIGN-OFF PENGGUNA

Untuk memastikan tidak ada klaim sepihak:

1. **Uji Fisik Tipografi DevTools (Computed Tab):**
   * Buka browser di `http://localhost:3000`.
   * Tekan tombol **F12** ➔ Tab **Elements** ➔ Panel **Computed**.
   * Cari properti `font-family`:
     * Elemen teks umum wajib terbukti merender **`Inter`**.
     * Elemen angka, jam, skor, dan ID wajib terbukti merender **`JetBrains Mono`** dengan `tabular-nums`.
2. **Uji Kesetiaan Visual Berdampingan (Side-by-Side):**
   * Tab Kiri: `http://localhost:3000/[rute_substage]`.
   * Tab Kanan: `prototype/web/index.html` (layar terkait).
   * Verifikasi warna Dark Slate `#0D1526`, background canvas `#F3F5F9`, border tipis `#E3E8F0`, dan status tanpa kotak.
3. **Uji Responsivitas Laptop Sekolah:**
   * Set viewport DevTools ke dimensi **1366 × 768**.
   * Pastikan tidak ada konten terpotong, padding proporsional, dan tabel memiliki scroll internal.
4. **Keputusan Sign-Off Resmi Pengguna:**
   * Git Commit hanya dilakukan setelah pengguna mengeluarkan kata perintah resmi:
     > *"Audit pasca-pengerjaan untuk <ID_SUBSTAGE> telah diverifikasi dan DINYATAKAN PASS. Lakukan Git Commit resmi dengan pesan terstandar dan persiapkan perencanaan untuk substage berikutnya."*

---

*Dokumen ini mengikat secara hukum teknis pelaksanaan rekonstruksi frontend EdUji Stage 4 Rencana Kedua.*
