# PRD — EduExam

Legenda: **[DITETAPKAN]**, **[REKOMENDASI]**, **[KONFIRMASI]**, **[TERBUKA]** (lihat [README](../README.md)). ID `OQ-xx`/`D-xx`/`R-xx` merujuk ke [DECISION_LOG.md](DECISION_LOG.md).

## 1. Ringkasan

EduExam adalah platform ujian digital sekolah **[DITETAPKAN]** yang terdiri dari:
1. Website admin.
2. Website guru.
3. Aplikasi Android siswa.
4. Backend/API bersama.
5. Database pusat.
6. Penyimpanan berkas pendukung (mis. gambar soal).

Seluruh keputusan penting ditentukan backend; website dan Android tidak boleh punya aturan bisnis yang bertentangan.

Identitas: `appName` = EduExam (**nama produk sementara** untuk eksplorasi visual, bersyarat pemeriksaan merek resmi DJKI yang menjadi pekerjaan terpisah; jika ada konflik relevan, evaluasi EdUji; lihat OQ-29). `schoolName` terpisah, **nilai awal SDIT Al-Farih**, dapat diubah lewat profil sekolah dan tidak boleh ditulis keras (hardcode) ke komponen UI **[DITETAPKAN]**.

Produk harus mudah dipakai sekolah, andal pada jaringan tidak stabil, mudah dikembangkan, dan berkualitas visual profesional.

## 2. Tujuan

- Mendigitalkan ujian sekolah; bank soal dapat dipakai ulang.
- Penilaian otomatis dan manual.
- Kontrol akses ujian oleh admin.
- Penguncian otomatis operasional setelah jam sekolah.
- Izin remedial oleh guru untuk siswa tertentu.
- Meminimalkan kehilangan jawaban saat koneksi terputus.
- Notifikasi, pemantauan aktivitas, ekspor Excel.
- Konsistensi struktur kode, model data, API, database; dapat dikembangkan manusia maupun AI.

Sasaran: pengembangan ±2 bulan dan biaya operasional Rp0 jika layak. Keduanya **sasaran yang harus divalidasi, bukan jaminan** **[DITETAPKAN sebagai sasaran]**.

## 3. Glosarium (istilah kanonis, dipakai konsisten di semua dokumen)

| Istilah | Definisi |
|---|---|
| Admin | Pengguna berakun individual dengan kewenangan operasional utama |
| Guru | Pengguna berakun individual; mengelola soal, membuat wadah ujian, memeriksa, memberi remedial; melihat semua kelas |
| Siswa | Pengguna aplikasi Android tanpa akun mandiri; memiliki SATU ID permanen (`student_id`) yang dikelola Admin dan dimasukkan saat verifikasi tuple `(class_id, student_id, full_name)` |
| Kelas / Kelompok kelas (`ClassGroup`) | Salah satu dari 3A,3B,4A,4B,5A,5B,6A,6B |
| Ujian (`Exam`) | Entitas penyimpan metadata dan konfigurasi ujian (judul, mata pelajaran, soal) |
| Akses kelas ujian (`ExamClassAccess`) | Pemegang status operasional utama ujian per kelas (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`) |
| Percobaan ujian (`ExamAttempt`) | Satu percobaan seorang siswa pada satu ujian; record terpisah per percobaan |
| Jawaban (`Answer`) | Jawaban siswa untuk satu soal dalam satu percobaan |
| Penilaian | Proses skor otomatis/manual, termasuk `NEEDS_REVIEW` dan koreksi |
| Notifikasi (`Notification`) | Pemberitahuan tersimpan di server dengan ID stabil |
| Remedial (`RemedialGrant`) | Izin khusus dari guru untuk satu siswa, satu ujian, dan satu percobaan tambahan |
| Penanganan jawaban terlambat (`AnswerExceptionRequest`) | Rekam jejak teknis penerimaan jawaban terlambat (`arrival_status = 'LATE'`, `D-33`); wewenang akademik penilaian 100% milik Guru (`D-50`) |
| Sinkronisasi offline | Penyimpanan jawaban lokal di Android dan pengiriman ke server; status sinkronisasi terpisah dari status ujian |
| Sesi operasional (`OperationalSession`) | Aturan penguncian operasional global setelah jam sekolah |
| Status akses kelas ujian | `NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED` pada `ExamClassAccess` (kandidat kode; lihat R-04, D-39) |
| Status sinkronisasi | `LOCAL_ONLY`, `SYNCING`, `SYNCED`, `SYNC_FAILED` (rekomendasi; lihat R-05) |

## 4. Peran dan kewenangan

### 4.1 Admin **[DITETAPKAN]**
- Mengelola akun guru.
- Mengelola kelas, roster data siswa (`Student`), dan mata pelajaran.
- Mengelola konfigurasi sesi operasional dan mengendalikan penguncian global.
- Membuat/mengelola data ujian; mengendalikan pembukaan dan penutupan akses operasional ujian per kelas (`ExamClassAccess`) **[DITETAPKAN, OQ-03, OQ-06, OQ-30, OQ-32]**.
- Membuka, menutup sementara, menyelesaikan ujian secara permanen per kelas; membuka kembali akses sesuai aturan; menutup sesi operasional untuk seluruh kelas.
- Memantau hasil, aktivitas, peristiwa keamanan; laporan dan ekspor sesuai kewenangan.
- Mengendalikan operasional ujian (buka/tutup akses kelas, jadwal buka/tutup otomatis `auto_open_at`/`auto_close_at`). Admin **DILARANG menyunting nilai akademik siswa** (`D-50`).
- Melakukan tindakan khusus (diaudit, dengan alasan) untuk mengubah status `COMPLETED` **[DITETAPKAN, OQ-09]**.
- Mengelola profil sekolah: nama sekolah dikunci permanen pada **`SDIT Al-Farih`** (`D-55`), zona waktu dikelola Admin (`Asia/Makassar`), dan slot logo sekolah disediakan.
- Mengelola siswa & kenaikan kelas sederhana: menambah, menghapus, mengubah penempatan kelas, dan menyalin daftar siswa antar-kelas (misal 5A ke 6A) (`D-51`). Jika siswa dihapus, data dan riwayat ujiannya ikut dihapus berantai (`ON DELETE CASCADE`) (`D-51`).

### 4.2 Guru **[DITETAPKAN]**
- Dapat melihat **semua kelas**, bukan hanya yang ditugaskan.
- Mengelola bank soal; membuat dan memakai ulang soal.
- Dapat **membuat wadah ujian** berisi judul, mata pelajaran, kelas target, dan soal; pembuatan wadah **tidak otomatis membuka akses** kepada siswa (admin mengendalikan pembukaan akses operasional) **[DITETAPKAN, OQ-06, OQ-30]**.
- Melihat hasil dan detail jawaban; memeriksa esai dan jawaban yang butuh pemeriksaan; mengoreksi nilai sesuai kewenangan.
- Memberi dan mencabut (sebelum digunakan) izin remedial/ujian ulang kepada siswa tertentu **[DITETAPKAN, OQ-11/R-15]**.
- Mengajukan pengecualian jawaban terlambat per `ExamAttempt` kepada admin disertai alasan **[DITETAPKAN, OQ-10/R-12]**.
- Memantau notifikasi dan aktivitas relevan.

Pembagian kewenangan **[DITETAPKAN, OQ-06, OQ-30, D-50, D-52, D-53]**:
- **Wewenang Penilaian 100% Milik Guru (`D-50`):** Hanya guru yang berwenang membuat soal, menyiapkan ujian, memeriksa jawaban, mengoreksi nilai, dan menetapkan nilai akhir. Admin tidak berwenang mengoreksi nilai.
- **Siklus Hidup Ujian (`D-53`):** Guru memiliki opsi untuk **Mengarsipkan** (disembunyikan dari daftar aktif, nilai tetap tersimpan) atau **Menghapus Permanen** ujian yang sudah digunakan.
- **Guru Dinonaktifkan (`D-52`):** Jika akun guru dinonaktifkan, Admin tetap dapat melihat riwayat ujian dan penilaian guru tersebut, serta memiliki opsi mengarsipkan atau menghapusnya.

### 4.3 Siswa **[DITETAPKAN]**
Tanpa akun, kata sandi individual, PIN, QR code, maupun nomor absensi pada MVP (Baseline §7). Alur: pilih tingkat kelas → pilih kelompok A/B → pilih ujian tersedia → masukkan nama → validasi pencocokan ke roster `Student` di server → kerjakan → sinkronkan → kirim → lihat konfirmasi dan skor sementara jika tersedia / hasil setelah dipublikasikan (`OQ-18`).

Siswa mengetik nama sendiri dan backend **mencocokkannya dengan roster `Student` yang dikelola admin (tidak membuat record siswa otomatis dari ketikan bebas)** **[DITETAPKAN, OQ-14, OQ-31]**. Nama **bukan autentikasi yang kuat**. Sistem **dilarang memilih identitas secara diam-diam** ketika ada nama ganda di kelas yang sama, serta wajib menampilkan penanganan eksplisit untuk tiga kondisi: (1) nama tidak ditemukan / salah ketik, (2) nama ganda pada kelas yang sama, dan (3) percobaan sudah pernah digunakan, tanpa membocorkan seluruh daftar siswa sekelas. Mekanisme spesifik penyelesaian nama ganda pada roster (tanpa mewajibkan `full_name` unik sebagai keputusan final dan tanpa menambah metode autentikasi di luar baseline) berstatus **[TERBUKA]** (`OQ-31`).

## 5. Kebutuhan fungsional

### 5.1 Autentikasi dan sesi (admin/guru)
- **[DITETAPKAN]** Akun individual; mekanisme sesi aman; tidak menyimpan kata sandi/token sensitif sembarangan.
- **[REKOMENDASI]** diajukan pemilik, belum final (OQ-07): admin membuat akun guru dengan kata sandi sementara; guru ganti sandi saat login pertama; reset lewat admin; sesi bertahan setelah browser ditutup selama valid; logout manual; batas tidak aktif **10 jam [KONFIRMASI]**; batas absolut sesi **7 hari [KONFIRMASI]**; sesi dicabut saat akun dinonaktifkan atau sandi direset.

### 5.2 Dashboard **[DITETAPKAN]**
Menampilkan data relevan tugas, bukan kartu statistik dekoratif. Angka berasal dari API atau mock yang ditandai eksplisit sebagai data contoh. Pemantauan pengerjaan ujian menampilkan status percobaan (`ExamAttempt`) siswa pada ujian, **bukan fitur absensi kehadiran sekolah tersendiri**.
- Admin: status sesi operasional, ujian terbuka per kelas, pemantauan pengerjaan ujian, pengajuan pengecualian tertunda, akses cepat manajemen ujian, notifikasi penting.
- Guru: ringkasan bank soal, kelas dan hasil, jawaban perlu diperiksa, notifikasi belum dibaca, akses cepat pembuatan soal/wadah ujian dan penilaian.

### 5.3 Bank soal **[DITETAPKAN]**
- Tipe: pilihan ganda, benar/salah, jawaban singkat, esai.
- Soal punya ID stabil; menyimpan pertanyaan, tipe, pilihan, kunci sesuai tipe, bobot, lampiran opsional, metadata.
- Pembuatan lewat bank soal dan lewat alur pembuatan wadah ujian memakai **model dan service yang sama**.
- Gambar di penyimpanan berkas; database hanya menyimpan referensi.

### 5.4 Manajemen ujian **[DITETAPKAN]**
- `Exam` menyimpan metadata dan konfigurasi ujian (judul, mata pelajaran, soal), sedangkan **status operasional utama berada pada `ExamClassAccess`** per kelas (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`) **[DITETAPKAN, OQ-03, OQ-32]**. Nama kode final dikunci di kontrak domain/API (R-04). Label UI Bahasa Indonesia (`Belum Dibuka`, `Sedang Dibuka`, `Akses Ditutup`, `Selesai`) ditetapkan sebagai spesifikasi awal Tahap 3 (`D-48`).
- Guru dapat membuat wadah ujian beserta kelas target (`ExamClassAccess` terbentuk dengan status awal `NOT_OPEN`); pembuatan wadah tidak membuka akses siswa **[DITETAPKAN, OQ-30]**.
- Admin mengendalikan pembukaan akses operasional: buka (`OPEN`), tutup sementara (`ACCESS_CLOSED`), selesaikan permanen (`COMPLETED`), buka kembali sesuai aturan per kelas, serta tutup sesi operasional untuk seluruh kelas.
- Jadwal pelajaran dikelola offline; sistem bukan aplikasi penjadwalan.

### 5.5 Sesi operasional dan evaluasi akses ujian **[DITETAPKAN]**
Empat variabel dievaluasi bersama secara terpisah oleh backend **[DITETAPKAN, OQ-32, D-46]**:
- **A. Status akses kelas ujian (`ExamClassAccess`)**: `NOT_OPEN` / `OPEN` / `ACCESS_CLOSED` / `COMPLETED`. **Status `OPEN` saja tidak cukup** untuk mengizinkan siswa memulai ujian baru apabila sesi operasional terkunci, nama siswa tidak cocok roster, atau batas percobaan telah tercapai.
- **B. Sesi operasional global (`OperationalSession`)**: aturan jam penguncian operasional sekolah.
- **C. Izin remedial (`RemedialGrant`)**: pengecualian spesifik untuk 1 siswa (roster `Student`), 1 ujian (`Exam`), dan 1 percobaan tambahan (`allowed_attempt_number`).
- **D. Status percobaan ujian (`ExamAttempt`)**: apakah siswa belum pernah mencoba, sedang mengerjakan (`IN_PROGRESS`), atau sudah mengirim (`SUBMITTED`).

Aturan **[DITETAPKAN]**:
- Admin dapat buka/tutup akses kelas ujian secara manual.
- Akses operasional ujian dikendalikan oleh Admin secara fleksibel per ujian dan per kelas (`ExamClassAccess`) melalui kontrol manual buka/tutup atau melalui opsi penjadwalan otomatis (`auto_open_at` dan `auto_close_at`). Tidak ada penguncian global kaku pukul 16:00 WITA. Zona waktu sekolah adalah **`Asia/Makassar` (WITA)** yang disimpan di profil sekolah (`D-55`); timestamp teknis disimpan dalam UTC (`D-29`).
- Jam penguncian **mencegah ujian baru dimulai tetapi tidak otomatis memutus percobaan yang sedang berlangsung (`IN_PROGRESS`)**; admin tetap bisa menutup ujian secara manual dan jawaban lokal tidak pernah dihapus **[DITETAPKAN, OQ-05/R-14]**.
- Membuka aplikasi setelah penguncian (untuk mulai baru) → tampil kondisi tidak ada ujian tersedia / sesi ditutup.
- **Tidak ada timer durasi pengerjaan per siswa pada MVP.** Penguncian bukan timer durasi.
- Penguncian tidak boleh mengubah status akses kelas ujian menjadi `COMPLETED` tanpa aturan jelas.
- Penegakan di backend, bukan sekadar menyembunyikan tombol.
- Jam perangkat siswa bukan otoritas penguncian.
- **Pengecualian remedial:** izin guru membuka akses hanya untuk siswa, ujian, dan percobaan tambahan yang ditentukan, termasuk di luar jam operasional jika izin eksplisit mengizinkannya (opsi di luar jam nonaktif secara default); tidak membuka ujian bagi siswa lain **[DITETAPKAN, OQ-11/R-15]**.

### 5.6 Aplikasi Android siswa **[DITETAPKAN]**
Menampilkan pilihan kelas dan kelompok; ujian beserta status ketersediaan; meminta ketikan nama siswa dan memvalidasi pencocokan ke roster `Student` (tanpa memilih identitas secara diam-diam saat ada nama ganda); menampilkan soal dan pilihan; menyimpan jawaban lokal; menampilkan status sinkronisasi; mengirim dengan retry aman; memulihkan data lokal setelah restart; menangani ujian ditutup/diselesaikan; menampilkan konfirmasi setelah server mengonfirmasi.
Status sinkronisasi (`LOCAL_ONLY`, `SYNCING`, `SYNCED`, `SYNC_FAILED`) **[REKOMENDASI]** dan **wajib terpisah dari status ujian** (tidak boleh digabungkan hanya karena memakai warna semantik yang sama, `D-15`, `D-48`).

### 5.7 Jawaban offline dan penutupan akses **[DITETAPKAN]**
- Jawaban lokal tidak otomatis dihapus saat koneksi terputus, saat akses ditutup, atau saat jam penguncian tiba.
- Siswa baru tidak dapat memulai ujian setelah akses ditutup atau setelah jam penguncian tiba.
- Jawaban terkonfirmasi server tetap tersimpan.
- Retry tidak membuat jawaban ganda.
- Jawaban lokal bukan pengiriman resmi sampai server mengonfirmasi.
- Jam perangkat bukan bukti tepercaya waktu pembuatan jawaban.
- **OQ-04:** bila server tidak dapat memvalidasi, akses ujian baru ditolak; jawaban lokal siswa yang sedang mengerjakan dipertahankan dan disinkronkan nanti.
- **OQ-08:** jawaban terlambat tidak dibuang; disimpan dan ditandai terlambat; kelayakan masuk penilaian mengikuti kebijakan persetujuan.
- **OQ-09:** jawaban setelah `COMPLETED` disimpan untuk ditinjau; perubahan status `COMPLETED` hanya melalui tindakan khusus admin yang diaudit.
- **Jawaban Terlambat & Wewenang Guru (`D-33`, `D-50`):** Seluruh jawaban yang diterima server setelah status akses ditutup tetap disimpan dengan waktu terima server dan penanda `arrival_status = 'LATE'` (`D-33`). Wewenang akademik penilaian 100% berada pada Guru (`D-50`). Kebijakan pemrosesan teknis keterlambatan (apakah ditolak otomatis atau diserahkan ke diskresi penilaian guru) disajikan sebagai **`[REKOMENDASI TEKNIS STAGE 4]`**.

### 5.8 Penilaian dan publikasi hasil **[DITETAPKAN, dengan detail kewenangan/mekanisme publikasi TERBUKA pada OQ-18 & OQ-12]**
- Pilihan ganda dan benar/salah: dinilai otomatis.
- Jawaban singkat: normalisasi dan toleransi variasi pengetikan terkontrol (aturan rinci **[TERBUKA]** OQ-15); tanpa AI semantik pada MVP.
- Jawaban yang tidak dapat dipastikan → ditandai `NEEDS_REVIEW`.
- Esai diperiksa manual oleh guru.
- **Pembedaan Tegas Tiga Komponen (`D-16`, `D-47`):** Sistem tidak boleh menganggap nilai sementara dan nilai akhir sebagai hal yang sama, serta wajib membedakan:
  1. **Nilai Sementara Otomatis (`provisional_score`)**: skor otomatis yang dapat ditampilkan sebagai skor sementara sesuai ketentuan baseline.
  2. **Jawaban yang Perlu Diperiksa (`NEEDS_REVIEW` & Esai) serta Status Pengecualian Jawaban Terlambat**: indikator atas jawaban yang memerlukan pemeriksaan guru atau menunggu keputusan pengecualian admin per `ExamAttempt` (`OQ-10/R-12`).
  3. **Nilai Akhir (`final_score`)**: nilai final yang tersedia setelah seluruh pemeriksaan yang diperlukan selesai.
- **Publikasi dan Ketersediaan Hasil Siswa (`OQ-18`, `OQ-12` — `[TERBUKA]`):** Kebutuhan terkait nilai sementara, pemeriksaan jawaban, dan publikasi hasil dipertahankan penuh. Namun, karena `PROJECT_BASELINE.md` belum menetapkan siapa yang berwenang memublikasikan hasil (Guru, Admin, atau keduanya) dan apakah nilai sementara otomatis boleh dipublikasikan sebelum pemeriksaan esai/`NEEDS_REVIEW` selesai, aturan tersebut ditandai **[TERBUKA]** (`OQ-18`, `OQ-12`).
- Koreksi nilai tercatat dalam audit (batas kewenangan koreksi **[TERBUKA]** OQ-12).

### 5.9 Remedial dan ujian ulang **[DITETAPKAN, OQ-11/R-15]**
- Default satu percobaan per identitas siswa (`Student` pada roster) per ujian.
- Dasar remedial: **satu izin untuk satu siswa, satu ujian, dan satu percobaan tambahan**.
- Percobaan baru = record `ExamAttempt` terpisah; percobaan lama tidak ditimpa.
- Izin di luar jam operasional **nonaktif secara default** dan hanya aktif jika dipilih eksplisit oleh guru.
- Izin **dapat dicabut sebelum digunakan**.
- Form pemberian izin menyediakan opsi masa berlaku: **sampai akhir hari sekolah** atau **tanggal/jam kedaluwarsa yang dipilih** (nilai default jam sekolah yang belum dikonfirmasi tetap ditandai `[TERBUKA]` pada OQ-01).
- Guru melihat status dan riwayat izin agar tidak membuat izin ganda.
- Pencocokan identitas siswa mengikuti roster `Student` yang dikelola admin (`OQ-31`); nama ketikan bukan verifikasi keamanan yang kuat.

### 5.10 Notifikasi
**[DITETAPKAN]** Notifikasi guru/admin: siswa mengirim ujian; jawaban perlu diperiksa; pengajuan dan keputusan pengecualian jawaban terlambat; izin remedial; peristiwa keamanan; perubahan akses ujian relevan. Pusat notifikasi: jumlah belum dibaca, waktu, ringkasan/detail, kelas/ujian terkait, navigasi, tandai dibaca, riwayat di server. Notifikasi siswa dalam aplikasi saja pada MVP (tanpa push).
**[REKOMENDASI]** Polling ±20 detik saat website terbuka; refresh saat pusat dibuka; ID stabil; pembuatan idempoten; status baca di server.
Pesan siswa: “Ujian belum dimulai”, “Akses ujian ditutup”, “Ujian sudah selesai”, “Jawaban belum tersinkron”, “Jawaban berhasil dikirim”.

### 5.11 Keamanan
Lihat [SECURITY.md](SECURITY.md). **[DITETAPKAN]** Android dapat mencoba mendeteksi perpindahan aplikasi dengan mekanisme layak sesuai aturan Android; dapat memberi peringatan, mencatat, memberi tahu guru; bukan jaminan blokir dan bukan bukti pasti kecurangan. Mekanisme **[TERBUKA]** (OQ-17).

### 5.12 Hasil dan ekspor **[DITETAPKAN]**
Dua ekspor Excel: (1) ringkasan nilai; (2) detail jawaban, kunci sesuai kewenangan, skor, status pemeriksaan. Ekspor sesuai data server dan hak akses.

### 5.13 Profil sekolah dan konfigurasi **[DITETAPKAN]**
`schoolName` dan `appName` terpisah; `schoolName` (terkunci permanen pada **`SDIT Al-Farih`**, `D-55`) dan zona waktu sekolah (`Asia/Makassar` untuk lokasi Bima) disimpan di `SchoolProfile` dan dapat diubah tanpa perubahan kode. Jangan melakukan hardcode nama sekolah atau jam operasional ke komponen UI. Tampil di header web, layar awal Android, dan judul ekspor.

## 6. Nonfungsional **[DITETAPKAN]**
- **Keandalan:** jawaban terkonfirmasi server tidak hilang; retry aman dan idempoten; gangguan jaringan dan restart ditangani; akses diputuskan backend.
- **Kinerja & Tolak Ukur Beban 300 VU:** Optimalkan kueri dan aset; uji beban bertahap dengan k6 hingga target tolak ukur 300 pengguna bersamaan (`k6 benchmark`). Target p95 < 250 ms dan error rate < 0.1%.
- **Infrastruktur & Portabilitas (Zero-Rebuild):** ThinkPad T480 hanyalah komputer kerja pengembangan sementara (development workstation), BUKAN server produksi. Spesifikasi server produksi belum ditentukan. Aplikasi portabel (zero-rebuild kode) dan siap dijalankan di perangkat server sekolah (LAN lokal mandiri Rp0 atau Cloudflare Tunnel). Keamanan produksi: zero hardcoded admin password (inisialisasi via `npm run init-admin`). Backup PostgreSQL presisi: custom `-Fc` dengan `pg_restore`, atau `.sql.gz` dengan `psql`.
- **Keamanan:** hak akses di backend; tanpa rahasia di frontend; kata sandi di-hash; data/log dilindungi sesuai retensi.
- **Pemeliharaan:** modul dan kontrak terdokumentasi; ID stabil; migration; tes otomatis aturan bisnis; dokumentasi mengikuti perilaku.

## 7. Di luar cakupan MVP **[DITETAPKAN]**
Akun/kata sandi individual siswa; QR code dan nomor absensi; kalender pelajaran sekolah; timer durasi ujian per siswa; push notification siswa; jaminan pemblokiran semua aplikasi Android; penilaian esai otomatis AI.

## 8. Keputusan terbuka
Seluruhnya dicatat di [DECISION_LOG.md](DECISION_LOG.md) bagian Pertanyaan Terbuka.
