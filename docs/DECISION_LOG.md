# DECISION LOG — EdUji (sebelumnya nama sementara EduExam)

Legenda (lihat [README](../README.md)):
- **[DITETAPKAN]**: ditetapkan di baseline atau disetujui eksplisit oleh pemilik.
- **[REKOMENDASI]**: usulan (dari baseline, pemilik, atau dokumentasi) yang **belum disetujui final**.
- **[KONFIRMASI]**: arah sudah ditetapkan, tetapi detail/angka/nilai tertentu masih harus dikonfirmasi pemilik.
- **[TERBUKA]**: belum diputuskan; jangan diimplementasikan sebagai final.

Aturan: keputusan baru dicatat di sini; jangan mengarang keputusan yang berstatus terbuka; jangan menghapus fitur baseline tanpa persetujuan pemilik. `PROJECT_BASELINE.md` tidak diubah.

## A. Keputusan ditetapkan (`[DITETAPKAN]`)

### A.1 Dari baseline dan instruksi awal

| ID | Keputusan | Sumber |
|---|---|---|
| D-01 | Komponen: website admin, website guru, Android siswa, backend/API bersama, database pusat, penyimpanan berkas | Baseline §1, §27 |
| D-02 | Backend penentu aturan dan status resmi; web dan Android tidak punya aturan bisnis bertentangan | Baseline §1, §12 |
| D-03 | `appName` dan `schoolName` dipisahkan; `schoolName` dapat diubah lewat profil sekolah; **nilai awal `schoolName` = SDIT Al-Farih**; jangan hardcode nama sekolah atau jam operasional ke komponen UI | Instruksi pemilik |
| D-04 | Admin dan guru berakun individual; siswa tanpa akun/sandi pada MVP | Baseline §3 |
| D-05 | Guru dapat melihat semua kelas | Baseline §3.2 |
| D-06 | Delapan kelompok kelas 3A–6B; ±30 siswa/kelompok; uji beban sampai 300 VU | Baseline §4 |
| D-07 | Penguncian otomatis operasional setelah jam sekolah, ditegakkan backend; **bukan** timer durasi per siswa | Baseline §5.5; instruksi pemilik |
| D-08 | Sesi operasional dan status ujian individual adalah dua konsep berbeda | Baseline §5.5 |
| D-09 | Penguncian operasional tidak otomatis menjadikan ujian `COMPLETED` | Baseline §5.5 |
| D-10 | Jam perangkat siswa bukan otoritas penguncian atau bukti waktu jawaban | Baseline §5.5, §5.7 |
| D-11 | Remedial: izin hanya untuk siswa dan ujian yang ditentukan guru; tidak membuka ujian bagi siswa lain; boleh di luar jam operasional hanya jika izin eksplisit mengizinkan | Baseline §3.2, §5.5, §5.9 |
| D-12 | Default satu percobaan per siswa per ujian; percobaan baru = record terpisah; percobaan lama tidak ditimpa | Baseline §5.9 |
| D-13 | Jawaban tidak dihapus saat ujian ditutup; server sumber status resmi; jawaban lokal bukan pengiriman resmi sebelum konfirmasi server; retry idempoten | Baseline §5.7; instruksi pemilik |
| D-14 | Jawaban yang tiba setelah penutupan/`COMPLETED` dicatat untuk audit/pemeriksaan | Baseline §5.7 |
| D-15 | Status ujian dan status sinkronisasi tidak dicampur dalam satu variabel | Baseline §5.6 |
| D-16 | Penilaian: PG/BS otomatis; jawaban singkat normalisasi terkontrol; tanpa AI semantik; `NEEDS_REVIEW`; esai manual; koreksi tercatat | Baseline §5.8 |
| D-17 | Tipe soal: pilihan ganda, benar/salah, jawaban singkat, esai; satu model/service untuk bank soal dan pembuatan ujian | Baseline §5.3 |
| D-18 | Gambar di penyimpanan berkas; database hanya referensi | Baseline §5.3 |
| D-19 | Notifikasi tersimpan di server, ID stabil, idempoten; notifikasi siswa dalam aplikasi saja | Baseline §5.10, §7 |
| D-20 | Dua ekspor Excel: ringkasan nilai; detail jawaban | Baseline §5.12 |
| D-21 | Di luar MVP: akun siswa, QR/absensi, kalender pelajaran, timer per siswa, push siswa, jaminan blokir semua aplikasi, penilaian esai AI | Baseline §7 |
| D-22 | Deteksi perpindahan aplikasi adalah upaya terbatas, bukan jaminan atau bukti pasti | Baseline §5.11 |
| D-23 | Perubahan skema lewat migration; seed dev terpisah | Baseline §17 |
| D-24 | ID stabil; nama/indeks/urutan bukan PK | Baseline §15 |
| D-25 | Arah desain Linear/Stripe (web), Khan Academy (Android), anti-template | Baseline §21–22 |
| D-26 | Target 2 bulan dan biaya Rp0 adalah sasaran yang divalidasi, bukan jaminan | Baseline §2 |
| D-27 | Tahap saat ini hanya dokumentasi dan eksplorasi Tahap 2: tanpa implementasi UI, endpoint, migration, atau kode aplikasi | Instruksi pemilik |

### A.2 Keputusan pemilik yang telah disetujui (`2026-10-17`)

| ID | Keputusan | Menyelesaikan | Catatan / Detail yang masih terbuka |
|---|---|---|---|
| D-28 | Satu jam penguncian global yang dapat dikonfigurasi; pukul `16.00 WITA` dipakai hanya sebagai contoh visual sementara; jangan hardcode ke UI | OQ-01 (mekanisme) | **Nilai default jam sekolah yang belum dikonfirmasi tetap ditandai `[TERBUKA]` (`OQ-01`)** |
| D-29 | Zona waktu sekolah di Bima adalah **`Asia/Makassar` (WITA)** dan disimpan di profil sekolah (`SchoolProfile`); timestamp teknis disimpan dalam UTC | OQ-02 | Selesai sepenuhnya |
| D-30 | Akses ujian dikelola per kelas melalui `ExamClassAccess` | OQ-03 | Diperjelas oleh `D-39` (`OQ-32`) |
| D-31 | Akses ujian baru ditolak bila server tidak dapat memvalidasi; jawaban lokal siswa yang sedang mengerjakan dipertahankan | OQ-04 | Selesai sepenuhnya |
| D-32 | Admin mengelola konfigurasi, pembukaan akses operasional, dan penguncian global; guru menyusun soal dan membuat wadah ujian | OQ-06 | Diperjelas oleh `D-40` (`OQ-30`) |
| D-33 | Jawaban terlambat tidak dibuang; disimpan dan ditandai terlambat; kelayakan masuk penilaian mengikuti kebijakan persetujuan | OQ-08 | Selesai sepenuhnya |
| D-34 | Jawaban setelah `COMPLETED` disimpan untuk ditinjau; perubahan status `COMPLETED` hanya lewat tindakan khusus admin yang diaudit | OQ-09 | Selesai sepenuhnya |
| D-35 | Pengecualian jawaban terlambat diajukan **per `ExamAttempt`** oleh guru dan diputuskan admin dengan alasan serta `AuditLog` (`AnswerExceptionRequest`). Jawaban terlambat tetap disimpan; keputusan menentukan apakah percobaan dapat diproses lebih lanjut sesuai kebijakan yang disetujui | OQ-10, R-12 | **[SUPERSEDED sebagian oleh D-50 & D-63]:** Pelestarian data jawaban terlambat tetap berlaku (`D-33`), namun wewenang akademik penilaian murni milik Guru tanpa permohonan izin ke Admin. Mekanisme pengajuan izin ke Admin (`AnswerExceptionRequest`) dinyatakan superseded oleh `D-63`. |
| D-36 | Input nama siswa diketik siswa dan dicocokkan dengan roster `Student` yang dikelola admin (tidak membuat record siswa otomatis dari ketikan bebas); nama bukan autentikasi kuat | OQ-14, OQ-31 | Diperjelas oleh `D-41` (`OQ-31`) |
| D-37 | `SchoolProfile` dan `ExamClassAccess` disetujui; `FileAsset` ditunda untuk MVP, dengan referensi berkas dan kontrol akses tetap didokumentasikan | R-09 | Selesai sepenuhnya |
| D-38 | Gunakan **EduExam** sebagai nama produk sementara untuk eksplorasi visual; nilai awal `schoolName` = **SDIT Al-Farih** (`appName` dan `schoolName` terpisah). Pemeriksaan merek resmi DJKI menjadi pekerjaan terpisah; jika ada konflik relevan, evaluasi **EdUji** | OQ-29 (untuk Tahap 2) | **Pemeriksaan resmi DJKI tetap tercatat sebagai pekerjaan terpisah yang belum selesai** |
| D-39 | Status operasional utama berada pada `ExamClassAccess` (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`). `Exam` menyimpan metadata dan konfigurasi ujian. Aturan penguncian operasional global dievaluasi secara terpisah bersama akses kelas dan izin remedial | OQ-32 | Selesai sepenuhnya |
| D-40 | Guru dapat membuat wadah ujian berisi judul, mata pelajaran, kelas target, dan soal. Membuat wadah tidak otomatis membuka akses kepada siswa (`ExamClassAccess` berstatus `NOT_OPEN`). Admin mengendalikan pembukaan akses operasional. Hak edit dan pengelolaan status mengikuti izin per peran | OQ-30 | Batas edit saat ujian sedang berjalan/selesai dicatat bersama `OQ-12` |
| D-41 | Cocokkan nama ketikan siswa dengan roster `Student` yang dikelola admin; jangan membuat record siswa otomatis dari ketikan bebas; tangani nama ganda, salah ketik, dan kegagalan pencocokan secara jelas | OQ-31 | Diperjelas lebih lanjut oleh `D-45` (telah difinalisasi secara permanen oleh `D-58`) |
| D-42 | Dasar remedial: 1 izin untuk 1 siswa, 1 ujian, dan 1 percobaan tambahan (`RemedialGrant`). Izin di luar jam operasional nonaktif secara default; izin dapat dicabut sebelum digunakan. Form menyediakan opsi masa berlaku **sampai akhir hari sekolah** atau **tanggal/jam kedaluwarsa yang dipilih** | OQ-11, R-15 | Nilai default jam sekolah mengacu pada `OQ-01` (`[TERBUKA]`) |
| D-43 | Jam penguncian mencegah ujian baru dimulai tetapi **tidak otomatis memutus percobaan yang sedang berlangsung (`IN_PROGRESS`)**. Admin tetap bisa menutup ujian secara manual (`ACCESS_CLOSED`/`COMPLETED`). Jangan menghapus jawaban lokal | OQ-05, R-14 | Selesai sepenuhnya |
| D-44 | Pemisahan tegas modul Sitemap Admin/Guru: (1) pemantauan pengerjaan ujian, (2) penilaian & pengecualian, (3) pengelolaan remedial, (4) data master, (5) pengaturan operasional & profil sekolah, serta (6) audit log & peristiwa keamanan. Label **"Pemantauan & Kehadiran" dihapus/diganti** menjadi **"Pemantauan Pengerjaan Ujian"** karena sistem tidak menambahkan fitur absensi tersendiri di luar baseline | Penyempurnaan Tahap 2 | Selesai sepenuhnya |
| D-45 | Pada alur identitas siswa, sistem **dilarang memilih identitas secara diam-diam** saat terjadi nama ganda pada kelas yang sama, dan **dilarang menambahkan login, kata sandi, QR code, atau nomor absensi siswa**. UI wajib menyediakan tampilan eksplisit untuk 3 kondisi: nama tidak ditemukan/salah ketik, nama ganda di kelas yang sama, dan percobaan sudah digunakan | OQ-14, OQ-31 | Mekanisme spesifik penyelesaian nama ganda pada roster kelas yang sama (tanpa langsung mewajibkan `full_name` unik sebagai keputusan final) tetap `[TERBUKA]` pada `OQ-31` |
| D-46 | Evaluasi akses ujian selalu memeriksa kombinasi 4 variabel: `ExamClassAccess`, `OperationalSession`, `RemedialGrant`, dan `ExamAttempt`. **Status `ExamClassAccess = OPEN` saja tidak cukup** untuk mengizinkan siswa memulai ujian | OQ-03, OQ-11, OQ-32 | Selesai sepenuhnya |
| D-47 | Pertahankan seluruh kebutuhan baseline (`PROJECT_BASELINE.md` §3.3, §5.8, §10) terkait nilai sementara otomatis (`provisional_score`), pemeriksaan jawaban (`NEEDS_REVIEW` & Esai), nilai akhir (`final_score`), dan publikasi hasil. **Nilai sementara dan nilai akhir dilarang dianggap sama.** Hasil di aplikasi Android hanya tampil sesuai status ketersediaan/publikasi resmi dari server | OQ-18, OQ-12 | Kewenangan siapa yang memublikasikan hasil (Guru vs Admin) serta apakah nilai sementara otomatis boleh dipublikasikan sebelum pemeriksaan manual selesai tetap `[TERBUKA]` pada `OQ-18` & `OQ-12` |
| D-48 | **Design System dan Label Status disetujui sebagai spesifikasi awal untuk Tahap 3 (`[DITETAPKAN SEBAGAI SPESIFIKASI AWAL TAHAP 3]`), bukan persetujuan final seluruh UI.** Gunakan arah visual *Quiet Operational Precision* untuk website Admin/Guru dan *Calm & Friendly Learning Space* untuk Android siswa; palet warna, tipografi, ukuran komponen, dan hierarki tombol menjadi baseline desain awal. Pertahankan label status Bahasa Indonesia konsisten untuk `ExamClassAccess`: **Belum Dibuka**, **Sedang Dibuka**, **Akses Ditutup**, dan **Selesai**. Pisahkan secara tegas status koneksi & sinkronisasi (`LOCAL_ONLY`, `SYNCING`, `SYNCED`, `SYNC_FAILED`) dari status ujian (`ExamClassAccess`)—jangan menggabungkan status yang berbeda hanya karena warnanya sama. **Jangan mengklaim kontras WCAG telah terverifikasi tanpa pengujian aktual.** Detail UI masih dapat direvisi selama prototipe tanpa mengubah kebutuhan fungsional baseline | OQ-21, R-16 | Disetujui sebagai baseline desain awal Tahap 3; pengujian kontras aktual dan revisi detail UI dilakukan saat prototipe/implementasi |

### A.3 Keputusan Revisi Prototipe Stage 3 (UI/UX & Simulasi)

| ID | Keputusan | Sumber | Catatan / Batasan |
|---|---|---|---|
| D-49 | Pada prototipe Stage 3, input identitas siswa di Android menggunakan pengetikan nama bebas tanpa penolakan daftar roster siswa (`Student`). Setiap percobaan menghasilkan `attemptId` unik (`att-...`), sehingga siswa dengan nama sama memiliki percobaan terpisah dan tidak saling menimpa. | Instruksi Revisi Stage 3 Pemilik Proyek | **Khusus Prototipe Stage 3.** Kebutuhan ini menyimpang dari baseline lama (`D-36`, `D-41`, `D-45`) demi mempermudah uji coba langsung tanpa beban sinkronisasi roster. Dokumen `PROJECT_BASELINE.md` tidak diubah; keputusan skema permanen untuk backend produksi akan difinalisasi pada Stage 4/5. |

### A.4 Keputusan Pre-Stage 4 (Audit, Penyelarasan, & Cetak Biru Teknis Stage 4)

| ID | Keputusan | Sumber | Catatan / Batasan |
|---|---|---|---|
| D-50 | **Wewenang Penilaian & Koreksi Nilai Murni Milik Guru:** Hanya guru yang berwenang membuat soal, menyiapkan ujian, memeriksa jawaban, mengoreksi nilai, dan menetapkan nilai akhir. Admin dilarang menyunting nilai akademik. Seluruh jawaban terlambat tidak pernah dihapus dan disimpan dengan *timestamp* serta penanda `arrival_status = 'LATE'` (`D-33`). Penanganan teknis pengiriman terlambat (apakah otomatis ditolak sistem atau diserahkan ke diskresi penilaian guru) disajikan sebagai `[REKOMENDASI TEKNIS STAGE 4]`, bukan keputusan pemilik. | Arahan Pre-Stage 4 §2.A & Audit Owner | **[DIKUATKAN & DIFINALISASI OLEH D-63]:** Selesai sepenuhnya. Wewenang akademik penilaian berada 100% pada Guru. Kebijakan teknis keterlambatan telah difinalisasi pada `D-63`: nilai sementara otomatis tetap dihitung, esai menunggu guru, dan wewenang penilaian murni milik Guru tanpa permohonan izin ke Admin. |
| D-51 | **Pengelolaan Siswa & Kenaikan Kelas Sederhana:** Dikelola 100% via web Admin (bukan terminal DB). Admin dapat menambah siswa, menghapus siswa, mengubah penempatan kelas, menambah kelas, dan **menyalin daftar nama siswa antar-kelas (misal 5A ke 6A)** agar kenaikan kelas mudah tanpa sistem promosi otomatis yang rumit. Jika siswa dihapus, data dan riwayat ujiannya **ikut dihapus secara konsisten (`ON DELETE CASCADE`)** tanpa menyisakan data yatim. | Arahan Pre-Stage 4 §2.B | **[DIREVISI SEBAGIAN OLEH D-62]:** Aturan awal menetapkan `ON DELETE CASCADE` tanpa syarat; telah direvisi secara formal oleh pemilik produk pada `D-62` menjadi kebijakan penghapusan bersyarat (hard delete jika belum ada riwayat ujian, soft delete/deaktivasi jika sudah ada riwayat ujian agar arsip akademik tidak hilang). |
| D-52 | **Penanganan Guru Dinonaktifkan:** Jika guru dinonaktifkan, Admin tetap dapat melihat riwayat ujian dan penilaian guru tersebut. Admin memiliki opsi untuk **mengarsipkan atau menghapus** riwayat terkait. | Arahan Pre-Stage 4 §2.C | Selesai sepenuhnya. |
| D-53 | **Siklus Hidup Ujian oleh Guru (Arsip vs Hapus Permanen):** Guru memiliki opsi untuk **Mengarsipkan** (disembunyikan dari daftar aktif, nilai tetap tersimpan) atau **Menghapus Permanen** ujian yang sudah digunakan. Pengarsipan dilarang disamakan dengan penghapusan permanen. | Arahan Pre-Stage 4 §2.D | Selesai sepenuhnya. |
| D-54 | **Visibilitas Nilai Sementara kepada Siswa:** Siswa diizinkan melihat nilai sementara sebelum semua jawaban selesai diperiksa guru, dengan tampilan jelas: (a) Nilai sementara otomatis, (b) Jumlah soal yang belum diperiksa guru, dan (c) Keterangan bahwa nilai masih dapat berubah setelah pemeriksaan selesai. Hak ini berstatus FINAL. Mekanisme teknis penayangan (langsung post-submit vs tombol publikasi/visibilitas guru) merupakan opsi rancangan teknis Stage 4. Nilai akhir ditetapkan oleh guru setelah pemeriksaan selesai. | Arahan Pre-Stage 4 §2.E & Audit Owner | Selesai sepenuhnya (menyelesaikan `OQ-18` & `OQ-12`). |
| D-55 | **Profil Sekolah & Identitas Produk:** Nama sekolah dikunci permanen **`SDIT Al-Farih`** (tidak perlu diubah Admin). Pengaturan zona waktu (`Asia/Makassar`) dikelola Admin. Sediakan slot logo sekolah. Identitas produk `EduExam` wajib dibedakan dari identitas sekolah. | Arahan Pre-Stage 4 §2.F | **[DIPERBARUI OLEH D-61]:** Bagian nama produk dibakukan menjadi **EdUji** dan dikunci sistem (`appName`), sedangkan bagian nama sekolah (`schoolName`) diperbarui menjadi dapat disunting oleh Admin dengan nilai awal `SDIT Al-Farih` (`D-61`). Selesai sepenuhnya (menyelesaikan `OQ-13`). |
| D-56 | **Persetujuan Baseline Prototipe Stage 3:** Desain visual Stage 3 disetujui sebagai baseline awal (tidak dibangun ulang dari nol). Pisahkan komponen UI, styling, dan design tokens dari business logic & integrasi API agar penyesuaian visual lanjutan tetap mudah. | Arahan Pre-Stage 4 §2.G | Selesai sepenuhnya. |
| D-57 | **Pemisahan Workstation Dev vs Server Produksi & Portabilitas Deployment:** Laptop ThinkPad T480 hanyalah komputer kerja sementara (development workstation) untuk penulisan kode, prototype, dan pengujian. ThinkPad BUKAN server produksi. Spesifikasi server produksi belum ditentukan. Target 300 pengguna bersamaan adalah tolak ukur pengujian beban (k6 benchmark). Portabilitas Zero-Rebuild menjamin tidak ada penulisan ulang kode saat berpindah server. Akun produksi tanpa password bawaan (inisialisasi via `npm run init-admin`). Perintah backup & restore PostgreSQL presisi: custom format (`-Fc`) dengan `pg_restore`, atau plain SQL kompresi (`.sql.gz`) dengan `psql`. | Arahan Pre-Stage 4 §6.H & Audit Owner | Selesai sepenuhnya (mempersempit `OQ-19`, `OQ-20`). |
| D-58 | **SATU ID Permanen Siswa SD Tanpa Akun Mandiri:** Siswa SD tidak memiliki akun mandiri (tanpa username/password). Admin mengelola nama, kelas, dan SATU ID permanen (`student_id VARCHAR(50) UNIQUE NOT NULL`). Siswa tidak membuat ID sendiri dan tidak ada dua ID yang membingungkan siswa (`student_code` vs ID lain). Alur Android: Siswa pilih Kelas $\rightarrow$ Siswa pilih Nama $\rightarrow$ Siswa masukkan SATU ID permanen untuk verifikasi. Backend memverifikasi tuple `(class_id, student_id, full_name)`. Siswa bernama sama di kelas yang sama dibedakan semata-mata oleh 1 ID permanen ini (tidak ada constraint unik nama per kelas). | Keputusan Produksi Owner Pre-Stage 4 | Selesai sepenuhnya (menyelesaikan `OQ-14`, `OQ-23`, `OQ-31`). |
| D-59 | **Mekanisme Prioritas Override Manual Admin & Proteksi Status COMPLETED:** Override manual Admin pada akses ujian (ExamClassAccess) disimpan persisten (is_manual_override = TRUE, manual_override_status = 'LOCKED_CLOSED' | 'FORCE_OPEN'). Scheduler latar belakang (uto_open_at/uto_close_at) secara ketat mengecualikan record override (WHERE is_manual_override = FALSE AND access_status != 'COMPLETED') sehingga scheduler tidak dapat membuka kembali ujian yang sengaja ditutup Admin atau membatalkan keputusan manual lainnya. Admin dapat membatalkan override secara eksplisit melalui aksi *Reset Override / Ikuti Jadwal Otomatis*. Status COMPLETED adalah status terminal dan terlindungi mutlak dari perubahan otomatis oleh scheduler. | Klarifikasi Pre-Stage 4 | Selesai sepenuhnya. |
| D-60 | **Keamanan Protokol API Android (HTTP Dev vs HTTPS Internet) & Keamanan LAN Sekolah:** Cleartext HTTP di Android hanya diizinkan untuk keperluan development lokal (emulator 10.0.2.2, localhost) atau pengujian LAN tertutup via
etwork_security_config.xml. Untuk lingkungan produksi yang diakses melalui internet (Cloudflare Tunnel, VPS, WAN), **wajib mutlak menggunakan HTTPS (TLS 1.2+)** (cleartextTrafficPermitted="false"). Untuk deployment LAN lokal sekolah: wajib mengaktifkan *AP Client Isolation* (mencegah sniffing/ARP poisoning antarsiswa), SSID & VLAN ujian terisolasi, serta firewall server yang memblokir akses ke port PostgreSQL (5432) dan SSH (22) dari subnet siswa. | Klarifikasi Pre-Stage 4 | Selesai sepenuhnya. |

### A.5 Keputusan Penyelarasan Menuju Stage 4.0 (Penyelesaian Ambigu & Sinkronisasi Final)

| ID | Keputusan | Sumber | Catatan / Batasan |
|---|---|---|---|
| D-61 | **Standarisasi Penulisan Nama Produk EdUji, Pemisahan Hak Milik Aplikasi, dan Redesain Menu Pengaturan W20:** Penulisan resmi identitas produk/aplikasi dibakukan menjadi **EdUji** (huruf E dan U kapital). `appName` (EdUji) adalah hak milik pembuat aplikasi (konfigurasi internal sistem), BUKAN bidang wewenang Admin sekolah, sehingga input konfigurasi dan label `appName` (#sap) dihapus sepenuhnya dari halaman W20 (/settings). Form Profil Sekolah difokuskan murni pada wewenang Admin: `schoolName` (input teks yang dapat disunting oleh Admin dengan nilai awal `SDIT Al-Farih`), `timezone` (pilihan zona waktu), logo sekolah, dan tombol simpan profil. Tata letak kartu Sesi Operasional dipisahkan secara visual dan fungsional antara Pengaturan Jam Penguncian Otomatis (lockTime) dan Tindakan Manual Sesi Operasional (Tutup Sesi untuk Seluruh Kelas / Buka Kembali Sesi). Seluruh tata letak W20 dirapikan responsif tanpa overflow horizontal untuk perangkat HP (<640px), tablet, dan PC. | Keputusan Resmi Pemilik & Standarisasi UI/UX | Selesai sepenuhnya. |
| D-62 | **Kebijakan Penghapusan Siswa Bersyarat (Revisi Formal D-51):** Wewenang pengelolaan data siswa tetap 100% berada pada Admin via web Admin (menambah, mengubah, menonaktifkan, menghapus siswa, serta menyalin roster antar-kelas). Kebijakan penghapusan siswa direvisi dari hard delete cascade tanpa syarat menjadi **kebijakan penghapusan bersyarat**: (1) Jika siswa **belum memiliki riwayat ujian, nilai, maupun relasi RemedialGrant** yang terhubung, Admin diizinkan menghapusnya secara permanen (`hard delete`); (2) Jika siswa **sudah memiliki riwayat ujian, nilai, atau relasi RemedialGrant (aktif, kedaluwarsa, atau riwayat)**, tindakan penghapusan dari daftar siswa aktif **wajib menggunakan soft delete / penonaktifan** (`is_active = FALSE`, `deactivated_at`); (3) Siswa yang dinonaktifkan **tidak muncul dalam roster siswa aktif** dan **tidak dapat digunakan untuk memulai ujian baru**; (4) Riwayat ujian, lembar jawaban, nilai, relasi remedial, dan arsip akademik siswa tersebut **tetap tersimpan secara persisten** dan dapat diakses sesuai hak akses Admin/Guru tanpa merusak relasi dan laporan ujian terdahulu. | Keputusan Resmi Pemilik Pre-Stage 4 (Penyelarasan Audit §2) | Selesai sepenuhnya. Merevisi klausul `ON DELETE CASCADE` tanpa syarat pada `D-51`. Evaluasi foreign key dan strategi retensi data per tabel berelasi dilakukan saat perancangan skema database Stage 4. |
| D-63 | **Penanganan Jawaban Terlambat (`LATE`) & Otoritas Penilaian Murni Guru (Pencabutan `AnswerExceptionRequest`):** Seluruh lembar jawaban siswa yang tiba di server tetap disimpan secara persisten (tidak otomatis dihapus), termasuk kiriman terlambat, setelah melalui validasi keamanan backend (identitas siswa, integritas payload, konteks percobaan). Jawaban terlambat diberi penanda `arrival_status = 'LATE'` dan timestamp penerimaan server (`received_at`) (`D-33`). Butir soal yang dapat dinilai otomatis **tetap dihitung untuk menghasilkan nilai sementara (`provisional_score`)**, sedangkan butir esai tetap menunggu pemeriksaan manual Guru. **Guru memegang kewenangan akademik penuh** untuk menentukan apakah jawaban terlambat diperhitungkan, disesuaikan, atau diberi nilai 0 sesuai kebijakan ujian dan situasi siswa. Admin **dilarang menentukan atau mengubah nilai akademik siswa** (`D-50`). Tiga domain dipisahkan secara tegas: penerimaan teknis jawaban (server), penilaian akademik (Guru), dan pengelolaan akses sesi (Admin). Mekanisme lama pengajuan izin penilaian jawaban terlambat kepada Admin (`AnswerExceptionRequest` / `OQ-10` / `R-12`) dinyatakan **superseded** dan ditiadakan dari sistem. | Keputusan Resmi Pemilik Pre-Stage 4 (Penyelarasan Audit §1) | Selesai sepenuhnya. Menutup `OQ-10` dengan status `[DISETUJUI]`. Menegaskan independensi akademik Guru atas skor siswa. |
| D-64 | **Aturan Normalisasi Jawaban Singkat & Multi-Kunci Alternatif Guru (Penyelesaian `OQ-15`):** Penilaian otomatis butir soal jawaban singkat (`SHORT_ANSWER`) menggunakan perbandingan string setelah normalisasi: (1) Menghapus spasi di awal dan di akhir teks (`trim`); (2) Membandingkan tanpa membedakan huruf besar dan huruf kecil (`case-insensitive` / `toLowerCase()`); (3) Tanda baca (seperti koma, titik) **tidak dihapus otomatis** (misalnya `3,5` tidak disamakan dengan `35`); (4) Guru dapat memasukkan **lebih dari satu alternatif jawaban benar (multi-key)** dalam konfigurasi kunci jawaban soal (misalnya kunci utama `3` dengan alternatif `tiga`, atau kunci `Kucing` cocok dengan `kucing` maupun ` kucing `); (5) Tanpa AI semantik untuk penilaian jawaban singkat pada cakupan MVP. | Keputusan Resmi Pemilik Pre-Stage 4 (Penyelarasan Audit §3) | Selesai sepenuhnya. Menutup `OQ-15` dengan status `[DISETUJUI]`. Menjadi acuan spesifikasi kontrak API dan logika scoring backend Stage 4. |

## B. Rekomendasi yang belum dikunci final (`[REKOMENDASI]`)

| ID | Rekomendasi | Status | Sumber / Catatan |
|---|---|---|---|



| R-01 | Struktur monorepo (`apps/web`, `apps/android`, `services/api`, `packages/contracts`, `database/`, `docs/`) | REKOMENDASI | Baseline §13 |
| R-03 | UUID untuk ID (`OQ-23`); OpenAPI untuk dokumentasi API | REKOMENDASI | Baseline §15–16 |
| R-04 | Kode string teknis status akses kelas `NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED` di kontrak API (label UI Bahasa Indonesia: *Belum Dibuka*, *Sedang Dibuka*, *Akses Ditutup*, *Selesai* telah ditetapkan di `D-48`) | REKOMENDASI | Baseline §5.4; konsep ditetapkan di `D-39`, label UI di `D-48` |
| R-05 | Kode status sinkronisasi `LOCAL_ONLY`, `SYNCING`, `SYNCED`, `SYNC_FAILED` (wajib terpisah dari status ujian sesuai `D-48`) | REKOMENDASI | Baseline §5.6 |
| R-06 | Nama kode enum internal lain (state percobaan, review jawaban, status keputusan pengecualian, mode kedaluwarsa remedial) ditetapkan di kontrak | REKOMENDASI | Dokumentasi |
| R-07 | Alur login: sandi sementara, ganti saat login pertama, reset oleh admin, idle timeout **10 jam**, batas absolut **7 hari**, sesi dicabut saat akun dinonaktifkan/sandi direset | REKOMENDASI | Diajukan pemilik (`OQ-07`); angka 10 jam & 7 hari menunggu konfirmasi final |
| R-08 | Notifikasi: polling ±20 detik saat website terbuka; refresh saat pusat dibuka | REKOMENDASI | Baseline §5.10 |
| R-10 | Mekanisme teknis sinkronisasi: kunci idempotensi dari klien, waktu terima server, respons per jawaban, antrean persisten | REKOMENDASI | ARCHITECTURE §7.2 |
| R-13 | Stack: Next.js, Node.js/Express, PostgreSQL, Android Kotlin/Jetpack Compose, penyimpanan lokal Room/SQLite. **Hosting tetap terbuka** sampai kebutuhan dan hasil uji beban dievaluasi | REKOMENDASI | Diajukan pemilik (`OQ-19`) |

*(Catatan: `R-02` telah digabung ke `R-13`; `R-09`, `R-11`, `R-12`, `R-14`, `R-15`, dan `R-16` telah disetujui/ditetapkan dan dipindahkan ke Bagian A.2 sebagai `D-35`, `D-37`, `D-39`, `D-42`, `D-43`, dan `D-48`).*

## C. Status pertanyaan terbuka (`OQ-01` s.d. `OQ-32`)

Legenda status:
- `[DISETUJUI]` — Keputusan telah ditetapkan oleh pemilik.
- `[DITETAPKAN SEBAGAI SPESIFIKASI AWAL TAHAP 3]` — Disetujui sebagai baseline awal untuk prototipe Tahap 3; detail UI masih dapat direvisi selama prototipe tanpa mengubah kebutuhan fungsional baseline.
- `[SEBAGIAN — DETAIL KEBIJAKAN / NILAI DEFAULT TERBUKA]` — Prinsip baseline & aturan pengaman utama sudah ditetapkan, tetapi nilai konfigurasi atau detail kebijakan spesifik masih terbuka (`[TERBUKA]`).
- `[REKOMENDASI]` — Usulan sudah ada, menunggu penguncian final sebelum implementasi terkait.
- `[TERBUKA]` — Belum diputuskan.

| ID | Topik | Status | Catatan |
|---|---|---|---|
| OQ-01 | Jam penguncian global & nilai default jam sekolah | `[DISETUJUI SECARA PRODUK]` | Admin kendalikan operasional per kelas (`ExamClassAccess.auto_open_at`/`auto_close_at` atau manual); tidak ada penguncian global kaku 16:00 WITA |
| OQ-02 | Zona waktu sekolah (`Asia/Makassar` di Bima) & UTC | `[DISETUJUI]` | `D-29` |
| OQ-03 | Akses ujian per kelas melalui `ExamClassAccess` | `[DISETUJUI]` | `D-30`, `D-39`, `D-46` |
| OQ-04 | Penolakan akses baru saat server gagal memvalidasi & pertahankan jawaban lokal | `[DISETUJUI]` | `D-31` |
| OQ-05 | Jam penguncian mencegah mulai baru tanpa memutus percobaan berjalan (`IN_PROGRESS`) | `[DISETUJUI]` | `D-43` (mengesahkan `R-14`) |
| OQ-06 | Pembagian kewenangan admin vs guru | `[DISETUJUI]` | `D-32`, `D-40`, `D-44` |
| OQ-07 | Detail sesi login dan angka timeout (10 jam idle, 7 hari absolut) | `[REKOMENDASI]` | `R-07`; angka timeout ditandai untuk konfirmasi sebelum Tahap 6 |
| OQ-08 | Jawaban terlambat disimpan dan ditandai terlambat | `[DISETUJUI]` | `D-33` |
| OQ-09 | Jawaban setelah `COMPLETED` disimpan; ubah `COMPLETED` via tindakan khusus admin yang diaudit | `[DISETUJUI]` | `D-34` |
| OQ-10 | Pengecualian jawaban terlambat | `[DISETUJUI]` | Jawaban terlambat disimpan persisten (`arrival_status = 'LATE'`, `D-33`); soal otomatis menghasilkan skor sementara; wewenang penilaian mutlak milik Guru (`D-50`, `D-63`). Mekanisme lama AnswerExceptionRequest ke Admin dinyatakan superseded |
| OQ-11 | Aturan remedial (1 siswa, 1 ujian, 1 percobaan tambahan, opsi akhir hari sekolah / tanggal-jam, luar jam nonaktif default, cabut sebelum dipakai) | `[DISETUJUI]` | `D-42` (mengesahkan `R-15`); nilai default jam akhir hari sekolah mengacu ke `OQ-01` |
| OQ-12 | Kewenangan koreksi nilai & publikasi hasil ujian | `[DISETUJUI]` | Wewenang penilaian, koreksi, dan publikasi 100% milik Guru (`D-50`); Admin dilarang menyunting nilai |
| OQ-13 | Profil sekolah (`SchoolProfile`) | `[DISETUJUI]` | `appName` dibakukan EdUji (konfigurasi internal sistem, `D-61`); `schoolName` dapat disunting Admin dengan nilai awal `SDIT Al-Farih` (`D-61` memperbarui `D-55`); zona waktu dikelola Admin, slot logo disediakan |
| OQ-14 | Identitas siswa tanpa akun | `[DISETUJUI]` | Siswa diverifikasi via SATU ID permanen (`student_id`) pada tuple `(class_id, student_id, full_name)` (`D-58`) |
| OQ-15 | Aturan normalisasi dan toleransi variasi ketikan pada penilaian jawaban singkat (serta pencocokan nama) | `[DISETUJUI]` | Normalisasi trim spasi awal/akhir dan case-insensitive (`D-64`); tanda baca dipertahankan; multi-kunci alternatif oleh Guru; tanpa AI semantik pada MVP |
| OQ-16 | Apakah ada pembukaan ujian otomatis terjadwal (baseline hanya menetapkan penguncian otomatis) | `[TERBUKA]` | Default MVP tidak ada |
| OQ-17 | Mekanisme teknis deteksi perpindahan aplikasi di Android | `[TERBUKA]` | Kunci sebelum Tahap 7 |
| OQ-18 | Publikasi hasil ujian & penayangan nilai sementara | `[DISETUJUI]` | Hak siswa melihat nilai sementara adalah FINAL (`D-54`); penetapan nilai akhir & publikasi oleh Guru (`D-50`). Mekanisme penayangan adalah opsi teknis Stage 4 |
| OQ-19 | Stack teknologi & infrastruktur server | `[DISETUJUI]` | ThinkPad T480 = workstation dev sementara, BUKAN server produksi (`D-57`); portabilitas zero-rebuild siap ke LAN sekolah/internet |
| OQ-20 | Ambang performa (waktu respons, tingkat gagal) dan strategi backup | `[TERBUKA]` | Ditetapkan berdasarkan pengukuran uji beban |
| OQ-21 | Palet warna, tipografi, design system awal, dan label teks status Bahasa Indonesia (`Belum Dibuka`, `Sedang Dibuka`, `Akses Ditutup`, `Selesai`) | `[DITETAPKAN SEBAGAI SPESIFIKASI AWAL TAHAP 3]` | Disetujui melalui `D-48` sebagai spesifikasi awal Tahap 3 (bukan persetujuan final seluruh UI; tanpa klaim kontras WCAG terverifikasi sebelum uji aktual; pisahkan status koneksi/sinkronisasi dari status ujian) |
| OQ-22 | Kebijakan retensi data siswa, jawaban, dan log | `[TERBUKA]` | Kunci sebelum deployment |
| OQ-23 | Jenis ID final | `[DISETUJUI]` | UUID untuk primary key internal DB; VARCHAR(50) untuk SATU ID permanen siswa (`student_id`) (`D-58`, `R-03`) |
| OQ-24 | Aturan penghapusan / arsip entitas master | `[DISETUJUI]` | Hapus siswa bersyarat: hard delete jika belum ada riwayat, soft delete/deaktivasi jika sudah ada riwayat ujian (`D-62` merevisi `D-51`); guru mengarsipkan atau menghapus ujian (`D-53`); riwayat guru nonaktif dikelola Admin (`D-52`) |
| OQ-25 | Versi/snapshot soal setelah dipakai ujian; riwayat perubahan jawaban sebelum kirim | `[TERBUKA]` | Kunci sebelum Tahap 4 |
| OQ-26 | Pembuatan `docs/DEPLOYMENT.md` | `[TERBUKA]` | Dibuat setelah hosting (`OQ-19`) diputuskan |
| OQ-27 | Mekanisme perlindungan endpoint siswa tanpa akun (pembatasan laju, token klien/sesi percobaan) | `[TERBUKA]` | Kunci sebelum Tahap 4/6 |
| OQ-28 | Gaya pagination dan filter API | `[TERBUKA]` | Kunci sebelum Tahap 4 (kontrak API) |
| OQ-29 | Nama produk resmi **EdUji** (sebelumnya nama sementara **EduExam**) & pemeriksaan merek resmi DJKI | `[DISETUJUI SECARA PRODUK]` | Nama produk dibakukan menjadi **EdUji** (`D-61`); `appName` terpisah dari `schoolName`; **pemeriksaan merek resmi DJKI tetap pekerjaan terpisah yang belum selesai** |
| OQ-30 | Guru membuat wadah ujian (status awal kelas `NOT_OPEN`); admin membuka akses operasional | `[DISETUJUI]` | `D-40` |
| OQ-31 | Penyelesaian nama ganda pada kelas yang sama | `[DISETUJUI]` | Dibedakan secara deterministik semata-mata oleh SATU ID permanen siswa (`student_id`) tanpa constraint unik nama per kelas (`D-58`) |
| OQ-32 | Status operasional utama pada `ExamClassAccess`; evaluasi akses bersama `OperationalSession`, `RemedialGrant`, & `ExamAttempt` | `[DISETUJUI]` | `D-39`, `D-46` |

## D. Konflik dan ambiguitas yang telah diselesaikan / dicatat

| ID | Temuan | Penanganan |
|---|---|---|
| I-01 | Baseline menyebut "Sistem Ujian Digital Sekolah"; draf awal memakai RuangUji; kini **EduExam** ditetapkan sebagai nama sementara eksplorasi visual | Seluruh dokumen memakai EduExam dengan catatan DJKI (`D-38`); baseline asli tidak diubah |
| I-02 | Pembagian pembuatan ujian vs pembukaan akses antara admin dan guru | Diselesaikan di `D-40` (`OQ-30`): guru dapat membuat wadah ujian (`NOT_OPEN`), admin membuka akses operasional (`ExamClassAccess`) |
| I-03 | Potensi duplikasi status antara `Exam` dan `ExamClassAccess` | Diselesaikan di `D-39` (`OQ-32`): status operasional utama berada pada `ExamClassAccess`; `Exam` menyimpan metadata dan konfigurasi |
| I-04 | Baseline 8.4 menyebut cakupan kelas saat mengatur jam penguncian | Diselesaikan di `D-28` & `D-39`: jam penguncian bersifat global di `OperationalSession`, sedangkan akses per kelas diatur di `ExamClassAccess` |
| I-05 | Perilaku jam penguncian terhadap siswa yang sedang mengerjakan | Diselesaikan di `D-43` (`OQ-05/R-14`): mencegah mulai baru, tidak otomatis memutus percobaan yang sedang berlangsung |
| I-06 | Ketikan nama bebas vs kebutuhan identitas unik untuk percobaan & remedial serta risiko nama ganda di kelas yang sama | Prinsip pengaman ditetapkan di `D-41` & `D-45` (`OQ-31`): ketikan nama dicocokkan ke roster `Student` Admin; dilarang membuat record otomatis, dilarang memilih identitas secara diam-diam, dan dilarang menambah login/sandi/QR/nomor absen. Mekanisme spesifik penyelesaian nama ganda pada roster tetap dicatat sebagai `[TERBUKA]` (`OQ-31`) tanpa mengunci aturan `full_name` wajib unik secara sepihak |
| I-07 | Pencatatan pengecualian jawaban terlambat dan pelestarian jawaban | Diselesaikan di `D-35` (`OQ-10/R-12`): diajukan per `ExamAttempt` (`AnswerExceptionRequest`) dan diputuskan admin dengan alasan & audit log; jawaban tetap disimpan |
| I-08 | Penundaan `FileAsset` pada MVP | Diselesaikan di `D-37` (`R-09`): gunakan `Question.attachment_ref` dengan kewajiban kontrol akses berkas |
| I-09 | Status rekomendasi stack dan hosting | Dicatat di `R-13` (`OQ-19`): stack berstatus rekomendasi, hosting tetap terbuka sampai uji beban |
| I-10 | Istilah "Pemantauan & Kehadiran" pada ringkasan navigasi sebelumnya berisiko menyiratkan fitur absensi kelas tersendiri (yang berada di luar cakupan MVP pada Baseline §7), serta teks petunjuk *"sesuai absen kelas"* dapat disalahartikan sebagai nomor absensi | Diselesaikan di `D-44` & `D-45`: label diganti menjadi **"Pemantauan Pengerjaan Ujian"** (hanya memantau status `ExamAttempt` siswa pada ujian) dan petunjuk input nama diubah menjadi *"sesuai daftar siswa kelas"* tanpa nomor absensi |
| I-11 | Baseline §3.3(8), §5.8, & §10 menyebut *"Melihat konfirmasi dan skor sementara jika tersedia"* serta *"Skor otomatis dapat ditampilkan sebagai skor sementara. Nilai final tersedia setelah pemeriksaan yang diperlukan"*, namun belum menetapkan siapa yang berwenang memublikasikan hasil dan apakah skor sementara otomatis dapat dipublikasikan sebelum pemeriksaan manual selesai | Diselaraskan di `D-47` (`OQ-18` & `OQ-12`): seluruh kebutuhan baseline terkait nilai sementara otomatis (`provisional_score`), pemeriksaan jawaban (`NEEDS_REVIEW`), nilai akhir (`final_score`), dan publikasi hasil dipertahankan sepenuhnya (nilai sementara ≠ nilai akhir). Kewenangan peran yang memublikasikan hasil serta kebijakan publikasi nilai sementara dicatat secara jujur sebagai `[TERBUKA]` (`OQ-18`, `OQ-12`) |

## E. Analisis Dampak Keputusan Terbuka Utama & Status Kesiapan Tahap 3

### 1. Publikasi Hasil Ujian & Aturan Nilai Sementara (`OQ-18` & `OQ-12` — `[TERBUKA]`)
Berdasarkan pemeriksaan `PROJECT_BASELINE.md` (§3.3 butir 8, §5.8, §10), baseline telah menetapkan adanya **nilai sementara otomatis (`provisional_score`)**, **pemeriksaan jawaban (`NEEDS_REVIEW` & Esai)**, **nilai akhir (`final_score`)**, serta **publikasi hasil**, namun **belum menetapkan**:
1. **Siapa yang berwenang memublikasikan hasil ujian** (apakah Guru pengampu mata pelajaran, Admin sekolah, atau keduanya).
2. **Apakah nilai sementara otomatis (`provisional_score`) boleh dipublikasikan/ditampilkan kepada siswa sebelum seluruh jawaban `NEEDS_REVIEW`/Esai selesai diperiksa**, atau apakah publikasi hanya dilakukan satu kali setelah `final_score` terkunci.

**Dampak terhadap komponen sistem:**
- **UI Website Admin/Guru & Android Siswa:**
  - *Website:* Menentukan pada peran mana tombol aksi publikasi hasil ditampilkan/diaktifkan di modul Penilaian & Hasil, serta apakah terdapat opsi terpisah untuk menampilkan *Nilai Sementara Otomatis* vs *Nilai Akhir*.
  - *Android Siswa:* Layar Pasca-Kirim / Hasil Ujian wajib mampu menampilkan 3 kemungkinan state sesuai respons server tanpa menyamakan nilai sementara dengan nilai akhir: (a) hanya bukti konfirmasi pengiriman resmi (ketika skor belum dipublikasikan/tersedia), (b) `provisional_score` dengan label peringatan jelas bahwa nilai masih sementara dan menunggu pemeriksaan guru, atau (c) `final_score` setelah pemeriksaan selesai dan dipublikasikan.
- **Backend API & Kontrak Data:** Menentukan aturan otorisasi peran (RBAC) pada endpoint publikasi hasil serta logika penyaringan field `provisional_score` dan `final_score` pada respons endpoint status/hasil percobaan siswa.
- **Database (`DATA_MODEL.md`):** Menentukan apakah status publikasi disimpan pada level kelas-ujian (`ExamClassAccess`), ujian (`Exam`), atau percobaan (`ExamAttempt`), serta apakah diperlukan pencatatan waktu/aktor publikasi di `AuditLog`.

### 2. Penyelesaian Nama Ganda pada Roster Kelas yang Sama (`OQ-31` — `[TERBUKA]`)
Berdasarkan pemeriksaan `PROJECT_BASELINE.md` (§3.3, §5.9, §7), siswa masuk ke ujian dengan **memilih kelas dan mengetik nama**, sementara akun/kata sandi siswa, QR code, dan nomor absensi berada di luar cakupan MVP. Keputusan `D-41` dan `D-45` telah menetapkan bahwa sistem **mencocokkan nama ke roster `Student` Admin**, **tidak membuat siswa otomatis**, dan **tidak boleh memilih identitas secara diam-diam** ketika ada nama ganda di kelas yang sama. Namun, **mekanisme spesifik penyelesaian nama ganda tersebut belum dikunci sebagai keputusan final** (tidak langsung mewajibkan `full_name` unik di database sebagai aturan final).

**Opsi yang masih terbuka dan dampaknya:**
- **Opsi A — Pembeda nama resmi pada roster `Student` oleh Admin (mis. inisial nama belakang/orang tua atau penanda kelas/kelompok yang diketik siswa):**
  - *UI:* Form Data Master `Student` memberi peringatan saat Admin memasukkan nama yang persis sama di satu kelas dan menyarankan penambahan pembeda nama; di Android, jika siswa mengetik nama yang masih cocok dengan >1 record aktif, tampil kartu peringatan kuning *"Terdapat lebih dari satu nama yang sama di kelas ini — silakan hubungi pengawas"*.
  - *Backend & Database:* Pencocokan tetap satu langkah; database tidak memaksakan *unique constraint* kaku jika sekolah memang memiliki data kembar sebelum disunting, tetapi endpoint awal ujian menolak memulai sesi (`409 AMBIGUOUS_STUDENT_NAME`) bila hasil pencarian >1 record.
- **Opsi B — Konfirmasi/bantuan pengawas atau atribut pembeda non-kredensial yang diizinkan pemilik:**
  - *UI & Backend:* Memerlukan langkah disambiguasi tambahan di layar identitas atau di sisi pengawas sebelum `ExamAttempt` dibuat.

### 3. Status Kesiapan Memasuki Tahap 3 (Prototipe UI/UX)
- **Status: SIAP MEMASUKI TAHAP 3 (Prototipe UI/UX)** dengan batasan ketat:
  1. Gunakan spesifikasi Design System dan label status Bahasa Indonesia (**Belum Dibuka**, **Sedang Dibuka**, **Akses Ditutup**, **Selesai**) pada [UI_UX_GUIDELINES.md §12](UI_UX_GUIDELINES.md) sebagai **spesifikasi awal Tahap 3 (`D-48`)**, bukan persetujuan final yang tidak bisa direvisi.
  2. Pastikan di seluruh komponen prototipe, **status koneksi & sinkronisasi jawaban** (`LOCAL_ONLY`, `SYNCING`, `SYNCED`, `SYNC_FAILED`) **dipisahkan secara visual dan struktural dari status ujian** (`ExamClassAccess`).
  3. Jangan mencantumkan klaim bahwa kontras WCAG telah terverifikasi tanpa pengujian kontras aktual pada komponen prototipe.
  4. Untuk dua keputusan yang masih `[TERBUKA]` (`OQ-18`/`OQ-12` tentang publikasi hasil & nilai sementara, serta `OQ-31` tentang mekanisme penyelesaian nama ganda), prototipe UI menampilkan state antarmuka yang mendukung ketiganya (state konfirmasi terkirim, state nilai sementara otomatis yang dibedakan dari nilai akhir, serta state peringatan nama ganda tanpa memilih identitas diam-diam) **tanpa mengunci aturan bisnis backend/database yang belum disetujui**.

## F. Pekerjaan belum selesai
- **Pemeriksaan resmi DJKI (PDKI)** untuk **EduExam** dan, bila ditemukan konflik relevan, **EdUji** — masih menjadi pekerjaan terpisah yang belum selesai (`D-38`, `OQ-29`).
- **Pengujian aktual rasio kontras WCAG** pada komponen UI — klaim kontras saat ini baru berupa target teoretis spesifikasi awal dan belum diverifikasi dengan pengujian aktual (`D-48`).
- Tidak ada klaim kepemilikan atau pendaftaran merek atas nama pemilik proyek.

## G. Riwayat perubahan
- 2026-10-17: Dokumentasi awal dari `PROJECT_BASELINE.md` v1.0.
- 2026-10-17: Keputusan pemilik dicatat (`D-28` s.d. `D-38`); `R-07`, `R-13` s.d. `R-15` diajukan; `OQ-29` s.d. `OQ-32` ditambahkan.
- 2026-10-17: Keputusan prasyarat Tahap 2 disetujui (`D-35`, `D-38` s.d. `D-43`); Bagian E diperbarui; Sitemap dan Eksplorasi Visual Tahap 2 ditambahkan ke `UI_UX_GUIDELINES.md`.
- 2026-10-17: Penyempurnaan Tahap 2 selesai (`D-44` s.d. `D-47`); penghapusan label "Kehadiran/Absensi" (`I-10`); penyelarasan aturan publikasi hasil siswa (`I-11`); penambahan matriks evaluasi akses 4 variabel, 3 kondisi UI identitas siswa, dan usulan spesifikasi Design System (`R-16`) di `UI_UX_GUIDELINES.md` §12.
- 2026-10-17: Penyelarasan akhir Tahap 2 menuju Tahap 3 (`D-48`): Design System dan label status Bahasa Indonesia (*Belum Dibuka*, *Sedang Dibuka*, *Akses Ditutup*, *Selesai*) ditetapkan sebagai spesifikasi awal Tahap 3 (bukan persetujuan final seluruh UI); pemisahan tegas status koneksi/sinkronisasi dari status ujian; penghapusan klaim verifikasi kontras WCAG tanpa uji aktual; pencatatan kewenangan publikasi & aturan publikasi nilai sementara (`OQ-18`, `OQ-12`) serta mekanisme spesifik penyelesaian nama ganda pada roster (`OQ-31`) sebagai keputusan terbuka (`[TERBUKA]`) sesuai `PROJECT_BASELINE.md`.


- 2026-10-31: Penyelarasan Pre-Stage 4 (`D-50` s.d. `D-57`): Penetapan wewenang penilaian 100% Guru tanpa campur tangan Admin (`D-50`); pengelolaan siswa/kelas sederhana via web Admin dengan fitur salin roster dan cascade delete (`D-51`); pengarsipan/penghapusan riwayat guru nonaktif oleh Admin (`D-52`); siklus hidup ujian arsip vs hapus permanen oleh Guru (`D-53`); visibilitas nilai sementara oleh siswa (`D-54`); penguncian nama sekolah permanen SDIT Al-Farih dan zona waktu dikelola Admin (`D-55`); persetujuan baseline visual Stage 3 (`D-56`); penetapan server mandiri komputer pemilik target Rp0 beban 300 VU (`D-57`); dan pengesahan laporan audit komprehensif [docs/PRE_STAGE_4_FINAL_AUDIT_AND_PREPARATION.md](PRE_STAGE_4_FINAL_AUDIT_AND_PREPARATION.md).
- 2026-10-31: Klarifikasi Final Pre-Stage 4 (D-59 & D-60): Penetapan mekanisme prioritas override manual Admin persisten & proteksi mutlak status COMPLETED dari scheduler (D-59); penetapan kebijakan transport API Android (HTTP hanya untuk dev/LAN, HTTPS wajib produksi internet) dan mitigasi keamanan jaringan LAN sekolah (D-60).

- 2026-11-01: Standarisasi Identitas Produk & Redesain W20 (D-61): Pembakuan nama produk EdUji (E dan U kapital), pemisahan hak milik aplikasi dengan menghapus input appName dari menu Admin W20, pemberian wewenang sunting schoolName kepada Admin, serta pemisahan visual Sesi Operasional otomatis vs manual dengan tata letak responsif HP/Tablet/PC.
- 2026-11-01: Formalisasi Keputusan Pra-Stage 4 (D-62 s.d. D-64): Penetapan kebijakan penghapusan siswa bersyarat (hard delete jika tanpa riwayat ujian, soft delete/deaktivasi jika sudah memiliki riwayat ujian) merevisi D-51 (D-62); penetapan penanganan jawaban terlambat disimpan persisten dengan penilaian murni oleh Guru serta pencabutan (superseded) mekanisme AnswerExceptionRequest ke Admin (D-63, menutup OQ-10); penetapan aturan normalisasi jawaban singkat trim + case-insensitive dengan multi-kunci alternatif oleh Guru tanpa AI semantik (D-64, menutup OQ-15); serta sinkronisasi nama produk EdUji dan penyuntingan schoolName oleh Admin (D-61) di seluruh dokumen PRD, APP_FLOW, dan PROJECT_BASELINE.
