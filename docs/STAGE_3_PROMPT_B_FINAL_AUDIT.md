# STAGE 3 PROMPT B FINAL AUDIT — LAPORAN AUDIT INDEPENDEN DAN FAKTUAL EDUEXAM

- **Tanggal Pelaksanaan Audit**: 25 Oktober 2026, 17:22 WITA (UTC+8)
- **Target Audit**: Hasil Pelaksanaan Prompt B (Revisi Frontend Stage 3)
- **Repositori**: `https://github.com/aslamemwa/EduExamm`
- **Branch Aktif**: `main`
- **Commit Terakhir (HEAD & origin/main)**: `d435795` (*"feat(prototype): refine Stage 3 visual design per Medtech analytics UX reference and add completion recovery report"*)
- **Status Fase Proyek**: **Stage 3 — Revisi dan Penyempurnaan Frontend Prototipe** (Tahap 4 belum dimulai dan dilarang dimulai)
- **Status Integritas Acuan**: [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) berukuran **31.455 byte**, **0 diff (tidak pernah diubah)**

---

## 1. Ringkasan Hasil Prompt B

Pekerjaan Prompt B difokuskan pada penyempurnaan antarmuka dan fungsi prototipe interaktif HTML, CSS, dan Vanilla JavaScript (`prototype/`) untuk Website Guru, Website Admin, dan Aplikasi Android Siswa (simulasi).

Berdasarkan audit langsung pada kode aktual dan pengetesan independen:
1. **Dashboard Guru (`W05`)**: Bagian `Perlu ditindaklanjuti` dan `Ujian saya` mempertahankan mekanisme akordeon (*default collapsed* saat dibuka). Bagian `Ujian saya` kini secara ketat hanya menampilkan ujian yang sedang berlangsung (`OPEN`), dikelompokkan berdasarkan Kelas dan Mata Pelajaran, dilengkapi diagram donut SVG (`.donut-svg`), progress bar (`.pbar`), angka konkret *Sudah mengumpulkan* dan *Belum mengumpulkan*, serta tombol aksi *"Pantau ujian"*, tanpa rincian kuota jenis soal (PG/esai).
2. **Navigasi & Breadcrumb**: Breadcrumb 1 tingkat yang redundan (`Home › Dashboard`) dihilangkan pada seluruh halaman root sidebar, namun breadcrumb hierarkis tetap dipertahankan pada sub-halaman. Indikator kunci sesi operasional (`16.00 WITA`) disembunyikan dari navbar Guru dan hanya ditampilkan pada navbar Admin.
3. **Halaman Ujian dan Soal (`/exams`, `W09`)**: Tampilan master ujian disajikan dalam tabel kepadatan visual rendah dengan fitur pencarian langsung, filter kelas, dan filter status ujian (`Semua status`, `Sedang dibuka`, `Belum dibuka`, `Draf`, `Ditutup / Selesai`). Draf ujian (`Kuis Perkalian`) dan ujian mendatang (`NOT_OPEN`) dipusatkan di sini.
4. **Hasil, Penilaian, & Ekspor Excel (`/monitoring`, `/results`, `/publication`)**: Header kaku bernomor (`1. Pilih kelas`, `2. Pilih ujian`) diganti menjadi header natural (`Pilih Kelas`, `Pilih Ujian — Kelas X` dan `← Ganti Kelas`). Halaman `/publication` menyediakan **dua file ekspor Excel terpisah** sesuai mandat baseline:
   - **File 1 — Rekap nilai siswa**: kolom `Nama`, `Kelas`, `Pelajaran`, `Nilai`.
   - **File 2 — Rincian jawaban siswa**: kolom `Nama`, `No. soal`, `Jawaban siswa`, `Kunci`.
   Pengunduhan file ekspor bersifat non-destruktif (tidak menghapus atau mengubah data hasil ujian).
5. **Editor Soal (`rich.js`)**: Pemformatan per rentang teks (*bold*, *italic*, *underline*) dipertahankan. Kontrol ukuran font kini berupa input angka numerik (`px`) yang langsung diterapkan pada teks terseleksi saat diubah (`input`/`change`) tanpa tombol *"Terapkan"* dan tanpa tombol preset. Tombol gambar teks diganti menjadi ikon SVG ringkas ber-tooltip desktop *"Tambahkan gambar"*.
6. **Prototipe Android Siswa (`android.js`, `android.css`)**: Keterbacaan teks ditingkatkan (`font-size: 18.5px; line-height: 29px; color: #0F172A`). Tiga state proses ditampilkan eksplisit: **`"Memuat ujian…"`**, **`"Menyimpan jawaban…"`**, dan **`"Menyinkronkan jawaban…"`**. Ikon peringatan segitiga bertanda seru SVG (`WARN_TRI`) ditambahkan pada dialog peringatan keluar, peringatan pindah tab/aplikasi, dan kondisi tanpa sinyal, disertai catatan batasan teknis level OS Android (`OQ-17`). Penyimpanan lokal dan *retry* idempoten tetap terjaga.
7. **Halaman Login (`pages-1.js`, `web.css`)**: Panel samping ilustrasi vektor SVG bertema ujian (`LOGIN_SVG` / `.auth-illo`) ditambahkan pada layar desktop dan disembunyikan otomatis pada layar kecil (`<= 860px`).
8. **Halaman Admin (`pages-3.js`, `pages-2.js`)**: Menjaga kepadatan visual rendah yang selaras dengan halaman Guru tanpa menghilangkan kontrol sesi operasional, kontrol akses ujian kelas, data sekolah, pengaturan, maupun log audit.

---

## 2. Status Stage 3 Saat Ini

**STATUS: BELUM DAPAT DINYATAKAN SELESAI SECARA FINAL (SELESAI TAHAP IMPLEMENTASI & PENGUJIAN PROMPT B, MENUNGGU TINJAUAN DAN PERSETUJUAN PEMILIK PROYEK)**.

### Dasar Penilaian Faktual:
1. **Implementasi Kode**: Seluruh 8 area revisi (A–H) telah terwujud pada kode working tree.
2. **Pengujian Otomatis**: 180 dari 180 assertions di peramban nyata (Microsoft Edge headless) berstatus **LULUS (100%)** tanpa error JavaScript console/runtime.
3. **Integritas Dokumen**: `PROJECT_BASELINE.md` tidak berubah sama sekali (31.455 byte, 0 diff).
4. **Alasan Belum Dapat Dinyatakan Selesai Final**:
   - Perubahan masih berada pada *uncommitted working tree* di branch `main` lokal dan belum di-commit/push ke remote repository (menunggu izin eksplisit pengguna).
   - Stage 3 memerlukan tinjauan visual (*human review*) oleh pemilik proyek terhadap ergonomi antarmuka sebelum gerbang Stage 4 dibuka.
   - Tiga keputusan desain/pertanyaan terbuka (`OQ-13`, `OQ-17`, dan perbedaan identitas siswa `A05` terhadap baseline `D-36/D-41/D-45`) masih berstatus terbuka dan sengaja tidak diputuskan sepihak oleh AI.

---

## 3. Tabel Verifikasi Hasil Prompt B

Berikut adalah hasil audit faktual per area revisi yang diperiksa langsung pada kode dan pengujian:

| Area Revisi Prompt B | Status Verifikasi | Berkas yang Diperiksa | Bukti Konkret pada Kode / Pengujian | Kekurangan, Risiko, atau Batasan yang Tersisa |
| :--- | :--- | :--- | :--- | :--- |
| **A. Dashboard Guru (`W05`)** | **Terverifikasi selesai** | `prototype/web/pages-3.js` (L180–L260), `prototype/assets/web.css` (L1448–L1577, L1620–L1668) | - Fungsi `groupedExams(mine)` memfilter hanya `e.acc[c].st === "OPEN"`.<br>- Pengelompokan dilakukan per Kelas (`Kelas 3A`, `Kelas 4A`) lalu per Mata Pelajaran (`.cls-subj-hd`).<br>- Draf ujian (`Kuis Perkalian`) tidak muncul di Dashboard.<br>- Tidak ada string rincian jumlah jenis soal (*"10 PG, 5 esai"*).<br>- Tampil metrik `Sudah mengumpulkan`, `Belum mengumpulkan`, diagram donut SVG (`.donut-svg`), progress bar (`.pbar`), dan tombol `"Pantau ujian"` (`A.monGo`).<br>- Bagian `Perlu ditindaklanjuti` dan `Ujian saya` dimulai tertutup (`accOpen = { todo: false, mine: false }`). | Data peserta dihitung dari penyimpanan simulasi `Sim` di memori peramban; akan terikat ke tabel `ExamAttempt` saat backend Stage 4 dibangun. |
| **B. Navigasi, Breadcrumb, & Indikator Sesi** | **Terverifikasi selesai** | `prototype/web/web-core.js` (L193–L206, L310–L325), `prototype/tests/stage3-tests.html` (L570–L585) | - Fungsi `breadcrumbHtml(r, wf, title)` mengembalikan string kosong `""` jika `trail.length <= 1`, sehingga halaman root (`/dashboard`, `/exams`, dll.) bebas breadcrumb redundan `Home › Dashboard`. Sub-halaman (`/exams/new`, `/results`, dll.) tetap merender breadcrumb `<nav class="bc">`.<br>- Di fungsi `shell()`, `B.session()` pada `.hdr-right` dibungkus kondisi `if (S.role === "admin")`, sehingga indikator `"Sesi operasional aktif · kunci 16.00 WITA"` tidak muncul pada navbar Guru. | Jam penguncian 16.00 WITA adalah nilai contoh visual sementara (`OQ-01`). |
| **C. Halaman Ujian dan Soal (`/exams`)** | **Terverifikasi selesai** | `prototype/web/pages-3.js` (L261–L341), `prototype/tests/stage3-tests.html` (L595–L600) | - `P("/exams")` menyediakan input pencarian `input[aria-label="Cari ujian"]`, `select[aria-label="Filter kelas"]`, dan `select[aria-label="Filter status ujian"]`.<br>- Fungsi `examsTable(mine)` menyajikan tabel berkepadatan rendah: `Judul ujian`, `Kelas`, `Mata pelajaran`, `Tanggal`, `Status ujian`, `Aksi`.<br>- Draf (`Kuis Perkalian`) dan ujian berstatus `NOT_OPEN` tersimpan dan dapat dikelola di halaman ini. | Pencarian dan pemfilteran bekerja secara client-side pada array `mine` in-memory. |
| **D. Hasil, Penilaian, & Ekspor 2 File Excel** | **Terverifikasi selesai** | `prototype/web/pages-3.js` (L640–L700), `prototype/web/pages-2.js` (L128–L186), `prototype/tests/stage3-tests.html` (L600–L615) | - Header `/monitoring` dan `/exams/access` memakai label natural: `"Pilih Kelas"` dan `"Pilih Ujian — Kelas X"`, disertai tombol `"← Ganti Kelas"`. Tidak ada penomoran kaku `"1. Pilih kelas"`.<br>- Halaman `/publication` menyediakan 2 kartu dan tombol ekspor terpisah:<br>  1. `#btnExpRekap`: `Unduh Rekap Nilai (.xlsx)` dengan kolom `Nama`, `Kelas`, `Pelajaran`, `Nilai`.<br>  2. `#btnExpRincian`: `Unduh Rincian Jawaban (.xlsx)` dengan kolom `Nama`, `No. soal`, `Jawaban siswa`, `Kunci`.<br>- Fungsi `A.expRun(kind)` menegaskan bahwa data ujian tidak dihapus/diubah.<br>- Pemisahan 3 komponen nilai (Nilai Sementara, Status Pemeriksaan, Nilai Akhir) tetap terjaga. | Pembuatan file biner `.xlsx` nyata memerlukan pustaka/backend server pada Tahap 4; saat ini prototipe memvalidasi skema kolom dan mensimulasikan unduhan. |
| **E. Editor Soal Rich-Text (`rich.js`)** | **Terverifikasi selesai** | `prototype/assets/rich.js` (L56–L95), `prototype/web/pages-3.js` (L380–L435), `prototype/assets/web.css` (L1596–L1618), `stage3-tests.html` (L495–L515) | - `Rich.bar()` tidak lagi merender tombol preset `Kecil/Normal/Besar/Judul` dan tombol `size-custom` ("Terapkan").<br>- Event listener `handleSizeInput` dipasang pada `input.rt-size` (`input` dan `change`) yang langsung menerapkan `span` ber-inline style `font-size: Npx` pada range seleksi aktif.<br>- Tombol gambar pada toolbar soal dan di samping opsi jawaban PG memakai ikon SVG `image` dengan atribut `title="Tambahkan gambar"` dan `aria-label="Tambahkan gambar"`.<br>- Pemformatan bold, italic, dan underline per rentang teks tetap berfungsi sempurna. | Kebijakan penyimpanan berkas gambar di server dan batas unggah produksi terkait `OQ-13` belum diputuskan. |
| **F. Prototipe Android Siswa (`android.js`)** | **Terverifikasi selesai** | `prototype/android/android.js` (L73–L92, L95–L182, L185–L202), `prototype/assets/android.css` (L16–L45), `stage3-tests.html` (L615–L640) | - Layar siswa menggunakan `font-family: "Segoe UI", system-ui`, teks soal diperbesar ke `18.5px` (line-height `29px`), opsi `17.5px`.<br>- Tiga state proses eksplisit ditampilkan:<br>  1. `"Memuat ujian…"` (di `S.A01`, `skel()`, dan saat memuat data).<br>  2. `"Menyimpan jawaban…"` (di `setAns()`, toast, dan `pnote`).<br>  3. `"Menyinkronkan jawaban…"` (di `pill()` dan banner status).<br>- Ikon SVG segitiga tanda seru (`WARN_TRI`) ditampilkan pada banner offline, validasi nama kosong (`A05`), petunjuk sebelum mulai (`A06`), konfirmasi belum terjawab (`A09`), dan dialog peringatan.<br>- Peringatan keluar/pindah aplikasi menyertakan catatan batasan teknis OS Android (`OQ-17`).<br>- Penyimpanan lokal dan pengiriman ulang (`D.retry()`) idempoten dan tidak membuat record percobaan baru. | Mekanisme lock task mode / screen pinning tingkat OS memerlukan implementasi Android native (Kotlin) pada Tahap 7. |
| **G. Halaman Login & Ilustrasi SVG** | **Terverifikasi selesai** | `prototype/web/pages-1.js` (L14–L40), `prototype/assets/web.css` (L1670–L1715), `stage3-tests.html` (L610–L615) | - Template `/login` dibungkus kontainer split `.auth-shell`.<br>- Panel samping `.auth-illo` merender ilustrasi vektor SVG bertema ujian (`LOGIN_SVG`: kertas ujian, tanda centang biru-indigo, progress bar, pensil).<br>- Pada media query desktop (`> 860px`), layout menampilkan 2 kolom (ilustrasi 380px + card login 420px). Pada layar mobile (`<= 860px`), `.auth-illo` disembunyikan otomatis (`display: none`). | Otentikasi saat ini adalah simulasi peran in-memory tanpa password hashing server nyata. |
| **H. Halaman dan Operasi Admin** | **Terverifikasi selesai** | `prototype/web/pages-3.js` (L633–L666), `prototype/web/pages-2.js` (L242–L320), `stage3-tests.html` (L181–L238, L570–L578) | - Kepadatan visual diselaraskan dengan halaman Guru.<br>- Bagian `"Perlu tindakan"` pada Dashboard Admin dimulai tertutup (*default collapsed*).<br>- Seluruh kontrol sesi operasional global, pembukaan/penutupan akses ujian kelas (tunggal & massal), data sekolah (akun guru, roster siswa, mapel), jam penguncian, dan log audit tetap utuh dan berfungsi penuh. | Penjadwalan buka/tutup otomatis masih berstatus terbuka (`OQ-16`); kontrol saat ini manual oleh Admin sesuai baseline. |

---

## 4. Audit Pengujian Faktual

Pengujian dijalankan langsung pada lingkungan peramban riil tanpa manipulasi atau asumsi.

### A. Perbedaan Pengujian Prompt B vs Audit Ulang Saat Ini
- **Pengujian pada Akhir Prompt B**: Dijalankan pada 2026-10-25 17:03 WITA setelah perbaikan selektor breadcrumb (`.bc`), menghasilkan 180 Lulus dari 180 pengujian.
- **Pengujian Audit Ulang Saat Ini**: Dijalankan ulang secara independen pada 2026-10-25 17:21 WITA untuk memastikan konsistensi hasil tanpa ada efek samping perubahan berkas.

### B. Perintah Pengujian yang Dijalankan
```powershell
cd "C:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm"
powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1
```

### C. Lingkungan Eksekusi
- **Peramban**: Microsoft Edge Headless (`msedge.exe`) dengan parameter `--headless --disable-gpu --allow-file-access-from-files --remote-debugging-port=8783`.
- **Halaman Pengujian**: `prototype/tests/stage3-tests.html`.
- **Sistem Operasi**: Windows 11.
- **Durasi Eksekusi**: ~18 detik.

### D. Hasil Audit Aktual
```text
RINGKASAN: 180 pengujian | LULUS 180 | GAGAL 0 | TIDAK DAPAT DIUJI 0
```
- **Error JavaScript Konsol / Runtime**: **0 error** (ditangkap via listener `window.addEventListener("error")` pada setiap iframe pengujian).
- **Hasil per Kelompok Pengujian**:
  1. `M1 Navigasi & peran`: 12 LULUS, 0 GAGAL
  2. `G/K Sidebar & responsif`: 22 LULUS, 0 GAGAL
  3. `M2 Alur Guru`: 24 LULUS, 0 GAGAL
  4. `M3 Alur Admin`: 26 LULUS, 0 GAGAL
  5. `M4 Pemantauan & hasil`: 19 LULUS, 0 GAGAL
  6. `H Komponen status`: 8 LULUS, 0 GAGAL
  7. `Sapuan rute × peran × state & J Notifikasi`: 6 LULUS, 0 GAGAL (176 kombinasi rute/role/state ter-render utuh)
  8. `K Aksesibilitas dasar`: 7 LULUS, 0 GAGAL (label form, target sentuh desktop `>= 24px` & mobile `>= 32px`, keyboard focus, bebas overflow pada 390px & 768px)
  9. `M5 Alur Android Siswa`: 22 LULUS, 0 GAGAL (A01–A16, offline/online sync, retry idempoten, 390px responsive)
  10. `Tahap 2 Misi C–J & Revisi Prompt B`: 34 LULUS, 0 GAGAL (pemformatan kata tunggal, ukuran font px langsung, gambar soal & opsi PG, 4 tipe soal, collapsible dashboard, donut chart, natural headers, 2 file ekspor Excel, ilustrasi login SVG, 3 state proses & segitiga peringatan Android, 2 siswa bernama sama terpisah ID)

### E. Batasan Pembuktian Pengujian Otomatis
- Pengujian otomatis membuktikan bahwa **logika JavaScript, struktur DOM, styling CSS, dan alur simulasi interaktif berjalan 100% benar di engine Chromium peramban desktop**.
- Pengujian otomatis **TIDAK DAPAT** membuktikan:
  1. Perilaku sentuhan pada layar fisik perangkat smartphone Android sungguhan (mis. perbedaan vendor OS seperti OneUI/MIUI).
  2. Batas ukuran unggah gambar di sisi server (karena belum ada server HTTP).
  3. Format biner berkas `.xlsx` hasil kompilasi library server.

---

## 5. Bug, Regresi, Risiko, dan Pekerjaan Tertunda

### A. Bug yang Ditemukan dan Telah Diperbaiki Selama Siklus Prompt B
1. **Selektor Elemen Breadcrumb**: Pada awal pembuatan pengujian Prompt B, kode tes memeriksa `#main .crumb`, padahal komponen `web-core.js` menghasilkan `<nav class="bc">`. Hal ini sempat menyebabkan 1 tes gagal (179 lulus, 1 gagal) dan langsung diperbaiki menjadi `#main .bc` sehingga pengujian mencapai 180/180 Lulus.
2. **Kutipan String Penutup pada Dropdown Filter**: Pada baris 335 `pages-3.js`, sempat terdapat kesalahan kutipan `"</select>' +` yang langsung diperbaiki menjadi `"</select>" +` sebelum pengujian dijalankan.

### B. Hasil Pemeriksaan Regresi
- **Alur Guru**: Pembuatan 4 tipe soal, pengaturan acak soal/opsi, pratinjau tanpa kunci, penyimpanan draf, penandaan ujian siap digunakan, pemeriksaan manual esai, dan pemberian izin remedial tetap berfungsi normal tanpa regresi.
- **Alur Admin**: Kontrol akses ujian (buka/tutup/selesaikan per kelas), perlindungan terhadap ujian draf, tindakan khusus ujian selesai dengan audit log, pengaturan jam operasional, dan manajemen akun guru/siswa tetap berfungsi normal tanpa regresi.
- **Alur Siswa**: Pengerjaan soal PG, B/S, isian singkat, dan esai; transisi antarsoal; peta soal; konfirmasi kirim; penanganan offline; dan pengiriman jawaban tetap stabil.

### C. Risiko dan Keterbatasan Prototipe yang Masih Tersisa
1. **Penyimpanan Berbasis Memori / SessionStorage**: Seluruh data ujian, jawaban siswa, dan perubahan status tersimpan di memori browser dan `sessionStorage`. Data akan kembali ke kondisi bawaan bila sesi peramban di-refresh total tanpa persistensi.
2. **Simulasi Ekspor Berkas Excel**: Halaman `/publication` memvalidasi dan menampilkan pratinjau tabel yang tepat untuk File 1 (Rekap) dan File 2 (Rincian), namun belum mengunduh berkas biner `.xlsx` terkompresi karena pembuatan biner membutuhkan backend pada Tahap 4.
3. **Simulasi Sinkronisasi**: State koneksi online/offline pada prototipe Android disimulasikan menggunakan timer JavaScript dan kontrol demo, bukan melalui koneksi soket jaringan riil.

---

## 6. Kepatuhan terhadap `PROJECT_BASELINE.md`

Audit memastikan tidak ada deviasi yang melanggar dokumen acuan tertinggi proyek:

| Prinsip / Aturan Baseline | Status Kepatuhan | Bukti Faktual |
| :--- | :--- | :--- |
| **Integritas Berkas Baseline** | **100% Patuh** | Ukuran berkas tepat **31.455 byte**, hash identik, `git diff PROJECT_BASELINE.md` menghasilkan **0 diff**. |
| **Larangan Memulai Tahap 4** | **100% Patuh** | Tidak ada endpoint API (Express/Fastify/Next.js API route), tidak ada migrasi SQL/PostgreSQL, tidak ada skrip database produksi, dan tidak ada project Android Kotlin native yang dibuat. Seluruh perubahan murni berada di dalam direktori `prototype/` dan `docs/`. |
| **Pemisahan Jam Operasional Siswa vs Fleksibilitas Guru (§5.3)** | **100% Patuh** | Indikator penguncian operasional sesi sekolah disembunyikan dari navbar Guru sehingga mempertegas bahwa Guru berhak bekerja menyusun soal dan memeriksa nilai kapan saja tanpa batas jam operasional siswa. |
| **Pemisahan 5 Sumbu Status (D-48)** | **100% Patuh** | Status persiapan ujian, status akses kelas, status sesi operasional, status izin remedial, dan status pengerjaan siswa dievaluasi dan ditampilkan secara independen tanpa saling menimpa. |
| **Pemisahan Identitas Institusi vs Produk (D-03, D-38)** | **100% Patuh** | `schoolName` (*SDIT Al-Farih*) dan `appName` (*EduExam*) dipisahkan secara ketat pada kop login, header web, layar Android, dan pratinjau ekspor. |

---

## 7. Status Dua Ekspor Excel dan Keputusan Terbuka

### A. Verifikasi Fungsi Ekspor Excel (Baseline §5.12 & D-20)
Kode pada `prototype/web/pages-2.js` (baris 141–181) telah diaudit dan diverifikasi:
1. **File 1 — Rekap nilai siswa**:
   - ID Elemen: `#btnExpRekap`
   - Kolom: `Nama`, `Kelas`, `Pelajaran`, `Nilai`.
   - Pratinjau: Menampilkan siswa yang sudah memiliki nilai akhir (mis. *Siswa Contoh B: 85*) dan penanda *Belum final* bagi siswa yang jawabannya masih menunggu pemeriksaan esai atau keputusan pengecualian.
2. **File 2 — Rincian jawaban siswa**:
   - ID Elemen: `#btnExpRincian`
   - Kolom: `Nama`, `No. soal`, `Jawaban siswa`, `Kunci`.
   - Pratinjau: Menampilkan nomor butir soal, jawaban pilihan/teks siswa, serta kunci jawaban/pedoman staf.
3. **Filter Konteks**: Kedua file secara konsisten mengikuti kelas (`3A`, `4A`, `5A`) dan ujian yang dipilih oleh Guru/Admin.
4. **Prinsip Non-Destruktif**: Antarmuka dan kode `A.expRun()` secara eksplisit menyatakan bahwa tindakan mengunduh tidak menghapus atau mengubah data hasil ujian di sistem.

### B. Keputusan Terbuka yang Sengaja Tidak Diputuskan Sepihak
1. **`OQ-13` (Cakupan Akhir Format Rich-Text & Batas Ukuran Gambar)**:
   - *Status:* **Tetap Terbuka**.
   - *Implementasi Prototipe:* Mendukung bold, italic, underline, input font-size numerik dalam `px`, dan penyisipan gambar base64 (`data:image/*`) di memori peramban. Kebijakan penyimpanan file storage dan kompresi server diserahkan untuk keputusan arsitektur Tahap 4.
2. **`OQ-17` (Mekanisme Deteksi Pindah Aplikasi & Keterbatasan OS Android)**:
   - *Status:* **Tetap Terbuka**.
   - *Implementasi Prototipe:* Simulasi mendeteksi tombol keluar atau perpindahan fokus/tab dan memunculkan dialog peringatan dengan ikon segitiga peringatan (`WARN_TRI`) yang ramah tanpa menuduh curang. Batasan teknis bahwa penguncian sistem penuh membutuhkan native Android app pinning dicatat eksplisit.
3. **Perilaku Identitas Siswa pada Layar A05 (Stage 3 vs Baseline `D-36/D-41/D-45`)**:
   - *Status:* **Dicatat sebagai Isu Terbuka Menunggu Keputusan Pemilik**.
   - *Implementasi Prototipe:* Mengizinkan pengetikan nama bebas tanpa penolakan roster di depan, dengan penerbitan `attemptId` unik untuk setiap percobaan (sehingga dua siswa bernama sama *"Rina Putri"* tidak saling menimpa data). Hal ini berbeda dari baseline awal di mana nama wajib dicocokkan ke roster `Student` Admin. Peringatan desain dicantumkan di layar A05 dan di `docs/DECISION_LOG.md` (`D-49`).
4. **`OQ-18 / OQ-12` (Varian Tampilan Hasil Siswa `H-1`, `H-2`, `H-3`)**:
   - *Status:* **Tetap Terbuka**.
   - *Implementasi Prototipe:* Ketiga varian hasil tetap dapat ditinjau melalui dropdown Kontrol Demo pada layar `A10` tanpa mengunci kebijakan final.
5. **`OQ-16` (Penjadwalan Otomatis vs Pembukaan Manual)**:
   - *Status:* **Tetap Terbuka (Default MVP: Manual)**.
   - *Implementasi Prototipe:* Pembukaan dan penutupan akses kelas dilakukan secara manual oleh Admin melalui tombol aksi tunggal maupun massal.

---

## 8. Kondisi Git dan Status Sinkronisasi Remote

Pemeriksaan status Git pada working tree lokal (`git status`, `git log`, `git diff`):

- **Branch Aktif**: `main`.
- **Commit Terakhir di Repository**: `d435795` (*"feat(prototype): refine Stage 3 visual design per Medtech analytics UX reference and add completion recovery report"*).
- **Status Sinkronisasi Remote**: Commit `HEAD` lokal sama dengan `origin/main`.
- **Status Working Tree Lokal**: **Uncommitted Changes (Perubahan Belum Di-commit)**:
  - 11 berkas yang dimodifikasi (*modified*):
    - `docs/AI_PROJECT_STATE.md`
    - `docs/AI_WORKLOG.md`
    - `prototype/android/android.js`
    - `prototype/assets/android.css`
    - `prototype/assets/rich.js`
    - `prototype/assets/web.css`
    - `prototype/tests/stage3-tests.html`
    - `prototype/web/pages-1.js`
    - `prototype/web/pages-2.js`
    - `prototype/web/pages-3.js`
    - `prototype/web/web-core.js`
  - 2 berkas baru belum terlacak (*untracked files*):
    - `docs/AI_STAGE3_PREPARATION_REPORT.md`
    - `docs/AI_STAGE3_IMPLEMENTATION_REPORT.md`
- **Kepatuhan Larangan Commit/Push**: Seluruh perubahan sengaja dipertahankan di *working tree* lokal dan **tidak di-commit maupun di-push**, mematuhi instruksi eksplisit pengguna (*"Jangan melakukan commit atau push selama tugas pelaporan ini"*).

---

## 9. Daftar Hal yang Harus Diperiksa / Diputuskan Sebelum Stage 3 Dinyatakan Selesai

Sebelum pengguna menandai Stage 3 selesai secara resmi dan bersiap melangkah ke Tahap 4:
1. **Pemeriksaan Visual Mandiri (Human Review)**:
   - Membuka `prototype/web/index.html#/login` untuk melihat ilustrasi baru di desktop dan memastikan responsivitasnya saat ukuran jendela diperkecil.
   - Masuk sebagai Guru (`#/dashboard`) dan memeriksa tampilan kartu `Ujian saya` yang hanya memuat ujian aktif `OPEN` dengan diagram donut SVG.
   - Masuk ke `#/exams/new` dan mencoba memblok teks untuk menguji input ukuran font `px` langsung tanpa tombol Terapkan.
   - Masuk ke `#/publication` dan memeriksa pratinjau tabel untuk File 1 (Rekap nilai) dan File 2 (Rincian jawaban).
   - Membuka `prototype/android/index.html` dan mencoba alur pengerjaan soal untuk melihat tampilan 3 state proses dan ikon peringatan segitiga.
2. **Persetujuan Perilaku Identitas Siswa**:
   - Memutuskan apakah pendekatan nama bebas dengan `attemptId` unik di Stage 3 akan diresmikan ke baseline sebagai pengganti pencocokan kaku roster `Student` (`D-36/D-41/D-45`), ataukah roster Admin akan tetap menjadi acuan validasi wajib pada backend Tahap 4.
3. **Persetujuan Git Commit & Push**:
   - Memberikan instruksi eksplisit kepada AI untuk melakukan `git add`, `git commit`, dan `git push origin main` setelah seluruh tampilan disetujui.

---

## 10. Rekomendasi Langkah Berikutnya (Dalam Ruang Lingkup Stage 3)

1. Pengguna meninjau berkas audit ini (`docs/STAGE_3_PROMPT_B_FINAL_AUDIT.md`) dan laporan implementasi (`docs/AI_STAGE3_IMPLEMENTATION_REPORT.md`).
2. Pengguna melakukan peninjauan visual langsung di browser lokal.
3. Jika seluruh revisi Prompt B telah memuaskan, berikan perintah untuk melakukan commit dan push perubahan lokal ke branch `main`.
4. Setelah commit dan push selesai, buat penutupan resmi Stage 3 sebelum memulai perencanaan arsitektur dan kontrak API Tahap 4.
