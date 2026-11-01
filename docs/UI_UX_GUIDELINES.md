# UI/UX GUIDELINES — EduExam

Legenda: **[DITETAPKAN]**, **[REKOMENDASI]**, **[KONFIRMASI]**, **[TERBUKA]** (lihat [README](../README.md)). Dokumen ini hanya pedoman; belum ada desain atau UI.

## 1. Arah desain

### Website admin dan guru **[DITETAPKAN]**
Terinspirasi prinsip **Linear** (hierarki informasi, navigasi terstruktur, kepadatan efisien) dan **Stripe** (tipografi, tata letak, keterbacaan, konsistensi, detail). Bukan perintah menyalin tampilan, merek, atau komponen proprietary.
Karakter: profesional, tenang, matang; utamakan keterbacaan dan kecepatan kerja; ruang kosong terukur; hindari kartu, gradasi, dekorasi berlebih; ikon dekoratif dihindari; warna sebagai penanda status/hierarki; tabel dengan kepadatan tepat untuk administrasi.

### Aplikasi Android siswa **[DITETAPKAN]**
Ramah anak, terinspirasi pendekatan **Khan Academy** (tanpa menyalin identitas visual): instruksi sederhana; tombol besar dan jelas; navigasi mudah; satu tugas utama per layar; bahasa mudah untuk siswa SD; indikator progres yang tidak menekan; tampilan soal bersih.

## 2. Aturan anti-template **[DITETAPKAN]**
Hindari: banyak kartu statistik tak perlu; gradasi ungu-biru dekoratif; warna mencolok tanpa sistem; radius berlebihan; bayangan berat; ikon berbeda gaya; judul besar tak berguna; placeholder/data fiktif yang tampak seperti produksi; layout demi screenshot; animasi yang menghambat.
Lakukan: hierarki konsisten; satu palet utama + warna status terukur; tipografi dan skala sejak awal; grid dan jarak konsisten; tabel/formulir/filter/dialog berdasarkan tugas nyata; periksa kondisi data sedikit, banyak, kosong, gagal muat; tetap baik di laptop resolusi terbatas.
Warna, tipografi, ukuran komponen, hierarki tombol, dan label status Bahasa Indonesia pada Bagian 11–12 telah disetujui sebagai **spesifikasi awal untuk Tahap 3 (`[DITETAPKAN SEBAGAI SPESIFIKASI AWAL TAHAP 3, D-48]`), bukan persetujuan final seluruh UI**. Detail UI masih dapat direvisi selama prototipe jika diperlukan tanpa mengubah kebutuhan fungsional baseline.

## 3. Design system (didefinisikan sebelum semua halaman) **[DITETAPKAN]**
Token warna; tipografi dan skala; spacing; grid dan breakpoint; border/radius/shadow; tombol dan varian; input/select/textarea dan validasi; tabel, filter, pagination, sorting; badge status; dialog konfirmasi; toast/notifikasi; empty/loading/error state; aksesibilitas dan kontras. Hindari varian baru jika komponen yang ada cukup.

## 4. Identitas dan Konfigurasi Dinamis di UI **[DITETAPKAN, OQ-01, OQ-02, OQ-29]**
- `appName` (**EduExam** sebagai nama produk sementara untuk eksplorasi visual; bersyarat pemeriksaan merek DJKI, fallback **EdUji**) dan `schoolName` (nilai awal **SDIT Al-Farih**, dapat diubah) wajib berasal dari konfigurasi yang terpisah (mis. `appName` dari konfigurasi aplikasi/produk, `schoolName` dari `SchoolProfile` di server).
- **Larangan Hardcode:** Jangan pernah melakukan hardcode `appName`, `schoolName`, atau jam operasional (`16.00 WITA`) ke dalam komponen UI. `schoolName` dan zona waktu (`Asia/Makassar`) dibaca dari `SchoolProfile`, sedangkan jam penguncian dibaca dari `OperationalSession`.
- Pukul **`16.00 WITA`** (`Asia/Makassar`, lokasi Bima) digunakan **hanya sebagai contoh visual sementara** pada eksplorasi desain, bukan nilai final; nilai default jam sekolah yang belum dikonfirmasi tetap berstatus `[TERBUKA]` (`OQ-01`).
- Panjang `schoolName` bervariasi: tata letak header dan kartu harus mendukung pemotongan teks rapi (*ellipsis* atau *wrap* terukur) tanpa merusak tata letak pada layar `1366×768` maupun layar ponsel Android kecil.

## 5. Pola Status dan Istilah (Konsisten Lintas Web dan Android) **[DITETAPKAN SEBAGAI SPESIFIKASI AWAL TAHAP 3, D-48]**

- Seluruh lencana (*badge*) dan indikator wajib menampilkan **ikon/bentuk indikator spesifik + label teks eksplisit** (tidak pernah mengandalkan warna saja).
- **Aturan Pemisahan Status (`D-15`, `D-48`):** Status koneksi/sinkronisasi jawaban, status akses kelas ujian (`ExamClassAccess`), status sesi operasional (`OperationalSession`), status pengerjaan (`ExamAttempt`), status penilaian, dan status remedial **wajib dibedakan secara tegas**. **Jangan pernah menggabungkan status yang berbeda hanya karena menggunakan warna semantik yang sama** (misalnya: warna hijau pada `Sedang Dibuka` untuk ujian dan warna hijau pada `Tersinkron ke Server` untuk jawaban harus berada pada komponen, posisi, ikon, dan konteks yang terpisah).

| Konsep | Sumbu / Pemilik | Label Teks UI Bahasa Indonesia (`D-48`) | Kode Domain (`R-04`..`R-06`) | Catatan Pemisahan & Aturan |
|---|---|---|---|---|
| **Status Akses Kelas Ujian** | `ExamClassAccess` (Server) | **Belum Dibuka** / **Sedang Dibuka** / **Akses Ditutup** / **Selesai** **[DITETAPKAN AWAL TAHAP 3]** | `NOT_OPEN` / `OPEN` / `ACCESS_CLOSED` / `COMPLETED` | Status operasional utama per kelas (`OQ-32`). Status `OPEN` (*Sedang Dibuka*) saja **tidak cukup** untuk memulai ujian bila sesi operasional terkunci atau syarat lain tidak terpenuhi |
| **Status Sesi Operasional Global** | `OperationalSession` (Server) | **Sesi Operasional Aktif** / **Sesi Terkunci Otomatis** / **Sesi Ditutup Manual** | `OPEN` / `LOCKED_AUTO` / `LOCKED_MANUAL` | Ditampilkan pada bar konteks global (terpisah dari badge kelas ujian) dengan info jam kunci (contoh visual: `16.00 WITA`). **Bukan timer durasi per siswa** |
| **Status Koneksi & Sinkronisasi Jawaban** | Klien Android + Konfirmasi Server | **Tersimpan di Perangkat** / **Menyinkronkan...** / **Tersinkron ke Server** / **Belum Terkirim (Akan Dicoba Lagi)** | `LOCAL_ONLY` / `SYNCING` / `SYNCED` / `SYNC_FAILED` | Berbentuk *pill* sinkronisasi tersendiri dengan ikon awan/perangkat. **Terpisah penuh dari status ujian** dan tidak boleh digabung dengan badge status ujian |
| **Status Pengerjaan Percobaan** | `ExamAttempt` (Server) | **Belum Mulai** / **Sedang Mengerjakan** / **Sudah Dikirim** | `NONE` / `IN_PROGRESS` / `SUBMITTED` | Dipakai untuk pemantauan pengerjaan ujian (bukan fitur absensi kehadiran sekolah tersendiri) |
| **Status Penilaian & Hasil** | `ExamAttempt` & `Answer` (Server) | **Nilai Sementara Otomatis** / **Perlu Diperiksa (`NEEDS_REVIEW`)** / **Nilai Akhir** / **Hasil Dipublikasikan** | `AUTO_GRADED` / `NEEDS_REVIEW` / `FINALIZED` / `PUBLISHED` | Nilai sementara otomatis dan nilai akhir tidak boleh dianggap sama (`D-16`, `D-47`). Aturan kewenangan publikasi & publikasi nilai sementara berstatus `[TERBUKA]` (`OQ-18`, `OQ-12`) |
| **Status Pengecualian Terlambat** | `AnswerExceptionRequest` per `ExamAttempt` | **Terlambat — Butuh Pengajuan** / **Menunggu Keputusan Admin** / **Pengecualian Disetujui** / **Pengecualian Ditolak** | `LATE_NEEDS_EXCEPTION` / `PENDING` / `APPROVED` / `REJECTED` | Diajukan Guru per `ExamAttempt`, diputuskan Admin dengan alasan & audit log (`OQ-10/R-12`) |
| **Status Izin Remedial** | `RemedialGrant` (Server) | **Izin Aktif** / **Sudah Digunakan** / **Dicabut** / **Kedaluwarsa** (+ penanda **Termasuk Luar Jam**) | `ACTIVE` / `USED` / `REVOKED` / `EXPIRED` | Berlaku khusus 1 siswa, 1 ujian, 1 percobaan tambahan (`OQ-11/R-15`) |

Pola wajib di setiap halaman/layar: *loading state*, *error state*, *empty state*, *permission denied*, dan *offline/degraded state* **[DITETAPKAN]**.
Tidak boleh ada timer hitung mundur pengerjaan per siswa di bagian mana pun pada UI (di luar cakupan MVP).

## 6. Aturan Kritis UI: Identitas Siswa, Evaluasi Akses, Penutupan, dan Penilaian

### 6.1 Alur Identitas Siswa Tanpa Akun & Penanganan Eksplisit 3 Kondisi (`[DITETAPKAN: OQ-14, D-41, D-45]` | `[TERBUKA: Penyelesaian Nama Ganda Roster OQ-31]`)
- **Tanpa Fitur di Luar Baseline **[DITETAPKAN]**:** Aplikasi Android siswa **dilarang** menambahkan login akun, kata sandi, PIN, pemindaian QR code, maupun input nomor absensi siswa (seluruhnya di luar cakupan MVP sesuai Baseline §7).
- **Urutan Alur Siswa **[DITETAPKAN]**:** Pilih Tingkat Kelas (`3, 4, 5, 6`) → Pilih Kelompok (`A` atau `B`) → Pilih Ujian yang Tersedia → Masukkan Nama → Server Mencocokkan dengan Roster `Student` yang dikelola Admin pada Kelas Tersebut.
- **Larangan Buat Siswa Otomatis & Larangan Pilih Diam-Diam **[DITETAPKAN]**:** Server **dilarang** membuat record `Student` baru dari input bebas, dan **dilarang memilih identitas siswa secara diam-diam** (mis. memilih urutan pertama atau acak) ketika terjadi nama ganda/ambiguitas.
- **Tiga Tampilan UI Pencocokan Nama yang Eksplisit di Android **[DITETAPKAN]**:**
  1. **Nama Tidak Ditemukan / Salah Ketik (`STUDENT_NOT_FOUND`):**
     - Ditampilkan ketika setelah normalisasi spasi dan huruf besar/kecil, ketikan siswa tidak cocok dengan satu pun `Student` aktif pada roster kelompok kelas tersebut.
     - **Tampilan:** Kotak pesan bantuan berwarna amber tenang (bukan merah menyala) di bawah input nama: *"Nama '[ketikan siswa]' belum ditemukan di daftar siswa Kelas [mis. 4A]. Coba periksa kembali ejaan namamu. Jika masih belum bisa, panggil Bapak/Ibu Guru pengawas ya."*
     - **Aksi:** Tombol **"Perbaiki Ejaan Nama"** yang mengembalikan fokus ke input teks tanpa menghapus teks yang sudah diketik. Sistem **tidak pernah** menampilkan daftar seluruh siswa sekelas.
  2. **Nama Ganda pada Kelas yang Sama (`STUDENT_NAME_AMBIGUOUS`):**
     - Ditampilkan ketika ketikan siswa cocok dengan lebih dari satu record `Student` aktif di kelompok kelas yang sama.
     - **Tampilan **[DITETAPKAN]**:** Sistem menolak memilih salah satu identitas secara diam-diam dan menampilkan pesan eksplisit bahwa terdapat lebih dari satu siswa dengan nama tersebut di kelas itu sehingga memerlukan konfirmasi/penanganan sebelum ujian dapat dimulai.
     - **Keputusan Terbuka Penyelesaian Nama Ganda (`[TERBUKA, OQ-31]`):** Baseline (§3.3, §5.9) mengakui risiko nama ganda pada input berbasis nama tanpa menetapkan mekanisme penyelesaian tunggal (dan tidak mewajibkan `full_name` unik sebagai aturan final). Oleh karena itu, mekanisme spesifik penyelesaian nama ganda pada roster kelas (apakah melalui pembeda nama pada roster Admin, bantuan pengawas/guru, atau disambiguasi terkendali tanpa nomor absensi/QR/PIN) tetap ditandai **`[TERBUKA]` (`OQ-31`)**.
  3. **Nama Cocok tetapi Percobaan Sudah Digunakan / Butuh Remedial (`ATTEMPT_ALREADY_USED`):**
     - Ditampilkan ketika nama cocok tepat pada 1 `Student`, namun siswa tersebut sudah menyelesaikan percobaan (`SUBMITTED`) dan tidak memiliki `RemedialGrant` berstatus `ACTIVE` untuk ujian tersebut.
     - **Tampilan:** Pesan informatif: *"Kamu sudah pernah mengirimkan ujian ini. Jika kamu akan mengikuti ujian ulang (remedial), silakan minta izin remedial kepada Bapak/Ibu Guru terlebih dahulu."* (Bila percobaan sebelumnya masih `IN_PROGRESS` karena aplikasi sempat tertutup/restart, sistem memulihkan/melanjutkan percobaan sesuai kebijakan pemulihan).

### 6.2 Evaluasi Akses Ujian Empat Variabel **[DITETAPKAN, OQ-03, OQ-04, OQ-05/R-14, OQ-11/R-15, OQ-32, D-46]**
Status `ExamClassAccess = OPEN` (*Sedang Dibuka*) saja **tidak pernah dianggap cukup** untuk mengizinkan siswa memulai ujian. UI dan server wajib merefleksikan kombinasi 4 variabel berikut:

| `ExamClassAccess` | `OperationalSession` | `RemedialGrant` (Khusus Siswa & Ujian Ini) | `ExamAttempt` Siswa Saat Ini | Keputusan Akses & Tampilan pada Aplikasi Android Siswa |
|---|---|---|---|---|
| `NOT_OPEN` (*Belum Dibuka*) | Apa pun | Apa pun | `NONE` | **Ditolak Mulai:** Ujian berstatus *"Ujian belum dimulai"* (wadah ujian yang baru dibuat Guru berada pada status ini sampai dibuka Admin) |
| `OPEN` (*Sedang Dibuka*) | `ACTIVE` (Dalam Jam Sekolah) | `NONE` | `NONE` | **Diizinkan Mulai Percobaan ke-1:** Hanya setelah nama siswa tervalidasi tanpa ambiguitas terhadap roster `Student` kelas |
| `OPEN` (*Sedang Dibuka*) | `ACTIVE` (Dalam Jam Sekolah) | `NONE` | `SUBMITTED` | **Ditolak Mulai Baru:** Batas 1 percobaan tercapai; tampilkan info bahwa ujian sudah pernah dikirim |
| `OPEN` atau `ACCESS_CLOSED` | `ACTIVE` (Dalam Jam Sekolah) | `ACTIVE` (1 siswa, 1 ujian, 1 percobaan tambahan, belum dicabut/kedaluwarsa) | `SUBMITTED` (Percobaan sebelumnya) | **Diizinkan Mulai Percobaan Remedial:** Membuka record `ExamAttempt` baru khusus untuk siswa & ujian tersebut tanpa membuka ujian bagi siswa lain |
| `OPEN` (*Sedang Dibuka*) | `LOCKED` (Lewat Jam Penguncian / Ditutup Manual) | `NONE` atau `ACTIVE` tetapi `allows_outside_operational_hours = false` | `NONE` | **Ditolak Mulai Baru:** Tampilkan layar *"Sesi operasional hari ini telah ditutup"* |
| `OPEN` atau `ACCESS_CLOSED` | `LOCKED` (Lewat Jam Penguncian) | `ACTIVE` **dan** `allows_outside_operational_hours = true` | `SUBMITTED` / sesuai izin | **Diizinkan Mulai Remedial Luar Jam:** Layar hanya menampilkan kartu ujian remedial yang diizinkan untuk siswa tersebut |
| `OPEN` (*Sedang Dibuka*) | Berubah menjadi `LOCKED` (Jam Penguncian Tiba) | Apa pun | **`IN_PROGRESS`** (Sedang Mengerjakan) | **Tetap Berjalan (`OQ-05/R-14`):** Jam penguncian **tidak memutus otomatis** siswa yang sedang mengerjakan; jawaban lokal tetap utuh dan siswa dapat menyelesaikan serta mengirim ujian |
| Berubah ke `ACCESS_CLOSED` / `COMPLETED` (Manual Admin) | Apa pun | Apa pun | **`IN_PROGRESS`** (Sedang Mengerjakan) | **Akses Ditutup Admin (`OQ-08`, `OQ-09`):** Jawaban lokal **tidak dihapus**; disinkronkan ke server dan disimpan sebagai jawaban terlambat untuk ditinjau melalui alur pengecualian per `ExamAttempt` (`OQ-10/R-12`). Jangan klaim berhasil dikirim sebelum konfirmasi server |
| Apa pun | Server Gagal Dihubungi / Gagal Validasi (`OQ-04`) | Apa pun | `NONE` vs `IN_PROGRESS` | **Jika `NONE`:** Tolak mulai ujian baru. **Jika `IN_PROGRESS`:** Pertahankan seluruh jawaban lokal di perangkat (`LOCAL_ONLY`/`SYNC_FAILED`) dan antrekan sinkronisasi ulang |

### 6.3 Kejelasan Alur Penilaian, Jawaban Terlambat, dan Publikasi Hasil (`[DITETAPKAN: D-16, D-35, D-47]` | `[TERBUKA: Kewenangan & Aturan Publikasi OQ-18, OQ-12]`)
- **Pembedaan Tegas Tiga Komponen Penilaian **[DITETAPKAN]**:**
  Sistem **tidak boleh menganggap nilai sementara dan nilai akhir sebagai hal yang sama**, serta wajib mempertahankan seluruh kebutuhan baseline ([PROJECT_BASELINE.md §3.3, §5.8, §10](../PROJECT_BASELINE.md)):
  1. **Nilai Sementara Otomatis (`provisional_score`):** Dihitung otomatis dari soal Pilihan Ganda, Benar/Salah, dan Jawaban Singkat yang cocok pasti dengan aturan normalisasi.
  2. **Jawaban yang Perlu Diperiksa (`NEEDS_REVIEW` & Esai) serta Jawaban Terlambat:**
     - Jawaban Esai dan Jawaban Singkat yang tidak dapat dipastikan ditandai **`NEEDS_REVIEW`** (*Perlu Diperiksa*) untuk dinilai manual oleh Guru.
     - Jawaban yang tiba setelah akses ditutup (`has_late_answers = true`) **tetap disimpan** dan ditandai terlambat, serta melalui alur pengecualian per `ExamAttempt` (`AnswerExceptionRequest`: diajukan Guru dengan alasan → diputuskan Admin dengan alasan & `AuditLog`).
  3. **Nilai Akhir (`final_score`):** Tersedia hanya setelah seluruh pemeriksaan jawaban yang diperlukan (`NEEDS_REVIEW`/Esai) dan keputusan pengecualian jawaban terlambat (bila ada) selesai.
- **Tampilan Hasil Siswa & Keputusan Terbuka Publikasi (`[DITETAPKAN: D-47]` & `[TERBUKA: OQ-18, OQ-12]`):**
  - Setelah pengiriman ujian dikonfirmasi server, layar Android menampilkan konfirmasi pengiriman resmi, dan hasil siswa hanya tampil apabila telah dipublikasikan / tersedia bagi siswa (dengan label yang membedakan secara jelas apakah yang ditampilkan adalah **Nilai Sementara Otomatis** atau **Nilai Akhir**).
  - **Hal yang Masih Terbuka (`[TERBUKA, OQ-18 & OQ-12]`):** Karena `PROJECT_BASELINE.md` belum menetapkan siapa yang berwenang memublikasikan hasil (Guru, Admin, atau keduanya) maupun apakah nilai sementara otomatis (`provisional_score`) ditampilkan langsung/dapat dipublikasikan sebelum pemeriksaan esai selesai, kedua aturan tersebut **tidak dikunci sepihak** dan ditandai sebagai `[TERBUKA]` pada `DECISION_LOG.md`.

## 7. Daftar Halaman dan Pemisahan Modul (Tanpa Fitur Absensi di Luar Baseline) **[DITETAPKAN, D-44]**

> **Catatan Evaluasi Label Modul:** Label *"Pemantauan & Kehadiran"* **tidak digunakan** karena istilah *"Kehadiran"* menyiratkan fitur absensi kelas tersendiri yang berada di luar cakupan MVP (Baseline §7). Modul tersebut dinamai secara presisi sebagai **"Pemantauan Pengerjaan Ujian"** yang menampilkan status `ExamAttempt` siswa pada ujian yang sedang berlangsung (`Belum Mulai`, `Sedang Mengerjakan`, `Sudah Dikirim`, dan indikasi `Jawaban Terlambat`).

### 7.1 Matriks Pemisahan Modul & Hak Akses Website (Admin vs Guru)

| Kelompok Modul | Halaman / Tampilan | Hak Akses Admin (`ADMIN`) | Hak Akses Guru (`TEACHER` — Melihat Semua Kelas) |
|---|---|---|---|
| **1. Autentikasi & Akun** | Login, Ganti Sandi Pertama, Pengaturan Akun Pribadi | Penuh (login, ganti sandi, ubah profil/sandi sendiri) | Penuh (login, ganti sandi pertama wajib, ubah sandi sendiri) |
| **2. Ringkasan Operasional** | Dashboard sesuai peran (tanpa kartu statistik dekoratif) | Status sesi operasional global, ujian `OPEN` (*Sedang Dibuka*) per kelas, pengajuan pengecualian tertunda, peristiwa keamanan terbaru, pintasan kontrol akses | Ringkasan wadah ujian & bank soal, antrean jawaban `NEEDS_REVIEW`/Esai, percobaan terlambat yang butuh pengajuan pengecualian, izin remedial aktif |
| **3. Bank Soal & Wadah Ujian** | Bank Soal, Form Buat/Edit Soal, Pratinjau Soal, Daftar & Pembuatan Wadah Ujian (`Exam`) | Melihat daftar & detail wadah ujian; membuat/mengelola wadah ujian (`OQ-06`) | **Membuat & mengelola Bank Soal**; **membuat wadah ujian** (judul, mapel, kelas target, susunan soal). Pembuatan wadah menginisialisasi `ExamClassAccess = NOT_OPEN` (*Belum Dibuka* — **tidak membuka akses siswa**, `OQ-30`) |
| **4. Kontrol Akses Kelas Ujian** | Panel Kontrol `ExamClassAccess` per Kelas (`3A–6B`) & Tindakan Khusus Ubah `COMPLETED` | **Eksklusif Admin (`OQ-30`, `OQ-32`):** mengubah `NOT_OPEN` → `OPEN`, `OPEN` → `ACCESS_CLOSED` / `COMPLETED`, membuka kembali `ACCESS_CLOSED` → `OPEN`, serta tindakan khusus mengubah `COMPLETED` dengan alasan wajib & `AuditLog` (`OQ-09`) | Hanya baca (*read-only*): melihat status akses tiap kelas (*Belum Dibuka*, *Sedang Dibuka*, *Akses Ditutup*, *Selesai*) tanpa tombol pembukaan akses operasional |
| **5. Pemantauan Pengerjaan Ujian** | Pemantauan Status Percobaan (`ExamAttempt`) per Kelas & Ujian | Memantau progres pengerjaan ujian per kelas (`Belum Mulai`, `IN_PROGRESS`, `SUBMITTED`, jawaban terlambat) dan peristiwa perpindahan aplikasi (`SecurityEvent`) | Memantau progres pengerjaan ujian di semua kelas dan melihat peringatan `SecurityEvent` pada percobaan siswa |
| **6. Penilaian, Pengecualian, & Hasil** | Daftar `ExamAttempt`, Pemeriksaan Jawaban (`NEEDS_REVIEW`/Esai), Pengajuan/Keputusan Pengecualian (`AnswerExceptionRequest`), Publikasi & Ekspor Excel | Meninjau hasil seluruh kelas; **menyetujui/menolak pengecualian jawaban terlambat per `ExamAttempt`** dengan alasan & `AuditLog` (`OQ-10/R-12`); mengunduh 2 jenis ekspor Excel; kewenangan koreksi & publikasi hasil mengikuti `OQ-12`/`OQ-18` (`[TERBUKA]`) | **Memeriksa Esai & `NEEDS_REVIEW`**, mengoreksi nilai sesuai kewenangan (`OQ-12`), **mengajukan pengecualian jawaban terlambat per `ExamAttempt`** dengan alasan (`OQ-10/R-12`), mengekspor nilai; kewenangan publikasi hasil mengikuti `OQ-18` (`[TERBUKA]`) |
| **7. Pengelolaan Remedial** | Daftar, Form Pemberian, & Pencabutan Izin Remedial (`RemedialGrant`) | Melihat seluruh status dan riwayat `RemedialGrant` lintas kelas untuk pengawasan operasional & audit | **Memberikan izin remedial** (1 siswa roster, 1 ujian, 1 percobaan tambahan; opsi akhir hari sekolah / tanggal-jam; opsi luar jam default nonaktif) dan **mencabut izin sebelum digunakan** (`OQ-11/R-15`) |
| **8. Data Master Sekolah** | Manajemen Guru (`User`), Kelas (`ClassGroup` 3A–6B) & Roster Siswa (`Student`), Mata Pelajaran (`Subject`) | **Eksklusif Admin (Kelola/Tulis):** membuat akun guru + sandi sementara, reset sandi guru, menonaktifkan akun; mengelola roster `Student` per kelas (`OQ-31`); mengelola `Subject` | Hanya baca (*read-only*) daftar kelas, roster siswa, dan mata pelajaran saat menyusun ujian, memeriksa hasil, atau memilih siswa remedial |
| **9. Pengaturan Operasional & Profil Sekolah** | Sesi Operasional Global (`OperationalSession`) & Profil Sekolah (`SchoolProfile`) | **Eksklusif Admin:** mengatur satu jam penguncian global (contoh visual `16.00 WITA`), menutup/membuka sesi operasional seluruh kelas, mengubah `schoolName` (**SDIT Al-Farih**) & zona waktu (`Asia/Makassar`) | Hanya melihat indikator status sesi operasional, nama sekolah, dan zona waktu pada header |
| **10. Audit Log & Keamanan** | Riwayat `AuditLog` & Daftar `SecurityEvent` | **Eksklusif Admin untuk `AuditLog` lengkap:** menelusuri seluruh perubahan status akses, perubahan `COMPLETED`, keputusan pengecualian, koreksi nilai, remedial, dan profil sekolah | Tidak mengakses `AuditLog` sistem global; hanya melihat riwayat koreksi/remedial terkait tugasnya dan `SecurityEvent` ujian |
| **11. Pusat Notifikasi** | Lonceng & Halaman Pusat Notifikasi (`Notification`) | Menerima & mengelola notifikasi operasional, pengajuan pengecualian dari guru, dan peristiwa keamanan | Menerima & mengelola notifikasi pengiriman ujian siswa, jawaban `NEEDS_REVIEW`, keputusan pengecualian admin, remedial, dan perubahan akses ujian |

### 7.2 Daftar Layar Aplikasi Android Siswa (11 Layar / Keadaan Terintegrasi)
1. **Layar Pilih Tingkat Kelas** (`Kelas 3`, `Kelas 4`, `Kelas 5`, `Kelas 6` — menampilkan `appName` & `schoolName` dari konfigurasi terpisah).
2. **Layar Pilih Kelompok Kelas** (`Kelompok A`, `Kelompok B`).
3. **Layar Daftar Ujian Tersedia** (menampilkan ujian yang dapat diakses kelas tersebut beserta badge status dan informasi sesi operasional).
4. **Layar Identitas Siswa & Validasi Roster** (input ketik nama tanpa login/PIN/QR/nomor absen, dilengkapi tampilan eksplisit untuk 3 kondisi: *Nama Tidak Ditemukan/Salah Ketik*, *Nama Ganda pada Kelas yang Sama* [tanpa pilih diam-diam; mekanisme penyelesaian detail `OQ-31` `[TERBUKA]`], dan *Percobaan Sudah Pernah Dilakukan*).
5. **Layar Petunjuk Sebelum Mulai Ujian** (informasi jumlah soal, mata pelajaran, petunjuk penyimpanan otomatis, tanpa timer durasi per siswa).
6. **Layar Pengerjaan Soal** (satu soal fokus per tampilan atau navigasi terstruktur, penyimpanan lokal instan, indikator pill sinkronisasi yang terpisah penuh dari status ujian, tetap berjalan bila jam penguncian lewat saat `IN_PROGRESS`).
7. **Panel / Lembar Status Sinkronisasi & Peta Nomor Soal** (menampilkan daftar soal *Sudah Dijawab* vs *Belum Dijawab* serta status sinkronisasi `LOCAL_ONLY` / `SYNCING` / `SYNCED` / `SYNC_FAILED`).
8. **Dialog Konfirmasi Pengiriman Ujian** (peringatan jika masih ada soal kosong, tombol konfirmasi kirim).
9. **Layar Hasil Pengiriman** (menampilkan konfirmasi resmi server; menampilkan skor sementara otomatis / nilai akhir sesuai status publikasi dan ketersediaan [`OQ-18`], dengan pembedaan tegas antara nilai sementara otomatis vs nilai akhir).
10. **Layar Status Sesi Operasional Ditutup / Akses Ujian Ditutup** (tampil saat sesi terkunci untuk mulai baru, atau saat akses ditutup manual ketika mengerjakan dengan jaminan tegas bahwa jawaban lokal aman dan tidak dihapus).
11. **Layar Khusus Akses Remedial yang Diizinkan** (tampil saat siswa memiliki `RemedialGrant` aktif, termasuk di luar jam operasional apabila izin luar jam diaktifkan oleh guru).

## 8. Responsivitas dan Aksesibilitas **[DITETAPKAN]**
- **Website Admin & Guru:**
  - Dirancang agar nyaman dan tidak terpotong pada layar laptop sekolah beresolusi terbatas (**`1366×768`**), layar desktop (**`1440×900+`**), dan tablet lanskap/potret (**`768px–1024px`**).
  - Pada lebar `1366px`, sidebar menggunakan lebar ringkas (`224px–240px`) sehingga area konten utama memiliki minimal `1080px` untuk tabel administrasi tanpa *horizontal scroll* yang mengganggu.
  - Pada tablet (`< 1024px`), sidebar beralih menjadi *collapsible drawer* dan tabel memprioritaskan kolom kunci (Nama/Kelas, Status, Aksi) dengan detail sekunder pada baris ekspansi atau panel samping.
- **Aplikasi Android Siswa:**
  - Mendukung ponsel dan tablet Android mulai lebar **`360dp`** hingga tablet **`800dp+`**.
  - Ukuran teks soal minimal **`18sp`** (tinggi baris `1.5`), teks pilihan jawaban minimal **`16sp`**.
  - Area sentuh (*touch target*) minimal **`48×48dp`**, dan tombol tindakan utama (*Mulai Ujian*, *Soal Berikutnya*, *Kirim Ujian*) memiliki tinggi minimal **`56dp`**.
  - **Target Kontras Warna (Wajib Diuji Aktual):** Sasaran desain adalah memenuhi kontras WCAG 2.1 Level AA (`>= 4.5:1` untuk teks normal, `>= 3.0:1` untuk teks besar dan batas komponen interaktif). **Jangan mengklaim kontras WCAG telah terverifikasi sebelum pengujian aktual dilakukan pada komponen UI nyata.**

## 9. Proses Desain **[DITETAPKAN]**
1. Pelajari PRD dan App Flow → 2. Sitemap dan pemisahan modul → 3. Eksplorasi visual web dan Android terpisah → 4. Spesifikasi awal Design System & komponen inti → 5. Halaman prioritas sebagai rangkaian → 6. Cek ukuran layar → 7. Validasi semua status dan interaksi → 8. Perluas ke seluruh halaman.

---

## 10. Tahap 2 — Sitemap Terintegrasi (Diperbarui & Diselaraskan Baseline)

### 10.1 Sitemap Website Admin & Guru (Pemisahan Tegas per Modul & Kewenangan)

```mermaid
flowchart TD
    Auth["/login — Masuk Admin & Guru<br/>(Brand: appName | Konteks: schoolName dari SchoolProfile)"]
    FirstPwd["/auth/change-password — Wajib Ganti Sandi Sementara (Login Pertama)"]
    Auth --> FirstPwd
    Auth --> Shell["Kerangka Aplikasi Web<br/>Header Global: schoolName + Status OperationalSession + Lonceng Notifikasi"]

    %% Cabang Modul berdasarkan Peran
    Shell --> M1["1. Ringkasan Operasional (/dashboard)<br/>Admin: Sesi, Kelas Sedang Dibuka, Pengecualian Tertunda<br/>Guru: Wadah Ujian, Antrean NEEDS_REVIEW, Remedial"]

    Shell --> M2["2. Bank Soal & Wadah Ujian (/questions & /exams)<br/>- Guru & Admin: Buat Wadah Ujian (Status Awal Kelas: Belum Dibuka / NOT_OPEN)<br/>- Guru: CRUD Bank Soal & Pratinjau"]

    Shell --> M3["3. Kontrol Akses Kelas Ujian (/exams/:id/access)<br/>- Khusus Admin: Ubah ExamClassAccess (Belum Dibuka / Sedang Dibuka / Akses Ditutup / Selesai)<br/>- Khusus Admin: Tindakan Khusus Ubah COMPLETED (Wajib Alasan & Audit)<br/>- Guru: Hanya Baca Status per Kelas"]

    Shell --> M4["4. Pemantauan Pengerjaan Ujian (/monitoring)<br/>(Bukan Fitur Absensi Kehadiran)<br/>- Admin & Guru: Pantau Status ExamAttempt per Kelas (Belum Mulai / Sedang Mengerjakan / Sudah Dikirim / Terlambat)"]

    Shell --> M5["5. Penilaian, Pengecualian, & Hasil (/grading)<br/>- Guru: Periksa Esai & NEEDS_REVIEW, Koreksi Nilai, Ajukan Pengecualian per ExamAttempt<br/>- Admin: Setujui/Tolak Pengecualian per ExamAttempt (Wajib Alasan & Audit)<br/>- Bedakan Nilai Sementara Otomatis vs Nilai Akhir; Publikasi Hasil (OQ-18/OQ-12 TERBUKA) & Ekspor 2 File Excel"]

    Shell --> M6["6. Pengelolaan Izin Remedial (/remedial)<br/>- Guru: Buat Izin (1 Siswa Roster, 1 Ujian, 1 Percobaan Tambahan; Opsi Akhir Hari / Tanggal-Jam; Luar Jam Default Nonaktif) & Cabut Sebelum Dipakai<br/>- Admin: Pantau Status & Riwayat Remedial"]

    Shell --> M7["7. Data Master Sekolah (/master) — Kelola Khusus Admin<br/>- Akun Guru (Buat Sandi Sementara, Reset, Nonaktifkan)<br/>- Kelas (3A-6B) & Roster Siswa (Student; Penyelesaian Nama Ganda OQ-31 TERBUKA)<br/>- Mata Pelajaran (Subject)"]

    Shell --> M8["8. Pengaturan Operasional & Profil Sekolah (/settings)<br/>- Khusus Admin: Jam Penguncian Global OperationalSession (Contoh Visual: 16.00 WITA) & SchoolProfile (schoolName, Timezone)<br/>- Admin & Guru: Pengaturan Akun Pribadi"]

    Shell --> M9["9. Audit Log & Peristiwa Keamanan (/audit & /security-events)<br/>- Khusus Admin: AuditLog Append-Only Lengkap<br/>- Admin & Guru: Riwayat SecurityEvent (Deteksi Perpindahan Aplikasi)"]

    Shell --> M10["10. Pusat Notifikasi (/notifications)<br/>- Admin & Guru: Daftar Notifikasi Server, Filter Belum Dibaca, Navigasi ke Konteks"]
```

### 10.2 Sitemap Aplikasi Android Siswa (Urutan Baseline & Penanganan Eksplisit 3 Kasus Identitas)

```mermaid
flowchart TD
    Start["Buka Aplikasi Android Siswa<br/>(Memuat schoolName & Status Sesi dari Server)"] --> S1["1. Pilih Tingkat Kelas (Kelas 3, 4, 5, 6)"]
    S1 --> S2["2. Pilih Kelompok Kelas (Kelompok A / B)"]
    S2 --> S3{"3. Evaluasi Server atas Kelas:<br/>OperationalSession + ExamClassAccess"}

    S3 -->|Sesi Normal & Ada Ujian Kelas| S3A["3A. Layar Daftar Ujian Tersedia<br/>(Menampilkan Status per Ujian)"]
    S3 -->|Sesi Terkunci, Cek Remedial Luar Jam| S3B["3B. Layar Status Sesi Ditutup +<br/>Opsi Masuk Remedial Luar Jam (Jika Ada)"]

    S3A --> S4["4. Layar Identitas Siswa<br/>Masukkan Nama (Tanpa Login/PIN/QR/Nomor Absen)<br/>-> Validasi Server ke Roster Student Kelas"]
    S3B --> S4

    S4 -->|Kasus 1: Tidak Ditemukan / Salah Ketik| ErrNotFound["Kotak Bantuan Ramah Anak:<br/>'Nama belum ditemukan di Kelas ini'<br/>Tombol: Perbaiki Ejaan Nama / Panggil Guru"]
    S4 -->|Kasus 2: Nama Ganda di Kelas Sama| ErrAmbiguous["Tolak Pilih Diam-Diam:<br/>Tampilan Eksplisit Nama Ganda<br/>(Mekanisme Penyelesaian Spesifik: OQ-31 TERBUKA)"]
    S4 -->|Kasus 3: Sudah Dikirim & Tanpa Remedial Aktif| ErrUsed["Info Percobaan Selesai:<br/>'Kamu sudah mengirim ujian ini'<br/>Info Minta Izin Remedial ke Guru"]
    S4 -->|Cocok 1 Student & Kombinasi 4 Variabel Mengizinkan| S5["5. Layar Petunjuk Ujian<br/>(Tanpa Timer Durasi per Siswa)"]

    ErrNotFound --> S4
    ErrAmbiguous --> S4

    S5 --> S6["6. Layar Pengerjaan Soal<br/>- Simpan Lokal Otomatis (Room/SQLite)<br/>- Pill Sinkronisasi Terpisah dari Status Ujian: LOCAL_ONLY / SYNCING / SYNCED / SYNC_FAILED<br/>- Jam Penguncian Tiba TIDAK Memutus IN_PROGRESS"]
    S6 <--> S7["7. Lembar Peta Nomor Soal & Detail Sinkronisasi"]
    S6 --> S8["8. Dialog Konfirmasi Pengiriman Ujian"]

    S8 -->|Server Konfirmasi Penerimaan| S9["9. Layar Hasil Pengiriman Resmi Server<br/>- Hasil/Skor Tampil Setelah Dipublikasikan / Tersedia (OQ-18)<br/>- Bedakan Skor Sementara Otomatis vs Nilai Akhir"]
    S8 -->|Offline / Akses Kelas Ditutup Admin Saat Mengerjakan| S10["10. Layar Jaminan Jawaban Lokal Aman<br/>- Jawaban TIDAK Dihapus<br/>- Diantrekan / Disimpan sebagai Jawaban Terlambat untuk Pengecualian ExamAttempt"]
```

---

## 11. Tahap 2 — Arah Visual (`[DITETAPKAN SEBAGAI SPESIFIKASI AWAL TAHAP 3 — BUKAN FINAL SELURUH UI, D-48]`)

Arah visual **Quiet Operational Precision** (Website Admin/Guru) dan **Calm & Friendly Learning Space** (Android Siswa) disetujui sebagai **spesifikasi awal untuk Tahap 3**, bukan persetujuan final seluruh UI. Detail UI masih dapat direvisi selama tahap prototipe tanpa mengubah kebutuhan fungsional baseline.

### 11.1 Arah Visual Website Admin & Guru: *"Quiet Operational Precision"*
1. **Karakter & Anti-Template:**
   - **Tanpa Kartu Statistik Dekoratif:** Dashboard tidak menampilkan deretan kartu angka besar bergaya template pemasaran. Bagian atas menampilkan **Bar Konteks Operasional** (satu baris padat berisi status sesi operasional, jam penguncian aktif [contoh visual: `16.00 WITA — Asia/Makassar`], dan tombol aksi cepat), diikuti langsung oleh **Tabel Ujian Aktif per Kelas** dan **Daftar Tugas yang Membutuhkan Tindakan** (mis. *"3 Percobaan Terlambat Menunggu Keputusan Pengecualian"*, *"12 Jawaban Esai Kelas 5A Perlu Diperiksa"*).
   - **Tanpa Gradien & Bayangan Berat:** Seluruh pemisahan struktur menggunakan latar permukaan datar (`#F8FAFC` dan `#FFFFFF`) serta garis batas tipis `1px solid #E2E8F0`. Bayangan hanya digunakan pada elemen mengambang (dialog modal dan menu dropdown).
2. **Target Kontras Warna (Estimasi Teoretis — Wajib Diuji Aktual):**
   - Pasangan warna dipilih dengan target rasio kontras teoretis tinggi (mis. teks utama `#0F172A` pada `#FFFFFF`, teks sekunder `#475569` pada `#FFFFFF` dan `#F1F5F9`, tombol aksi utama `#1D4ED8` dengan teks `#FFFFFF`, serta lencana status gelap di atas latar lembut).
   - **Catatan Penting (`D-48`):** Angka rasio kontras teoretis dari kode warna hex **bukan klaim bahwa kontras WCAG telah terverifikasi**. Verifikasi kontras aktual wajib dilakukan saat prototipe/komponen UI dirender dan diuji pada layar nyata.
3. **Keterbacaan Tabel Administrasi:**
   - Tinggi baris tabel standar `44px` (cukup padat untuk menampilkan 12–15 baris pada layar laptop `1366×768` tanpa terlihat sesak).
   - Semua angka (skor sementara, nilai akhir, jumlah soal, nomor percobaan, jam `16.00 WITA`, dan waktu pengiriman) wajib menggunakan `font-variant-numeric: tabular-nums` atau font monospace (`JetBrains Mono`) agar puluhan dan desimal sejajar vertikal.
   - Header tabel bersifat *sticky* saat daftar siswa (~30 siswa per kelas) digulir.

### 11.2 Arah Visual Aplikasi Android Siswa: *"Calm & Friendly Learning Space"*
1. **Karakter & Ergonomi Anak SD (Kelas 3–6):**
   - Permukaan baca menggunakan *Warm Paper* (`#FCFBF7`) dengan kartu soal `#FFFFFF` berbatas tegas `1.5dp solid #CBD5E1` agar nyaman dibaca di ruang kelas.
   - Setiap layar hanya memiliki **satu tugas utama**: memilih tingkat kelas, memilih kelompok, memilih ujian, memasukkan nama, atau menjawab satu soal.
   - Tidak ada angka hitung mundur waktu di layar pengerjaan soal.
2. **Pemisahan Status & Kejelasan Non-Panik:**
   - Pilihan Jawaban menggunakan kartu penuh (*full-width card*) tinggi minimal `56dp`. Saat dipilih, kartu memiliki bingkai tebal `2dp solid #1D4ED8`, latar `#EFF6FF`, dan lingkaran huruf (`A/B/C/D`) berubah menjadi terisi penuh disertai ikon centang (sehingga anak tidak bergantung pada warna saja).
   - Saat koneksi terputus (`SYNC_FAILED`) atau jawaban masih disimpan lokal (`LOCAL_ONLY`), sistem menggunakan *pill* sinkronisasi berwarna **Amber Tenang** (`#92400E` di atas `#FEF3C7`), **bukan merah darurat**, dengan kalimat menenangkan: *"Jawabanmu aman tersimpan di perangkat ini dan akan otomatis dikirim saat sinyal kembali."* Indikator koneksi/sinkronisasi ini memiliki bentuk, ikon, dan posisi yang terpisah penuh dari badge status ujian.

---

## 12. Spesifikasi Awal Design System untuk Tahap 3 (`[DITETAPKAN SEBAGAI BASELINE AWAL TAHAP 3 — DAPAT DIREVISI SELAMA PROTOTIPE, D-48]`)

> **Status (`D-48`):** Spesifikasi Design System di bawah ini disetujui sebagai **spesifikasi awal untuk Tahap 3 (Prototipe UI/UX)**, bukan persetujuan final seluruh UI. Detail visual dan komponen masih dapat direvisi selama evaluasi prototipe (Baseline §26), dengan syarat tidak mengubah kebutuhan fungsional baseline.

### 12.1 Token Konfigurasi Identitas & Operasional (Dilarang Hardcode di Komponen)

| Nama Token Konfigurasi | Sumber Data | Nilai pada Eksplorasi Visual | Aturan Penggunaan di UI |
|---|---|---|---|
| `config.appName` | Konfigurasi aplikasi/produk internal | `"EdUji"` *(resmi dibakukan sesuai D-61; hak milik pengembang/sistem, dihapus dari form Admin W20)* | Ditampilkan sebagai identitas resmi platform pada halaman login, header web, dan layar sambutan aplikasi |
| `schoolProfile.schoolName` | Tabel `SchoolProfile` (Server API) | `"SDIT Al-Farih"` *(nilai awal, dapat diubah Admin)* | Ditampilkan sebagai judul institusi pada header utama web, layar sambutan Android, dan kop ekspor Excel |
| `schoolProfile.timezone` | Tabel `SchoolProfile` (Server API) | `"Asia/Makassar"` *(WITA)* | Digunakan untuk memformat seluruh *timestamp* UTC dari server ke waktu lokal sekolah |
| `operationalSession.lockTime` | Tabel `OperationalSession` (Server API) | Contoh visual: `"16:00"` *(ditampilkan `16.00 WITA`; nilai default final masih `[TERBUKA]` pada `OQ-01`)* | Ditampilkan pada indikator sesi operasional dan opsi masa berlaku remedial *"Sampai akhir hari sekolah"* |

### 12.2 Token Warna (Color Tokens) & Aturan Anti-Penggabungan Status

> **Catatan Kontras:** Nilai kontras adalah target perencanaan awal; kepatuhan kontras WCAG belum diklaim terverifikasi sampai diuji secara aktual pada prototipe/implementasi UI.
> **Aturan Anti-Penggabungan Status (`D-48`):** Meskipun dua status dari domain berbeda memakai warna semantik yang sama (mis. hijau untuk `Sedang Dibuka` pada akses ujian dan hijau untuk `Tersinkron ke Server` pada sinkronisasi jawaban), keduanya **dilarang keras digabungkan dalam satu badge/variabel** dan wajib dibedakan melalui lokasi komponen, bentuk elemen, ikon spesifik, serta label teks eksplisit.

#### A. Token Permukaan, Teks, dan Batas (Web & Android)
| Token Semantik | Nilai Hex (Web Admin/Guru) | Nilai Hex (Android Siswa) | Kegunaan |
|---|---|---|---|
| `bg.canvas` | `#F8FAFC` (*Cool Alabaster*) | `#FCFBF7` (*Warm Paper*) | Latar belakang utama halaman/layar |
| `bg.surface` | `#FFFFFF` | `#FFFFFF` | Permukaan tabel, kartu soal, panel kerja, dialog |
| `bg.subtle` | `#F1F5F9` | `#F1F5F9` | Header tabel, baris zebra halus, latar seksi sekunder |
| `text.primary` | `#0F172A` | `#0F172A` | Judul, teks soal, nama siswa, isi tabel utama |
| `text.secondary` | `#475569` | `#334155` | Label kolom, metadata, petunjuk sekunder |
| `text.muted` | `#64748B` | `#64748B` | Teks bantuan tambahan, keterangan non-kritis |
| `border.default` | `#E2E8F0` (`1px`) | `#CBD5E1` (`1.5dp`) | Garis pembatas tabel, kartu, dan input |
| `border.focus` | `#1D4ED8` (`2px`) | `#1D4ED8` (`2dp`) | Cincin fokus keyboard dan pilihan jawaban aktif |

#### B. Token Aksi & Status Semantik (Dengan Pemisahan Konteks Komponen)
| Token Warna Semantik | Teks / Ikon | Latar (Background) | Batas (Border) | Penggunaan Terpisah (Dilarang Digabung Antar-Sumbu) |
|---|---|---|---|---|
| `action.primary` | `#FFFFFF` | `#1D4ED8` (Hover: `#1E40AF`) | `#1E40AF` | Tombol aksi utama (*Buka Akses Kelas*, *Simpan*, *Kirim Ujian*) |
| `action.secondary` | `#0F172A` | `#FFFFFF` (Hover: `#F8FAFC`) | `#CBD5E1` | Tombol sekunder (*Pratinjau*, *Filter*, *Soal Sebelumnya*) |
| `action.danger` | `#FFFFFF` | `#B91C1C` (Hover: `#991B1B`) | `#991B1B` | Aksi destruktif/terkontrol (*Cabut Izin Remedial*, *Tolak Pengecualian*) |
| `tone.neutral` | `#334155` | `#F1F5F9` | `#CBD5E1` | • **Badge Akses Ujian:** `Belum Dibuka` (`NOT_OPEN`)<br/>• **Badge Percobaan:** `Belum Mulai` |
| `tone.positive` | `#166534` | `#DCFCE7` | `#86EFAC` | • **Badge Akses Ujian:** `Sedang Dibuka` (`OPEN`)<br/>• **Pill Koneksi/Sinkronisasi (Komponen Terpisah):** `Tersinkron ke Server` (`SYNCED`)<br/>• **Badge Pengecualian / Remedial:** `Pengecualian Disetujui`, `Izin Aktif` |
| `tone.caution` | `#92400E` | `#FEF3C7` | `#FCD34D` | • **Badge Akses Ujian:** `Akses Ditutup` (`ACCESS_CLOSED`)<br/>• **Pill Koneksi/Sinkronisasi (Komponen Terpisah):** `Tersimpan di Perangkat` (`LOCAL_ONLY`), `Menyinkronkan...` (`SYNCING`), `Belum Terkirim` (`SYNC_FAILED`)<br/>• **Badge Pemeriksaan:** `Perlu Diperiksa` (`NEEDS_REVIEW`), `Menunggu Keputusan Admin`<br/>• **Kotak Bantuan Identitas:** Nama Tidak Ditemukan / Nama Ganda |
| `tone.info` | `#1E40AF` | `#DBEAFE` | `#93C5FD` | • **Badge Akses Ujian:** `Selesai` (`COMPLETED`)<br/>• **Badge Percobaan:** `Sudah Dikirim` (`SUBMITTED`) |
| `tone.critical` | `#991B1B` | `#FEE2E2` | `#FCA5A5` | • **Indikator Sesi Global:** `Sesi Terkunci Otomatis` / `Sesi Ditutup Manual`<br/>• **Badge Jawaban/Pengecualian:** `Terlambat — Butuh Pengajuan`, `Pengecualian Ditolak`<br/>• **Badge Remedial / Keamanan:** `Dicabut` (`REVOKED`), `SecurityEvent` |

### 12.3 Tipografi & Skala Ukuran
- **Keluarga Font Baseline Awal:**
  - **UI & Teks Soal (`font.sans`):** `'Plus Jakarta Sans'` atau `'Inter'`, fallback `system-ui, -apple-system, sans-serif`.
  - **Angka, Jam, Skor, & ID (`font.mono`):** `'JetBrains Mono'`, fallback `monospace` (atau `font-variant-numeric: tabular-nums` wajib aktif).
- **Skala Tipografi Website Admin/Guru:**
  - `heading.page`: `20px` (`1.25rem`), `font-weight: 600`, `line-height: 28px` (tidak menggunakan judul raksasa yang memakan ruang vertikal).
  - `heading.section`: `16px` (`1rem`), `font-weight: 600`, `line-height: 24px`.
  - `body.default`: `14px` (`0.875rem`), `font-weight: 400`, `line-height: 20px` (ukuran standar kerja tabel dan formulir).
  - `body.reading` (Pratinjau Soal & Esai Siswa): `16px` (`1rem`), `font-weight: 400`, `line-height: 26px`.
  - `caption.label` (Header Tabel & Badge): `12px` (`0.75rem`), `font-weight: 600`, `line-height: 16px`, `letter-spacing: 0.02em`.
- **Skala Tipografi Android Siswa (Ramah Anak SD):**
  - `student.title`: `22sp`, `font-weight: 700`, `line-height: 30sp`.
  - `student.question`: `18sp`, `font-weight: 500`, `line-height: 28sp` (nyaman dibaca siswa kelas 3–6).
  - `student.option`: `16sp`–`18sp`, `font-weight: 500`, `line-height: 24sp`.
  - `student.helper`: `14sp`, `font-weight: 400`, `line-height: 20sp`.

### 12.4 Spacing, Grid, Breakpoint, Radius, & Elevasi
- **Skala Jarak (Spacing Scale 4px/4dp):** `4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`, `48`.
- **Grid & Breakpoint Web:**
  - **Laptop Standar Sekolah (`1280px–1366px`):** Sidebar tetap `232px` + Area Konten Maksimum `1100px` dengan padding horizontal `24px`.
  - **Desktop Lebar (`>= 1440px`):** Sidebar `240px` + Area Konten Maksimum `1280px`.
  - **Tablet (`768px–1023px`):** Sidebar tersembunyi di balik tombol menu (*drawer*); padding konten `16px`.
- **Border Radius (Terkendali, Tidak Membulat Berlebihan):**
  - Web: Badge & Input `6px`; Kartu Panel & Tabel `8px`; Dialog Modal `10px`.
  - Android Siswa: Tombol & Kartu Pilihan Jawaban `12dp`; Kartu Soal & Dialog `16dp`.
- **Elevasi / Bayangan:**
  - Kartu & Tabel di halaman: **`none`** (cukup `1px solid border.default`).
  - Header Sticky & Dropdown: `0 2px 6px rgba(15, 23, 42, 0.06)`.
  - Modal Dialog: `0 10px 25px rgba(15, 23, 42, 0.12)`.

### 12.5 Hierarki Tombol (Button Hierarchy)
Setiap tampilan maksimal memiliki **satu tombol `Primary`** untuk mencegah kebingungan tindakan:
1. **Primary (`action.primary`):** Aksi utama pada layar tersebut (mis. *Simpan Wadah Ujian*, *Buka Akses Kelas*, *Kirim Ujian*). Tinggi Web `38px`, Android `56dp`.
2. **Secondary (`action.secondary`):** Aksi pendamping yang setara penting (mis. *Pratinjau Soal*, *Ekspor Excel*, *Soal Sebelumnya*).
3. **Warning / Controlled Action:** Aksi operasional yang mengubah akses sementara (mis. *Tutup Akses Sementara (`ACCESS_CLOSED`)*, *Ajukan Pengecualian*).
4. **Danger / Destructive (`action.danger`):** Hanya untuk penolakan pengecualian, pencabutan izin remedial (`REVOKED`), penonaktifan akun, atau tindakan khusus teraudit (selalu didahului dialog konfirmasi).
5. **Ghost / Table Action:** Tombol teks berbatas tipis di dalam baris tabel (*Lihat Jawaban*, *Periksa Esai*).

### 12.6 Spesifikasi Komponen Inti & Keadaan Wajib (States)
1. **Tabel Administrasi & Matriks Kelas:**
   - Dilengkapi bar filter terpadu di bagian atas: *Pilih Kelas (`Semua`, `3A`..`6B`)*, *Pilih Mata Pelajaran*, *Filter Status*, dan *Pencarian Nama/Judul*.
   - Menampilkan jumlah data secara eksplisit (mis. *"Menampilkan 28 dari 28 siswa di Kelas 4A"*).
2. **Komponen Pemisah Nilai (Grading Breakdown Card & Columns):**
   - Pada tabel dan halaman detail `ExamAttempt`, nilai ditampilkan dalam **3 kolom/elemen terpisah** yang tidak boleh digabung menjadi satu angka ambigu:
     - **Nilai Sementara Otomatis (`provisional_score`)** — mis. `70 / 100 (Otomatis)`
     - **Status Pemeriksaan (`review_state`)** — mis. badge kuning `2 Jawaban Perlu Diperiksa (NEEDS_REVIEW)` atau badge merah `Terlambat — Menunggu Keputusan Admin`
     - **Nilai Akhir (`final_score`) & Status Publikasi (`OQ-18` `[TERBUKA]`)** — mis. `Belum Final` (sebelum pemeriksaan selesai) atau `85 / 100 (Nilai Akhir)`.
3. **Standar 5 Keadaan Halaman (Wajib di Setiap Halaman Web & Layar Android):**
   - **Empty State:** Teks penjelasan tenang + alasan mengapa kosong + tombol aksi jika relevan (mis. di Guru: *"Belum ada jawaban yang perlu diperiksa untuk ujian ini"*).
   - **Loading State:** Kerangka baris (*skeleton rows*) yang mengikuti tinggi tabel/kartu sebenarnya tanpa perpindahan tata letak mendadak (*layout shift*).
   - **Error State:** Pesan manusiawi yang membedakan kesalahan jaringan vs penolakan aturan server, dilengkapi tombol **Coba Lagi**.
   - **Offline / Degraded State:**
     - Di Web: Banner kuning di bagian atas halaman *"Koneksi ke server terputus. Tindakan perubahan status ujian dinonaktifkan sementara sampai koneksi pulih."*
     - Di Android Siswa: Pill status sinkronisasi kuning tenang *"Belum terkirim karena sinyal — Jawabanmu tetap aman di perangkat ini"* (terpisah penuh dari status ujian) tanpa menghentikan pengerjaan soal yang sedang berlangsung.
   - **Permission Denied State:** Penjelasan jelas jika pengguna mencoba mengakses fungsi di luar perannya (mis. Guru membuka URL pembukaan akses operasional kelas atau `AuditLog` global Admin).

