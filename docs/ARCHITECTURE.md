# ARCHITECTURE — EduExam

Legenda: **[DITETAPKAN]**, **[REKOMENDASI]**, **[KONFIRMASI]**, **[TERBUKA]** (lihat [README](../README.md)).

## 1. Komponen **[DITETAPKAN]**

```mermaid
flowchart LR
    W[Website admin/guru] -->|API v1| B[Backend/API]
    A[Android siswa<br/>lokal + antrean sinkronisasi] -->|API v1| B
    B --> D[(Database pusat)]
    B --> F[(Penyimpanan berkas<br/>gambar soal)]
```

- Website admin/guru, aplikasi Android siswa, backend/API bersama, database pusat, penyimpanan berkas.
- Backend adalah satu-satunya penentu aturan bisnis dan status resmi. Web dan Android adalah klien dengan kontrak yang sama.

## 2. Prinsip **[DITETAPKAN]**
1. **Satu sumber kebenaran:** satu definisi kanonis tiap entitas dan aturan (`Exam`, `Student`, `Answer`, dst.).
2. Aliran: Frontend → API client → service/backend → domain rules → repository/database. Di Android: lapisan lokal dan antrean sinkronisasi → backend lewat kontrak yang sama.
3. UI tidak menggantikan validasi server dan tidak punya aturan bisnis sendiri.
4. Waktu otoritatif = **waktu server**; timestamp teknis disimpan dalam UTC dan ditampilkan menurut zona waktu sekolah dari profil sekolah **[DITETAPKAN, OQ-02]**; jam perangkat siswa tidak dipercaya.
5. Status ujian dan status sinkronisasi adalah dua variabel berbeda.
6. Penguncian operasional dan izin remedial dievaluasi di backend pada setiap permintaan akses/mulai/kirim.
7. Jawaban tidak pernah dihapus karena penutupan akses.
8. `appName` dan `schoolName` terpisah; `schoolName` bersumber dari profil sekolah di server.

## 3. Stack **[REKOMENDASI, diajukan pemilik, belum final]**
Baseline tidak mengunci stack. Stack di bawah adalah rekomendasi yang diajukan pemilik dan belum disetujui final (OQ-19). Hosting tetap terbuka sampai kebutuhan dan hasil uji beban dievaluasi. Struktur repo baseline (Next.js, Node.js/Express, Android native) tetap rekomendasi.

| Aspek | Status |
|---|---|
| Web admin/guru | **[REKOMENDASI]** Next.js |
| Backend | **[REKOMENDASI]** Node.js/Express |
| Android siswa | **[REKOMENDASI]** Kotlin + Jetpack Compose; penyimpanan lokal Room/SQLite |
| Database | **[REKOMENDASI]** PostgreSQL |
| Hosting & Server Produksi | **[TERBUKA]** Spesifikasi server produksi belum ditentukan; dipisahkan tegas dari komputer pengembangan (ThinkPad T480) |
| Target Uji Beban 300 VU | Tolak ukur pengujian beban (*load test benchmark* k6), bukan jaminan perangkat keras di muka |
| ID | [REKOMENDASI] UUID; final di keputusan arsitektur (OQ-23) |
| Dokumentasi API | [REKOMENDASI] OpenAPI |

## 4. Struktur repositori **[REKOMENDASI]**

```text
school-exam/            # nama final repo: terbuka
├── apps/web/           # admin/guru
├── apps/android/       # siswa
├── services/api/
├── packages/contracts/ # skema dan kontrak bersama
├── database/migrations, seeds/
├── docs/
└── README.md
```
Baseline juga mencantumkan `docs/DEPLOYMENT.md`; belum dibuat pada tahap ini karena stack hosting belum diputuskan (OQ-26).

## 5. Lapisan backend **[REKOMENDASI]** (sesuai baseline 12 dan 18)
- **Routes/controller** (validasi input, auth) → **service** (use case) → **domain rules** (status ujian, penguncian, izin remedial, penilaian) → **repository** → database.
- `packages/contracts` sebagai sumber skema request/response agar web, Android, dan backend sinkron.
- Modul domain: auth, users, school profile, classes/students, subjects, questions, exams, operational sessions, attempts/answers, grading, remedial, notifications, security events, audit, export.
- Frontend: halaman, komponen, API client, service, types, validasi terpisah; mock data di lapisan yang mudah diganti API nyata; pola loading/error/empty/permission denied/offline konsisten.

## 6. Evaluasi akses (keputusan pusat server atas 4 variabel) **[DITETAPKAN, OQ-01..05, OQ-11, OQ-31, OQ-32]**

Empat variabel dievaluasi secara bersama di backend pada setiap permintaan daftar/mulai/kirim ujian (`ExamClassAccess`, `OperationalSession`, `RemedialGrant`, dan `ExamAttempt`). **Status `ExamClassAccess = OPEN` saja tidak pernah dianggap cukup untuk mengizinkan siswa memulai ujian:**
1. **Validasi server & verifikasi satu ID permanen siswa (`D-58`):** Server harus berhasil memvalidasi. Siswa memilih Kelas $\rightarrow$ memilih Nama dari daftar kelas $\rightarrow$ memasukkan SATU ID permanen miliknya (`student_id`). Server mencocokkan tuple `(class_id, student_id, full_name)` dan menerbitkan `AttemptToken`. Dua siswa bernama sama dibedakan semata-mata oleh ID permanen ini.
2. **Status akses kelas (`ExamClassAccess`):** status operasional utama berada pada `ExamClassAccess` (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`), sedangkan `Exam` menyimpan metadata dan konfigurasi ujian (`OQ-32`).
   - `COMPLETED` → percobaan baru ditolak.
   - `NOT_OPEN` → percobaan baru ditolak (wadah ujian buatan guru berada pada status ini sampai dibuka admin).
   - `ACCESS_CLOSED` → percobaan biasa baru ditolak (percobaan remedial baru hanya diizinkan bila siswa memiliki `RemedialGrant` `ACTIVE` yang memenuhi syarat).
   - `OPEN` → wajib lanjut ke evaluasi `OperationalSession`, `RemedialGrant`, dan `ExamAttempt`.
   - **Mekanisme Prioritas Override Manual Admin & Proteksi COMPLETED (`D-59`):** Tindakan Buka/Tutup manual Admin disimpan persisten (`is_manual_override = TRUE`). Scheduler latar belakang (`auto_open_at`/`auto_close_at`) secara mutlak mengecualikan record ini (`WHERE is_manual_override = FALSE AND access_status != 'COMPLETED'`). Scheduler tidak dapat membuka kembali ujian yang sengaja ditutup Admin. Admin dapat mereset override via aksi *Reset Override*. Status `COMPLETED` terlindungi mutlak dari scheduler otomatis.
3. **Sesi operasional global (`OperationalSession`) & Remedial (`RemedialGrant`):**
   - Akses operasional dikendalikan oleh Admin pada `ExamClassAccess` (manual buka/tutup atau jadwal otomatis `auto_open_at`/`auto_close_at`). Tidak ada penguncian global kaku 16:00 WITA. Zona waktu sekolah adalah `Asia/Makassar` (WITA).
   - Ketika jam penguncian telah lewat: **mulai ujian biasa baru ditolak**, tetapi **percobaan yang sedang berlangsung (`IN_PROGRESS`) tidak otomatis diputus** (`OQ-05/R-14`). Admin tetap dapat menutup akses kelas secara manual (`ACCESS_CLOSED` / `COMPLETED`).
   - Pengecualian remedial (`RemedialGrant`): membuka akses hanya untuk **1 siswa (roster `Student`), 1 ujian (`Exam`), dan 1 percobaan tambahan (`allowed_attempt_number`)** yang belum digunakan dan belum dicabut/kedaluwarsa (`OQ-11/R-15`). Jika di luar jam operasional, izin hanya berlaku apabila flag izin luar jam diaktifkan secara eksplisit (default nonaktif).
4. **Status percobaan (`ExamAttempt`) & batas percobaan:** default 1 percobaan per `Student` (roster) per `Exam`; jika percobaan ke-1 sudah `SUBMITTED`, mulai baru ditolak kecuali terdapat `RemedialGrant` `ACTIVE` untuk `allowed_attempt_number` berikutnya (dibuat sebagai record `ExamAttempt` baru tanpa menimpa percobaan lama).

## 7. Sinkronisasi offline dan kebijakan jawaban lokal

### 7.1 Yang sudah ditetapkan **[DITETAPKAN]**
- Jawaban disimpan lokal dahulu; pemulihan setelah restart.
- Jawaban lokal bukan pengiriman resmi sampai server mengonfirmasi.
- Retry aman dan idempoten; tidak ada jawaban ganda.
- Jawaban lokal tidak otomatis dihapus saat akses ditutup atau saat jam penguncian tiba.
- Jawaban terkonfirmasi server tidak hilang.
- Kedatangan setelah penutupan/`COMPLETED` dicatat untuk audit/pemeriksaan.
- Waktu dari perangkat tidak dipercaya sebagai waktu pembuatan jawaban.

### 7.2 Rancangan mekanisme **[REKOMENDASI]**
- Setiap jawaban lokal punya **ID stabil/kunci idempotensi** yang dibuat klien (mis. UUID per jawaban atau per pasangan attempt+soal + versi), sehingga retry menghasilkan satu record.
- Server mencatat waktu **terima** (waktu server) pada setiap jawaban; waktu perangkat boleh disimpan hanya sebagai informasi pendukung, tidak otoritatif.
- Antrean sinkronisasi persisten di Android; backoff retry; status per jawaban/percobaan: `LOCAL_ONLY` → `SYNCING` → `SYNCED` | `SYNC_FAILED`.
- Server membalas dengan hasil eksplisit per jawaban (diterima / ditolak dengan alasan / diterima-ditandai-terlambat); klien hanya menampilkan "berhasil dikirim" setelah respons itu.
- Jawaban yang tidak diterima tetap disimpan lokal (tidak dihapus) dan ditampilkan sebagai belum tersinkron; tindak lanjut lewat prosedur pengecualian.

### 7.3 Kebijakan jawaban tertunda dan pengecualian **[DITETAPKAN, OQ-05/R-14, OQ-08, OQ-09, OQ-10/R-12]**

| ID | Topik | Keputusan yang ditetapkan |
|---|---|---|
| OQ-05 / R-14 | Percobaan berjalan saat jam penguncian tiba | **DITETAPKAN:** jam penguncian mencegah ujian baru dimulai tetapi **tidak otomatis memutus** percobaan yang sedang berlangsung. Admin tetap dapat menutup ujian secara manual. Jawaban lokal tidak dihapus |
| OQ-08 | Jawaban tertunda setelah akses ditutup (`ACCESS_CLOSED`) | **DITETAPKAN:** tidak dibuang; disimpan dan ditandai terlambat. Kelayakan masuk penilaian mengikuti keputusan persetujuan pengecualian |
| OQ-09 | Jawaban setelah `COMPLETED` | **DITETAPKAN:** disimpan untuk ditinjau; perubahan status `COMPLETED` hanya lewat tindakan khusus admin yang diaudit |
| OQ-10 / D-50 | Jawaban terlambat & wewenang penilaian | **DITETAPKAN:** Jawaban terlambat disimpan dengan penanda `arrival_status = 'LATE'` (`D-33`). Wewenang penilaian 100% milik Guru (`D-50`). Kebijakan teknis kiriman terlambat adalah `[REKOMENDASI TEKNIS STAGE 4]` |

### 7.4 Server tidak dapat memvalidasi **[DITETAPKAN, OQ-04]**
Akses ujian baru ditolak bila server tidak dapat memvalidasi (termasuk konfigurasi tidak tersedia). Jawaban lokal siswa yang sedang mengerjakan dipertahankan di antrean dan disinkronkan nanti. Jam perangkat bukan otoritas; klien tidak mengklaim berhasil tanpa konfirmasi server.

## 8. Notifikasi
- Disimpan di server, ID stabil, pembuatan idempoten (retry tidak menduplikasi) **[DITETAPKAN]/[REKOMENDASI untuk polling]**.
- Web: polling ±20 detik saat terbuka **[REKOMENDASI]**. Siswa: dalam aplikasi saja, tanpa push **[DITETAPKAN]**.

## 9. Penyimpanan, Validasi, & Penyajian Berkas Media (D-18, D-37, D-72)
- **Model Penyimpanan:** Gambar ilustrasi butir soal disimpan di penyimpanan disk lokal server (`uploads/questions/`); database hanya menyimpan string referensi path (`Question.attachment_ref`, VARCHAR 255) **[DITETAPKAN]**. Entitas relasional `FileAsset` **ditunda untuk MVP** (R-09, D-37).
- **Batasan Ukuran & Validasi MIME (D-72):** Ukuran berkas media gambar dibatasi maksimum **5 MB (5 * 1024 * 1024 byte)** dengan format MIME yang diizinkan JPEG (`image/jpeg`), PNG (`image/png`), dan WebP (`image/webp`) **[DITETAPKAN, D-72]**. Validasi ditegakkan secara ganda dan konsisten di sisi klien frontend (`QuestionForm`) dan backend API (`MediaController`). File di bawah dan tepat 5 MB diterima; file di atas 5 MB ditolak secara tegas.
- **Mekanisme Penyajian & Akses Berkas MVP (Opsi A Disetujui Pemilik):**
  - Berkas disajikan secara langsung via URL statis (`/uploads/...`) memanfaatkan middleware `express.static` lokal guna menjamin: (1) kompatibilitas rendering tag HTML `<img>` pada browser web Guru tanpa terkendala in-memory auth token, dan (2) efisiensi *throughput* tinggi saat prefetching gambar oleh 300 perangkat siswa di jaringan LAN tanpa membebani event loop dan kueri database.
  - **Mitigasi Keamanan MVP:** Directory listing dinonaktifkan secara mutlak (mengembalikan 404), penamaan berkas menggunakan entropi acak (`timestamp` + `math random`) untuk mencegah tebakan sekuensial, serta pengamanan fisik jaringan LAN via AP Client Isolation dan VLAN ujian (D-60).
  - **Pengembangan Lanjutan Pasca-MVP:** Pembatasan akses berkas dinamis berbasis sesi ujian (*signed URL* / *token-protected streaming*) dialokasikan secara resmi ke fase pasca-MVP saat sistem dievaluasi untuk integrasi Object Storage / CDN.



## 10. Migrasi, Lingkungan, & Infrastruktur Deployment [DITETAPKAN, D-57]
Semua perubahan skema lewat migration berurutan (`0001` s.d. `0006`); seed pengembangan terpisah dari produksi; tidak ada ubahan manual produksi.

### 10.1 Pemisahan Komputer Pengembangan vs Server Produksi
- **Development Workstation:** ThinkPad T480 (Core i5-8350U, RAM 8GB, NVMe SSD) hanyalah komputer kerja sementara untuk merancang UI/UX, menulis kode sumber, menjalankan prototipe, dan pengujian pengembangan.
- **Production Server:** ThinkPad T480 **BUKAN** server produksi EduExam. Spesifikasi server produksi **BELUM DITENTUKAN** dan akan dipilih tersendiri mempertimbangkan kebutuhan sekolah, target uji beban 300 VU, biaya (target mandiri Rp0), dan kemudahan pemeliharaan.

### 10.2 Portabilitas Deployment (Zero-Rebuild)
- Zero-rebuild berarti tidak ada kode sumber yang perlu ditulis ulang saat memindahkan aplikasi dari komputer pengembangan ke server produksi.
- Persiapan deployment di server target mencakup: instalasi Node.js LTS & PostgreSQL, konfigurasi `.env`, eksekusi migrasi DDL, konfigurasi `BASE_URL` Android, dan direktori penyimpanan berkas.

### 10.3 Keamanan Akun Produksi (Zero Default Password)
- Dilarang keras menanam kata sandi bawaan Admin produksi di repositori atau berkas seed migrasi database.
- Inisialisasi akun Admin pertama dilakukan secara aman via perintah CLI: `npm run init-admin`.

### 10.4 Perintah Backup & Restore PostgreSQL yang Benar & Presisi
- **Format Custom PostgreSQL (-Fc) - Direkomendasikan:**
  - Backup: `pg_dump -U postgres -F c -b -v -f /backup/eduexam_backup.dump eduexam_db`
  - Restore: `pg_restore -U postgres -d eduexam_db -v /backup/eduexam_backup.dump`
- **Format Plain SQL Terkompresi Gzip (`.sql.gz`):**
  - Backup: `pg_dump -U postgres eduexam_db | gzip > /backup/eduexam_backup.sql.gz`
  - Restore: `gunzip -c /backup/eduexam_backup.sql.gz | psql -U postgres -d eduexam_db`

### 10.5 Keamanan Protokol API Android & Deployment Jaringan LAN Sekolah [DITETAPKAN, D-60]
- **Pemisahan Protokol HTTP vs HTTPS:** Cleartext HTTP di Android hanya diizinkan untuk development lokal (emulator `10.0.2.2`, `localhost`) atau pengujian LAN tertutup via `network_security_config.xml`. Untuk lingkungan produksi yang diakses melalui internet (Cloudflare Tunnel, VPS, WAN), **wajib mutlak menggunakan HTTPS (TLS 1.2+)** (`cleartextTrafficPermitted="false"`).
- **Pertimbangan Keamanan Deployment Jaringan LAN Sekolah:**
  1. *AP Client Isolation:* Router/AP Wi-Fi sekolah wajib mengaktifkan isolasi klien agar perangkat siswa tidak dapat berkomunikasi antar-perangkat (mencegah ARP spoofing dan sniffing antarsiswa).
  2. *Dedicated Exam SSID & VLAN:* Jaringan ujian dipisahkan dalam SSID dan VLAN tersendiri, terisolasi dari jaringan kantor atau tamu.
  3. *Host Firewall:* Server LAN sekolah memblokir akses ke port database PostgreSQL (`5432`) dan SSH (`22`) dari subnet siswa; hanya port layanan HTTP/HTTPS aplikasi yang dibuka.

## 11. Konvensi **[DITETAPKAN]**
DB `snake_case`; TS variabel/fungsi `camelCase`; komponen React `PascalCase`; konstanta `UPPER_SNAKE_CASE`; API konsisten (`/api/v1/...`); FK `<entitas>_id`; status domain didefinisikan sekali sebagai enum dan dipetakan eksplisit; hindari nama generik (`data`, `temp`, `item2`, `status2`).
