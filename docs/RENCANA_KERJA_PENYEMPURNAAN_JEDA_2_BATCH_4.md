# RENCANA KERJA PENYEMPURNAAN JEDA 2 — BATCH 4 (REVISI LENGKAP)
## Responsivitas Mobile/Tablet, Pengaturan Ujian Accordion, Restorasi Data Contoh Tabel Guru, & Pembersihan Global Breadcrumb
**Proyek:** EdUji — Sistem Ujian Digital Sekolah (SDIT Al-Farih)  
**Tanggal Pengesahan:** 7 November 2026  
**Status:** Dokumen Perencanaan Resmi & Hasil Cek Ketidaksesuaian (Jeda Uji Coba Mandiri 2 — Siklus 4)  
**Dokumen Acuan:** `PROJECT_BASELINE.md`, `docs/PRD.md`, `docs/APP_FLOW.md`, `Persiapan Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md` (MTADP), `Persiapan Pengulangan/SOP_DAN_TATA_KELOLA_PELAKSANAAN_STAGE_4_SD_7.md`, `docs/DECISION_LOG.md` (`D-07`, `D-40`, `D-50`, `D-54`, `D-63`, `D-71`), `docs/UI_UX_GUIDELINES.md`  
**Prinsip Mutu:** Kepatuhan Mutlak Arsitektur, Zero Styling Drift, Responsif Lintas Layar (HP, Tablet, PC), Zero Premature Commit, Nol Konflik Menuju Stage 7.

---

## 1. BLOK KONTROL AUDIT SUBSTAGE (SOP POIN 1 & 2)

```markdown
### [KONTROL SUBSTAGE: JEDA_UJI_COBA_MANDIRI_2_BATCH_4]
- Ruang Lingkup Berkas Frontend:
  1. src/frontend/src/app/teacher/exams/new/page.tsx (Accordion Pengaturan Ujian, Form Tanpa Mapel, Tombol Aksi Responsif)
  2. src/frontend/src/app/teacher/exams/page.tsx (Restorasi Data Contoh Ujian, Filter Bar Adaptif, Eliminasi Breadcrumb)
  3. src/frontend/src/app/teacher/monitoring/page.tsx (Restorasi Data Contoh Pemantauan Siswa Live, Eliminasi Breadcrumb)
  4. src/frontend/src/app/teacher/grading/page.tsx (Preservasi Data Contoh Antrean Penilaian Esai)
  5. src/frontend/src/app/teacher/results/page.tsx (Preservasi Data Contoh Rekap Nilai Siswa)
  6. src/frontend/src/app/admin/monitoring/page.tsx (Eliminasi Sisa Breadcrumb File-Explorer)
  7. src/frontend/src/components/ui/data-table.tsx (Scroll Internal Tabel overflow-x-auto min-w-[760px])
- Rujukan Dokumen Baseline:
  • PRD.md §3.2 (Kewenangan Guru Memantau Ujian, Memeriksa Jawaban, Mengoreksi Nilai, & Melihat Semua Kelas)
  • PRD.md §4.2 & §5.4 (Wadah Ujian Dibuat Guru, Akses Dibuka Admin, Guru Memantau Percobaan Siswa)
  • PRD.md §5.8 & §5.9 (Pembedaan Nilai Sementara, Butir Needs Review, Nilai Akhir, & Remedial)
  • APP_FLOW.md §4 (Alur Guru: Bank Soal -> Buat Ujian -> Pemantauan & Penilaian -> Hasil)
  • DECISION_LOG D-40 (Wadah Ujian Guru & Kontrol Akses Admin)
  • DECISION_LOG D-50 (Wewenang Penilaian 100% Milik Guru, Admin Dilarang Menyunting Nilai)
  • DECISION_LOG D-54 (Tampilan Hasil Siswa & Pemantauan Live)
  • DECISION_LOG D-63 (Diskresi Penilaian Jawaban Terlambat LATE Milik Guru)
  • DECISION_LOG D-71 (Pemisahan Tegas Operasional Admin vs Pemantauan & Akademik Guru W13)
- Standar Visual: Keselarasan tokens.css & web.css Stage 3 (Slate/Zinc #0D1526, Canvas #F3F5F9, Border #E3E8F0, Tailwind v3.4.14)
- Larangan Koding: "Belum ada file yang dimodifikasi sebelum persetujuan pengguna (perintah eksplisit fase c)."
```

---

## 2. LATAR BELAKANG & AUDIT TEMUAN PENGGUNA (BATCH 4)

Berdasarkan inspeksi visual pengguna pada browser laptop/tablet dan tangkapan layar yang disertakan:

1. **Card Pengaturan Ujian Accordion (`teacher/exams/new`):**
   - Panel "Pengaturan Ujian" (yang memuat acak urutan soal, acak pilihan jawaban, batasi durasi pengerjaan, dan batasi toleransi keterlambatan) memakan ruang vertikal yang cukup besar.
   - Sesuai arahan pengguna, panel ini wajib dibuat **dapat disembunyikan / ditampilkan (*collapsible accordion*)** seperti kartu pengaturan di dashboard, lengkap dengan tombol toggle buka/tutup dan indikator ringkasan status saat ditutup.

2. **Hilangnya Data Contoh Ujian di Tabel & Desain Filter (`teacher/exams` - Tangkapan Layar 2):**
   - Pengguna mendapati tabel kosong (*"Total: 0 ujian terdaftar"*).
   - **Akar Masalah:** Logika filter isolasi kepemilikan guru yang dipasang pada Batch 3 memfilter data mock berdasarkan nama pengguna (`currentUser.fullName: "Ustadz Aslam, S.Pd."` atau username `"aslam"`), sedangkan data contoh bawaan (*seed/mock exams*) berlabel nama guru lain (`Ustadz Ahmad Fauzi, S.Pd.`). Akibatnya, seluruh 5 data contoh tersembunyi sehingga pengguna tidak dapat menginspeksi desain tabel, badge kesiapan, status kelas, dan tombol aksi.
   - **Solusi Mutlak:** Kembalikan data contoh ujian (*sample exams `e1` s.d. `e5`*) agar selalu tampil penuh di tabel guru. Data contoh ini sangat penting agar pengguna dapat menginspeksi tabel di setiap resolusi layar.

3. **Data Contoh Pemantauan Ujian Guru (`teacher/monitoring`):**
   - Sesuai `PRD.md §3.2, §4.2, §5.4` dan `DECISION_LOG D-50, D-71`, ketika Admin membuka akses ujian (misal Kelas 4A dibuka untuk ujian `e1` Matematika), **Guru adalah pihak utama yang paling penting memantau jalannya ujian** secara real-time.
   - Karena filter kepemilikan kaku di Batch 3, menu pemantauan guru tidak menampilkan ujian `e1` untuk Kelas 4A (`"Belum ada ujian siap untuk Kelas 4A"`).
   - **Solusi Mutlak:** Kembalikan data contoh ujian dan data peserta siswa (`StudentParticipant`) pada menu Pemantauan Guru. Saat guru memilih kelas (atau default ke kelas aktif), guru dapat langsung memantau ujian yang sedang dikerjakan siswa (misal: Ahmad Raihan Pratama - In Progress / Kejadian Keamanan; Budi Santoso - In Progress; Siti Aminah - Sudah Mengirim), melihat butir esai yang perlu diperiksa, serta memeriksa status koneksi siswa.

4. **Preservasi Data Contoh Penilaian & Hasil (`teacher/grading` & `teacher/results`):**
   - Memastikan antrean penilaian manual esai (`INITIAL_GRADING_ITEMS`) dan tabel rekapitulasi hasil ujian (`INITIAL_STUDENT_RESULTS` / `rows`) tetap tampil utuh dengan data contoh siswa (Siswa Contoh D, Siswa Contoh G) untuk memudahkan guru menguji alur penilaian dan unduh rekap Excel.

5. **Tombol Bawah Pecah (*Awkward Wrap*) di Mode HP/Tablet (Tangkapan Layar 1):**
   - Pada form Buat Ujian Baru, tombol `[Batal]` terdorong sendirian di baris atas, sedangkan `[Simpan draf]`, `[Pratinjau]`, dan `[Tandai siap digunakan]` bertumpuk di baris bawah.
   - Penataan harus dirapikan secara responsif di semua perangkat (HP, Tablet, Desktop) menggunakan susunan adaptif (`flex-col-reverse sm:flex-row sm:items-center sm:justify-between`). Standar ini diterapkan pada semua bar aksi tombol baik di website Guru maupun Admin.

6. **Filter Bar Tergencet & Terpotong di Mode HP/Tablet (Tangkapan Layar 2):**
   - Kolom pencarian tertekan hingga placeholder terpotong menjadi *"Q Cari j"*, dropdown `Kelas` dan `Status` saling berebut ruang dengan label *"Total: 0 ujian terdaftar"*.
   - Filter bar wajib dirancang ulang agar responsif: di layar HP kolom pencarian menjadi lebar penuh (`w-full`), filter kelas dan status tertata berdampingan rapi (`grid grid-cols-2 gap-2`), dan metrik total ujian diletakkan secara proporsional.

7. **Scroll Internal Tabel di Seluruh Fitur Website Guru & Admin:**
   - Semua tabel di website (`teacher/exams`, `teacher/monitoring`, `teacher/question-banks`, `teacher/grading`, `teacher/results`, `admin/teachers`, `admin/students`, `admin/classes`, `admin/subjects`, `admin/audit`) harus memiliki batas lebar minimal kolom (`min-w-[760px]` s.d. `min-w-[900px]`) yang dapat di-*scroll* secara horizontal mandiri di dalam kontainer kartu (`overflow-x-auto touch-scroll`). Dengan demikian, tampilan tabel tidak akan memecahkan layout halaman utama di HP dan tablet.

8. **Eliminasi Total Sisa Breadcrumb Bergaya File-Explorer di Seluruh Website:**
   - Masih ditemukan breadcrumb alamat bergaya file-explorer (`EdUji › ... › ...`) di beberapa halaman:
     - `src/frontend/src/app/admin/monitoring/page.tsx:256`
     - `src/frontend/src/app/teacher/exams/page.tsx:261`
     - `src/frontend/src/app/teacher/monitoring/page.tsx:216`
   - Seluruh breadcrumb ini harus dibersihkan secara tuntas dari antarmuka Guru dan Admin.

9. **Kesesuaian Font dan Skala Teks Lintas Layar:**
   - Memastikan hierarki font (`text-xs`, `text-sm`, `text-base`, `text-lg`) menggunakan kelas skala responsif Tailwind CSS (`text-[13px] sm:text-[14px]`, `leading-relaxed`) sehingga proporsional di layar HP, tablet, dan PC/monitor.

---

## 3. HASIL CEK KETIDAKSESUAIAN PERENCANAAN (DISCREPANCY CHECK)

Audit kepatuhan dilakukan secara menyeluruh terhadap 5 dokumen baseline:

| Parameter Evaluasi | Rujukan Baseline | Status | Analisis Kepatuhan & Mitigasi Konflik |
|---|---|---|---|
| **1. Kewenangan Pemantauan Ujian Guru** | `PRD.md §3.2, §4.2`, `DECISION_LOG D-50, D-71` | **SESUAI (0 Discrepancy)** | Guru adalah pemegang kendali akademik dan pengawas utama pengerjaan siswa. Pengembalian data contoh pemantauan siswa (`StudentParticipant`) pada `/teacher/monitoring` memulihkan kemampuan guru untuk mengawasi pengerjaan saat akses dibuka admin. |
| **2. Pemisahan Hak Akses Admin vs Guru** | `PRD.md §5.4`, `APP_FLOW.md §3 & §4`, `DECISION_LOG D-71` | **SESUAI (0 Discrepancy)** | Admin mengendalikan status pembukaan akses kelas (`ExamClassAccess`), sedangkan Guru memantau pengerjaan siswa, memeriksa esai, dan menerbitkan nilai akhir. Keduanya terisolasi bersih tanpa kebocoran hak akses. |
| **3. Preservasi Data Contoh (Mock Data)** | `PROJECT_BASELINE.md`, `SOP Stage 4-7` | **SESUAI (0 Discrepancy)** | Pengembalian data contoh bawaan (`e1` s.d. `e5`) pada `/teacher/exams`, peserta pada `/teacher/monitoring`, antrean pada `/teacher/grading`, dan hasil pada `/teacher/results` menjamin antarmuka dapat diuji penuh tanpa tabel kosong. |
| **4. Accordion Pengaturan Ujian** | `PRD.md §5.4`, `APP_FLOW.md §4`, `DECISION_LOG D-40` | **SESUAI (0 Discrepancy)** | Parameter acak soal, acak opsi, batas durasi, dan batas toleransi keterlambatan tetap tersimpan utuh di state `ExamItem.settings`. Accordion murni merupakan penyempurnaan ergonomi UI agar form lebih ringkas dan tidak melelahkan saat guru membuat banyak soal. |
| **5. Ergonomi Tombol Aksi & Filter Bar Responsif** | `docs/UI_UX_GUIDELINES.md`, `SOP Poin 1` | **SESUAI (0 Discrepancy)** | Mengeliminasi pecahan tombol `[Batal]` di layar HP/tablet dengan penataan `flex-col-reverse sm:flex-row`. Kolom pencarian dilebarkan penuh (`w-full`) di HP agar teks tidak terpotong. |
| **6. Scroll Internal Tabel & Font Scaling** | `docs/UI_UX_GUIDELINES.md`, Stage 3 Tokens | **SESUAI (0 Discrepancy)** | Menjaga lebar kartu tabel dengan `overflow-x-auto min-w-[760px]`, mencegah layout bleeding di layar kecil. Skala font proporsional di HP, Tablet, dan Monitor PC. |
| **7. Eliminasi Breadcrumb File-Explorer** | Arahan Pengguna, `APP_FLOW.md` | **SESUAI (0 Discrepancy)** | Menghapus penanda `EdUji › ...` yang redundan dan menggantikannya dengan judul halaman yang tegas dan tombol kembali tunggal. |
| **8. Kesiapan Menuju Stage 7 (Android Siswa)** | `MTADP §7`, `SOP Poin 3` | **SESUAI (0 Discrepancy)** | Seluruh perbaikan ini murni berada pada lapisan frontend Next.js tanpa merubah DDL 18 tabel PostgreSQL atau kontrak API NestJS, sehingga backend siap 100% melayani aplikasi Android Kotlin Native pada Stage 7. |

> [!NOTE]
> **KESIMPULAN AUDIT:** **0 KETIDAKSESUAIAN (ZERO DISCREPANCY).** Seluruh rencana kerja terbukti selaras 100% dengan dokumen baseline dan tidak menimbulkan konflik struktural di masa kini maupun di Stage 7.

---

## 4. PILAR KESINAMBUNGAN SISTEM (ZERO REGRESSION GUARDRAILS)

1. **Zero Database DDL Mutation:** 18 tabel PostgreSQL tetap utuh tanpa modifikasi struktur kolom maupun tipe data.
2. **Zero Contract Drift:** Kontrak endpoint API backend NestJS tetap 100% stabil.
3. **Preservasi 200/200 Automated Test Assertions:** Seluruh 5 test suite backend (`test:auth`, `test:master-data`, `test:questions`, `test:exams`, `test:export`) wajib mempertahankan status kelulusan 100% PASS (200/200).
4. **Zero Build Error:** `npm run build` Next.js wajib mempertahankan 43/43 halaman statis terkompilasi bersih (0 error).
5. **Zero Premature Commit:** Tidak ada eksekusi `git commit` sebelum ada kata perintah eksplisit `commit` dari pengguna.

---

## 5. RINCIAN 5 KLASTER KERJA SECARA TERSTRUKTUR

```mermaid
flowchart TD
    K1["Klaster 1: Pengaturan Ujian Accordion\n• teacher/exams/new\n• Buka/Tutup dengan tombol toggle\n• Ringkasan status saat ditutup"] --> K2["Klaster 2: Restorasi Seluruh Data Contoh Tabel Guru\n• teacher/exams (daftar contoh e1-e5)\n• teacher/monitoring (peserta live Ahmad, Budi, dll.)\n• teacher/grading & teacher/results"]
    K2 --> K3["Klaster 3: Ergonomi Tombol Responsif Lintas Layar\n• teacher/exams/new & bar aksi global\n• Susunan adaptif di HP, Tablet, PC\n• Eliminasi pemisahan tombol Batal yang canggung"]
    K3 --> K4["Klaster 4: Filter Bar Adaptif, Skala Font & Scroll Internal Tabel\n• Filter bar w-full di HP\n• overflow-x-auto min-w-[760px] di seluruh tabel\n• Font scaling proporsional HP/Tablet/PC"]
    K4 --> K5["Klaster 5: Eliminasi Global Sisa Breadcrumb\n• Hapus EdUji › ... di admin & teacher\n• Tampilan bersih dan profesional"]
```

---

### KLASTER 1: Pengaturan Ujian Accordion (`teacher/exams/new`)
* **Target Berkas:** `src/frontend/src/app/teacher/exams/new/page.tsx`
* **Langkah Teknis:**
  1. Tambahkan state reaktif: `const [isSettingsExpanded, setIsSettingsExpanded] = useState<boolean>(false);` (default ringkas/tertutup).
  2. Rancang header akordeon yang dapat diklik:
     - Ikon pengaturan (`Settings className="w-4 h-4 text-[#64748B]"`).
     - Label judul *"Pengaturan ujian"*.
     - Subtitle deskriptif: *"Acak urutan soal/opsi, batasi durasi, dan batasi toleransi keterlambatan"*.
     - Badge ringkasan status saat tertutup:
       - Badge Durasi: `"Durasi: 60 mnt"` atau `"Durasi: Fleksibel"`
       - Badge Toleransi: `"Toleransi: 15 mnt"` atau `"Toleransi: Bebas"`
       - Badge Acak: `"Acak: Ya"` atau `"Acak: Tidak"`
     - Ikon ekspansi: `ChevronDown` yang berotasi 180° saat terbuka (`transition-transform duration-200`).
  3. Bagian isi akordeon: Menampilkan 4 kartu kontrol (acak urutan soal, acak pilihan jawaban, batasi durasi pengerjaan, dan batasi toleransi keterlambatan) yang muncul mulus saat `isSettingsExpanded === true`.

---

### KLASTER 2: Restorasi Data Contoh Tabel di Seluruh Menu Guru
* **Target Berkas:**
  - `src/frontend/src/app/teacher/exams/page.tsx`
  - `src/frontend/src/app/teacher/monitoring/page.tsx`
  - `src/frontend/src/app/teacher/grading/page.tsx`
  - `src/frontend/src/app/teacher/results/page.tsx`
* **Langkah Teknis:**
  1. **Menu Ujian dan Soal (`teacher/exams/page.tsx`):**
     - Ubah logika penyaringan `filteredExams` agar data contoh bawaan (`MOCK_EXAMS`: `e1` s.d. `e5`) **selalu diikutsertakan** dalam daftar ujian guru saat uji coba / review.
     - Gabungkan ujian yang baru dibuat oleh guru pada sesi aktif dengan data contoh bawaan.
     - Guru dapat melihat 5 baris data contoh ujian (*Latihan Matematika Bab Pecahan*, *Ulangan IPA Siklus Air*, *Evaluasi Bahasa Arab*, *Draf Penilaian Harian IPS*, *Ujian Bahasa Indonesia*) dengan status kelas dan badge kesiapan yang lengkap.
     - Pastikan metrik jumlah *"Total: X ujian terdaftar"* terisi akurat (misal: Total: 4 ujian terdaftar pada tab aktif).
  2. **Menu Pemantauan Ujian Guru (`teacher/monitoring/page.tsx`):**
     - Sesuai `PRD.md §3.2` dan `DECISION_LOG D-50, D-71`, guru memantau jalannya ujian yang dibuka oleh admin.
     - Ubah logika filter `readyClassExams`: Seluruh contoh ujian siap yang terdaftar untuk kelas terpilih (misal Kelas 4A memiliki `e1`) **selalu ditampilkan** agar guru dapat memantau pengerjaan siswa.
     - Ketika kelas 4A dipilih dan ujian `e1` aktif, tampilkan tabel peserta pengerjaan langsung:
       - **Tab Sedang Mengerjakan:** Tampilkan baris peserta live (Ahmad Raihan Pratama - Perpindahan Aplikasi; Budi Santoso - Sedang Mengerjakan).
       - **Tab Sudah Mengirim:** Tampilkan peserta yang telah mengirim lembar jawaban (Siti Aminah, dsb.) dengan status kedatangan (`ON_TIME` / `LATE`), skor sementara, dan butir esai `NEEDS_REVIEW`.
       - **Tab Hasil & Nilai:** Tampilkan rekap skor dan tombol Publikasikan Hasil.
     - Guru dapat menguji modal detail siswa, melihat waktu pengerjaan, dan memeriksa riwayat akses.
  3. **Menu Penilaian (`teacher/grading/page.tsx`) & Hasil (`teacher/results/page.tsx`):**
     - Pastikan antrean penilaian esai 4 butir (`g1` s.d. `g4`) dan tabel rekapitulasi hasil siswa (`rows`) tetap tampil utuh dan interaktif.

---

### KLASTER 3: Perapian Bar Tombol Aksi Responsif Lintas Layar
* **Target Berkas:**
  - `src/frontend/src/app/teacher/exams/new/page.tsx`
  - `src/frontend/src/components/exam-editor/exam-question-card.tsx`
  - Seluruh bar aksi tombol pada Portal Guru & Admin.
* **Langkah Teknis:**
  1. Pada bar aksi bawah `teacher/exams/new/page.tsx`:
     - Ganti struktur flexbox rapuh dengan penataan adaptif:
       ```tsx
       <div className="mt-8 pt-4 border-t border-[#E3E8F0] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
         <Link
           href="/teacher/exams"
           className="w-full sm:w-auto text-center px-4 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors order-2 sm:order-1"
         >
           Batal
         </Link>

         <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto justify-end order-1 sm:order-2">
           <button type="button" onClick={handleSaveDraft} className="flex-1 sm:flex-initial px-4 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]">
             Simpan draf
           </button>
           <button type="button" onClick={() => setIsPreviewModalOpen(true)} className="flex-1 sm:flex-initial px-4 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] inline-flex items-center justify-center gap-1.5">
             <Eye className="w-4 h-4 text-[#64748B]" />
             Pratinjau
           </button>
           <button type="button" onClick={handlePublishClick} className="w-full sm:w-auto px-5 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] shadow-xs">
             Tandai siap digunakan
           </button>
         </div>
       </div>
       ```
     - **Tampilan HP:** Tombol `[Tandai siap digunakan]` tampil tegas membentang penuh di atas, tombol `[Simpan draf]` dan `[Pratinjau]` berdampingan seimbang 50%-50%, dan tombol `[Batal]` diletakkan rapi di paling bawah. Tidak ada tombol yang terisolasi aneh.
     - **Tampilan Tablet & PC:** Tombol `[Batal]` berada di sebelah kiri, sedangkan ketiga tombol aksi lainnya berjajar rapi di sebelah kanan.

---

### KLASTER 4: Filter Bar Adaptif, Skala Font, & Scroll Internal Tabel
* **Target Berkas:**
  - `src/frontend/src/app/teacher/exams/page.tsx`
  - `src/frontend/src/components/ui/data-table.tsx`
  - Tabel master data Guru dan Admin.
* **Langkah Teknis:**
  1. **Filter Bar Adaptif (`teacher/exams/page.tsx`):**
     - Di layar HP (`< sm`): Kotak pencarian diberikan lebar penuh `w-full` dengan padding yang pas agar teks placeholder tidak terpotong menjadi *"Q Cari j"*.
     - Dropdown `Kelas` dan `Status` ditata dalam grid 2-kolom yang proporsional di HP (`grid grid-cols-2 gap-2 w-full`), dan kembali berdampingan sebaris (*inline-flex*) di tablet & PC.
     - Label *"Total: X ujian terdaftar"* diletakkan rapi tanpa berhimpitan dengan dropdown.
  2. **Scroll Internal Tabel Tanpa Merusak Halaman:**
     - Pastikan pembungkus tabel pada [`DataTable`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/components/ui/data-table.tsx) menggunakan:
       `w-full overflow-x-auto touch-scroll border border-[#E3E8F0] rounded-[6px] bg-white`
     - Berikan batas lebar minimal tabel (`<table className="w-full min-w-[760px] ...">`) sehingga di layar HP dan tablet kolom tidak terhimpit (*squeeze*), melainkan dapat digeser (*scroll*) secara horizontal di dalam area tabel kartu.
  3. **Penyesuaian Skala Font Responsif:**
     - Teks judul halaman: `text-[18px] sm:text-[20px] md:text-[22px]`
     - Teks deskripsi & input: `text-[12.5px] sm:text-[13px] md:text-[13.5px]`
     - Teks header & sel tabel: `text-[12px] sm:text-[12.5px]`

---

### KLASTER 5: Pembersihan Global Sisa Breadcrumb File-Explorer
* **Target Berkas:**
  - `src/frontend/src/app/admin/monitoring/page.tsx`
  - `src/frontend/src/app/teacher/exams/page.tsx`
  - `src/frontend/src/app/teacher/monitoring/page.tsx`
* **Langkah Teknis:**
  1. Hapus seluruh elemen breadcrumb yang memuat navigasi segitiga file-explorer:
     - Di `admin/monitoring/page.tsx:256`: Hapus elemen breadcrumb `EdUji › Kontrol Akses Ujian`.
     - Di `teacher/exams/page.tsx:261`: Hapus elemen breadcrumb `EdUji › Ujian dan Soal`.
     - Di `teacher/monitoring/page.tsx:216`: Hapus elemen breadcrumb `EdUji › Pemantauan Ujian`.
  2. Pertahankan judul utama halaman yang tegas, bersih, dan deskripsi fungsi yang langsung terbaca.

---

## 6. MATRIKS VERIFIKASI & QUALITY GATE (FASE D)

Setelah seluruh langkah di atas disetujui pengguna dan dieksekusi pada Fase C, verifikasi ketat akan dilakukan melalui:
1. `npm run build` (Next.js): 43/43 halaman statis terkompilasi bersih (0 error).
2. Verifikasi 5 Test Suite Backend: `test:auth`, `test:master-data`, `test:questions`, `test:exams`, `test:export` (200/200 assertions PASS 100%).
3. Uji responsivitas visual side-by-side pada 3 mode resolusi:
   - Mobile HP: resolusi 375×667 & 412×915
   - Tablet: resolusi 768×1024 & 820×1180
   - Laptop / PC: resolusi 1366×768 & 1920×1080
4. Verifikasi kembalinya seluruh baris data contoh pada tabel Ujian (`teacher/exams`), Pemantauan Siswa Live (`teacher/monitoring`), Penilaian Esai (`teacher/grading`), dan Rekap Hasil (`teacher/results`).
5. Verifikasi fungsionalitas accordion buka-tutup pada Pengaturan Ujian.
6. Presentasi Laporan Hasil Eksekusi $\rightarrow$ Menunggu kata perintah eksplisit `commit` dari pengguna sebelum git commit dilakukan.
