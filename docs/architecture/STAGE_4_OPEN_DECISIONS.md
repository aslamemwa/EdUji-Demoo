# KEPUTUSAN TERBUKA TAHAP 4 (STAGE 4 OPEN DECISIONS) — EdUji (REVISI STAGE 4.0)

**Status Dokumen:** `[REKONSILIASI KEPUTUSAN TERBUKA — HASIL PEMANTAPAN STAGE 4.0]`  
**Tujuan:** Mengidentifikasi secara transparan keputusan yang telah final, rekomendasi teknis yang telah dimantapkan, dan keputusan yang masih membutuhkan persetujuan resmi pemilik proyek sebelum implementasi Stage 4.1 dimulai.  
**Prinsip Utama:** Tidak mengasumsikan keputusan sepihak; tidak mengklaim kapasitas sebelum uji beban riil; dan mematuhi batasan lingkungan server sekolah.

---

## 1. Pemisahan Status Keputusan Arsitektur

```mermaid
flowchart TD
    subgraph FINAL["1. KEPUTUSAN YANG SUDAH FINAL & SAH"]
        D50["D-50: Guru Pemegang Mutlak Penilaian & Publikasi"]
        D57["D-57: Server Mandiri Rp0, Dev ThinkPad T480, Target 300 VU"]
        D58["D-58: Siswa SD Tanpa Akun, SATU ID Permanen"]
        D61["D-61: Nama EdUji Dikunci, schoolName Dikelola Admin"]
        D62["D-62: Hapus Siswa Bersyarat (ON DELETE RESTRICT)"]
        D63["D-63: Jawaban Terlambat LATE Diterima & Dinilai Guru"]
        D64["D-64: Penilaian Jawaban Singkat Multi-Kunci Normalisasi"]
    end

    subgraph REKOMENDASI["2. REKOMENDASI TEKNIS YANG DIMANTAPKAN"]
        R_STACK["Stack: NestJS (Modular Monolith) + Express Adapter + PostgreSQL 16"]
        R_OFFLINE["Offline: Native Android Kotlin + Room SQLite Local Storage"]
        R_RATELIMIT["Rate Limit: Multi-tier (Berdasarkan student_id, Bukan Blokir IP Sekolah)"]
        R_SNAPSHOT["Snapshot Soal: Kolom JSONB Beku pada exam_questions saat OPEN (OQ-25)"]
        R_SYNC["Sinkronisasi: Server-Authoritative Revision & Session Handshake (F-01)"]
        R_PREFETCH["Prefetch Media: Validasi 100% Integritas di A06 Sebelum Mulai (F-02)"]
        R_IDEMPOTENCY["Idempotensi: Logged Table PostgreSQL & Hash Mismatch (F-03)"]
        R_BACKUP["Backup: Paired Backup DB + uploads/ Media & Off-site Sync (F-04)"]
    end

    subgraph PENDING_OWNER["3. KEPUTUSAN YANG MEMBUTUHKAN PERSETUJUAN PEMILIK"]
        P_SERVER["Kondisi & Izin Pemindahan ke Komputer Server Sekolah"]
        P_TIMEOUT["Konfirmasi Timeout Sesi Guru (10 Jam Idle / 7 Hari Absolut, OQ-07)"]
        P_RETENTION["Kebijakan Retensi Arsip Nilai Jangka Panjang (OQ-22)"]
        P_SLA["Ambang Batas Toleransi SLA Pasca Load Test 300 VU (OQ-20)"]
        P_RPO_RTO["Target RPO (1 Hari) & RTO (<30 Menit) Pemulihan Bencana (F-04)"]
        P_TTL["Ambang Batas Retensi TTL Kunci Idempotensi (F-03)"]
    end

    FINAL --> REKOMENDASI
    REKOMENDASI --> PENDING_OWNER
```

---

## 2. Analisis Rinci Keputusan Terbuka (OQ) Terkait Stage 4

---

### OQ-19: Stack Teknologi & Infrastruktur Server
- **Status Dokumen:** `[DISETUJUI]` *(Prinsip Hardware & Portabilitas)* / `[REKOMENDASI]` *(Software Framework)*.
- **Ketetapan Final Pemilik:**
  - Komputer ThinkPad T480 hanyalah *development workstation* sementara milik developer untuk coding dan pengujian awal; **bukan server produksi sekolah** (`D-57`).
  - Target pengujian: 300 siswa serentak (VU).
  - Portabilitas *Zero-Rebuild* wajib dipatuhi (`D-57`).
- **Arah Teknologi yang Disepakati untuk Revisi:**
  - Backend Runtime: **Node.js LTS**.
  - Bahasa Backend: **TypeScript**.
  - Framework Backend: **NestJS (Modular Monolith)**.
  - HTTP Adapter: **NestJS Default Adapter (Express)** sebagai pilihan utama karena kestabilan, kompatibilitas ekosistem middleware (multer, helmet, cookie-parser), dan dokumentasi komunitas terlengkap. Adapter Fastify dievaluasi sebagai opsi alternatif sekunder jika bukti beban riil membutuhkan profiling lanjutan.
  - Database: **PostgreSQL 16**.
  - Klien Web: **Next.js + TypeScript**.
  - Klien Siswa: **Native Android (Kotlin)** dengan **Room SQLite**.
- **Status:** **REKOMENDASI TELAH DIMANTAPKAN, SIAP MENJADI ACUAN IMPLEMENTASI**.

---

### OQ-25: Versi/Snapshot Soal Setelah Dipakai Ujian (`[TERBUKA]`)
- **Konteks:** Guru dapat menyunting bank soal kapan saja (`D-17`, `D-40`). Diperlukan kepastian apakah soal pada ujian yang sedang berlangsung atau sudah selesai ikut berubah jika bank soal diedit guru.
- **Rekomendasi Teknis:**
  - Menyimpan salinan beku (*JSONB snapshot*) pada tabel relasi `exam_questions.question_snapshot` ketika status akses ujian pertama kali beralih ke `OPEN`.
  - Pengerjaan siswa dan koreksi guru membaca dari `question_snapshot` tersebut.
  - **Manfaat:** Nilai dan riwayat akademik siswa terlindungi 100% dari perubahan tidak sengaja oleh guru di bank soal setelah ujian dimulai.
- **Status:** **MEMBUTUHKAN PERSETUJUAN EKSPLISIT PEMILIK PROYEK**.

---

### OQ-27: Mekanisme Perlindungan Siswa & Pencegahan Lockout Kelas (`[TERBUKA]`)
- **Konteks:** Siswa SD tidak memiliki akun mandiri (`D-58`). Verifikasi menggunakan `(class_id, student_id, full_name)`. Seluruh siswa dalam 1 ruang kelas membagi 1 IP Wi-Fi/NAT router yang sama.
- **Koreksi dari Rancangan Sebelumnya:**
  - Rancangan awal menggunakan pembatasan per IP (5 request per 2 menit) yang berisiko **mengunci seluruh kelas jika ada 2 siswa salah ketik**.
- **Rekomendasi Pemantapan:**
  - **Multi-Tier Throttling:**
    - Tier 1 (IP Level): Ambang sangat longgar (misal >120 request per 10 detik per IP) hanya untuk memblokir serangan bot/skrip flooding.
    - Tier 2 (Identity Level): Pembatasan kegagalan 5x berturut-turut diterapkan pada **`class_group_id + student_id`**. Hanya ID siswa yang salah yang mengalami *cooldown* 2 menit; siswa lain di kelas dan IP yang sama tetap dapat masuk dengan lancar.
    - Menerbitkan `attempt_token` kriptografis saat ujian dimulai.
- **Status:** **REKOMENDASI TELAH DIMANTAPKAN, MEMBUTUHKAN PENGESAHAN PEMILIK PROYEK**.

---

### OQ-07: Parameter Timeout Sesi Login Admin dan Guru (`[REKOMENDASI]`)
- **Konteks:** Usulan `R-07` menetapkan masa aktif idle 10 jam dan masa aktif absolut 7 hari dengan refresh token otomatis.
- **Analisis Kebutuhan Sekolah:**
  - Durasi idle 10 jam memastikan guru yang sedang mengawasi ujian atau mengoreksi esai dari pagi hingga sore tidak tiba-tiba ter-logout di tengah pekerjaan.
  - Masa aktif absolut 7 hari memastikan guru tidak perlu mengetik ulang kredensial setiap hari selama pekan ujian sekolah berlangsung.
- **Rekomendasi Teknis:** Menyetujui usulan `R-07` (10 jam idle, 7 hari absolut).
- **Status:** **MEMBUTUHKAN KONFIRMASI PEMILIK PROYEK**.

---

### OQ-20: Ambang Batas Performa (SLA) & Strategi Backup Terpadu Database + Media (`[TERBUKA]`)
- **Konteks:** OQ-20 mencakup ambang performa, strategi pencadangan, dan pemulihan bencana (*Disaster Recovery*). `D-57` menetapkan tolak ukur pengujian 300 VU dan sintaks perintah backup `pg_dump -Fc` / `.sql.gz`.
- **Batas Integritas Pernyataan:**
  - **Target 300 siswa adalah target pengujian beban (*benchmark target*), BUKAN klaim kapasitas yang sudah terbukti sebelum uji beban riil dilakukan.**
  - Spesifikasi komputer sekolah belum boleh diasumsikan sebelum data perangkat resmi diperoleh dari pihak sekolah.
- **Rekomendasi Pemantapan Teknis (F-04):**
  - Kriteria Kelulusan Load Test (k6): p95 latency < 2000 ms pada skenario submit batch bersamaan; tingkat error < 0.1%.
  - Jadwal Backup Berpasangan: Eksekusi otomatis harian pukul 17:00 WITA mencakup basis data PostgreSQL (`pg_dump -Fc`) dan arsip folder media fisik (`tar -czf uploads/`) dengan manifes integritas SHA-256.
  - Salinan Sekunder Eksternal: Replikasi otomatis ke drive eksternal USB atau penyimpanan jaringan LAN di luar mesin server utama.
  - Usulan Ambang RPO & RTO: Target RPO $\le$ 1 hari sekolah (0 loss attempt submit) dan target RTO < 30 menit pemulihan.
- **Status:** **MEMBUTUHKAN PERSETUJUAN PEMILIK PROYEK**.

---

### OQ-22: Kebijakan Retensi dan Pembersihan Data (`[TERBUKA]`)
- **Konteks:** Menentukan batas waktu penyimpanan data ujian dan nilai siswa sebelum dipindahkan ke penyimpanan arsip dingin (*cold storage*).
- **Rekomendasi Teknis:**
  - Seluruh data siswa aktif, attempt, dan nilai disimpan di tabel utama selama minimal **3 tahun ajaran** (kebutuhan pelaporan riwayat akademik SD).
  - Penghapusan data siswa yang memiliki riwayat mutlak dilarang (wajib soft delete `D-62`).
- **Status:** **MEMBUTUHKAN PERSETUJUAN PEMILIK PROYEK (Bisa Diputuskan Sebelum Deployment)**.

---

### OQ-33: Parameter Retensi & TTL Kunci Idempotensi (`[TERBUKA]`, F-03)
- **Konteks:** Penentuan masa berlaku (*Time-To-Live / TTL*) bagi record kunci idempotensi pada tabel logged `idempotency_keys` sebelum dibersihkan otomatis oleh scheduler latar belakang.
- **Analisis Kebutuhan Operasional Sekolah:**
  - Rentang ujian berlangsung 60–120 menit; jam operasional harian sekolah berlangsung ~8 jam.
  - Pembersihan terlalu cepat (<2 jam) berisiko gagal mendeteksi retry siswa yang tertahan lama.
  - Penyimpanan terlalu lama (mingguan/bulanan) membebani ukuran basis data dengan ribuan hash autosave.
- **Rekomendasi Teknis:**
  - Menetapkan TTL berbasis jendela sesi operasional: **Masa berlaku sesi operasional hari ujian + buffer 2 jam (sekitar 8–12 jam)**, dengan pembersihan otomatis harian setiap pukul 18:00 WITA.
- **Status:** **MEMBUTUHKAN KONFIRMASI PEMILIK PROYEK**.

---

## 3. Rangkuman Pertanyaan Kunci untuk Persetujuan Pemilik Proyek

Berikut adalah 6 poin keputusan teknis yang siap dimintakan persetujuan kepada pemilik proyek:

1. **Framework Backend:** *Apakah menyetujui arsitektur **NestJS (Modular Monolith) dengan default adapter Express dan database PostgreSQL 16** sebagai fondasi resmi backend EdUji?*
2. **Snapshot Soal (OQ-25):** *Apakah menyetujui pembekuan salinan butir soal (*JSONB snapshot*) pada tabel `exam_questions` saat status ujian dibuka (`OPEN`)?*
3. **Rate Limiting Ramah Kelas (OQ-27):** *Apakah menyetujui mekanisme *multi-tier rate limiting* berbasis tuple `(class_group_id, student_id)` untuk mencegah pemblokiran satu kelas akibat penggunaan Wi-Fi/IP NAT bersama?*
4. **Timeout Sesi Guru (OQ-07):** *Apakah menyetujui batas idle sesi login guru/admin selama 10 jam dan batas absolut 7 hari (`R-07`)?*
5. **Target Pemulihan Bencana RPO & RTO serta Salinan Eksternal (OQ-20, F-04):** *Apakah menyetujui target RPO $\le$ 1 hari kerja, target RTO < 30 menit, dan prosedur pencadangan berpasangan (DB + `uploads/`) dengan salinan wajib ke media eksternal di luar server utama?*
6. **Masa Berlaku Retensi Kunci Idempotensi (OQ-33, F-03):** *Apakah menyetujui usulan TTL kunci idempotensi autosave selama sisa jam operasional sekolah hari itu + buffer 2 jam (~8–12 jam)?*
