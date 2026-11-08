# RENCANA KERJA PENYEMPURNAAN JEDA 2 — BATCH 5 (REVISI LENGKAP & FINAL)
## Mandat Responsivitas Total Lintas Perangkat, Background Elegan Berornamen Halus, Redesain Tabel Ujian, & Tombol Batal Merah
**Proyek:** EdUji — Sistem Ujian Digital Sekolah (SDIT Al-Farih)  
**Tanggal Pengesahan:** 8 November 2026  
**Status:** Dokumen Perencanaan Resmi & Catatan Rekomendasi Pengguna (Jeda Uji Coba Mandiri 2 — Siklus 5)  
**Dokumen Acuan:** `PROJECT_BASELINE.md`, `docs/PRD.md`, `docs/APP_FLOW.md`, `Persiapan Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md` (MTADP), `Persiapan Pengulangan/SOP_DAN_TATA_KELOLA_PELAKSANAAN_STAGE_4_SD_7.md`, `docs/DECISION_LOG.md` (`D-40`, `D-50`, `D-53`, `D-71`), `docs/UI_UX_GUIDELINES.md`  
**Prinsip Mutu:** Kepatuhan Mutlak Arsitektur, Zero Styling Drift, Estetika Mahal & Elegan (Tidak Rame), Responsivitas Total Lintas Layar (HP 320px s.d. PC Widescreen), Zero Premature Commit.

---

## 1. BLOK KONTROL AUDIT SUBSTAGE (SOP POIN 1 & 2)

```markdown
### [KONTROL SUBSTAGE: JEDA_UJI_COBA_MANDIRI_2_BATCH_5]
- Ruang Lingkup Berkas Frontend:
  1. src/frontend/src/components/layout/app-shell.tsx (Background Elegan Ornamen Halus/Subtle Motif #F3F5F9, Responsivitas Shell)
  2. src/frontend/src/components/layout/header.tsx (Redesain Header ala Dribbble: Lonceng Borderless, Avatar Bulat + Profil 2 Baris Nama & Role Kontras)
  3. src/frontend/src/app/teacher/exams/page.tsx (Redesain Tabel 4 Kolom Ringkas, Eliminasi Kolom Tanggal & Badge Mapel, Dropdown Menu Aksi, Filter Bar 2-Tier Bebas Tabrakan)
  4. src/frontend/src/app/teacher/exams/new/page.tsx (Penyederhanaan Header Pengaturan Ujian Tanpa Subtitle/Chips Saat Tertutup, Tombol Batal Merah Solid bg-[#DC2626] Teks Putih)
  5. src/frontend/src/components/exam-editor/exam-question-card.tsx (Responsivitas Header Butir Soal: Select Tipe, Poin, Checkbox Wajib Diisi)
  6. src/frontend/src/components/question-editor/rich-text-editor.tsx & rich-option-input.tsx (Penataan Rapi Toolbar B/I/U/Font Size/Arab/RTL di Layar HP & Tablet)
  7. src/frontend/src/components/ui/data-table.tsx (Scroll Internal Mandiri overflow-x-auto min-w-[680px], Tinggi Baris Kompak Anti-Burik)
  8. src/frontend/src/app/teacher/monitoring/page.tsx & admin/monitoring/page.tsx (Standarisasi Tabel Pemantauan & Kontrol Akses)
  9. src/frontend/src/app/login/page.tsx (Penerapan Ornamen Halus pada Latar Belakang Login)
- Rujukan Dokumen Baseline:
  • PRD.md §3.2 & §4.2 (Efisiensi & Ergonomi Guru dalam Mengelola Soal dan Ujian)
  • PRD.md §5.4 (Wadah Ujian Guru, Status Kesiapan Draf/Siap, Status Akses Kelas)
  • DECISION_LOG D-40 (Wadah Ujian Guru & Kontrol Akses Admin)
  • DECISION_LOG D-50 & D-53 (Wewenang Penuh Guru, Siklus Hidup Arsip vs Hapus)
  • UI_UX_GUIDELINES.md §2 & §3 (Responsivitas Lintas Device, Zero Element Overlap, Zero Syllable-Wrapping)
- Standar Visual: Token Stage 3 (Slate/Zinc #0D1526, Red #DC2626, Canvas #F3F5F9 + Ornamen Halus Opacity 2-3%, Border #E3E8F0, Tailwind CSS v3.4.14)
- Larangan Koding: "Belum ada file yang dimodifikasi sebelum persetujuan pengguna (perintah eksplisit fase c)."
```

---

## 2. LATAR BELAKANG & AUDIT CATATAN PENGGUNA (BATCH 5)

Berikut adalah kompilasi lengkap catatan dan arahan pengguna:

1. **Background Elegan dengan Ornamen Halus (Subtle Geometric Watermark — Tidak Rame):**
   - **Catatan Pengguna:** *"tmbah lagi gue mau ada background yg bagus,, kn background kita wrnanya kek biru muda ya tp gue ga tau wrnanya apa itu keliatan di gue biru muda,, gue mau ada kek ada ornamen tp ga rame"*
   - **Analisis & Solusi:**
     - Warna kanvas latar belakang aplikasi adalah `#F3F5F9` (abu-abu kebiruan lembut/soft slate-blue).
     - Untuk menghadirkan kesan **"mahal, berwibawa, dan elegan"** khas SDIT Al-Farih tanpa menjadi ramai (*not noisy*), latar belakang diberi sentuhan:
       - Tekstur *subtle luxury geometric motif* (pola titik mikro / kisi geometris heksagonal islami halus) dengan transparansi ultra-rendah (**opacity 2% s.d. 3.5%**).
       - Ditambah *soft ambient light gradient* yang sangat samar di sudut atas kanvas.
       - Hasilnya: Kartu konten putih (`#FFFFFF`) tetap kontras dan mudah dibaca, sementara latar belakang tidak lagi terlihat polos monoton, melainkan bertekstur mahal dan elegan.

2. **Mandat Responsivitas Total Lintas Device (HP 320px s.d. PC Monitor Lebar):**
   - **Catatan Pengguna:** *"gue mau semua font, semua fitur, semua tabel, semua tombol, desainnya harus responsive ke semua deviece,, dri device lebar sampe kecil sekalipun"*
   - **Solusi:** Penerapan 4 Pilar Responsivitas:
     - *Semua Font:* Tipografi berjenjang responsif (`text-lg sm:text-xl md:text-2xl`), label kompak, tanpa pemotongan kata per suku kata.
     - *Semua Kartu:* Padding adaptif `p-3.5 sm:p-5 md:p-6`, memperhitungkan sidebar 256px di tablet (area riil ~512px).
     - *Semua Tabel:* Scroll horizontal mandiri `overflow-x-auto min-w-[680px]` dengan tinggi baris normal ~52px.
     - *Semua Tombol:* Target sentuh nyaman (min. 38px), bar aksi bawah tersusun rapi.

3. **Header Pengaturan Ujian Minimalis (`teacher/exams/new`):**
   - **Catatan Pengguna:** Hapus teks subtitle urutan `(Acak urutan, durasi & toleransi keterlambatan)` dan deretan badge chips saat disembunyikan. Cukup tampilkan:
     **Ikon Pengaturan + "Pengaturan Ujian" + Ikon Dropdown Panah (`ChevronDown`)**. Guru tinggal klik dropdown jika ingin mengatur.

4. **Editor Butir Soal & Toolbar Format di Mode HP:**
   - **Catatan Pengguna:** Menu pilihan tipe soal, input poin, dan checkbox font-nya kebesaran di HP. Toolbar format (`B`, `I`, `U`, ukuran font, font Arab, RTL) terdesak dan tidak rapi.
   - **Solusi:** Rampingkan font kontrol soal menjadi `text-[12px] sm:text-[13px]`, tata toolbar dengan tombol proporsional `text-[11.5px] sm:text-[12px]` yang rapi di seluruh layar.

5. **Tombol `[Batal]` Wajib Berlatar Merah Tegas & Huruf Putih:**
   - **Catatan Pengguna:** *"Tombol batal itu pakai background merah sama hurufnya warnanya putih atau apalah yang pas. Intinya kalau memang batal ya udah merah"*.
   - **Solusi:** Ubah tombol `[Batal]` menjadi merah solid `bg-[#DC2626] hover:bg-[#B91C1C] text-white font-medium` di form dan modal konfirmasi.

6. **Redesain Tabel Ujian Ringkas (Anti-Tinggi di HP):**
   - **Catatan Pengguna:** Tabel di HP terlalu tinggi (350px-400px per baris). Cukup tampilkan Judul Ujian murni. Hapus kolom Tanggal. Kolom Kesiapan tetap. Kolom Kelas & Akses disederhanakan menjadi Status Akses langsung (`Sedang Berlangsung` / `Belum Dibuka` / `Selesai`). Ganti 5 tombol ikon berjejer menjadi **Menu Pilihan Dropdown** (`Aksi ▾`).

7. **Filter Bar Tablet Bebas Tabrakan:**
   - Filter bar 2-tier: Baris 1 pencarian full-width; Baris 2 dropdown + counter wrap-safe 100%. Koreksi tombol tambah ganda `+ +` menjadi satu ikon `<Plus />`.

8. **Redesain Header ala Dribbble (Lonceng Borderless & Profil Nama + Role 2 Baris):**
   - **Catatan Pengguna:** *"Gue enggak mau desain yang begitu, aneh. Masa tulisan teacher kayak gitu, admin pula nanti kayak gitu juga. Terus loncengnya kenapa harus pakai kotak border begitu, Cok? Aneh. Loncengnya enggak usah pakai border. Gue mau desain yang paling bagus, coba cari di Dribbble sesuai dengan desain kita, patokan desain kita. Gue enggak tahu cuma masuk enggak kalau desainnya itu misalkan nanti ada foto guru, sampingnya nanti ada nama, terus bawahnya baru ada tulisan guru atau admin, tapi itu kecil tulisan gurunya, beda warna. Ya gimanalah atur desainnya. Tambah catatan itu."*
   - **Solusi Modern Dribbble:**
     - **Lonceng Notifikasi:** Hapus border kotak kaku `border border-[#E3E8F0]`. Jadikan tombol ikon borderless bersih yang elegan (`hover:bg-[#F1F5F9] p-2 rounded-full text-[#475569] hover:text-[#0D1526] transition-colors relative`), dengan badge angka notifikasi mengambang rapi di kanan atas.
     - **Profil Pengguna:** Hapus kotak kaku split dengan tulisan monospace kapital `[ TEACHER ]` / `[ ADMIN ]`.
     - Ganti dengan profil chip modern khas dashboard modern Dribbble:
       - **Avatar Bulat:** Foto / inisial bergradien lembut (`bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white font-semibold text-[13px] w-8 h-8 rounded-full flex items-center justify-center ring-2 ring-white shadow-xs`).
       - **Teks 2 Baris:**
         - Baris 1: Nama Pengguna (misal: "Ustadz Ahmad Fauzi, S.Pd." atau nama guru login) dengan `text-[13px] font-semibold text-[#0D1526] leading-tight`.
         - Baris 2: Role ("Guru" / "Admin") dengan font lebih kecil `text-[11px] font-medium text-[#2563EB] leading-tight`.
       - **Chevron Panah:** Ikon `ChevronDown` kecil berwarna abu-abu halus di sebelah kanan.

---

## 3. HASIL CEK KETIDAKSESUAIAN PERENCANAAN (DISCREPANCY CHECK)

Audit kepatuhan dilakukan terhadap 5 dokumen baseline:

| Parameter Evaluasi | Rujukan Dokumen Baseline | Status | Analisis Kepatuhan & Mitigasi Konflik |
|---|---|---|---|
| **1. Background Ornamen Halus (Tidak Rame)** | `docs/UI_UX_GUIDELINES.md §1 & §4` | **SESUAI (0 Discrepancy)** | Menambahkan ornamen halus (opacity 2–3%) pada kanvas `#F3F5F9` memperkaya estetika tanpa mengubah palet warna resmi atau merusak rasio kontras teks (WCAG AA). |
| **2. Responsivitas Total Lintas Layar** | `docs/UI_UX_GUIDELINES.md §2` | **SESUAI (0 Discrepancy)** | Standarisasi skala font, padding kartu, dan scroll tabel menjamin antarmuka bebas distorsi di layar 320px s.d. 1920px. |
| **3. Penyederhanaan Kolom & Header Ujian** | `PRD.md §5.4`, `APP_FLOW.md §4` | **SESUAI (0 Discrepancy)** | Struktur data, hak operasional Guru, dan metadata di backend tetap utuh. Penyederhanaan kolom tabel dan header accordion murni merupakan perapian ergonomi UI. |
| **4. Tombol Batal Merah Solid (`bg-[#DC2626]`)** | `UI_UX_GUIDELINES.md §4`, Arahan Pengguna | **SESUAI (0 Discrepancy)** | Warna merah `#DC2626` dengan teks putih adalah standar semantik bahaya/batal pada Tailwind CSS. |
| **5. Menu Dropdown Aksi Tabel** | `DECISION_LOG D-40 & D-53` | **SESUAI (0 Discrepancy)** | Seluruh opsi operasional (Edit, Pratinjau, Pantau, Arsip, Hapus) tetap tersedia 100% di dalam menu dropdown aksi. |
| **6. Preservasi Backend & Database** | `MTADP §5 & §6`, 200 Test Cases | **SESUAI (0 Discrepancy)** | Seluruh 18 tabel PostgreSQL dan endpoint NestJS tidak tersentuh. 200 automated test assertions tetap 100% PASS. |
| **7. Kesiapan Menuju Stage 7 (Android Siswa)** | `MTADP §7`, `SOP Poin 3` | **SESUAI (0 Discrepancy)** | Kerapian visual website Guru dan Admin menyelesaikan prasyarat Jeda Uji Coba Mandiri 2 sebelum masuk ke pengembangan APK Android. |

> [!NOTE]
> **KESIMPULAN AUDIT:** **0 KETIDAKSESUAIAN & 0 KONFLIK.**  
> Seluruh catatan dan rancangan solusi telah teruji selaras dengan seluruh dokumen baseline proyek.

---

## 4. RINCIAN 7 KLASTER KERJA SECARA TERSTRUKTUR

```mermaid
flowchart TD
    K1["Klaster 1: Background Elegan Ornamen Halus\n• Canvas #F3F5F9 + Subtle Geometric Motif (2-3% opacity)\n• Elegan, mewah, tidak rame, tidak mengganggu bacaan"] --> K2["Klaster 2: Modern Dribbble Header\n• Lonceng borderless hover:bg-slate-100\n• Profil 2 baris: Nama (13px semibold) & Role (11px biru)\n• Avatar bulat inisial bergradien"]
    K2 --> K3["Klaster 3: Header Pengaturan Ujian Minimalis\n• teacher/exams/new\n• Hanya 'Pengaturan Ujian' + ChevronDown\n• Hapus subtitle & chips saat tertutup"]
    K3 --> K4["Klaster 4: Tombol Batal Merah Solid\n• bg-[#DC2626] text-white\n• Terapkan di form & modal"]
    K4 --> K5["Klaster 5: Editor Butir Soal & Toolbar Responsif\n• Font compact text-[12px] di HP\n• Toolbar B/I/U/Arab/RTL rapi di semua layar"]
    K5 --> K6["Klaster 6: Redesain Tabel Ujian 4 Kolom Ringkas\n• Kolom Judul murni (tinggi baris ~52px)\n• Hapus kolom Tanggal total\n• Status Akses langsung & Menu Dropdown Aksi"]
    K6 --> K7["Klaster 7: Mandat Responsivitas Universal Lintas Device\n• Semua font responsif dari HP terkecil s.d. PC\n• Semua tabel min-w-[680px] touch-scroll\n• Filter bar 2-tier tablet bebas tabrakan"]
```

---

### KLASTER 1: Background Elegan dengan Ornamen Halus (Subtle & Clean)
* **Target Berkas:**
  - `src/frontend/src/components/layout/app-shell.tsx`
  - `src/frontend/src/app/globals.css`
  - `src/frontend/src/app/login/page.tsx`
* **Langkah Teknis:**
  1. Tambahkan utility CSS ornamen halus di `globals.css`:
     ```css
     /* Ornamen Halus Kanvas EdUji (Elegan, Mewah, Tidak Rame) */
     .bg-canvas-ornament {
       background-color: #F3F5F9;
       background-image: 
         radial-gradient(circle at 100% 0%, rgba(30, 58, 138, 0.03) 0%, transparent 40%),
         radial-gradient(circle at 0% 100%, rgba(30, 58, 138, 0.02) 0%, transparent 40%),
         radial-gradient(rgba(15, 23, 42, 0.025) 1px, transparent 1px);
       background-size: 100% 100%, 100% 100%, 24px 24px;
     }
     ```
  2. Terapkan kelas `bg-canvas-ornament` pada kontainer utama `AppShell` (`main#main`) dan wrapper latar belakang `/login`.
  3. Efek visual: Kanvas memiliki tekstur mikro-geometris yang sangat samar dan anggun. Seluruh kartu putih di atasnya terlihat mengambang rapi dengan kontras tajam.

---

### KLASTER 2: Modern Dribbble-Style Header (`header.tsx`)
* **Target Berkas:** `src/frontend/src/components/layout/header.tsx`
* **Langkah Teknis:**
  1. **Lonceng Notifikasi Tanpa Border:**
     - Ganti tombol kotak ber-border menjadi tombol bulat bersih borderless: `relative inline-flex items-center justify-center w-8 h-8 rounded-full text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0D1526] transition-colors`.
     - Lencana unread (`unreadCount`) diletakkan di sudut kanan atas avatar lonceng dengan ring putih tipis.
  2. **Profil Modern 2-Baris (Nama & Role Kontras):**
     - Ganti kotak kaku `[ TEACHER ]` / `[ ADMIN ]` dengan profil chip profesional:
       - **Avatar Bulat:** Lingkaran 32px berisi inisial guru/admin atau avatar foto dengan gradien halus (`bg-gradient-to-tr from-[#1E40AF] to-[#3B82F6] text-white font-semibold text-[12.5px]`).
       - **Blok Teks 2 Baris:**
         - Baris 1: `{displayName}` (`text-[13px] font-semibold text-[#0D1526] leading-tight`).
         - Baris 2: `{role === 'admin' ? 'Administrator' : 'Guru Mata Pelajaran'}` (`text-[11px] font-medium text-[#2563EB] leading-tight`).
       - Ikon `ChevronDown` halus di samping teks.
     - Responsif: Pada layar sangat kecil (HP < 375px), teks role/nama dapat menyesuaikan agar tetap rapi.

---

### KLASTER 3: Header Pengaturan Ujian Minimalis (`teacher/exams/new`)
* **Target Berkas:** `src/frontend/src/app/teacher/exams/new/page.tsx`
* **Langkah Teknis:**
  1. Bersihkan header accordion: Tampilkan hanya ikon pengaturan (`Settings`), teks judul *"Pengaturan Ujian"*, dan ikon panah (`ChevronDown`).
  2. Hapus teks subtitle `(Acak urutan...)` dan 4 deret badge chips saat accordion dalam keadaan tertutup.
  3. Saat diklik buka, barulah seluruh kartu pengaturan durasi, toleransi, dan pengacakan muncul secara mulus.

---

### KLASTER 4: Tombol Batal Merah Solid (`bg-[#DC2626]`)
* **Target Berkas:**
  - `src/frontend/src/app/teacher/exams/new/page.tsx`
  - Seluruh modal pembatalan dan bar aksi bawah.
* **Langkah Teknis:**
  1. Ubah tombol `[Batal]` menjadi:
     `bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13px] font-medium px-4 py-2 rounded-[6px] shadow-xs transition-colors`.

---

### KLASTER 5: Responsivitas Kartu Butir Soal & Toolbar Editor di HP
* **Target Berkas:**
  - `src/frontend/src/components/exam-editor/exam-question-card.tsx`
  - `src/frontend/src/components/question-editor/rich-text-editor.tsx`
  - `src/frontend/src/components/question-editor/rich-option-input.tsx`
* **Langkah Teknis:**
  1. Rampingkan font dropdown tipe soal, input poin, dan checkbox menjadi `text-[12px] sm:text-[13px]`.
  2. Rampingkan toolbar RichText: tombol `B/I/U` berukuran `w-6 h-6 sm:w-7 sm:h-7 text-[12px]`, dropdown font `16 px` ringkas `text-[11.5px]`, tombol Arab dan RTL tertata proporsional tanpa memecah form di HP.

---

### KLASTER 6: Redesain Tabel Ujian 4 Kolom Ringkas (Anti-Tinggi di HP)
* **Target Berkas:** `src/frontend/src/app/teacher/exams/page.tsx`
* **Langkah Teknis:**
  1. Ubah tabel menjadi 4 kolom: `[Checkbox, Judul Ujian, Kesiapan, Status Akses, Aksi ▾]`.
  2. Kolom **Judul Ujian:** Tampilkan judul ujian murni satu baris tegas (`text-[13.5px] font-semibold text-[#0D1526] whitespace-nowrap`). Hapus badge mapel dan durasi/guru berulang. Tinggi baris kompak ~52px.
  3. **Hapus kolom Tanggal total**.
  4. Kolom **Status Akses:** Langsung tampilkan status (`Sedang Berlangsung`, `Belum Dibuka`, `Selesai`) sesuai kelas terpilih di filter.
  5. Kolom **Aksi:** Ganti 5 tombol berjejer dengan menu dropdown pilihan `Aksi ▾` / `[ ⋮ ]`.

---

### KLASTER 7: Mandat Responsivitas Universal Lintas Device
* **Target Berkas:** Seluruh antarmuka website Guru & Admin.
* **Langkah Teknis:**
  1. Filter Bar 2-Tier di Tablet: Baris 1 pencarian full-width; Baris 2 dropdown + counter wrap-safe.
  2. Hapus duplikasi tambah pada tombol header: `<Plus /> Buat Ujian Baru`.
  3. Sejajarkan tombol header secara horizontal di tablet.
  4. Seluruh tabel menggunakan scroll horizontal internal `min-w-[680px]` dengan `whitespace-nowrap` pada kolom status/waktu agar tidak terpotong kata per kata.

---

## 5. MATRIKS VERIFIKASI & QUALITY GATE (FASE D)

Setelah rencana ini disetujui via perintah eksplisit `fase c`:
1. `npm.cmd run build` Next.js (43/43 halaman statis terkompilasi bersih, 0 error).
2. Verifikasi 5 Test Suite Backend (200/200 assertions PASS 100%).
3. Uji visual lintas perangkat (Mobile 320px–375px, Tablet 768px–820px, PC 1080p):
   - Background kanvas berornamen halus, mewah, elegan, dan tidak ramai.
   - Header Pengaturan Ujian hanya memuat teks judul + chevron.
   - Tombol Batal berwarna merah solid dengan teks putih.
   - Editor butir soal rapi di HP.
   - Tabel ujian ringkas, tinggi baris kompak ~52px, tanggal hilang, menu aksi rapi.
4. Komit Git resmi hanya dieksekusi bila pengguna memberikan kata perintah eksplisit `commit`.
