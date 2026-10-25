# AI STAGE 3 PREPARATION REPORT — PERSIAPAN REVISI FRONTEND EDUEXAM
**Dokumen Perencanaan dan Analisis Terarah — Stage 3: Revisi & Penyempurnaan Frontend Prototipe**

- **Tanggal Penyusunan:** 25 Oktober 2026
- **Repositori:** `https://github.com/aslamemwa/EduExamm`
- **Branch Utama:** `main`
- **Commit Terakhir:** `d435795` (*"feat(prototype): refine Stage 3 visual design per Medtech analytics UX reference and add completion recovery report"*)
- **Status Sinkronisasi:** `HEAD` lokal dan `origin/main` 100% tersinkronisasi (*clean working tree*).
- **Status Fase Proyek:** **STAGE 3 (Frontend Prototipe Interaktif)** — *Stage 4 (Backend/Database/API/Android Native) DILARANG DIMULAI.*
- **Status Baseline:** [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) utuh 31.455 byte, hash tidak berubah (0 diff).

---

## 1. Kondisi Repository Terkini

Berdasarkan pemeriksaan langsung pada lingkungan Git dan berkas repositori:
1. **Branch & Commit:**
   - Berada di branch utama: `main`.
   - Commit `HEAD` berada pada `d435795e6045dc774a426c3eb91ddf8c0230a145` (`d435795`).
   - Pelacakan remote (`git status -sb`): `## main...origin/main`. Tidak ada commit yang belum terdorong atau tertinggal.
2. **Kondisi Working Tree:**
   - Working tree bersih (*100% clean*). Tidak ada perubahan lokal (*unstaged* maupun *staged*) yang tertinggal atau berisiko tertimpa.
3. **Integritas Dokumen Baseline:**
   - Berkas `PROJECT_BASELINE.md` berukuran tepat 31.455 byte dan tidak pernah dimodifikasi sepihak.
4. **Hasil Pengujian Otomatis Terakhir:**
   - Suite pengujian otomatis berbasis peramban riil (`prototype/tests/run-tests.ps1` via Edge Headless pada Port 8781) saat ini mencatat **172 LULUS, 0 GAGAL, 0 TIDAK DAPAT DIUJI**.

---

## 2. Sumber yang Dibaca dan Peran Masing-Masing

Pemeriksaan persiapan ini membaca dan memverifikasi berkas-berkas otoritatif berikut:

| Nama Berkas | Lokasi | Peran dan Fokus Analisis |
| :--- | :--- | :--- |
| `PROJECT_BASELINE.md` | Root | **Sumber Otoritas Utama & Tertinggi**. Memuat batas ruang lingkup Stage 3, dua status operasional terpisah, pemisahan hak akses peran, aturan integritas penilaian, dan mandat eksplisit ekspor dua file Excel (§5.12 & §3.1). |
| `docs/DECISION_LOG.md` | `docs/` | **Log Keputusan Proyek**. Memverifikasi status keputusan D-01 s.d. D-48 (khususnya D-20 tentang ekspor 2 file Excel), aturan sistem R-01 s.d. R-13, dan daftar Open Questions (OQ-01 s.d. OQ-32, khususnya OQ-13, OQ-17, OQ-18). |
| `docs/AI_STAGE3_REVISION_REPORT.md` | `docs/` | **Laporan Progres Revisi Stage 3**. Memberikan riwayat pencapaian 172 tes lulus, implementasi per-range rich text, deterministic shuffle, dan pengujian browser otomatis. |
| `docs/AI_RECOVERY_REPORT.md` | `docs/` | **Laporan Pemulihan & Handoff**. Dokumentasi status visual Medtech reference, collapsible section, dan layout responsif. |
| `docs/AI_PROJECT_STATE.md` | `docs/` | **Memori Proyek Berkelanjutan**. Catatan arsitektur dan pedoman kerja kolaboratif AI. |
| `prototype/web/web-core.js` | `prototype/web/` | **Shell Aplikasi Web**. Router in-memory, layout shell, navigasi breadcrumb (`breadcrumbHtml`), dan indikator sesi navbar (`B.session()`). |
| `prototype/web/pages-3.js` | `prototype/web/` | **Halaman Utama Guru & Admin**. Komponen Dashboard Guru (`teacherDash`), kartu ujian (`groupedExams`), daftar ujian (`/exams`), dan navigasi monitoring (`/monitoring`). |
| `prototype/web/pages-2.js` | `prototype/web/` | **Halaman Hasil, Penilaian & Ekspor**. Komponen `/results`, `/grading`, `/publication` (W17), dan simulasi ekspor data Excel. |
| `prototype/web/pages-1.js` | `prototype/web/` | **Halaman Otentikasi**. Komponen formulir login (`/login`) dan pemilihan peran. |
| `prototype/assets/rich.js` | `prototype/assets/` | **Editor Soal Rich-Text**. Toolbar formatting (B, I, U), preset font size lama, dan tombol gambar. |
| `prototype/android/android.js` | `prototype/android/` | **Prototipe Android Siswa**. Simulasi pengerjaan ujian, modal peringatan pelanggaran, dan state sinkronisasi. |
| `prototype/assets/web.css` & `android.css` | `prototype/assets/` | **Stylesheet & Desain Token**. Variabel warna Medtech, layout kartu, tipografi, dan modal dialog. |
| `prototype/tests/stage3-tests.html` | `prototype/tests/` | **Automated Browser Test Suite**. 172 unit & browser assertions untuk seluruh alur prototipe. |

---

## 3. Kebutuhan Baseline yang Wajib Dipertahankan

Seluruh revisi pada Stage 3 wajib tunduk pada batasan `PROJECT_BASELINE.md`:
1. **Batas Ruang Lingkup Stage 3:**
   - Proyek saat ini murni merupakan **prototipe frontend interaktif statis** (HTML5, Vanilla JS, CSS tokens).
   - **DILARANG KERAS** memulai Stage 4: tidak membuat API endpoint riil, tidak membuat skrip migrasi database (PostgreSQL/MySQL), tidak membuat server authentication, dan tidak membuat aplikasi Android native (Kotlin).
2. **Pemisahan Jam Kerja Guru vs Status Sesi Operasional Ujian:**
   - Sesuai baseline §5.3, sesi operasional ujian sekolah dibuka dan dikunci oleh Admin (07.30 - 16.00 WITA) sebagai jendela akses bagi siswa untuk mengerjakan ujian.
   - **Guru berhak bekerja menyusun ujian, mengedit soal, memeriksa esai, dan melihat rekap nilai kapan saja** tanpa dibatasi oleh jam operasional ujian sekolah. Navigasi guru tidak boleh menampilkan indikator yang mengesankan guru diblokir di luar jam operasional.
3. **Integritas Penilaian & Publikasi (§5.10 & §5.11):**
   - Jawaban bertatus `NEEDS_REVIEW` (esai) wajib diperiksa manual oleh guru.
   - Jawaban terlambat dengan status `LATE_NEEDS_EXCEPTION` memerlukan keputusan resmi Admin (D-35) dengan alasan tertulis di Audit Log.
   - Nilai hanya menjadi final dan dapat dipublikasikan setelah seluruh pemeriksaan selesai.
4. **Ekspor Dua File Excel (§5.12 & §3.1):**
   - Sistem wajib menyediakan dua file ekspor terpisah yang dapat diunduh guru secara independen:
     - **File 1 (Rekap nilai):** Kolom `Nama`, `Kelas`, `Pelajaran`, `Nilai`.
     - **File 2 (Rincian jawaban):** Kolom `Nama`, `No. soal`, `Jawaban siswa`, `Kunci`.
   - Data ujian tetap tersimpan aman di server setelah proses unduh selesai.
5. **Penyimpanan Lokal Jawaban Siswa (§5.8 & §5.9):**
   - Jawaban siswa yang belum tersinkronisasi wajib tersimpan di penyimpanan lokal perangkat dan tidak boleh dihapus atau digantikan dengan attempt baru saat terjadi kegagalan jaringan.

---

## 4. Pemetaan Rencana Revisi Terpadu (Bagian A – H)

Berikut adalah pemetaan mendalam untuk setiap bagian yang diminta pengguna, mengidentifikasi berkas terkait, baris/fungsi target, rencana perubahan spesifik, dan potensi risiko regresi:

### A. Dashboard Guru
- **Berkas Target:** [`prototype/web/pages-3.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js) (fungsi `teacherDash` dan `groupedExams`), [`prototype/assets/web.css`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/web.css).
- **Kondisi Aktual:**
  - `teacherDash` saat ini memuat section `Perlu ditindaklanjuti` dan `Ujian saya`.
  - Fungsi `groupedExams(mine)` saat ini menampilkan **semua** ujian milik guru termasuk yang berstatus `DRAFT` (`Kuis Perkalian (draf)`).
  - Kartu ujian saat ini menampilkan rincian soal seperti `15 soal (10 PG, 5 Esai)` dan dikelompokkan hanya berdasarkan Kelas (tanpa sub-pengelompokan mata pelajaran).
- **Rencana Perubahan:**
  1. *Pertahankan:* Bagian `Perlu ditindaklanjuti` tetap dipertahankan penuh (antrean esai, remedial, pengecualian).
  2. *Filter Aktif:* Pada bagian `Ujian saya`, filter array ujian agar **hanya menampilkan ujian yang sedang berlangsung / aktif** (`e.st === "OPEN"`). Draf (`DRAFT`) dan ujian mendatang yang belum dibuka ditiadakan dari dashboard dan diarahkan ke menu `/exams`.
  3. *Pengelompokan Kelas & Mapel:* Susun struktur kartu secara hierarkis: Header `Kelas` (misal: `Kelas 3A`), lalu daftar kartu per `Mata Pelajaran` (misal: `Bahasa Indonesia`, `Matematika`).
  4. *Pembersihan Metadata:* Hapus string rincian tipe soal (hilangkan `"10 PG, 5 Esai"`). Tampilkan hanya: Nama Kelas, Mata Pelajaran, Tanggal Pelaksanaan, Jumlah Siswa Mengumpulkan (`submittedCount`), dan Jumlah Siswa Belum Mengumpulkan (`unsubmittedCount`).
  5. *Visualisasi Donat:* Tambahkan komponen visualisasi ring/donat SVG inline (`viewBox="0 0 36 36"`) yang bersih untuk membandingkan rasio siswa yang sudah vs belum mengumpulkan secara proporsional.
  6. *Tombol Aksi:* Pasang tombol aksi utama **"Pantau ujian"** yang mengarahkan guru langsung ke halaman pemantauan ujian tersebut (`A.go('/monitoring?exam=...')`).
  7. *Empty State:* Sediakan tampilan kosong yang rapi jika tidak ada ujian yang sedang berlangsung: *"Tidak ada ujian yang sedang berlangsung saat ini. Seluruh draf dan jadwal ujian dapat dikelola melalui menu Ujian & Soal."*
- **Risiko & Mitigasi Regresi:**
  - *Risiko:* Perubahan filter di `groupedExams` berpotensi memengaruhi halaman lain jika fungsi tersebut dipakai bersama.
  - *Mitigasi:* Berikan parameter mode atau buat fungsi khusus `activeDashboardExams(mine)` agar tidak mengubah pemanggilan di halaman lain.

---

### B. Navigasi dan Breadcrumb
- **Berkas Target:** [`prototype/web/web-core.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/web-core.js) (fungsi `breadcrumbHtml`, `renderLayout`, dan `B.session`).
- **Kondisi Aktual:**
  - Fungsi `breadcrumbHtml(path)` pada baris 110-128 menghasilkan breadcrumb berulang `Home > Dashboard` pada halaman utama `/dashboard`, padahal sidebar navigasi sudah aktif menyorot item "Dashboard".
  - Pada baris 138-147, `renderLayout` menyertakan `B.session()` ("Sesi operasional aktif · kunci 16.00 WITA") di navbar atas untuk SEMUA peran pengguna (Admin dan Guru). Hal ini menimbulkan miskonsepsi bahwa guru hanya boleh bekerja pada jam operasional.
- **Rencana Perubahan:**
  1. *Kondisional Breadcrumb:* Modifikasi `breadcrumbHtml`: jika path adalah `/dashboard` (atau root dashboard), jangan cetak markup breadcrumb `Home > Dashboard`. Breadcrumb hanya dicetak jika berada pada halaman bertingkat (misal: `Ujian > Edit Soal` atau `Hasil > Pemeriksaan`).
  2. *Judul Halaman:* Pastikan judul halaman (`.page-head h1` / `.page-title`) tetap tampil jelas dan elegan.
  3. *Indikator Sesi Navbar:*
     - Untuk peran `admin`: Pertahankan `B.session()` lengkap dengan status kunci sesi, karena Admin memegang kendali operasional server sekolah.
     - Untuk peran `teacher`: Sembunyikan atau sederhanakan indikator sesi pada navbar Guru (hilangkan teks "kunci 16.00 WITA" yang membingungkan), sehingga guru memahami bahwa mereka bebas menyusun materi dan menilai ujian di luar jam sesi siswa.
  4. *Desain Navbar:* Pertahankan arsitektur navbar yang sudah ada tanpa perombakan besar-besaran.
- **Risiko & Mitigasi Regresi:**
  - *Risiko:* Breadcrumb pada halaman detail (`/questions`, `/grading`, `/results`) tersembunyi secara tidak sengaja.
  - *Mitigasi:* Logika kondisional dibatasi secara spesifik pada `path === "/dashboard"`.

---

### C. Halaman Ujian dan Soal (`/exams`)
- **Berkas Target:** [`prototype/web/pages-3.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js) (fungsi `examsList`, `renderExamRow`), [`prototype/assets/web.css`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/web.css).
- **Kondisi Aktual:**
  - Menampilkan daftar seluruh ujian, pencarian, filter status, dan tombol aksi pembuatan ujian.
  - Tingkat kepadatan visual saat ini cukup tinggi dengan banyak badge dan tombol berjejer.
- **Rencana Perubahan:**
  1. *Tempat Utama Pengelolaan Draf:* Pastikan seluruh ujian draf (`DRAFT`), terjadwal (`SCHEDULED`), maupun arsip selesai (`CLOSED`) dapat dicari, disaring, dan dikelola dengan nyaman di halaman ini.
  2. *Reduksi Kepadatan Visual:* Sesuaikan margin, padding antar baris, dan ukuran font agar tabel desktop bernapas lega dengan hierarki visual yang jelas.
  3. *Pertahankan Seluruh Fitur Baseline:*
     - Tombol "Buat Ujian Baru".
     - Pencarian teks dan dropdown filter status/kelas/mapel.
     - Kolom data penting: Judul Ujian, Kelas, Mata Pelajaran, Tanggal, dan Status.
     - Akses aksi: Kelola Soal (`/questions`), Edit Pengaturan Ujian, Duplikasi, dan Hapus (untuk draf).
  4. *Penyajian Responsif:* Pertahankan tabel desktop yang bersih dengan scroll horizontal aman, serta tampilan kartu ringkas (*compact cards*) pada layar mobile (<768px).
- **Risiko & Mitigasi Regresi:**
  - *Risiko:* Fungsi filter pencarian real-time atau dropdown status terputus.
  - *Mitigasi:* Pertahankan event listener `oninput` dan `onchange` yang memicu re-render tabel.

---

### D. Hasil dan Penilaian (`/monitoring`, `/results`, `/publication`)
- **Berkas Target:** [`prototype/web/pages-3.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js) (`monClasses`, `monExams`), [`prototype/web/pages-2.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-2.js) (`/results`, `/grading`, `/publication` W17).
- **Kondisi Aktual:**
  - Header navigasi pemantauan saat ini menggunakan penomoran kaku: `1. Pilih kelas` dan `2. Pilih ujian Kelas 3A`.
  - Alur pemeriksaan esai (`/grading`), pengecualian keterlambatan (`LATE_NEEDS_EXCEPTION`), dan publikasi nilai sudah berfungsi secara in-memory.
- **Rencana Perubahan:**
  1. *Penamaan Judul Natural:*
     - Ubah `1. Pilih kelas` menjadi **"Pilih Kelas"**.
     - Setelah kelas dipilih, ubah `2. Pilih ujian Kelas X` menjadi judul kontekstual alami: **"Pilih Ujian — Kelas X"**.
  2. *Navigasi Kembali:* Sediakan tautan balik yang jelas (misal: `"← Kembali ke Daftar Kelas"`).
  3. *Pertahankan Alur Integritas Penilaian:*
     - Pemeriksaan manual esai (`/grading`) oleh guru.
     - Penanganan jawaban terlambat (`LATE_NEEDS_EXCEPTION`) yang menunggu keputusan Admin (`D-35`).
     - Alur remedial dan pembatasan publikasi sebelum pemeriksaan tuntas.
  4. *Implementasi Nyata Dua Tombol Ekspor Excel:* (Lihat Bagian 5 untuk detail kolom).
- **Risiko & Mitigasi Regresi:**
  - *Risiko:* Suite tes otomatis yang memeriksa teks judul `"1. Pilih kelas"` dapat mengalami kegagalan.
  - *Mitigasi:* Perbarui penegasan tes pada `stage3-tests.html` agar mencocokkan judul baru `"Pilih Kelas"`.

---

### E. Editor Soal Rich-Text
- **Berkas Target:** [`prototype/assets/rich.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/rich.js), [`prototype/web/pages-3.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js).
- **Kondisi Aktual:**
  - Memiliki fitur pemformatan teks per-range (Bold, Italic, Underline) menggunakan pembungkus `<span>` inline.
  - Terdapat preset font size lama (`SIZES = [["Kecil", 12], ["Normal", 16], ["Besar", 22], ["Judul", 30]]`).
  - Pengaturan ukuran font kustom saat ini memerlukan penekanan tombol terpisah `"Terapkan"`.
  - Tombol penambahan gambar berupa tombol teks panjang bertuliskan `"Gambar"`.
- **Rencana Perubahan:**
  1. *Hapus Preset Lama:* Singkirkan tombol preset `"Normal"`, `"Besar"`, dan `"Judul"` dari toolbar.
  2. *Input Numerik px Terbuka:* Sediakan kontrol input angka langsung bertipe `number` (`<input type="number" min="10" max="48" value="16" class="rich-size-input">`) disertai label satuan `"px"`.
  3. *Penerapan Langsung (Tanpa Tombol Terapkan):* Terapkan perubahan ukuran font secara instan pada event `input` dan `change` ke rentang teks yang sedang dipilih pengguna.
  4. *Preservasi Seleksi Teks:* Simpan pointer rentang seleksi aktif (`savedRange`) saat kursor berpindah ke input angka, agar saat nilai font size diubah, seleksi teks tidak hilang dan perubahan ukuran diterapkan secara tepat pada teks target.
  5. *Ikon Gambar Ringkas:* Ganti tombol teks panjang dengan tombol ikon gambar SVG ringkas (ikon `Image` Lucide 16x16).
  6. *Aksesibilitas & Tooltip:*
     - Pada desktop: berikan atribut `title="Tambahkan gambar"` sebagai tooltip natif browser.
     - Pada mobile & screen-reader: sediakan atribut `aria-label="Tambahkan gambar"` yang ramah aksesibilitas.
  7. *Batasan Keputusan OQ-13:* Tetap gunakan placeholder simulasi penyisipan gambar dan jangan menambahkan validasi biner atau aturan upload server yang belum disepakati di baseline.
- **Risiko & Mitigasi Regresi:**
  - *Risiko:* Perubahan mekanisme input font size dapat merusak suite pengujian pemformatan teks di `stage3-tests.html` (Suite 5).
  - *Mitigasi:* Pastikan fungsi `applyFontSize(px)` tetap mengeksekusi manipulasi DOM inline span styling yang kompatibel dengan runner tes.

---

### F. Prototipe Android Siswa
- **Berkas Target:** [`prototype/android/android.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/android/android.js), [`prototype/assets/android.css`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/android.css).
- **Kondisi Aktual:**
  - Menyimulasikan aplikasi ujian mobile siswa dengan navigasi nomor soal, pilihan ganda, dan esai.
  - Peringatan perpindahan aplikasi saat ini menggunakan dialog modal standar.
- **Rencana Perubahan:**
  1. *Peningkatan Tipografi:* Naikkan keterbacaan teks soal (ukuran font minimal 16px, line-height 1.5, warna teks Slate-900 di atas latar kartu putih).
  2. *Status Loading Eksplisit Sesuai Proses:*
     - Saat memuat data ujian: tampilkan status eksplisit **"Memuat ujian…"**.
     - Saat siswa memilih opsi/mengetik: tampilkan status **"Menyimpan jawaban…"** (ke penyimpanan lokal).
     - Saat sinkronisasi jaringan: tampilkan status **"Menyinkronkan jawaban…"**.
  3. *Ikon Peringatan Segitiga:* Tampilkan ikon peringatan segitiga dengan tanda seru (`AlertTriangle` SVG warna amber) pada dialog peringatan perpindahan aplikasi disertai teks edukatif yang tegas.
  4. *Konsistensi Visual Status:* Selaraskan bobot visual ikon dan teks status peringatan dengan sistem desain Admin dan Guru tanpa mengganti seluruh ikon status secara berlebihan.
  5. *Disclaimer Batasan Sistem Operasi (OQ-17):* Cantumkan keterangan faktual dalam dokumentasi dan dialog bahwa deteksi perpindahan aplikasi pada prototipe web dibatasi oleh kemampuan event browser (`blur` / `visibilitychange`), dan aplikasi Android produksi nantinya tetap tunduk pada batasan sandbox sistem operasi Android (tidak dapat menjamin pemblokiran 100% pada fitur sistem seperti floating window atau quick setting).
  6. *Ketentuan Penyimpanan Lokal:* Pertahankan jawaban lokal di `localStorage`. Jangan menghapus jawaban atau membuat attempt baru jika terjadi gangguan koneksi.
- **Risiko & Mitigasi Regresi:**
  - *Risiko:* Penggantian status loading mengganggu alur timer atau perpindahan soal.
  - *Mitigasi:* State loading dibuat non-blocking terhadap input siswa kecuali saat inisialisasi awal.

---

### G. Halaman Login
- **Berkas Target:** [`prototype/web/pages-1.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-1.js) (fungsi `loginForm`), [`prototype/assets/web.css`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/web.css).
- **Kondisi Aktual:**
  - Halaman login saat ini berupa satu kotak kartu login di tengah layar dengan tab pilihan peran.
- **Rencana Perubahan:**
  1. *Panel Ilustrasi Vektor (Desktop):* Pada layar desktop (lebar ≥ 900px), buat tata letak split 2-kolom:
     - Kolom visual: Berisi ilustrasi vektor SVG bertema ujian sekolah (lembar kertas ujian dengan centang hijau, pensil, dan buku) dengan gaya minimalis, latar soft `#EDF2FF`, dan aksen warna Indigo (`#3B5BDB`). Bukan foto stok generik.
     - Kolom formulir: Formulir login bersih dengan pemilihan peran, kredensial cepat untuk demo, dan tombol masuk.
  2. *Penyesuaian Mobile:* Pada layar kecil / mobile (< 900px), sembunyikan atau perkecil panel ilustrasi agar pengguna mobile tidak perlu melakukan scrolling panjang untuk mencapai tombol login.
- **Risiko & Mitigasi Regresi:**
  - *Risiko:* Tata letak baru merusak fungsionalitas pengisian kredensial otomatis demo.
  - *Mitigasi:* Struktur form dan ID input (`login-role`, `login-btn`) tetap dipertahankan 100%.

---

### H. Admin Dashboard dan Fitur Admin
- **Berkas Target:** [`prototype/web/pages-3.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js) (`adminDash`, `adminExams`, master data), [`prototype/assets/web.css`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/web.css).
- **Kondisi Aktual:**
  - Admin memiliki kendali sesi operasional, statistik sistem, dan master data.
- **Rencana Perubahan:**
  1. *Penyelarasan Desain Visual:* Sederhanakan kepadatan visual mengikuti estetika minimalis halaman Guru (padding proporsional, border tipis, palet Slate/Indigo).
  2. *Pertahankan Seluruh Kontrol Otoritas Admin:*
     - Kontrol sesi operasional ujian (Buka Sesi, Kunci Sesi, Override Darurat).
     - Pengelolaan data master: Kelas, Siswa, Guru, dan Mata Pelajaran.
     - Penegakan pemisahan peran: Admin tidak melakukan pemeriksaan esai (kewenangan Guru), Guru tidak membuka kunci sesi global sekolah (kewenangan Admin).
     - Audit Log permanen: Seluruh aksi operasional darurat dan keputusan pengecualian jawaban terlambat tercatat permanen.
- **Risiko & Mitigasi Regresi:**
  - *Risiko:* Penyederhanaan visual menghapus tombol darurat operasional.
  - *Mitigasi:* Seluruh tombol aksi operasional tetap dipertahankan dengan tata letak yang lebih terstruktur.

---

## 5. Ketentuan Ekspor Dua File Excel dan Analisis Lintas Sumber

Pemeriksaan mendalam terhadap `PROJECT_BASELINE.md` dan `docs/DECISION_LOG.md` menghasilkan fakta otoritatif berikut:

### 1. Rujukan Otoritatif Baseline
Ketentuan ekspor Excel diatur secara tegas pada dua bagian di `PROJECT_BASELINE.md`:
- **Bagian 5.12 Format dan Mekanisme Ekspor (baris 373–380):**
  > *"Sediakan dua ekspor Excel:*
  > *1. Ringkasan nilai (`Nama`, `Kelas`, `Pelajaran`, `Nilai`).*
  > *2. Detail jawaban, kunci sesuai kewenangan, skor, dan status pemeriksaan (`Nama`, `No. soal`, `Jawaban siswa`, `Kunci`).*
  > *Hasil ekspor harus sesuai dengan data server dan hak akses pengguna."*
- **Bagian 3.1 Alur Guru (baris 67):**
  > *"Guru mengunduh dua file Excel terpisah: rekap nilai siswa (`Nama`, `Kelas`, `Pelajaran`, `Nilai`) dan rincian jawaban siswa (`Nama`, `No. soal`, `Jawaban siswa`, `Kunci`). Hasil ujian tetap tersimpan di sistem setelah diunduh."*

### 2. Spesifikasi Kolom Kedua File Ekspor
Sistem menyediakan dua tombol aksi terpisah pada antarmuka hasil ujian:
1. **File 1 — Rekap Nilai Siswa:**
   - *Kolom Wajib:* `Nama`, `Kelas`, `Pelajaran`, `Nilai`.
   - *Tujuan:* Laporan ringkas nilai akhir per kelas untuk arsip guru dan input rapor.
2. **File 2 — Rincian Jawaban Siswa:**
   - *Kolom Wajib:* `Nama`, `No. soal`, `Jawaban siswa`, `Kunci`.
   - *Tujuan:* Analisis butir soal, transparansi pemeriksaan, dan tindak lanjut remedial.

### 3. Klarifikasi Hubungan Baseline §5.4, D-20, dan OQ-17
- Pada instruksi pengguna disebutkan: *"periksa PROJECT_BASELINE.md, khususnya bagian 5.4, untuk ketentuan ekspor Excel... Periksa juga docs/DECISION_LOG.md, termasuk OQ-17."*
- **Hasil Verifikasi Faktual Repositori:**
  1. Di `PROJECT_BASELINE.md`, bagian **5.4** berjudul **"Manajemen Ujian"** (mengatur draf ujian, aktivasi, dan jadwal ujian). Ketentuan spesifik ekspor dua file Excel berada pada **Bagian 5.12** dan **Bagian 3.1**.
  2. Di `docs/DECISION_LOG.md`, ketentuan dua file ekspor Excel tercatat resmi sebagai **Keputusan D-20**:
     > `D-20 | Ekspor Excel: format dua file terpisah (§5.12) | Disetujui | 2026-10-21 | File 1: Rekap nilai (Nama, Kelas, Pelajaran, Nilai). File 2: Rincian jawaban (Nama, No. soal, Jawaban siswa, Kunci). Format .xlsx. Data tetap tersimpan di server setelah ekspor.`
  3. Di `docs/DECISION_LOG.md`, **OQ-17** membahas topik yang sama sekali berbeda:
     > `OQ-17 | Mekanisme teknis deteksi perpindahan aplikasi di Android | Terbuka | 2026-10-21`
- **Kesimpulan Faktual:**
  Tidak ada kontradiksi maupun konflik antara baseline dan catatan keputusan proyek. Mandat ekspor dua file Excel berstatus **DISETUJUI (APPROVED)** pada baseline §5.12 dan D-20. Kedua file diunduh secara independen oleh guru dan data ujian tidak dihapus dari server setelah unduhan selesai.

---

## 6. Keputusan Terbuka (Open Questions) yang Relevan

Untuk menjaga batasan Stage 3 dan menghindari pengambilan keputusan sepihak, berikut adalah daftar Open Questions yang relevan beserta batasannya dalam revisi ini:

| ID | Topik Keputusan | Status | Batasan pada Revisi Frontend Prototipe Stage 3 |
| :--- | :--- | :--- | :--- |
| **OQ-13** | Modifikasi profil sekolah & batas upload gambar | **Terbuka** | Jangan membuat pembatasan ukuran file biner (MB) atau format gambar produksi baru. Pada editor soal, sediakan mock/simulasi penyisipan gambar SVG ringkas. |
| **OQ-17** | Deteksi perpindahan aplikasi di Android | **Terbuka** | Jangan menjanjikan bahwa prototipe web atau aplikasi Android dapat memblokir kecurangan OS 100%. Gunakan simulasi peringatan berbasis event browser `blur` / `visibilitychange` dengan dialog segitiga yang informatif. |
| **OQ-18** | Penyimpanan offline jawaban siswa di Android | **Terbuka** | Mekanisme database offline native (Room vs SQLite) adalah domain Stage 4. Di prototipe Stage 3, pertahankan penyimpanan in-memory dan `localStorage` tanpa menghapus antrean saat offline. |
| **OQ-31** | Format detail file ekspor (.xlsx binary vs CSV compatible) | **Terbuka** | Pada prototipe statis, hasilkan simulasi unduhan berkas tabular yang kompatibel dan dapat langsung dibuka di Microsoft Excel dengan nama file yang membedakan Rekap Nilai dan Rincian Jawaban. |

---

## 7. Urutan Langkah Implementasi Terarah (Untuk Prompt B)

Untuk meminimalkan penggunaan token dan menghindari perubahan silang yang berisiko regresi, urutan implementasi pada Prompt B dirancang secara bertahap dan terisolasi:

```mermaid
flowchart TD
    Step1["Langkah 1: Navigasi & Breadcrumb<br/>(web-core.js)"] --> Step2["Langkah 2: Dashboard Guru<br/>(pages-3.js & web.css)"]
    Step2 --> Step3["Langkah 3: Halaman Ujian & Soal<br/>(pages-3.js)"]
    Step3 --> Step4["Langkah 4: Hasil, Penilaian & Ekspor Excel<br/>(pages-3.js & pages-2.js)"]
    Step4 --> Step5["Langkah 5: Editor Soal Rich-Text<br/>(rich.js)"]
    Step5 --> Step6["Langkah 6: Prototipe Android Siswa<br/>(android.js & android.css)"]
    Step6 --> Step7["Langkah 7: Halaman Login & Ilustrasi<br/>(pages-1.js & web.css)"]
    Step7 --> Step8["Langkah 8: Verifikasi & Test Suite<br/>(stage3-tests.html & run-tests.ps1)"]
```

1. **Langkah 1: Navigasi dan Breadcrumb (`prototype/web/web-core.js`)**
   - Hapus breadcrumb redundant `Home > Dashboard` di root dashboard.
   - Sembunyikan batas jam operasional sesi pada navbar Guru sambil mempertahankannya pada navbar Admin.
2. **Langkah 2: Dashboard Guru (`prototype/web/pages-3.js`, `prototype/assets/web.css`)**
   - Filter bagian `Ujian saya` agar hanya memuat ujian aktif (`OPEN`).
   - Kelompokkan per Kelas lalu Mata Pelajaran; hilangkan teks rincian soal (`"10 PG, 5 Esai"`).
   - Tampilkan rasio siswa mengumpulkan vs belum mengumpulkan dengan visualisasi donat SVG dan tombol "Pantau ujian".
3. **Langkah 3: Halaman Ujian dan Soal (`prototype/web/pages-3.js`)**
   - Rapikan kepadatan tabel ujian; pastikan draf dan ujian mendatang dikelola dengan jelas di sini.
4. **Langkah 4: Hasil, Penilaian, dan Ekspor Excel (`prototype/web/pages-3.js`, `prototype/web/pages-2.js`)**
   - Ubah judul langkah menjadi natural: `"Pilih Kelas"` dan `"Pilih Ujian — Kelas X"`.
   - Tambahkan dua tombol ekspor Excel terpisah: (1) Rekap Nilai Siswa dan (2) Rincian Jawaban Siswa.
5. **Langkah 5: Editor Soal Rich-Text (`prototype/assets/rich.js`)**
   - Hapus preset font size lama; sediakan input numerik `px` yang langsung diterapkan tanpa tombol "Terapkan".
   - Ganti tombol teks "Gambar" dengan tombol ikon SVG ringkas ber-tooltip desktop dan accessible label mobile.
6. **Langkah 6: Prototipe Android Siswa (`prototype/android/android.js`, `prototype/assets/android.css`)**
   - Naikkan keterbacaan font soal.
   - Pasang 3 state loading kontekstual ("Memuat ujian…", "Menyimpan jawaban…", "Menyinkronkan jawaban…").
   - Pasang dialog peringatan segitiga dengan tanda seru (`AlertTriangle`).
7. **Langkah 7: Halaman Login (`prototype/web/pages-1.js`, `prototype/assets/web.css`)**
   - Tambahkan panel ilustrasi vektor bertema ujian di desktop; responsif dan ringkas di mobile.
8. **Langkah 8: Verifikasi Otomatis & Pembaruan Test Suite (`stage3-tests.html`)**
   - Jalankan seluruh tes eksisting dan tambahkan penegasan uji baru untuk seluruh revisi A–H.

---

## 8. Rencana Pengujian Otomatis

Pengujian akan dijalankan secara objektif menggunakan peramban Microsoft Edge Headless melalui runner PowerShell repositori:

```powershell
powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1
```

### Rincian Rencana Uji Spesifik:
1. **Navigasi & Sesi (Suite 1):**
   - Verifikasi breadcrumb kosong pada `/dashboard`.
   - Verifikasi tidak adanya teks "kunci 16.00 WITA" pada navbar Guru (`S.role === 'teacher'`).
   - Verifikasi keberadaan indikator sesi operasional pada navbar Admin (`S.role === 'admin'`).
2. **Dashboard Guru (Suite 2):**
   - Verifikasi bahwa `Ujian saya` hanya menampilkan ujian berstatus `OPEN`.
   - Verifikasi bahwa ujian draf (`DRAFT`) tidak muncul di kartu dashboard.
   - Verifikasi keberadaan elemen ring donat SVG dan tombol "Pantau ujian".
   - Verifikasi tidak adanya string `"10 PG, 5 Esai"`.
3. **Hasil & Penilaian (Suite 4):**
   - Verifikasi header alami `"Pilih Kelas"` (tidak ada lagi teks `"1. Pilih kelas"`).
   - Verifikasi tombol unduh dua file terpisah: Rekap Nilai (`Nama`, `Kelas`, `Pelajaran`, `Nilai`) dan Rincian Jawaban (`Nama`, `No. soal`, `Jawaban siswa`, `Kunci`).
4. **Editor Soal Rich-Text (Suite 5):**
   - Verifikasi ketiadaan tombol "Terapkan" dan preset "Besar/Judul".
   - Verifikasi bahwa mengubah input number `px` langsung mengubah inline style font-size pada seleksi teks aktif.
   - Verifikasi keberadaan ikon tombol gambar beserta `title` dan `aria-label`.
5. **Android Siswa (Suite 6):**
   - Verifikasi ketiga pesan loading ("Memuat ujian…", "Menyimpan jawaban…", "Menyinkronkan jawaban…").
   - Verifikasi dialog peringatan segitiga dengan ikon tanda seru.
6. **Login Visual (Suite 7):**
   - Verifikasi elemen ilustrasi vektor ujian pada tampilan desktop.

---

## 9. Bagian yang Belum Terverifikasi / Keterbatasan Prototipe

Agar laporan ini jujur secara teknis dan tidak mengarang hasil, keterbatasan berikut dicatat secara transparan:
1. **Simulasi Ekspor Excel:** Prototipe browser statis menghasilkan file unduhan berbasis data URI / Blob berkas CSV/XML tabular yang kompatibel dengan Excel. Generator biner `.xlsx` riil memerlukan pustaka kompresi zip server-side atau library berat yang berada di luar cakupan Stage 3.
2. **Penyimpanan Data In-Memory:** Seluruh perubahan status (pemeriksaan esai, approval pengecualian, pembuatan soal) tersimpan pada memori sesi JavaScript / `localStorage` peramban. Belum ada persistensi basis data relasional.
3. **Simulasi Deteksi Kecurangan OS:** Pada lingkungan browser, deteksi siswa meninggalkan aplikasi disimulasikan melalui event DOM `window.onblur` dan `document.visibilitychange`. Pembatasan tingkat sistem operasi yang sebenarnya merupakan lingkup aplikasi Android native pada Stage 4.

---

## 10. Estimasi Ruang Lingkup Berkas yang Akan Diubah

Untuk mencegah analisis ulang yang berlebihan pada tahap implementasi (Prompt B), berikut adalah 9 berkas utama yang akan disentuh:

1. [`prototype/web/web-core.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/web-core.js) — Breadcrumb kondisional & pemisahan tampilan sesi navbar Guru vs Admin.
2. [`prototype/web/pages-3.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js) — Filter `Ujian saya` (hanya OPEN), pengelompokan kelas/mapel, ring donat, tombol pantau, dan header monitoring alami.
3. [`prototype/web/pages-2.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-2.js) — Dua aksi tombol ekspor Excel terpisah (§5.12) dan alur penilaian.
4. [`prototype/web/pages-1.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-1.js) — Tata letak login 2-kolom dengan ilustrasi vektor ujian.
5. [`prototype/assets/rich.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/rich.js) — Input numerik font size px langsung tanpa tombol terapkan, pembersihan preset, dan ikon gambar ringkas.
6. [`prototype/android/android.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/android/android.js) — Tiga status loading eksplisit, modal peringatan segitiga, dan tipografi.
7. [`prototype/assets/web.css`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/web.css) — Styling panel ilustrasi login, kartu dashboard, dan visualisasi donat.
8. [`prototype/assets/android.css`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/android.css) — Tipografi kontras tinggi dan dialog peringatan Android.
9. [`prototype/tests/stage3-tests.html`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/tests/stage3-tests.html) — Penambahan dan pembaruan assertions untuk seluruh kriteria A–H.

---

## Kesimpulan Persiapan & Batas Akhir Prompt A

Rencana persiapan revisi frontend terpadu Stage 3 telah dipetakan secara lengkap, cermat, dan sesuai dengan seluruh aturan `PROJECT_BASELINE.md` serta `DECISION_LOG.md`. 

Sesuai instruksi **Batas Akhir Prompt A**:
- **Tidak ada kode aplikasi yang diubah.**
- **Tidak ada bug yang mulai diperbaiki.**
- **Tidak ada UI yang mulai diimplementasikan.**
- **Dokumen `PROJECT_BASELINE.md` utuh tanpa perubahan.**
- **Tidak ada endpoint backend atau migrasi database yang dibuat.**
- **Tidak ada commit atau push Git yang dilakukan.**

Pekerjaan dihentikan di sini untuk menunggu tinjauan dan persetujuan pengguna sebelum melanjutkan ke implementasi pada **Prompt B**.
