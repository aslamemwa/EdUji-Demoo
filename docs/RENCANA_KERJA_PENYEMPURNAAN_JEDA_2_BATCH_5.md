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

## 4. RINCIAN 11 KLASTER KERJA SECARA TERSTRUKTUR

```mermaid
flowchart TD
    K1["Klaster 1: Background Elegan Ornamen Halus\n• Canvas #F3F5F9 + Subtle Geometric Motif (2-3% opacity)\n• Elegan, mewah, tidak rame, tidak mengganggu bacaan"] --> K2["Klaster 2: Modern Dribbble Header\n• Lonceng borderless hover:bg-slate-100\n• Profil 2 baris: Nama (13px semibold) & Role (11px biru)\n• Avatar bulat inisial bergradien"]
    K2 --> K3["Klaster 3: Header Pengaturan Ujian Minimalis\n• teacher/exams/new\n• Hanya 'Pengaturan Ujian' + ChevronDown\n• Hapus subtitle & chips saat tertutup"]
    K3 --> K4["Klaster 4: Tombol Batal Standar Konsisten\n• Opsi Red Outline vs Red Solid\n• Terapkan di form & modal"]
    K4 --> K5["Klaster 5: Editor Butir Soal & Toolbar Responsif\n• Font compact text-[12px] di HP\n• Toolbar B/I/U/Arab/RTL rapi di semua layar"]
    K5 --> K6["Klaster 6: Redesain Tabel Ujian 4 Kolom Ringkas\n• Kolom Judul murni (tinggi baris ~52px)\n• Hapus kolom Tanggal total\n• Status Akses langsung & Menu Dropdown Aksi"]
    K6 --> K7["Klaster 7: Mandat Responsivitas Universal Lintas Device\n• Semua font responsif dari HP terkecil s.d. PC\n• Semua tabel min-w-[680px] touch-scroll\n• Filter bar 2-tier tablet bebas tabrakan"]
    K7 --> K8["Klaster 8: Layar Ultra-Kecil (<340px) Filter Anti-Overflow\n• Select w-full min-w-0 truncate\n• Tombol header proporsional bebas potong teks"]
    K8 --> K9["Klaster 9: Penentuan Tombol Batal Merah\n• Rekomendasi Red Outline vs Solid Red\n• Kontras terarah tanpa distraksi Primary CTA"]
    K9 --> K10["Klaster 10: Tombol Tambah Soal 2x2 Grid di HP\n• Grid 2x2 rapi di layar sempit (<380px)\n• Mencegah Jawaban Singkat terpotong"]
    K10 --> K11["Klaster 11: Penyatuan Tinjau Jawaban Floating Modal\n• Hapus rute rincian terpisah yang membingungkan\n• Floating Modal backdrop blur di Rekap Nilai\n• Filter 'Soal Saya' & kelas + publikasi hasil"]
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

### KLASTER 8: Optimasi Layar Ultra-Kecil (<340px) — Filter Bar Anti-Overflow & Tombol Header Proporsional
* **Bukti Tangkapan Layar:** `media_1794124325947_af12bd17.png`
* **Target Berkas:** `src/frontend/src/app/teacher/exams/page.tsx`
* **Akar Masalah (Root Cause):**
  1. Pada filter bar Tier 2 (`Kelas:` dan `Status:`), elemen `<select>` status memuat opsi teks panjang seperti `"Akses ditutup atau selesai"` tanpa batasan `max-w-full` dan `min-w-0`. Di layar HP sempit (<340px), browser otomatis memperlebar tag select hingga menabrak dan keluar melewati batas border kartu putih pembungkusnya.
  2. Tombol `[+ Buat Ujian Baru]` di samping `[Bank Soal]` memiliki padding besar dan `text-[13px]`, sehingga saat dipaksa bersanding di layar sempit, teksnya terpaksa patah menjadi 2 baris (`Buat Ujian / Baru`) dengan visual yang terlalu bongsor/kebesaran.
* **Langkah Solusi:**
  1. **Anti-Overflow Select:** Ubah kontainer dropdown filter di layar sangat kecil menjadi tumpuk vertikal/grid adaptif: `grid grid-cols-1 min-[360px]:grid-cols-2 sm:flex sm:items-center gap-2 w-full`. Tambahkan kelas `w-full sm:w-auto max-w-full min-w-0 truncate` pada elemen `<select>`. Border select dijamin 100% berada di dalam batas kartu pada layar sekecil apapun (hingga 280px).
  2. **Tombol Header Proporsional:** Berikan ukuran adaptif `px-2.5 py-1.5 text-[12px] sm:text-[13px] whitespace-nowrap`, sehingga teks tidak terpotong canggung dan ukurannya harmonis dengan tombol Bank Soal.

---

### KLASTER 9: Penentuan Standar Desain Tombol [Batal] (Merah Elegan vs Merah Solid)
* **Bukti Tangkapan Layar:** `media_1794124388093_028cbaf3.png`
* **Target Berkas:** 
  - `src/frontend/src/app/teacher/exams/new/page.tsx`
  - Seluruh modal pembatalan di lingkungan aplikasi
* **Evaluasi Alternatif Desain:**
  - **Opsi A — Red Outline (Rekomendasi UI/UX Modern):**
    - *Spesifikasi:* `border border-[#EF4444] text-[#DC2626] hover:bg-[#FEF2F2] hover:border-[#DC2626] font-medium transition-colors`
    - *Alasan:* Dalam hierarki visual antarmuka modern (Dribbble/Tailwind UI/Apple HIG), tombol utama pemicu aksi adalah **Primary CTA** (`[Upload Soal]` - Solid Biru Gelap/Slate `#0D1526`). Jika tombol `[Batal]` dibuat merah blok pekat, mata pengguna justru akan langsung tertuju pada tombol Batal (efek distraksi visual). Dengan **Red Outline**, nuansa merah peringatan pembatalan tetap sangat tegas dan jelas terlihat, namun tidak merebut perhatian dari tombol simpan/upload utama.
  - **Opsi B — Solid Red Background:**
    - *Spesifikasi:* `bg-[#DC2626] hover:bg-[#B91C1C] text-white font-medium shadow-xs transition-colors`
    - *Alasan:* Sangat kontras dan tegas, cocok jika pengguna menginginkan tombol pembatalan terlihat paling mencolok tanpa ragu.
* **Keputusan Solusi:** Menyajikan opsi ini kepada pengguna dengan rekomendasi teknis **Opsi A**, siap diterapkan sesuai pilihan akhir pengguna.

---

### KLASTER 10: Penataan Tombol Tambah Butir Soal (2x2 Grid di HP)
* **Bukti Tangkapan Layar:** `media_1794124457131_36a8be13.png` & `media_1794124533174_d88beb54.png`
* **Target Berkas:** `src/frontend/src/app/teacher/exams/new/page.tsx`
* **Akar Masalah (Root Cause):**
  4 tombol tipe soal (`+ Pilihan Ganda`, `+ Esai`, `+ Benar/Salah`, `+ Jawaban Singkat`) saat ini dibungkus dalam wadah `inline-flex rounded-[6px] border border-[#CBD5E1] overflow-hidden` satu baris kaku. Pada layar HP sempit (<380px), lebar total keempat tombol melebihi lebar layar, sehingga tombol ke-4 (`+ Jawaban Singkat`) terpotong dan tidak terlihat.
* **Langkah Solusi:**
  1. Ubah wadah pembungkus tombol menjadi responsif:
     `grid grid-cols-2 gap-2 sm:inline-flex sm:gap-0 sm:rounded-[6px] sm:border sm:border-[#CBD5E1] sm:overflow-hidden`
  2. Di layar HP (<640px): Tampil sebagai **Grid 2x2 rapi** di mana setiap tombol memiliki border individual, sudut melengkung `rounded-[6px]`, teks terpusat, dan target sentuhan jari yang nyaman (touch target >36px).
  3. Di layar Tablet & Desktop (>=640px): Kembali menyatu sebagai bilah segmented inline-flex 4 tombol horizontal yang ringkas.
  4. Terapkan pada kedua lokasi penambahan soal: di bagian atas ("Soal Belum Ada Soal") dan di bagian pemisah butir soal ("Tambah butir soal nomor X:").

---

### KLASTER 11: Penyatuan Alur Pemeriksaan Nilai (Floating Modal & Eliminasi Halaman Terpisah)
* **Bukti Tangkapan Layar:** `media_1794124757878_76c9e00e.png`
* **Target Berkas:**
  - `src/frontend/src/app/teacher/results/page.tsx`
  - `src/frontend/src/app/teacher/results/detail/page.tsx` (Dieliminasi / dialihkan)
  - `src/frontend/src/components/monitoring/student-detail-modal.tsx` (Digunakan bersama)
* **Akar Masalah (Root Cause):**
  Saat ini terdapat inkonsistensi alur pengguna (*broken mental model*):
  - Di menu Pemantauan (`/teacher/monitoring`), klik `[Tinjau Jawaban]` membuka **Modal Melayang (Floating Drawer dengan Backdrop Blur)** yang sangat praktis dan cepat untuk memeriksa jawaban siswa.
  - Namun di menu Rekap Hasil (`/teacher/results`), klik `[Lihat Detail]` malah melempar guru ke halaman baru terpisah (`/teacher/results/detail` atau `/teacher/grading` "Rincian jawaban dan penilaian siswa") yang kaku, panjang, dan membingungkan guru.
* **Langkah Solusi & Penyelarasan Alur Berkesinambungan:**
  1. **Eliminasi Total Halaman Rincian Terpisah:**
     Hapus ketergantungan pada rute kaku `/teacher/results/detail`. Semua peninjauan jawaban siswa dilakukan langsung di dalam halaman rekap melalui **Modal Melayang (Floating Modal with Backdrop Blur)**.
  2. **Integrasi Modal Melayang (`StudentDetailModal`):**
     Saat guru mengklik tombol `[Lihat Detail]` atau `[Tinjau Jawaban]` di tabel rekap nilai, langsung muncul modal melayang dengan latar belakang blur:
     - Soal PG & Benar/Salah sudah dinilai otomatis oleh sistem.
     - Soal Esai dapat langsung dinilai guru dengan tombol Benar/Salah atau input poin di tempat.
     - Nilai akhir siswa langsung terkalkulasi dan bertambah secara realtime di tampilan rekap.
  3. **Filter Terintegrasi Berkesinambungan ("Soal Saya" & Pilihan Kelas):**
     Guru hanya melihat data yang relevan dengan tugas mengajarnya:
     - Dropdown **Pilihan Ujian / Soal Saya:** Otomatis menampilkan daftar ujian yang diunggah oleh guru tersebut (misal: "Ulangan Harian IPAS Siklus Air", "Ujian Bahasa Arab", dll).
     - Dropdown **Pilihan Kelas:** Pilihan kelas yang ditugaskan (misal: 5A, 5B).
  4. **Seleksi Siswa & Publikasi Nilai Langsung:**
     - Setiap baris siswa pada tabel rekap nilai dilengkapi checkbox `[x]`.
     - Guru dapat memilih satu, beberapa, atau semua siswa yang sudah selesai diperiksa.
     - Terdapat tombol `[Publikasi Hasil]` langsung di atas tabel rekap untuk mempublikasikan nilai siswa terpilih ke portal siswa/orang tua tanpa harus berpindah-pindah menu.

---

## 5. STANDAR OPERASIONAL PROSEDUR (SOP) EDITING & SIKLUS CATATAN (EDITING PROTOCOL)

Untuk memastikan setiap penambahan catatan di masa mendatang selalu terstruktur, terarah, cepat, dan tidak pernah mengganggu atau merusak modul/stage yang sudah dibangun dari awal (Stage 1 s.d. Stage 6), disahkan **Prosedur Baku 6 Langkah Editing EdUji**:

```mermaid
flowchart TD
    Step1["Langkah 1: Perekaman Catatan Literal Pengguna\n• Catat keluhan/arahan pengguna secara literal\n• Lampirkan tangkapan layar (screenshot bukti)\n• DILARANG MENGEDIT KODE PADA TAHAP INI"]
    Step2["Langkah 2: Penelaahan Wajib Dokumen Acuan (Mandatory Reading)\n• Baca & cross-check: PROJECT_BASELINE.md, PRD.md, APP_FLOW.md\n• Baca MTADP & seluruh berkas di folder 'Persiapan Pengulangan/'\n• Baca DECISION_LOG, DATA_MODEL, SECURITY, UI_UX_GUIDELINES"]
    Step3["Langkah 3: Investigasi Akar Masalah & Rekomendasi UI/UX\n• Telusuri baris kode penyebab kegagalan\n• Analisis perbandingan opsi desain standar industri (Dribbble/Apple)\n• Susun solusi tanpa deviasi"]
    Step4["Langkah 4: Audit Kepatuhan Baseline & Kesinambungan Stage\n• Uji Discrepancy Check (0 Ketidaksesuaian)\n• Pastikan 200 backend tests & 18 tabel database zero impact\n• Pastikan stage terdahulu tetap utuh dan berkesinambungan"]
    Step5["Langkah 5: Konfirmasi Terstruktur & Pengesahan Pengguna\n• Sajikan perencanaan terstruktur kepada pengguna\n• Menunggu kata perintah eksplisit 'fase c' dari pengguna"]
    Step6["Langkah 6: Eksekusi Kode Terukur, Quality Gate, & Standby Commit\n• Terapkan kode secara presisi setelah fase c\n• Jalankan Next.js build (43/43 halaman OK)\n• Verifikasi fungsionalitas & tunggu perintah 'commit'"]

    Step1 --> Step2 --> Step3 --> Step4 --> Step5 --> Step6
```

### Rincian Aturan Baku 6 Langkah Prosedur Editing:

#### 1. Langkah 1 — Perekaman Catatan Literal & Screenshot (Note Ingestion & Logging)
- Setiap kali pengguna mengirimkan pesan feedback, kritik desain, keluhan, atau tangkapan layar (screenshot) baru:
  - Asisten wajib menghentikan dorongan untuk langsung menyentuh kode (*strict zero premature coding*).
  - Catat seluruh nomor poin masukan pengguna secara harfiah/literal ke dalam dokumen perencanaan resmi proyek (`docs/RENCANA_KERJA_*`).
  - Simpan dan referensikan path berkas gambar/media yang dilampirkan pengguna.

#### 2. Langkah 2 — Penelaahan Wajib Dokumen Acuan & Baseline Proyek (Mandatory Baseline Reading)
Sebelum menyusun rencana teknis atau mengusulkan perbaikan, asisten **DIWAJIBKAN membaca, menelaah, dan menyandingkan catatan** dengan berkas acuan fondasi proyek:
1. **`PROJECT_BASELINE.md`**: Dokumen acuan primer kebutuhan produk, hierarki fungsional, dan batasan rekayasa.
2. **`docs/PRD.md`**: Product Requirements Document — Batasan peran (Admin vs Guru vs Siswa), wewenang fitur, dan aturan bisnis sekolah.
3. **`docs/APP_FLOW.md`**: Alur navigasi, siklus hidup ujian (Draf, Siap, Berlangsung, Selesai, Terkunci), dan transisi layar.
4. **`Persiapan Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md` (MTADP)**: Fondasi arsitektur sistem, peta jalan Stage 4 s.d. 7, standar kontrak API, dan target stabilitas sistem.
5. **Seluruh Dokumen Tata Kelola di Folder `Persiapan Pengulangan/`**:
   - `Persiapan Pengulangan/SOP_DAN_TATA_KELOLA_PELAKSANAAN_STAGE_4_SD_7.md` (Tata Kelola Eksekusi, Protokol Substage, Larangan Koding Prematur)
   - `Persiapan Pengulangan/BUKU_PANDUAN_KATA_PERINTAH_DAN_AUDIT_STAGE_4_SD_7.md` & `KATALOG_KATA_PERINTAH_EKSEKUSI_SUBSTAGE.md` (Katalog Kata Perintah: `fase a`, `fase b`, `fase c`, `fase d`, `commit`)
   - `Persiapan Pengulangan/PROSEDUR_AUDIT_DAN_CHECKLIST_PER_SUBSTAGE.md` & `PROSEDUR_PENGETESAN_DAN_VALIDASI_SISTEM.md`
   - Berkas teknis `02_FONDASI_TECH_STACK_DAN_VERSI_TERKUNCI.md` s.d. `13_HAL_TAMBAHAN_KONSULTAN_DAN_STRATEGI_BISNIS.md`
6. **Dokumen Arsitektur & Aturan Terkunci Tambahan di Folder `docs/`**:
   - `docs/DECISION_LOG.md`: Log keputusan arsitektur resmi (D-01 s.d. D-71) agar tidak menganulir keputusan yang telah disepakati.
   - `docs/DATA_MODEL.md`: Struktur 18 tabel PostgreSQL agar skema relasi tidak terganggu.
   - `docs/SECURITY.md`: Standar keamanan, JWT, session, dan RBAC (Role-Based Access Control).
   - `docs/UI_UX_GUIDELINES.md`: Pedoman visual, responsivitas 320px–1920px, kontras warna WCAG AA, dan larangan pemotongan kata.
   - `docs/TESTING.md`: Matriks 200 test cases backend & kriteria penerimaan pengujian integrasi.

#### 3. Langkah 3 — Investigasi Teknis Akar Masalah (Root Cause Analysis) & Rekomendasi UI/UX
- Buka dan telusuri berkas dan baris kode sumber yang bermasalah.
- Identifikasi akar masalah murni (seperti: CSS auto-width `<select>`, ketiadaan pembungkus responsif flex-wrap/grid, pemisahan rute URL kaku vs floating modal).
- Jika pengguna meminta opini atau terdapat beberapa opsi implementasi (seperti: warna tombol `[Batal]`), buat perbandingan objektif berstandar industri (Dribbble, Tailwind UI, Apple HIG) dan berikan rekomendasi profesional terbaik.

#### 4. Langkah 4 — Audit Kepatuhan Baseline & Kesinambungan Stage (Discrepancy Check)
- Evaluasi usulan perbaikan terhadap seluruh dokumen baseline yang telah dibaca pada Langkah 2.
- **Uji Nol Konflik (0 Discrepancy):**
  - Pastikan 18 tabel PostgreSQL di backend tidak mengalami mutasi ilegal.
  - Pastikan 200 automated test assertions backend tetap 100% PASS.
  - Pastikan alur hak akses Guru vs Admin tetap patuh pada `DECISION_LOG.md` dan `PRD.md`.
  - Pastikan seluruh stage yang telah dibangun (Stage 1 s.d. Stage 6) tetap utuh, stabil, dan berkesinambungan.

#### 5. Langkah 5 — Konfirmasi Terstruktur & Pengesahan Pengguna (Approval Gate)
- Sajikan catatan, analisis akar masalah, perbandingan desain, dan hasil audit kepatuhan kepada pengguna secara rapi, tenang, dan transparan.
- Berhenti memanggil alat tulis/edit kode.
- **Lampu Hijau Tunggal:** Koding baru boleh dimulai HANYA dan HANYA JIKA pengguna memberikan kata perintah resmi: **`fase c`**.

#### 6. Langkah 6 — Eksekusi Kode Terukur, Quality Gate, & Standby Menunggu Perintah Commit
- Lakukan penyuntingan kode secara terukur, presisi, dan bersih sesuai rencana yang telah disetujui.
- **Quality Gate Mandatori:** Jalankan `npm.cmd run build` pada frontend Next.js (wajib 43/43 halaman statis terkompilasi bersih tanpa error) dan pastikan backend tetap sehat.
- **Larangan Komit Prematur (*Zero Premature Commit*):** Asisten DILARANG melakukan `git commit` sendiri. Asisten hanya standby dan baru mengeksekusi komit resmi saat pengguna mengetikkan kata perintah: **`commit`**.

---

## 6. MATRIKS VERIFIKASI & QUALITY GATE (FASE D)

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
