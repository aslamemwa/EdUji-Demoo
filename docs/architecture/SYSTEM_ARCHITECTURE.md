# SISTEM ARSITEKTUR PRODUKSI — EdUji (REVISI STAGE 4.0)

**Status Dokumen:** `[RANCANGAN ARSITEKTUR TEKNIS — HASIL PEMANTAPAN STAGE 4.0]`  
**Tujuan:** Menetapkan cetak biru arsitektur sistem produksi EdUji yang stabil, andal, realistis, dan hemat biaya untuk sekolah dasar sebelum implementasi backend dan aplikasi native dimulai.  
**Acuan Utama:** [`PROJECT_BASELINE.md`](../../PROJECT_BASELINE.md) · [`docs/PRD.md`](../PRD.md) · [`docs/DECISION_LOG.md`](../DECISION_LOG.md) (Keputusan D-01 s.d. D-64) · Arahan Pemantapan Arsitektur Pemilik Proyek.

---

## 1. Prinsip Utama dan Prioritas Arsitektur

EdUji dirancang untuk sistem ujian digital sekolah dasar (dimulai di SDIT Al-Farih, Bima, NTB) dengan skala tim kecil yang dibantu oleh AI coding agent. Arsitektur mengutamakan:
1. **Keandalan & Stabilitas Ujian Sungguhan:** Aplikasi tidak boleh mengalami crash saat jam ujian; lembar ujian harus selesai tanpa kegagalan fatal.
2. **Nol Kehilangan Data Jawaban (*Zero Data Loss*):** Jawaban siswa tidak boleh hilang akibat fluktuasi sinyal Wi-Fi, aplikasi Android tertutup tiba-tiba, kehabisan baterai, atau proses sinkronisasi latar belakang.
3. **Perlindungan Data & Integritas Akademik:** Nilai, lembar jawaban, dan riwayat siswa terlindungi secara permanen di database (`D-62`). Kunci jawaban tidak pernah bocor ke klien siswa.
4. **Target Pengujian 300 Siswa Bersamaan (*300 VU Benchmark Target*):** Target 300 siswa serentak adalah **tolak ukur pengujian beban (*load testing target*)**, bukan klaim kapasitas yang diasumsikan sebelum pengujian riil pada perangkat dan jaringan sekolah yang sebenarnya.
5. **Biaya Operasional Rendah (Target Rp0, `D-57`):** Menghindari ketergantungan layanan cloud berbayar yang tidak diperlukan. Sistem dirancang untuk dapat berjalan mandiri pada server lokal sekolah.
6. **Realistis & Mudah Dipelihara (*Modular Monolith*):** Menggunakan pola arsitektur *modular monolith* yang terstruktur rapi, bukan *microservices* yang rumit dan rentan kegagalan operasional.
7. **Pilihan Teknologi Berorientasi Keandalan:** Menggunakan framework yang matang, stabil, dan teruji dokumentasinya, bukan mengejar tren semata.

---

## 2. Arah Teknologi Resmi Proyek

Berdasarkan keputusan arsitektur pemilik proyek, tumpukan teknologi resmi adalah:

| Lapisan Sistem | Teknologi Resmi | Peran & Tanggung Jawab | Alasan Pemilihan & Pertimbangan |
|---|---|---|---|
| **Backend Runtime** | **Node.js (LTS)** | Lingkungan eksekusi server backend | Stabil, ekosistem parser JSON asinkron matang, seragam dengan ekosistem TypeScript web. |
| **Backend Language** | **TypeScript** | Bahasa pemrograman backend | *Type safety*, meminimalkan runtime error, refactoring aman dengan bantuan AI coding agent. |
| **Backend Framework** | **NestJS (Modular Monolith)** | Framework aplikasi backend utama | Arsitektur modular terstandarisasi (Modules, Controllers, Services, DTOs, Guards), dependency injection bawaan, mudah diuji (*unit & integration test*), dan sangat terstruktur untuk tim kecil. |
| **HTTP Adapter** | **NestJS Default Adapter (Express)** | Adapter HTTP server | **Pilihan utama:** Ekosistem middleware paling matang, stabilitas tinggi, kompatibilitas library luas (multer, cookie-parser, helmet), dokumentasi komunitas terlengkap. Adapter Fastify dievaluasi sebagai opsi alternatif sekunder jika profil bottleneck HTTP benar-benar terbukti saat load test. |
| **Basis Data Pusat** | **PostgreSQL 16** | Database relasional utama | Transaksional ACID tangguh, integritas Foreign Key ketat (`ON DELETE RESTRICT` untuk `D-62`), dukungan JSONB untuk multi-kunci (`D-64`) dan snapshot soal (`OQ-25`), stabil di lingkungan lokal. |
| **Website Admin & Guru** | **Next.js + TypeScript** | Portal web manajemen & penilaian | SSR/SSG/SPA terpadu, antarmuka responsif (PC/tablet/HP), editor visual gambar & font Arab Sakkal Majalla. |
| **Aplikasi Klien Siswa** | **Native Android (Kotlin)** | Aplikasi ujian siswa SD | Performa tinggi, kontrol siklus hidup aplikasi (*lifecycle*), akses penuh API perangkat Android. |
| **Penyimpanan Lokal Klien** | **Android Room / SQLite** | Penyimpanan offline-first di perangkat | Jawaban tersimpan instan di memori fisik HP/tablet; tidak hilang saat koneksi putus atau aplikasi terhenti (*crash-resilient*). |
| **Protokol Komunikasi** | **REST API over HTTPS (TLS 1.2+)** | Antarmuka komunikasi klien-server | Standar RESTful JSON seragam. HTTPS wajib untuk internet; HTTP hanya diizinkan pada LAN sekolah berisolasi (`D-60`). |

---

## 3. Diagram Arsitektur Sistem Produksi

```mermaid
flowchart TD
    subgraph KLIEN["LAPISAN KLIEN (CLIENT LAYER)"]
        subgraph WebPortal["Web Portal Admin & Guru (Next.js + TS)"]
            AdminWeb["Portal Admin\n(Sekolah, Roster D-62, Akses D-39, Sesi D-28)"]
            TeacherWeb["Portal Guru\n(Bank Soal, Ujian D-40, Esai D-50, Publikasi D-50)"]
        end
        subgraph AndroidApp["Aplikasi Siswa (Native Android Kotlin)"]
            AndroidUI["Antarmuka Ramah Anak SD\n(A00 Beranda, A05 Verifikasi D-58, A06 Prefetch F-02, A07 Pengerjaan)"]
            RoomDB[(Room SQLite Lokal\nOffline-First Storage)]
            MediaCache["Penyimpanan Internal Media\n(filesDir/exam_media/ F-02)"]
            SyncWorker["Background Sync Worker\n(WorkManager Server-Revision Queue F-01)"]
            AndroidUI <--> RoomDB
            AndroidUI <--> MediaCache
            RoomDB --> SyncWorker
        end
    end

    subgraph JARINGAN["JARINGAN & TRANSPORT (D-60)"]
        LAN_WIFI["LAN / Wi-Fi Sekolah\n(AP Client Isolation + Isolated VLAN + IP Statis)"]
        WAN_INTERNET["Internet Publik (Jika Dihubungkan Luar)\n(Wajib HTTPS TLS 1.2+)"]
    end

    subgraph SERVER_SEKOLAH["SERVER SEKOLAH / WORKSTATION (MODULAR MONOLITH)"]
        ReverseProxy["Reverse Proxy / Web Server\n(Nginx / Caddy — Rate Limiting, SSL/TLS, Static Files)"]
        
        subgraph NestJSBackend["NestJS Core Application (Modular Monolith)"]
            AuthModule["AuthModule (Admin/Guru JWT & Identity Sesi)"]
            StudentsModule["StudentsModule (Roster D-58, Hapus Bersyarat D-62)"]
            ExamsModule["ExamsModule (Wadah Ujian D-40, Akses D-39, Override D-59)"]
            QuestionsModule["QuestionsModule (Bank Soal, Multi-Kunci D-64, Snapshot OQ-25)"]
            AttemptsModule["AttemptsModule (Pengerjaan, Autosave Server-Revision, LATE D-63)"]
            GradingModule["GradingModule (Koreksi Esai Guru, Nilai Sementara D-54, Publikasi D-50)"]
            AuditSecurityModule["AuditSecurityModule (AuditLog Append-only, SecurityEvents)"]
            SchedulerModule["SchedulerModule (Auto-lock Sesi Operasional Harian)"]
        end

        LocalStorage["Penyimpanan Media Disk Lokal\n(Uploads Berkas Gambar Soal — D-18, D-37)"]
        PostgresDB[(PostgreSQL 16 Database\nACID Transactions, Logged Idempotency Keys)]
        ExternalBackup["Penyimpanan Cadangan Sekunder (F-04)\n(USB Drive / LAN Network Storage — Paired Backup)"]
    end

    %% Relasi Komunikasi
    AdminWeb --> LAN_WIFI & WAN_INTERNET
    TeacherWeb --> LAN_WIFI & WAN_INTERNET
    AndroidUI --> LAN_WIFI & WAN_INTERNET
    SyncWorker --> LAN_WIFI & WAN_INTERNET

    LAN_WIFI --> ReverseProxy
    WAN_INTERNET --> ReverseProxy

    ReverseProxy --> NestJSBackend
    NestJSBackend --> PostgresDB
    NestJSBackend --> LocalStorage
```

---

## 4. Evaluasi Lingkungan Server & Portabilitas Bebas Hambatan (*Zero-Rebuild*)

### 4.1 Pemisahan Lingkungan Pengembangan vs Lingkungan Server Sekolah
1. **Workstation Pengembangan (ThinkPad T480 Milik Developer):**
   - Digunakan untuk penulisan kode, pengetesan unit/integrasi lokal, dan simulasi fitur.
   - **Bukan server produksi sekolah** (`D-57`).
2. **Server Sekolah (Komputer Milik Sekolah):**
   - Menggunakan komputer milik sekolah setelah izin resmi dari kepala sekolah.
   - **Spesifikasi belum boleh diasumsikan.** Kapasitas 300 siswa serentak adalah target pengujian yang wajib dibuktikan melalui uji beban (*load test*) langsung pada perangkat dan jaringan sekolah yang nyata.

### 4.2 Evaluasi Kebutuhan Portabilitas Server Sekolah

| Aspek Infrastruktur | Kebutuhan Minimum (Estimasi Operasional) | Kebutuhan Direkomendasikan | Catatan Portabilitas & Prosedur |
|---|---|---|---|
| **Sistem Operasi** | Windows 10/11 Pro (64-bit) atau Linux Ubuntu 22.04 LTS | Ubuntu Server 22.04 LTS (Dedicated) | Backend Node.js/NestJS dan PostgreSQL bersifat *cross-platform*; berjalan identik di Windows maupun Linux tanpa perubahan kode (*Zero-Rebuild*, `D-57`). |
| **CPU (Processor)** | 4 Cores, 8 Threads (misal Core i5 Gen 8 / Ryzen 3) | 6-8 Cores (Core i5/i7 Gen 10+ / Ryzen 5+) | Menangani pemrosesan DTO, enkripsi TLS, dan query PostgreSQL bersamaan untuk 300 siswa. |
| **RAM (Memori)** | 8 GB DDR4 | 16 GB DDR4 | 4 GB untuk OS & NestJS, 4–8 GB untuk PostgreSQL *shared buffers* dan *connection pooling*. |
| **Penyimpanan (Disk)** | 128 GB SATA SSD | 256–512 GB NVMe SSD | SSD wajib mutlak untuk kecepatan I/O *write-ahead log* (WAL) saat ratusan siswa submit bersamaan. Harddisk mekanis (HDD) dilarang untuk database utama. |
| **Jaringan LAN / Wi-Fi** | Gigabit Ethernet (1000 Mbps) kabel dari Server ke Switch Utama | Jaringan VLAN khusus Ujian terisolasi | Server **wajib terhubung via kabel LAN Gigabit (Cat6)** ke router/switch utama sekolah; server dilarang menggunakan koneksi Wi-Fi. |
| **Access Point (AP) Wi-Fi** | 3–4 Access Point terdistribusi per gedung kelas | AP Wi-Fi 5 / Wi-Fi 6 (Dual Band 2.4/5GHz) | 1 unit AP komersial rumah tangga tidak mampu melayani 300 siswa. Wajib dibagi: maksimal 50–70 perangkat per Access Point dengan fitur *AP Client Isolation* aktif (`D-60`). |
| **Alamat IP & DNS** | IP Statis Lokal (misal `192.168.1.100`) | IP Statis Lokal + Hostname mDNS (`eduji.local`) | Menghindari perubahan IP server saat router restart. Siswa mengakses via IP statis atau nama domain lokal. |
| **Keamanan Protokol (HTTPS)** | Self-Signed SSL / Root CA Lokal (mkcert) | Sertifikat TLS Resmi jika menggunakan Domain/Tunnel | Untuk LAN tertutup: root certificate dipasang pada master tablet sekolah; untuk akses internet: HTTPS wajib mutlak (`D-60`). |
| **Monitoring & Restart** | Process Manager (PM2 di Windows/Linux atau Systemd Service) | PM2 dengan auto-restart on boot + Log Rotation | Jika listrik padam dan genset menyala, service NestJS dan PostgreSQL otomatis hidup kembali tanpa intervensi manual. |
| **Target RPO & RTO (F-04)** | RPO $\le$ 1 hari sekolah (0 loss attempt submit); RTO < 30 menit | RPO per sesi ujian; RTO < 15 menit | Target ambang pemulihan bencana (*Disaster Recovery*); berstatus rekomendasi teknis menunggu persetujuan pemilik. |

---

## 5. Batas Kepercayaan, Keamanan, dan Risiko Titik Kegagalan Tunggal (*SPOF*)

### 5.1 Batas Kepercayaan (*Trust Boundaries*)
- **Klien Android & Web (Untrusted):**
  - Klien dapat mengalami gangguan sinyal, manipulasi jam perangkat lokal, kehabisan baterai, atau interupsi sistem.
  - Jam perangkat siswa **bukan bukti resmi waktu pengumpulan dan bukan penentu urutan mutasi jawaban** (`D-10`); server menetapkan waktu penerimaan resmi (`received_at` UTC, `D-29`) dan mengelola nomor revisi jawaban (`revision_number`, `F-01`).
  - Kunci jawaban (`answer_key`, `alt_keys`) **dilarang keras dikirim ke klien siswa**; scoring sepenuhnya dilakukan di server.
- **Lapisan Server (Trusted Zone):**
  - Otorisasi RBAC ditegakkan di controller NestJS: Admin ditolak keras (403) dari penilaian akademik (`D-50`).
  - Siswa hanya dapat memanipulasi attempt miliknya sendiri menggunakan `attempt_token` yang sah dan `active_device_session_id` yang aktif.

### 5.2 Analisis Risiko Titik Kegagalan Tunggal (*Single Point of Failure - SPOF*) & Mitigasi

```mermaid
flowchart LR
    subgraph SPOF_RISKS["Titik Rawan Kegagalan Tunggal (SPOF)"]
        SPOF1["1. Pemadaman Listrik Sekolah"]
        SPOF2["2. Router / Switch Utama Mati"]
        SPOF3["3. Beban Berlebih 1 Access Point"]
        SPOF4["4. Crash Mesin Server Utama"]
        SPOF5["5. Tablet Siswa Mati / Rusak (F-01)"]
    end

    subgraph MITIGATIONS["Strategi Mitigasi Arsitektur EdUji"]
        MIT1["UPS Cadangan pada Server & Router\n+ Auto-Resume Siswa di Android"]
        MIT2["Klien Android Mengerjakan via SQLite Lokal\nJawaban Tersimpan di Memori HP (D-13)"]
        MIT3["Distribusi AP: Maks 50-70 HP/AP\n+ AP Client Isolation Aktif (D-60)"]
        MIT4["Paired Backup DB & uploads/ Media (F-04)\n+ Ekspor Cadangan ke Drive Eksternal"]
        MIT5["Server-Authoritative Revision Handshake\nPindah Tablet B Aman Tanpa Data Loss (F-01)"]
    end

    SPOF1 -.-> MIT1
    SPOF2 -.-> MIT2
    SPOF3 -.-> MIT3
    SPOF4 -.-> MIT4
    SPOF5 -.-> MIT5
```

1. **Gangguan Jaringan Wi-Fi / Router:** Klien Android siswa dirancang *offline-first*. Ketika Wi-Fi terputus, siswa tetap dapat membaca butir soal dan gambar yang sudah di-prefetch 100% di layar A06 (`F-02`) dan memilih jawaban yang langsung tersimpan di Room SQLite lokal. Tidak ada dialog galat yang menghentikan pengerjaan siswa.
2. **Keterlambatan Akibat Jaringan:** Jika koneksi baru pulih setelah jam ujian ditutup oleh Admin, jawaban yang dikirim tetap disimpan persisten oleh server dengan penanda `arrival_status = 'LATE'` dan masuk penilaian normal oleh Guru (`D-33`, `D-63`).
3. **Mati Lampu Mendadak:** Komputer server wajib dipasang UPS (Uninterruptible Power Supply). Jika server sempat mati, NestJS dan PostgreSQL diatur auto-restart on boot via PM2/Systemd, dan sesi pengerjaan siswa yang berstatus `IN_PROGRESS` dapat langsung dilanjutkan tanpa mengulang dari awal (`D-43`).
4. **Perpindahan Perangkat Siswa (Tablet A Mati $\rightarrow$ Pindah Tablet B, F-01):** Jika tablet siswa kehabisan baterai atau rusak di tengah ujian, siswa dapat melanjutkan pengerjaan di tablet cadangan dengan login ulang. Server mengalihkan `active_device_session_id` ke tablet B dan mengirimkan baseline revisi terakhir. Jawaban lama dari tablet A yang menyala terlambat tidak akan menimpa jawaban baru dari tablet B.
5. **Kehilangan Data Akibat Kerusakan Disk Server (F-04):** Mitigasi melalui prosedur pencadangan harian berpasangan (*paired backup*) antara database PostgreSQL (`pg_dump -Fc`) dan berkas media fisik (`uploads/`) dengan manifes integritas SHA-256 yang diekspor ke media penyimpanan sekunder di luar server utama.

---

## 6. Pembagian Tanggung Jawab Komponen (*Separation of Concerns*)

- **Next.js (Web Admin & Guru):**
  - Bertanggung jawab murni atas presentasi antarmuka, validasi form di sisi klien, manajemen state lokal antarmuka, rendering editor canvas resize gambar soal, dan integrasi font Arab Sakkal Majalla.
  - Berkomunikasi ke NestJS melalui REST API JSON terotentikasi cookie/JWT.
- **NestJS (Backend Application Core):**
  - Bertanggung jawab atas seluruh logika bisnis, otorisasi RBAC (Admin vs Guru), validasi DTO, perhitungan nilai otomatis multi-kunci (`D-64`), evaluasi akses ujian 4 variabel (`D-46`), penerbitan token sesi pengerjaan, manajemen transaksi database, pencatatan AuditLog append-only, dan background scheduler penguncian operasional.
- **PostgreSQL 16 (Relational Database):**
  - Bertanggung jawab atas persistensi data relasional, penegakan integritas Foreign Key (`ON DELETE RESTRICT` pada siswa ber-riwayat, `D-62`), ACID transactions pada submit attempt, pemrosesan query performa tinggi dengan indeks komposit, dan keandalan data melalui Write-Ahead Logging (WAL).
- **Native Android Kotlin (Aplikasi Siswa):**
  - Bertanggung jawab atas pengalaman ujian ramah anak SD, rendering kartu ujian, isolasi sesi siswa pada perangkat bersama (`D-58`), persistensi lokal Room SQLite, antrean sinkronisasi latar belakang WorkManager, penanganan putus sinyal, serta pencegahan tangkapan layar (`FLAG_SECURE`, `D-22`).
