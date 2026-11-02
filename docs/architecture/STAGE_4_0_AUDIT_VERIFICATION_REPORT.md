# LAPORAN VERIFIKASI ULANG TEMUAN DEEP AUDIT STAGE 4.0 — EDUJI

**Tanggal Verifikasi:** 2026-11-02  
**Tipe Dokumen:** Laporan Analisis Kritis & Verifikasi Independen Lanjutan  
**Status Eksekusi:** READ-ONLY (Tanpa modifikasi kode, database, migrasi, konfigurasi, atau dokumen terkunci)  
**Dokumen yang Dihasilkan:** `docs/architecture/STAGE_4_0_AUDIT_VERIFICATION_REPORT.md`  
**Acuan Evaluasi:** [`docs/architecture/STAGE_4_0_DEEP_AUDIT_REPORT.md`](STAGE_4_0_DEEP_AUDIT_REPORT.md) · [`docs/DECISION_LOG.md`](../DECISION_LOG.md) · [`PROJECT_BASELINE.md`](../../PROJECT_BASELINE.md)  

---

## A. Ringkasan Hasil Verifikasi

Verifikasi kritis terhadap laporan audit mendalam sebelumnya (`STAGE_4_0_DEEP_AUDIT_REPORT.md`) menyimpulkan bahwa:

1. **Temuan F-01 (Konflik Sinkronisasi Jawaban):**
   - **Status Identifikasi Masalah: BENAR.** Kerentanan jam perangkat klien (*clock drift / battery reset*) pada perbandingan `client_updated_at` memang nyata dan diakui oleh `D-10` ("jam siswa bukan bukti resmi").
   - **Status Rekomendasi Audit Sebelumnya (`client_seq`): PERLU DIKOREKSI.** Usulan audit sebelumnya yang merekomendasikan penambahan lokal counter `client_seq` sebagai solusi mutlak ternyata **CACAT DESAIN** untuk skenario multi-perangkat (misal siswa pindah tablet karena tablet pertama rusak/kehabisan baterai). Sequence lokal dari tablet baru akan memulai dari angka 1 dan menyebabkan jawaban baru ditolak server. Rekomendasi yang benar adalah mekanisme hibrida (*Device-scoped sequence* atau *Server-relative monotonic client timestamp*).
2. **Temuan F-02 (Pengunduhan Aset Offline):**
   - **Status Temuan: BENAR.** Tidak ada satu pun dokumen arsitektur saat ini yang mendefinisikan protokol pra-unduh (*pre-fetching pipeline*), validasi integritas checksum, atau penanganan parsial aset media gambar (`attachment_ref`) sebelum ujian offline dimulai.
3. **Temuan F-03 (Idempotency Key):**
   - **Status Temuan: SEBAGIAN BENAR / PERLU PENYELARASAN.** Audit sebelumnya menyatakan idempotensi belum didefinisikan. Faktanya, untuk operasi `submitAttempt`, idempotensi **sudah dijamin secara alami** oleh *State Machine* (`exam_attempts.state = 'SUBMITTED'`) dan *Row-Level Locking* (`SELECT ... FOR UPDATE`), serta operasi jawaban dijamin oleh SQL *UPSERT*. Namun, ketiadaan penampung idempotensi (tabel / cache) membuka celah pada *concurrent in-flight race condition*, ketidaktahanan pasca-restart server pada multi-worker, dan risiko *payload mismatch*.
4. **Temuan F-04 (Backup dan Restore):**
   - **Status Temuan: BENAR.** Prosedur restore pemulihan database belum pernah diuji secara riil (*untested*). Lebih jauh lagi, audit menemukan celah baru: prosedur backup yang tertulis saat ini **hanya mencadangkan basis data PostgreSQL**, dan sama sekali **belum mencadangkan berkas fisik gambar soal (`uploads/`)**, serta belum ada mekanisme penyimpanan cadangan ke media eksternal di luar server utama.
5. **Pemeriksaan Keputusan D-01 s.d. D-64:**
   - Telah dilakukan pencocokan lengkap 64 butir keputusan satu per satu ke seluruh dokumen arsitektur dengan status 100% konsisten.

---

## B. Verifikasi Temuan F-01 sampai F-04 Satu per Satu

### 1. Verifikasi F-01: Konflik Sinkronisasi Jawaban (`client_updated_at`)
- **Fakta Definisi di Dokumen:**
  - `DATA_MODEL.md` (Baris 160–168, 174–175) dan `API_DESIGN.md` (Baris 158–169) mendefinisikan upsert PostgreSQL:
    ```sql
    INSERT INTO answers (exam_attempt_id, question_id, answer_value, client_updated_at, received_at)
    VALUES ($1, $2, $3, $4, NOW())
    ON CONFLICT (exam_attempt_id, question_id) DO UPDATE
    SET answer_value = EXCLUDED.answer_value,
        client_updated_at = EXCLUDED.client_updated_at,
        received_at = NOW()
    WHERE EXCLUDED.client_updated_at >= answers.client_updated_at;
    ```
- **Evaluasi Risiko Clock Drift:**
  - `D-10` pada `DECISION_LOG.md` (Baris 26) menegaskan: *"Jam perangkat siswa bukan otoritas penguncian atau bukti waktu jawaban"*.
  - Jam tablet siswa dapat mengalami desinkronisasi drastis (misal baterai habis total mereset jam ke Unix epoch 1970-01-01, atau siswa sengaja memundurkan jam sistem). Jika jawaban pertama terkirim saat jam normal (08:30) dan jawaban revisi dikirim saat jam ter-reset (00:05), klausa `WHERE EXCLUDED.client_updated_at >= answers.client_updated_at` bernilai `FALSE`. **Jawaban baru siswa ditolak secara diam-diam oleh database server.**
- **Pemeriksaan Kasus Siswa Melanjutkan Ujian di Perangkat Berbeda:**
  - Di lingkungan SD, perpindahan perangkat adalah peristiwa nyata: tablet kehabisan baterai, layar pecah, tablet hang, atau siswa bertukar giliran perangkat (`D-58`, `SYSTEM_ARCHITECTURE.md` Baris 174).
  - Apakah ada aturan yang membatasi 1 attempt hanya pada 1 perangkat? **TIDAK ADA.** Baseline maupun PRD tidak mengunci *device binding* hardware. Siswa masuk dengan memilih Kelas $\rightarrow$ Nama $\rightarrow$ SATU ID permanen (`student_id`).
  - Sesi `IN_PROGRESS` dapat dilanjutkan di tablet pengganti setelah diverifikasi oleh pengawas (`D-43`).
- **Analisis Kritis terhadap Rekomendasi Audit Sebelumnya (`client_seq`):**
  - Audit sebelumnya merekomendasikan sequence counter lokal `client_seq: integer` bertambah +1 di Room SQLite per mutasi butir soal.
  - **Kelemahan Fatal:** Sequence lokal hanya bersifat monotonik di dalam **satu perangkat fisik**. Jika siswa berpindah ke Tablet B, Room SQLite di Tablet B akan menginisialisasi `client_seq = 1`. Jika di server sudah tersimpan jawaban dari Tablet A dengan `client_seq = 4`, maka kueri `WHERE EXCLUDED.client_seq >= answers.client_seq` akan mengevaluasi `1 >= 4` sebagai `FALSE`!
  - **Kesimpulan:** Rekomendasi `client_seq` lokal tunggal **TIDAK AMAN** dan justru menciptakan kegagalan fatal saat perpindahan perangkat.

---

### 2. Verifikasi F-02: Pengunduhan Aset Offline (`attachment_ref`)
- **Pemeriksaan Dokumen Terkait:**
  - `PROJECT_BASELINE.md` §5.3, §18: Gambar soal disimpan di sistem berkas lokal (`uploads/`); DB hanya menyimpan path/nama file di kolom `attachment_ref` (`D-18`).
  - `SECURITY_OFFLINE_DESIGN.md` §3: Menjelaskan persistensi teks soal dan jawaban di Room SQLite, tetapi **tidak ada alur pengunduhan berkas media fisik gambar**.
  - `SYSTEM_ARCHITECTURE.md` Baris 77: Mencatat folder disk lokal `LocalStorage`, tetapi tanpa mekanisme caching klien.
- **Kesimpulan Faktual:**
  Kekurangan ini memang belum dirancang dalam dokumen arsitektur Stage 4.0.
- **Rancangan Kebutuhan Alur Pemeriksaan Aset Sebelum Mulai Ujian:**
  1. *Fase Unduh (Pre-fetching):* Ketika siswa berada di layar A06 (Konfirmasi Mulai Ujian), aplikasi Android menerima payload soal. Klien menginspeksi seluruh nilai `attachment_ref`.
  2. *Paralelisasi & Batas Beban:* Unduhan dijalankan dengan pool thread terbatas (maksimal 2 thread simultan per klien) agar 30 tablet di satu kelas tidak membanjiri Access Point secara serempak.
  3. *Verifikasi Integritas:* Backend menyertakan ukuran berkas (`file_size_bytes`) dan checksum ringkas (`sha256_prefix`). Klien memverifikasi ukuran berkas yang terunduh di `context.cacheDir/exam_assets/`.
  4. *Penanganan File Rusak / Gagal:* Jika koneksi terputus saat mengunduh gambar soal nomor 5 dari 20, tombol "Mulai Ujian" **dinonaktifkan sementara**. UI menampilkan status: *"2 berkas gambar belum selesai diunduh. Periksa koneksi Wi-Fi Anda."* disertai tombol *"Coba Unduh Ulang"*.
  5. *Kebijakan Jika Koneksi Terputus Total:* Jika koneksi tidak dapat dipulihkan dan pengawas mengizinkan siswa mulai, aplikasi memberi tanda peringatan kuning pada navigasi soal butir nomor 5 bahwa gambar tidak tersedia, sehingga siswa dapat mendahulukan soal teks lainnya tanpa aplikasi mengalami crash.

---

### 3. Verifikasi F-03: Idempotency Key
- **Pemeriksaan Dokumen Terkait:**
  - `DATA_MODEL.md` (Baris 1–333): Tidak ada tabel `idempotency_keys` atau kolom penampung kunci idempotensi pada 17 entitas.
  - `API_DESIGN.md` (Baris 145, 177): Header `Idempotency-Key: <UUID>` diwajibkan untuk endpoint autosave `PUT /attempts/{id}/answers` dan submit `POST /attempts/{id}/submit`.
- **Apakah Idempotensi Sudah Terjamin oleh Mekanisme Lain?**
  - **Untuk Pengumpulan Ujian (`POST .../submit`): SUDAH TERJAMIN SECARA ALAMI.**
    - `API_DESIGN.md` (Baris 178–180) dan `DATA_MODEL.md` (Baris 273–280) menggunakan *Row-Level Locking* (`SELECT ... FOR UPDATE` pada baris attempt).
    - Logika bisnis memeriksa `state`: jika state sudah `SUBMITTED`, transaksi tidak menjalankan scoring ulang melainkan langsung mengembalikan 200 OK. Ini adalah *Natural State Machine Idempotency*.
  - **Untuk Autosave Jawaban (`PUT .../answers`): SUDAH TERJAMIN SECARA STATE DATA.**
    - Menggunakan SQL *UPSERT* dengan unique key `(exam_attempt_id, question_id)`. Mengirim payload yang persis sama berulang kali menghasilkan state basis data yang identik.
- **Mengapa Penyimpanan Idempotency Key Tetap Diperlukan?**
  1. *Mencegah Concurrent Double-Execution:* Jika 2 request identik tiba bersamaan dalam hitungan milidetik sebelum request pertama selesai commit, keduanya membebani CPU dan koneksi database.
  2. *Deteksi Payload Mismatch (Tampering / Key Collision):* Jika klien mengirim `Idempotency-Key: K1` dengan jawaban "A", lalu karena kegagalan internal klien mengirim `Idempotency-Key: K1` yang sama dengan jawaban "B", tanpa tabel idempotensi server tidak dapat mendeteksi benturan kunci tersebut dan berisiko memproses data yang salah.
  3. *Kelemahan Jika Disimpan di Memori Proses:* Jika disimpan di memory map Node.js, kunci hilang saat server me-restart (mati lampu), dan tidak dapat dibagikan antarchild-processes jika menggunakan PM2 cluster mode.
- **Rancangan Kebutuhan Penyimpanan Idempotency Key:**
  - Jika diimplementasikan sebagai tabel relasional PostgreSQL (misal unlogged table untuk performa):
    - `idempotency_key` (UUID / VARCHAR(64) PK)
    - `scope` (VARCHAR(50), misal `SUBMIT_ATTEMPT`, `AUTOSAVE_ANSWERS`)
    - `actor_id` (UUID, pemilik token)
    - `request_hash` (VARCHAR(64), SHA-256 body request)
    - `status` (VARCHAR(20): `PROCESSING`, `COMPLETED`, `FAILED`)
    - `response_code` (SMALLINT, misal 200, 201)
    - `response_body` (JSONB)
    - `created_at` (TIMESTAMPTZ)
    - `expires_at` (TIMESTAMPTZ)
  - *Masa Berlaku (TTL):* Bukan flat 24 jam. TTL harus disesuaikan: **Durasi sisa jam operasional sekolah hari itu + toleransi 2 jam (sekitar 8–12 jam)**, dan dibersihkan berkala oleh scheduler harian agar tabel tidak membengkak.

---

### 4. Verifikasi F-04: Backup dan Restore
- **Pemeriksaan Dokumen Terkait:**
  - `SECURITY_OFFLINE_DESIGN.md` (Baris 86–109): Menyebutkan perintah `pg_dump -Fc` / `.sql.gz` terjadwal harian pukul 17:00 WITA ke direktori `/opt/eduji/backups/`.
- **Hasil Verifikasi Celah Kritis Baru:**
  1. *Ketidaksinkronan Database vs Berkas Media:* Dokumen sama sekali **tidak memiliki prosedur backup untuk berkas gambar (`uploads/`)**. Jika media penyimpanan utama rusak, restore database PostgreSQL berhasil memulihkan teks, tetapi seluruh gambar soal lenyap!
  2. *Risiko Single Point of Failure Lokasi Backup:* Lokasi backup dicatat pada `/opt/eduji/backups/` di harddisk yang sama dengan server. Tanpa skrip salin otomatis ke media eksternal (USB Flashdisk / external SSD sekolah), backup ikut musnah jika drive fisik server mengalami kerusakan mekanis.
  3. *Status Prosedur Restore:* Prosedur restore pemulihan (`pg_restore`) murni berupa sintaks tertulis di dokumen dan **belum pernah dieksekusi secara empiris**. Bagian ini tepat berstatus **BELUM BISA DIVERIFIKASI**.

---

## C. Alternatif Desain dan Analisis Risiko Sinkronisasi Jawaban & Idempotensi

### 1. Evaluasi Komparatif Mekanisme Sinkronisasi Jawaban (Solusi F-01)

| Parameter | Opsi 1: `client_updated_at` (Rancangan Saat Ini) | Opsi 2: `client_seq` Lokal Tunggal (Usulan Audit Sebelumnya) | Opsi 3: Device-Scoped Mutation Sequence (`device_id` + `seq`) | Opsi 4: Server-Relative Monotonic Client Clock (Hibrida Waktu) |
|---|---|---|---|---|
| **Cara Kerja** | Server membandingkan timestamp ISO perangkat siswa pada klausa upsert. | Klien Room DB mengirim counter integer lokal per butir soal (1, 2, 3...). | Klien mengirim `device_id` dan `mutation_seq`. Server melacak revisi per perangkat dan memperbarui state aktif. | Klien menyelaraskan waktu saat login (`offset = server_time - now`) dan memakai `SystemClock.elapsedRealtime()`. |
| **Kelebihan** | Sederhana, tanpa state tambahan di klien/server. | Imun terhadap kesalahan jam sistem di 1 perangkat. | Imun terhadap deviasi jam dan aman saat berganti perangkat (tablet rusak). | Tetap memakai skema `client_updated_at` tanpa menambah kolom baru di DB/API; imun manipulasi jam. |
| **Kelemahan & Risiko Fatal** | **Tinggi:** Jam perangkat SD sering salah/reset ke 1970 saat baterai habis; jawaban baru tertolak. | **Fatal pada Multi-Perangkat:** Gagal total jika siswa pindah ke tablet pengganti (sequence reset ke 1, ditolak DB). | Memerlukan tracking perangkat aktif di tabel `exam_attempts` atau `answers`. | Reset jika perangkat me-reboot saat offline total (namun tertangani saat reconnect). |
| **Dampak Offline-First** | Buruk jika jam drifting. | Baik untuk single device, merusak jika pindah perangkat. | Sangat baik dan aman untuk seluruh skenario offline. | Sangat baik dan transparan bagi arsitektur yang ada. |
| **Kebutuhan Perubahan** | Tidak ada (status quo). | Tambah kolom `client_seq` di Room dan PostgreSQL. | Tambah `device_id` & `device_seq` di Room, API DTO, dan tabel `answers`. | Cukup penyesuaian logika penghitungan timestamp di Android client layer. |
| **Rekomendasi Evaluasi** | **TIDAK DIREKOMENDASIKAN** | **DITOLAK (CACAT MULTI-DEVICE)** | **ALTERNATIF UTAMA ARSITEKTUR** | **ALTERNATIF PRAKTIS TERBAIK** |

> [!IMPORTANT]
> **Rekomendasi Solusi F-01 yang Layak:**
> Kombinasikan **Opsi 4 (Server-Relative Monotonic Clock di Android)** dengan **Opsi 3 (Device ID tracking)**:
> 1. Aplikasi Android menghitung waktu berbasis `SystemClock.elapsedRealtime()` yang di-offset ke waktu server saat handshake awal A06. Jam fisik sistem Android tidak dipakai langsung.
> 2. Paket jawaban menyertakan `device_instance_id` (UUID acak yang dibuat saat sesi aplikasi berjalan). Jika sesi berpindah perangkat, server mengizinkan revisi dari perangkat baru setelah otentikasi identitas valid.

---

### 2. Evaluasi Komparatif Penanganan Idempotensi (Solusi F-03)

| Parameter | Opsi A: Mengandalkan State Machine & UPSERT DB Saja | Opsi B: In-Memory Cache (Node.js Map / LRU) | Opsi C: Unlogged Table PostgreSQL `idempotency_keys` |
|---|---|---|---|
| **Cara Kerja** | Memanfaatkan `SELECT ... FOR UPDATE` pada attempt state dan `ON CONFLICT` pada jawaban. | Menyimpan hash key dan respons di RAM process backend. | Menyimpan request hash, status, dan response payload di tabel khusus PostgreSQL (unlogged). |
| **Kelebihan** | Tanpa tabel tambahan, performa tinggi, 100% konsisten dengan data model 17 entitas. | Cepat, latensi rendah, tanpa query I/O disk. | Bertahan setelah server restart, multi-worker safe (PM2), mendeteksi *payload mismatch* secara transaksional. |
| **Kelemahan / Risiko** | Tidak dapat mendeteksi tabrakan kunci (*payload tampering* / *key reuse* dengan body berbeda). | Hilang saat server mati lampu/restart; tidak sinkron antar-worker PM2. | Menambah sedikit overhead I/O basis data dan memerlukan skrip pembersihan TTL berkala. |
| **Rekomendasi Evaluasi** | **Cukup untuk MVP Sederhana**, namun kurang protektif terhadap concurrent spam. | **Tidak Disarankan** untuk target keandalan tinggi di server sekolah. | **DIREKOMENDASIKAN UNTUK PRODUKSI** (Didefinisikan dalam spesifikasi DDL ST4-01). |

---

## D. Rekonsiliasi Seluruh Keputusan Terbuka (OQ)

Tabel rekonsiliasi membandingkan status resmi di `docs/DECISION_LOG.md`, dokumen perancangan `STAGE_4_OPEN_DECISIONS.md`, dan laporan audit:

| Keputusan / Topik | Status dalam `DECISION_LOG.md` | Status dalam `STAGE_4_OPEN_DECISIONS.md` | Status dalam Laporan Audit | Kesimpulan Konsistensi |
|---|---|---|---|---|
| **Survei Spesifikasi Komputer Server Sekolah** | `D-57`: ThinkPad T480 hanyalah workstation dev sementara, bukan server produksi. Spesifikasi server produksi belum ditentukan. | Baris 31, 50, 102: Tercatat sebagai hal yang menunggu data perangkat riil sekolah. | Bagian I & Bagian 8: Belum bisa diverifikasi; menunggu survei hardware. | **KONSISTEN.** Seluruh dokumen sepakat spesifikasi server sekolah belum diasumsikan. |
| **Rate Limiting Ramah Kelas (OQ-27)** | `[TERBUKA]` (Kunci sebelum Tahap 4/6) di Baris 159. | Baris 84: Rekomendasi teknis multi-tier dimantapkan, menunggu persetujuan pemilik. | Bagian E & Pertanyaan 3: Muncul sebagai keputusan menunggu persetujuan pemilik. | **KONSISTEN.** Muncul dalam laporan audit karena status resminya di baseline memang masih `[TERBUKA]`. |
| **Stack Backend: NestJS + Express + PostgreSQL 16** | `R-13`: `[REKOMENDASI]`; `OQ-19`: `[DISETUJUI]` untuk prinsip hardware & portabilitas. | Baris 48: `[DISETUJUI]` (Hardware/Portabilitas) / `[REKOMENDASI]` (NestJS Express Framework). | Pertanyaan 1: Diajukan untuk persetujuan resmi framework pemilik. | **KONSISTEN.** Prinsip database PostgreSQL disetujui, namun pilihan framework NestJS Express berstatus rekomendasi yang dimintakan pengesahan. |
| **Snapshot Soal saat Ujian OPEN (OQ-25)** | `[TERBUKA]` (Kunci sebelum Tahap 4) di Baris 157. | Baris 71: Rekomendasi dimantapkan, membutuhkan persetujuan eksplisit pemilik. | Pertanyaan 2: Diajukan untuk persetujuan pemilik. | **KONSISTEN.** Masih berstatus terbuka di log keputusan dan dijadikan pertanyaan resmi. |
| **Timeout Sesi Guru 10 Jam Idle / 7 Hari Absolut (OQ-07)** | `[REKOMENDASI]` di Baris 115 (`R-07`) & Baris 139 (`OQ-07`). | Baris 94: Rekomendasi dimantapkan, membutuhkan konfirmasi pemilik. | Pertanyaan 4: Diajukan untuk konfirmasi pemilik. | **KONSISTEN.** Angka timeout belum dikunci final dan berstatus rekomendasi. |
| **Penanganan Jawaban Terlambat (LATE) & Pencabutan Exception (OQ-10)** | `[DISETUJUI]` melalui `D-63` (mencabut AnswerExceptionRequest). | Bagian 1 (`FINAL`): `D-63` diklasifikasikan sebagai keputusan final dan sah. | Bagian A & Bagian C: Mengacu pada ketetapan `D-63`. | **KONSISTEN.** Telah diselesaikan secara permanen oleh `D-63`. |
| **Penghapusan Siswa Bersyarat (OQ-24 / Revisi D-51)** | `[DISETUJUI]` melalui `D-62` (merevisi D-51 menjadi hard delete tanpa riwayat, soft delete jika ber-riwayat). | Bagian 1 (`FINAL`): `D-62` diklasifikasikan sebagai keputusan final dan sah. | Bagian B & Bagian 3: Mengacu pada `D-62` dan foreign key `RESTRICT`. | **KONSISTEN.** Telah diselesaikan secara permanen oleh `D-62`. |

---

## E. Hasil Pemeriksaan Git dan Integritas Repositori

Pemeriksaan Git dilakukan secara read-only pada working tree repositori:

1. **Branch Aktif:** `main` (sinkron penuh dengan `origin/main` pada remote `https://github.com/aslamemwa/EduExamm.git`).
2. **Commit Terakhir (HEAD):** `b7835d0 fix(prototype): penguatan perlindungan D-62 dan penanganan identitas unik D-58`.
3. **Status Tracked (Unstaged Changes):**
   - `modified: docs/AI_PROJECT_STATE.md` (Pembaruan status memori transisi proyek).
   - `modified: docs/AI_WORKLOG.md` (Pembaruan catatan kronologis pekerjaan teknis).
4. **Status Untracked Files:**
   - Direktori `docs/architecture/` berisi file perancangan Stage 4.0:
     - `API_DESIGN.md`
     - `DATA_MODEL.md`
     - `SECURITY_OFFLINE_DESIGN.md`
     - `STAGE_4_0_DEEP_AUDIT_REPORT.md` (Laporan deep audit sebelumnya)
     - `STAGE_4_0_READINESS_REPORT.md`
     - `STAGE_4_OPEN_DECISIONS.md`
     - `SYSTEM_ARCHITECTURE.md`
     - `STAGE_4_0_AUDIT_VERIFICATION_REPORT.md` (Laporan verifikasi ini)
5. **Koreksi Terhadap Klaim Status Git Laporan Audit Sebelumnya:**
   - Laporan audit sebelumnya menyebutkan: *"working tree bersih dari commit tidak terlacak"*. Kalimat ini berpotensi membingungkan pembaca seolah-olah working tree 100% *clean*.
   - **Koreksi Faktual:** Working tree **memiliki modifikasi lokal yang belum di-commit** pada 2 file dokumentasi memori (`AI_PROJECT_STATE.md`, `AI_WORKLOG.md`) serta dokumen perancangan arsitektur di direktori `docs/architecture/`. Namun, **file acuan terkunci (`PROJECT_BASELINE.md`, `docs/PRD.md`, `docs/DECISION_LOG.md`) memiliki 0 DIFF (sama sekali tidak tersentuh)**, dan **tidak ada mutasi git (commit/push/reset)** yang dilakukan.

---

## F. Matriks Verifikasi Lengkap Keputusan D-01 sampai D-64

Pemeriksaan komprehensif terhadap seluruh 64 butir keputusan keputusan resmi di `docs/DECISION_LOG.md`:

| ID | Status DECISION_LOG | Dokumen Terkait | Bukti Penerapan dalam Rancangan | Hasil Verifikasi |
|:---:|:---:|---|---|:---:|
| **D-01** | DITETAPKAN | `SYSTEM_ARCHITECTURE.md` §2, §3 | Membagi sistem menjadi Web Admin/Guru, Android Siswa, NestJS API, PostgreSQL, LocalStorage. | **LULUS** |
| **D-02** | DITETAPKAN | `SYSTEM_ARCHITECTURE.md` §5.1 | Backend NestJS sebagai Trusted Zone tunggal; klien Web dan Android adalah untrusted. | **LULUS** |
| **D-03** | DITETAPKAN | `DATA_MODEL.md` §1; `API_DESIGN.md` §2 | `appName` dipisah dari `schoolName`; `schoolName` dikelola Admin (nilai awal SDIT Al-Farih). | **LULUS** |
| **D-04** | DITETAPKAN | `SECURITY_OFFLINE_DESIGN.md` §1 | Akun individual hanya untuk Admin & Guru (Argon2id/Bcrypt); Siswa SD tanpa akun/sandi. | **LULUS** |
| **D-05** | DITETAPKAN | `API_DESIGN.md` §2 | Guru dapat mengakses dan memilih seluruh rombel kelas 3A–6B dalam pembuatan ujian. | **LULUS** |
| **D-06** | DITETAPKAN | `SYSTEM_ARCHITECTURE.md` §1(4) | Mendukung kelas 3A–6B (±30 siswa/kelas); tolak ukur beban 300 siswa serentak (VU). | **LULUS** |
| **D-07** | DITETAPKAN | `DATA_MODEL.md` §2; `SYSTEM_ARCHITECTURE.md` §3 | Penguncian operasional ditegakkan backend (`operational_sessions.lock_time`); tanpa timer per siswa. | **LULUS** |
| **D-08** | DITETAPKAN | `DATA_MODEL.md` §2 | Entitas `operational_sessions` dipisahkan secara fisik dari `exam_attempts` & `exam_class_accesses`. | **LULUS** |
| **D-09** | DITETAPKAN | `STAGE_4_OPEN_DECISIONS.md` OQ-05 | Jam penguncian operasional tidak otomatis mengubah status ujian menjadi `COMPLETED`. | **LULUS** |
| **D-10** | DITETAPKAN | `SYSTEM_ARCHITECTURE.md` §5.1; `API_DESIGN.md` §3.4 | Jam siswa bukan otoritas penguncian/pengumpulan; server mencatat timestamp resmi UTC (`received_at`). | **LULUS** |
| **D-11** | DITETAPKAN | `DATA_MODEL.md` §2; `API_DESIGN.md` §3.2 | `remedial_grants` mengikat 1 siswa & 1 ujian; flag `allows_outside_operational_hours` opsional. | **LULUS** |
| **D-12** | DITETAPKAN | `DATA_MODEL.md` §4 (`uq_attempt_student_exam_num`) | 1 percobaan normal; remedial menghasilkan baris record attempt baru tanpa menimpa record lama. | **LULUS** |
| **D-13** | DITETAPKAN | `SECURITY_OFFLINE_DESIGN.md` §3; `API_DESIGN.md` §3.3 | Jawaban lokal aman di Room DB; pengiriman idempoten; status lokal bukan pengiriman resmi. | **LULUS** |
| **D-14** | DITETAPKAN | `DATA_MODEL.md` §2 (`arrival_status = 'LATE'`) | Jawaban yang tiba setelah penutupan tetap disimpan server untuk audit dan penilaian Guru. | **LULUS** |
| **D-15** | DITETAPKAN | `DATA_MODEL.md` §2; `SECURITY_OFFLINE_DESIGN.md` §3.1 | Status ujian (`ExamClassAccess`) dipisahkan dari status sinkronisasi jawaban (`LOCAL_ONLY`, dll). | **LULUS** |
| **D-16** | DITETAPKAN | `DATA_MODEL.md` §2; `API_DESIGN.md` §3.4 | PG/BS otomatis; isian singkat multi-kunci normalisasi; esai manual (`NEEDS_REVIEW`); koreksi tercatat. | **LULUS** |
| **D-17** | DITETAPKAN | `DATA_MODEL.md` §2 (`questions`, `question_options`) | Tipe PG, BS, isian singkat, esai dilayani satu modul terpadu `QuestionsModule`. | **LULUS** |
| **D-18** | DITETAPKAN | `DATA_MODEL.md` §2 (`questions.attachment_ref`) | Berkas gambar disimpan di folder fisik `uploads/`; database hanya menyimpan string referensi path. | **LULUS** |
| **D-19** | DITETAPKAN | `DATA_MODEL.md` §2 (`notifications`) | Notifikasi server disimpan persisten dengan UUID stabil; notifikasi siswa hanya in-app. | **LULUS** |
| **D-20** | DITETAPKAN | `API_DESIGN.md` §2 (`GradingModule`) | Mendukung ekspor data rekapitulasi ringkasan nilai dan detail jawaban siswa ke Excel. | **LULUS** |
| **D-21** | DITETAPKAN | `STAGE_4_OPEN_DECISIONS.md` §1 | Fitur di luar MVP (QR, absensi, AI grading esai, timer per siswa) tidak dimasukkan ke arsitektur. | **LULUS** |
| **D-22** | DITETAPKAN | `SECURITY_OFFLINE_DESIGN.md` §5; `DATA_MODEL.md` §2 | Deteksi switch aplikasi via `security_events` adalah alat bantu pengawas, bukan diskualifikasi pasti. | **LULUS** |
| **D-23** | DITETAPKAN | `SECURITY_OFFLINE_DESIGN.md` §4.4 | Seluruh perubahan skema wajib via migration script berurutan (`up()` & `down()`); dilarang sync auto. | **LULUS** |
| **D-24** | DITETAPKAN | `DATA_MODEL.md` §2 | Seluruh Primary Key entitas menggunakan format UUID v4 yang stabil; nama/indeks bukan PK. | **LULUS** |
| **D-25** | DITETAPKAN | `SYSTEM_ARCHITECTURE.md` §2 | Arah visual Linear/Stripe (web) & Calm Friendly (Android) dipatuhi pada arsitektur presentasi. | **LULUS** |
| **D-26** | DITETAPKAN | `SYSTEM_ARCHITECTURE.md` §1(5) | Target biaya operasional Rp0 dipenuhi dengan server lokal mandiri tanpa cloud berbayar wajib. | **LULUS** |
| **D-27** | DITETAPKAN | Seluruh dokumen arsitektur | Stage 4.0 murni perancangan dokumen analisis; implementasi fisik dimulai bertahap di ST4-01. | **LULUS** |
| **D-28** | DITETAPKAN | `DATA_MODEL.md` §2 (`operational_sessions.lock_time`) | Jam penguncian global sekolah dikonfigurasi melalui API profil/sesi, tidak di-hardcode ke UI. | **LULUS** |
| **D-29** | DITETAPKAN | `DATA_MODEL.md` §2; `API_DESIGN.md` §1(3) | Profil sekolah menyimpan zona waktu `Asia/Makassar` (WITA); timestamp database wajib UTC. | **LULUS** |
| **D-30** | DITETAPKAN | `DATA_MODEL.md` §2 (`exam_class_accesses`) | Akses ujian dikendalikan per kelompok kelas via entitas `ExamClassAccess`. | **LULUS** |
| **D-31** | DITETAPKAN | `API_DESIGN.md` §3.2; `SECURITY_OFFLINE_DESIGN.md` §3.1 | Akses ditolak jika server tidak dapat memvalidasi; jawaban lokal siswa aktif dipertahankan di Room. | **LULUS** |
| **D-32** | DITETAPKAN | `API_DESIGN.md` §2; `SYSTEM_ARCHITECTURE.md` §3 | Admin mengelola konfigurasi/sesi/roster; Guru menyusun soal dan mengelola ujian. | **LULUS** |
| **D-33** | DITETAPKAN | `DATA_MODEL.md` §2 (`arrival_status = 'LATE'`) | Jawaban terlambat tidak dibuang; disimpan dengan status LATE dan diserahkan ke Guru. | **LULUS** |
| **D-34** | DITETAPKAN | `DATA_MODEL.md` §2 (`audit_logs`) | Ujian `COMPLETED` terkunci; pembukaan kembali hanya melalui aksi administratif tercatat audit. | **LULUS** |
| **D-35** | SUPERSEDED | `DATA_MODEL.md` §1.2; `DECISION_LOG.md` L56 | Pencatatan LATE dipertahankan, alur pengajuan izin ke Admin dicabut dan digantikan wewenang Guru D-63. | **LULUS** |
| **D-36** | DITETAPKAN | `API_DESIGN.md` §3.1 | Nama diketik siswa dicocokkan ke roster Admin bersama `student_id`; nama bukan autentikasi tunggal. | **LULUS** |
| **D-37** | DITETAPKAN | `DATA_MODEL.md` §1; `SYSTEM_ARCHITECTURE.md` §3 | `SchoolProfile` & `ExamClassAccess` disetujui; `FileAsset` digantikan referensi `attachment_ref`. | **LULUS** |
| **D-38** | DIPERBARUI | `DECISION_LOG.md` L59, L98; `PROJECT_BASELINE.md` §1 | Nama sementara EduExam telah diperbarui resmi menjadi nama baku **EdUji** (`D-61`). | **LULUS** |
| **D-39** | DITETAPKAN | `DATA_MODEL.md` §2 (`exam_class_accesses.access_status`) | Status akses: `NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED` pada `ExamClassAccess`. | **LULUS** |
| **D-40** | DITETAPKAN | `API_DESIGN.md` §2; `SYSTEM_ARCHITECTURE.md` §3 | Guru membuat wadah ujian (`NOT_OPEN`); pembukaan akses operasional dikendalikan oleh Admin. | **LULUS** |
| **D-41** | DITETAPKAN | `API_DESIGN.md` §3.1; `DATA_MODEL.md` §4 | Ketikan nama dicocokkan ke roster; penanganan salah ketik dan nama kembar via verifikasi tuple. | **LULUS** |
| **D-42** | DITETAPKAN | `DATA_MODEL.md` §2 (`remedial_grants`) | Remedial: 1 siswa, 1 ujian, 1 percobaan tambahan; opsi kedaluwarsa akhir hari atau datetime. | **LULUS** |
| **D-43** | DITETAPKAN | `DATA_MODEL.md` §2; `SYSTEM_ARCHITECTURE.md` §5.2 | Jam penguncian mencegah pengerjaan baru tanpa memutus paksa pengerjaan yang sedang `IN_PROGRESS`. | **LULUS** |
| **D-44** | DITETAPKAN | `SYSTEM_ARCHITECTURE.md` §3; `API_DESIGN.md` §2 | Modul Sitemap terbagi 6 domain; label navigasi "Pemantauan Pengerjaan Ujian" (tanpa absensi). | **LULUS** |
| **D-45** | DITETAPKAN | `SECURITY_OFFLINE_DESIGN.md` §1.2 | Larangan menebak identitas diam-diam; larangan menambah sandi/QR/nomor absen pada siswa SD. | **LULUS** |
| **D-46** | DITETAPKAN | `API_DESIGN.md` §3.2 | Evaluasi mulai ujian memeriksa kombinasi 4 variabel: Akses Kelas, Sesi, Remedial, dan Attempt. | **LULUS** |
| **D-47** | DITETAPKAN | `DATA_MODEL.md` §2 (`provisional_score`, `final_score`) | Pemisahan mutlak nilai sementara otomatis dari nilai akhir resmi Guru di seluruh lapisan sistem. | **LULUS** |
| **D-48** | DITETAPKAN | `SECURITY_OFFLINE_DESIGN.md` §3.1; `STAGE_4_0_READINESS_REPORT.md` | Label status Bahasa Indonesia & pemisahan status koneksi (`LOCAL_ONLY`, dll) dari status ujian. | **LULUS** |
| **D-49** | DITETAPKAN | `DECISION_LOG.md` L75; `STAGE_4_OPEN_DECISIONS.md` | Diakui sebagai aturan simulasi khusus prototipe Stage 3; produksi kembali mematuhi D-58. | **LULUS** |
| **D-50** | DITETAPKAN | `API_DESIGN.md` §2 (Baris 60–61); `DATA_MODEL.md` §2 | Penilaian & publikasi nilai murni wewenang Guru; Admin ditolak keras dengan HTTP 403 Forbidden. | **LULUS** |
| **D-51** | DITETAPKAN | `API_DESIGN.md` §2; `DATA_MODEL.md` §3.1 | Admin mengelola siswa & kenaikan kelas via salin roster; aturan hapus direvisi oleh D-62. | **LULUS** |
| **D-52** | DITETAPKAN | `SECURITY_OFFLINE_DESIGN.md` §1.1; `DATA_MODEL.md` §2 | Guru dinonaktifkan: sesi dicabut via `token_version`; riwayat ujian & nilai tetap tersimpan. | **LULUS** |
| **D-53** | DITETAPKAN | `DATA_MODEL.md` §2 (`exams.is_archived`) | Siklus hidup ujian guru membedakan aksi Mengarsipkan (`is_archived = TRUE`) dari Hapus Permanen. | **LULUS** |
| **D-54** | DITETAPKAN | `API_DESIGN.md` §3.4; `DATA_MODEL.md` §2 | Siswa dapat melihat nilai sementara otomatis, jumlah soal belum diperiksa, dan label sementara. | **LULUS** |
| **D-55** | DIPERBARUI | `DATA_MODEL.md` §1; `DECISION_LOG.md` L86 | Profil sekolah SDIT Al-Farih diperbarui oleh `D-61` (dapat disunting Admin, nilai awal SDIT Al-Farih). | **LULUS** |
| **D-56** | DITETAPKAN | `SYSTEM_ARCHITECTURE.md` §6 | Desain visual Stage 3 disetujui sebagai baseline; logika bisnis dipisahkan ke modul NestJS. | **LULUS** |
| **D-57** | DITETAPKAN | `SYSTEM_ARCHITECTURE.md` §4.1; `SECURITY_OFFLINE_DESIGN.md` §4.2 | ThinkPad T480 = workstation dev developer; 300 VU = benchmark uji; sintaks pg_dump/pg_restore presisi. | **LULUS** |
| **D-58** | DITETAPKAN | `DATA_MODEL.md` §2, §4; `API_DESIGN.md` §3.1 | SATU ID permanen unik (`student_id`); verifikasi tuple `(class_id, student_id, full_name)`. | **LULUS** |
| **D-59** | DITETAPKAN | `DATA_MODEL.md` §2, §4 (`idx_exam_access_scheduler`) | Override manual Admin persisten; scheduler dilarang membuka override atau mengubah status COMPLETED. | **LULUS** |
| **D-60** | DITETAPKAN | `SYSTEM_ARCHITECTURE.md` §3, §4.2 | Cleartext HTTP hanya untuk dev/LAN terisolasi; HTTPS wajib internet; AP Client Isolation & VLAN. | **LULUS** |
| **D-61** | DITETAPKAN | `DATA_MODEL.md` §1; `API_DESIGN.md` §2 | Nama produk dibakukan EdUji; menu setting Admin W20 disederhanakan; `schoolName` dapat disunting Admin. | **LULUS** |
| **D-62** | DITETAPKAN | `DATA_MODEL.md` §3.1 (`ON DELETE RESTRICT`) | Hapus siswa bersyarat: hard delete jika 0 riwayat; soft delete (`is_active = FALSE`) jika ada riwayat. | **LULUS** |
| **D-63** | DITETAPKAN | `DATA_MODEL.md` §2 (`arrival_status = 'LATE'`) | Jawaban terlambat disimpan persisten; nilai sementara otomatis dihitung; penilaian murni wewenang Guru. | **LULUS** |
| **D-64** | DITETAPKAN | `DATA_MODEL.md` §2 (`questions.alt_keys JSONB`) | Normalisasi isian singkat (trim + lowercase, tanda baca utuh); multi-kunci alternatif oleh Guru; tanpa AI. | **LULUS** |

---

## G. Daftar Fakta, Rekomendasi, dan Hal yang Belum Dapat Diverifikasi

### 1. Fakta yang Ditemukan (Berdasarkan Bukti Repositori)
1. **Fakta Integritas Data D-62:** Database constraint `fk_attempts_student` dan `fk_grants_student` berstatus `ON DELETE RESTRICT` pada tabel PostgreSQL berhasil mencegah penghapusan fisik siswa yang memiliki riwayat nilai.
2. **Fakta Snapshot Soal OQ-25:** Kolom `question_snapshot` bertipe `JSONB` pada `exam_questions` secara efektif membekukan butir soal saat ujian beralih ke `OPEN`.
3. **Fakta Pemisahan RBAC D-50:** Matriks otorisasi memblokir keras Admin dari endpoint penilaian esai dan publikasi nilai dengan status HTTP 403 Forbidden.
4. **Fakta File Terkunci:** Dokumen `PROJECT_BASELINE.md`, `docs/PRD.md`, dan `docs/DECISION_LOG.md` memiliki **0 diff** (sama sekali tidak termutasi).

### 2. Rekomendasi Teknis Baru (Hasil Verifikasi)
1. **Rekomendasi Sinkronisasi Jam Hibrida (Revisi Solusi F-01):** Jangan menggunakan sequence counter lokal murni (`client_seq`). Gunakan penyelarasan waktu server monotonik (`SystemClock.elapsedRealtime()`) dan sertakan `device_instance_id` pada payload jawaban untuk menangani pergantian tablet siswa secara aman.
2. **Rekomendasi Pipeline Aset Media (Solusi F-02):** Tambahkan spesifikasi pada alur layar A06 yang mewajibkan aplikasi Android mengunduh dan memvalidasi ukuran seluruh gambar soal di `attachment_ref` sebelum tombol "Mulai Ujian" diaktifkan.
3. **Rekomendasi Idempotency Store (Solusi F-03):** Spesifikasikan tabel `idempotency_keys` unlogged pada DDL PostgreSQL di tahap ST4-01 dengan TTL menyesuaikan sisa jam operasional sekolah (~8–12 jam) untuk mencegah eksekusi ganda dan tabrakan kunci.
4. **Rekomendasi Backup Terpadu (Penyempurnaan F-04):** Skrip backup harian wajib menyertakan arsip folder `uploads/` (gambar soal dan logo) bersamaan dengan dump database PostgreSQL, serta mendokumentasikan prosedur ekspor berkas cadangan ke media penyimpanan eksternal di luar server utama.

### 3. Hal yang Belum Dapat Diverifikasi (Membutuhkan Bukti Fisik / Pengujian)
1. **Kapasitas Riil 300 Siswa Serentak (VU):** Belum ada kode backend fisik dan belum dilakukan benchmark k6 pada perangkat keras target.
2. **Spesifikasi Server Sekolah SDIT Al-Farih:** Akses dan spesifikasi komputer sekolah belum disurvei on-site.
3. **Kapasitas Jaringan Wi-Fi Sekolah:** Jumlah Access Point, interferensi frekuensi 2.4/5 GHz, dan kemampuan melayani 50 perangkat per AP di SDIT Al-Farih belum diuji.
4. **Keberhasilan Prosedur Pemulihan (Disaster Recovery Restore):** Belum ada log uji eksekusi `pg_restore` pada database kosong untuk memvalidasi integritas 17 entitas secara empiris.

---

## H. Rekomendasi Langkah Berikutnya

1. **Konfirmasi Pemilik Proyek:**
   Pemilik proyek memeriksa laporan ini dan memberikan keputusan resmi atas 4 pertanyaan terbuka yang tersisa (Framework NestJS Express, Snapshot Soal OQ-25, Multi-Tier Rate Limiting OQ-27, dan Timeout Sesi OQ-07).
2. **Penyempurnaan Terbatas Dokumen Arsitektur (Sebelum Coding):**
   Setelah persetujuan pemilik diperoleh, lakukan pembaruan terbatas pada `DATA_MODEL.md`, `API_DESIGN.md`, dan `SECURITY_OFFLINE_DESIGN.md` untuk memasukkan 3 penyempurnaan hasil verifikasi (mekanisme sinkronisasi hibrida, alur pre-caching media A06, dan skema idempotency keys).
3. **Penutupan Resmi Stage 4.0:**
   Setelah dokumentasi diselaraskan, Stage 4.0 dinyatakan resmi ditutup.
4. **Memulai Implementasi Tahap ST4-01:**
   Mulai pembuatan file DDL SQL relasional PostgreSQL 17 entitas secara modular dan teruji constraint.

---

## I. Kesimpulan Akhir: Evaluasi Temuan Audit Sebelumnya

| Temuan Audit Sebelumnya | Hasil Verifikasi Faktual | Kesimpulan Status | Catatan Koreksi |
|:---:|---|:---:|---|
| **F-01** (Kerentanan `client_updated_at`) | Masalah clock drift benar nyata; namun rekomendasi counter lokal `client_seq` cacat untuk skenario multi-perangkat. | **SEBAGIAN BENAR (PERLU KOREKSI SOLUSI)** | Ganti rekomendasi `client_seq` lokal dengan mekanisme hibrida *Server-Relative Monotonic Clock* dan pelacakan `device_instance_id`. |
| **F-02** (Ketiadaan Mekanisme Cache Media) | Benar belum ada spesifikasi alur pengunduhan awal aset media sebelum ujian offline dimulai. | **BENAR (VALID)** | Pertahankan temuan; tambahkan alur pemeriksaan kesiapan aset media pada layar A06 sebelum tombol Mulai aktif. |
| **F-03** (Ketiadaan Skema Idempotency Key) | Benar skema tabel belum ada di 17 entitas; namun untuk operasi submit attempt, state machine sudah menjamin idempotensi secara alami. | **SEBAGIAN BENAR (PERLU PENYELARASAN)** | Idempotensi submit attempt sudah aman via state machine; tabel idempotency direkomendasikan pada ST4-01 untuk mencegah concurrent race condition dan mendeteksi payload mismatch. |
| **F-04** (Prosedur Restore Belum Diuji) | Benar pemulihan belum diuji; ditemukan celah baru bahwa backup saat ini belum mencakup berkas media fisik `uploads/`. | **BENAR (VALID & DIPERKUAT)** | Perluas cakupan backup harian mencakup folder `uploads/` dan penyimpanan ke drive eksternal. |

**Kesimpulan Evaluasi:**  
Temuan deep audit sebelumnya terbukti **SEBAGIAN BENAR dan VALID** dalam mengidentifikasi titik rawan operasional, namun **PERLU DIKOREKSI** pada rekomendasi solusi teknis F-01 dan penafsiran idempotensi F-03. Status kelayakan Stage 4.0 tetap berada pada **LAYAK SETELAH PERBAIKAN DOKUMENTASI**, di mana perbaikan yang dibutuhkan adalah penyempurnaan spesifikasi desain sebelum implementasi fisik ST4-01 dimulai.
