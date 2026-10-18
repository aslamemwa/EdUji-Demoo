# ANTIGRAVITY MEMORY — MEMORI KERJA JANGKA PANJANG PROYEK EDUEXAM

**Tanggal Penyusunan:** 2026-10-18 (WITA / UTC+8)  
**Sumber Kebenaran Utama:** [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) (TIDAK BOLEH DIUBAH)  
**Repositori GitHub Aktif:** `https://github.com/aslamemwa/EduExamm.git` (branch `main`)  
**ID Percakapan Asal (Laptop Lama):** `58b32bde-1629-4d4e-adbe-b7dc03797c79`

Dokumen ini menyimpan seluruh konteks historis, keputusan produk/teknis/desain, preferensi kerja pemilik proyek, aturan kolaborasi AI, serta pelajaran dari sesi-sesi sebelumnya agar pengembangan dapat dilanjutkan di perangkat baru tanpa kehilangan arah dan tanpa mengulang dari awal.

---

## 1. Identitas dan Tujuan Proyek EduExam

### 1.1 Identitas Produk & Sekolah (`D-03`, `D-38`, `OQ-29`)
- **`appName` (Nama Produk):** **`EduExam`** — digunakan sebagai nama kerja produk sementara untuk eksplorasi visual dan dokumentasi, dengan syarat pemeriksaan merek resmi di DJKI (PDKI) tidak menemukan konflik relevan.
- **Nama Cadangan (`Fallback`):** **`EdUji`** — dievaluasi dan digunakan apabila pemeriksaan resmi DJKI menemukan konflik merek yang relevan pada nama `EduExam` (setelah `EdUji` juga diperiksa).
- **Status Hukum Merek (`[TERBUKA / PEKERJAAN TERPISAH]`):** Pencarian web awal **bukan** bukti *legal clearance*. Pemeriksaan resmi DJKI tercatat sebagai pekerjaan terpisah yang belum selesai. Dilarang menyatakan `EduExam` atau `EdUji` telah terdaftar atas nama pemilik proyek. Nama folder proyek atau nama repositori tidak otomatis menentukan nama produk.
- **`schoolName` (Nama Sekolah):** **`SDIT Al-Farih`** — nilai awal yang disimpan di entitas `SchoolProfile` dan **wajib dapat diubah** melalui halaman pengaturan profil sekolah tanpa mengubah kode.
- **Pemisahan Wajib:** `appName` dan `schoolName` adalah dua konfigurasi yang wajib terpisah di seluruh dokumentasi, UI, kop ekspor Excel, dan notifikasi. Dilarang melakukan *hardcode* nama sekolah atau jam penguncian ke dalam komponen UI.

### 1.2 Tujuan Produk (`PROJECT_BASELINE.md` §1–§2)
Membangun platform ujian digital sekolah terintegrasi yang terdiri dari:
1. **Website Admin** (manajemen operasional, kontrol akses ujian per kelas, data master, sesi operasional, keputusan pengecualian, audit log).
2. **Website Guru** (bank soal yang dapat dipakai ulang, pembuatan wadah ujian, pemeriksaan jawaban esai/`NEEDS_REVIEW`, pemberian izin remedial, pengajuan pengecualian terlambat).
3. **Aplikasi Android Siswa** (pengerjaan ujian ramah anak SD tanpa akun individual, penyimpanan lokal instan, sinkronisasi tahan gangguan jaringan).
4. **Backend/API Bersama** (satu-satunya penentu aturan bisnis dan status resmi).
5. **Database Pusat** (menyimpan seluruh entitas dengan ID stabil).
6. **Penyimpanan Berkas Pendukung** (untuk gambar soal; database hanya menyimpan referensi berkas).

---

## 2. Konteks Pengguna, Pemilik Proyek, Tujuan Bisnis, dan Pihak Sekolah

- **Sekolah Pengguna Awal:** **SDIT Al-Farih**.
- **Lokasi & Zona Waktu Sekolah (`D-29`, `OQ-02`):** Berlokasi di **Bima**, menggunakan zona waktu **`Asia/Makassar` (WITA / UTC+8)** yang disimpan pada `SchoolProfile`. Seluruh *timestamp* teknis di backend dan database disimpan dalam **UTC**.
- **Struktur Kelas & Kapasitas (`D-06`, Baseline §4):**
  - Terdiri dari **8 kelompok kelas (`ClassGroup`)**: `3A`, `3B`, `4A`, `4B`, `5A`, `5B`, `6A`, `6B` (Tingkat kelas 3–6 SD, kelompok A dan B).
  - Sekitar **30 siswa per kelompok kelas** (~240 siswa total).
  - Pengujian beban bertahap wajib direncanakan untuk **10, 30, 100, 200, hingga 300 pengguna virtual (VU)**.
- **Karakteristik Pengguna:**
  - **Admin:** Memiliki akun individual; memegang kendali operasional pembukaan/penutupan akses kelas ujian (`ExamClassAccess`), jam penguncian global (`OperationalSession`), data master (akun guru, roster siswa, mata pelajaran), persetujuan pengecualian jawaban terlambat, dan audit log.
  - **Guru:** Memiliki akun individual; **dapat melihat semua kelas** (bukan hanya kelas tertentu, `D-05`), menyusun bank soal, membuat wadah ujian (dengan status awal kelas `NOT_OPEN` / *Belum Dibuka*), memeriksa esai & `NEEDS_REVIEW`, memberikan/mencabut izin remedial, dan mengajukan pengecualian jawaban terlambat per `ExamAttempt`.
  - **Siswa (Kelas 3–6 SD):** **Tanpa akun individual, tanpa kata sandi, tanpa PIN, tanpa QR code, dan tanpa nomor absensi pada MVP** (`D-04`, `D-21`, `D-45`). Siswa memilih tingkat kelas → memilih kelompok A/B → memilih ujian → mengetik nama yang dicocokkan server terhadap roster `Student` yang dikelola Admin.
- **Sasaran Proyek (`D-26`):** Target waktu pengembangan ±2 bulan dan biaya operasional Rp0 jika layak secara teknis. Keduanya adalah **sasaran yang harus divalidasi melalui pengujian, bukan jaminan mutlak**.

---

## 3. Preferensi Komunikasi dan Cara Kerja Pemilik Proyek

Saat berkolaborasi dengan AI coding assistant (Antigravity), pemilik proyek memiliki preferensi kerja yang sangat jelas dan tegas:

1. **Bahasa & Gaya Komunikasi:**
   - Gunakan **Bahasa Indonesia** yang lugas, terstruktur, dan langsung ke inti permasalahan.
   - Di ruang chat, pemilik menggunakan sapaan santai (*"gue/lu"* atau *"saya/Anda"*), namun mengharapkan respons teknis yang presisi, jujur, dan rapi dengan tautan file yang dapat diklik.
   - Di dalam dokumen spesifikasi dan teks UI, gunakan Bahasa Indonesia yang bersih, konsisten, dan sesuai konteks pengguna (profesional-tenang untuk Admin/Guru; ramah dan mudah dipahami anak SD untuk aplikasi Android siswa).
2. **Alur Kerja Bertahap dengan Titik Henti (*Approval Gate*):**
   - **Audit / Periksa Dulu → Laporkan Bukti Konkret → Ajukan Rencana/Konsep → Tunggu Persetujuan Eksplisit → Baru Eksekusi.**
   - Jangan pernah melompat ke tahap berikutnya (misalnya dari Tahap 3 ke Tahap 4/backend) atau melakukan perombakan besar sebelum pemilik memberikan persetujuan eksplisit.
3. **Kejujuran Teknis & Anti-Klaim Palsu:**
   - Jangan pernah mengklaim suatu file telah dibaca, diubah, atau diuji jika belum benar-benar dilakukan.
   - Jangan mengklaim kontras warna WCAG 2.1 AA, keamanan, sinkronisasi jaringan, atau kapasitas beban telah terverifikasi tanpa pengujian aktual.
   - Bedakan secara eksplisit antara fakta yang sudah terverifikasi, rekomendasi/usulan, dan keputusan yang masih terbuka (`[TERBUKA]`).
4. **Protokol Wajib Jika Terhenti di Tengah Jalan (Limit/Kuota/Waktu/Error):**
   - Jika proses berhenti sebelum seluruh tugas tuntas, **dilarang diam dan dilarang mengklaim pekerjaan sudah selesai**.
   - Wajib mendahulukan penyimpanan pekerjaan dan pemutakhiran laporan progres di [`docs/prototype/PROGRESS_REPORT.md`](prototype/PROGRESS_REPORT.md) (serta menampilkannya di chat) yang memuat 6 poin: (1) Tahap & progres terakhir, (2) Pekerjaan yang sudah dilakukan beserta lokasi file, (3) Hasil audit/keputusan desain, (4) Kendala penyebab berhenti, (5) Langkah berikutnya, dan (6) Prompt siap salin untuk melanjutkan sesi.

---

## 4. Aturan Wajib bagi AI di Proyek EduExam

1. **Baca Acuan Utama Terlebih Dahulu:** Selalu baca [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md), [`README.md`](../README.md), [`docs/DECISION_LOG.md`](DECISION_LOG.md), dan dokumen terkait sebelum melakukan perubahan apa pun.
2. **Larangan Mengubah Baseline:** Jangan pernah mengubah, menghapus, atau menimpa [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md). Jangan menghapus fitur baseline demi menyederhanakan desain atau implementasi.
3. **Satu Sumber Kebenaran (*Single Source of Truth*):** Cari definisi entitas, enum, status, API, dan komponen yang sudah ada sebelum membuat yang baru; jangan membuat struktur duplikat atau nama generik (`data`, `temp`, `status2`).
4. **Jangan Mengarang Keputusan Terbuka:** Semua item berstatus `[TERBUKA]` (`OQ-xx`) di [`docs/DECISION_LOG.md`](DECISION_LOG.md) tidak boleh ditetapkan secara sepihak sebagai aturan bisnis final. Pada prototipe UI, tampilkan *state* atau *placeholder* yang diperlukan dengan label jelas bahwa keputusannya masih terbuka.
5. **Keamanan & Konfigurasi:** Jangan menaruh rahasia, kredensial, token, atau password di frontend maupun repositori. Jangan melakukan *hardcode* `appName`, `schoolName`, atau jam operasional (`16.00 WITA`) ke komponen UI.
6. **Sinkronisasi Dokumentasi:** Setiap kali ada keputusan baru yang disetujui pemilik atau perubahan perilaku, perbarui [`docs/DECISION_LOG.md`](DECISION_LOG.md) dan dokumen terkait agar tidak terjadi kontradiksi antar-dokumen.

---

## 5. Keputusan Teknis, Arsitektur, dan Desain beserta Alasannya

### 5.1 Arsitektur & Model Domain (`D-01` s.d. `D-47`)
1. **Backend sebagai Otoritas Tunggal (`D-02`, `D-10`):**
   - Seluruh validasi akses, status ujian, waktu terima jawaban, dan penguncian operasional ditentukan oleh server menggunakan waktu server (UTC). Jam perangkat siswa tidak pernah dipercaya karena mudah dimanipulasi.
2. **Pemisahan `Exam` dan `ExamClassAccess` (`D-30`, `D-39`, `OQ-32`):**
   - `Exam` hanya menyimpan metadata dan konfigurasi ujian (judul, mata pelajaran, susunan soal).
   - Status operasional utama berada pada **`ExamClassAccess`** per kelas (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`).
   - *Alasan:* Satu ujian yang sama sering diberikan ke beberapa kelompok kelas (mis. 4A dan 4B) pada waktu yang berbeda; memisahkan status ke `ExamClassAccess` mencegah duplikasi ujian sekaligus memberi kontrol presisi per kelas.
3. **Pembagian Kewenangan Pembuatan Wadah Ujian vs Pembukaan Akses (`D-32`, `D-40`, `OQ-30`):**
   - Guru menyusun Bank Soal dan dapat membuat wadah ujian (`Exam` + kelas target). Saat wadah dibuat, seluruh `ExamClassAccess` otomatis berstatus `NOT_OPEN` (*Belum Dibuka*).
   - Hanya **Admin** yang berwenang membuka akses operasional (`NOT_OPEN` → `OPEN`), menutup sementara (`ACCESS_CLOSED`), menyelesaikan (`COMPLETED`), atau melakukan tindakan khusus pada ujian `COMPLETED` dengan alasan wajib & `AuditLog` (`D-34`, `OQ-09`).
   - *Alasan:* Memudahkan guru menyiapkan materi ujian tanpa risiko ujian terbuka secara tidak sengaja kepada siswa sebelum jadwal operasional yang dikendalikan Admin.
4. **Evaluasi Akses Ujian Empat Variabel (`D-46`):**
   - Status `ExamClassAccess = OPEN` (*Sedang Dibuka*) saja **tidak pernah cukup** untuk mengizinkan siswa memulai ujian.
   - Server wajib mengevaluasi kombinasi 4 variabel: (1) `ExamClassAccess`, (2) `OperationalSession` (jam penguncian global), (3) `RemedialGrant` (izin remedial spesifik), dan (4) `ExamAttempt` (riwayat percobaan siswa).
5. **Aturan Penguncian Operasional Global (`D-07`, `D-28`, `D-43`, `OQ-01`, `OQ-05/R-14`):**
   - Menggunakan satu jam penguncian global di `OperationalSession` (contoh visual sementara: `16.00 WITA`; nilai default final masih `[TERBUKA]` pada `OQ-01`).
   - Penguncian ini **bukan** timer durasi hitung mundur per siswa (timer per siswa di luar cakupan MVP).
   - Saat jam penguncian tiba, sistem **mencegah dimulainya ujian baru**, tetapi **tidak otomatis memutus percobaan siswa yang sedang berjalan (`IN_PROGRESS`)**. Penguncian juga tidak mengubah status ujian menjadi `COMPLETED`.
6. **Pelestarian Jawaban Lokal & Alur Pengecualian Jawaban Terlambat (`D-13`, `D-31`, `D-33`, `D-35`, `OQ-04`, `OQ-08`, `OQ-10/R-12`):**
   - Jawaban lokal di perangkat Android siswa **tidak pernah dihapus** saat koneksi putus, saat jam penguncian tiba, maupun saat Admin menutup akses ujian.
   - Jawaban lokal belum dianggap pengiriman resmi sampai server memberikan konfirmasi.
   - Jika server gagal memvalidasi saat siswa baru ingin mulai, tolak mulai ujian baru tetapi pertahankan jawaban lokal siswa yang sedang mengerjakan (`D-31`).
   - Jawaban yang tiba setelah `ACCESS_CLOSED` atau `COMPLETED` tetap disimpan di server dan ditandai terlambat. Pengecualian diajukan oleh **Guru per `ExamAttempt`** (`AnswerExceptionRequest`) dengan alasan wajib, lalu disetujui/ditolak oleh **Admin** dengan alasan wajib dan dicatat di `AuditLog` (`D-35`).
7. **Aturan Remedial (`D-11`, `D-12`, `D-42`, `OQ-11/R-15`):**
   - Dasar remedial: **1 izin (`RemedialGrant`) = 1 siswa (dari roster `Student`) + 1 ujian (`Exam`) + 1 percobaan tambahan (`ExamAttempt` baru sebagai record terpisah tanpa menimpa nilai lama)**.
   - Opsi izin di luar jam operasional **nonaktif secara default** (`allows_outside_operational_hours = false`) dan hanya aktif jika dicentang eksplisit oleh Guru.
   - Masa berlaku menyediakan 2 opsi: *Sampai akhir hari sekolah* atau *Tanggal/jam kedaluwarsa yang dipilih*. Izin dapat dicabut oleh Guru sebelum digunakan (`REVOKED`).
8. **Alur Identitas Siswa Tanpa Akun & Penanganan Eksplisit 3 Kondisi (`D-36`, `D-41`, `D-45`, `OQ-14`, `OQ-31`):**
   - Siswa mengetik namanya dan server mencocokkannya dengan roster `Student` yang dikelola Admin pada kelas tersebut.
   - Dilarang membuat record `Student` otomatis dari ketikan bebas, dan **dilarang memilih identitas secara diam-diam** ketika ada nama kembar/ganda di kelas yang sama.
   - UI wajib menampilkan 3 state eksplisit: (1) *Nama tidak ditemukan / salah ketik* (`STUDENT_NOT_FOUND`), (2) *Nama ganda pada kelas yang sama* (`STUDENT_NAME_AMBIGUOUS`), dan (3) *Percobaan sudah pernah digunakan* (`ATTEMPT_ALREADY_USED`).
9. **Lima Sumbu Status yang Wajib Dipisahkan (`D-15`, `D-48`):**
   - Jangan pernah menggabungkan status dari domain berbeda ke dalam satu badge/variabel meskipun warnanya sama:
     1. Status Akses Kelas Ujian (`ExamClassAccess`): `Belum Dibuka` (`NOT_OPEN`), `Sedang Dibuka` (`OPEN`), `Akses Ditutup` (`ACCESS_CLOSED`), `Selesai` (`COMPLETED`).
     2. Status Sesi Operasional (`OperationalSession`): `Sesi Operasional Aktif`, `Sesi Terkunci Otomatis`, `Sesi Ditutup Manual`.
     3. Status Pengerjaan (`ExamAttempt`): `Belum Mulai` (`NONE`), `Sedang Mengerjakan` (`IN_PROGRESS`), `Sudah Dikirim` (`SUBMITTED`).
     4. Status Penilaian: `Nilai Sementara Otomatis` (`provisional_score`), `Perlu Diperiksa` (`NEEDS_REVIEW`), `Nilai Akhir` (`final_score`), `Hasil Dipublikasikan`.
     5. Status Sinkronisasi Jawaban (Android): `Tersimpan di Perangkat` (`LOCAL_ONLY`), `Menyinkronkan...` (`SYNCING`), `Tersinkron ke Server` (`SYNCED`), `Belum Terkirim` (`SYNC_FAILED`).

### 5.2 Keputusan UI Tahap 3 yang Sudah Disetujui Pemilik
1. **Pemisahan Modul Sitemap & Penghapusan Label "Kehadiran" (`D-44`):**
   - Modul pemantauan dinamai **"Pemantauan Pengerjaan Ujian"** (bukan *"Pemantauan & Kehadiran"*), karena aplikasi tidak memiliki fitur absensi kehadiran sekolah tersendiri.
2. **Tata Letak Publikasi Hasil Varian P-2:**
   - Menggunakan halaman tersendiri (`W17 Publikasi Hasil & Ekspor`) sebagai keputusan tata letak UI, sementara aturan bisnis siapa yang berwenang memublikasikan dan apakah nilai sementara boleh dipublikasikan tetap berstatus `[TERBUKA]` (`OQ-18`, `OQ-12`).
3. **Penyembunyian Jam Penguncian di Layar Android Siswa:**
   - Jam penguncian global (`16.00 WITA`) **tidak ditampilkan** pada layar aplikasi Android siswa untuk saat ini agar tidak disalahartikan sebagai timer hitung mundur oleh anak SD.
4. **Tombol "Kirim Ulang Sekarang" Bersyarat:**
   - Hanya boleh muncul apabila terdapat jawaban lokal yang belum tersinkron (`unsynced > 0`). Hanya mencoba ulang sinkronisasi jawaban yang belum dikonfirmasi server tanpa membuat percobaan baru, tanpa menggandakan jawaban, dan tanpa menghapus data lokal.

### 5.3 Arah Revisi Desain Website Tahap 3 (Instruksi Terbaru Pemilik)
Pemilik meminta **Revisi Desain Website pada Tahap 3** (tanpa menghapus cakupan W01–W24 dan A01–A16):
- **Teknologi Target Implementasi Web Nanti:** Next.js, Tailwind CSS, `shadcn/ui`, dan Lucide Icons.
- **Referensi Visual:** Supabase Studio, Vercel, Linear, Plain, dan Cal.com (ambil prinsip struktur, tipografi, kerapatan, dan ketenangannya — jangan menyalin mentah identitas merek mereka).
- **Perubahan Visual Utama yang Diminta:**
  - Kurangi border dekoratif (terutama border putus-putus kuning pada `.demo` dan `.open`), kurangi badge berlebihan, hilangkan titik/simbol status Unicode yang tidak perlu, hilangkan dominasi warna kuning, hilangkan kartu statistik yang tidak berguna, dan hilangkan bayangan dekoratif.
  - Pertahankan informasi status 5 sumbu yang diwajibkan baseline, tetapi tampilkan secara proporsional, tenang, dan mudah dibaca (gaya `shadcn/ui` *subtle badge* / *micro-dot*).
  - Sediakan **Home / Dashboard** sebagai halaman pertama setelah login.
  - **Sidebar wajib mendukung tombol Hamburger** (di desktop maupun mobile) untuk menyembunyikan atau mengecilkan (*collapse*) navigasi, serta mendukung **submenu yang dapat dibuka-tutup (*collapsible accordion*)**.
  - Evaluasi dan terapkan navigasi tingkat kedua, **breadcrumb** di header, dropdown, dan tab berdasarkan fungsi setiap halaman.

---

## 6. Batasan Proyek yang Tidak Boleh Diubah Tanpa Persetujuan

1. [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) adalah dokumen acuan utama dan tidak boleh diedit.
2. Tidak boleh menghilangkan halaman Web `W01–W24` atau layar Android `A01–A16`.
3. Tidak boleh menambahkan akun siswa, password siswa, PIN, QR code, nomor absensi siswa, kalender jadwal sekolah, timer durasi per siswa, push notification siswa, atau penilaian esai berbasis AI.
4. Tidak boleh memulai **Tahap 4** (struktur kode proyek, skema SQL/migration database, kontrak OpenAPI rinci) atau **Tahap 6** (implementasi backend) sebelum pemilik menyetujui penyelesaian revisi Tahap 3.

---

## 7. Kesalahan dan Masalah Terdahulu yang Perlu Dihindari

1. **Perpindahan Direktori Proyek:**
   - Pada awal sesi, proyek berada di `C:\Users\User\Downloads\EduExam`, kemudian dipindahkan oleh pemilik ke `C:\Users\User\Documents\ASlam\EduExam`. Di laptop baru, selalu periksa lokasi direktori aktual terlebih dahulu sebelum menjalankan perintah.
2. **Kelemahan Desain Prototipe Tahap 3 Versi Awal (v1) yang Harus Diperbaiki:**
   - Penggunaan `border-bottom: 3px dashed #FCD34D` pada `.demo` dan kotak kuning `.open` yang terlalu mencolok.
   - Penggunaan simbol Unicode (`○`, `●`, `◐`, `■`, `◔`, `✔`, `⚠`, `⏱`, `⏳`, `✖`) di dalam badge berwarna pekat yang menimbulkan *visual noise*.
   - Sidebar desktop statis (`width: 232px`) dengan `.burger { display: none }` di layar `>1023px`, serta submenu `.sub` yang hanya berupa indentasi statis tanpa fitur buka-tutup (*accordion*).
   - Belum adanya komponen *breadcrumb* dan ikon vektor bersih bergaya Lucide Icons pada kerangka halaman.
   - Pada Dashboard Guru (`W05` di `pages-1.js` baris 83–86), masih terdapat 4 panel ringkasan angka besar (`Wadah ujian milikku: 4`, `Bank soal: 86 soal`, dll.) yang menyerupai kartu statistik dan perlu dirapikan menjadi struktur daftar/tabel operasional yang tenang sesuai aturan anti-template.
3. **File Sementara Google Drive (`.tmp.driveupload/*`):**
   - Pada *Initial commit* (`fde4b3e`), terdapat 18 file di dalam folder `.tmp.driveupload/` yang ikut ter-commit saat sinkronisasi berjalan, lalu terhapus dari *working directory* lokal. Hal ini telah dibersihkan pada commit serah-terima.
4. **Encoding Karakter di PowerShell Windows:**
   - Saat membaca/menulis file berisi karakter Unicode (seperti `→` atau `—`) lewat PowerShell, wajib menggunakan `System.Text.UTF8Encoding($false)` agar tidak berubah menjadi karakter kontrol `0x1A` atau `?`.

---

## 8. Ringkasan Status Keputusan (`[DITETAPKAN]` vs `[REKOMENDASI]` vs `[TERBUKA]`)

Rincian lengkap tersedia di [`docs/DECISION_LOG.md`](DECISION_LOG.md). Berikut ringkasan cepatnya:

- **Sudah Final / Ditetapkan (`D-01` s.d. `D-48`):**
  - Komponen sistem, pemisahan `appName` ("EduExam") & `schoolName` ("SDIT Al-Farih"), lokasi Bima (`Asia/Makassar` / WITA), penyimpanan waktu server dalam UTC.
  - Kelas `3A–6B`, Guru melihat semua kelas, Siswa tanpa akun/PIN/QR/nomor absen.
  - Pencocokan ketikan nama siswa ke roster `Student` Admin (tanpa buat siswa otomatis, tanpa pilih diam-diam saat nama ganda, 3 state UI eksplisit).
  - Pemisahan `Exam` (metadata) dan `ExamClassAccess` (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`). Guru bisa membuat wadah ujian (`NOT_OPEN`), Admin mengontrol pembukaan akses.
  - Evaluasi akses 4 variabel (`ExamClassAccess`, `OperationalSession`, `RemedialGrant`, `ExamAttempt`).
  - Penguncian otomatis global tidak memutus percobaan `IN_PROGRESS` dan tidak menghapus jawaban lokal.
  - Pengecualian jawaban terlambat diajukan Guru per `ExamAttempt` (`AnswerExceptionRequest`) dan diputuskan Admin dengan alasan & `AuditLog`.
  - Dasar remedial: 1 siswa, 1 ujian, 1 percobaan tambahan, opsi luar jam default nonaktif, bisa dicabut sebelum dipakai.
  - Tata letak halaman publikasi tersendiri (Varian P-2), penyembunyian jam kunci di layar Android siswa, dan tombol "Kirim Ulang Sekarang" bersyarat jawaban belum tersinkron.
- **Berstatus Rekomendasi / Menunggu Konfirmasi (`R-01` s.d. `R-13`):**
  - Stack rekomendasi (`R-13` / `OQ-19`): Next.js, Node.js/Express, PostgreSQL, Android Kotlin/Jetpack Compose + Room/SQLite.
  - Alur sesi login (`R-07` / `OQ-07`): sandi sementara dari Admin, wajib ganti saat login pertama, idle timeout `10 jam [KONFIRMASI]`, batas absolut `7 hari [KONFIRMASI]`.
  - Kandidat UUID untuk ID (`R-03` / `OQ-23`), polling notifikasi ±20 detik (`R-08`).
- **Masih Terbuka (`[TERBUKA]` — Dilarang Dikunci Sepihak):**
  - `OQ-01`: Nilai default final jam penguncian sekolah (`16.00 WITA` baru contoh visual sementara).
  - `OQ-12` & `OQ-18`: Siapa yang berwenang memublikasikan hasil ujian (Guru, Admin, atau keduanya), apakah nilai sementara otomatis (`provisional_score`) boleh dipublikasikan sebelum pemeriksaan esai selesai, batas edit wadah ujian setelah ujian berjalan, dan batas kewenangan koreksi nilai.
  - `OQ-31`: Mekanisme spesifik penyelesaian nama siswa ganda pada roster kelas yang sama (tanpa langsung mewajibkan `full_name` unik sebagai keputusan final dan tanpa menambah nomor absen/PIN/QR).
  - `OQ-13` (peran pengubah `SchoolProfile`), `OQ-15` (aturan normalisasi jawaban singkat), `OQ-16` (pembukaan otomatis terjadwal), `OQ-17` (mekanisme teknis deteksi pindah aplikasi Android), `OQ-19` (pilihan hosting & enkripsi lokal), `OQ-20` (ambang performa & backup), `OQ-22` (retensi data), `OQ-23` (jenis ID final), `OQ-24` (aturan hapus/arsip master), `OQ-25` (snapshot/versi soal), `OQ-26` (`DEPLOYMENT.md`), `OQ-27` (perlindungan endpoint siswa tanpa akun), `OQ-28` (gaya pagination API), `OQ-29` (pemeriksaan resmi merek DJKI).
- **Menunggu Persetujuan Pemilik Saat Ini:**
  - Konsep revisi desain Website Tahap 3 (gaya `shadcn/ui`, sidebar hamburger collapsible + submenu accordion, breadcrumbs, penghapusan border dashed kuning & perapihan badge/panel) yang telah diaudit dan dilaporkan di [`docs/prototype/PROGRESS_REPORT.md`](prototype/PROGRESS_REPORT.md).
