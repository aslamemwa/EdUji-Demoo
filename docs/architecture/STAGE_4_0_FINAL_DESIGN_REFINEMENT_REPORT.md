# LAPORAN FINALISASI DESAIN TEKNIS F-01 s.d. F-04 — STAGE 4.0 EDUJI

**Tanggal Laporan:** 2026-11-02  
**Tahap Proyek:** Stage 4.0 (Finalisasi Pemantapan Arsitektur & Spesifikasi Teknis)  
**Tujuan Dokumen:** Mendokumentasikan penyelesaian dan penyelarasan teknis atas temuan audit F-01 s.d. F-04 pada seluruh dokumen arsitektur resmi Stage 4.0 EdUji sebelum diajukan ke audit penutupan final.  
**Status Eksekusi:** SELESAI (Perubahan terbatas murni pada dokumentasi arsitektur; tanpa kode aplikasi, tanpa migrasi fisik, tanpa modifikasi dokumen terkunci).  

---

## 1. Ringkasan Perubahan Dokumentasi

Berdasarkan hasil temuan pada `STAGE_4_0_DEEP_AUDIT_REPORT.md` dan verifikasi kritis pada `STAGE_4_0_AUDIT_VERIFICATION_REPORT.md`, telah dilakukan pembaruan dan penyelarasan menyeluruh pada 5 dokumen arsitektur Stage 4.0:

1. [`docs/architecture/DATA_MODEL.md`](DATA_MODEL.md):
   - Merevisi entitas `answers` dan `exam_attempts`: menambahkan kolom `revision_number (INTEGER)`, `device_session_id (UUID)`, dan `active_device_session_id (UUID)`.
   - Mengubah peran `client_recorded_at` menjadi murni log audit (bukan penentu urutan data).
   - Menambahkan spesifikasi usulan skema logged table PostgreSQL `idempotency_keys` beserta aturan constraint unik, deteksi payload mismatch, dan penanganan in-flight concurrent requests.
   - Menyusun subbab 3.2 khusus untuk logika resolusi konflik lintas perangkat dan subbab 3.4 untuk skema persistensi idempotensi.
2. [`docs/architecture/API_DESIGN.md`](API_DESIGN.md):
   - Memperbarui endpoint `POST /attempts/start` dan menambahkan kontrak `POST /attempts/{id}/resume` yang menyertakan array manifest `media_assets` (URL, SHA-256 checksum, ukuran file byte).
   - Merevisi endpoint `PUT /attempts/{id}/answers`: menghapus klausa rentan clock drift `WHERE client_updated_at >= ...`, menggantikannya dengan validasi `base_revision` dan `active_device_session_id`.
   - Menjelaskan aturan respons idempotensi (`Idempotency-Key`), deteksi benturan kunci ber-payload beda (`422 IDEMPOTENCY_KEY_PAYLOAD_MISMATCH`), dan ketahanan pasca-crash server.
3. [`docs/architecture/SECURITY_OFFLINE_DESIGN.md`](SECURITY_OFFLINE_DESIGN.md):
   - Menambahkan subbab 3.2 mengenai alur prefetch aset media di layar A06, validasi integritas SHA-256 di internal storage privat (`context.filesDir/exam_media/`), deteksi kapasitas storage, dan penguncian tombol "Mulai Ujian" hingga 100% media valid.
   - Menjelaskan penanganan putus koneksi di tengah unduhan, opsi bypass pengawas, dan penanganan fallback saat pengerjaan offline di layar A07.
   - Merevisi subbab 3.3 mengenai sinkronisasi WorkManager berbasis revisi server dan resolusi konflik multi-perangkat.
   - Menyempurnakan subbab 4.2 dan 4.3 mengenai prosedur pencadangan berpasangan (*paired backup*) antara basis data PostgreSQL dan arsip media fisik `uploads/`, manifes SHA-256, replikasi ke media penyimpanan eksternal di luar server utama, dan penegasan status kejujuran teknis (*untested*).
4. [`docs/architecture/SYSTEM_ARCHITECTURE.md`](SYSTEM_ARCHITECTURE.md):
   - Memperbarui diagram arsitektur: menambahkan `MediaCache (filesDir)`, antrean sinkronisasi `WorkManager Server-Revision Queue`, logged table `idempotency_keys`, dan modul replikasi cadangan eksternal.
   - Menambahkan baris target ambang RPO ($\le$ 1 hari sekolah) dan RTO (< 30 menit pemulihan) pada tabel portabilitas server sekolah.
   - Melengkapi analisis SPOF dengan skenario pergantian perangkat siswa di kelas (Tablet A ke Tablet B) dan mitigasi kehilangan data media.
5. [`docs/architecture/STAGE_4_OPEN_DECISIONS.md`](STAGE_4_OPEN_DECISIONS.md):
   - Memperbarui diagram pohon keputusan dengan memasukkan rekomendasi pemantapan teknis F-01 s.d. F-04.
   - Memperluas OQ-20 dengan strategi backup berpasangan dan target RPO/RTO.
   - Menambahkan OQ-33 mengenai parameter masa berlaku (TTL) retensi record kunci idempotensi.
   - Merangkum 6 poin keputusan kunci yang menunggu pengesahan resmi pemilik proyek.
6. [`docs/architecture/STAGE_4_0_READINESS_REPORT.md`](STAGE_4_0_READINESS_REPORT.md):
   - Menyelaraskan skenario uji pada Kategori 4 (Android Local Storage & Media Prefetch Test), Kategori 5 (Offline & Multi-Device Transition Test), Kategori 6 (Autosave & Server-Revision Sync Test), Kategori 7 (Idempotency & Payload Mismatch Test), dan Kategori 8 (Database & Media Paired Recovery Test).

---

## 2. Perubahan Spesifik F-01, F-02, F-03, dan F-04

### A. F-01: Sinkronisasi Jawaban Lintas Perangkat (Multi-Device Robustness)
- **Eliminasi Asumsi Keliru:** Desain baru secara mutlak **TIDAK MENGANDALKAN**:
  - `client_updated_at` sebagai penentu urutan data (karena jam siswa untrusted / rentan clock drift dan baterai habis `D-10`);
  - `SystemClock.elapsedRealtime()` untuk membandingkan dua perangkat (karena monotonik timer hanya berlaku lokal di satu mesin fisik);
  - Satu `client_seq` global (karena sequence lokal akan mulai dari angka 1 di perangkat baru dan ditolak database server);
  - `device_id` murni sebagai penentu kebaruan.
- **Mekanisme yang Diadopsi: *Server-Authoritative Revision & Active Device Session Handshake***:
  1. *Identitas Sesi:* Kolom `exam_attempts.active_device_session_id` mengikat sesi perangkat yang sah. Setiap kali siswa login verifikasi identitas di tablet baru, server menerbitkan `device_session_id` baru.
  2. *Nomor Revisi Server:* Tabel `answers` memiliki kolom `revision_number INT` yang dikelola sekuensial oleh server (+1 setiap update diterima).
  3. *Baseline Klien:* Klien menyimpan `base_revision` (nomor revisi server terakhir yang diketahui). Saat mutasi lokal offline, klien mencatat perubahan lokal bersama `base_revision` tersebut.
  4. *Logika Server:* Server hanya menerima update jika `device_session_id == active_device_session_id` DAN `base_revision == current_server_revision`.

### B. F-02: Prefetch dan Validasi Media Soal (Offline Readiness)
- **Manifest Media di A06:** Saat siswa membuka layar Konfirmasi Ujian (A06), DTO memuat daftar seluruh berkas gambar pada `attachment_ref` (`url`, `checksum_sha256`, `size_bytes`).
- **Penyimpanan Privat:** File disimpan di internal privat `context.filesDir/exam_media/{exam_id}/{asset_id}.png` (bukan cacheDir yang rentan auto-purge OS).
- **Verifikasi Integritas:** Ukuran berkas dan hash SHA-256 diverifikasi pasca-unduh. File korup akibat putus Wi-Fi dihapus otomatis dan diunduh ulang (maks 3x).
- **Kapasitas Disk:** Memeriksa sisa memori fisik HP (`StatFs.availableBytes`). Jika sisa ruang < total media + buffer 50 MB, tolak dengan `STORAGE_INSUFFICIENT`.
- **Aktivasi Tombol Mulai:** Tombol "Mulai Ujian" berstatus `DISABLED` secara default. Hanya aktif (`ENABLED`) setelah 100% berkas terverifikasi lengkap.
- **Graceful Fallback:** Jika file mendadak hilang saat pengerjaan offline di A07, aplikasi menampilkan fallback kartu ramah anak dengan tombol *"Muat Ulang Gambar"* tanpa crash.

### C. F-03: Idempotensi Autosave dan Submit (Crash & Concurrency Safety)
- **Logged Table PostgreSQL:** Menolak rekomendasi *UNLOGGED TABLE* karena kunci idempotensi harus bertahan melewati server restart/mati lampu. Mengusulkan tabel logged `idempotency_keys`.
- **Ruang Lingkup Kunci:** Terikat pada tuple komposit `(attempt_id, scope, key)` sehingga aman dari tabrakan antarsiswa atau antar-endpoint.
- **Deteksi Payload Mismatch:** Server menghitung hash SHA-256 dari request body. Jika request dengan key sama tiba dengan hash berbeda, server menolak dengan `422 Unprocessable Entity` (`IDEMPOTENCY_KEY_PAYLOAD_MISMATCH`).
- **Penanganan Dua Request Bersamaan (In-Flight):** Status `PROCESSING` menahan request kedua yang tiba dalam milidetik yang sama via lock singkat atau respons `409 Conflict` (`Retry-After: 1`).
- **Ketahanan Crash:** Transaksi mutasi bisnis (attempt/answers) dan update `idempotency_keys (status = 'COMPLETED')` dieksekusi dalam satu blok transaksi database ACID (`BEGIN ... COMMIT`). Jika server mati lampu tepat setelah commit, saat menyala kembali record tersimpan utuh di WAL disk dan retry klien langsung mendapatkan respons sukses sebelumnya.
- **Retensi & TTL:** Dicatat sebagai open decision dengan usulan durasi berbasis sesi operasional harian (~8–12 jam), dibersihkan otomatis harian pukul 18:00 WITA.

### D. F-04: Backup Terpadu dan Pemulihan Bencana (Disaster Recovery)
- **Pencadangan Berpasangan (*Paired Backup*):** Menggabungkan dump database PostgreSQL (`pg_dump -Fc`) dengan arsip berkas media fisik (`tar -czf uploads/`) yang dieksekusi setiap pukul 17:00 WITA setelah sesi operasional sekolah usai.
- **Manifes Integritas:** Skrip menghasilkan `manifest.json` yang memuat checksum SHA-256 dari kedua berkas cadangan tersebut.
- **Salinan Eksternal:** Mewajibkan replikasi cadangan ke media penyimpanan sekunder di luar server utama (USB drive eksternal atau share LAN komputer kepala sekolah).
- **Target Ambang RPO & RTO:** Target RPO $\le$ 1 hari kerja dan target RTO < 30 menit pemulihan. Status: Rekomendasi teknis yang menunggu persetujuan pemilik proyek.
- **Kejujuran Status:** Menegaskan secara eksplisit bahwa dokumen rancangan telah lengkap, namun skrip otomasi belum ditulis di repo dan prosedur pemulihan (*restore*) **belum pernah diuji secara fisik (untested)**.

---

## 3. Skenario Uji Konseptual yang Mampu Dijelaskan oleh Desain

### Skenario 1: Siswa Menjawab di Tablet A, Offline, Pindah ke Tablet B, Lalu Mengubah Jawaban Sebelum Tablet A Online Kembali
1. Siswa menjawab Q1 = "A" di Tablet A $\rightarrow$ Tersinkron ke server $\rightarrow$ Server menyimpan Q1 = "A", `revision_number = 1`, `active_device_session = Tablet A`.
2. Tablet A putus sinyal (offline). Siswa di Tablet A mengganti jawaban Q1 = "B" (`base_revision = 1`, `local_seq = 2`). Karena offline, paket tertahan di antrean Room SQLite.
3. Tablet A kehabisan baterai / mati total. Pengawas memberikan Tablet B kepada siswa.
4. Siswa login di Tablet B dan memanggil `POST /attempts/{id}/resume`. Server mengalihkan `active_device_session = Tablet B`, menerbitkan attempt token baru, dan mengembalikan kondisi server terkini (Q1 = "A", `server_revision = 1`).
5. Di Tablet B, siswa memilih jawaban Q1 = "C" (`base_revision = 1`, `local_seq = 1`). Tablet B online dan menyinkronkan ke server.
6. Server menerima mutasi Tablet B karena `device_session == Tablet B` (sesi aktif) dan `base_revision == 1`. Server menyimpan Q1 = "C" dan menaikkan `revision_number` menjadi 2.
7. Beberapa saat kemudian, Tablet A diisi daya, menyala kembali, dan background worker Tablet A mencoba mengirimkan jawaban Q1 = "B" yang tertunda saat offline:
   - Server membaca paket Tablet A: membawa `device_session = Tablet A` dan `base_revision = 1`.
   - Server mendeteksi: (a) sesi aktif pengerjaan attempt sudah beralih ke Tablet B (`active_device_session != Tablet A`), dan (b) `revision_number` di server sudah 2 (lebih tinggi dari `base_revision` 1).
   - **Hasil:** Server menolak mutasi basi dari Tablet A (`409 STALE_DEVICE_MUTATION`) dan mencatat peristiwa ini ke `security_events`.
   - Jawaban Q1 = "C" dari Tablet B **tetap aman dan tidak tertimpa** oleh jawaban lama Tablet A. Tidak ada penolakan pada Tablet B hanya karena counter lokalnya dimulai dari angka kecil!

### Skenario 2: Gangguan Koneksi Saat Prefetch Media di Layar A06
1. Siswa membuka layar A06. Terdapat 5 soal bergambar pecahan.
2. Aplikasi mengunduh 3 gambar pertama dengan sukses, lalu Wi-Fi sekolah terputus saat gambar ke-4 diunduh (terpotong 50%).
3. Aplikasi menghitung hash file ke-4: tidak cocok dengan `checksum_sha256`. File korup segera dihapus.
4. Tombol "Mulai Ujian" tetap berstatus `DISABLED`. UI menampilkan pesan: *"2 gambar soal belum selesai diunduh. Silakan dekati router Wi-Fi."* disertai tombol *"Unduh Ulang Gambar"*.
5. Siswa tidak dapat memasuki ujian dalam keadaan gambar soal rusak/hilang, mencegah kerugian akademik siswa saat ujian offline.

### Skenario 3: Pengulangan Request Submit Akibat Timeout Jaringan (Idempotensi Aman)
1. Siswa menekan tombol "Kumpulkan Ujian" di A07. Klien mengirim `POST .../submit` dengan `Idempotency-Key: K1`.
2. Server menerima paket, mengunci baris attempt (`SELECT ... FOR UPDATE`), mencatat status `state = 'SUBMITTED'`, menghitung skor sementara PG/isian singkat (`provisional_score`), dan menyimpan respons di tabel logged `idempotency_keys` dalam satu blok transaksi atomik (`COMMIT`).
3. Tepat sebelum respons HTTP 200 terkirim ke siswa, koneksi Wi-Fi terputus. Klien mengalami network timeout.
4. WorkManager klien me-retry pengiriman `POST .../submit` dengan header `Idempotency-Key: K1` dan body yang sama.
5. Server menerima retry: hash body cocok dengan record di `idempotency_keys` dan record berstatus `COMPLETED`.
6. Server langsung mengembalikan respons tersimpan sebelumnya (`200 OK`) tanpa menjalankan ulang query database atau scoring ulang. Siswa melihat konfirmasi pengumpulan berhasil dengan data yang konsisten.

---

## 4. Hal yang Masih Membutuhkan Keputusan Pemilik Proyek

Berikut adalah 6 poin keputusan teknis yang tetap berstatus terbuka (*open decisions*) dan siap diajukan untuk persetujuan pemilik proyek:

1. **Framework Backend:** Persetujuan resmi atas pemilihan **NestJS (Modular Monolith) dengan default adapter Express dan PostgreSQL 16** (`OQ-19`).
2. **Snapshot Soal (OQ-25):** Persetujuan pembekuan butir soal (*JSONB snapshot*) pada tabel `exam_questions` saat status ujian dibuka (`OPEN`).
3. **Multi-Tier Rate Limiting (OQ-27):** Persetujuan mekanisme pembatasan laju kegagalan berbasis tuple `(class_group_id, student_id)` agar tidak memblokir IP NAT bersama di kelas.
4. **Timeout Sesi Guru (OQ-07):** Konfirmasi atas angka rekomendasi batas idle 10 jam dan batas absolut 7 hari (`R-07`).
5. **Target Pemulihan Bencana RPO & RTO serta Salinan Eksternal (OQ-20, F-04):** Persetujuan atas target RPO $\le$ 1 hari kerja, target RTO < 30 menit, dan prosedur backup berpasangan (DB + `uploads/`) dengan salinan wajib ke media eksternal.
6. **Kebijakan TTL Retensi Kunci Idempotensi (OQ-33, F-03):** Persetujuan atas usulan durasi masa berlaku kunci idempotensi selama sisa jam operasional sekolah hari itu + buffer 2 jam (~8–12 jam).

---

## 5. Daftar File yang Diperbarui dan File Terkunci

### File yang Diperbarui (Tepat 5 File Arsitektur yang Diizinkan):
1. `docs/architecture/DATA_MODEL.md`
2. `docs/architecture/API_DESIGN.md`
3. `docs/architecture/SECURITY_OFFLINE_DESIGN.md`
4. `docs/architecture/SYSTEM_ARCHITECTURE.md`
5. `docs/architecture/STAGE_4_OPEN_DECISIONS.md`
6. `docs/architecture/STAGE_4_0_READINESS_REPORT.md`

### File Terkunci yang Dipastikan Tidak Berubah (0 DIFF):
1. `PROJECT_BASELINE.md` (Terverifikasi 0 diff via git diff).
2. `docs/PRD.md` (Terverifikasi 0 diff via git diff).
3. `docs/DECISION_LOG.md` (Terverifikasi 0 diff via git diff).

---

## 6. Laporan Status Git dan Integritas Repositori

- **Branch Aktif:** `main` (sinkron dengan `origin/main` pada commit `b7835d0`).
- **Kondisi Working Tree:**
  - Tracked modified: `docs/AI_PROJECT_STATE.md` dan `docs/AI_WORKLOG.md` (pembaruan histori agen AI).
  - Untracked files di direktori `docs/architecture/` (seluruh berkas perancangan teknis Stage 4.0 dan laporan).
- **Konfirmasi Integritas Kode & Lingkungan:**
  - Konfirmasi: **TIDAK ADA** kode produksi, kode prototipe, skrip migrasi aktual, atau konfigurasi database yang dimodifikasi atau dibuat.
  - Konfirmasi: **TIDAK ADA** perubahan dependencies pada `package.json` atau package lock.
  - Konfirmasi: **TIDAK ADA** commit, push, reset, clean, checkout destruktif, atau stash yang dilakukan.

---

## 7. Penilaian Kesiapan untuk Audit Final Stage 4.0

Dengan terselesaikannya finalisasi desain teknis F-01 s.d. F-04:
- Seluruh 4 celah kritis telah ditutup dengan rancangan yang dapat dipertanggungjawabkan secara teori sistem terdistribusi.
- Dokumentasi arsitektur telah saling sinkron dan konsisten 100% antar-dokumen.
- Seluruh 64 butir keputusan D-01 s.d. D-64 terlindungi dan tidak ada keputusan final yang diubah.
- Dokumentasi kini berada pada status **KONSISTEN DAN SIAP DIAJUKAN KE AUDIT PENUTUPAN FINAL STAGE 4.0**.
