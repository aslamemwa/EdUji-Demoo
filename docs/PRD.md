# PRD — EdUji (sebelumnya nama sementara EduExam)

Legenda: **[DITETAPKAN]**, **[REKOMENDASI]**, **[KONFIRMASI]**, **[TERBUKA]** (lihat [README](../README.md)). ID `OQ-xx`/`D-xx`/`R-xx` merujuk ke [DECISION_LOG.md](DECISION_LOG.md).

## 1. Ringkasan

EdUji (sebelumnya dieksplorasi dengan nama sementara EduExam, dibakukan resmi pada `D-61`) adalah platform ujian digital sekolah **[DITETAPKAN]** yang terdiri dari:
1. Website admin.
2. Website guru.
3. Aplikasi Android siswa.
4. Backend/API bersama.
5. Database pusat.
6. Penyimpanan berkas pendukung (mis. gambar soal).

Seluruh keputusan penting ditentukan backend; website dan Android tidak boleh punya aturan bisnis yang bertentangan.

Identitas: `appName` = **EdUji** (dibakukan resmi pada `D-61` sebagai hak milik pembuat aplikasi/konfigurasi internal sistem, bukan wewenang Admin), terpisah dari identitas sekolah `schoolName` (dapat disunting Admin dengan nilai awal bawaan `SDIT Al-Farih`, `D-61` memperbarui `D-55`).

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
| Penanganan jawaban terlambat (`arrival_status = 'LATE'`) | Rekam jejak teknis penerimaan jawaban terlambat (`arrival_status = 'LATE'`, `D-33`); wewenang akademik penilaian 100% milik Guru (`D-50`, `D-63`; mekanisme lama `AnswerExceptionRequest` dinyatakan superseded) |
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
- Mengelola profil sekolah: `schoolName` dapat disunting Admin dengan nilai awal **`SDIT Al-Farih`** (`D-61`, memperbarui `D-55`), zona waktu dikelola Admin (`Asia/Makassar`), dan slot logo sekolah disediakan. `appName` dibakukan menjadi **EdUji** dan dikunci oleh sistem (`D-61`).
- Mengelola data siswa & kenaikan kelas sederhana: menambah, menonaktifkan, menghapus, mengubah penempatan kelas, dan menyalin daftar siswa antar-kelas (`D-51`). Kebijakan penghapusan bersyarat (`D-62`, merevisi `D-51`): jika siswa belum memiliki riwayat ujian/nilai, dapat dihapus permanen (`hard delete`); jika siswa sudah memiliki riwayat ujian/nilai, tindakan hapus dari daftar aktif wajib menggunakan soft delete/deaktivasi (`is_active = FALSE`) agar seluruh riwayat ujian, jawaban, dan nilai tetap tersimpan aman tanpa merusak laporan terdahulu.

### 4.2 Guru **[DITETAPKAN]**
- Dapat melihat **semua kelas**, bukan hanya yang ditugaskan.
- Mengelola bank soal; membuat dan memakai ulang soal.
- Dapat **membuat wadah ujian** berisi judul, mata pelajaran, kelas target, dan soal; pembuatan wadah **tidak otomatis membuka akses** kepada siswa (admin mengendalikan pembukaan akses operasional) **[DITETAPKAN, OQ-06, OQ-30]**.
- Melihat hasil dan detail jawaban; memeriksa esai dan jawaban yang butuh pemeriksaan; mengoreksi nilai sesuai kewenangan.
- Memberi dan mencabut (sebelum digunakan) izin remedial/ujian ulang kepada siswa tertentu **[DITETAPKAN, OQ-11/R-15]**.
- Memeriksa dan menentukan perlakuan akademik terhadap lembar jawaban yang berstatus terlambat (`arrival_status = 'LATE'`) sesuai kewenangan penilaian murni Guru tanpa memerlukan izin Admin **[DITETAPKAN, D-50, D-63; mekanisme lama permohonan izin ke Admin dinyatakan superseded]**.
- Memantau notifikasi dan aktivitas relevan.

Pembagian kewenangan **[DITETAPKAN, OQ-06, OQ-30, D-50, D-52, D-53]**:
- **Wewenang Penilaian 100% Milik Guru (`D-50`):** Hanya guru yang berwenang membuat soal, menyiapkan ujian, memeriksa jawaban, mengoreksi nilai, dan menetapkan nilai akhir. Admin tidak berwenang mengoreksi nilai.
- **Siklus Hidup Ujian (`D-53`):** Guru memiliki opsi untuk **Mengarsipkan** (disembunyikan dari daftar aktif, nilai tetap tersimpan) atau **Menghapus Permanen** ujian yang sudah digunakan.
- **Guru Dinonaktifkan (`D-52`):** Jika akun guru dinonaktifkan, Admin tetap dapat melihat riwayat ujian dan penilaian guru tersebut, serta memiliki opsi mengarsipkan atau menghapusnya.

### 4.3 Siswa **[DITETAPKAN, D-58]**
Tanpa akun (tanpa username dan kata sandi individual), PIN, QR code, maupun nomor absensi pada MVP (Baseline §7, `D-58`). Alur: pilih kelas (tingkat kelas dan kelompok rombel) → pilih nama dari daftar roster `Student` kelas aktif → masukkan SATU ID permanen (`student_id`) untuk verifikasi server → setelah lolos verifikasi tuple `(class_id, student_id, full_name)`, siswa masuk ke beranda siswa dan memilih ujian yang sedang dibuka/tersedia → kerjakan (jawaban tersimpan instan di penyimpanan lokal) → sinkronkan otomatis ke server → kirim → lihat konfirmasi resmi server dan skor sementara otomatis bila tersedia (`D-54`) disertai penanda butir yang belum diperiksa guru dan keterangan bahwa nilai akhir ditetapkan oleh Guru setelah pemeriksaan selesai.

Siswa tidak membuat ID sendiri dan tidak ada ID ganda (`student_code` vs ID lain). Siswa bernama sama di kelas yang sama dibedakan secara deterministik semata-mata oleh 1 ID permanen ini (`D-58`, menyelesaikan `OQ-31`). UI aplikasi Android menyediakan penanganan eksplisit ramah anak untuk: (1) ID salah / tidak cocok dengan nama yang dipilih, (2) percobaan ujian sudah pernah digunakan (arahkan ke remedial), dan (3) sesi ujian ditutup / belum dibuka.

## 5. Kebutuhan fungsional

### 5.1 Autentikasi dan sesi (admin/guru)
- **[DITETAPKAN]** Akun individual; mekanisme sesi aman; tidak menyimpan kata sandi/token sensitif sembarangan.
- **[REKOMENDASI]** diajukan pemilik, belum final (OQ-07): admin membuat akun guru dengan kata sandi sementara; guru ganti sandi saat login pertama; reset lewat admin; sesi bertahan setelah browser ditutup selama valid; logout manual; batas tidak aktif **10 jam [KONFIRMASI]**; batas absolut sesi **7 hari [KONFIRMASI]**; sesi dicabut saat akun dinonaktifkan atau sandi direset.

### 5.2 Dashboard **[DITETAPKAN]**
Menampilkan data relevan tugas, bukan kartu statistik dekoratif. Angka berasal dari API atau mock yang ditandai eksplisit sebagai data contoh. Pemantauan pengerjaan ujian menampilkan status percobaan (`ExamAttempt`) siswa pada ujian, **bukan fitur absensi kehadiran sekolah tersendiri**.
- Admin: status sesi operasional, ujian terbuka per kelas, pemantauan pengerjaan ujian, pengawasan peristiwa keamanan/audit, akses cepat kontrol operasional ujian per kelas, notifikasi penting.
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
- **OQ-08 & OQ-10 (Jawaban Terlambat & Wewenang Guru, `D-33`, `D-50`, `D-63`):** Seluruh jawaban yang diterima server setelah status akses ditutup tetap disimpan secara persisten dengan waktu terima server dan penanda `arrival_status = 'LATE'` (`D-33`). Backend tetap memvalidasi identitas siswa, integritas payload, dan konteks percobaan ujian. Butir soal otomatis tetap dihitung untuk menghasilkan nilai sementara (`provisional_score`), sedangkan butir esai tetap menunggu pemeriksaan manual Guru. Wewenang akademik penilaian 100% berada pada Guru (`D-50`, `D-63`). Mekanisme lama pengajuan izin penilaian jawaban terlambat kepada Admin (`AnswerExceptionRequest`) dinyatakan **superseded** dan ditiadakan dari sistem (`D-63`).
- **OQ-09:** jawaban setelah `COMPLETED` disimpan untuk ditinjau; perubahan status `COMPLETED` hanya melalui tindakan khusus admin yang diaudit (`D-34`, `D-59`).

### 5.8 Penilaian dan publikasi hasil **[DITETAPKAN, dengan detail kewenangan/mekanisme publikasi TERBUKA pada OQ-18 & OQ-12]**
- Pilihan ganda dan benar/salah: dinilai otomatis.
- Jawaban singkat: dinilai otomatis menggunakan perbandingan string setelah normalisasi: menghapus spasi di awal dan di akhir teks (`trim`) serta membandingkan tanpa membedakan huruf besar dan huruf kecil (`case-insensitive`) (`D-64`). Tanda baca tidak dihapus otomatis. Guru dapat mengonfigurasi lebih dari satu alternatif kunci jawaban yang sah (multi-key) (`D-64`). Tanpa AI semantik pada MVP **[DITETAPKAN, D-64, menutup OQ-15]**.
- Jawaban yang tidak dapat dipastikan → ditandai `NEEDS_REVIEW`.
- Esai diperiksa manual oleh guru.
- **Pembedaan Tegas Tiga Komponen (`D-16`, `D-47`):** Sistem tidak boleh menganggap nilai sementara dan nilai akhir sebagai hal yang sama, serta wajib membedakan:
  1. **Nilai Sementara Otomatis (`provisional_score`)**: skor otomatis yang dapat ditampilkan sebagai skor sementara sesuai ketentuan baseline.
  2. **Jawaban yang Perlu Diperiksa (`NEEDS_REVIEW` & Esai) serta Penanda Jawaban Terlambat (`LATE`)**: indikator atas butir jawaban yang memerlukan pemeriksaan guru atau lembar jawaban berstatus terlambat yang menunggu pertimbangan diskresi akademik guru (`D-50`, `D-63`).
  3. **Nilai Akhir (`final_score`)**: nilai final yang tersedia setelah seluruh pemeriksaan yang diperlukan selesai.
- **Publikasi dan Ketersediaan Hasil Siswa (`OQ-18`, `OQ-12` — `[DISETUJUI]`):** Hak siswa melihat nilai sementara otomatis setelah kirim ujian berstatus FINAL (`D-54`). Pemeriksaan manual, koreksi nilai, penetapan nilai akhir, dan publikasi hasil ujian 100% berada di bawah kewenangan Guru (`D-50`). Admin dilarang menyunting nilai. Seluruh koreksi nilai tercatat dalam audit log.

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
**[DITETAPKAN]** Notifikasi guru/admin: siswa mengirim ujian; jawaban perlu diperiksa (esai / ragu); kedatangan jawaban terlambat; pemberian atau penggunaan izin remedial; peristiwa keamanan; serta perubahan status akses operasional ujian per kelas. Pusat notifikasi: jumlah belum dibaca, waktu, ringkasan/detail, kelas/ujian terkait, navigasi, tandai dibaca, riwayat di server. Notifikasi siswa dalam aplikasi saja pada MVP (tanpa push).
**[REKOMENDASI]** Polling ±20 detik saat website terbuka; refresh saat pusat dibuka; ID stabil; pembuatan idempoten; status baca di server.
Pesan siswa: “Ujian belum dimulai”, “Akses ujian ditutup”, “Ujian sudah selesai”, “Jawaban belum tersinkron”, “Jawaban berhasil dikirim”.

### 5.11 Keamanan
Lihat [SECURITY.md](SECURITY.md). **[DITETAPKAN]** Android dapat mencoba mendeteksi perpindahan aplikasi dengan mekanisme layak sesuai aturan Android; dapat memberi peringatan, mencatat, memberi tahu guru; bukan jaminan blokir dan bukan bukti pasti kecurangan. Mekanisme **[TERBUKA]** (OQ-17).

### 5.12 Hasil dan ekspor **[DITETAPKAN]**
Dua ekspor Excel: (1) ringkasan nilai; (2) detail jawaban, kunci sesuai kewenangan, skor, status pemeriksaan. Ekspor sesuai data server dan hak akses.

### 5.13 Profil sekolah dan konfigurasi **[DITETAPKAN]**
`appName` dibakukan secara resmi menjadi **`EdUji`** sebagai hak milik pembuat aplikasi (konfigurasi internal sistem, bukan bidang wewenang Admin sekolah, `D-61`). `schoolName` dan `appName` terpisah; `schoolName` dapat disunting oleh Admin melalui halaman Pengaturan W20 dengan nilai awal bawaan **`SDIT Al-Farih`** (`D-61`, memperbarui `D-55`). Pengaturan zona waktu sekolah (`Asia/Makassar` untuk lokasi Bima) dikelola oleh Admin di `SchoolProfile`. Slot logo sekolah disediakan. Tampil di header web, layar awal Android, dan judul ekspor.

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
