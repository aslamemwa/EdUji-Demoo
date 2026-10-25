# EDUEXAM — LAPORAN IMPLEMENTASI REVISI FRONTEND STAGE 3 (PROMPT B)

- **Tanggal Pelaksanaan**: 25 Oktober 2026
- **Repository**: `https://github.com/aslamemwa/EduExamm`
- **Branch**: `main` (HEAD terakhir sebelum perubahan lokal: `d435795`)
- **Tahap Proyek**: **Stage 3 — Revisi dan Penyempurnaan Frontend Prototipe** (Bukan Stage 4)
- **Acuan Utama**: `PROJECT_BASELINE.md` (31.455 byte, **0 diff / tidak diubah**), `docs/DECISION_LOG.md`, `docs/AI_STAGE3_PREPARATION_REPORT.md`

---

## 1. Ringkasan Perubahan UI dan Fungsi yang Dikerjakan

Implementasi pada tahap ini menyelesaikan seluruh poin revisi frontend Stage 3 (A–H) di atas prototipe interaktif HTML/CSS/Vanilla JS (`prototype/`) tanpa memulai Stage 4 (tanpa backend, API produksi, atau database server) dan tanpa mengubah `PROJECT_BASELINE.md`:

1. **Dashboard Guru (`W05`)**:
   - Mempertahankan dua bagian yang dapat diciutkan (*collapsible sections*, default tertutup saat halaman pertama kali dibuka): **(1) `Perlu ditindaklanjuti`** dan **(2) `Ujian saya`**.
   - Menyaring **`Ujian saya`** di Dashboard Guru agar **hanya menampilkan ujian yang sedang berlangsung (`OPEN`)** (draf dan ujian mendatang tetap dikelola di menu **Ujian dan Soal** `/exams`).
   - Mengelompokkan kartu di dalam `Ujian saya` berdasarkan **Kelas** (`Kelas 3A`, `Kelas 4A`) dan **Mata Pelajaran** (`Bahasa Indonesia`, `Matematika`).
   - Menghapus rincian jumlah soal per jenis (seperti *"10 pilihan ganda · 5 esai"*) dari kartu ujian di Dashboard.
   - Menampilkan metrik pengumpulan yang jelas pada setiap ujian aktif: jumlah siswa yang **Sudah mengumpulkan**, jumlah siswa yang **Belum mengumpulkan**, **diagram ringkas berbentuk donut SVG (`.donut-svg`)** disertai persentase dan progress bar (`.pbar`), serta tombol aksi kontekstual **"Pantau ujian"**.
2. **Navigasi, Breadcrumb, dan Indikator Operasional**:
   - Menghilangkan breadcrumb redundan (`Home › Dashboard` atau breadcrumb 1 level pada halaman root sidebar seperti `/dashboard`, `/exams`, `/monitoring`, `/exams/access`, `/master`, `/settings`, `/notifications`) sekaligus tetap mempertahankan breadcrumb hierarkis pada sub-halaman (`/exams/new`, `/questions`, `/results`, `/grading`, `/publication`, `/remedial`, `/audit`).
   - Menyembunyikan indikator `"Sesi operasional aktif · kunci 16.00 WITA"` dari navbar **Guru** agar Guru tidak salah memahami bahwa pekerjaan persiapan soal/penilaian dibatasi jam operasional siswa, sambil tetap menampilkan indikator tersebut pada navbar **Admin**.
3. **Halaman Ujian dan Soal (`/exams`)**:
   - Menyederhanakan tampilan daftar ujian dengan kepadatan visual rendah, kolom yang fokus (`Judul ujian`, `Kelas`, `Mata pelajaran`, `Tanggal`, `Status ujian`, `Aksi`), pencarian langsung berdasarkan judul/mata pelajaran, filter kelas, dan filter status ujian (`Semua status`, `Sedang dibuka`, `Belum dibuka`, `Draf`, `Ditutup / Selesai`).
   - Menempatkan draf ujian dan ujian yang belum dibuka (`NOT_OPEN`) secara terpusat di halaman ini.
4. **Halaman Hasil dan Penilaian (`/monitoring`, `/results`, `/publication`)**:
   - Mengganti header bernomor kaku (`"1. Pilih kelas"`, `"2. Pilih ujian Kelas 3A"`) menjadi header natural **`"Pilih Kelas"`** dan **`"Pilih Ujian — Kelas X"`** (beserta tombol **`"← Ganti Kelas"`**).
   - Memperbarui halaman **Publikasi Hasil dan Ekspor (`/publication`)** agar menyediakan **dua file ekspor Excel terpisah** sesuai `PROJECT_BASELINE.md` §5.12 dan `D-20`:
     1. **File 1 — Rekap nilai siswa**: kolom `Nama`, `Kelas`, `Pelajaran`, `Nilai` (`#btnExpRekap`).
     2. **File 2 — Rincian jawaban siswa**: kolom `Nama`, `No. soal`, `Jawaban siswa`, `Kunci` (`#btnExpRincian`).
   - Menyatakan secara eksplisit bahwa pengunduhan file ekspor **tidak menghapus atau mengubah** data hasil ujian yang tersimpan.
5. **Editor Soal (`prototype/assets/rich.js`, `prototype/web/pages-3.js`)**:
   - Mempertahankan pemformatan **Bold**, **Italic**, dan **Underline** per rentang teks terpilih.
   - Mengganti kontrol ukuran font menjadi satu input angka (`px`) yang **langsung menerapkan ukuran huruf pada teks yang diblok saat nilai diubah (`input`/`change`)** tanpa tombol **"Terapkan"** dan tanpa tombol preset (*Kecil*, *Normal*, *Besar*, *Judul*).
   - Mengganti tombol teks `"Gambar"` pada toolbar soal dan opsi jawaban menjadi **tombol ikon gambar SVG yang ringkas** dengan atribut `title="Tambahkan gambar"` (tooltip pada desktop) dan label aksesibel pada layar kecil.
   - Mempertahankan catatan terbuka `OQ-13` terkait cakupan akhir format rich-text dan batas ukuran gambar.
6. **Prototipe Android Siswa (`prototype/android/android.js`, `prototype/assets/android.css`)**:
   - Meningkatkan keterbacaan tipografi layar siswa (`font-family: "Segoe UI", system-ui`, ukuran teks soal `18.5px` dengan `line-height: 29px`, opsi `17.5px`, kontras `#0F172A`).
   - Menampilkan tiga state proses secara eksplisit: **`"Memuat ujian…"`**, **`"Menyimpan jawaban…"`**, dan **`"Menyinkronkan jawaban…"`**.
   - Menggunakan ikon peringatan segitiga bertanda seru (`svg.warn-tri`) disertai pesan peringatan yang ramah dan mudah dipahami siswa pada kondisi offline, validasi nama kosong, petunjuk sebelum mulai (`A06`), konfirmasi soal belum terjawab (`A09`), dan dialog keluar/pindah aplikasi.
   - Mencatat batasan teknis bahwa penguncian penuh tingkat sistem operasi Android memerlukan kapabilitas level aplikasi/OS pada implementasi Android asli dan terkait `OQ-17`.
   - Mempertahankan penyimpanan lokal jawaban dan perilaku retry yang hanya mengirim ulang jawaban belum tersinkron tanpa membuat percobaan baru.
7. **Halaman Login (`prototype/web/pages-1.js`, `prototype/assets/web.css`)**:
   - Menambahkan panel samping berisi **ilustrasi vektor SVG bertema ujian** (`svg.login-svg`: lembar ujian, tanda centang jawaban, progress bar, dan pensil) dengan palet putih/slate dan aksen biru-indigo (`#3B5BDB`) pada layar desktop, serta menyembunyikannya secara otomatis pada layar kecil (`<= 860px`) agar form login tetap menjadi fokus utama.
8. **Halaman Admin (`prototype/web/pages-3.js`, `prototype/web/pages-2.js`)**:
   - Menjaga kepadatan visual rendah dan konsistensi dengan halaman Guru (header natural `"Pilih Kelas"` dan `"Atur Akses Ujian — Kelas X"`, bagian `"Perlu tindakan"` yang dapat diciutkan) tanpa mengurangi kontrol sesi operasional, kontrol akses ujian per kelas, pemantauan, data sekolah, pengaturan, maupun audit log.

---

## 2. Daftar File yang Dibuat, Diubah, atau Dihapus

Tidak ada file aplikasi atau dokumen yang dihapus. `PROJECT_BASELINE.md` **tidak diubah sama sekali** (0 diff).

| File | Status | Alasan Perubahan |
| :--- | :--- | :--- |
| `prototype/web/web-core.js` | Diubah | Menambahkan ikon SVG `image`; memperbarui `breadcrumbHtml()` agar halaman root sidebar tidak menampilkan breadcrumb redundan; membatasi indikator `B.session()` di navbar hanya untuk peran Admin. |
| `prototype/web/pages-3.js` | Diubah | Memperbarui `teacherDash` & `groupedExams()` (hanya ujian `OPEN`, pengelompokan Kelas & Mata Pelajaran, diagram donut SVG, metrik Sudah/Belum mengumpulkan, tanpa rincian jumlah soal PG/esai); memperbarui `/exams` (filter pencarian, kelas, status, dan tabel kepadatan rendah); mengganti tombol gambar opsi PG dengan ikon SVG; mengganti header bernomor di `/exams/access` dan `/monitoring` menjadi header natural (`"Pilih Kelas"`, `"Pilih Ujian — Kelas X"`). |
| `prototype/web/pages-2.js` | Diubah | Memperbarui `/publication` (`W17`) dan `A.expRun(kind)` untuk menyediakan dua aksi & pratinjau ekspor Excel terpisah sesuai `PROJECT_BASELINE.md` §5.12 & `D-20` (**File 1 — Rekap nilai siswa** dan **File 2 — Rincian jawaban siswa**). |
| `prototype/web/pages-1.js` | Diubah | Menambahkan panel samping ilustrasi vektor SVG bertema ujian (`LOGIN_SVG` / `.auth-illo`) pada halaman `/login` (`W01`). |
| `prototype/assets/rich.js` | Diubah | Menghapus tombol preset ukuran (`Kecil`, `Normal`, `Besar`, `Judul`) dan tombol `"Terapkan"`; menerapkan ukuran font (`px`) secara langsung saat input angka diubah; mengganti tombol teks `"Gambar"` dengan ikon SVG ringkas ber-tooltip `"Tambahkan gambar"`. |
| `prototype/assets/web.css` | Diubah | Menambahkan gaya untuk `.donut-row`/`.donut-svg`, `.cls-subj-grp`/`.cls-subj-hd`, `.rt-size-wrap`/`.opt-img-btn`, serta layout split `.auth-shell`/`.auth-illo` yang responsif. |
| `prototype/android/android.js` | Diubah | Menambahkan ikon segitiga peringatan SVG (`WARN_TRI`), tiga state proses eksplisit (`"Memuat ujian…"`, `"Menyimpan jawaban…"`, `"Menyinkronkan jawaban…"`), peringatan simulasi pindah aplikasi/keluar ujian, dan catatan batasan teknis OS Android (`OQ-17`). |
| `prototype/assets/android.css` | Diubah | Meningkatkan keterbacaan font dan kontras teks soal/opsi pada layar siswa serta menambahkan gaya `.warn-row`, `.warn-tri`, dan `.proc-state`. |
| `prototype/tests/stage3-tests.html` | Diubah | Memperbarui dan memperluas pengujian otomatis untuk memverifikasi seluruh revisi Prompt B (A–H) beserta uji regresi 180 butir. |
| `docs/AI_STAGE3_PREPARATION_REPORT.md` | Dibuat (Prompt A) | Laporan audit terarah dan rencana persiapan revisi frontend sebelum implementasi Prompt B. |
| `docs/AI_STAGE3_IMPLEMENTATION_REPORT.md` | Dibuat (Prompt B) | Laporan implementasi dan verifikasi akhir revisi frontend Stage 3 (dokumen ini). |
| `docs/AI_PROJECT_STATE.md` | Diubah | Memperbarui status proyek Stage 3 setelah implementasi dan verifikasi 180/180 pengujian otomatis. |
| `docs/AI_WORKLOG.md` | Diubah | Mencatat riwayat pekerjaan Prompt A dan Prompt B beserta hasil pengujian aktual. |

---

## 3. Daftar Fitur dan Perilaku yang Sekarang Dapat Diuji di Prototipe

1. **Dashboard Guru (`#/dashboard` saat login sebagai Guru)**:
   - Bagian `Perlu ditindaklanjuti` dan `Ujian saya` tampil tertutup (*collapsed*) saat pertama kali dibuka dan dapat diperluas/diciutkan.
   - Saat `Ujian saya` dibuka, hanya ujian berstatus **`Sedang dibuka` (`OPEN`)** yang tampil (contoh: Kelas 3A — Bahasa Indonesia — *Evaluasi Bahasa Indonesia*, dan Kelas 4A — Matematika — *Latihan Matematika Bab Pecahan*), dilengkapi diagram donut SVG, angka `Sudah mengumpulkan` dan `Belum mengumpulkan`, serta tombol `Pantau ujian`.
2. **Navbar & Breadcrumb**:
   - Saat login sebagai Guru, indikator `Sesi operasional aktif · kunci 16.00 WITA` tidak tampil di navbar atas; saat login sebagai Admin, indikator tersebut tampil.
   - Halaman utama sidebar (`#/dashboard`, `#/exams`, `#/monitoring`, `#/exams/access`, `#/master`, `#/settings`, `#/notifications`) tidak menampilkan breadcrumb redundan, sedangkan sub-halaman (`#/exams/new`, `#/results`, `#/grading`, `#/publication`, `#/remedial`, `#/audit`) menampilkan breadcrumb navigasi kembali.
3. **Daftar Ujian dan Soal Guru (`#/exams`)**:
   - Menampilkan draf (`Kuis Perkalian`), ujian belum dibuka (`Ulangan IPAS Siklus Air`), ujian aktif, dan ujian selesai, lengkap dengan kolom pencarian, filter kelas, dan filter status ujian.
4. **Editor Soal (`#/exams/new`)**:
   - Seleksi sebagian kata pada editor soal lalu klik `B`, `I`, atau `U`, atau ketik langsung angka ukuran huruf (`px`) pada input ukuran font: ukuran langsung berubah pada rentang teks terpilih tanpa tombol `"Terapkan"`.
   - Tombol gambar pada toolbar soal dan di samping setiap pilihan jawaban PG menggunakan ikon SVG ringkas dengan tooltip `"Tambahkan gambar"`.
5. **Hasil, Penilaian, dan Ekspor Dua File Excel (`#/monitoring` & `#/publication`)**:
   - `#/monitoring` menampilkan header natural **`Pilih Kelas`** dan setelah kelas dipilih menampilkan **`Pilih Ujian — Kelas 4A`** serta tombol **`← Ganti Kelas`**.
   - `#/publication` menyediakan dua panel dan tombol unduh terpisah: **`Unduh File 1 — Rekap Nilai Siswa (.xlsx)`** (`Nama, Kelas, Pelajaran, Nilai`) dan **`Unduh File 2 — Rincian Jawaban Siswa (.xlsx)`** (`Nama, No. soal, Jawaban siswa, Kunci`).
6. **Halaman Login (`#/login`)**:
   - Menampilkan panel ilustrasi vektor SVG bertema ujian di sebelah kiri form login pada layar desktop (`> 860px`) dan menyembunyikannya secara otomatis pada layar mobile (`<= 860px`).
7. **Prototipe Android Siswa (`prototype/android/index.html`)**:
   - Layar `A01` dan mode loading menampilkan state **`"Memuat ujian…"`**.
   - Saat memilih/mengetik jawaban di `A07`, tampil state **`"Menyimpan jawaban…"`** dan **`"Menyinkronkan jawaban…"`** sebelum berubah menjadi **`"Tersinkron ke Server"`** (atau **`"Tersimpan di Perangkat"`** saat offline).
   - Peringatan offline, validasi nama kosong (`A05`), petunjuk ujian (`A06`), soal belum dijawab (`A09`), dan simulasi keluar/pindah aplikasi menampilkan ikon segitiga peringatan SVG (`.warn-tri`) dan teks yang jelas bagi siswa.

---

## 4. Status Setiap Revisi (A–H)

| Kode | Area Revisi | Status | Keterangan Bukti |
| :--- | :--- | :--- | :--- |
| **A** | Dashboard Guru (`Perlu ditindaklanjuti` & `Ujian saya` khusus ujian `OPEN`, kelompok Kelas & Mapel, tanpa rincian jumlah soal PG/esai, diagram donut SVG, tombol `Pantau ujian`) | **Selesai** | Diimplementasikan di `prototype/web/pages-3.js` & `prototype/assets/web.css`; terverifikasi di pengujian otomatis. |
| **B** | Navigasi, penghapusan breadcrumb redundan di halaman root, dan penyembunyian indikator kunci sesi operasional pada navbar Guru | **Selesai** | Diimplementasikan di `prototype/web/web-core.js`; terverifikasi di pengujian otomatis untuk peran Admin & Guru. |
| **C** | Halaman Ujian dan Soal (`/exams`) sederhana dengan filter pencarian/kelas/status dan pengelolaan draf & ujian mendatang | **Selesai** | Diimplementasikan di `prototype/web/pages-3.js`; terverifikasi di pengujian otomatis. |
| **D** | Halaman Hasil dan Penilaian (`/monitoring`, `/results`, `/publication`) dengan header natural (`Pilih Kelas`, `Pilih Ujian — Kelas X`) dan ekspor **dua file Excel terpisah** sesuai baseline | **Selesai** | Diimplementasikan di `prototype/web/pages-3.js` & `prototype/web/pages-2.js`; terverifikasi di pengujian otomatis. |
| **E** | Editor soal (`rich.js`) dengan format per rentang, input ukuran `px` langsung tanpa preset/tombol `Terapkan`, dan tombol ikon gambar SVG ber-tooltip `"Tambahkan gambar"` (`OQ-13` tetap dicatat) | **Selesai** | Diimplementasikan di `prototype/assets/rich.js`, `prototype/web/pages-3.js`, & `prototype/assets/web.css`; terverifikasi di pengujian otomatis. |
| **F** | Prototipe Android siswa: keterbacaan font, 3 state proses (`Memuat ujian…`, `Menyimpan jawaban…`, `Menyinkronkan jawaban…`), ikon segitiga peringatan SVG, peringatan pindah aplikasi + catatan batasan OS (`OQ-17`), penyimpanan lokal & retry aman | **Selesai** | Diimplementasikan di `prototype/android/android.js` & `prototype/assets/android.css`; terverifikasi di pengujian otomatis. |
| **G** | Halaman Login dengan ilustrasi vektor SVG bertema ujian di panel samping desktop dan responsif di mobile | **Selesai** | Diimplementasikan di `prototype/web/pages-1.js` & `prototype/assets/web.css`; terverifikasi di pengujian otomatis. |
| **H** | Halaman Admin dengan kepadatan visual rendah selaras halaman Guru tanpa kehilangan fungsi operasional | **Selesai** | Diimplementasikan di `prototype/web/pages-3.js` & `prototype/web/pages-2.js`; terverifikasi di pengujian otomatis. |

---

## 5. Hasil Pengujian yang Benar-Benar Dijalankan

Pengujian dijalankan secara nyata menggunakan browser headless Microsoft Edge melalui skrip `prototype/tests/run-tests.ps1` terhadap `prototype/tests/stage3-tests.html`:

- **Perintah Eksekusi**:
  ```powershell
  powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1
  ```
- **Ringkasan Hasil Aktual**:
  - **Total Pengujian**: **180 pengujian**
  - **LULUS**: **180**
  - **GAGAL**: **0**
  - **TIDAK DAPAT DIUJI**: **0**
  - **Runtime / Console JS Error**: **0**

Rincian kelompok pengujian yang lulus:
1. **`M1 Navigasi & peran`** (12/12 LULUS): Pemisahan menu Admin (5 item) dan Guru (4 item), penolakan rute lintas peran, tanpa tombol ganti mode di halaman akun.
2. **`G/K Sidebar & responsif`** (22/22 LULUS): Sidebar ringkas icon-only (60px) dan diperluas (264px) di desktop `1366x768`, scroll independen `#main`, drawer off-canvas tertutup awal di tablet `768x900` dan mobile `390x844`, tutup dengan klik menu atau `Escape`, tanpa overflow horizontal.
3. **`M2 Alur Guru`** (24/24 LULUS): Pembuatan ujian baru, tambah/hapus soal & opsi, pratinjau tanpa kunci, simpan draf, publikasi `Siap digunakan` tanpa otomatis membuka akses kelas, pengiriman notifikasi ke Admin.
4. **`M3 Alur Admin`** (26/26 LULUS): Pemilihan kelas sebelum tabel tampil, pembukaan akses tunggal dan massal beserta alasan ujian yang tidak memenuhi syarat, penutupan akses tanpa memutus siswa yang sedang mengerjakan, pengaman terhadap ujian draf.
5. **`M4 Pemantauan & hasil`** (19/19 LULUS): Pemisahan status pengerjaan vs pemeriksaan vs nilai akhir (`Belum final`), visibilitas tab `Perlu diperiksa` khusus ujian dengan esai/isian, mode lihat untuk Admin vs tombol `Periksa jawaban` untuk Guru.
6. **`H Komponen status`** (8/8 LULUS): Seluruh indikator status di 22 rute × 2 peran memakai pola `[ikon SVG] + teks` tanpa latar/border/pill, pemisahan 5 sumbu status tetap terjaga, tanpa teks `undefined`/`NaN`.
7. **`Sapuan rute × peran × state & J Notifikasi`** (6/6 LULUS): 176 kombinasi (22 rute × 2 peran × 4 state: `normal`, `loading`, `empty`, `error`) ter-render utuh; notifikasi spesifik per peran.
8. **`K Aksesibilitas dasar`** (7/7 LULUS): Label/aria-label pada setiap input pembuat ujian, ukuran tombol memenuhi batas minimum di desktop (`>= 24px`) dan mobile (`>= 32px`), fokus keyboard `:focus-visible`, dan bebas overflow horizontal pada `390px` & `768px` (baik saat accordion tertutup maupun terbuka).
9. **`M5 Alur Android Siswa`** (22/22 LULUS): Alur lengkap `A01`–`A16`, pemilihan kelas & kelompok, validasi nama kosong, input nama bebas, pengerjaan 4 tipe soal, simulasi offline (`Tersimpan di Perangkat`) dan rekoneksi otomatis (`Tersinkron ke Server`), konfirmasi pengiriman, serta responsivitas `390x844`.
10. **`Tahap 2 Misi C–J & Revisi Prompt B`** (34/34 LULUS): Sanitasi HTML `Rich.sanitize`, pemformatan per rentang kata (`Bold`, `Italic`, ukuran font langsung `22px` dan `26px` tanpa tombol `Terapkan`), penyisipan gambar soal & opsi PG, pengacakan deterministik `Sim.arrange`, penghapusan kunci jawaban `Sim.stripKeys`, visibilitas indikator sesi operasional per peran, ketiadaan breadcrumb di halaman root & keberadaan breadcrumb di sub-halaman, kartu `Ujian saya` khusus ujian `OPEN` dengan pengelompokan Kelas & Mata Pelajaran serta diagram donut SVG, header natural di `/monitoring`, dua file ekspor Excel di `/publication`, ilustrasi SVG di `/login`, tiga state proses & ikon segitiga peringatan di Android, serta pengujian 2 siswa bernama sama (`Rina Putri`) dengan ID percobaan unik.

---

## 6. Hasil Pemeriksaan Regresi pada Alur Guru, Admin, dan Siswa

- **Alur Guru**: Tidak ada regresi pada pembuatan ujian, penyusunan 4 tipe soal, penyimpanan draf, penandaan ujian `Siap digunakan`, pemeriksaan jawaban esai/isian singkat, pemberian keputusan pengecualian, pemberian izin remedial, maupun publikasi hasil.
- **Alur Admin**: Tidak ada regresi pada kontrol sesi operasional sekolah, pembukaan/penutupan akses ujian per kelas (tunggal maupun massal), pemantauan progres per kelas, pengelolaan data master sekolah (kelas, siswa, akun guru), pengaturan waktu penguncian otomatis, maupun log audit.
- **Alur Siswa (Android Simulasi)**: Tidak ada regresi pada alur pemilihan kelas/kelompok/ujian, penyimpanan jawaban lokal saat offline, pengiriman ulang (*retry*) yang idempoten tanpa menggandakan percobaan, serta sinkronisasi percobaan ke tabel pemantauan Guru/Admin.

---

## 7. Verifikasi Fungsi Ekspor Dua File Excel terhadap `PROJECT_BASELINE.md`

Sesuai `PROJECT_BASELINE.md` §5.12 dan `docs/DECISION_LOG.md` (`D-20`), halaman **Publikasi Hasil dan Ekspor (`#/publication`, `W17`)** telah diverifikasi menyediakan **dua file Excel terpisah** yang selalu mengikuti filter **Kelas** dan **Ujian** yang sedang dipilih:

1. **File 1 — Rekap nilai siswa** (`#btnExpRekap` / `A.expRun('rekap')`):
   - Kolom: **`Nama`**, **`Kelas`**, **`Pelajaran`**, **`Nilai`**.
   - Menampilkan pratinjau tabel dengan kolom yang sama persis sebelum diunduh.
2. **File 2 — Rincian jawaban siswa** (`#btnExpRincian` / `A.expRun('rincian')`):
   - Kolom: **`Nama`**, **`No. soal`**, **`Jawaban siswa`**, **`Kunci`**.
   - Menampilkan pratinjau rincian jawaban per nomor soal sebelum diunduh.
3. **Kepatuhan Aturan Retensi Data**:
   - Halaman dan pesan umpan balik menegaskan bahwa pengunduhan file ekspor **tidak menghapus dan tidak mengubah** data hasil ujian di dalam aplikasi.

---

## 8. Daftar Open Question dan Keputusan Desain yang Tidak Diputuskan Sepihak

Seluruh *open question* dari baseline dan log keputusan tetap dipertahankan secara jujur di antarmuka dan dokumentasi tanpa diputuskan sepihak:

1. **`OQ-13` (Cakupan Akhir Rich-Text & Batas Ukuran Gambar)**:
   - Di prototipe Stage 3, editor soal mendukung pemformatan per rentang (`Bold`, `Italic`, `Underline`, ukuran huruf `px` langsung) dan penyisipan gambar lokal (`data:image/*` hingga 2 MB di memori peramban). Kebijakan penyimpanan file gambar di server dan batas ukuran produksi tetap menunggu penyelesaian `OQ-13` sebelum Tahap 4.
2. **`OQ-17` (Deteksi Pindah Aplikasi / Keamanan Layar Siswa)**:
   - Di prototipe simulasi HTML ini, perpindahan aplikasi/tab memunculkan dialog peringatan simulasi dengan ikon segitiga peringatan tanpa menuduh siswa berbuat curang. Penguncian penuh tingkat sistem operasi Android (*screen pinning* / *lock task mode*) memerlukan kapabilitas aplikasi Android asli dan kebijakan formal `OQ-17`.
3. **Identitas Siswa pada Layar `A05` (Revisi Stage 3 vs Baseline `D-36/D-41/D-45`)**:
   - Prototipe Stage 3 mempertahankan input nama bebas tanpa penolakan daftar siswa (*roster*) dan memberikan `attemptId` unik untuk setiap percobaan agar nama yang sama tidak saling menimpa. Perbedaan perilaku ini terhadap `PROJECT_BASELINE.md` (`D-36/D-41/D-45`) tetap diberi catatan eksplisit di layar `A05` untuk diputuskan pemilik proyek sebelum implementasi backend Tahap 4.
4. **`OQ-18` & `OQ-12` (Varian Tampilan Hasil Siswa `H-1` / `H-2` / `H-3`)**:
   - Ketiga varian hasil pada layar `A10` tetap dapat ditinjau melalui Kontrol Demo dengan penanda bahwa aturan final publikasi hasil masih terbuka.
5. **`OQ-16` (Penjadwalan Otomatis vs Pembukaan Manual Akses Kelas)**:
   - Halaman Kontrol Akses Ujian Admin tetap menggunakan pembukaan manual per kelas sesuai baseline dengan catatan terbuka `OQ-16`.

---

## 9. Batasan Prototipe yang Masih Tersisa Sebelum Tahap 4

1. **Penyimpanan Sementara di Memori Peramban**: Seluruh perubahan state pada prototipe Web dan jembatan simulasi `Sim` (`sessionStorage` per tab) bersifat sementara untuk keperluan demonstrasi dan pengujian UI/UX Stage 3; belum terhubung ke database produksi PostgreSQL.
2. **Simulasi Ekspor File Excel**: Tombol unduh File 1 dan File 2 di `#/publication` memvalidasi struktur kolom dan menampilkan simulasi unduhan nama file `.xlsx` di antarmuka; pembangkitan biner `.xlsx` di sisi server akan diimplementasikan pada Tahap 4.
3. **Simulasi Sinkronisasi & Jaringan Siswa**: Indikator koneksi online/offline dan sinkronisasi jawaban di layar Android dikendalikan oleh timer simulasi dan panel Kontrol Demo, bukan soket/HTTP ke backend nyata.
4. **Kapabilitas Keamanan OS Android**: Sebagaimana dicatat pada `OQ-17`, prototipe berbasis web tidak dapat mengunci tombol navigasi sistem operasi Android secara nyata.

---

## 10. Cara Menjalankan Prototipe dan Pengujian Secara Lokal

1. **Membuka Prototipe Secara Langsung**:
   - Beranda Prototipe: buka `prototype/index.html` di peramban (Chrome/Edge/Firefox).
   - Aplikasi Web Admin & Guru: buka `prototype/web/index.html#/login`.
   - Prototipe Android Siswa: buka `prototype/android/index.html`.
2. **Menjalankan Pengujian Otomatis (180 Pengujian di Browser Nyata)**:
   Jalankan perintah berikut dari root repository pada PowerShell:
   ```powershell
   powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1
   ```

---

## 11. Status Git Terakhir

- **Branch Aktif**: `main`
- **Commit Terakhir**: `d435795` (`docs(stage3): add comprehensive UI refinement completion report and handoff`)
- **Status Working Tree**:
  - Perubahan lokal pada `prototype/` dan `docs/` **belum di-commit** dan **belum di-push**, sesuai instruksi eksplisit: *"Jangan membuat commit atau push kecuali saya secara eksplisit mengizinkannya."*
  - `PROJECT_BASELINE.md` bersih (**0 diff**).

---

## 12. Rekomendasi Langkah Berikutnya

1. **Tinjauan Pengguna (User Review)**: Silakan tinjau tampilan dan interaksi pada Dashboard Guru (`#/dashboard`), halaman Ujian dan Soal (`#/exams`), editor soal (`#/exams/new`), halaman Hasil & Ekspor 2 file Excel (`#/monitoring` dan `#/publication`), halaman Login (`#/login`), serta prototipe Android siswa (`prototype/android/index.html`).
2. **Persetujuan Commit & Push**: Apabila seluruh revisi Stage 3 sudah sesuai dengan harapan Anda, berikan instruksi eksplisit untuk melakukan `git commit` dan `git push origin main`.
3. **Keputusan Penutupan Stage 3**: Setelah ditinjau dan disetujui oleh pemilik proyek, Stage 3 dapat dinyatakan selesai secara resmi sebelum merencanakan Tahap 4.
