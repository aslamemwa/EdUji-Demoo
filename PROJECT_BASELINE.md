# SISTEM UJIAN DIGITAL SEKOLAH
## Product Requirements Document, App Flow, UI/UX & Engineering Standards

**Versi:** 1.0 — Draft Terintegrasi  
**Status:** Baseline pengembangan; keputusan yang belum dikunci ditandai secara eksplisit.  
**Tujuan:** Menjadi sumber acuan untuk perancangan UI/UX, pengembangan frontend, aplikasi Android, backend/API, database, pengujian, dan pemeliharaan menggunakan AI coding assistant seperti Antigravity.

---

# BAGIAN A — PRODUCT REQUIREMENTS DOCUMENT

## 1. Ringkasan Produk

Sistem Ujian Digital Sekolah merupakan platform ujian yang terdiri dari:

1. Website admin.
2. Website guru.
3. Aplikasi Android siswa.
4. Backend/API bersama.
5. Database pusat.
6. Penyimpanan berkas pendukung, seperti gambar soal.

Ketiga jenis pengguna mengakses sistem sesuai kewenangannya. Website dan aplikasi Android tidak boleh memiliki aturan bisnis yang bertentangan karena seluruh keputusan penting ditentukan oleh backend.

Produk harus mudah digunakan sekolah, andal pada jaringan yang tidak stabil, mudah dikembangkan, dan mempunyai kualitas visual yang profesional.

## 2. Tujuan dan Sasaran

- Mendigitalkan proses ujian sekolah.
- Menyediakan bank soal yang dapat digunakan kembali.
- Mendukung penilaian otomatis dan manual.
- Memberikan kontrol akses ujian kepada admin.
- Mendukung penguncian otomatis setelah jam operasional sekolah.
- Memungkinkan guru memberikan izin remedial kepada siswa tertentu.
- Meminimalkan kehilangan jawaban ketika koneksi terputus.
- Menyediakan notifikasi, pemantauan aktivitas, dan ekspor Excel.
- Menjaga konsistensi struktur kode, model data, API, dan database.
- Menyiapkan sistem agar dapat dikembangkan oleh manusia maupun AI tanpa harus memahami ulang seluruh proyek dari nol.

Target awal pengembangan sekitar dua bulan. Target biaya operasional adalah Rp0 jika layak secara teknis. Keduanya merupakan sasaran yang perlu divalidasi, bukan jaminan.

## 3. Pengguna dan Peran

### 3.1 Admin

Admin memiliki kewenangan operasional utama.

- Mengelola akun guru.
- Mengelola kelas, data siswa, dan mata pelajaran.
- Mengelola konfigurasi sesi operasional dan jam penguncian.
- Membuat atau mengelola data ujian.
- Membuka, menutup sementara, dan menyelesaikan ujian secara permanen.
- Membuka kembali akses sesuai aturan.
- Memantau hasil, aktivitas, dan peristiwa keamanan.
- Mengakses laporan dan ekspor sesuai kewenangan.

### 3.2 Guru

Guru dapat melihat semua kelas, bukan hanya kelas yang ditugaskan kepadanya.

- Mengelola bank soal.
- Membuat dan menggunakan kembali soal.
- Melihat hasil ujian dan detail jawaban.
- Memeriksa jawaban esai dan jawaban yang memerlukan pemeriksaan.
- Mengoreksi nilai sesuai kewenangan.
- Memberikan izin remedial atau ujian ulang kepada siswa tertentu.
- Memantau notifikasi dan aktivitas yang relevan.

**Aturan remedial:** guru harus dapat memilih siswa, ujian, dan izin percobaan yang relevan. Izin tidak boleh membuka akses ujian untuk seluruh siswa secara tidak sengaja.

### 3.3 Siswa

Siswa menggunakan aplikasi Android tanpa akun (tanpa username dan kata sandi), PIN, QR code, maupun nomor absensi pada MVP (`D-58`).

Alur utama (`D-58`, `D-54`):
1. Pilih kelas (tingkat kelas dan kelompok rombel).
2. Pilih nama dari daftar roster siswa kelas aktif.
3. Masukkan SATU ID permanen siswa (`student_id`) yang dikelola Admin untuk verifikasi ke server.
4. Server memverifikasi kecocokan data tuple identitas `(class_id, student_id, full_name)`. Siswa bernama sama di kelas yang sama dibedakan secara deterministik semata-mata oleh 1 ID permanen ini.
5. Masuk ke beranda siswa dan memilih ujian yang sedang dibuka/tersedia.
6. Kerjakan soal (tersimpan instan di penyimpanan lokal perangkat).
7. Sinkronkan jawaban secara otomatis ke server.
8. Kirim ujian dan terima konfirmasi resmi pengiriman dari server.
9. Melihat konfirmasi pengiriman resmi dan skor sementara otomatis bila tersedia (`D-54`), disertai penanda butir yang belum diperiksa guru dan keterangan bahwa nilai akhir ditetapkan oleh Guru setelah pemeriksaan selesai.

## 4. Data Kelas

Delapan kelompok kelas yang didukung:

- 3A, 3B
- 4A, 4B
- 5A, 5B
- 6A, 6B

Perkiraan awal sekitar 30 siswa per kelompok atau 240 siswa secara keseluruhan. Target pengujian beban adalah hingga 300 pengguna virtual bersamaan.

## 5. Modul Produk

### 5.1 Autentikasi dan sesi

Admin dan guru mempunyai akun individual.

Rekomendasi awal:
- Admin membuat akun guru dengan kata sandi sementara.
- Guru mengganti kata sandi saat login pertama.
- Reset kata sandi melalui admin.
- Sesi dapat bertahan setelah browser ditutup selama sesi masih valid.
- Logout manual tersedia.
- Rekomendasi batas tidak aktif: 10 jam.
- Rekomendasi masa hidup maksimum sesi: 7 hari.
- Sesi dicabut saat akun dinonaktifkan atau kata sandi direset.

Angka dan alur di atas masih perlu dikonfirmasi sebelum implementasi final.

Gunakan mekanisme sesi yang aman. Jangan menyimpan kata sandi atau token sensitif secara sembarangan di browser atau aplikasi.

### 5.2 Dashboard

Dashboard admin dan guru harus menampilkan data yang relevan dengan tugas masing-masing, bukan sekadar kartu statistik dekoratif.

Admin:
- Status sesi operasional.
- Ujian yang terbuka.
- Ringkasan aktivitas.
- Akses cepat ke manajemen ujian.
- Notifikasi penting.

Guru:
- Ringkasan bank soal.
- Ringkasan kelas dan hasil.
- Jawaban yang perlu diperiksa.
- Notifikasi belum dibaca.
- Akses cepat ke soal dan penilaian.

Angka statistik harus berasal dari API atau mock data yang secara eksplisit ditandai sebagai data contoh.

### 5.3 Bank soal

Jenis soal:
- Pilihan ganda.
- Benar/salah.
- Jawaban singkat.
- Esai.

Setiap soal memiliki identitas stabil dan menyimpan informasi yang dibutuhkan: pertanyaan, tipe soal, pilihan, kunci jawaban sesuai tipe, bobot nilai, lampiran opsional, serta metadata.

Guru dapat membuat soal melalui bank soal atau alur pembuatan ujian. Kedua alur harus menggunakan model data dan service yang sama, bukan membuat dua sistem soal terpisah.

Gambar disimpan melalui penyimpanan berkas. Database menyimpan referensi berkas, bukan biner gambar langsung.

### 5.4 Manajemen ujian

Status ujian:
- `NOT_OPEN`: belum dibuka.
- `OPEN`: akses sedang dibuka.
- `ACCESS_CLOSED`: akses ditutup sementara dan dapat dibuka kembali.
- `COMPLETED`: diselesaikan secara permanen.

Label di atas merupakan kandidat kode status internal. Nama dan pemetaan final harus ditetapkan dalam kontrak domain/API sebelum implementasi.

Admin dapat:
- Membuka ujian.
- Menutup akses sementara.
- Menyelesaikan ujian secara permanen.
- Membuka kembali akses sesuai aturan.
- Mengelola akses untuk satu kelas.
- Menutup sesi operasional untuk seluruh kelas.

Jadwal pelajaran sekolah tetap dikelola secara offline. Sistem tidak perlu menjadi aplikasi penjadwalan pelajaran.

### 5.5 Sesi operasional dan penguncian otomatis

Sistem harus membedakan dua konsep:

**A. Sesi operasional sekolah/kelas**

Menentukan kapan akses ujian biasa tersedia secara umum.

**B. Status ujian individual**

Menentukan apakah ujian tertentu belum dibuka, sedang terbuka, ditutup sementara, atau selesai permanen.

Aturan:
- Admin dapat membuka dan menutup ujian secara manual.
- Sistem menyediakan penguncian otomatis berdasarkan jam operasional yang dikonfigurasi, misalnya pukul 16.00 waktu lokal sekolah.
- Jam 16.00 adalah contoh awal, bukan angka final.
- Ketika sesi operasional terkunci, siswa tidak dapat memulai atau mengakses ujian biasa yang tidak mempunyai izin khusus.
- Ketika siswa membuka aplikasi setelah jam penguncian, aplikasi menampilkan kondisi tidak ada ujian yang tersedia atau sesi telah ditutup.
- Sistem tidak menggunakan timer durasi pengerjaan per siswa pada MVP.
- Penguncian operasional tidak boleh mengubah ujian menjadi `COMPLETED` secara permanen tanpa aturan yang jelas.
- Admin tetap dapat melakukan tindakan operasional yang diizinkan.
- Penguncian harus ditegakkan backend, bukan hanya dengan menyembunyikan tombol di aplikasi.

**Pengecualian remedial:**

Izin khusus yang diberikan guru dapat membuka akses untuk siswa dan ujian yang ditentukan, termasuk di luar jam operasional jika izin tersebut secara eksplisit mengizinkannya. Pengecualian ini tidak membuka ujian untuk siswa lain.

Model izin harus menyimpan setidaknya identitas siswa yang dipilih, ujian, percobaan yang diizinkan, pemberi izin, waktu pemberian, dan aturan berlakunya izin.

Zona waktu dan perilaku ketika server tidak tersedia pada saat batas waktu harus ditetapkan dalam spesifikasi teknis. Jam perangkat siswa tidak boleh menjadi otoritas penguncian.

### 5.6 Aplikasi Android siswa

Aplikasi harus:
- Menampilkan pilihan kelas dan kelompok.
- Menampilkan ujian beserta status ketersediaan.
- Meminta nama siswa.
- Menampilkan soal dan pilihan jawaban.
- Menyimpan jawaban lokal.
- Menampilkan status sinkronisasi.
- Mengirim jawaban dengan retry yang aman.
- Memulihkan data lokal setelah aplikasi dimulai ulang.
- Menangani ujian yang ditutup atau diselesaikan.
- Menampilkan konfirmasi ketika pengiriman dikonfirmasi server.

Status sinkronisasi yang direkomendasikan:
- `LOCAL_ONLY`
- `SYNCING`
- `SYNCED`
- `SYNC_FAILED`

Status ini adalah status sinkronisasi, bukan status ujian. Jangan mencampur kedua konsep tersebut dalam satu variabel.

### 5.7 Jawaban offline dan penutupan akses

- Jawaban lokal tidak boleh otomatis dihapus ketika akses ditutup.
- Siswa baru tidak boleh memulai ujian setelah aksesnya ditutup.
- Jawaban yang sudah dikonfirmasi server harus tetap tersimpan.
- Retry tidak boleh menghasilkan jawaban ganda.
- Jawaban lokal tidak dianggap sebagai pengiriman resmi sampai server mengonfirmasi.
- Jawaban yang tiba setelah penutupan atau penyelesaian permanen dicatat untuk audit atau pemeriksaan.
- Jam pada perangkat siswa tidak dapat menjadi bukti tepercaya kapan jawaban benar-benar dibuat.

**Keputusan yang wajib dikunci:** apakah jawaban tertunda dari percobaan yang sudah berjalan diterima setelah akses ditutup, bagaimana menangani jawaban setelah `COMPLETED`, dan siapa yang berwenang menyetujui pengecualian.

### 5.8 Penilaian

- Pilihan ganda dan benar/salah dinilai otomatis.
- Jawaban singkat dinilai otomatis memakai aturan normalisasi: menghapus spasi awal/akhir (`trim`) dan mengabaikan huruf besar/kecil (`case-insensitive`) (`D-64`). Tanda baca tidak dihapus otomatis. Guru dapat mengonfigurasi lebih dari satu alternatif kunci jawaban yang sah (multi-key) (`D-64`).
- Tidak menggunakan AI untuk menyimpulkan kesetaraan semantik pada MVP.
- Jawaban yang tidak dapat dipastikan ditandai `NEEDS_REVIEW`.
- Esai diperiksa manual oleh guru.
- Wewenang penilaian, koreksi nilai, dan penetapan nilai akhir 100% milik Guru; Admin dilarang menyunting nilai akademik (`D-50`).
- Seluruh jawaban terlambat disimpan persisten (`arrival_status = 'LATE'`, `D-33`); soal otomatis tetap menghasilkan nilai sementara, sedangkan wewenang memperhitungkan atau menyesuaikan nilai jawaban terlambat murni berada pada diskresi akademik Guru (`D-63`). Mekanisme lama permohonan izin ke Admin (`AnswerExceptionRequest`) dinyatakan superseded.
- Skor otomatis dapat ditampilkan kepada siswa sebagai skor sementara disertai penanda butir yang belum diperiksa guru (`D-54`).
- Nilai final tersedia setelah pemeriksaan yang diperlukan diselesaikan oleh guru.
- Seluruh koreksi nilai harus tercatat dalam log audit.

### 5.9 Remedial dan ujian ulang

- Default satu percobaan untuk setiap identitas siswa dan ujian.
- Guru dapat memberikan izin khusus.
- Izin terikat pada siswa dan ujian tertentu.
- Percobaan baru dibuat sebagai record terpisah.
- Percobaan lama tidak ditimpa.
- Izin memiliki status, pemberi izin, waktu pembuatan, dan aturan akses.
- Identitas berbasis nama mempunyai keterbatasan dan tidak boleh dianggap sebagai verifikasi kuat.

### 5.10 Notifikasi

Notifikasi guru:
- Siswa mengirim ujian.
- Jawaban perlu diperiksa.
- Izin remedial/ujian ulang.
- Peristiwa keamanan.
- Perubahan akses ujian yang relevan.

Pusat notifikasi:
- Jumlah belum dibaca.
- Waktu kejadian.
- Ringkasan dan detail.
- Kelas dan ujian terkait.
- Navigasi ke halaman terkait.
- Tandai sudah dibaca.
- Riwayat yang tersimpan di server.

Rekomendasi awal:
- Polling server kira-kira setiap 20 detik ketika website terbuka.
- Refresh ketika pusat notifikasi dibuka.
- ID notifikasi stabil.
- Pembuatan notifikasi idempoten agar retry tidak menghasilkan duplikasi.
- Status dibaca disimpan di server.
- Notifikasi siswa cukup di dalam aplikasi pada MVP.

Pesan siswa:
- “Ujian belum dimulai”.
- “Akses ujian ditutup”.
- “Ujian sudah selesai”.
- “Jawaban belum tersinkron”.
- “Jawaban berhasil dikirim”.

### 5.11 Keamanan

Aplikasi Android dapat mencoba mendeteksi perpindahan aplikasi dengan mekanisme yang layak dan sesuai aturan Android.

Sistem dapat memberi peringatan, mencatat kejadian, dan memberi tahu guru. Deteksi bukan jaminan pemblokiran semua aplikasi lain dan bukan bukti pasti kecurangan.

Backend wajib:
- Memvalidasi hak akses dan status ujian.
- Melindungi kunci jawaban.
- Memeriksa izin remedial.
- Mencatat perubahan penting.
- Mencegah pengguna mengakses data di luar kewenangannya.

### 5.12 Hasil dan ekspor

Sediakan dua ekspor Excel:

1. Ringkasan nilai.
2. Detail jawaban, kunci sesuai kewenangan, skor, dan status pemeriksaan.

Hasil ekspor harus sesuai dengan data server dan hak akses pengguna.

## 6. Nonfungsional

### Keandalan
- Jawaban terkonfirmasi server tidak hilang.
- Retry aman dan idempoten.
- Gangguan jaringan dan restart ditangani.
- Status akses diputuskan backend.

### Kinerja
- Optimalkan pemuatan soal dan gambar.
- Hindari permintaan API berlebihan.
- Uji beban bertahap 10, 30, 100, 200, hingga 300 pengguna virtual.
- Tentukan target waktu respons dan tingkat kegagalan berdasarkan pengukuran.

### Keamanan
- Hak akses ditegakkan di backend.
- Rahasia tidak ditanam di frontend.
- Kata sandi di-hash secara aman.
- Data dan log dilindungi sesuai kebijakan retensi.

### Pemeliharaan
- Modul dan kontrak terdokumentasi.
- ID stabil.
- Migration untuk perubahan database.
- Tes otomatis untuk aturan bisnis penting.
- Dokumentasi diperbarui saat perilaku sistem berubah.

## 7. Di Luar Cakupan MVP

- Akun dan kata sandi individual siswa.
- QR code dan nomor absensi.
- Kalender pelajaran sekolah.
- Timer durasi ujian per siswa.
- Push notification siswa.
- Jaminan pemblokiran semua aplikasi Android.
- Penilaian esai otomatis menggunakan AI.

---

# BAGIAN B — APP FLOW

## 8. Alur Admin

### 8.1 Login
Login → validasi server → dashboard admin.

### 8.2 Dashboard
Dashboard → pilih modul:
- Akun guru.
- Kelas dan siswa.
- Mata pelajaran.
- Manajemen ujian.
- Sesi operasional.
- Hasil dan laporan.
- Notifikasi.
- Pengaturan.

### 8.3 Manajemen ujian
Pilih kelas → pilih ujian/mata pelajaran → lihat status → lakukan tindakan yang tersedia.

- `NOT_OPEN` → buka akses.
- `OPEN` → tutup sementara atau selesaikan permanen.
- `ACCESS_CLOSED` → buka kembali atau selesaikan permanen.
- `COMPLETED` → lihat riwayat; perubahan hanya melalui mekanisme khusus yang sah.

### 8.4 Pengaturan sesi operasional
Buka pengaturan sesi → tentukan jam penguncian → tentukan cakupan kelas → simpan → backend memvalidasi dan menerapkan konfigurasi.

Contoh:
- Jam penguncian: 16.00.
- Sebelum batas: akses mengikuti status ujian dan izin.
- Setelah batas: ujian biasa terkunci.
- Izin remedial yang valid mengikuti aturan pengecualian.
- Admin dapat melakukan pembukaan atau penutupan sesuai kewenangannya.

Perilaku jika konfigurasi tidak tersedia atau server gagal harus ditentukan sebagai bagian dari kebijakan keamanan.

## 9. Alur Guru

Login → dashboard → pilih fitur.

### Bank soal
Daftar soal → cari/filter → buat atau edit → validasi → simpan → pratinjau.

### Hasil ujian
Pilih kelas → pilih ujian → daftar percobaan siswa → detail jawaban → pemeriksaan → simpan nilai.

### Remedial
Pilih kelas → pilih siswa → pilih ujian → tentukan izin percobaan → tinjau ringkasan izin → konfirmasi → server menyimpan izin → siswa yang memenuhi syarat dapat mengakses sesuai izin.

Guru harus melihat status izin dan riwayatnya agar tidak membuat izin ganda secara tidak sengaja.

### Notifikasi
Lonceng → pusat notifikasi → detail → halaman terkait → tandai dibaca.

## 10. Alur Siswa

Pilih kelas (tingkat & kelompok) → pilih nama dari daftar roster kelas aktif → masukkan SATU ID permanen (`student_id`) → verifikasi server terhadap tuple identitas `(class_id, student_id, full_name)` (`D-58`) → beranda siswa (melihat daftar ujian tersedia) → pilih ujian → mulai pengerjaan → jawab soal (tersimpan instan di penyimpanan lokal) → sinkronisasi otomatis → konfirmasi kirim → konfirmasi server → melihat nilai sementara otomatis, butir belum diperiksa guru, dan keterangan nilai akhir menunggu pemeriksaan guru (`D-54`).

Jika sesi operasional terkunci atau akses kelas ditutup:
- Daftar ujian biasa tidak menawarkan akses baru.
- Tampilkan penjelasan ramah anak bahwa sesi ujian telah ditutup / belum dibuka.
- Percobaan yang sedang berlangsung (`IN_PROGRESS`) tidak otomatis diputus dan jawaban lokal tidak dihapus (`D-43`).
- Jika ada izin remedial yang valid, tampilkan hanya ujian remedial yang diizinkan (`D-42`).

## 11. Alur Gangguan

### Internet terputus
Simpan lokal → tandai belum tersinkron → coba kembali ketika jaringan tersedia → validasi server → tampilkan hasil.

### Akses ditutup saat siswa mengerjakan
Pertahankan jawaban lokal → periksa status percobaan dan kebijakan server → tampilkan status → jangan mengklaim pengiriman berhasil sebelum konfirmasi server.

### Ujian selesai permanen
Tolak percobaan baru → pertahankan data lokal → proses jawaban tertunda berdasarkan kebijakan final → catat kedatangan terlambat.

### Remedial
Guru memberi izin khusus → backend menyimpan izin → aplikasi siswa memuat izin → akses hanya untuk siswa dan ujian yang ditentukan.

---

# BAGIAN C — ENGINEERING STANDARDS

## 12. Prinsip utama: satu sumber kebenaran

Setiap entitas dan aturan bisnis harus memiliki satu definisi kanonis.

Jangan membuat definisi `Exam`, `Student`, atau `Answer` berbeda-beda di setiap halaman.

Aliran data yang dituju:

Frontend → API client → service/backend → domain rules → repository/database.

Pada Android, lapisan lokal dan antrean sinkronisasi berkomunikasi dengan backend melalui kontrak yang sama.

UI tidak boleh mengubah aturan bisnis sendiri untuk menggantikan validasi server.

## 13. Struktur proyek yang direkomendasikan

Jika teknologi Android native dipilih, gunakan struktur monorepo yang terorganisasi:

```text
school-exam/
├── apps/
│   ├── web/                  # Next.js admin/guru
│   └── android/              # Android siswa
├── services/
│   └── api/                  # Node.js/Express
├── packages/
│   └── contracts/            # Skema dan kontrak bersama
├── database/
│   ├── migrations/
│   └── seeds/
├── docs/
│   ├── PRD.md
│   ├── APP_FLOW.md
│   ├── ARCHITECTURE.md
│   ├── DATA_MODEL.md
│   ├── API_CONTRACT.md
│   ├── UI_UX_GUIDELINES.md
│   ├── SECURITY.md
│   ├── TESTING.md
│   ├── DEPLOYMENT.md
│   └── DECISION_LOG.md
└── README.md
```

Struktur ini merupakan rekomendasi, bukan keputusan stack final. Jika teknologi Android atau deployment mengharuskan struktur berbeda, dokumentasikan alasannya sebelum mengubah struktur.

## 14. Konvensi penamaan

- Database: `snake_case`, contoh `exam_attempts`.
- JavaScript/TypeScript variables dan functions: `camelCase`, contoh `examId`.
- React components: `PascalCase`, contoh `ExamStatusBadge`.
- Constants: `UPPER_SNAKE_CASE` bila sesuai konteks.
- API resources: konsisten, misalnya `/api/v1/exams`.
- Foreign key: konsisten menggunakan nama entitas, misalnya `exam_id`.
- Status domain: didefinisikan sekali sebagai enum/konstanta dan dipetakan secara eksplisit.

Hindari nama generik seperti `data`, `temp`, `item2`, atau `status2` jika nama domain yang lebih jelas tersedia.

## 15. Identitas dan relasi data

Gunakan ID stabil dan unik. UUID merupakan kandidat yang direkomendasikan, tetapi jenis final perlu ditetapkan dalam keputusan arsitektur.

Entitas inti:
- `User`
- `ClassGroup`
- `Student`
- `Subject`
- `Question`
- `QuestionOption`
- `Exam`
- `ExamQuestion`
- `ExamAttempt`
- `Answer`
- `RemedialGrant`
- `Notification`
- `SecurityEvent`
- `OperationalSession`
- `AuditLog`

Contoh relasi:
- `Question` memiliki ID sendiri.
- `Exam` memiliki ID sendiri.
- `ExamQuestion` menghubungkan ujian dengan soal.
- `ExamAttempt` merepresentasikan satu percobaan siswa.
- `Answer` terhubung dengan percobaan dan soal.
- `RemedialGrant` mengikat izin pada siswa, ujian, dan percobaan yang diizinkan.

Jangan menggunakan nama siswa, indeks array, nomor urut tampilan, atau posisi soal sebagai primary key.

Jangan mengubah ID hanya karena label atau nama entitas berubah.

## 16. Model data dan kontrak

Setiap entitas harus memiliki:
- Definisi tujuan.
- Field dan tipe data.
- Primary key.
- Foreign key.
- Aturan validasi.
- Status yang sah.
- Relasi.
- Aturan penghapusan: khusus entitas siswa (`Student`), Admin mengelola penghapusan secara bersyarat: jika siswa belum memiliki riwayat ujian/nilai maupun relasi `RemedialGrant` (`ExamAttempt`), dapat dihapus permanen (`hard delete`); jika siswa sudah memiliki riwayat ujian, nilai, atau relasi `RemedialGrant` (aktif, kedaluwarsa, atau riwayat), tindakan hapus dari daftar aktif wajib menggunakan soft delete / deaktivasi (`is_active = FALSE`, `deactivated_at`) agar riwayat ujian, jawaban, relasi remedial, dan laporan akademik terdahulu tetap terjaga utuh tanpa merusak integritas relasi (`D-62`, merevisi `D-51`).
- Kebijakan audit jika relevan.

Sebelum frontend dihubungkan ke backend, dokumentasikan kontrak API:
- Endpoint.
- HTTP method.
- Request schema.
- Response schema.
- Error codes.
- Aturan autentikasi dan otorisasi.
- Pagination dan filter.
- Aturan idempotensi.
- Versi kontrak.

OpenAPI direkomendasikan untuk dokumentasi API.

Frontend tidak boleh membuat struktur response sendiri lalu berharap backend menyesuaikannya tanpa kontrak.

## 17. Perubahan database

- Semua perubahan skema melalui migration.
- Jangan mengubah database produksi secara manual tanpa migration yang tercatat.
- Migration harus memiliki urutan dan tujuan yang jelas.
- Data lama harus tetap konsisten setelah perubahan.
- Perubahan yang berpotensi merusak kompatibilitas harus dianalisis sebelum diterapkan.
- Seed data pengembangan harus dipisahkan dari data produksi.

## 18. Arsitektur frontend

- Pisahkan halaman, komponen, API client, service, types, dan validasi.
- Gunakan komponen bersama untuk tabel, formulir, status, dialog, dan notifikasi.
- Hindari duplikasi logika yang sama pada banyak halaman.
- Mock data harus berada di lapisan yang mudah diganti dengan API nyata.
- Jangan menyebarkan data palsu langsung ke komponen produksi.
- Loading, error, empty state, permission denied, dan offline state harus menjadi pola yang konsisten.
- Jangan membuat komponen terlalu besar yang menggabungkan UI, request, aturan bisnis, dan pemrosesan data dalam satu file.

## 19. Aturan wajib untuk AI coding assistant

Setiap kali AI diminta mengubah atau menambah fitur:

1. Baca `README.md` dan dokumen terkait terlebih dahulu.
2. Periksa struktur proyek dan implementasi yang sudah ada.
3. Cari definisi entitas, ID, enum, API, service, dan migration sebelum membuat yang baru.
4. Gunakan ulang kontrak serta komponen yang tersedia.
5. Jangan membuat tabel, endpoint, ID, atau variabel domain duplikat.
6. Jangan mengubah kontrak API atau skema database tanpa menjelaskan dampaknya.
7. Catat keputusan baru di `DECISION_LOG.md`.
8. Perbarui dokumentasi dan tes jika perilaku berubah.
9. Jangan mengganti arsitektur hanya demi menyelesaikan tugas dengan cepat.
10. Jangan mengarang keputusan yang belum final.
11. Jangan menaruh rahasia, password, atau kredensial dalam kode frontend maupun repositori.
12. Setelah perubahan, laporkan file yang berubah, alasan, dampak, tes yang dijalankan, dan hal yang belum selesai.

### Contoh permintaan perubahan di masa depan

Jika pemilik meminta: “Tambahkan filter mata pelajaran pada hasil ujian”, AI harus:
- Memeriksa halaman hasil ujian.
- Memeriksa model `Subject` dan relasinya.
- Memeriksa endpoint hasil ujian dan dukungan filter.
- Mengubah kontrak hanya jika memang diperlukan.
- Menggunakan ID mata pelajaran yang sudah ada.
- Menambahkan tes dan memperbarui dokumentasi.
- Tidak membuat sistem mata pelajaran kedua.

## 20. Testing dan kualitas

Minimal mencakup:
- Tes unit aturan status ujian.
- Tes hak akses admin, guru, dan siswa.
- Tes izin remedial.
- Tes penutupan otomatis berdasarkan waktu server.
- Tes batas waktu dan zona waktu.
- Tes retry dan idempotensi jawaban.
- Tes jawaban tertunda.
- Tes duplikasi notifikasi.
- Tes migration database.
- Tes alur end-to-end utama.
- Tes jaringan terputus dan aplikasi dimulai ulang.
- Tes beban bertahap sampai target 300 pengguna virtual.

Jangan menyatakan target kapasitas terpenuhi sebelum hasil pengujian tersedia.

---

# BAGIAN D — UI/UX PREMIUM

## 21. Arah desain

Tujuan visual adalah menghasilkan produk yang terasa dirancang oleh tim produk profesional, bukan template dashboard generik.

### Website admin dan guru

Gunakan prinsip desain yang terinspirasi oleh:
- **Linear:** hierarki informasi, navigasi yang terstruktur, kepadatan informasi yang efisien.
- **Stripe:** tipografi, tata letak, keterbacaan, konsistensi komponen, dan perhatian terhadap detail.

Inspirasi tersebut bukan perintah menyalin tampilan, merek, atau komponen proprietary mereka.

Karakter visual:
- Profesional, tenang, matang.
- Mengutamakan keterbacaan dan kecepatan kerja.
- Menggunakan ruang kosong secara terukur.
- Menghindari terlalu banyak kartu, gradasi, dan dekorasi.
- Menghindari ikon dekoratif yang tidak membantu fungsi.
- Memakai warna sebagai penanda status dan hierarki, bukan sebagai hiasan.
- Menampilkan tabel dan informasi dengan kepadatan yang tepat untuk pekerjaan administrasi.

### Aplikasi Android siswa

Gunakan prinsip pengalaman belajar yang ramah anak, terinspirasi oleh pendekatan Khan Academy:
- Instruksi sederhana.
- Tombol besar dan jelas.
- Navigasi yang mudah dipahami.
- Fokus pada satu tugas utama pada satu waktu.
- Bahasa yang mudah dipahami siswa SD.
- Indikator progres yang membantu tanpa memberi tekanan berlebihan.
- Tampilan soal yang bersih dan tidak ramai.

Inspirasi ini tidak berarti menyalin identitas visual Khan Academy.

## 22. Aturan desain anti-template

Antigravity tidak boleh langsung menggunakan pola dashboard AI generik tanpa evaluasi.

Hindari:
- Dashboard berisi banyak kartu statistik yang tidak diperlukan.
- Gradasi ungu-biru sebagai dekorasi default.
- Kombinasi warna mencolok tanpa sistem.
- Sudut membulat berlebihan pada semua elemen.
- Bayangan berat pada setiap kartu.
- Ikon berbeda-beda gaya.
- Judul besar yang memakan ruang tetapi tidak membantu pengguna.
- Placeholder atau data fiktif yang terlihat seperti data produksi.
- Layout yang mengutamakan screenshot daripada pekerjaan sehari-hari guru.
- Animasi yang menghambat interaksi.

Sebaliknya:
- Buat hierarki visual yang konsisten.
- Pilih satu palet utama dan warna status yang terukur.
- Tentukan tipografi dan skala ukuran sejak awal.
- Gunakan grid dan jarak yang konsisten.
- Desain tabel, formulir, filter, dan dialog berdasarkan tugas nyata.
- Periksa halaman dalam kondisi data sedikit, banyak, kosong, dan gagal dimuat.
- Pastikan desain tetap baik di layar laptop dengan resolusi terbatas.

Warna final belum ditetapkan. Buat eksplorasi visual yang terarah sebelum mengunci design system.

## 23. Design system

Sebelum seluruh halaman dibuat, definisikan:
- Design tokens warna.
- Tipografi dan skala ukuran.
- Spacing scale.
- Grid dan breakpoint.
- Border, radius, dan shadow.
- Tombol dan variasinya.
- Input, select, textarea, dan validasi.
- Tabel, filter, pagination, dan sorting.
- Badge status.
- Dialog konfirmasi.
- Toast dan notifikasi.
- Empty state, loading state, dan error state.
- Aturan aksesibilitas dan kontras.

Setiap komponen harus memiliki penggunaan yang jelas. Hindari membuat varian baru jika komponen yang ada sudah cukup.

## 24. Halaman yang perlu dirancang

### Website admin
1. Login.
2. Dashboard.
3. Manajemen guru.
4. Manajemen kelas dan siswa.
5. Mata pelajaran.
6. Daftar ujian.
7. Detail dan kontrol ujian.
8. Pengaturan sesi operasional.
9. Hasil dan laporan.
10. Pusat notifikasi.
11. Pengaturan akun.

### Website guru
1. Login.
2. Dashboard.
3. Bank soal.
4. Formulir buat/edit soal.
5. Pratinjau soal.
6. Hasil ujian.
7. Detail jawaban.
8. Pemeriksaan jawaban.
9. Pemberian izin remedial.
10. Ekspor laporan.
11. Pusat notifikasi.
12. Pengaturan akun.

### Aplikasi Android siswa
1. Pilih kelas.
2. Pilih kelompok.
3. Daftar ujian.
4. Identitas siswa.
5. Petunjuk ujian.
6. Pengerjaan soal.
7. Status sinkronisasi.
8. Konfirmasi pengiriman.
9. Hasil pengiriman.
10. Status sesi ditutup.
11. Akses remedial yang diizinkan.

## 25. Ketentuan responsif dan aksesibilitas

Website harus nyaman pada laptop, desktop, dan tablet. Pada layar kecil, navigasi dan tabel harus memiliki perilaku yang dirancang, bukan sekadar diperkecil.

Aplikasi Android harus mendukung:
- Ukuran teks yang mudah dibaca.
- Area sentuh yang memadai.
- Kontras warna yang cukup.
- Label yang tidak bergantung pada warna saja.
- Penanganan layar kecil.
- Pesan kesalahan yang jelas.
- Navigasi konsisten.

## 26. Instruksi desain untuk Antigravity

Sebelum membuat semua halaman:
1. Pelajari PRD dan App Flow.
2. Buat sitemap dan daftar halaman.
3. Buat eksplorasi arah visual website dan Android secara terpisah.
4. Buat design system dan komponen inti.
5. Rancang halaman prioritas sebagai satu rangkaian yang konsisten.
6. Periksa desain pada ukuran layar berbeda.
7. Validasi seluruh status dan interaksi.
8. Baru perluas ke seluruh halaman.

Jangan menganggap hasil pertama sebagai desain final. Evaluasi konsistensi, kemudahan penggunaan, keterbacaan, dan karakter visualnya.

---

# BAGIAN E — KEPUTUSAN DAN LANGKAH BERIKUTNYA

## 27. Hal yang sudah menjadi arah baseline

- Website admin/guru dan aplikasi Android siswa.
- Backend/API dan database pusat yang sama.
- Delapan kelompok kelas, dari 3A sampai 6B.
- Siswa tanpa akun individual pada MVP.
- Admin mengontrol akses ujian.
- Sistem memiliki penguncian otomatis setelah jam operasional.
- Tidak ada timer durasi ujian per siswa.
- Guru dapat memberikan izin remedial untuk siswa tertentu.
- Jawaban lokal tidak boleh dianggap sebagai pengiriman server.
- Notifikasi tersimpan dan mempunyai identitas stabil.
- Kode harus modular, terdokumentasi, dan mudah dipelihara.
- UI/UX harus profesional dan tidak generik.

## 28. Keputusan yang masih perlu difinalkan

- Stack dan pendekatan pengembangan Android.
- Stack hosting, database, dan penyimpanan berkas.
- Jam penguncian final, zona waktu, cakupan kelas, serta aturan pengecualian.
- Kebijakan jawaban tertunda setelah penutupan.
- Aturan final pemberian dan masa berlaku izin remedial.
- Pembagian kewenangan final admin dan guru.
- Detail sesi login dan reset kata sandi.
- Mekanisme deteksi perpindahan aplikasi.
- Palet warna dan design system final.
- Ambang batas performa dan strategi backup.

## 29. Rencana pelaksanaan

Tahap 1 — Validasi PRD dan App Flow.

Tahap 2 — Sitemap, eksplorasi visual, dan design system.

Tahap 3 — Prototipe UI/UX dan validasi alur.

Tahap 4 — Struktur proyek, model data, kontrak API, dan dokumentasi.

Tahap 5 — Frontend menggunakan mock data melalui service layer.

Tahap 6 — Backend, database, autentikasi, dan aturan bisnis.

Tahap 7 — Integrasi Android, penyimpanan lokal, dan sinkronisasi.

Tahap 8 — Pengujian keamanan, fungsi, pemulihan jaringan, dan beban.

Tahap 9 — Deployment, backup, dokumentasi, dan evaluasi kesiapan penggunaan.

Urutan dapat berjalan paralel jika aman, tetapi kontrak dan keputusan fondasi harus jelas sebelum integrasi dinyatakan selesai.

## 30. Instruksi akhir kepada Antigravity

Jadikan dokumen ini acuan produk dan rekayasa. Jangan hanya membuat tampilan yang menarik secara visual. Hasil harus mempunyai hubungan yang jelas antara halaman, komponen, model data, API, backend, dan database.

Untuk setiap fitur baru, AI harus mampu menemukan lokasi implementasi, memahami ID dan variabel yang digunakan, menelusuri kontrak yang terkait, memperkirakan dampak perubahan, memperbarui tes, dan mendokumentasikan hasilnya.

Jika keputusan belum final, tandai dan minta klarifikasi. Jangan mengarang aturan bisnis, mengganti arsitektur, atau membuat struktur data duplikat demi menyelesaikan tugas dengan cepat.

**Prioritas utama:** konsistensi sistem, kemudahan pemeliharaan, keamanan data, kemudahan penggunaan, dan kualitas produk yang layak dipakai sekolah serta dikembangkan lebih lanjut.