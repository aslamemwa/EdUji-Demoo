# RENCANA KERJA PENYEMPURNAAN JEDA 2 — BATCH 2 (PERENCANAAN FORMAL)
## Penyederhanaan Alur Ujian (Google Form Style), Re-Branding Card Login, & Kesiapan Handshake Siswa
**Proyek:** EdUji — Sistem Ujian Digital Sekolah (SDIT Al-Farih)  
**Tanggal:** 7 November 2026  
**Status:** Dokumen Perencanaan Resmi (Tahap Jeda Uji Coba Mandiri 2 — Siklus 2)  
**Prinsip Utama:** Bebas Regresi (*Zero Regression*), Sesuai Prosedur Baku, Kesinambungan Arsitektur Menuju Stage 7.

---

## 1. LATAR BELAKANG & TUJUAN

Berdasarkan evaluasi penggunaan nyata (*pilot review*) dan arahan pengguna:
1. **Identitas & Branding Login:** Mengubah ketergantungan email guru menjadi **Nama Pengguna / ID Akun**, serta menyematkan **semboyan ringkas (tagline 3–4 kata)** di bawah logo EdUji untuk menghadirkan kesan platform ujian digital modern.
2. **Penyederhanaan Birokrasi Mata Pelajaran (Ala Google Form):** Menghilangkan menu kelola mata pelajaran terpisah di Admin yang membingungkan operator sekolah, karena EdUji berfokus sebagai sistem ujian (CBT) yang digunakan saat pekan ujian, bukan ERP kurikulum tahunan.
3. **Keleluasaan Guru (Multi-Rombel Assignment):** Menjamin guru dapat membuat 1 paket ujian sekaligus mencentang beberapa kelas sasaran (misal `3A` dan `3B`) tanpa harus mengulang pembuatan soal.
4. **Kesiapan Layar Ujian Siswa (Stage 7 Handshake):** Memastikan integrasi status ujian per kelas (`NOT_OPEN`, `OPEN`, `COMPLETED`) siap dikonsumsi langsung oleh aplikasi Android Siswa.

---

## 2. PILAR KESINAMBUNGAN SISTEM (CONTINUITY GUARDRAILS)

Untuk mencegah konflik teknis dan regresi di masa depan:
1. **Zero Database Schema Regression:**
   - Skema 18 tabel PostgreSQL tetap dipertahankan. Tabel `subjects` dan `class_groups` tetap menjadi fondasi data yang stabil di backend.
   - Relasi `exam_class_accesses` tetap menjadi otoritas pengendali akses ujian per rombel.
2. **Backward & Forward Compatibility API:**
   - Endpoint autentikasi `POST /auth/login` tetap menerima `username` maupun `email` secara transparan.
   - Endpoint pembuatan ujian `POST /exams` tetap menerima multi-kelas `classes: string[]`.
3. **Preservasi Keamanan & Token Anti-XSS:**
   - Access token JWT tetap tersimpan eksklusif di *in-memory store* (`authStore`).
   - Cookie HttpOnly `refresh_token` tetap aktif untuk *silent refresh*.
4. **Multi-Suite Test Safety (100% PASS Gate):**
   - Seluruh pengujian otomatis (`next build`, `test:api`, `test:e2e`, `test:resilience`, `manual-pilot-test.ts`) wajib tetap 100% hijau sebelum tahap verifikasi dinyatakan tuntas.

---

## 3. DIAGRAM ALUR PROSES OPERASIONAL SISTEM

```mermaid
flowchart TD
    subgraph Guru["1. Guru (Website Guru)"]
        G1["Buka Menu Buat Ujian"] --> G2["Tulis Judul & Mata Pelajaran\n(Mis: Ulangan Matematika Bab Pecahan)"]
        G2 --> G3["Centang Rombel Sasaran\n[✔] 3A  [✔] 3B"]
        G3 --> G4["Simpan / Terbitkan Ujian\n(Status Akses: NOT_OPEN)"]
    end

    subgraph Server["2. Backend & PostgreSQL"]
        G4 --> S1["Simpan Paket Ujian (Exam)"]
        S1 --> S2["Buat Baris Akses Kelas Otomatis:\n• 3A -> NOT_OPEN\n• 3B -> NOT_OPEN"]
    end

    subgraph Admin["3. Admin (Website Admin)"]
        S2 --> A1["Buka Menu Kontrol Akses Ujian"]
        A1 --> A2{"Jadwal Ujian Tiba?\n(Senin 07.30 WITA)"}
        A2 -- Ya --> A3["Klik Tombol [Buka Akses] untuk Rombel 3A"]
        A3 --> S3["Update Status 3A: OPEN"]
    end

    subgraph Siswa["4. Siswa (Aplikasi Android Stage 7)"]
        S3 --> ST1["Siswa Login Tuple Identitas:\n(Pilih Kelas 3A + Nama + ID Siswa)"]
        ST1 --> ST2["Tampil Daftar Ujian Kelas 3A:"]
        ST2 --> ST3["• Matematika: SEDANG DIBUKA (Hijau -> Mulai)"]
        ST2 --> ST4["• B. Indonesia: BELUM DIBUKA (Abu-abu -> Terkunci)"]
        ST2 --> ST5["• PAI: SELESAI (Biru -> Telah Dikerjakan)"]
    end
```

---

## 4. RINCIAN RENCANA PERUBAHAN PER KLASTER (FASE C PLAN)

### KLASTER 1: Re-Branding Card Login & Humanisasi Identitas Akun
* **Target Berkas:**
  - `src/frontend/src/components/auth/login-form.tsx`
* **Langkah Kerja:**
  1. Hapus teks lama: `"SDIT Al-Farih · Portal Administrasi & Guru"`.
  2. Tambahkan elemen semboyan resmi di bawah logo EdUji:
     ```tsx
     <div className="text-[12px] font-semibold text-[#475569] tracking-wide mt-1">
       Ujian Cerdas, Jujur, Akurat
     </div>
     ```
  3. Ganti label input akun:
     - Dari: `EMAIL / USERNAME`
     - Menjadi: `NAMA PENGGUNA / ID AKUN`
  4. Perbarui *placeholder*:
     - Menjadi: `Contoh: gurutest atau fatimah`
  5. Perbaiki teks deskripsi panduan login:
     - Menjadi: *"Silakan masukkan nama pengguna dan kata sandi Anda untuk mengakses portal."*

### KLASTER 2: Perampingan Master Data Admin (Eliminasi Menu Mapel)
* **Target Berkas:**
  - `src/frontend/src/components/admin/master-data-tabs.tsx`
  - `src/frontend/src/components/layout/sidebar.tsx`
* **Langkah Kerja:**
  1. Di `master-data-tabs.tsx`, hapus tab `"Mata Pelajaran"` (`/admin/subjects`).
  2. Fokuskan Master Data Sekolah Admin pada 3 pilar utama:
     - **Akun Guru** (`/admin/teachers`)
     - **Kelas & Rombel** (`/admin/classes`)
     - **Roster Siswa** (`/admin/students`)
  3. Bersihkan pencocokan rute `/admin/subjects` dari navigasi aktif agar operator tidak melihat menu kurikulum yang tidak relevan dengan tugas pengawas/operator ujian.

### KLASTER 3: Penguatan Fleksibilitas Pembuatan Ujian Guru (Multi-Rombel)
* **Target Berkas:**
  - `src/frontend/src/app/teacher/exams/new/page.tsx`
* **Langkah Kerja:**
  1. Pastikan input Judul Ujian dan Mata Pelajaran bersifat ramah dan leluasa: guru dapat memilih mapel standar (Matematika, IPA, IPAS, Bahasa Indonesia, Bahasa Inggris, PAI) secara praktis.
  2. Verifikasi logika pemilihan kelas sasaran (`selectedClasses`): guru dapat mencentang 1 atau banyak kelas sekaligus (misal `3A` dan `3B`).
  3. Saat simpan, sistem secara otomatis menerbitkan data akses per kelas dengan status awal `NOT_OPEN`.

### KLASTER 4: Penyelarasan Kontrol Akses Admin & Kesiapan Stage 7
* **Target Berkas:**
  - `src/frontend/src/app/admin/monitoring/page.tsx`
  - `src/frontend/src/app/teacher/exams/page.tsx`
* **Langkah Kerja:**
  1. Pastikan tabel Kontrol Akses Admin mengelompokkan ujian berdasarkan rombel dan mata pelajaran secara bersih.
  2. Tombol saklar (Buka Akses / Kunci Akses) beroperasi presisi per rombel.
  3. Menyiapkan spesifikasi payload API ketersediaan ujian siswa untuk konsumsi langsung oleh modul Android di Stage 7:
     ```json
     {
       "examId": "uuid",
       "subject": "Matematika",
       "title": "Penilaian Harian Bab Pecahan",
       "accessStatus": "OPEN | NOT_OPEN | COMPLETED",
       "durationMinutes": 60
     }
     ```

---

## 5. RENCANA PENGUJIAN & VERIFIKASI (FASE D PLAN)

Setiap perubahan wajib lolos 5 gerbang pengujian:
1. **Next.js Production Build:** `npm run build` wajib menghasilkan 0 error pada 43 rute.
2. **REST API Contract Suite:** `npm run test:api` (24/24 PASS).
3. **E2E Integration Suite:** `npm run test:e2e` (53/53 PASS).
4. **Resilience & Security Suite:** `npm run test:resilience` (17/17 PASS).
5. **Full System Pilot Test:** `npx ts-node test/manual-pilot-test.ts` (46/46 PASS).
6. **Discrepancy Check (Cek Ketidaksesuaian):** Audit silang sebelum dan sesudah perubahan.

---

## 6. PROTOKOL KEPATUHAN & TAHAP SELANJUTNYA

Sesuai instruksi pengguna:
- **Dokumen ini adalah tahap perencanaan (Fase B).**
- Tidak ada modifikasi kode yang dijalankan sebelum rencana ini ditinjau dan disetujui.
- Tidak ada perpindahan ke Stage 7 sebelum seluruh siklus perbaikan ini diverifikasi dan dikunci permanen melalui Git Commit.
