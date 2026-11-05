# PROSEDUR RESMI: SANISASI, ELIMINASI, DAN PENATAAN ARTEFAK STAGE 4 NON-REWORK
**Nomor Dokumen:** SOP-SANISASI-ST4-NONREWORK-01  
**Tanggal Penerbitan:** 5 November 2026  
**Otoritas:** Tim Arsitektur & Rekayasa Perangkat Lunak EdUji  
**Status:** **DOKUMEN PROSEDUR RESMI (MANDATORI)**

---

## 1. LATAR BELAKANG & TUJUAN

Proyek EdUji saat ini sedang menjalankan **"Rencana Kedua" (Rework Stage 4: Rekonstruksi Frontend Web Admin & Guru)**. Rework ini lahir karena implementasi Stage 4 sebelumnya mengalami kegagalan akibat pergeseran visual (*styling drift*), kontaminasi *template generic AI slop*, dan pencampuradukan ruang lingkup (backend, database, android, dan web dicampur menjadi 14 substage ST4-01 s.d. ST4-13).

Dalam arsitektur final **MTADP (Master Technical Architecture & Delivery Plan)**:
* **Stage 4 (REWORK):** Dikhususkan **MURNI untuk Rekonstruksi Frontend Web Admin & Guru** (ST4-00 s.d. ST4-06) dengan fidelitas 100% terhadap Prototipe Tahap 3 (*Clean Slate & Calm Precision*).
* **Stage 5:** Backend NestJS 11 & Database PostgreSQL 16 (ST5-00 s.d. ST5-05).
* **Stage 6:** Integrasi Penuh End-to-End Client-Server (ST6-01 s.d. ST6-04).
* **Stage 7:** Aplikasi Siswa Android CBT Kiosk (ST7-00 s.d. ST7-05).

Keberadaan berkas-berkas arsitektur lama, laporan substage usang (`ST4-01` s/d `ST4-13`), kode halaman warisan yang belum di-rework di `src/frontend/`, serta sisa teks non-rework di dokumen SOP telah menimbulkan ambiguitas operasional dan risiko kebingungan AI/pengembang. Oleh karena itu, prosedur ini disusun untuk mengatur **pemisahan tegas, eliminasi fisik, dan sanisasi teks** antara apa yang merupakan **REWORK** dan apa yang **NON-REWORK**.

---

## 2. MATRIKS KLASIFIKASI: REWORK VS. NON-REWORK

```mermaid
flowchart TD
    subgraph KELOMPOK_REWORK["A. KELOMPOK STAGE 4 REWORK (DIPERTAHANKAN & DILINDUNGI)"]
        R1["ST4-00: Shell, Token CSS, & Tipografi Lokal (layout.tsx, tokens, favicon)"]
        R2["ST4-01: Portal Autentikasi Dual-Role & Jembatan W02 (/login, /change-password)"]
        R3["ST4-02 s/d ST4-06: Roadmap Rekonstruksi Halaman Bersih"]
        R4["Dokumentasi Rencana Kedua: PROSEDUR_REKONSTRUKSI_FRONTEND_STAGE_4_RENCANA_KEDUA.md"]
        R5["Baseline & Prototype: PROJECT_BASELINE.md, prototype/web/, PRD, AppFlow"]
    end

    subgraph KELOMPOK_NON_REWORK["B. KELOMPOK STAGE 4 NON-REWORK (DIELIMINASI / DIBERSIHKAN)"]
        NR1["49 Berkas Laporan & Handoff ST4 Lama di docs/architecture/ dan docs/"]
        NR2["Teks & Isian Usang di SOP Persiapan Pengulangan (mis. 'Stage 4 Backend', 'ST4-12')"]
        NR3["Kode Halaman Warisan Lama di src/frontend/src/app/admin/ & teacher/ yang belum di-rework"]
    end

    KELOMPOK_REWORK -->|Tetap Ada & Aktif| BASELINE[Fondasi Terverifikasi Rencana Kedua]
    KELOMPOK_NON_REWORK -->|Proses Sanitasi & Eliminasi| CLEAN[Workspace Bersih Tanpa Polusi Kode/Dokumen Usang]
```

### A. Komponen Stage 4 Rework (WAJIB DIPERTAHANKAN 100%)
1. **Fondasi Hasil ST4-00:**
   * [`src/frontend/src/app/layout.tsx`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/app/layout.tsx)
   * [`src/frontend/src/app/globals.css`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/app/globals.css)
   * [`src/frontend/tailwind.config.ts`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/tailwind.config.ts)
   * [`src/frontend/src/components/layout/app-shell.tsx`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/components/layout/app-shell.tsx)
   * [`src/frontend/src/components/layout/header.tsx`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/components/layout/header.tsx)
   * [`src/frontend/src/components/layout/sidebar.tsx`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/components/layout/sidebar.tsx)
   * [`src/frontend/src/components/ui/status-badge.tsx`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/components/ui/status-badge.tsx)
   * [`src/frontend/src/components/ui/data-table.tsx`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/components/ui/data-table.tsx)
   * [`src/frontend/src/app/notifications/page.tsx`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/app/notifications/page.tsx)
   * [`src/frontend/public/favicon.svg`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/public/favicon.svg)
2. **Hasil ST4-01 & Jembatan W02:**
   * [`src/frontend/src/app/login/page.tsx`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/app/login/page.tsx)
   * [`src/frontend/src/components/auth/login-form.tsx`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/components/auth/login-form.tsx)
   * [`src/frontend/src/app/change-password/page.tsx`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/app/change-password/page.tsx)
3. **Dokumen Resmi Arsitektur & SOP Rencana Kedua:**
   * Seluruh dokumen di folder `Persiapan Pengulangan/` yang menetapkan tata kelola Stage 4 s.d. 7, khususnya [`PROSEDUR_REKONSTRUKSI_FRONTEND_STAGE_4_RENCANA_KEDUA.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/Persiapan%20Pengulangan/PROSEDUR_REKONSTRUKSI_FRONTEND_STAGE_4_RENCANA_KEDUA.md).
   * Prototipe rujukan murni di folder `prototype/web/` (`index.html`, `pages-1.js`, `pages-2.js`, `pages-3.js`, `web-core.js`, `tokens.css`, `web.css`).

---

### B. Komponen Stage 4 Non-Rework (WAJIB DIELIMINASI / DIBERSIHKAN)

#### 1. Berkas Dokumentasi & Laporan Lama di `docs/architecture/` (Total 48 Berkas)
Berkas-berkas ini berasal dari eksperimen lama sebelum rework yang mencampurkan backend dan frontend ke dalam nomor `ST4_01` s/d `ST4_13`:
* `docs/architecture/ST4_01_DDL_AUDIT_REPORT.md`
* `docs/architecture/ST4_02_GATE_CHECK_REPORT.md`
* `docs/architecture/ST4_02_IMPLEMENTATION_REPORT.md`
* `docs/architecture/ST4_02_INDEPENDENT_GATE_RECHECK_REPORT.md`
* `docs/architecture/ST4_02_PRE_CODING_HANDOFF.md`
* `docs/architecture/ST4_03_IMPLEMENTATION_REPORT.md`
* `docs/architecture/ST4_03_PRE_CODING_HANDOFF.md`
* `docs/architecture/ST4_04_IMPLEMENTATION_REPORT.md`
* `docs/architecture/ST4_04_PRE_CODING_HANDOFF.md`
* `docs/architecture/ST4_05_IMPLEMENTATION_REPORT.md`
* `docs/architecture/ST4_05_PRE_CODING_HANDOFF.md`
* `docs/architecture/ST4_06_IMPLEMENTATION_REPORT.md`
* `docs/architecture/ST4_06_PRE_CODING_HANDOFF.md`
* `docs/architecture/ST4_07_IMPLEMENTATION_REPORT.md`
* `docs/architecture/ST4_07_PRE_CODING_HANDOFF.md`
* `docs/architecture/ST4_08_IMPLEMENTATION_REPORT.md`
* `docs/architecture/ST4_08_PRE_CODING_HANDOFF.md`
* `docs/architecture/ST4_09_IMPLEMENTATION_REPORT.md`
* `docs/architecture/ST4_09_PRE_CODING_HANDOFF.md`
* `docs/architecture/ST4_10_IMPLEMENTATION_REPORT.md`
* `docs/architecture/ST4_10_PRE_CODING_HANDOFF.md`
* `docs/architecture/ST4_11_API_CONTRACT.md`
* `docs/architecture/ST4_11_AUDIT_FINDINGS_RESOLUTION.md`
* `docs/architecture/ST4_11_COMPLETION_REPORT.md`
* `docs/architecture/ST4_11_FINAL_READINESS_AND_VERIFICATION.md`
* `docs/architecture/ST4_11_PRE_CODING_HANDOFF.md`
* `docs/architecture/ST4_11_T01_API_PATH_VERIFICATION.md`
* `docs/architecture/ST4_11_T01_INDEPENDENT_REVIEW.md`
* `docs/architecture/ST4_11_T01_REMEDIATION_PLAN.md`
* `docs/architecture/ST4_12_API_CONTRACT.md`
* `docs/architecture/ST4_12_COMPLETION_REPORT.md`
* `docs/architecture/ST4_12_PRE_CODING_HANDOFF.md`
* `docs/architecture/ST4_12_READINESS_AND_GAP_ANALYSIS.md`
* `docs/architecture/ST4_13_ANDROID_VERIFICATION_REPORT.md`
* `docs/architecture/ST4_13_API_CONTRACT.md`
* `docs/architecture/ST4_13_COMPLETION_REPORT.md`
* `docs/architecture/ST4_13_FASE_2_IMPLEMENTATION_REPORT.md`
* `docs/architecture/ST4_13_POLICY_AND_SECURITY_AUDIT_REPORT.md`
* `docs/architecture/ST4_13_PRE_CODING_HANDOFF.md`
* `docs/architecture/ST4_13_READINESS_AND_GAP_ANALYSIS.md`
* `docs/architecture/ST4_13_REMEDIATION_FINAL_AUDIT_REPORT.md`
* `docs/architecture/STAGE_4_0_AUDIT_VERIFICATION_REPORT.md`
* `docs/architecture/STAGE_4_0_DEEP_AUDIT_REPORT.md`
* `docs/architecture/STAGE_4_0_FINAL_COMPREHENSIVE_AUDIT.md`
* `docs/architecture/STAGE_4_0_FINAL_DESIGN_REFINEMENT_REPORT.md`
* `docs/architecture/STAGE_4_0_READINESS_REPORT.md`
* `docs/architecture/STAGE_4_OPEN_DECISIONS.md`
* `docs/architecture/STAGE_4_PHASE_B_COMPREHENSIVE_REPORT.md`
* `docs/PRE_STAGE_4_FINAL_AUDIT_AND_PREPARATION.md` (di root `docs/`)

#### 2. Isian & Teks Usang di Dokumen SOP `Persiapan Pengulangan/`
* **`Persiapan Pengulangan/11_STANDAR_TEKNIS_DAN_DOKUMENTASI.md` (Baris 11):**
  * *Teks Lama:* `...tahap implementasi lanjutan (Stage 4 Backend, Stage 5 Web Portal, Stage 6 Integrasi Android, dan Stage 7 Uji Beban & Deployment)...`
  * *Tindakan Sanisasi:* Dihapus dan diganti dengan alokasi resmi Rencana Kedua:
    `...tahap implementasi lanjutan (Stage 4 Frontend Web Admin & Guru, Stage 5 Backend & Database, Stage 6 Integrasi Penuh, dan Stage 7 Aplikasi Siswa Android CBT)...`
* **`Persiapan Pengulangan/AUDIT_STAGE_3_DAN_KONDISI_AWAL.md` (Baris 169):**
  * *Teks Lama:* `* **Sisa Elemen Template ST4-12:** Struktur kartu, tabel, dan warna pada portal guru masih terasa beraroma "template bawaan"...`
  * *Tindakan Sanisasi:* Dihapus istilah `ST4-12` dan diperbarui menjadi `Sisa Elemen Template Pra-Rework`.
* **Penyelarasan Nomor Layar Workflow (W01–W21):**
  Menyinkronkan teks pada `BUKU_PANDUAN_KATA_PERINTAH_DAN_AUDIT_STAGE_4_SD_7.md` dan `ROADMAP_FASE_DAN_RINCIAN_SUBSTAGE.md` agar mencerminkan nomor workflow asli Prototipe Stage 3:
  * W01 = Login (`/login`)
  * W02 = Ganti Kata Sandi Pertama (`/change-password`)
  * W04/W05 = Dashboard Admin & Guru (`/admin/dashboard`, `/teacher/dashboard`)
  * W19 = Data Master Sekolah Guru, Kelas, Siswa (`/admin/teachers`, `/admin/classes`, `/admin/students`)
  * W20 = Pengaturan Operasional (`/admin/settings`)
  * W21 = Log Audit & Keamanan (`/admin/audit`)

#### 3. Berkas Frontend Warisan Lama (Pra-Rework) di `src/frontend/`
Sebelum masuk ke eksekusi substage ST4-02 s.d. ST4-05, berkas-berkas halaman lama yang masih beraroma *generic AI slop* (dengan border kotak warna-warni, header uppercase, tombol link biru mentah, dan struktur di luar prototype) **dihapus bersih dari workspace**:
* Halaman Admin Pra-Rework:
  - `src/frontend/src/app/admin/dashboard/page.tsx`
  - `src/frontend/src/app/admin/teachers/page.tsx`
  - `src/frontend/src/app/admin/classes/page.tsx`
  - `src/frontend/src/app/admin/students/page.tsx`
  - `src/frontend/src/app/admin/settings/page.tsx`
  - `src/frontend/src/app/admin/audit/page.tsx`
  - `src/frontend/src/app/admin/monitoring/page.tsx`
  - `src/frontend/src/components/admin/master-data-tabs.tsx`
* Halaman Guru Pra-Rework:
  - Folder `src/frontend/src/app/teacher/` beserta seluruh sub-rute lama (`exams/`, `grading/`, `monitoring/`, `publication/`, `question-banks/`, `results/`, `dashboard/`).
  - Komponen editor dan modal lama di `src/frontend/src/components/question-editor/`, `src/frontend/src/components/monitoring/`, dan `src/frontend/src/components/grading/`.

> [!IMPORTANT]
> Dengan menghapus berkas-berkas lama tersebut, pengembang dan AI dijamin memulai pengerjaan ST4-02 (Admin Core), ST4-03 (Bank Soal), ST4-04 (Jadwal & Monitor), dan ST4-05 (Penilaian Esai) dari **LEMBARAN BERSIH (Clean Slate)**, menyalin murni struktur DOM dan kelas CSS dari Prototipe Tahap 3 tanpa ada sisa artefak template yang mengecoh pengujian.

---

## 3. PROTOKOL LANGKAH-LANGKAH EKSEKUSI SANISASI

Eksekusi sanisasi dan eliminasi non-rework wajib dilakukan dengan urutan sebagai berikut:

### Langkah 1: Pengesahan & Audit Berkas ST4-01
Commit berkas perubahan ST4-01 yang telah lulus audit (`login/page.tsx`, `login-form.tsx`, `change-password/page.tsx`) ke branch `stage4/frontend` agar seluruh pekerjaan rework yang sah terlindungi di riwayat Git.

### Langkah 2: Pembersihan Isian Teks Non-Rework pada Dokumen Persiapan Pengulangan
1. Edit `Persiapan Pengulangan/11_STANDAR_TEKNIS_DAN_DOKUMENTASI.md` baris 11 (ganti sebutan skema lama dengan skema Rencana Kedua).
2. Edit `Persiapan Pengulangan/AUDIT_STAGE_3_DAN_KONDISI_AWAL.md` baris 169 (hapus frasa ST4-12).
3. Sinkronkan rincian workflow W01–W21 pada `BUKU_PANDUAN_KATA_PERINTAH_DAN_AUDIT_STAGE_4_SD_7.md` dan `ROADMAP_FASE_DAN_RINCIAN_SUBSTAGE.md`.

### Langkah 3: Penghapusan Fisik 49 Berkas Non-Rework di `docs/architecture/` dan `docs/`
Jalankan penghapusan berkas-berkas `ST4_...` dan `STAGE_4_...` usang di folder `docs/architecture/` dan berkas `docs/PRE_STAGE_4_FINAL_AUDIT_AND_PREPARATION.md`.

### Langkah 4: Pembersihan Berkas Frontend Warisan Pra-Rework
Hapus berkas-berkas halaman admin dan guru pra-rework di `src/frontend/src/app/admin/`, `src/frontend/src/app/teacher/`, serta komponen pendukung terkait.

### Langkah 5: Pengujian Integritas Pasca-Sanisasi
1. Jalankan `npm.cmd run build` di `src/frontend/` untuk memastikan bahwa penghapusan tidak merusak layout inti (`layout.tsx`, AppShell, `login`, `change-password`, `notifications`).
2. Jalankan `npm.cmd run lint` (0 error, 0 warning).
3. Jalankan `git status` untuk memeriksa daftar berkas yang dihapus dan disanisasi.

### Langkah 6: Commit Khusus Sanisasi Workspace
Lakukan commit terpisah dengan pesan baku:
> `chore(stage4): sanitize workspace and eliminate non-rework legacy stage 4 artifacts`

---

## 4. LEMBAR PERSETUJUAN & EKSEKUSI

Dokumen prosedur ini disahkan untuk menjadi panduan kerja tunggal pembersihan artefak usang sebelum substage ST4-02 dieksekusi.
