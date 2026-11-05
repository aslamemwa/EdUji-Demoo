# 10 · KEAMANAN DAN OPERASIONAL: KEAMANAN DATA, KREDENSIAL, JARINGAN, BACKUP, MONITORING & PENANGANAN BENCANA
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT SDIT Al-Farih)**  
**Lokasi Berkas: `Persiapan Pengulangan/10_KEAMANAN_DAN_OPERASIONAL.md`**  
**Tanggal Pencatatan: 5 November 2026**  
**Status: Standar Resmi Keamanan & Operasional (Strict Alignment dengan PRD, Baseline, SECURITY.md, dan Decision Log)**

---

## DAFTAR ISI
1. [Perlindungan Data Siswa](#1-perlindungan-data-siswa)
2. [Password dan Secret](#2-password-dan-secret)
3. [HTTPS, Jaringan, dan Firewall](#3-https-jaringan-dan-firewall)
4. [Backup dan Pemulihan (Disaster Recovery)](#4-backup-dan-pemulihan-disaster-recovery)
5. [Monitoring dan Log (Audit Trails & Security Events)](#5-monitoring-dan-log-audit-trails--security-events)
6. [Penanganan Kerusakan Server & Resiliensi Ujian](#6-penanganan-kerusakan-server--resiliensi-ujian)

---

## 1. PERLINDUNGAN DATA SISWA

> [!IMPORTANT]
> **Dasar Regulasi Proyek:**  
> Sesuai ketetapan `PROJECT_BASELINE.md` §3.3 & §5.11, `docs/SECURITY.md` §1 & §2, serta `docs/DECISION_LOG.md` (`D-45`, `D-58`, `D-62`, `D-70`, `D-73`). Seluruh perlindungan ditegakkan di sisi **Backend API**, bukan sekadar validasi tampilan.

### A. Arsitektur Siswa SD Tanpa Akun Mandiri (`D-58`, Baseline §3.3)
1. **Bebas Akun Mandiri:** Siswa SD tidak dibebani kewajiban membuat akun, mengingat username/kata sandi, mengelola PIN, maupun memindai QR Code (`D-21`, `D-58`).
2. **SATU ID Permanen Siswa:** Administrator mengelola data peserta didik melalui web Admin dan menetapkan SATU ID permanen (`student_id VARCHAR(50) UNIQUE NOT NULL`). Tidak ada istilah ID ganda yang membingungkan siswa (`student_code` vs `id`).
3. **Struktur 8 Rombel Baku (`D-70`):** Peserta didik tersebar pada tepat 8 rombel kelas: **3A, 3B, 4A, 4B, 5A, 5B, 6A, dan 6B** (±30 siswa per rombel).

### B. Validasi Tuple Identitas 3-Variabel & Anti Brute-Force (`D-58`, `D-73`, `OQ-27`)
1. **Alur Masuk Siswa:**  
   Siswa memilih **Rombel Kelas** $\rightarrow$ Siswa memilih **Nama Lengkap** dari daftar roster aktif $\rightarrow$ Siswa memasukkan **SATU ID Permanen** miliknya.
2. **Validasi Backend Mutlak:**  
   Backend memvalidasi kecocokan data terhadap tuple 3-variabel:
   $$\text{Tuple Validasi} = (\text{class\_group\_id}, \text{student\_id}, \text{full\_name})$$
3. **Penyelesaian Nama Ganda Deterministik (`OQ-31`, `D-58`):**  
   Jika di kelas yang sama terdapat lebih dari satu siswa bernama sama (misal "Muhammad Faiz"), sistem membedakannya secara deterministik semata-mata berdasarkan SATU ID permanen ini. Sistem dilarang memilihkan identitas secara diam-diam (`D-45`).
4. **Proteksi Rate Limiting Ketat (`D-73`, `OQ-27`):**  
   Endpoint verifikasi publik (`POST /api/v1/students/verify-identity`) dilindungi pembatasan laju:
   - **Batas:** Maksimal **5 percobaan per 60 detik** (*sliding window*) per IP/klien.
   - **Pelanggaran:** Server mengembalikan HTTP status `429 Too Many Requests` dengan kode error `TOO_MANY_ATTEMPTS` dan penalti cooldown 60 detik.
   - **Pengecualian:** Kegagalan yang disebabkan putusnya jaringan transmisi lokal dikecualikan dari kuota penghitungan kegagalan.

### C. Kerahasiaan Kunci Jawaban (Zero Answer Keys to Client - `SECURITY.md` §1)
1. **Isolasi Kunci:** Lembar soal yang dikirimkan ke aplikasi Android (`GET /api/v1/student-exams/:examId/questions`) **DILARANG KERAS** memuat atribut `answer_key`, `correct_option`, bobot parsial, atau parameter evaluasi lainnya.
2. **Evaluasi Terpusat:** Penilaian butir pilihan ganda (`MULTIPLE_CHOICE`) dan benar/salah (`TRUE_FALSE`) murni dihitung oleh mesin scoring backend saat lembar jawaban diterima.

### D. Kebijakan Penghapusan Siswa Bersyarat (`D-62` merevisi `D-51`)
Wewenang pengelolaan siswa 100% berada pada Admin melalui Web Portal, dengan mekanisme perlindungan arsip akademik:
1. **Kondisi 1 — Belum Memiliki Riwayat:** Jika siswa baru didaftarkan dan **belum pernah mengikuti ujian, belum memiliki lembar jawaban, dan belum memiliki relasi `RemedialGrant`**, Admin diizinkan melakukan penghapusan fisik permanen (**Hard Delete**).
2. **Kondisi 2 — Sudah Memiliki Riwayat:** Jika siswa **telah memiliki riwayat ujian, nilai sementara/akhir, atau riwayat remedial**, Admin **DILARANG** melakukan hard delete. Sistem otomatis menerapkan penonaktifan bersyarat (**Soft Delete**):
   - Kolom `is_active = FALSE` dan `deactivated_at = NOW()`.
   - Siswa yang dinonaktifkan **tidak akan muncul** pada daftar roster aktif di aplikasi Android siswa.
   - Siswa yang dinonaktifkan **tidak dapat digunakan** untuk memulai ujian baru.
   - Seluruh lembar pengerjaan terdahulu (`exam_attempts`), detail jawaban per butir (`student_answers`), nilai rapor, dan log audit **tetap tersimpan utuh dan valid** untuk kebutuhan arsip buku induk sekolah.

---

## 2. PASSWORD DAN SECRET

> [!IMPORTANT]
> **Dasar Regulasi Proyek:**  
> Sesuai ketetapan `docs/SECURITY.md` §3 & §10, `PROJECT_BASELINE.md` §5.1, serta `docs/DECISION_LOG.md` (`D-57`, `D-67`, `D-68`, `OQ-07`).

### A. Kebijakan Zero Default Admin Password (`D-57`, `SECURITY.md` §3)
1. **Dilarang Menanam Password di Repositori:** Dilarang keras menanam kredensial bawaan Admin produksi (seperti `admin / admin123`) di dalam commit Git, berkas seeder database, maupun skrip inisialisasi publik.
2. **First Boot Initialization CLI (`npm run init-admin`):** Akun Administrator utama sekolah wajib diinisialisasi melalui perintah antarmuka terminal interaktif yang aman pada saat sistem pertama kali dipasang di server:
   ```bash
   # Inisialisasi akun Administrator utama di server lokal sekolah
   npm run init-admin
   # Prompt akan meminta username admin dan master password yang aman
   ```
3. **Kebijakan Admin Tunggal Sekolah (`D-67`):**  
   SDIT Al-Farih hanya memiliki 1 (satu) akun Administrator sistem (`role = 'ADMIN'`). Admin sekolah tidak diizinkan membuat akun Administrator baru. Form penambahan staf pada Web Portal (`/staff`) secara eksklusif hanya mengizinkan pembuatan akun Guru (`role = 'TEACHER'`).

### B. Kebijakan Sandi Guru Non-Blocking (`D-68`)
1. **Kredensial Dikelola Admin:** Sandi awal akun Guru dibuat atau diberikan langsung oleh Administrator sekolah saat pendaftaran staf.
2. **Tanpa Pemaksaan Ganti Sandi:** Guru **TIDAK DIWAJIBKAN** mengganti kata sandi saat pertama kali login. Sistem dilarang menerapkan pemblokiran layar (`must_change_password`) yang mengganggu kelancaran proses kerja guru menjelang jam ujian. Fitur ganti kata sandi mandiri disediakan secara opsional di menu profil.

### C. Standar Hashing Kata Sandi
1. **Algoritma Standar:** Password staf dan admin wajib di-hash menggunakan algoritma **Bcrypt** dengan faktor beban (*work factor / salt rounds*) minimum **12 rounds**.
2. **Verifikasi Hash:** Komparasi kata sandi saat autentikasi wajib menggunakan fungsi `bcrypt.compare()` dengan proteksi terhadap serangan *timing attacks*.

### D. Manajemen Rahasia Sistem (Secrets & Environment Variables)
1. **Isolasi Berkas `.env`:** Seluruh kunci rahasia disimpan dalam berkas konfigurasi `.env` pada server dan wajib terdaftar di `.gitignore`. Dilarang menaruh rahasia di berkas `frontend` atau kode Android.
2. **Karakter Kunci Kriptografis Minimum:** Kunci penandatanganan token JWT wajib berukuran minimal **64 karakter acak berentropi tinggi** (dihasilkan melalui utilitas kriptografi):
   ```bash
   # Generator kunci JWT di terminal PowerShell / Bash:
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. **Daftar Kunci Wajib:**
   - `JWT_SECRET`: Menandatangani Access Token.
   - `COOKIE_SECRET`: Menandatangani Refresh Token sesi.
   - `DATABASE_URL`: URI koneksi privat database PostgreSQL dengan kredensial berprivilese terbatas.

### E. Kebijakan Sesi Web Portal Admin & Guru (`OQ-07`, `Baseline` §5.1)
1. **Dual-Token Architecture:**
   - **Access Token (JWT):** Disimpan murni di memori aplikasi peramban (*in-memory*), berumur pendek (15 menit), digunakan untuk otorisasi setiap panggilan API.
   - **Refresh Token:** Disimpan dalam Cookie peramban dengan atribut ketat: `HttpOnly = true`, `Secure = true` (pada produksi), `SameSite = Strict`, dan `Path = /api/v1/auth`.
2. **Batas Masa Berlaku Sesi:**
   - **Idle Timeout (Batas Tidak Aktif):** **10 jam** tanpa aktivitas peramban (`OQ-07`).
   - **Absolute Lifetime (Batas Absolut Sesi):** Maksimal **7 hari** berturut-turut (`OQ-07`). Setelah 7 hari, sesi berakhir dan pengguna wajib login ulang.
3. **Pencabutan Sesi Instan (Revocation):** Sesi pengguna seketika dibatalkan oleh backend apabila akun staf dinonaktifkan oleh Admin atau kata sandi akun direset.

---

## 3. HTTPS, JARINGAN, DAN FIREWALL

> [!IMPORTANT]
> **Dasar Regulasi Proyek:**  
> Sesuai ketetapan `docs/SECURITY.md` §8 & §10, `PROJECT_BASELINE.md` §6 & §10, serta `docs/DECISION_LOG.md` (`D-60`, `D-72`).

### A. Pemisahan Protokol API Android (HTTP Dev vs HTTPS Produksi - `D-60`)
1. **Development & Emulasi Lokal:**  
   Protokol `http://` (Cleartext HTTP) hanya diizinkan secara terbatas pada lingkungan penulisan kode lokal (akses emulator `10.0.2.2` atau server dev lokal) melalui konfigurasi bersyarat `res/xml/network_security_config.xml`.
2. **Produksi Internet & Cloudflare:**  
   Untuk seluruh distribusi aplikasi produksi yang diakses via jaringan internet atau tunnel publik:
   - **Wajib Mutlak HTTPS (TLS 1.2+):** Seluruh komunikasi data antara aplikasi Android siswa dan backend wajib terenkripsi menggunakan sertifikat TLS modern guna menangkal sniffing lembar jawaban dan manipulasi Man-in-the-Middle (MITM).
   - **Cleartext Dilarang:** Atribut Android manifest dikunci: `android:cleartextTrafficPermitted="false"`.

### B. Keamanan Deployment Jaringan LAN Sekolah (`D-60`, `SECURITY.md` §10)
Jika sekolah menjalankan server secara lokal (*on-premise*) menggunakan Access Point (AP) / router Wi-Fi sekolah:
1. **AP Client Isolation Wajib Aktif:**  
   Pengaturan *Client Isolation* pada router / Access Point Wi-Fi sekolah **WAJIB DIAKTIFKAN**. Isolasi ini memblokir komunikasi langsung antar-perangkat (*peer-to-peer*), sehingga siswa tidak dapat melakukan pemindaian IP, ARP spoofing, atau sniffing paket data teman sekelasnya.
2. **Dedicated SSID & VLAN Khusus Ujian:**  
   Direkomendasikan memisahkan jaringan Wi-Fi khusus ujian (misal: SSID `SDIT-UJIAN`) dari jaringan Wi-Fi guru atau tamu, menggunakan alokasi VLAN terisolasi.
3. **Host Firewall Server Sekolah:**  
   Firewall pada komputer server sekolah (Windows Defender Firewall / Linux UFW) wajib dikonfigurasi dengan aturan ketat:
   - **Port PostgreSQL (5432):** DIBLOKIR TOTAL dari subnet siswa/Wi-Fi publik. Hanya boleh diakses oleh proses backend lokal (`127.0.0.1`).
   - **Port Remote Shell / SSH (22 / 3389):** DIBLOKIR TOTAL dari subnet siswa; hanya boleh diakses melalui kabel LAN pengawas atau VPN admin.
   - **Port Terbuka:** Hanya port layanan aplikasi web/API (port `80`, `443`, atau reverse-proxy port `3000`) yang dibuka untuk diakses oleh subnet peserta didik.

### C. Validasi Berkas Gambar Soal & Sanitasi Unggahan (`D-72`, `D-37`)
1. **Batas Ukuran Maksimum 5 MB (`D-72`):**  
   Setiap berkas media ilustrasi butir soal (`Question.attachment_ref`) dibatasi maksimum berukuran **5 MB (5 * 1024 * 1024 byte)**.
2. **Validasi Ganda (Dual-Layer Guard):**  
   Divalidasi secara konsisten di sisi antarmuka Guru (`QuestionForm`) dan ditegakkan secara mutlak di backend API (`MediaController`). Berkas di atas 5 MB ditolak dengan respon HTTP `413 Payload Too Large`.
3. **Whitelist Format MIME:**  
   Hanya tiga format berkas gambar yang sah:
   - `image/jpeg` (`.jpg`, `.jpeg`)
   - `image/png` (`.png`)
   - `image/webp` (`.webp`)
   Seluruh berkas biner lain (termasuk SVG yang berpotensi menyimpan skrip berbahaya, executable `.exe`, skrip `.js`/`.sh`) ditolak mutlak.
4. **Pencegahan Eksploitasi Direktori Statis:**
   - **Nama Berkas Acak:** Berkas yang disimpan diacak menggunakan generator entropi tinggi (`timestamp + random cryptographically secure string`), mencegah tebakan URL oleh pihak luar.
   - **Pencegahan Directory Listing:** Akses langsung ke folder unggahan `/uploads/` tanpa nama berkas spesifik wajib mengembalikan respon HTTP `404 Not Found` atau `403 Forbidden`.

---

## 4. BACKUP DAN PEMULIHAN (DISASTER RECOVERY)

> [!IMPORTANT]
> **Dasar Regulasi Proyek:**  
> Sesuai ketetapan `docs/SECURITY.md` §10 dan `docs/DECISION_LOG.md` (`D-57`). Perintah di bawah ini adalah sintaks resmi PostgreSQL yang teruji dan wajib dipatuhi tanpa spekulasi.

### A. Perintah Resmi Backup & Restore PostgreSQL (`SECURITY.md` §10, `D-57`)

#### 1. Format Custom PostgreSQL (`-Fc`) — Format Utama yang Direkomendasikan
Format biner terkompresi resmi PostgreSQL. Sangat cepat, hemat ruang penyimpanan disk, dan mendukung pemulihan granular (tabel tertentu).
```bash
# ==========================================================
# 1. PERINTAH BACKUP (Custom Format .dump)
# ==========================================================
pg_dump -U postgres -F c -b -v -f /backup/eduexam_backup.dump eduexam_db

# ==========================================================
# 2. PERINTAH RESTORE (Pemulihan ke Database Baru/Kosong)
# ==========================================================
pg_restore -U postgres -d eduexam_db -v /backup/eduexam_backup.dump
```

#### 2. Format Plain SQL Terkompresi Gzip (`.sql.gz`) — Format Cadangan / Portabel
Format teks SQL standar yang dapat diinspeksi secara manual atau dipindahkan lintas arsitektur sistem operasi.
```bash
# ==========================================================
# 1. PERINTAH BACKUP (Plain SQL Gzip)
# ==========================================================
pg_dump -U postgres eduexam_db | gzip > /backup/eduexam_backup.sql.gz

# ==========================================================
# 2. PERINTAH RESTORE (Ekstraksi & Pipe ke PostgreSQL)
# ==========================================================
gunzip -c /backup/eduexam_backup.sql.gz | psql -U postgres -d eduexam_db
```

### B. Prosedur & Jadwal Rutin Operasional Sekolah (Disaster Recovery Plan)
1. **Backup Harian Otomatis:**  
   Dijalankan setiap hari aktif sekolah pukul **17.00 WITA** (setelah sesi ujian harian selesai) melalui utilitas otomatis (Cron Job Linux atau Windows Task Scheduler).
2. **1-Click Backup Pra & Pasca Ujian (Portal Admin):**  
   Sebelum paket ujian dimulai di pagi hari dan setelah penutupan akses di siang hari, Administrator melakukan pencadangan cepat via Portal Admin.
3. **Prinsip Cadangan 3-2-1:**
   - **3 Salinan:** 1 database operasional aktif, 1 berkas dump di harddisk server, 1 berkas dump cadangan.
   - **2 Media Berbeda:** Tersimpan di SSD komputer server lokal dan Flashdisk USB eksternal yang dipegang Kepala Sekolah/Pengawas.
   - **1 Salinan Terisolasi di Luar:** Berkas cadangan terenkripsi diunggah ke penyimpanan cloud privat (Google Drive Admin / Cloudflare R2).
4. **Target Pemulihan Bencana:**
   - **Recovery Time Objective (RTO):** $< 15$ menit. Komputer server cadangan dapat dinyalakan dan mengambil alih operasi dalam 15 menit.
   - **Recovery Point Objective (RPO):** $0$ data jawaban hilang. Berkat arsitektur *Room SQLite Offline-First* pada perangkat Android siswa, seluruh jawaban yang belum terkirim tetap aman di memori ponsel siswa dan otomatis tersinkronkan kembali saat server pulih.

---

## 5. MONITORING DAN LOG (AUDIT TRAILS & SECURITY EVENTS)

> [!IMPORTANT]
> **Dasar Regulasi Proyek:**  
> Sesuai ketetapan `PROJECT_BASELINE.md` §5.11 & §5.8, `docs/SECURITY.md` §1 & §9, serta `docs/DECISION_LOG.md` (`D-22`, `D-35`, `D-50`, `OQ-17`).

### A. Tabel AuditLog (Pencatatan Jejak Operasional & Penilaian)
1. **Sifat Append-Only Immutability:**  
   Tabel `audit_logs` berstatus **hanya-tambah (Append-Only)**. Tidak ada operasi `UPDATE` maupun `DELETE` yang diizinkan pada tabel ini.
2. **Struktur Data Log Audit:**
   - `id`: UUID unik kejadian.
   - `actor_id`: UUID guru atau administrator yang melakukan tindakan.
   - `actor_role`: Peran (`ADMIN` atau `TEACHER`).
   - `action`: Jenis tindakan administratif/akademik:
     - `OPEN_EXAM_ACCESS` (Admin membuka akses ujian kelas)
     - `CLOSE_EXAM_ACCESS` (Admin menutup sementara akses kelas)
     - `FORCE_OPEN_OVERRIDE` (Admin melakukan override paksa buka jadwal)
     - `COMPLETE_EXAM` (Admin menyelesaikan ujian secara permanen)
     - `CORRECT_SCORE` (Guru mengubah nilai koreksi jawaban esai/isian)
     - `GRANT_REMEDIAL` (Guru menerbitkan izin remedial bagi siswa)
     - `REVOKE_REMEDIAL` (Guru mencabut izin remedial)
     - `DEACTIVATE_STUDENT` (Admin menonaktifkan siswa bersyarat)
   - `target_entity`: Nama tabel objek yang diubah (`exam_class_accesses`, `answers`, `remedial_grants`, dll.).
   - `target_id`: ID rekaman yang dipengaruhi.
   - `changes`: Payload JSON yang mencatat **nilai lama (`before`)** dan **nilai baru (`after`)**.
   - `ip_address` & `user_agent`: Bukti jejak perangkat pelaku.
   - `created_at`: Waktu kejadian presisi server (UTC).

### B. Tabel SecurityEvent (Pencatatan Anomali Peserta Didik - `D-22`, `OQ-17`)
1. **Peristiwa Keamanan yang Dicatat:**
   - `APP_SWITCHED`: Terdeteksi aplikasi berpindah latar belakang (siswa mencoba membuka aplikasi peramban, kalkulator, atau split-screen).
   - `VERIFY_IDENTITY_RATE_LIMITED`: Terdeteksi upaya tebakan SATU ID siswa melebihi 5 kali dalam 60 detik dari satu perangkat.
   - `UNAUTHORIZED_ACCESS_ATTEMPT`: Upaya memulai sesi ujian yang belum dibuka atau di luar jadwal izin yang sah.
2. **Prinsip Kejujuran Teknis Deteksi Kecurangan (`D-22`, Baseline §5.11):**  
   - Deteksi perpindahan aplikasi di Android merupakan **upaya observasi teknis terbatas**, **BUKAN jaminan pencegahan mutlak**, dan **BUKAN bukti hukum pasti atas kecurangan siswa** (misalnya: notifikasi alarm telepon atau panggilan telepon darurat dapat memicu event ini secara tidak sengaja).
   - Sistem mencatat kejadian ini ke dalam pusat notifikasi guru pengawas sebagai bahan pertimbangan pengawasan fisik, bukan untuk menjatuhkan vonis otomatis nilai nol oleh sistem.

### C. Kerahasiaan Log & Sanitasi Data Sensitif (`SECURITY.md` §9)
1. **Penyaringan Data Sensitif (Data Sanitization):**  
   Logger backend (Winston / NestJS built-in logger) wajib dilengkapi filter penapis data sensitif.
2. **Data Terlarang Muncul di Log:**
   - Kata sandi plain text (password login guru/admin).
   - Nilai token otorisasi (`Authorization: Bearer <jwt>`) dan cookie rahasia.
   - Kunci jawaban soal (`answer_key`).
   - String koneksi database yang memuat kredensial `postgres://user:password@...`.

---

## 6. PENANGANAN KERUSAKAN SERVER & RESILIENSI UJIAN

> [!IMPORTANT]
> **Dasar Regulasi Proyek:**  
> Sesuai ketetapan `PROJECT_BASELINE.md` §5.5, §5.7, §5.8, `docs/SECURITY.md` §2, §5, §7, serta `docs/DECISION_LOG.md` (`D-33`, `D-43`, `D-50`, `D-57`, `D-59`, `D-63`, `D-69`, `OQ-05`).

### A. Resiliensi Server Down Saat Siswa Sedang Mengerjakan Ujian
1. **Zero Lost Answers via Room SQLite Offline-First (`D-13`, `D-43`):**  
   Setiap kali siswa memilih opsi atau mengetik jawaban di aplikasi Android, jawaban langsung disimpan seketika ke dalam database internal ponsel (*Room SQLite*) dengan status sinkronisasi `LOCAL_ONLY`.
2. **Kemandirian Perangkat:**  
   Seluruh soal dan paket pilihan telah diunduh (*prefetched*) ke memori lokal saat siswa pertama kali menekan tombol mulai ujian. Jika koneksi Wi-Fi putus atau komputer server sekolah mendadak mati (misal: listrik padam):
   - Siswa **tetap dapat membaca soal** dan melanjutkan pengerjaan butir soal berikutnya tanpa terhenti.
   - Jawaban di penyimpanan lokal ponsel **DILARANG KERAS DIHAPUS** oleh sistem dengan alasan apa pun (`D-43`).
3. **Sinkronisasi Otomatis Idempoten:**  
   Ketika komputer server hidup kembali dan jaringan Wi-Fi pulih, modul sinkronisasi latar belakang Android (*WorkManager*) otomatis mengirimkan antrean lembar jawaban ke server secara bertahap. Sistem backend menjamin pengolahan data bersifat idempoten (pengiriman ulang berkali-kali tidak akan menimbulkan duplikasi data atau korupsi skor).

### B. Jam Penguncian Operasional & Integritas Pengerjaan Berjalan (`D-43`, `OQ-01`, `OQ-05`)
1. **Zona Waktu Sekolah (`D-29`):**  
   SDIT Al-Farih berlokasi di Bima, beroperasi pada zona waktu **WITA (`Asia/Makassar`)**. Seluruh evaluasi penguncian operasional harian berpatokan pada waktu server berbasis zona waktu ini.
2. **Aturan Penguncian Operasional (`D-43`):**  
   Ketika jam penguncian operasional sekolah tiba:
   - Penguncian **HANYA MENCEGAH** siswa baru untuk memulai ujian biasa yang belum sempat mereka buka.
   - Penguncian **DILARANG KERAS MEMUTUS ATAU MEMBATALKAN** sesi pengerjaan siswa yang statusnya sudah sedang berjalan (`IN_PROGRESS`).
   - Siswa yang sedang mengerjakan ujian tetap diizinkan menuntaskan seluruh butir soal dan mengirimkan lembar jawabannya hingga tuntas.
3. **Prioritas Override Manual Admin (`D-59`):**  
   Jika Admin melakukan penutupan manual (*Tutup Sementara / Locked Closed*) atau pembukaan paksa (*Force Open*), status tersebut disimpan persisten (`is_manual_override = TRUE`). Scheduler latar belakang otomatis **dilarang membuka kembali** ujian yang sengaja dikunci oleh Admin (`WHERE is_manual_override = FALSE`).
4. **Proteksi Status COMPLETED (`D-59`):**  
   Status ujian `COMPLETED` adalah status terminal permanen yang kebal mutlak dari manipulasi scheduler otomatis. Ujian yang sudah diselesaikan secara permanen oleh Admin tidak dapat diaktifkan kembali oleh sistem tanpa tindakan administratif khusus.
5. **Prioritas Mutlak Penutupan Darurat Global (`D-69`):**  
   Jika Administrator sekolah menekan tombol *Tutup Darurat Sesi Operasional* (`is_manually_closed = TRUE`), penutupan darurat ini **melampaui (*supersedes*) status buka kelas apa pun**, sehingga seluruh akses ujian baru di seluruh sekolah terhenti seketika.

### C. Penanganan Jawaban Terlambat (`arrival_status = 'LATE'`, `D-33`, `D-63`)
Jika lembar jawaban siswa tiba di server setelah jam operasional ditutup (misalnya akibat kendala sinyal ponsel atau server lokal baru selesai dihidupkan pasca-padam listrik):
1. **Jawaban Tidak Dibuang (`D-33`):**  
   Server **TETAP MENERIMA DAN MENYIMPAN** seluruh lembar jawaban secara persisten ke dalam database. Server mencatat waktu penerimaan aktual (`received_at`) dan menyematkan penanda:
   $$\text{arrival\_status} = \text{'LATE'}$$
2. **Kalkulasi Nilai Sementara Otomatis (`D-63`):**  
   Sistem scoring otomatis backend tetap menghitung nilai butir pilihan ganda dan benar/salah untuk menghasilkan nilai sementara (`provisional_score`), sedangkan butir soal esai ditandai menunggu koreksi Guru.
3. **Wewenang Akademik 100% Milik Guru (`D-50`, `D-63`):**  
   - Wewenang penilaian, penyesuaian, dan penetapan nilai akhir lembar jawaban terlambat **murni merupakan hak akademik Guru pengampu mata pelajaran**. Guru dapat menerima nilai tersebut secara penuh atau memberikan penyesuaian nilai sesuai pertimbangan kendala teknis di lapangan.
   - **Admin DILARANG KERAS** menyunting atau memanipulasi nilai akademik siswa.
   - Mekanisme lama yang mengharuskan pengajuan izin ke Admin (*AnswerExceptionRequest* / `OQ-10`) telah resmi **dicabut dan dinyatakan kedaluwarsa (*superseded*)** demi menjaga kemandirian akademik guru.

### D. Penanganan Kerusakan Hardware Server Total (Cold Spare Migration - `D-57`)
Jika komputer server sekolah mengalami kerusakan fisik perangkat keras (motherboard/power supply terbakar) di tengah pekan ujian:
1. **Portabilitas Tanpa Kompilasi Ulang (Zero-Rebuild Deployment - `D-57`):**  
   Arsitektur sistem dibangun dengan portabilitas tinggi. Berpindah ke komputer pengganti (misalnya: laptop cadangan sekolah ThinkPad T480 atau PC staf laboratorium) dapat dilakukan seketika tanpa perlu merombak basis kode:
   ```bash
   # Langkah Cepat Pemulihan di Komputer Cadangan (< 15 Menit):
   # 1. Pastikan Docker / Node.js & PostgreSQL telah terpasang di komputer cadangan
   # 2. Ambil berkas backup .dump terbaru dari USB flashdisk cadangan
   # 3. Jalankan pemulihan database:
   pg_restore -U postgres -d eduexam_db -v /path/to/eduexam_backup.dump
   # 4. Salin berkas .env dan jalankan aplikasi:
   npm run start:prod
   ```
2. **Penyambungan Kembali Jaringan Siswa:**
   - Jika menggunakan IP Statis LAN: Cukup atur IP komputer cadangan agar sama dengan IP server lama, atau perbarui alokasi DHCP di router sekolah.
   - Jika menggunakan Cloudflare Tunnel: Cukup jalankan perintah token tunnel (`cloudflared tunnel run <token>`) di komputer cadangan, dan seluruh domain publik langsung terhubung kembali tanpa perlu memperbarui aplikasi di HP siswa.

---

## 7. MATRIKS KEPATUHAN KEPUTUSAN PROYEK (DECISION TRACEABILITY MATRIX)

| Topik Keamanan & Operasional | Kode Keputusan Resmi | Status Kepatuhan Dokumen |
| :--- | :--- | :--- |
| **Siswa SD Tanpa Akun & Tuple Identitas** | `D-58`, `D-45`, `OQ-31` | **PATUH 100%** (Tuple 3 variabel, 1 ID Permanen, anti-silent-pick) |
| **Batas Laju Verifikasi Siswa (5x/60s)** | `D-73`, `OQ-27` | **PATUH 100%** (Sliding window 60 detik, HTTP 429) |
| **Penghapusan Siswa Bersyarat** | `D-62` (merevisi `D-51`) | **PATUH 100%** (Hard delete jika baru; Soft delete jika ada riwayat) |
| **Admin Tunggal & Staf Khusus Guru** | `D-67` | **PATUH 100%** (1 Admin, menu registrasi hanya TEACHER) |
| **Sandi Guru Non-Blocking** | `D-68` | **PATUH 100%** (Tanpa pemaksaan ganti kata sandi di login perdana) |
| **Zero Default Admin Password & Init CLI**| `D-57`, `SECURITY.md` §3 | **PATUH 100%** (`npm run init-admin`, dilarang menanam sandi di git) |
| **Sesi Login Web (10 Jam Idle / 7 Hari Max)**| `OQ-07`, `Baseline` §5.1 | **PATUH 100%** (Dual-token JWT + HttpOnly Cookie) |
| **Protokol HTTP Dev vs Wajib HTTPS Prod** | `D-60`, `SECURITY.md` §8 | **PATUH 100%** (TLS 1.2+ di internet, cleartext dev lokal only) |
| **Firewall Server & LAN Isolation** | `D-60`, `SECURITY.md` §10| **PATUH 100%** (AP Isolation, blokir port 5432 & 22 dari siswa) |
| **Batas Ukuran Upload Gambar 5 MB** | `D-72`, `D-37` | **PATUH 100%** (Maks 5 MB, whitelist MIME JPEG/PNG/WebP) |
| **Perintah Backup/Restore PostgreSQL Baku** | `D-57`, `SECURITY.md` §10| **PATUH 100%** (Format `-Fc` `pg_restore` & `.sql.gz` `psql`) |
| **Pelestarian Lembar Jawaban Offline** | `D-13`, `D-43`, `Room` | **PATUH 100%** (Jawaban lokal tidak pernah dihapus) |
| **Jam Penguncian vs Ujian Berjalan** | `D-43`, `OQ-01`, `OQ-05` | **PATUH 100%** (Mencegah mulai baru; tidak memutus `IN_PROGRESS`) |
| **Override Manual & Proteksi COMPLETED** | `D-59`, `D-69` | **PATUH 100%** (Override Admin persisten, COMPLETED kebal scheduler)|
| **Penanganan Jawaban Terlambat (`LATE`)** | `D-33`, `D-63` | **PATUH 100%** (Tersimpan persisten, skor sementara otomatis) |
| **Otoritas Penilaian Murni Milik Guru** | `D-50`, `D-63` | **PATUH 100%** (Guru 100%, Admin dilarang koreksi nilai, pencabutan pengajuan izin)|
| **Portabilitas Deployment Zero-Rebuild** | `D-57` | **PATUH 100%** (Migrasi hardware siap dalam <15 menit) |
