# 12 · PELAKSANAAN: SOP SUBSTAGE, TESTING & STAGE GATE
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT SDIT Al-Farih)**  
**Lokasi Berkas: `Persiapan Pengulangan/12_PELAKSANAAN_SOP_DAN_STAGE_GATE.md`**  
**Tanggal Pencatatan: 5 November 2026**  
**Status: Standar Operasional Prosedur (SOP) Resmi Pelaksanaan & Pengendalian Kualitas**

---

## TUJUAN DOKUMEN
Dokumen ini menetapkan Standar Operasional Prosedur (SOP) pelaksanaan teknis, metodologi pengujian empiris, dan mekanisme *Stage Gate* yang mengikat secara ketat seluruh proses koding dan rekonstruksi sistem EdUji.  
**Tujuan Mutlak:** Menjamin bahwa Antigravity AI dan Pengembang bekerja dalam disiplin tinggi: **tanpa spekulasi, tanpa merusak tampilan Stage 3, dengan persetujuan sebelum koding, bukti pengujian nyata, dan kriteria kelayakan yang terukur.**

---

## DAFTAR ISI
1. [Prosedur Wajib Antigravity (Strict AI Discipline Protocol)](#1-prosedur-wajib-antigravity-strict-ai-discipline-protocol)
2. [Persetujuan Sebelum Coding (Pre-Coding Approval Gate)](#2-persetujuan-sebelum-coding-pre-coding-approval-gate)
3. [Testing dan Bukti (Empirical Evidence Standard)](#3-testing-dan-bukti-empirical-evidence-standard)
4. [Audit Independen (Cross-System Verification)](#4-audit-independen-cross-system-verification)
5. [Kriteria Status: PASS, FAIL, dan BLOCKED](#5-kriteria-status-pass-fail-dan-blocked)
6. [Kriteria Kelayakan Uji Mandiri & Penggunaan Sekolah](#6-kriteria-kelayakan-uji-mandiri--penggunaan-sekolah)

---

## 1. PROSEDUR WAJIB ANTIGRAVITY (STRICT AI DISCIPLINE PROTOCOL)

Setiap sesi pengerjaan oleh Antigravity AI coding assistant wajib mematuhi 6 aturan baku berikut:

1. **Prinsip Baca Sebelum Sentuh (Read-Before-Write):**  
   Sebelum menyunting atau membuat berkas kode apa pun, asisten wajib membaca berkas acuan terkait: `PROJECT_BASELINE.md`, `docs/DECISION_LOG.md`, skema DDL `001_initial_schema.sql`, dan cetak biru visual `prototype/`. Dilarang mengasumsikan aturan bisnis dari ingatan sesaat.
2. **Kepatuhan Single Source of Truth:**  
   Seluruh penamaan kolom dan field wajib 100% patuh pada Dokumen 09 dan Dokumen 11. Dilarang memperkenalkan istilah baru, alias fiktif, atau singkatan liar.
3. **Penyajian Link Aktif File & Simbol:**  
   Setiap kali menyebutkan berkas, fungsi, kelas, atau komponen, asisten wajib menyertakan tautan markdown yang dapat diklik dengan skema `file://` (contoh: [`QuestionForm.tsx`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/frontend/teacher/src/components/questions/QuestionForm.tsx)).
4. **Preservasi Dokumentasi & Komentar:**  
   Komentar penting, catatan integritas, dan JSDoc/KDoc yang sudah ada di basis kode dilarang dihapus saat melakukan *refactoring*.
5. **Kemandirian Berkas Dokumen vs Laporan Chat:**  
   Dokumen resmi wajib dicatat dan di-*commit* ke repositori Git di folder `Persiapan Pengulangan/`, sedangkan penjelasan lengkap wajib disajikan secara langsung, transparan, dan terstruktur di dalam jendela chat.
6. **Alur Substage Baku:**  
   $$\text{Analisis Scope} \longrightarrow \text{Usulan Rencana (Diff Plan)} \longrightarrow \text{Persetujuan User} \longrightarrow \text{Eksekusi Koding} \longrightarrow \text{Pengujian Empiris} \longrightarrow \text{Commit Git}$$

---

## 2. PERSETUJUAN SEBELUM CODING (PRE-CODING APPROVAL GATE)

> [!IMPORTANT]
> **Aturan Gerbang Mutlak:**  
> Dilarang menyentuh atau memodifikasi file aplikasi di `frontend/teacher/`, `backend/`, maupun `android/` tanpa mengajukan rencana kerja dan mendapatkan persetujuan eksplisit dari Pengguna.

### Mekanisme Pengajuan Rencana (Diff Plan Proposal):
Sebelum melangkah ke baris kode, asisten wajib memaparkan:
1. **Target Substage:** Nama modul dan layar spesifik yang akan dikerjakan (contoh: *Substage 5.1 — Penyelarasan Layar Login W01*).
2. **Berkas yang Dipengaruhi:** Daftar path lengkap file yang akan dibuat atau diedit.
3. **Komponen Visual & Tailwind:** Blueprint HTML/CSS mana di `prototype/` yang dijadikan rujukan exact match.
4. **Kontrak Data & Endpoint:** Endpoint API mana yang dihubungkan beserta nama DTO-nya.
5. **Permintaan Konfirmasi:** Menunggu tanggapan pengguna (*"Lanjutkan"*, *"Setuju"*, atau revisi arahan).

---

## 3. TESTING DAN BUKTI (EMPIRICAL EVIDENCE STANDARD)

Klaim *"fitur sudah selesai"* tanpa bukti eksekusi nyata adalah pelanggaran berat SOP. Setiap substage wajib menyertakan **tiga lapis bukti empiris**:

### Lapis 1: Bukti Kompilasi Bersih (Build Verification)
* **Frontend:** Eksekusi `npm run build` di folder `frontend/teacher` wajib menghasilkan exit code `0` tanpa galat TypeScript atau peringatan ESLint fatal.
* **Backend:** Eksekusi `npm run build` di folder `backend` wajib menghasilkan artefak kompilasi bersih di folder `dist/`.
* **Android:** Eksekusi `gradlew.bat assembleRelease` wajib menghasilkan berkas APK valid.

### Lapis 2: Bukti Pengujian Fungsional Otomatis (Automated Testing)
* **Playwright E2E:** Menjalankan skrip uji browser pada rute yang dimodifikasi untuk memastikan elemen UI ter-render sempurna tanpa console error.
* **Jest Unit Test:** Menguji validasi logika (misal: normalisasi jawaban singkat `D-64`, evaluasi jam penguncian `D-43`, atau kalkulasi nilai sementara `D-54`).

### Lapis 3: Bukti Verifikasi Visual & Jaringan
* Bukti log output terminal yang menunjukkan status HTTP `200 OK` atau `201 Created` saat API dipanggil.
* Bukti rendering tata letak responsif pada viewport layar ponsel (< 640px) dan desktop (> 1024px) sesuai estetika Stage 3.

---

## 4. AUDIT INDEPENDEN (CROSS-SYSTEM VERIFICATION)

Setelah satu substage selesai diuji, dilakukan audit silang (*cross-system audit*) sebelum dianggap tuntas:

1. **Audit Penamaan:** Apakah field di frontend cocok 100% dengan field DTO backend dan kolom database PostgreSQL?
2. **Audit Hak Akses (RBAC):** Apakah Admin dilarang menyunting nilai akademik (`D-50`)? Apakah Guru dibatasi dari kontrol buka-tutup darurat operasional (`D-71`)?
3. **Audit Siswa Bebas Akun:** Apakah ada form atau kode liar yang meminta username/password/PIN siswa SD (`D-58`)?
4. **Audit Anti-Regresi:** Apakah perubahan pada satu layar merusak layar lain yang sudah selesai sebelumnya?

---

## 5. KRITERIA STATUS: PASS, FAIL, DAN BLOCKED

Setiap tahapan (*Stage Gate*) dievaluasi menggunakan tiga status biner yang tegas:

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        STAGE GATE DECISION TREE                        │
├────────────────────────────────────────────────────────────────────────┤
│ Apakah ada error kompilasi / type error? ──► [YA] ──► STATUS: FAIL     │
│                   │                                                    │
│                 [TIDAK]                                                │
│                   ▼                                                    │
│ Apakah ada aturan PRD/Baseline dilanggar? ──► [YA] ──► STATUS: FAIL    │
│                   │                                                    │
│                 [TIDAK]                                                │
│                   ▼                                                    │
│ Apakah terbentur keputusan terbuka [TERBUKA]? ──► [YA] ──► BLOCKED     │
│                   │                                                    │
│                 [TIDAK]                                                │
│                   ▼                                                    │
│ Semua tes lulus & bukti empiris disajikan ──► STATUS: PASS (Lanjut)    │
└────────────────────────────────────────────────────────────────────────┘
```

### Penjelasan Kriteria:

* **🟢 PASS (Lulus Gerbang):**
  * Seluruh tes kompilasi dan fungsional lulus 100% (exit code 0).
  * Desain antarmuka identik dengan cetak biru Stage 3 `#0D1526`.
  * Tidak ada deviasi kamus data.
  * Git commit tersimpan rapi dengan pesan *Conventional Commits*.
  * **Tindakan:** Berhak melangkah ke substage berikutnya.

* **🔴 FAIL (Gagal Gerbang):**
  * Terjadi error kompilasi TypeScript, layout visual berantakan/overflow, atau field database salah nama.
  * Terjadi pelanggaran aturan bisnis (contoh: jawaban lokal terhapus saat ujian ditutup).
  * **Tindakan:** Dilarang melanjutkan! Wajib diperbaiki seketika pada substage yang sama sampai mencapai status PASS.

* **🟡 BLOCKED (Tertahan):**
  * Pengerjaan memerlukan input atau keputusan pemilik proyek atas topik yang berstatus `[TERBUKA]` (contoh: penetapan jam operasional pasti sekolah pada `OQ-01`).
  * Dependensi infrastruktur eksternal tidak dapat diakses.
  * **Tindakan:** Hentikan koding pada bagian tersebut, laporkan kepada Pengguna, dan kerjakan substage lain yang independen.

---

## 6. KRITERIA KELAYAKAN UJI MANDIRI & PENGGUNAAN SEKOLAH

### A. Kriteria Kelayakan Uji Coba Mandiri (Developer's Solo Test Gate)
Sistem dinyatakan **LAYAK UNTUK DIUJI COBA SENDIRI DI RUMAH** jika memenuhi checklist berikut:
- [x] Website Unified Portal live di Vercel Edge (`https://eduji-cbt.vercel.app/login`).
- [x] Form login cerdas berhasil membedakan redirect Admin vs Guru.
- [x] Berkas APK `EdUji-Siswa-v1.0.apk` dapat diunduh dan dipasang di HP pengembang tanpa error Play Protect.
- [x] Siswa di HP dapat memilih 8 rombel kelas $\rightarrow$ memilih nama $\rightarrow$ memasukkan 1 ID permanen $\rightarrow$ masuk ke beranda ujian (`D-58`).
- [x] Pengerjaan soal di HP menyimpan jawaban ke Room SQLite secara instan (*offline-first*).
- [x] Layar laptop guru pengawas (W12) menampilkan progres jawaban siswa secara real-time.
- [x] Siswa mengumpulkan ujian dan menerima skor sementara otomatis serta tanda butir esai yang menunggu penilaian guru (`D-54`).

### B. Kriteria Kelayakan Penggunaan di Sekolah (Production Readiness Gate)
Sistem dinyatakan **LAYAK DAN AMAN DIGUNAKAN DI SDIT AL-FARIH** jika memenuhi checklist berikut:
- [x] Inisialisasi Admin pertama kali melalui perintah aman terminal `npm run init-admin` (Zero default password di git, `D-57`).
- [x] Jaringan Wi-Fi sekolah mengaktifkan **AP Client Isolation** dan Host Firewall memblokir port PostgreSQL 5432 & SSH 22 dari subnet siswa (`D-60`).
- [x] Validasi unggahan gambar butir soal dibatasi maksimal 5 MB dengan format JPEG/PNG/WebP (`D-72`).
- [x] Uji simulasi pemadaman listrik/server membuktikan **0 jawaban hilang (RPO = 0)** berkat penyimpanan lokal chip HP siswa (`D-13`, `D-43`).
- [x] Pengiriman lembar jawaban terlambat otomatis ditandai `LATE` dan dapat dinilai penuh oleh Guru tanpa izin Admin (`D-33`, `D-63`).
- [x] Skrip pencadangan database harian 17.00 WITA teruji dapat dipulihkan (*restore*) ke laptop cadangan dalam waktu $< 15$ menit (`D-57`).
- [x] Uji beban (k6 benchmark) membuktikan server stabil melayani 300 pengguna bersamaan dengan waktu respons rata-rata $< 200$ milidetik.

---

*Status Dokumen 12: SOP ini resmi diberlakukan sebagai payung kendali kualitas seluruh pengerjaan selanjutnya. Setiap langkah koding terikat mutlak pada aturan gerbang ini.*
