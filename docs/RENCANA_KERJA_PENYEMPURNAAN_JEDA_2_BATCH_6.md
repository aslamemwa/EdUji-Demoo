# RENCANA KERJA PENYEMPURNAAN JEDA 2 — BATCH 6 (KONSOLIDASI AUDIT, PEMBERSIHAN SIMULASI, STICKY HEADER, EKSPOR HASIL, & RINCIAN FASE EKSEKUSI)
## Kepatuhan Mutlak Dokumen Baseline, Prosedur Standar Editing, dan Eliminasi Total Informasi Simulasi Menuju Kesiapan Uji Aplikasi
**Proyek:** EdUji — Sistem Ujian Digital Sekolah (SDIT Al-Farih)  
**Tanggal Pengesahan:** 9 November 2026  
**Status:** Dokumen Perencanaan Resmi & Rincian Sub-Fase Eksekusi (Siklus Jeda 2 — Batch 6)  
**Dokumen Acuan Wajib:**
1. `PROJECT_BASELINE.md`
2. `docs/PRD.md`
3. `docs/APP_FLOW.md`
4. `Persiapan Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md` (MTADP)
5. `docs/PROSEDUR_STANDAR_EDITING_DAN_SIKLUS_CATATAN.md`
6. `docs/DECISION_LOG.md` (`D-14`, `D-33`, `D-40`, `D-50`, `D-58`, `D-59`, `D-64`, `D-65`, `D-70`, `D-71`, `D-72`)
7. `docs/DATA_MODEL.md` (18 Tabel PostgreSQL ACID)
8. `docs/SECURITY.md` & `docs/UI_UX_GUIDELINES.md`

---

## 1. PEREKAMAN LITERAL CATATAN PENGGUNA (LANGKAH 1 SOP)

1. *"tmbAH catatan"*
2. *"tmbahin header yg ini harus tetep di atas dan g ikut scroll"* (merujuk Foto 1)
3. *"Foto kedua itu tentang ekspor hasil ujian resmi. Itu kan sudah ada tombolnya di menu hasil dan penilaian. Foto yang kedua itu gua ambil di menu publikasi hasil. Intinya yang diekspor hanya nilainya saja, rekap nilai siswa. Itu kan sudah ada tombolnya. Catatannya ini adalah itu harus sesuai kalau di menu hasil dan penilaian kan itu harus sesuai juga dengan yang kita pilih. Tapi ini sudah bagus yang di hasil penilaian, enggak usah dihapus menu yang di hasil penilaian. Itu saja yang menu di publikasi hasil, itu foto kedua. Itu dihapus saja, tidak perlu."* (merujuk Foto 2)
4. *"Catatan nomor tiga, masih banyak tulisan-tulisan simulasi. Kumpulin semua tulisan simulasi. Gabungin catatan-catatan gua tadi sama yang ini. Audit satu per satu. Jangan ngasal."*
5. *"Gue mau langkah keenam itu dibuatkan fase."*

---

## 2. HASIL AUDIT FORENSIK INFORMASI SIMULASI (LANGKAH 2 & 3 SOP)

### A. Database PostgreSQL (`eduji_db`)
* **37 record ujian simulasi** ditemukan di tabel `exams` (30 record `Ujian Simulasi Riwayat`, 6 record `Simulasi Akbar CBT 300 Siswa`, 1 record `Ujian Kosong Tanpa Soal`).
* **Tindakan:** Dibersihkan total via query sanitasi basis data.

### B. Antarmuka Pengguna (UI)
1. **Kotak Kredensial Login (`login-form.tsx` baris 234–257):** Dihapus total 100%.
2. **Tombol "Ulangi Demo Penilaian" (`grading/page.tsx` baris 369):** Dihapus total.
3. **Kartu Ekspor Redundan di Publikasi Hasil (`publication/page.tsx` baris 192–249):** Dihapus total sesuai arahan pengguna. Ekspor rekap nilai siswa tetap berada di menu **Hasil & Penilaian** (`/teacher/results`).
4. **Teks "Prototipe ini..." (`exam-question-card.tsx` baris 347):** Diperbarui menjadi teks resmi operasional sekolah.
5. **Banner Simulasi & Mock Data (`states/page.tsx`, `mock-system.ts`, `mock-monitoring.ts`):** Seluruh istilah 'simulasi', 'demo', dan 'data contoh' dibersihkan menuju data operasional dinas SDIT Al-Farih.

---

## 3. AUDIT KEPATUHAN & PENYELARASAN FITUR (LANGKAH 4 SOP)

1. **Sticky Header (Foto 1):** Header bar diperkuat dengan `sticky top-0 z-50` agar nempel permanen saat halaman di-scroll ke bawah.
2. **Smooth Scrolling:** Ditambahkan `scroll-behavior: smooth` secara global.
3. **Tombol Editor Ujian:**
   - Tombol hijau: `[Unggah Berkas Soal]` &rarr; **`[Impor Soal dari Excel]`**.
   - Tombol hitam: `[Upload Soal]` &rarr; **`[Terbitkan Paket Ujian]`**.
4. **Sinkronisasi Bank Soal:** Pembuatan soal di form ujian baru langsung melakukan auto-persist ke tabel `questions` PostgreSQL agar otomatis muncul di `/teacher/question-banks`.

---

## 4. TATA CARA PENGESAHAN KODING (LANGKAH 5 SOP)

Asisten **STRICT ZERO PREMATURE CODING** (belum ada berkas kode yang diubah). Koding baru akan dieksekusi setelah pengguna memberikan kata perintah resmi:

👉 **`fase c`**

---

## 5. RINCIAN SUB-FASE LANGKAH KEENAM (EKSEKUSI KODE & QUALITY GATE)

* **Fase 6.1 (Tata Letak Global):** Kunci sticky header dengan z-50 dan aktifkan smooth scrolling di `globals.css` & `app-shell.tsx`.
* **Fase 6.2 (Pembersihan Login & Publikasi Hasil):** Hapus kotak kredensial login di `login-form.tsx` dan hapus kartu ekspor redundan di `publication/page.tsx` (Foto 2).
* **Fase 6.3 (Eliminasi Total Simulasi):** Hapus 37 ujian simulasi dari database PostgreSQL dan hapus tombol demo/teks prototipe di `grading/page.tsx` & `exam-question-card.tsx`.
* **Fase 6.4 (Editor Ujian & Bank Soal):** Ganti label tombol `[Impor Soal dari Excel]` & `[Terbitkan Paket Ujian]` serta aktifkan auto-persist pembuatan soal ke tabel `questions` PostgreSQL.
* **Fase 6.5 (Quality Gate Mandatori):** Jalankan `npm run build` di frontend (wajib 44/44 halaman lulus 0 error) dan verifikasi kesehatan backend NestJS.
* **Fase 6.6 (Pelaporan & Standby Commit):** Sajikan laporan berkas yang dimodifikasi dan standby menunggu kata perintah **`commit`**.
