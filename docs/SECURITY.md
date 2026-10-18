# SECURITY — EduExam

Legenda: **[DITETAPKAN]**, **[REKOMENDASI]**, **[KONFIRMASI]**, **[TERBUKA]** (lihat [README](../README.md)).

## 1. Prinsip **[DITETAPKAN]**
- Semua hak akses dan status ditegakkan di **backend**; menyembunyikan tombol di UI bukan kontrol keamanan.
- Rahasia, password, kredensial tidak ditaruh di frontend atau repositori.
- Kata sandi di-hash secara aman.
- Kunci jawaban dilindungi; tidak dikirim ke klien siswa.
- Perubahan penting dicatat (audit).
- Pengguna tidak dapat mengakses data di luar kewenangannya.
- Data dan log dilindungi sesuai kebijakan retensi (OQ-22).

## 2. Model ancaman dan batasan yang diakui

| Risiko | Keterangan | Mitigasi / status |
|---|---|---|
| Siswa tanpa akun; nama diketik bukan autentikasi yang kuat | nama ganda, salah ketik, penyamaran identitas, pencocokan identitas remedial | nama dicocokkan ke roster `Student` yang dikelola admin; tidak membuat siswa baru dari ketikan bebas; kegagalan cocok/nama ganda ditangani jelas tanpa membocorkan seluruh daftar siswa **[DITETAPKAN, OQ-14, OQ-31]** |
| Manipulasi jam perangkat | | waktu server satu-satunya otoritas **[DITETAPKAN]** |
| Klaim waktu jawaban palsu | jam perangkat tak tepercaya | server mencatat waktu terima; waktu klien hanya informasi |
| Akses di luar jam / ujian tertutup | | validasi server di setiap permintaan relevan terhadap `ExamClassAccess`, `OperationalSession`, dan `RemedialGrant` **[DITETAPKAN, OQ-32]** |
| Penyalahgunaan izin remedial | membuka ujian bagi siswa lain | 1 izin = 1 siswa (roster) + 1 ujian + 1 percobaan tambahan; luar jam nonaktif default; dapat dicabut sebelum digunakan; diverifikasi server; dicatat di audit **[DITETAPKAN, OQ-11/R-15]** |
| Siswa mengetik nama siswa lain untuk percobaan atau remedial | penyamaran | diakui sebagai batasan MVP tanpa akun siswa; dicocokkan ke roster `Student` (`OQ-31`); batas 1 percobaan per siswa; izin remedial terikat siswa+ujian; audit |
| Penyalahgunaan pengecualian jawaban terlambat | | diajukan per `ExamAttempt` oleh guru dengan alasan, diputuskan admin dengan alasan dan dicatat di `AuditLog`; jawaban terlambat tetap disimpan **[DITETAPKAN, OQ-10/R-12]** |
| Pengiriman jawaban ganda/replay | | idempotensi |
| Kebocoran kunci jawaban | | tidak dikirim ke siswa; ekspor hanya sesuai kewenangan |
| Akses endpoint siswa oleh pihak luar | siswa tanpa akun | mekanisme perlindungan endpoint siswa **[TERBUKA]** OQ-27 |
| Perpindahan aplikasi/curang | | deteksi terbatas, bukan jaminan, bukan bukti pasti **[DITETAPKAN]**; mekanisme OQ-17 |
| Server tidak dapat memvalidasi | akses ujian baru | ditolak **[DITETAPKAN, OQ-04]**; jawaban lokal dipertahankan |

## 3. Autentikasi dan sesi admin/guru
- **[DITETAPKAN]** akun individual; mekanisme sesi aman; jangan simpan sandi/token sensitif sembarangan.
- **[REKOMENDASI, diajukan pemilik, belum final]** (OQ-07): sandi sementara dari admin; ganti sandi saat login pertama; reset lewat admin; batas tidak aktif **10 jam [KONFIRMASI]**; batas absolut **7 hari [KONFIRMASI]**; sesi dicabut saat akun dinonaktifkan atau sandi direset; logout manual.
- Praktik umum yang **[REKOMENDASI]**: cookie sesi dengan atribut aman atau token berumur terkontrol, perlindungan CSRF/XSS, pembatasan percobaan login. Mekanisme final OQ-07.

## 4. Otorisasi
- Peran: `ADMIN`, `TEACHER`; siswa bukan akun.
- Guru dapat melihat semua kelas **[DITETAPKAN]**. Guru dapat membuat wadah ujian (judul, mata pelajaran, kelas target, soal) tanpa otomatis membuka akses siswa; admin mengendalikan pembukaan akses operasional (`ExamClassAccess`) dan penguncian global **[DITETAPKAN, OQ-06, OQ-30, OQ-32]**. Hak edit saat ujian berjalan dan kewenangan koreksi nilai **[TERBUKA]** OQ-12.
- Matriks kapabilitas per peran: [API_CONTRACT.md](API_CONTRACT.md) §3.
- Siswa: hanya ujian yang tersedia baginya (kelas, status `ExamClassAccess`, sesi operasional, izin remedial) dan hanya jawabannya sendiri.

## 5. Penguncian operasional **[DITETAPKAN, OQ-01, OQ-02, OQ-05/R-14, OQ-32]**
- Satu jam penguncian global, ditegakkan backend berbasis waktu server (UTC) dan zona waktu sekolah dari profil sekolah (`Asia/Makassar` untuk lokasi Bima; pukul `16.00 WITA` hanya contoh visual sementara dan nilai default jam sekolah tetap ditandai `[TERBUKA]` pada `OQ-01`).
- Jam penguncian **mencegah ujian baru dimulai tetapi tidak otomatis memutus percobaan yang sedang berlangsung** (`OQ-05/R-14`). Admin tetap dapat menutup ujian secara manual (`ACCESS_CLOSED` / `COMPLETED`). Jawaban lokal tidak pernah dihapus.
- Pengecualian di luar jam hanya melalui `RemedialGrant` valid yang mengaktifkan opsi luar jam secara eksplisit.
- Bukan timer durasi per siswa. Tidak otomatis menjadikan `ExamClassAccess` berstatus `COMPLETED`.

## 6. Remedial **[DITETAPKAN, OQ-11/R-15]**
- Satu izin untuk satu siswa (pada roster `Student`), satu ujian, dan satu percobaan tambahan.
- Izin di luar jam operasional nonaktif secara default.
- Memiliki masa berlaku (sampai akhir hari sekolah atau tanggal/jam kedaluwarsa yang dipilih) dan dapat dicabut sebelum digunakan.
- Server memeriksa izin pada setiap mulai/akses; pemberian, pencabutan, dan penggunaan dicatat di `AuditLog`.

## 7. Jawaban dan integritas **[DITETAPKAN, OQ-08, OQ-09, OQ-10/R-12]**
- Jawaban tidak dihapus saat penutupan akses atau saat jam penguncian tiba.
- Jawaban terlambat tidak dibuang: disimpan, ditandai, dan diaudit; jawaban setelah `COMPLETED` disimpan untuk ditinjau.
- Pengecualian jawaban terlambat diajukan per `ExamAttempt` oleh guru dan diputuskan admin dengan alasan serta `AuditLog` (`AnswerExceptionRequest`); jawaban tetap disimpan apa pun hasilnya, dan keputusan menentukan apakah percobaan dapat diproses lebih lanjut ke penilaian.
- Perubahan status `COMPLETED` hanya melalui tindakan khusus admin yang diaudit (`OQ-09`).
- Koreksi nilai: pelaku, nilai lama/baru, waktu tercatat.

## 8. Keamanan aplikasi Android **[DITETAPKAN/REKOMENDASI]**
- Tidak menanam rahasia di APK.
- Data lokal berisi jawaban (penyimpanan Room/SQLite adalah rekomendasi stack, OQ-19); kebutuhan enkripsi penyimpanan lokal **[TERBUKA]**.
- Deteksi perpindahan aplikasi mengikuti aturan Android; hasilnya `SecurityEvent` dan notifikasi guru.
- Tidak menjanjikan pemblokiran semua aplikasi lain.

## 9. Log, audit, retensi
- `AuditLog` append-only untuk perubahan penting.
- `SecurityEvent` untuk peristiwa keamanan siswa.
- Retensi dan privasi data siswa (nama, nilai, log) **[TERBUKA]** OQ-22.
- Log tidak boleh memuat kata sandi atau token.

## 10. Database dan operasional
- Perubahan skema hanya lewat migration; tidak ada ubahan manual produksi.
- Seed dev terpisah dari produksi.
- Strategi backup dan pemulihan **[TERBUKA]** OQ-20.
- Penyimpanan berkas (`FileAsset` ditunda, R-09): database hanya menyimpan referensi; akses berkas wajib mengikuti hak akses dan status ujian; soal dan gambar tidak boleh bocor sebelum waktunya; mekanisme mengikuti hosting **[TERBUKA]** (OQ-19).
