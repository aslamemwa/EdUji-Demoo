# RANCANGAN KEAMANAN, MEKANISME OFFLINE & KEANDALAN OPERASIONAL — EdUji (REVISI STAGE 4.0)

**Status Dokumen:** `[RANCANGAN TEKNIS — HASIL PEMANTAPAN STAGE 4.0]`  
**Tujuan:** Mendefinisikan arsitektur keamanan, mitigasi pemblokiran IP bersama di sekolah (NAT collision), penyimpanan offline-first Android, keandalan server saat listrik/koneksi putus, serta prosedur pencadangan dan pemulihan database.  
**Acuan Utama:** [`PROJECT_BASELINE.md`](../../PROJECT_BASELINE.md) · [`docs/SECURITY.md`](../SECURITY.md) · Keputusan D-01 s.d. D-64 (`DECISION_LOG.md`).

---

## 1. Arsitektur Autentikasi & Otorisasi

### 1.1 Autentikasi Admin dan Guru (Akun Kredensial, `D-04`)
- **Penyimpanan Password:** Menggunakan algoritma hash **Argon2id** (atau Bcrypt work factor $\ge 12$). Password dalam bentuk teks biasa (*plaintext*) dilarang keras dicatat pada log aplikasi.
- **Manajemen Sesi:**
  - **Access Token:** JWT berumur pendek (*short-lived*, misal 15 menit), ditandatangani secara kriptografis oleh server.
  - **Refresh Token:** Disimpan di cookie browser `HttpOnly`, `Secure`, `SameSite=Strict`. Timeout idle 10 jam dan batas sesi absolut 7 hari (`R-07`, `OQ-07`).
  - **Pencabutan Sesi Seketika:** Jika akun guru dinonaktifkan oleh Admin (`D-52`) atau password direset, kolom `token_version` pada tabel `users` diubah sehingga semua token lama langsung ditolak oleh NestJS `JwtAuthGuard`.

### 1.2 Identitas Siswa Menggunakan SATU ID Permanen (`D-58`)
- Siswa SD **tidak memiliki akun pribadi, username, atau password** (`D-04`, `D-58`).
- Siswa masuk melalui alur: Pilih Kelas $\rightarrow$ Pilih Nama dari roster $\rightarrow$ Verifikasi SATU ID permanen (`student_id`, misal NIS/NISN).
- Server menerbitkan token pengerjaan berbatas (*scoped attempt token*) yang hanya dapat digunakan untuk attempt tersebut dan otomatis dicabut hak mutasinya setelah ujian berstatus `SUBMITTED`.

---

## 2. Solusi Rate Limiting Ramah Sekolah (Mencegah Pemblokiran Kelas Akibat IP NAT Bersama)

> [!CAUTION]
> **Risiko Nyata di Lingkungan Sekolah:**
> Di sekolah dasar, seluruh tablet/HP siswa dalam satu ruang kelas (30 siswa) terhubung ke **Access Point / Router Wi-Fi yang sama**. Seluruh perangkat tersebut membagi **SATU Alamat IP Publik / IP NAT yang sama**.
> 
> Jika sistem menerapkan pembatasan laju (*rate limiting*) berbasis IP secara naif (misalnya "maksimal 5 request per 2 menit per IP"), maka ketika 2 atau 3 siswa salah mengetik ID permanennya, **SELURUH KELAS AKAN TERKUNCI DAN GAGAL MASUK UJIAN**.

### Solusi Rate Limiting Berjenjang (*Multi-Tier Rate Limiting*):

```mermaid
flowchart TD
    Req[Request Masuk: POST /students/verify-identity] --> Tier1{Tier 1: Global DoS Filter\nBeban Ekstrem per IP\nThreshold: > 120 req / 10 detik?}
    Tier1 -- Ya (Serangan Bot Flooding) --> BlockIP[Blokir IP Sementara 1 Menit\nCatat SecurityEvent: IP_FLOOD_ATTACK]
    Tier1 -- Tidak (Trafik Normal Kelas) --> Tier2{Tier 2: Targeted Student Throttle\nKegagalan per Tuple\nstudent_id + class_id?}
    
    Tier2 -- Gagal > 5x berturut-turut --> LockStudent[Cooldown 2 Menit KHUSUS untuk student_id tersebut\nSiswa lain di kelas & IP yang sama TETAP BISA MASUK!]
    Tier2 -- Belum melampaui batas --> ProcessAuth[Proses Verifikasi Kredensial Siswa (D-58)]
```

1. **Tier 1 (Perlindungan DoS Skrip Otomatis):**
   - Ambang batas IP disetel sangat longgar untuk mengakomodasi seluruh siswa sekolah: misalnya **120 request per 10 detik per IP**.
   - Ambang ini hanya terpicu jika ada serangan skrip flooding otomatis, dan tidak akan terpicu oleh 30 siswa yang login bersamaan saat bel ujian berbunyi.
2. **Tier 2 (Perlindungan Brute-Force Berbasis Identitas Siswa):**
   - Pembatasan laju kegagalan diterapkan pada tuple **`class_group_id + student_id`**.
   - Jika satu `student_id` tertentu mengalami kegagalan verifikasi sebanyak 5 kali berturut-turut, sistem memberikan waktu tunggu (*cooldown*) 2 menit **hanya untuk `student_id` tersebut**.
   - **Hasil:** Siswa lain di kelas yang sama tidak terganggu sama sekali dan tetap dapat masuk ujian dengan lancar.

---

## 3. Mekanisme Penyimpanan Lokal Android, Prefetch Media, & Ketahanan Offline-First

### 3.1 Penyimpanan Lokal Fisik (Android Room SQLite)
- Aplikasi Android siswa dibangun dengan prinsip **Offline-First**.
- Ketika siswa menekan tombol opsi (A/B/C/D) atau mengetik jawaban singkat:
  1. Jawaban **seketika ditulis ke database lokal Room SQLite** di memori flash internal HP/tablet secara atomik.
  2. Data lokal menyimpan: `question_id`, `answer_value`, `base_revision`, `local_mutation_seq`, `device_session_id`, dan `client_recorded_at`.
  3. UI diperbarui dengan indikator status: `Tersimpan di Perangkat` (`LOCAL_ONLY`, `D-48`).
  4. Proses penyimpanan lokal tidak membutuhkan koneksi internet/jaringan sama sekali.

### 3.2 Alur Prefetch & Validasi Integritas Media Soal Sebelum Ujian (F-02)
Untuk menjamin siswa tidak menemui gambar soal yang rusak (*broken image*) saat ujian offline di kelas:
1. **Daftar Manifest Media:** Saat siswa membuka layar Konfirmasi Ujian (A06), aplikasi menerima metadata ujian beserta array `media_assets` (URL berkas gambar pada `attachment_ref`, ukuran file dalam byte, dan hash `checksum_sha256`).
2. **Penyimpanan Internal Terisolasi:** Berkas diunduh ke direktori penyimpanan internal privat aplikasi: `context.filesDir/exam_media/{exam_id}/{asset_id}.png`. Penggunaan `filesDir` internal (bukan `cacheDir`) mencegah sistem operasi Android menghapus berkas gambar secara sepihak saat memori sistem rendah.
3. **Pemeriksaan Kapasitas Penyimpanan:** Sebelum unduhan dimulai, aplikasi memverifikasi ruang penyimpanan bebas (`StatFs.availableBytes`). Jika sisa ruang < total ukuran media + penyangga aman 50 MB, aplikasi menampilkan galat `STORAGE_INSUFFICIENT` dan meminta siswa membersihkan berkas sebelum ujian.
4. **Validasi Integritas Berkas:** Setiap berkas yang selesai diunduh diverifikasi ukuran byte dan hash SHA-256 fisiknya. Jika hash tidak cocok (akibat putus koneksi di tengah jalan), berkas korup segera dihapus dan dijadwalkan unduh ulang otomatis (maksimal 3x percobaan).
5. **Aktivasi Tombol "Mulai Ujian":** Tombol "Mulai Ujian" pada layar A06 berstatus `DISABLED` secara default. UI menampilkan bilah progres: *"Menyiapkan soal & gambar... (4/5) 80%"*. Tombol **hanya menjadi aktif (ENABLED) setelah 100% berkas media wajib terverifikasi utuh di perangkat**.
6. **Penanganan Kegagalan Jaringan Sebelum Ujian:**
   - Jika koneksi Wi-Fi terputus sebelum unduhan tuntas, tombol tetap terkunci dan muncul opsi *"Coba Unduh Ulang Gambar"*.
   - Jika terjadi kendala jaringan permanen di kelas dan guru pengawas memutuskan ujian harus tetap berjalan, tersedia opsi *Bypass Pengawas* menggunakan PIN darurat pengawas. Soal yang gambarnya belum terunduh diberi kartu penanda: *"Gambar belum selesai diunduh. Hubungi pengawas ruang."* tanpa membuat aplikasi mengalami crash.
7. **Perilaku Jika Media Rusak/Hilang Setelah Ujian Dimulai:** Jika berkas fisik mendadak tidak terbaca di layar pengerjaan A07, UI menampilkan kartu cadangan informatif *"Gagal memuat gambar"* disertai tombol *"Muat Ulang Gambar"* yang membaca kembali memori fisik atau memicu unduh ulang jika sinyal Wi-Fi tersedia.

### 3.3 Antrean Sinkronisasi Latar Belakang & Server-Authoritative Revision (F-01)
- Antrean sinkronisasi dijalankan oleh `WorkManager` dengan jeda debounce (2–3 detik) dan penambahan variasi acak (*jitter* 500–1500 ms) agar 300 siswa tidak membanjiri server pada milidetik yang sama.
- Pengiriman menyertakan header `Idempotency-Key`, `device_session_id`, `base_revision`, dan `local_mutation_seq`.
- **Resolusi Konflik Lintas Perangkat (Tablet A $\rightarrow$ Tablet B):**
  - Urutan mutasi **tidak pernah ditentukan oleh jam perangkat siswa** (`client_updated_at` dihapus dari penentu kebaruan).
  - Server mengelola `revision_number` sekuensial dan `active_device_session_id` pada sesi attempt.
  - Jika siswa berpindah dari Tablet A ke Tablet B (karena baterai Tablet A habis):
    1. Siswa menyambung attempt di Tablet B (`POST /attempts/{id}/resume`). Sesi aktif dialihkan ke Tablet B (`active_device_session = B`).
    2. Tablet B menerima baseline terkini server (`base_revision`).
    3. Jika Tablet B mengubah jawaban saat online, server menaikkan `revision_number`.
    4. Jika Tablet A yang tertinggal menyala kembali dan mencoba mengirim jawaban lama secara tertunda, server mendeteksi `base_revision` Tablet A sudah basi dan sesi Tablet A sudah nonaktif. Server menolak paket Tablet A (`409 STALE_DEVICE_MUTATION`) tanpa menimpa jawaban baru Tablet B.

---

## 4. Keandalan Operasional, Pencadangan, & Pemulihan Bencana (F-04)

### 4.1 Penanganan Mati Lampu & Restart Server Mendadak
- **Kondisi:** Komputer server sekolah mati mendadak akibat pemadaman listrik atau pemadaman genset sekolah.
- **Dampak pada Siswa:**
  - Aplikasi Android siswa **tidak akan crash dan tidak akan menutup lembar ujian**.
  - Siswa tetap dapat membaca butir soal yang sudah tersimpan di cache lokal dan terus menjawab soal.
  - Jawaban tersimpan di memori fisik HP siswa.
- **Prosedur Pemulihan Server (*Crash Recovery*):**
  1. Komputer server diatur *Auto Power On on AC Restore* pada BIOS.
  2. Sistem operasi server secara otomatis menjalankan service PostgreSQL dan service NestJS via **PM2 Process Manager** / Systemd.
  3. Begitu server menyala dan Wi-Fi terhubung kembali, `WorkManager` di perangkat siswa secara otomatis menyinkronkan seluruh jawaban yang tertunda ke database server.
  4. Sesi siswa yang berstatus `IN_PROGRESS` langsung berlanjut normal tanpa ada soal yang ter-reset (`D-43`).

### 4.2 Prosedur Pencadangan Berpasangan Terjadwal (Database & Berkas Media, F-04)
Sesuai arahan `D-57`, pencadangan sistem wajib mencakup basis data relasional dan seluruh berkas fisik yang dirujuk database secara konsisten:
- **Jadwal Eksekusi:** Setiap hari sekolah pukul 17:00 WITA (setelah seluruh jam operasional sekolah dan ujian selesai, saat tidak ada mutasi data aktif).
- **Prosedur Pencadangan Berpasangan (*Paired Atomic Backup*):**
  1. **Dump Database PostgreSQL:**
     ```bash
     pg_dump -U eduji_admin -h localhost -Fc eduji_db > /opt/eduji/backups/db/eduji_db_$(date +%Y%m%d_%H%M%S).dump
     ```
  2. **Arsip Berkas Media Fisik (`uploads/`):**
     ```bash
     tar -czf /opt/eduji/backups/media/eduji_media_$(date +%Y%m%d_%H%M%S).tar.gz -C /opt/eduji/uploads .
     ```
  3. **Pembuatan Manifes Integritas SHA-256:**
     Skrip membuat file manifes `manifest_$(date +%Y%m%d_%H%M%S).json` yang mencatat timestamp, ukuran berkas, dan checksum SHA-256 dari kedua file cadangan tersebut.
- **Salinan di Luar Server Utama (Off-site / Secondary Storage):**
  - Salinan cadangan wajib diekspor ke media penyimpanan fisik sekunder:
    - Opsi A: Sinkronisasi otomatis ke flashdisk/drive USB eksternal yang terpasang pada server.
    - Opsi B: Transfer otomatis via `rsync` terenkripsi ke komputer kepala sekolah/admin pada jaringan LAN sekolah.
- **Retensi Cadangan:** Menyimpan cadangan harian selama 30 hari terakhir. Cadangan di atas 30 hari dibersihkan otomatis, kecuali satu cadangan akhir bulan yang disimpan di folder arsip tahunan.
- **Target RPO & RTO:**
  - *Recovery Point Objective (RPO):* Maksimal 1 hari kerja sekolah (atau 0 data loss untuk ujian tersubmit).
  - *Recovery Time Objective (RTO):* Kurang dari 30 menit sistem pulih penuh pasca-kegagalan fatal hardware.
  - *(Target RPO & RTO ini dicatat sebagai rekomendasi teknis yang menunggu persetujuan resmi pemilik proyek).*

### 4.3 Prosedur Pemulihan Sistem Lengkap dari Cadangan (*Disaster Recovery*)
Jika server utama mengalami kerusakan fatal harddisk atau sistem operasi:
```bash
# 1. Verifikasi Integritas Manifes Backup
sha256sum -c /opt/eduji/backups/manifest_terbaru.json

# 2. Buat Ulang Basis Data Bersih
dropdb -U eduji_admin -h localhost --if-exists eduji_db
createdb -U eduji_admin -h localhost eduji_db

# 3. Pulihkan Data PostgreSQL via pg_restore
pg_restore -U eduji_admin -h localhost -d eduji_db --clean --if-exists /opt/eduji/backups/db/eduji_db_terbaru.dump

# 4. Ekstraksi Berkas Media Fisik ke Folder uploads
rm -rf /opt/eduji/uploads/*
tar -xzf /opt/eduji/backups/media/eduji_media_terbaru.tar.gz -C /opt/eduji/uploads/
chmod -R 750 /opt/eduji/uploads/

# 5. Verifikasi Faktual Pasca-Restore
# Menjalankan script audit row-count untuk memastikan seluruh 17 entitas utuh
# dan seluruh file attachment_ref terbaca secara fisik.
```

> [!WARNING]
> **Status Kejujuran Teknis Prosedur Backup & Restore (F-04):**
> - Cetak biru rancangan: **SUDAH DIDOKUMENTASIKAN LENGKAP**.
> - Skrip otomasi shell: **BELUM DITULIS DI REPO** (baru berupa perintah sintaks).
> - Eksekusi backup riil: **BELUM PERNAH DIJALANKAN DI SERVER SEKOLAH**.
> - Uji restore pemulihan: **BELUM PERNAH DIUJI (UNTESTED)**.
> Status kelayakan pemulihan bencana tetap berstatus **BELUM BISA DIVERIFIKASI** hingga pengujian fisik (*dry-run restore test*) dieksekusi pada tahap implementasi infrastruktur database (ST4-02/ST4-03).

### 4.4 Pembaruan Aplikasi Tanpa Merusak Data Siswa (*Zero-Data-Loss Migration*)
- Pembaruan skema database di masa depan **wajib mutlak menggunakan script migrasi berurutan (*database migrations*)** (`D-23`).
- Dilarang keras menggunakan fitur `synchronize: true` pada TypeORM/Prisma di lingkungan produksi sekolah yang dapat menghapus tabel secara tidak sengaja.
- Setiap migrasi wajib memiliki prosedur *rollback* (`up()` dan `down()`).

---

## 5. Batasan Realistis Mitigasi Kecurangan di Android (Anti-Cheat Boundaries)

> [!WARNING]
> **Prinsip Kejujuran Teknis (`D-21`, `D-22`):**
> Sistem dilarang memberikan klaim palsu bahwa aplikasi Android EdUji mampu memblokir kecurangan 100% pada perangkat pribadi siswa (BYOD non-root).

1. **Yang Diimplementasikan (Mitigasi Praktis Terukur):**
   - Pemasangan `FLAG_SECURE` pada Window Activity untuk mencegah tangkapan layar (*screenshot*) dan perekaman layar (*screen recording*).
   - Penguncian orientasi layar dan deteksi *app-switching* melalui lifecycle event Android `onUserLeaveHint()` dan `onPause()`.
   - Setiap kali siswa meninggalkan aplikasi ujian, server mencatat entri ke tabel `security_events` (tipe `APP_SWITCH_DETECTED`) dengan timestamp dan durasi.
   - Peringatan visual ramah anak di layar siswa saat membuka kembali aplikasi ujian: *"Kamu sempat membuka aplikasi lain. Pengerjaanmu tercatat oleh pengawas ujian."*
2. **Yang Tidak Dijamin (Keterbatasan Platform):**
   - Tidak dapat memblokir secara fisik siswa membuka catatan kertas di meja atau berbisik dengan teman di sebelahnya.
   - Tidak dapat menjamin pemblokiran notifikasi sistem telepon pada HP orang tua siswa tanpa mode kiosk MDM berbayar.
   - Log `security_events` berfungsi sebagai **alat bantu transparansi bagi Guru pengawas**, bukan vonis diskualifikasi otomatis tanpa pertimbangan manusia (`D-22`).
