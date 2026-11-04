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
- Validasi berkas media gambar ilustrasi butir soal (`Question.attachment_ref`) dibatasi maksimum 5 MB (5 * 1024 * 1024 byte) dengan whitelist format MIME yang diizinkan JPEG (`image/jpeg`), PNG (`image/png`), dan WebP (`image/webp`) yang ditegakkan secara konsisten di backend (`MediaController`) dan divalidasi ganda di frontend (`QuestionForm`) **[DITETAPKAN, D-72]**.

## 2. Model ancaman dan batasan yang diakui

| Risiko | Keterangan | Mitigasi / status |
|---|---|---|
| Siswa tanpa akun mandiri (`D-58`) | salah pilih nama, salah ketik ID, penyamaran identitas | Siswa diverifikasi via SATU ID permanen (`student_id`) pada tuple `(class_id, student_id, full_name)` [DITETAPKAN, D-58]; siswa bernama sama dibedakan semata-mata oleh 1 ID permanen; proteksi brute-force verifikasi identitas dibatasi rate limiting 5 percobaan per 60 detik [DITETAPKAN, D-73, OQ-27] |
| Manipulasi jam perangkat | | waktu server satu-satunya otoritas **[DITETAPKAN]** |
| Klaim waktu jawaban palsu | jam perangkat tak tepercaya | server mencatat waktu terima; waktu klien hanya informasi |
| Akses di luar jam / ujian tertutup | | validasi server di setiap permintaan relevan terhadap `ExamClassAccess`, `OperationalSession`, dan `RemedialGrant` **[DITETAPKAN, OQ-32]** |
| Penyalahgunaan izin remedial | membuka ujian bagi siswa lain | 1 izin = 1 siswa (roster) + 1 ujian + 1 percobaan tambahan; luar jam nonaktif default; dapat dicabut sebelum digunakan; diverifikasi server; dicatat di audit **[DITETAPKAN, OQ-11/R-15]** |
| Siswa mencoba memasukkan ID siswa lain | penyamaran | Tuple nama, kelas, dan ID dicocokkan; batas 1 percobaan per siswa; remedial terikat student_id; audit [DITETAPKAN, D-58] |
| Keterlambatan kedatangan jawaban | pengiriman tertunda akibat kondisi jaringan | Seluruh jawaban yang tiba setelah akses ditutup tetap disimpan dengan waktu terima server dan penanda arrival_status = 'LATE' (D-33); wewenang penilaian akademik 100% pada Guru (D-50) [DITETAPKAN, D-63] |
| Berkas unggahan melebihi batas / format tidak sah | pengunggahan media gambar soal (`Question.attachment_ref`) berpotensi membebani disk atau membawa berkas berbahaya | Batas ukuran maksimum 5 MB (5 * 1024 * 1024 byte) dan whitelist format MIME JPEG (`image/jpeg`), PNG (`image/png`), serta WebP (`image/webp`) divalidasi ganda di frontend (`QuestionForm`) dan backend (`MediaController`); berkas di atas 5 MB ditolak secara tegas [DITETAPKAN, D-72] |
| Pengiriman jawaban ganda/replay | | idempotensi |
| Kebocoran kunci jawaban | | tidak dikirim ke siswa; ekspor hanya sesuai kewenangan |
| Akses endpoint siswa oleh pihak luar | siswa tanpa akun | perlindungan endpoint siswa ditegakkan melalui token attempt, verifikasi tuple identitas, dan rate limiting 5 percobaan per 60 detik [DITETAPKAN, D-73, OQ-27] |
| Perpindahan aplikasi/curang | | deteksi terbatas, bukan jaminan, bukan bukti pasti **[DITETAPKAN]**; mekanisme OQ-17 |
| Server tidak dapat memvalidasi | akses ujian baru | ditolak **[DITETAPKAN, OQ-04]**; jawaban lokal dipertahankan |

## 3. Autentikasi dan sesi admin/guru
- **[DITETAPKAN]** akun individual; mekanisme sesi aman; jangan simpan sandi/token sensitif sembarangan.
- **[REKOMENDASI, diajukan pemilik, belum final]** (OQ-07): sandi sementara dari admin; ganti sandi saat login pertama; reset lewat admin; batas tidak aktif **10 jam [KONFIRMASI]**; batas absolut **7 hari [KONFIRMASI]**; sesi dicabut saat akun dinonaktifkan atau sandi direset; logout manual.
- Praktik umum yang **[REKOMENDASI]**: cookie sesi dengan atribut aman atau token berumur terkontrol, perlindungan CSRF/XSS, pembatasan percobaan login. Mekanisme final OQ-07.
- **Keamanan Akun Produksi (Zero Default Password):** Dilarang keras menanam kata sandi bawaan Admin produksi di repositori Git atau berkas seed migrasi database. Akun Admin pertama diinisialisasi melalui perintah CLI interaktif aman saat first boot: `npm run init-admin`.

## 4. Otorisasi
- Peran: `ADMIN`, `TEACHER`; siswa bukan akun.
- Guru dapat melihat semua kelas **[DITETAPKAN]**. Guru dapat membuat wadah ujian (judul, mata pelajaran, kelas target, soal) tanpa otomatis membuka akses siswa; admin mengendalikan pembukaan akses operasional (`ExamClassAccess`) dan penguncian global **[DITETAPKAN, OQ-06, OQ-30, OQ-32]**. Hak edit saat ujian berjalan dan kewenangan koreksi nilai **[TERBUKA]** OQ-12.
- Matriks kapabilitas per peran: [API_CONTRACT.md](API_CONTRACT.md) §3.
- **Integritas Penilaian & Kewenangan Akademik (`D-50`):** Admin **DILARANG KERAS** menyunting atau mengoreksi nilai akademik siswa. Wewenang penilaian, koreksi, dan penetapan nilai akhir 100% berada pada Guru.
- Siswa: hanya ujian yang tersedia baginya (kelas, status `ExamClassAccess`, sesi operasional, izin remedial) dan hanya jawabannya sendiri.

## 5. Penguncian operasional **[DITETAPKAN, OQ-01, OQ-02, OQ-05/R-14, OQ-32]**
- **Prioritas Override Manual & Proteksi COMPLETED (D-59):** Tindakan manual Buka/Tutup Admin disimpan persisten (is_manual_override = TRUE). Scheduler latar belakang (uto_open_at/uto_close_at) secara ketat mengecualikan record override (WHERE is_manual_override = FALSE AND access_status != ''COMPLETED''), sehingga scheduler tidak dapat membuka kembali ujian yang sengaja ditutup Admin. Status COMPLETED kebal dari manipulasi otomatis scheduler.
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
- Seluruh jawaban yang tiba setelah akses ditutup tetap disimpan dengan waktu terima server dan penanda rrival_status = 'LATE' (D-33). Wewenang penilaian akademik berada 100% pada Guru (D-50). Kebijakan pemrosesan teknis keterlambatan adalah [REKOMENDASI TEKNIS STAGE 4].
- Perubahan status `COMPLETED` hanya melalui tindakan khusus admin yang diaudit (`OQ-09`).
- Koreksi nilai: pelaku, nilai lama/baru, waktu tercatat.

## 8. Keamanan aplikasi Android **[DITETAPKAN/REKOMENDASI]**
- **Pemisahan Protokol HTTP vs HTTPS (D-60):** Cleartext HTTP hanya diizinkan untuk lingkungan development lokal (emulator 10.0.2.2, localhost) atau pengujian LAN tertutup via
etwork_security_config.xml. Untuk akses produksi melalui internet, **wajib mutlak menggunakan HTTPS (TLS 1.2+)** dengan cleartextTrafficPermitted="false" guna melindungi token sesi dan jawaban dari serangan MITM.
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
## 10. Database, Lingkungan, & Infrastruktur Deployment [DITETAPKAN, D-57]
- **Praktik Keamanan Deployment LAN Sekolah (D-60):** (1) AP Client Isolation wajib aktif di Wi-Fi sekolah guna menangkal sniffing dan ARP poisoning antarsiswa; (2) Penggunaan dedicated SSID & VLAN khusus ujian sekolah; (3) Host Firewall server memblokir akses ke port PostgreSQL 5432 dan remote shell 22 dari subnet siswa; hanya port HTTP/HTTPS aplikasi yang dibuka.
- Perubahan skema hanya lewat migrasi DDL berurutan (`0001` s.d. `0006`); seed dev terpisah dari produksi.
- **Pemisahan Komputer Pengembangan vs Server Produksi:** Laptop ThinkPad T480 (Core i5-8350U, RAM 8GB, SSD) adalah komputer kerja pengembangan sementara, BUKAN server produksi EduExam. Spesifikasi server produksi belum ditentukan.
- **Portabilitas Deployment (Zero-Rebuild):** Zero-rebuild berarti tidak ada penulisan ulang kode saat berpindah server. Persiapan runtime, `.env`, migrasi DDL, `BASE_URL` Android, dan penyimpanan berkas tetap wajib di server target.
- **Tolak Ukur Uji Beban 300 VU:** Target 300 pengguna bersamaan adalah tolak ukur pengujian beban (k6 benchmark), bukan jaminan perangkat keras ThinkPad T480.
- **Perintah Backup & Restore PostgreSQL yang Benar & Presisi:**
  - Format Custom PostgreSQL (`-Fc`):
    - Backup: `pg_dump -U postgres -F c -b -v -f /backup/eduexam_backup.dump eduexam_db`
    - Restore: `pg_restore -U postgres -d eduexam_db -v /backup/eduexam_backup.dump`
  - Format Plain SQL Terkompresi Gzip (`.sql.gz`):
    - Backup: `pg_dump -U postgres eduexam_db | gzip > /backup/eduexam_backup.sql.gz`
    - Restore: `gunzip -c /backup/eduexam_backup.sql.gz | psql -U postgres -d eduexam_db`
- **Penyimpanan, Batasan Ukuran, & Akses Berkas Media (D-18, D-37, D-72, Opsi A Disetujui):** Database hanya menyimpan referensi path (`Question.attachment_ref`); entitas `FileAsset` ditunda untuk MVP. Batas ukuran berkas media gambar dibatasi maksimum 5 MB (5 * 1024 * 1024 byte) per `D-72` dengan filtering whitelist format MIME yang diizinkan JPEG (`image/jpeg`), PNG (`image/png`), dan WebP (`image/webp`) ditegakkan konsisten di sisi klien frontend (`QuestionForm`) dan backend API (`MediaController`). Berkas berukuran di bawah dan tepat 5 MB diterima; berkas di atas 5 MB ditolak secara tegas. Untuk performa prefetch 300 siswa dan kompatibilitas tag `<img>` browser guru, berkas dilayani via URL statis lokal (`express.static`) tanpa autentikasi endpoint. Keamanan dimitigasi secara berlapis melalui penonaktifan directory listing (404), entropi acak penamaan berkas (`timestamp` + `math random`), dan isolasi jaringan fisik LAN sekolah (AP Client Isolation D-60). Pembatasan akses dinamis berbasis token/sesi ujian dialokasikan ke Pasca-MVP.
