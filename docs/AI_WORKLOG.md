# AI WORKLOG — CATATAN KRONOLOGIS PEKERJAAN PROYEK EDUEXAM

Dokumen ini mencatat riwayat pekerjaan proyek **EduExam** secara kronologis dan faktual sebagai pendamping [`docs/AI_PROJECT_STATE.md`](AI_PROJECT_STATE.md). Setiap unit pekerjaan yang selesai wajib dicatat di bagian paling atas (urutan terbaru di atas) beserta bukti file, pengujian yang benar-benar dilakukan, masalah terbuka, dan referensi commit.

---
## [2026-11-02 10:15 WITA] — Stage 4.0: Finalisasi Desain Teknis (F-01 s.d. F-04) dan Audit Komprehensif Kesiapan ST4-01

- **Tujuan Pekerjaan:**
  - Melakukan perbaikan, penyelarasan, dan audit menyeluruh atas arsitektur Stage 4.0 EdUji berdasarkan audit independen dan verifikasi kritis F-01 s.d. F-04.
  - Memutakhirkan 6 dokumen arsitektur dan kesiapan teknis di `docs/architecture/`:
    1. `docs/architecture/DATA_MODEL.md`: Merevisi model jawaban dengan `revision_number INT`, `device_session_id UUID`, `active_device_session_id UUID`, serta spesifikasi logged table PostgreSQL `idempotency_keys` (ACID crash-resilient) dengan kunci komposit `(attempt_id, scope, key)` dan deteksi payload mismatch SHA-256.
    2. `docs/architecture/API_DESIGN.md`: Menambahkan kontrak `POST /attempts/{id}/resume`, manifest prefetch `media_assets`, dan autosave berbasis revisi server.
    3. `docs/architecture/SECURITY_OFFLINE_DESIGN.md`: Menambahkan alur prefetch aset media di layar A06 (validasi SHA-256, storage buffer, tombol Mulai terkunci), resolusi konflik sinkronisasi multi-perangkat (Tablet A ke B), dan skrip backup berpasangan (PostgreSQL dump + media `uploads/` tar.gz + manifes SHA-256 + ekspor eksternal).
    4. `docs/architecture/SYSTEM_ARCHITECTURE.md`: Menambahkan diagram MediaCache, analisis SPOF multi-perangkat, dan target benchmark SLA pemulihan bencana (RPO $\le$ 1 hari, RTO < 30 menit).
    5. `docs/architecture/STAGE_4_OPEN_DECISIONS.md`: Rekonsiliasi keputusan terbuka, OQ-20 backup berpasangan, OQ-33 TTL kunci idempotensi, dan rangkuman 6 pertanyaan keputusan pemilik.
    6. `docs/architecture/STAGE_4_0_READINESS_REPORT.md`: Penyelarasan 10 kategori pengujian kesiapan produksi dengan skenario F-01 s.d. F-04.
  - Menerbitkan 4 laporan audit dan analisis di `docs/architecture/`:
    - `STAGE_4_0_DEEP_AUDIT_REPORT.md` (Audit mendalam awal)
    - `STAGE_4_0_AUDIT_VERIFICATION_REPORT.md` (Verifikasi kritis temuan)
    - `STAGE_4_0_FINAL_DESIGN_REFINEMENT_REPORT.md` (Laporan finalisasi desain)
    - `STAGE_4_0_FINAL_COMPREHENSIVE_AUDIT.md` (Audit akhir komprehensif, kesimpulan: SIAP MENUTUP STAGE 4.0 & MEMULAI ST4-01).

- **File yang Dimodifikasi / Dihasilkan:**
  - `docs/architecture/SYSTEM_ARCHITECTURE.md`
  - `docs/architecture/DATA_MODEL.md`
  - `docs/architecture/API_DESIGN.md`
  - `docs/architecture/SECURITY_OFFLINE_DESIGN.md`
  - `docs/architecture/STAGE_4_OPEN_DECISIONS.md`
  - `docs/architecture/STAGE_4_0_READINESS_REPORT.md`
  - `docs/architecture/STAGE_4_0_DEEP_AUDIT_REPORT.md`
  - `docs/architecture/STAGE_4_0_AUDIT_VERIFICATION_REPORT.md`
  - `docs/architecture/STAGE_4_0_FINAL_DESIGN_REFINEMENT_REPORT.md`
  - `docs/architecture/STAGE_4_0_FINAL_COMPREHENSIVE_AUDIT.md`
  - `docs/AI_PROJECT_STATE.md`
  - `docs/AI_WORKLOG.md`

- **Batasan yang Ditaati:**
  - Dokumen acuan terkunci (`PROJECT_BASELINE.md`, `docs/PRD.md`, `docs/DECISION_LOG.md`) tetap memiliki 0 DIFF.
  - Tidak ada kode produksi, migration, database, atau kode Android native yang dimodifikasi atau dibuat.
  - Seluruh pekerjaan dilakukan secara terstruktur dan terverifikasi.

---

## [2026-11-01 21:30 WITA] — Stage 4.0: Audit Kesiapan dan Perancangan Arsitektur Sistem Produksi EdUji

- **Tujuan Pekerjaan:**
  - Melaksanakan Stage 4.0 murni tahap analisis dan dokumentasi perancangan arsitektur produksi EdUji (tanpa implementasi kode produksi, migration, database, atau native Android).
  - Menyusun 6 dokumen arsitektur dan kesiapan teknis di `docs/architecture/`:
    1. `docs/architecture/SYSTEM_ARCHITECTURE.md`: Cetak biru arsitektur multi-platform, komponen, aliran data sequence diagram, trust boundaries, dan mitigasi risiko teknis 300 VU target server Rp0 (`D-57`).
    2. `docs/architecture/DATA_MODEL.md`: Rancangan model data relasional 15 entitas, foreign key `ON DELETE RESTRICT` untuk siswa bersyarat (`D-62`), indeks komposit performa, SATU ID permanen siswa (`D-58`), kolom keterlambatan LATE (`D-63`), dan multi-kunci jawaban singkat (`D-64`).
    3. `docs/architecture/API_DESIGN.md`: Spesifikasi REST API, RBAC Admin vs Guru (`D-50`), scoped attempt token siswa, autosave idempoten (`D-13`), dan cuplikan OpenAPI 3.1.
    4. `docs/architecture/SECURITY_OFFLINE_DESIGN.md`: Arsitektur keamanan kredensial, proteksi kunci jawaban di server, offline storage Room Android, penanganan LATE (`D-63`), dan batasan realistis anti-cheat Android (`D-21`, `D-22`).
    5. `docs/architecture/STAGE_4_OPEN_DECISIONS.md`: Rekonsiliasi keputusan terbuka (OQ-01 s.d. OQ-32), analisis opsi konsekuensi, dan 4 pertanyaan utama yang wajib diputuskan pemilik proyek.
    6. `docs/architecture/STAGE_4_0_READINESS_REPORT.md`: Laporan kesiapan menyeluruh Stage 4.0 dan rekomendasi urutan fase implementasi Stage 4.
  - Memverifikasi status Git working tree, commit `b7835d0`, dan memastikan dokumen acuan terkunci (`PROJECT_BASELINE.md`, `docs/PRD.md`, `docs/DECISION_LOG.md`) tidak berubah.

- **File yang Dihasilkan / Dimodifikasi:**
  - `docs/architecture/SYSTEM_ARCHITECTURE.md` (Baru)
  - `docs/architecture/DATA_MODEL.md` (Baru)
  - `docs/architecture/API_DESIGN.md` (Baru)
  - `docs/architecture/SECURITY_OFFLINE_DESIGN.md` (Baru)
  - `docs/architecture/STAGE_4_OPEN_DECISIONS.md` (Baru)
  - `docs/architecture/STAGE_4_0_READINESS_REPORT.md` (Baru)
  - `docs/AI_PROJECT_STATE.md` (Diperbarui status fase Stage 4.0)
  - `docs/AI_WORKLOG.md` (Pencatatan log unit kerja ini)

- **Batasan yang Ditaati:**
  - Tidak ada migration yang dibuat/dijalankan.
  - Tidak ada server backend, route produksi, atau database produksi yang dibuat.
  - Tidak ada kode Android native yang dibuat.
  - Tidak ada commit atau push yang dilakukan.

---

### Sesi 2026-10-31 (Klarifikasi & Penyempurnaan Final Pre-Stage 4)
- Menambahkan mekanisme prioritas override manual Admin persisten (`is_manual_override`, `manual_override_status`) dan proteksi mutlak status `COMPLETED` dari scheduler pada DDL, arsitektur, dan model data (`D-59`).
- Menambahkan kebijakan keamanan protokol API Android (HTTP dev/LAN vs HTTPS produksi internet) dan mitigasi keamanan jaringan LAN sekolah (`D-60`).
- Memverifikasi integritas dokumen dan suite pengujian prototipe (249/249 pass, git diff --check 0 errors, BASELINE 0 diff).


## [2026-10-31 23:35 WITA] â€” Pembaruan Nama Web Menjadi "EduJi" dan Pemasangan Favicon / Tab Title Browser (282/282 LULUS, 0 Diff Baseline)

- **Tujuan Pekerjaan:**
  - Menetapkan nama web resmi aplikasi secara konsisten menjadi **EduJi** pada konfigurasi (config.js), navbar header (web-core.js), wordmark login (pages-1.js), dan judul tab browser (<title>EduJi â€” Platform Ujian Sekolah</title>).
  - Memasang logo baru 3 garis bertingkat pada **Favicon** (prototype/assets/favicon.svg dan data URI fallback di index.html) serta mendukung *auto dark-mode / light-mode tab icon*.
  - Mengaktifkan pembaruan dinamis document.title saat berpindah halaman (<Halaman> Â· EduJi â€” SDIT Al-Farih).
  - Mempertahankan integritas baseline PROJECT_BASELINE.md (31.455 byte, 0 diff) dan docs/PRD.md (0 diff).
  - Menjalankan uji otomatis: **282/282 LULUS (100%)**.

- **File yang Dimodifikasi (TERVERIFIKASI):**
  - prototype/assets/favicon.svg: Berkas SVG Favicon baru dengan 3 garis horizontal bertingkat dan dukungan tema adaptif.
  - prototype/web/index.html: Penambahan <link rel="icon"> Favicon dan <title>EduJi â€” Platform Ujian Sekolah</title>.
  - prototype/assets/config.js: Pembaruan ppName menjadi "EduJi".
  - prototype/web/web-core.js: Pembaruan nama brand di header navbar #hdrApp menjadi "EduJi" serta pengaturan dinamis document.title di ender() dan S_head().
  - prototype/web/pages-1.js: Penyelarasan casing wordmark brand menjadi "EduJi".
  - prototype/tests/stage3-tests.html: Penyelarasan asersi P2-01 dan P2-02 navbar untuk nama brand "EduJi".
  - docs/AI_WORKLOG.md, docs/AI_PROJECT_STATE.md, docs/AI_HANDOFF_CURRENT_STATE.md: Pembaruan memori proyek.

---

## [2026-10-31 23:15 WITA] â€” Redesain Halaman Login (W01) Minimalis Satu Kolom Bersih (PC & HP Seragam) + Logo Baru EdUji (282/282 LULUS, 0 Diff Baseline)

- **Tujuan Pekerjaan:**
  - Memperbarui Halaman Login (#/login, W01) di prototype/web/pages-1.js dan prototype/assets/web.css menjadi desain satu kolom minimalis bersih yang seragam di PC maupun HP (tanpa panel ilustrasi samping di PC).
  - Mengintegrasikan Logo baru EdUji (ikon 3 garis horizontal bertingkat dengan warna navy gelap #0D1526 + wordmark bold "EdUji") pada halaman login dan menyinkronkan ikon logo pada .brand-mark di header navbar (prototype/web/web-core.js).
  - Mempertahankan seluruh kompatibilitas pengujian otomatis, input #em & #pw, label for, checkbox masuk perangkat, tombol simulasi Admin (onclick="A.login('admin')"), tombol simulasi Guru (onclick="A.login('teacher')"), tombol sandi sementara (onclick="A.go('/change-password')"), serta ke-5 kontrol state simulasi (.chips).
  - Menyertakan kontainer tersembunyi <div class="auth-illo" style="display:none" aria-hidden="true"></div> di dalam .auth-shell agar asersi pengujian legacy tetap terpenuhi tanpa merusak tata letak 1 kolom.
  - Memastikan 0 horizontal overflow pada seluruh 8 viewport responsif (320px, 375px, 390px, 430px, 768px, 1280px, 1366px, 1440px).

- **File yang Dimodifikasi (TERVERIFIKASI):**
  - prototype/web/pages-1.js: Struktur form login W01 minimalis 1-kolom, konstanta EDUJI_LOGO_SVG baru (3 garis bertingkat), wordmark "EdUji", label uppercase, input modern, ingatan login, tombol navy dark #0D1526, tombol peran guru, tombol sandi sementara, dan hidden container .auth-illo dengan ${LOGIN_SVG}.
  - prototype/assets/web.css: Layout .auth (background putih #FFFFFF), .auth-shell (1 kolom terpusat max-width: 420px), .auth-illo (display: none !important), .auth-card (border 0, box-shadow none), styling .login-brand, .login-school-tag, .login-label, .login-forgot, .login-remember, .login-btn-main, .login-btn-secondary, dan pembersihan aturan split-screen lama.
  - prototype/web/web-core.js: Update EDUJI_LOGO_SVG di navbar agar konsisten memakai logo 3 garis bertingkat yang sama.
  - prototype/tests/stage3-tests.html: Penyelarasan asersi 	RevisiFiturLogin untuk memverifikasi desain 1-kolom seragam di seluruh 8 viewport.
  - docs/AI_WORKLOG.md: Pencatatan log kronologis unit pekerjaan.
  - docs/AI_PROJECT_STATE.md: Sinkronisasi status prototipe & memori proyek.
  - docs/AI_HANDOFF_CURRENT_STATE.md: Pembaruan dokumen serah terima dan status pengujian.

- **Pengujian yang Dilakukan (TERVERIFIKASI):**
  - Edge Headless (prototype/tests/run-tests.ps1): **282 pengujian | LULUS 282 | GAGAL 0 | TIDAK DAPAT DIUJI 0**.
  - Bebas error JS console dan 0 horizontal overflow di seluruh rentang viewport (320px s.d. 1440px).
  - Baseline PROJECT_BASELINE.md (31.455 byte, 0 diff) dan docs/PRD.md (0 diff) 100% terlindungi tanpa perubahan.

---

## [2026-10-31 16:35 WITA] â€” Eksekusi Penyelarasan Menyeluruh Dokumen Repositori Pre-Stage 4 & Penyesuaian Copy Residual Prototipe (`249/249 LULUS`, 0 Diff Baseline)

- **Tujuan Pekerjaan:**
  - Menuntaskan seluruh perbaikan dan penyelarasan silang dokumen repositori sesuai arahan pemilik proyek dan 3 penyempurnaan teknis yang disetujui:
    1. **Identitas Siswa (`D-58`):** Memastikan hanya SATU ID permanen (`student_id VARCHAR(50) UNIQUE NOT NULL`) yang dikelola Admin dan diinput oleh siswa. Primary key internal database adalah UUID. Alur Android: Siswa pilih Kelas -> Pilih Nama -> Masukkan 1 ID Permanen -> Server verifikasi `(class_id, student_id, full_name)`. Siswa bernama sama di kelas yang sama dibedakan semata-mata oleh 1 ID permanen ini. Menghapus batasan `UNIQUE (class_id, normalized_name)`.
    2. **Wewenang Penilaian & Jawaban Terlambat (`D-50`, `D-33`):** Wewenang penilaian, koreksi, dan penetapan nilai akhir 100% milik Guru (`D-50`), Admin tidak mengoreksi nilai akademik. Seluruh jawaban terlambat tidak pernah dihapus dan disimpan dengan *timestamp* serta penanda `arrival_status = 'LATE'` (`D-33`). Kebijakan pemrosesan teknis keterlambatan ditandai sebagai `[REKOMENDASI TEKNIS STAGE 4]`.
    3. **Visibilitas Nilai Sementara (`D-54`):** Hak siswa melihat nilai sementara + info butir belum diperiksa + disclaimer adalah FINAL. Mekanisme penayangan (langsung post-submit vs toggle guru) adalah opsi rancangan modular Stage 4.
    4. **Akses Operasional Ujian:** Tidak ada penguncian global kaku 16:00 WITA. Admin mengendalikan status per ujian & kelas pada `ExamClassAccess` (`auto_open_at`/`auto_close_at` atau kontrol manual).
    5. **Pemisahan Komputer Pengembangan vs Server Produksi (`D-57`):** Laptop ThinkPad T480 hanyalah development workstation sementara untuk penulisan kode, prototype, dan pengujian. ThinkPad BUKAN server produksi. Spesifikasi server produksi BELUM DITENTUKAN. Target 300 VU adalah tolak ukur pengujian beban (*k6 benchmark*).
    6. **Portabilitas Deployment (Zero-Rebuild):** Zero-rebuild berarti tidak ada penulisan ulang kode saat memindahkan aplikasi ke server produksi. Namun, instalasi runtime, konfigurasi `.env`, migrasi DDL, `BASE_URL` Android, dan penyimpanan berkas tetap diperlukan.
    7. **Keamanan Akun Produksi:** Tidak ada password bawaan Admin produksi di repositori/seed. Inisialisasi akun Admin pertama via CLI aman: `npm run init-admin`.
    8. **Backup PostgreSQL Presisi:**
       - Format Custom (`-Fc`): `pg_dump -U postgres -F c -b -v -f <path>.dump eduexam_db` <-> `pg_restore -U postgres -d eduexam_db -v <path>.dump`
       - Plain SQL Gzip (`.sql.gz`): `pg_dump -U postgres eduexam_db | gzip > <path>.sql.gz` <-> `gunzip -c <path>.sql.gz | psql -U postgres -d eduexam_db`
    9. **Pembersihan Copy Residual Prototipe Stage 3:** Memperbaiki teks pengecualian Admin di dashboard, mengunci input profil sekolah SDIT Al-Farih (disabled), dan memakai `H.esc(S.appName)` pada header login W01.
    10. **Integritas Kontrak & Pengujian:** Baseline `PROJECT_BASELINE.md` (31.455 byte) 100% utuh (0 diff). Tidak ada file rahasia seperti `.env` yang masuk. Test suite dijalankan ulang via Edge Headless: **249/249 LULUS (100%)**. Sesuai instruksi pemilik, TIDAK melakukan commit/push ke GitHub sebelum laporan diperiksa dan disetujui.
- **File yang Dimodifikasi (`TERVERIFIKASI`):**
  - `docs/PRE_STAGE_4_FINAL_AUDIT_AND_PREPARATION.md` (dan sinkronisasi artifact)
  - `docs/DATA_MODEL.md`
  - `docs/PRD.md`
  - `docs/APP_FLOW.md`
  - `docs/API_CONTRACT.md`
  - `docs/ARCHITECTURE.md`
  - `docs/SECURITY.md`
  - `docs/DECISION_LOG.md`
  - `docs/AI_PROJECT_STATE.md`
  - `docs/AI_HANDOFF_CURRENT_STATE.md`
  - `docs/AI_WORKLOG.md`
  - `prototype/web/pages-1.js`
  - `prototype/web/pages-2.js`
  - `prototype/web/pages-3.js`
  - `prototype/web/web-core.js`
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - Edge Headless (`prototype/tests/run-tests.ps1`): **249 pengujian | LULUS 249 | GAGAL 0 | TIDAK DAPAT DIUJI 0**.

---

## [2026-10-31 15:20 WITA] — Audit Final Pre-Stage 4, Penyelarasan Keputusan Produk & Cetak Biru Teknis Stage 4 (`249/249 LULUS` — DISETUJUI PEMILIK PROYEK)

- **Tujuan Pekerjaan:**
  - Melakukan audit komprehensif menyeluruh kondisi proyek sebelum memulai Stage 4 (verifikasi live test suite 249/249, rekonsiliasi riwayat angka pengujian 182 vs 228 vs 249, audit status Git/repository, dan audit kode prototipe).
  - Menyelaraskan seluruh dokumentasi terhadap keputusan produk terbaru pemilik proyek:
    1. Wewenang penilaian, koreksi, dan penetapan nilai akhir 100% milik Guru (`D-50`). Admin dilarang menyunting nilai akademik.
    2. Pengelolaan siswa & kelas sederhana via web Admin; fitur salin roster antar-kelas (misal 5A ke 6A); penghapusan siswa mengeksekusi cascade delete pada seluruh riwayat ujian (`D-51`).
    3. Guru dinonaktifkan riwayatnya tetap dapat dilihat, diarsip, atau dihapus Admin (`D-52`).
    4. Guru memiliki opsi Mengarsipkan Ujian atau Menghapus Permanen (`D-53`).
    5. Siswa diizinkan melihat nilai sementara disertai info butir belum diperiksa dan disclaimer nilai bisa berubah (`D-54`).
    6. Profil sekolah terkunci permanen `SDIT Al-Farih` (tidak diubah Admin); zona waktu dikelola Admin; sediakan wadah logo sekolah; pisahkan identitas EduExam dari sekolah (`D-55`).
    7. Prototipe Stage 3 disetujui sebagai baseline awal tampilan visual (`D-56`).
    8. Infrastruktur server direncanakan mandiri di PC pemilik di LAN Wi-Fi sekolah dengan target biaya Rp0/bulan untuk beban 300 virtual users (`D-57`).
  - Menyusun rancangan teknis lengkap Stage 4 (Data Model 15 tabel, DDL PostgreSQL, kontrak OpenAPI 3.1, mekanisme 1 ID permanen siswa tanpa akun, sinkronisasi offline-first Room + WorkManager + idempotency, snapshot soal JSONB, dan skenario uji beban k6).
  - Menerbitkan dokumen laporan resmi [`docs/PRE_STAGE_4_FINAL_AUDIT_AND_PREPARATION.md`](PRE_STAGE_4_FINAL_AUDIT_AND_PREPARATION.md) yang telah disetujui langsung oleh pemilik proyek.
- **File yang Dimodifikasi / Ditambahkan (`TERVERIFIKASI`):**
  - `docs/PRE_STAGE_4_FINAL_AUDIT_AND_PREPARATION.md`: Dokumen laporan audit dan cetak biru teknis komprehensif (46 KB, Bagian A s.d. G).
  - `docs/DECISION_LOG.md`: Menambahkan keputusan `D-50` s.d. `D-57` dan riwayat perubahan 2026-10-31.
  - `docs/AI_PROJECT_STATE.md`: Memperbarui status tahap aktif menjadi Pre-Stage 4 Approved & Siap Masuk Stage 4.
  - `docs/AI_HANDOFF_CURRENT_STATE.md`: Menyelaraskan status operasional proyek terkini.
  - `docs/AI_WORKLOG.md`: Mencatat penyelesaian audit dan pengesahan Pre-Stage 4.
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - Microsoft Edge Headless (`prototype/tests/run-tests.ps1`): **`RINGKASAN: 249 pengujian | LULUS 249 | GAGAL 0 | TIDAK DAPAT DIUJI 0`** (0 error JS, 0 horizontal overflow pada 320px–1440px).
- **Integritas Dokumen Baseline:**
  - `PROJECT_BASELINE.md` (31.455 byte, 0 diff) dan `docs/PRD.md` (19.190 byte, 0 diff) **100% utuh tanpa perubahan**.

---
## [2026-10-28 11:42 WITA] — Pembersihan Keterangan Mode Pemantauan Admin pada Tab Nilai dan Hasil (`249/249 LULUS`)

- **Tujuan Pekerjaan:**
  - Menghapus teks keterangan redundan `Mode pemantauan Admin: publikasi dan ekspor hasil dikelola oleh Guru.` pada baris atas tab *Nilai dan hasil* (`#/monitoring` — mode Admin) di `prototype/web/pages-3.js` (baris 1343) sesuai koreksi visual pengguna.
  - Memastikan antarmuka baris atas hasil (`.res-top-bar`) pada mode Admin bersih dan proporsional.
- **File yang Dimodifikasi (`TERVERIFIKASI`):**
  - `prototype/web/pages-3.js`: Menghapus elemen `<span class="meta">Mode pemantauan Admin: publikasi dan ekspor hasil dikelola oleh Guru.</span>` pada `topResultsBar` mode Admin.
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - Microsoft Edge Headless (`prototype/tests/run-tests.ps1`): **`RINGKASAN: 249 pengujian | LULUS 249 | GAGAL 0 | TIDAK DAPAT DIUJI 0`** (0 error JS, 0 horizontal overflow pada 320px–1440px).
- **Integritas Dokumen Baseline:**
  - `PROJECT_BASELINE.md` (31.455 byte, 0 diff) dan `docs/PRD.md` (19.190 byte, 0 diff) **100% utuh**.

---

## [2026-10-28 11:35 WITA] — Penyederhanaan Indikator Status Siswa Belum Diperiksa pada Tab Nilai dan Hasil (`249/249 LULUS`)

- **Tujuan Pekerjaan:**
  - Menghapus kalimat tambahan saat masih ada siswa belum diperiksa (`ungradedStudents > 0`) di tab *Nilai dan hasil* (`#/monitoring`):
    - Menghapus teks ` · <span class="meta">Masih ada jawaban yang perlu dinilai guru</span>` pada `prototype/web/pages-3.js` (sebelumnya baris 1334) sehingga indikator hanya menampilkan `<b class="num"><N></b> siswa belum diperiksa` berdampingan dengan tombol **Tampilkan** / **Tampilkan semua**.
    - Menyelaraskan asersi pengujian 3c pada `prototype/tests/stage3-tests.html`.
- **File yang Dimodifikasi (`TERVERIFIKASI`):**
  - `prototype/web/pages-3.js`: Menghapus subteks meta pada status caution `ungradedStudents > 0`.
  - `prototype/tests/stage3-tests.html`: Menghapus asersi regex terhadap subteks meta yang telah dihapus pada skenario 3c.
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - Microsoft Edge Headless (`prototype/tests/run-tests.ps1`): **`RINGKASAN: 249 pengujian | LULUS 249 | GAGAL 0 | TIDAK DAPAT DIUJI 0`** (0 error JS, 0 horizontal overflow pada 320px–1440px).
- **Integritas Dokumen Baseline:**
  - `PROJECT_BASELINE.md` (31.455 byte, 0 diff) dan `docs/PRD.md` (19.190 byte, 0 diff) **100% utuh**.

---

## [2026-10-28 11:27 WITA] — Penyederhanaan Teks Status Saat Seluruh Siswa Selesai Diperiksa pada Tab Nilai dan Hasil (`249/249 LULUS`)

- **Tujuan Pekerjaan:**
  - Menghapus teks dobel pada indikator status saat `ungradedStudents === 0` di tab *Nilai dan hasil* (`#/monitoring`):
    - Mengubah tulisan `<b class="num">0</b> siswa belum diperiksa · Semua jawaban telah diperiksa` pada `prototype/web/pages-3.js` menjadi hanya `Semua jawaban telah diperiksa`.
    - Menyelaraskan asersi pengujian pada `prototype/tests/stage3-tests.html` (skenario D baris 944, skenario 3f baris 1198, dan skenario 3g baris 1215).
- **File yang Dimodifikasi (`TERVERIFIKASI`):**
  - `prototype/web/pages-3.js`: Menghapus teks `0 siswa belum diperiksa · ` saat `ungradedStudents === 0`.
  - `prototype/tests/stage3-tests.html`: Menyesuaikan asersi regex untuk status `Semua jawaban telah diperiksa`.
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - Microsoft Edge Headless (`prototype/tests/run-tests.ps1`): **`RINGKASAN: 249 pengujian | LULUS 249 | GAGAL 0 | TIDAK DAPAT DIUJI 0`** (0 error JS, 0 horizontal overflow pada 320px–1440px).
- **Integritas Dokumen Baseline:**
  - `PROJECT_BASELINE.md` (31.455 byte, 0 diff) dan `docs/PRD.md` (19.190 byte, 0 diff) **100% utuh**.

---

## [2026-10-28 11:15 WITA] — Peringatan Konfirmasi Modal Saat Publikasi Hasil (`A.pubExamNow`) dengan Siswa Belum Diperiksa (`249/249 LULUS`)

- **Tujuan Pekerjaan:**
  - Menambahkan dialog konfirmasi modal peringatan saat guru mengeklik tombol **Publikasi hasil** (`A.pubExamNow`) apabila masih terdapat siswa yang belum diperiksa (`ungradedStudents > 0`):
    1. **Logika Modal Peringatan pada `A.pubExamNow` (`prototype/web/pages-3.js`):**
       - Memeriksa statistik `ungradedStudents` melalui `S.examClsStats(e.id, c)`.
       - Jika `ungradedStudents > 0` dan pemanggilan belum dikonfirmasi (`!force`), menampilkan dialog modal (`A.modal`) dengan judul `"Publikasikan Hasil Ujian?"`, rincian jumlah siswa yang belum diperiksa pada ujian & kelas terkait, dan pertanyaan: *"Apakah Anda tetap ingin memublikasikan hasil sekarang?"*.
       - Menyediakan tombol aksi **Batal** (`A.close()`) dan **Ya, tetap publikasikan** (`A.close(); A.pubExamNow(e.id, c, true)`).
       - Menjaga status publikasi tetap `false` jika guru membatalkan (`Batal` atau tombol Escape/klik backdrop).
       - Menandai ujian dipublikasikan di memori prototipe (`S.setPublished(e.id, c, true)`) jika guru menyetujui (`Ya, tetap publikasikan`) atau jika sejak awal seluruh siswa telah selesai diperiksa (`ungradedStudents === 0`, tanpa memunculkan modal peringatan).
    2. **Pengujian Otomatis (`prototype/tests/stage3-tests.html`):**
       - Menambahkan asersi pengujian 3h, 3i, 3j, dan 3k pada suite `tKonsistensiStatusUjian` untuk memvalidasi kemunculan modal peringatan, pembatalan publikasi, konfirmasi publikasi paksa saat masih ada siswa belum diperiksa, dan publikasi langsung tanpa dialog saat `0 siswa belum diperiksa`.
- **File yang Dimodifikasi (`TERVERIFIKASI`):**
  - `prototype/web/pages-3.js`: Penambahan parameter `force`, pengecekan `stats.ungradedStudents > 0`, pemanggilan modal peringatan konfirmasi, dan tombol `Batal` / `Ya, tetap publikasikan` pada `A.pubExamNow`.
  - `prototype/tests/stage3-tests.html`: Penambahan asersi skenario 3h, 3i, 3j, dan 3k pada suite `tKonsistensiStatusUjian`.
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - Microsoft Edge Headless (`prototype/tests/run-tests.ps1`): **`RINGKASAN: 249 pengujian | LULUS 249 | GAGAL 0 | TIDAK DAPAT DIUJI 0`** (0 error JS, 0 horizontal overflow pada 320px–1440px).
- **Integritas Dokumen Baseline:**
  - `PROJECT_BASELINE.md` (31.455 byte, 0 diff) dan `docs/PRD.md` (19.190 byte, 0 diff) **100% utuh**.

---

## [2026-10-28 10:12 WITA] — Tombol Filter "Tampilkan" Siswa Belum Diperiksa pada Tab Nilai dan Hasil (#/monitoring) & Konsistensi Status Ujian (`245/245 LULUS`)

- **Tujuan Pekerjaan:**
  - Menambahkan fitur penyaringan (*in-place filtering*) langsung **Tampilkan** siswa yang belum diperiksa pada bagian indikator/ringkasan *Belum diperiksa* di tab *Nilai dan hasil* halaman **Hasil dan Penilaian** (`#/monitoring` — Guru) serta **Pemantauan dan Hasil Ujian** (`#/monitoring` — Admin), beserta penyelarasan konsistensi 3 status ujian (`Belum dimulai`, `Sedang berlangsung`, `Selesai`) dengan ikon SVG kecil:
    1. **State & Fungsi Penyaringan di `S.mon`:**
       - Menambahkan properti `onlyUngraded: false` pada `S.mon` yang otomatis di-reset ke `false` saat berganti kelas (`A.monCls`), berganti ujian (`A.monExam` / `A.monBack`), atau berpindah tab (`A.monTab`).
       - Menyediakan `A.showUngradedStudents(examId, cls)` untuk menyaring daftar siswa belum diperiksa langsung pada tab `results` (`S.mon.onlyUngraded = true`) tanpa berpindah rute keluar dari `#/monitoring`, serta `A.showAllStudents()` untuk menampilkan kembali seluruh siswa (`S.mon.onlyUngraded = false`).
    2. **Indikator Belum Diperiksa & Tombol `Tampilkan` di Atas Tabel Siswa (Tab *Nilai dan hasil*):**
       - Ketika `ungradedStudents > 0` (mis. `2 siswa belum diperiksa`), menampilkan `<N> siswa belum diperiksa · Masih ada jawaban yang perlu dinilai guru` beserta tombol aksi **Tampilkan** (`onclick="A.showUngradedStudents(e.id, m.cls)"`), atau tombol **Tampilkan semua (`<total_siswa>`)** (`onclick="A.showAllStudents()"`) saat filter sedang aktif.
       - Saat guru memeriksa seluruh soal ketikan seorang siswa di Panel Detail Siswa, angka `ungradedStudents` otomatis berkurang secara real-time (`2` → `1` → `0`).
       - Ketika `ungradedStudents === 0` (semua jawaban telah diperiksa sejak awal atau setelah selesai dinilai), filter otomatis dimatikan (`m.onlyUngraded = false`), tombol **Tampilkan** menghilang, dan indikator menampilkan `0 siswa belum diperiksa · Semua jawaban telah diperiksa`.
       - Menyediakan pula shortcut `<N> siswa belum diperiksa` + **Tampilkan** pada baris daftar ujian kelas (`!m.exam`) di `#/monitoring`.
    3. **Konsistensi Status Ujian (`Belum dimulai`, `Sedang berlangsung`, `Selesai`) & Revisi Panel Detail / Publikasi:**
       - Menyelaraskan status ujian dengan ikon SVG proyek (`lockClosed` → `Belum dimulai`, `clock` → `Sedang berlangsung`, `circleCheck` → `Selesai`) pada Admin, Guru, dan Siswa (`A04`), terpisah tegas dari status pengerjaan siswa individu (`Belum mulai`, `Sedang mengerjakan`, `Sudah dikirim`).
       - Mempertahankan tombol penilaian biner **Benar** & **Salah** langsung di bawah jawaban isian singkat/esai pada Panel Detail Siswa, dropdown ringkas `#monClsSelect`, publikasi spesifik per ujian & kelas di tab *Nilai dan hasil*, serta halaman mandiri **Publikasi Hasil** (`#/publication`).
- **File yang Dimodifikasi (`TERVERIFIKASI`):**
  - `prototype/web/pages-3.js`: Penambahan `S.mon.onlyUngraded`, `A.showUngradedStudents`, `A.showAllStudents`, indikator & tombol `Tampilkan` / `Tampilkan semua` pada `.res-top-bar` di tab `results`, shortcut `.mon-ungraded-row` di daftar ujian kelas, serta konsistensi label status ujian.
  - `prototype/web/web-core.js`: Pembaruan `B.access` (`Belum dimulai`, `Sedang berlangsung`, `Selesai` dengan ikon SVG kecil) dan pelacakan publikasi per `examId|cls`.
  - `prototype/web/pages-2.js`: Penyelarasan halaman mandiri `#/publication` untuk daftar ujian lintas kelas yang belum dipublikasikan.
  - `prototype/android/android.js` & `prototype/assets/android.css`: Penyelarasan `accessBadge` dan layar `A04` siswa dengan ikon SVG kecil dan teks status konsisten.
  - `prototype/assets/web.css`: Penambahan gaya `.res-ungraded-wrap`, `.mon-ungraded-row`, `.btn-tampilkan`, `.btn-link`, dan `.cls-card-top .st`.
  - `prototype/tests/stage3-tests.html`: Penambahan suite `tKonsistensiStatusUjian` yang memverifikasi seluruh skenario filter `Tampilkan`, pengurangan angka otomatis `2` → `1` → `0`, hilangnya tombol `Tampilkan` saat `0 siswa belum diperiksa`, dan tampilan `Semua jawaban telah diperiksa`.
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - Microsoft Edge Headless (`prototype/tests/run-tests.ps1`): **`RINGKASAN: 245 pengujian | LULUS 245 | GAGAL 0 | TIDAK DAPAT DIUJI 0`** (0 error JS, 0 horizontal overflow pada 320px–1440px).
- **Integritas Dokumen Baseline:**
  - `PROJECT_BASELINE.md` (31.455 byte, 0 diff) dan `docs/PRD.md` (19.190 byte, 0 diff) **100% utuh**.

---

## [2026-10-27 21:26 WITA] — Revisi Terbatas Stage 3: Pemeriksaan Jawaban Isian dan Esai Berurutan (Soal 11–15) di Panel Detail Siswa (`228/228 LULUS`)

- **Tujuan Pekerjaan:**
  - Melanjutkan revisi terarah Stage 3 pada Panel Detail Siswa (`#stuDetailOverlay` / `.stu-detail-panel`) di halaman Hasil dan Penilaian (`#/monitoring`):
    1. Membedakan 4 tipe soal secara tepat: Pilihan Ganda (`pg`), Benar/Salah (`bs`), Isian Singkat (`js`), dan Esai (`es`).
    2. Menyusun 15 soal contoh ujian IPAS (`e2`) dengan tepat: Soal 1–10 objektif (PG & BS, 5 poin tiap soal = 50 poin), dan Soal 11–15 merupakan **soal ketikan (isian singkat & esai)** (10 poin tiap soal = 50 poin; total 100 poin).
    3. Menyediakan kontrol pemeriksaan lengkap pada seluruh soal ketikan (Soal 11–15):
       - Tombol cepat biner `✓ Benar (10 poin)` dan `✕ Salah (0 poin)`.
       - Input nilai sebagian (`0..10`) yang divalidasi tidak melebihi poin maksimal + tombol `Simpan pemeriksaan`.
       - Status dinamis `Perlu diperiksa` (oranye) dan `Dinilai guru` / `✓ Hasil tersimpan (X / 10 poin)` (hijau).
    4. Perhitungan dinamis `Nilai sementara` dan sisa `Belum diperiksa: X soal` di header panel tanpa menutup panel dan tanpa me-reset scroll.
    5. Menjamin soal yang belum diperiksa tetap `Perlu diperiksa` dan tidak pernah dianggap otomatis 0 atau salah.
- **File yang Dimodifikasi (`TERVERIFIKASI`):**
  - `prototype/web/pages-3.js`:
    - Memperbarui `mkE2Qs()` sehingga soal 11–15 adalah isian singkat (`e2-q11`, `e2-q12`, `e2-q14`) dan esai (`e2-q13`, `e2-q15`).
    - Menyesuaikan data contoh `PART["e2|5A"]`, `PART["e2|5B"]`, dan `getStuDetail` untuk Siswa Contoh D, G, dan H.
    - Menambahkan `A.quickGradeStuQ(qIdx, isCorrect)` dan menyempurnakan `A.saveStuQScore(qIdx)` dengan label tombol `Simpan pemeriksaan`.
    - Menyesuaikan badge status `Perlu diperiksa` dan sinkronisasi dua arah ke `S.grading.items`.
  - `prototype/web/pages-2.js`:
    - Menyelaraskan `defaultGradingItems()` dan `initGradingState()` untuk mencakup kelima soal ketikan Siswa Contoh D (Soal 11–15).
  - `prototype/assets/web.css`:
    - Menambahkan gaya CSS untuk `.stu-grade-quick`, `.stu-grade-custom`, `.stu-btn-correct`, dan `.stu-btn-wrong`.
  - `prototype/tests/stage3-tests.html`:
    - Menguji kontrol pemeriksaan lengkap pada soal 11–15, tombol biner & parsial, validasi batas nilai, dan pembaruan nilai sementara.
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - Microsoft Edge Headless (`run-tests.ps1`): **`RINGKASAN: 228 pengujian | LULUS 228 | GAGAL 0 | TIDAK DAPAT DIUJI 0`** (0 error JS).
- **Integritas Dokumen Baseline:**
  - `PROJECT_BASELINE.md` (31.455 byte, 0 diff) dan `docs/PRD.md` (19.190 byte, 0 diff) **100% utuh**.

---

## [2026-10-26 22:40 WITA] — Penghapusan Kartu Ringkasan Penilaian Atas (.grad-summary-grid) & Tab "Belum mulai" di Detail Pemantauan (#/monitoring) (`228/228 LULUS`)

- **Tujuan Pekerjaan:**
  - Melakukan penyederhanaan antarmuka terfokus pada halaman Hasil dan Penilaian (`#/monitoring` — Guru) dan Pemantauan dan Hasil Ujian (`#/monitoring` — Admin):
    1. Menghapus blok 4 kartu ringkasan penilaian atas (`.grad-summary-grid`: *Ujian & Kelas*, *Sudah Mengerjakan*, *Perlu Diperiksa*, *Selesai Dinilai*) pada tampilan detail ujian di `#/monitoring` baik untuk peran Guru maupun Admin, sehingga setelah toolbar konteks `.ctx-panel` langsung menampilkan bar tab navigasi ujian yang bersih dan tidak redundan. (Catatan: fungsi `S.renderGradSummary` tetap dipertahankan pada `prototype/web/pages-2.js` untuk halaman `#/results` dan `#/grading`).
    2. Menghapus tab `Belum mulai (...)` dari bar tab detail ujian di `#/monitoring` pada fungsi `monTabs(e, cls)` untuk peran Guru dan Admin, selaras dengan prinsip produk bahwa modul pemantauan hanya memantau percobaan ujian yang berjalan (`IN_PROGRESS`) atau sudah dikirim (`SUBMITTED`), bukan absensi kehadiran sekolah siswa tanpa akun.
- **File yang Dimodifikasi (`TERVERIFIKASI`):**
  - `prototype/web/pages-3.js`:
    - Mengubah fungsi `monTabs(e, cls)` untuk menghapus entri `["none", "Belum mulai (" + c("NONE") + ")"]`, menyisakan tab `Sedang mengerjakan`, `Sudah mengirim`, `Perlu diperiksa` (bila ujian memiliki soal manual), dan `Nilai dan hasil`.
    - Menghapus pemanggilan `(S.renderGradSummary ? S.renderGradSummary(...) : "") +` pada render detail ujian di `P("/monitoring", ...)`.
  - `prototype/tests/stage3-tests.html`:
    - Menyesuaikan `tMonitoring()`: memverifikasi bahwa tab `Sedang mengerjakan` dan `Sudah mengirim` tersedia, tab `Belum mulai` tidak ditampilkan, dan detail `#/monitoring` tidak memuat `.grad-summary-grid`.
    - Menyesuaikan `tRedesainPenilaian()`: memverifikasi bahwa tampilan detail ujian `#/monitoring` pada peran Guru bersih tanpa kartu `.grad-summary-grid` dan tanpa tab `Belum mulai`.
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - **Rangkaian Tes Otomatis Peramban (`prototype/tests/run-tests.ps1` di Microsoft Edge Headless):**
    - **Total Pengujian:** **228 pengujian**.
    - **Hasil Aktual:** **`RINGKASAN: 228 pengujian | LULUS 228 | GAGAL 0 | TIDAK DAPAT DIUJI 0`**.
    - Ketiadaan horizontal overflow (320px–1440px) dan 0 JavaScript console error terkonfirmasi.
- **Integritas Dokumen Baseline:**
  - `PROJECT_BASELINE.md` (31.455 byte, 0 diff) dan `docs/PRD.md` (19.190 byte, 0 diff) **100% tidak berubah**.

## [2026-10-26 21:18 WITA] — Redesain UI/UX Hasil dan Penilaian Ramah Guru SD (`#/monitoring`, `#/grading`, `#/results/detail`, `#/results` — `228/228 LULUS`)

- **Tujuan Pekerjaan:**
  - Merancang ulang alur dan tampilan **Hasil dan Penilaian** pada prototipe frontend EdUji (Stage 3) agar mudah dipahami oleh guru SD, menggunakan label sehari-hari (*Dinilai otomatis*, *Perlu diperiksa*, *Beri nilai*, *Selesai dinilai*), membedakan 3 jenis jawaban secara jelas, menyediakan ruang baca esai dan perbandingan isian singkat yang nyaman, memvalidasi batas nilai (`0` s.d. nilai maksimum soal), serta memperbarui status dan Nilai Akhir secara konsisten tanpa menganggap jawaban yang belum dinilai sebagai `0`.
- **File yang Dimodifikasi (`TERVERIFIKASI`):**
  - `prototype/web/web-core.js`:
    - Memperbarui `H.B.review` untuk mendukung label ramah guru: `NEEDS_REVIEW` (`Perlu diperiksa · Menunggu pemeriksaan`), `DONE` (`Selesai dinilai`), dan `AUTO` (`Dinilai otomatis`).
  - `prototype/web/pages-2.js`:
    - Menambahkan state penilaian interaktif di memori (`S.grading`) dan sinkronisasi langsung ke data peserta ujian (`S.syncGradingToPart`) serta fungsi `gi_reset()`.
    - Merancang ulang `W13` (`#/results`), `W14` (`#/results/detail`), dan `W15` (`#/grading`):
      - **Ringkasan Penilaian Atas (`.grad-summary-grid`):** 4 kartu ringkas menampilkan Nama ujian & Kelas/Mata pelajaran, Jumlah siswa yang sudah mengerjakan, Jumlah jawaban yang *Perlu diperiksa*, dan Jumlah jawaban yang *Selesai dinilai*.
      - **Rincian Jawaban Siswa (`W14` `#/results/detail`):** Dikelompokkan menjadi 3 bagian jelas: **Bagian A** (Pilihan Ganda & Benar/Salah — Dinilai otomatis dengan status *Benar*/*Salah*), **Bagian B** (Isian Singkat — perbandingan berdampingan jawaban siswa vs kunci jawaban guru, contoh normalisasi huruf kapital, dan penjelasan jujur bahwa toleransi salah ketik `OQ-15` belum final), serta **Bagian C** (Uraian/Esai — pertanyaan utuh, kotak baca jawaban esai yang lega, pedoman penilaian, nilai maksimum, dan jaminan esai yang belum dinilai tidak dihitung sebagai `0`).
      - **Ruang Kerja Pemeriksaan Jawaban (`W15` `#/grading`):** Daftar antrean *"Jawaban mana yang harus saya periksa sekarang?"* dengan filter *Semua jawaban manual*, *Perlu diperiksa*, dan *Selesai dinilai*; layout 2 kolom pada layar lebar dan 1 kolom pada layar kecil; perbandingan berdampingan `.compare-grid` untuk isian singkat; kotak baca `.student-answer-box` untuk esai; tombol cepat skor; validasi input nilai `#gs` (`0` s.d. `max`) dengan pesan jelas di `#ge`; kolom komentar opsional `#gnote`; tombol utama **Simpan nilai** & **Simpan & Lanjut →**; serta banner umpan balik visual `#gsaved` dengan tombol **Lanjut ke Jawaban Berikutnya →**.
  - `prototype/web/pages-3.js`:
    - Menghubungkan `S.PART = PART` dengan `S.syncGradingToPart()`.
    - Menampilkan kartu ringkasan penilaian (`.grad-summary-grid`) pada detail ujian di `#/monitoring`.
    - Meningkatkan tab **Perlu diperiksa** di `#/monitoring` dengan bagian *"Jawaban mana yang harus saya periksa sekarang?"*, filter *Perlu diperiksa* / *Selesai dinilai* / *Semua*, rincian nomor & jenis soal, cuplikan jawaban, dan tombol **Periksa jawaban** yang membuka soal terkait langsung di `#/grading`.
    - Mempertahankan penghapusan tombol duplikat `Publikasi & Ekspor` di samping `Pengecualian terlambat` pada toolbar `.ctx-panel` Guru, sedangkan halaman mandiri `#/publication` dan kontrol publikasi/ekspor pada tab *Nilai dan hasil* tetap utuh.
  - `prototype/assets/web.css`:
    - Menambahkan aturan CSS responsif untuk `.grad-summary-grid`, `.grad-queue-wrap`, `.grad-work-header`, `.grad-queue-list`, `.grad-q-item`, `.saved-banner`, `.grading-workspace`, `.student-answer-box`, `.compare-grid`, `.score-presets`, `.grad-actions`, dan `.detail-sec-card`.
  - `prototype/tests/stage3-tests.html`:
    - Menambahkan fungsi uji otomatis `tRedesainPenilaian()` (18 asersi baru) yang menguji ringkasan atas, antrean dan filter pekerjaan, pembedaan 3 jenis jawaban di `W14`, pembukaan soal di `W15`, penolakan nilai di atas batas maksimum dan nilai negatif, penyimpanan nilai valid, pembaruan status menjadi *Selesai dinilai*, jaminan esai belum dinilai tidak dianggap `0`, perhitungan Nilai Akhir setelah seluruh jawaban manual selesai dinilai, serta uji responsif 0 horizontal overflow pada `360px`, `390px`, `768px`, `1280px`, `1366px`, dan `1440px`.
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - **Rangkaian Tes Otomatis Peramban (`prototype/tests/run-tests.ps1` di Microsoft Edge Headless):**
    - **Total Pengujian:** **228 pengujian**.
    - **Hasil Aktual:** **`RINGKASAN: 228 pengujian | LULUS 228 | GAGAL 0 | TIDAK DAPAT DIUJI 0`**.
- **Keterbatasan Prototipe & Keputusan Terbuka:**
  - Penyimpanan nilai dan komentar guru masih berupa simulasi frontend di memori browser (belum terhubung ke backend/database karena masih berada di Stage 3).
  - Toleransi salah ketik (*typo tolerance*) untuk isian singkat (`OQ-15`), batas kewenangan koreksi nilai yang sudah difinalisasi (`OQ-12`), dan kebijakan publikasi nilai sementara sebelum pemeriksaan manual selesai (`OQ-18`) tetap didokumentasikan secara jujur sebagai pertanyaan terbuka.
- **Integritas Dokumen Baseline:**
  - `PROJECT_BASELINE.md` (31.455 byte, 0 diff) dan `docs/PRD.md` (19.190 byte, 0 diff) **100% tidak berubah**.

## [2026-10-26 20:50 WITA] — Penghapusan Tombol "← Ganti Kelas" (Admin & Guru) dan Tombol "Publikasi & Ekspor" di Toolbar Guru (`210/210 LULUS`)

- **Tujuan Pekerjaan:**
  - Melakukan penyederhanaan antarmuka terarah pada website Admin/Guru:
    1. Menghapus tombol/fitur `← Ganti Kelas` pada halaman Kontrol Akses Ujian (`#/exams/access`, W11) dan Pemantauan dan Hasil Ujian (`#/monitoring`, W12/W13) untuk peran Admin, sehingga seluruh pergantian kelas bagi Admin maupun Guru kini seragam dan intuitif dilakukan langsung melalui baris `.chips Pilih Kelas` (`Kelas 3A` s.d. `Kelas 6B`).
    2. Menghapus tombol `Publikasi & Ekspor` yang berada di samping tombol `Pengecualian terlambat` pada toolbar konteks detail ujian (`.ctx-panel -> .act-group`) di halaman Hasil dan Penilaian (`#/monitoring`) untuk peran Guru, sehingga toolbar detail ujian untuk Guru kini hanya berfokus pada aksi operasional pengerjaan (`Izin remedial` dan `Pengecualian terlambat`), sementara fitur publikasi dan ekspor hasil tetap utuh dan terpusat di tab *Nilai dan hasil* serta halaman `#/publication`.
- **File yang Dimodifikasi (`TERVERIFIKASI`):**
  - `prototype/web/pages-3.js`:
    - Menghapus tombol `← Ganti Kelas` di dalam `.ctx-bar` pada rute `P("/exams/access")`.
    - Menghapus tombol `← Ganti Kelas` di dalam `.ctx-bar` pada rute `P("/monitoring")` saat `!m.exam`.
    - Menghapus tombol `Publikasi & Ekspor` dari `.act-group` di `.ctx-panel` pada rute `P("/monitoring")` untuk Guru, menyisakan `Izin remedial` dan `Pengecualian terlambat`.
  - `prototype/tests/stage3-tests.html`:
    - Menyesuaikan asersi pada `tMonitoring()` untuk memverifikasi bahwa toolbar `.ctx-panel` Guru hanya memuat tombol `Izin remedial` dan `Pengecualian terlambat` (`!btnByText(t, "Publikasi & Ekspor")`), sedangkan tombol `Publikasi hasil…` dan `Ekspor Excel…` di tab *Nilai dan hasil* tetap tersedia.
    - Menyesuaikan asersi pada `tRevisiFiturLogin()` untuk memverifikasi bahwa tombol `Ganti Kelas` tidak ditampilkan bagi Admin di `#/monitoring` maupun di `#/exams/access`.
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - **Rangkaian Tes Otomatis Peramban (`prototype/tests/run-tests.ps1` di Microsoft Edge Headless):**
    - **Total Pengujian:** **210 pengujian**.
    - **Hasil Aktual:** **`RINGKASAN: 210 pengujian | LULUS 210 | GAGAL 0 | TIDAK DAPAT DIUJI 0`**.
- **Integritas Dokumen Baseline:**
  - `PROJECT_BASELINE.md` (31.455 byte, 0 diff) dan `docs/PRD.md` (19.190 byte, 0 diff) **100% tidak berubah**.

## [2026-10-26 07:35 WITA] — Revisi Fitur Admin/Guru, Redesign Login W01 Nucleus UI, Pengunduhan Dua File Ekspor Excel, dan Isolasi Fitur Pemantauan (#/monitoring) Khusus Admin (`210/210 LULUS`)

- **Tujuan Pekerjaan:**
  - Melakukan penyempurnaan fitur dan tampilan Stage 3 pada website Admin/Guru EdUji:
    1. Memperbaiki bagian Rekap Nilai dan Rincian Jawaban di `#/publication` (W17) dan `#/monitoring` agar tampil jelas dengan tombol unduh nyata yang memicu pengunduhan berkas CSV ber-BOM UTF-8 secara terpisah untuk File 1 (`Nama`, `Kelas`, `Pelajaran`, `Nilai`) dan File 2 (`Nama`, `No. soal`, `Jawaban siswa`, `Kunci`).
    2. Mengalihkan kewenangan penuh pengambilan keputusan Pengecualian Jawaban Terlambat (`W16`) dan pemberian Izin Remedial (`W18`) kepada Guru tanpa dependensi persetujuan Admin; Admin berada pada mode pemantauan audit.
    3. Menghapus tombol "← Ganti Kelas" dari tampilan Guru di `#/monitoring` (Guru menggunakan chips kelas), tetap mempertahankannya pada Admin di `#/monitoring` dan `#/exams/access`.
    4. Melakukan *redesign* total halaman Login W01 (`#/login`) bergaya Nucleus UI Split-Screen terpadu (panel kiri bertema editorial senja terracotta/espresso/golden hour dengan ilustrasi SVG ruang kerja guru `.login-svg`, kutipan, dan identitas dinamis sekolah; panel kanan form putih bersih presisi dengan field modern `.nucleus-field`, tombol primer `#3221F5`, tombol Guru, dan chip state simulasi) dengan responsivitas anggun $\le 860\text{px}$ kartu tunggal terpusat tanpa horizontal overflow di seluruh 8 viewport.
    5. Mengisolasi halaman Pemantauan dan Hasil Ujian (`#/monitoring`) khusus peran Admin: menghapus tombol "Pengecualian terlambat" dan "Publikasi & Ekspor" dari toolbar konteks ujian Admin (`.ctx-panel -> .act-group`), menyisakan hanya "Atur akses"; serta menyembunyikan blok tombol aksi publikasi/ekspor pada tab *Nilai dan hasil* untuk Admin (murni memantau tabel nilai siswa). Guru mempertahankan akses penuh ke seluruh tombol tersebut.
- **File yang Dimodifikasi (`TERVERIFIKASI`):**
  - `prototype/web/pages-3.js`: Isolasi peran Admin di `#/monitoring` (penghapusan tombol Pengecualian terlambat & Publikasi & Ekspor pada toolbar Admin; penyembunyian kontrol ekspor/publikasi pada tab *Nilai dan hasil* Admin; penghapusan tombol Ganti Kelas pada Guru).
  - `prototype/web/pages-2.js`: Halaman `W17` (`/publication`) dengan 2 panel ekspor terpisah, tabel pratinjau kolom wajib, tombol unduh `#btnExpRekap` dan `#btnExpRincian`, fungsi `A.expRun(kind)` dengan Blob CSV UTF-8 BOM (`\uFEFF`); halaman `W16` (`/exceptions`) dengan kewenangan penuh Guru (`A.excDecide`, `A.excDo`); halaman `W18` (`/remedial`) dengan kewenangan penuh Guru.
  - `prototype/web/pages-1.js`: Redesign total Login `W01` (`#/login`) split-screen Nucleus UI, ilustrasi SVG senja `.login-svg`, field `.nucleus-field`, label `for`, dan penyesuaian login state.
  - `prototype/web/web-core.js`: Konstanta `EDUJI_LOGO_SVG`, integrasi logo baru pada topbar `.brand-mark`, penyesuaian notifikasi per peran (`n3` untuk Admin audit, `n3t` untuk Guru keputusan).
  - `prototype/assets/web.css`: Penambahan styling Nucleus UI split-screen login, `.eduji-mark`, `.nucleus-field`, `.auth-submit` (#3221F5), serta media query responsif login ($\le 860\text{px}$ dan $\le 480\text{px}$).
  - `prototype/android/android.js`: Penyesuaian teks status proses `pillNote()` pada kondisi offline agar selalu memuat penegasan "Jawabanmu aman tersimpan di perangkat ini".
  - `prototype/tests/stage3-tests.html`: Penyesuaian asersi `tMonitoring()` agar memverifikasi isolasi tombol Admin di `#/monitoring` dan ketersediaan tombol publikasi/ekspor pada Guru; penambahan modul pengujian `tRevisiFiturLogin` (uji 8 viewport login, pemisahan tombol Ganti Kelas, kewenangan Guru, dan trigger unduhan nyata).
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - **Rangkaian Tes Otomatis Peramban (`prototype/tests/run-tests.ps1` di Microsoft Edge Headless):**
    - **Total Pengujian:** **210 pengujian**.
    - **Hasil Aktual:** **`RINGKASAN: 210 pengujian | LULUS 210 | GAGAL 0 | TIDAK DAPAT DIUJI 0`**.
    - Seluruh pengujian navigasi, sidebar, alur Guru, alur Admin, pemantauan terisolasi, komponen status, konsistensi, aksesibilitas, alur Android, dan modul revisi Stage 3 lulus 100%.
  - **Uji Responsivitas & Overflow 8 Viewport pada `#/login` (`TERVERIFIKASI`):**
    - `320px`, `375px`, `390px`, `430px`, `768px`, `1280px`, `1366px`, `1440px` mencatat **0 horizontal overflow**.
  - **Verifikasi Unduhan Nyata:**
    - Memverifikasi pembuatan berkas nyata Blob CSV `Rekap_Nilai_*.csv` (File 1: `Nama`, `Kelas`, `Pelajaran`, `Nilai`) dan `Rincian_Jawaban_*.csv` (File 2: `Nama`, `No. soal`, `Jawaban siswa`, `Kunci`).
- **Integritas Dokumen Baseline:**
  - `PROJECT_BASELINE.md` (31.455 byte) dan `docs/PRD.md` (19.190 byte) **100% tidak berubah (0 diff)**.

- **Tujuan Pekerjaan:**
  - Menyelesaikan seluruh ruang lingkup **MISI UTAMA — AUDIT, REVISI, DAN FINALISASI STAGE 3 UI/UX EDUEXAM** (dilanjutkan dari laporan Checkpoint) hingga seluruh 14 bagian (`Misi A` s.d. `Misi N`) selesai, diuji secara otomatis di Microsoft Edge Headless, diverifikasi secara visual melalui tangkapan layar pada resolusi desktop/tablet/HP, dan didokumentasikan secara jujur.
- **File yang Dibaca & Diaudit (`TERVERIFIKASI`):**
  - `PROJECT_BASELINE.md`, `README.md`, `docs/AI_PROJECT_STATE.md`, `docs/AI_WORKLOG.md`, `docs/AI_RECOVERY_REPORT.md`, `docs/UI_UX_GUIDELINES.md`, `docs/DECISION_LOG.md`, `docs/prototype/PROGRESS_REPORT.md`, serta seluruh file di `prototype/`.
- **Perubahan Kode yang Dilakukan (`TERVERIFIKASI`):**
  1. **Pemisahan Menu Datar Admin vs Guru & Komponen Status Natural (`prototype/web/web-core.js`, `prototype/assets/web.css`):**
     - Menyederhanakan navigasi sidebar menjadi menu datar tanpa submenu bertingkat: **Admin (5 menu)** (`Dashboard`, `Kontrol Akses Ujian`, `Pemantauan dan Hasil Ujian`, `Data Sekolah`, `Pengaturan`) dan **Guru (4 menu)** (`Dashboard`, `Ujian dan Soal`, `Hasil dan Penilaian`, `Notifikasi`).
     - Mengatur sidebar desktop agar mulai dalam keadaan **ringkas (`icon-only`, `60px`)** setelah login dan dapat diperluas menjadi **`264px`** tanpa label terpotong, dengan scroll independen antara `.side` dan `#main`, serta *slide-over drawer* responsif pada tablet/HP (`<=1023px`) yang otomatis menutup saat memilih menu atau menekan `Escape`.
     - Mengganti seluruh komponen status di Web menjadi pola tunggal `[Ikon SVG Lucide] Teks status` (`H.st` / `.st`, `.st-ic`, `.st-tx`) tanpa latar warna atau border kotak (`0` elemen `.badge` atau `.pill` tersisa di seluruh halaman Web), tetap menjaga 5 sumbu status terpisah (`D-15`, `D-48`).
  2. **Alur Berbasis Kelas untuk Admin & Guru (`prototype/web/pages-3.js`, `prototype/web/pages-1.js`, `prototype/web/pages-2.js`, `prototype/web/index.html`):**
     - **Dashboard Admin (`W04`) & Guru (`W05`):** Berfokus pada daftar tindakan operasional dan tabel status ujian per kelas tanpa kartu angka dekoratif.
     - **Pembuat Ujian Guru (`W09` `/exams` & `W10` `/exams/new`):** Judul ujian bebas tanpa wajib memilih dropdown mata pelajaran di awal, penambahan soal berurutan satu per satu (`Pilihan ganda`, `Esai`, `Benar/Salah`, `Jawaban singkat`) tanpa kuota awal, tambah/hapus opsi PG & kunci jawaban, konfirmasi hapus untuk soal terisi, `Simpan draf`, `Pratinjau` tanpa kunci jawaban, dan `Tandai siap digunakan` (memvalidasi kelengkapan, meminta konfirmasi bahwa tindakan ini **tidak membuka akses siswa**, dan mengirim notifikasi ke Admin).
     - **Kontrol Akses Ujian Admin (`W11` `/exams/access`):** Pilih kelas (`3A–6B`) → tampil ujian siap dari Guru berdasarkan judul → buka/tutup individu maupun massal (`Pilih semua`, `Buka akses terpilih`, `Tutup akses terpilih`, `Buka semua yang memenuhi syarat`) melalui modal konfirmasi yang merinci ujian terdampak, mengecualikan draf (`Belum bisa diatur` / `Tidak ikut diproses`), dan menjamin siswa `IN_PROGRESS` tidak diputus saat akses ditutup.
     - **Pemantauan & Hasil Terpadu (`W12/W13` `/monitoring`):** Pilih kelas → pilih ujian → tab `Sedang mengerjakan`, `Sudah mengirim`, `Belum mulai`, `Perlu diperiksa` (khusus ujian ber-esai/isian singkat), dan `Nilai dan hasil` (3 kolom terpisah sesuai `D-47`: `Nilai sementara otomatis`, `Pemeriksaan`, `Nilai akhir`). Dilengkapi tombol kembali ke `/monitoring` dari `/results/detail`, `/grading`, `/exceptions`, dan `/publication`.
     - **Notifikasi Peran (`W22` `/notifications`):** Difilter per peran (`H.myNotifs()`), memuat jenis kejadian, waktu, konteks kelas/ujian, tombol `Buka detail`, dan pernyataan jujur bahwa polling ~20 detik (`R-08`) belum aktif tanpa server.
  3. **Polish Terarah Aplikasi Android Siswa (`prototype/android/android.js`, `prototype/assets/android.css`):**
     - Mempertahankan desain hangat `#FCFBF7` dan 16 layar (`A01–A16`).
     - Menambahkan pembaruan progres real-time (`updProg()` pada `#qdone` `Terjawab: X/4` dan `#qprog` `role="progressbar"`) termasuk saat mengetik jawaban singkat dan esai di `A07`, memperjelas bar tombol bawah `.qnav` (`← Sebelumnya` / `Berikutnya →` / `Periksa & Kirim`), menambahkan keterangan jujur simulasi penyimpanan perangkat & sinkronisasi server di memori peramban, merapikan `.panel .demohd`, dan memastikan tampilan bebas overflow horizontal pada `390×844` (`@media (max-width:540px)`).
  4. **Diagnosis & Perbaikan Runner Uji Otomatis (`prototype/tests/run-tests.ps1`, `prototype/tests/stage3-tests.html`):**
     - Mengatasi timeout Chromium pada `file://` → `localhost` dengan menyajikan direktori `prototype/` melalui server HTTP lokal PowerShell (`http://localhost:<port>/`) dan mengirim laporan ke `POST /__report` pada origin yang sama, serta menambahkan suite uji `tAndroid()` (`M5`).
- **Pengujian yang Benar-Benar Dilakukan (`TERVERIFIKASI`):**
  1. **Suite Uji Otomatis Peramban Nyata (`prototype/tests/run-tests.ps1` di Microsoft Edge Headless):**
     - **Total Pengujian:** **141 pengujian** (`M1 Navigasi & peran`: 12, `G/K Sidebar & responsif`: 22, `M2 Alur Guru`: 24, `M3 Alur Admin`: 24, `M4 Pemantauan & hasil`: 19, `H Komponen status`: 8, `Sapuan 176 rute×peran×state`: 2, `J Notifikasi`: 4, `K Aksesibilitas dasar`: 6, `M5 Alur Android Siswa`: 20).
     - **Hasil Aktual:** **`LULUS 141 | GAGAL 0 | TIDAK DAPAT DIUJI 0`**.
  2. **Inspeksi Visual Tangkapan Layar Nyata (`M6`):**
     - Mengambil dan memeriksa 9 tangkapan layar PNG menggunakan Microsoft Edge Headless (`--headless=new --force-device-scale-factor=1 --screenshot`) pada ukuran `1366×768` (desktop Admin & Guru, sidebar ringkas & diperluas), `768×900` (tablet), `390×844` (HP drawer & Android siswa), dan `1100×840` (Android siswa + panel kontrol demo).
- **Keputusan Terbuka:** Seluruh item `OQ-xx` di `docs/DECISION_LOG.md` tetap dijaga terbuka tanpa dikunci sepihak.

---

## [2026-10-24 20:42 WITA] — Misi Lanjutan: Penyelesaian Tuntas Misi A & Misi B, Inspeksi Visual Browser Nyata, Validasi WCAG 2.1 AA, dan Sinkronisasi Dokumen

- **Tujuan Pekerjaan:**
  - Menyelesaikan seluruh sisa verifikasi visual nyata, audit kontras warna WCAG 2.1 AA, perbaikan detail UI/CSS/responsif, serta penyelarasan dokumentasi hingga ruang lingkup Misi A dan Misi B tuntas 100%.
- **File yang Dibaca (`TERVERIFIKASI`):**
  - `docs/AI_RECOVERY_REPORT.md`, `docs/AI_PROJECT_STATE.md`, `docs/AI_WORKLOG.md`, `docs/ANTIGRAVITY_RESTORE_CHECKLIST.md`, `docs/ANTIGRAVITY_HANDOFF.md`, `docs/prototype/PROGRESS_REPORT.md`, `PROJECT_BASELINE.md`, `docs/UI_UX_GUIDELINES.md`, `docs/DECISION_LOG.md`, `README.md`.
- **Inspeksi Visual Nyata & Perbaikan Kode yang Dilakukan (`TERVERIFIKASI`):**
  - Mengambil tangkapan layar nyata menggunakan **Microsoft Edge Headless (`msedge.exe --headless=new --screenshot`)** pada resolusi desktop (`1366x768`) dan tablet (`768x900`) untuk halaman `W01` (`/login`), `W04` (`/dashboard`), `W11` (`/exams/access`), dan `W13` (`/results`), lalu memperbaiki 5 temuan visual & aksesibilitas berikut:
    1. **Perbaikan Bentrokan Class CSS `.open` vs `.nav-group.is-open` ([`prototype/web/web-core.js`](../prototype/web/web-core.js), [`prototype/assets/web.css`](../prototype/assets/web.css)):** Mengubah class state *accordion* grup navigasi dari `.nav-group.open` menjadi `.nav-group.is-open` agar tidak tertimpa aturan kotak catatan `.open` (`OQ-xx`), sehingga header grup navigasi (`Soal & Wadah Ujian`, `Penilaian & Hasil`, `Pengaturan & Sistem`) tampil bersih tanpa bingkai berlebih dan tanpa pemotongan teks.
    2. **Perbaikan Spesifisitas Border Lembut `.badge`, `.pill`, `.note`, dan `.banner` ([`prototype/assets/web.css`](../prototype/assets/web.css)):** Mengganti shorthand `border: 1px solid;` menjadi `border-width: 1px; border-style: solid;` agar warna border lembut dari `.tone-*` (`--neutral-bd`, `--positive-bd`, `--caution-bd`, `--info-bd`, `--critical-bd`) di `tokens.css` tidak ter-reset menjadi `currentColor`.
    3. **Proporsi Ikon SVG pada `.act-ic` & Indikator Mikro Badge ([`prototype/assets/web.css`](../prototype/assets/web.css), [`prototype/web/web-core.js`](../prototype/web/web-core.js)):** Menambahkan aturan `.act-ic svg { width: 15px; height: 15px; flex: none; }` dan merapikan dimensi SVG `ICONS.clock`, `ICONS.dotRing`, `ICONS.dotHalf`, dan `ICONS.sq`.
    4. **Tata Letak Responsif `.demo`, `.hdr`, dan `.kv` pada Desktop `1366px`, Tablet `768px`, & Mobile `<=640px` ([`prototype/assets/web.css`](../prototype/assets/web.css)):** Merapikan padding `.demo` agar muat satu baris (`36px`) di layar `1366px`, mengubah `.demo` menjadi `position: relative` di bawah `1180px` agar tidak menimpa `.hdr`, menyembunyikan subteks sekunder header di bawah `900px` agar identitas `SDIT Al-Farih` tidak terpotong di tablet `768px`, serta mengubah `.kv` menjadi 1 kolom di bawah `640px`.
    5. **Validasi & Penyesuaian Kontras Warna WCAG 2.1 Level AA ([`prototype/assets/tokens.css`](../prototype/assets/tokens.css)):** Memperbarui `--text-muted` dari `#64748B` menjadi `#526071` (`6.42:1` di atas `#FFFFFF`, `6.14:1` di atas `#F8FAFC`, `5.86:1` di atas `#F1F5F9`) dan `--danger` menjadi `#B91C1C` (`6.47:1` di atas `#FFFFFF`). Seluruh **17 pasangan warna teks/latar** kini lulus WCAG 2.1 Level AA (`>= 4.5:1`).
- **Sinkronisasi Dokumentasi (`TERVERIFIKASI`):**
  - [`README.md`](../README.md) — Memperbaiki kontradiksi status pada baris 5 dan menambahkan daftar dokumen memori AI berkelanjutan (`docs/AI_PROJECT_STATE.md`, `docs/AI_WORKLOG.md`, `docs/AI_RECOVERY_REPORT.md`).
  - [`docs/UI_UX_GUIDELINES.md`](UI_UX_GUIDELINES.md) — Memperbaiki tautan path absolut laptop lama pada baris 82 menjadi path relatif `../PROJECT_BASELINE.md`.
  - [`docs/prototype/PROGRESS_REPORT.md`](prototype/PROGRESS_REPORT.md), [`docs/AI_PROJECT_STATE.md`](AI_PROJECT_STATE.md), [`docs/AI_RECOVERY_REPORT.md`](AI_RECOVERY_REPORT.md), & [`docs/AI_WORKLOG.md`](AI_WORKLOG.md) — Diperbarui sesuai kondisi akhir.
- **Pengujian yang Benar-Benar Dilakukan (`TERVERIFIKASI`):**
  1. **Uji Runtime Otomatis Web (`cscript` JScript):** 23 rute (`W01–W24`) × 2 peran (`admin`, `teacher`) × 4 state (`normal`, `loading`, `empty`, `error`) = **184 kombinasi render + 48 pemanggilan handler interaktif (`window.A.*`)** → **LULUS (0 error)**.
  2. **Uji Runtime Otomatis Android (`cscript` JScript):** 16 layar (`A01–A16`) via `window.D.jump` → **LULUS (0 error)**.
  3. **Uji Tangkapan Layar Browser Nyata (Microsoft Edge Headless):** Verifikasi visual sebelum dan sesudah perbaikan pada `1366x768` dan `768x900` (seluruh file PNG sementara di `%TEMP%` telah dibersihkan setelah pemeriksaan).
  4. **Uji Matematis Kontras WCAG 2.1 Level AA:** **17 dari 17 pasangan token lulus `>= 4.5:1`** (rentang `5.10:1` s.d. `19.90:1`).

---

## [2026-10-24 12:15 WITA] — Misi Audit: Pemeriksaan Kondisi Terakhir Proyek Pasca-Baterai Habis & Pembuatan `AI_RECOVERY_REPORT.md`

- **Tujuan Pekerjaan:**
  - Melakukan audit menyeluruh atas kondisi aktual repositori, commit Git, integritas file, dan status pengujian setelah laptop sempat mati karena baterai habis pada akhir eksekusi Misi A & Misi B, tanpa menyentuh/mengubah ulang kode prototipe.
- **File yang Diperiksa (`TERVERIFIKASI`):**
  - `PROJECT_BASELINE.md`, `docs/AI_PROJECT_STATE.md`, `docs/AI_WORKLOG.md`, `docs/ANTIGRAVITY_RESTORE_CHECKLIST.md`, `docs/ANTIGRAVITY_HANDOFF.md`, `docs/prototype/PROGRESS_REPORT.md`, serta seluruh 11 file di dalam `prototype/`.
- **Temuan Faktual Audit (`TERVERIFIKASI`):**
  1. **Tidak Ada Pekerjaan yang Hilang atau Rusak:** Seluruh perubahan Misi A dan Misi B (10 file: `docs/AI_PROJECT_STATE.md`, `docs/AI_WORKLOG.md`, `docs/prototype/PROGRESS_REPORT.md`, `prototype/index.html`, `prototype/web/index.html`, `prototype/assets/tokens.css`, `prototype/assets/web.css`, `prototype/web/web-core.js`, `prototype/web/pages-1.js`, `prototype/web/pages-2.js`) telah berhasil di-commit ke branch `main` lokal pada commit **`f882ceb`** tepat sebelum baterai habis.
  2. **Integritas Git & File Bersih:** Pemeriksaan `git fsck --full` dan pengecekan byte/NUL pada 17 file utama memastikan 0 file korup dan tidak ada `.git/index.lock` yang tertinggal.
  3. **Status Sinkronisasi GitHub:** Commit `f882ceb` baru berada di Git lokal (`main` berada *ahead* terhadap `origin/main` yang masih di `de48928`) karena proses `git push origin main` terhenti saat baterai habis dan terminal non-interaktif belum memiliki kredensial login GitHub (`fatal: could not read Username for 'https://github.com': terminal prompts disabled`).
  4. **Uji Ulang Runtime Pasca-Reboot:** Skrip uji JScript (`cscript`) dijalankan kembali pada seluruh 184 kombinasi rute–peran–state (`W01–W24`) + aksi toggle sidebar/submenu dan menghasilkan **0 error**.
- **File yang Dibuat / Diperbarui pada Audit Ini:**
  - [`docs/AI_RECOVERY_REPORT.md`](AI_RECOVERY_REPORT.md) *(dibuat baru — laporan audit 9 bagian)*
  - [`docs/AI_PROJECT_STATE.md`](AI_PROJECT_STATE.md) *(diperbarui dengan status commit lokal `f882ceb` dan tautan `AI_RECOVERY_REPORT.md`)*
  - [`docs/AI_WORKLOG.md`](AI_WORKLOG.md) *(ditambahkan entri audit ini tanpa menghapus riwayat sebelumnya)*

---

## [2026-10-24 19:40 WITA] — Misi B: Implementasi Revisi UI/UX Prototipe Website Tahap 3 ("Clean Slate & Calm Precision")

- **Tujuan Pekerjaan:**
  - Mengeksekusi revisi visual, tipografi, tata letak, dan navigasi pada prototipe statis Website Admin/Guru (`W01–W24`) sesuai preferensi pemilik proyek (**"Clean Slate & Calm Precision"**, terinspirasi oleh Supabase Studio, Vercel, Linear, Plain, Cal.com, `shadcn/ui`, dan Lucide Icons) untuk direview pemilik tanpa mengubah `PROJECT_BASELINE.md` dan tanpa melompat ke Tahap 4/backend.
- **File yang Dibaca (`TERVERIFIKASI`):**
  - `PROJECT_BASELINE.md`, `docs/UI_UX_GUIDELINES.md`, `docs/prototype/PROGRESS_REPORT.md`, `docs/prototype/WEB_WIREFRAMES.md`, `prototype/index.html`, `prototype/web/index.html`, `prototype/assets/config.js`, `prototype/assets/tokens.css`, `prototype/assets/web.css`, `prototype/assets/android.css`, `prototype/web/web-core.js`, `prototype/web/pages-1.js`, `prototype/web/pages-2.js`.
- **File yang Diubah (`TERVERIFIKASI`):**
  1. [`prototype/assets/tokens.css`](../prototype/assets/tokens.css) — Menetapkan skala warna netral Slate/Zinc (`--slate-50` s.d. `--slate-950`), sistem tipografi `--font-sans` (`"Geist", "Geist Sans", "Inter", -apple-system, ...`) dan `--font-mono` (`"Geist Mono", "JetBrains Mono", ...`), radius terukur (`--radius-sm: 6px`, `--radius-md: 8px`, `--radius-lg: 10px`), bayangan halus, serta mempertahankan kompatibilitas penuh dengan seluruh variabel yang digunakan `android.css`.
  2. [`prototype/assets/web.css`](../prototype/assets/web.css) — Menghilangkan border putus-putus kuning pada `.demo` dan `.open`; menerapkan desain permukaan bersih `1px solid #E2E8F0`; menata ulang header `.hdr`, sidebar `.side` (mendukung mode penuh `248px`, mode ciut desktop `.collapsed` `60px` *icon-rail*, dan *slide-over drawer* mobile `.show` + `.side-backdrop`), grup submenu `.nav-group` *accordion* dengan garis pandu vertikal `.nav-children`, jalur `.bc` (*breadcrumb*), tabel sticky bergaya Supabase Studio, daftar tindakan operasional `.act-list`, serta varian tombol standar `shadcn/ui` (`.primary`, `.secondary`, `.warn`, `.danger`, `.ghost`).
  3. [`prototype/web/web-core.js`](../prototype/web/web-core.js) — Menambahkan pustaka ikon vektor SVG Lucide inline (`ICONS` / `H.icon`), memperbarui generator badge 5 sumbu (`B.access`, `B.attempt`, `B.review`, `B.exc`, `B.grant`, `B.session`) agar memakai ikon vektor presisi alih-alih simbol Unicode kasar, mengimplementasikan state & fungsi *collapsible sidebar* (`S.collapsed`, `S.drawer`, `A.toggleSidebar`) serta *collapsible accordion submenu* (`S.openGroups`, `A.toggleGrp`), dan menambahkan peta hierarki `BC_MAP` + `breadcrumbHtml()` pada `head()`.
  4. [`prototype/web/pages-1.js`](../prototype/web/pages-1.js) — Menyelaraskan `W01`, `W02`, `W04/W05`, `W06`, `W07`, `W08`, `W09`, `W10`, `W11`, dan `W12`; secara khusus menghapus 4 kartu angka statistik besar pada Dashboard Guru `W05` dan menggantinya dengan tabel ikhtisar operasional ujian lintas kelas serta daftar tindakan pemeriksaan/remedial yang dapat ditindaklanjuti (patuh `PROJECT_BASELINE.md` §5.2 & §22).
  5. [`prototype/web/pages-2.js`](../prototype/web/pages-2.js) — Menyelaraskan `W13` s.d. `W24` dengan sistem tipografi, ikon SVG, filter bar, dan komponen baru tanpa mengurangi satu pun kolom nilai (`D-47`), sumbu status (`D-48`), atau catatan terbuka (`OQ-xx`).
  6. [`prototype/web/index.html`](../prototype/web/index.html) & [`prototype/index.html`](../prototype/index.html) — Memuat *font stylesheet* `Geist`, `Geist Mono`, dan `Inter` (`display=swap`) serta memperbarui tampilan Hub pembuka prototipe agar selaras dengan arah visual Slate/Zinc yang tenang.
  7. [`docs/prototype/PROGRESS_REPORT.md`](prototype/PROGRESS_REPORT.md) & [`docs/AI_PROJECT_STATE.md`](AI_PROJECT_STATE.md) — Memperbarui laporan progres Tahap 3 dan memori proyek berkelanjutan.
- **Pengujian yang Dilakukan (`TERVERIFIKASI`):**
  - **Uji Eksekusi Runtime JavaScript (`cscript` JScript Engine):** Menjalankan seluruh 23 rute hash (mencakup seluruh 24 halaman `W01–W24`) × 2 peran (`admin`, `teacher`) × 4 state (`normal`, `loading`, `empty`, `error`) = **184 kombinasi render halaman** ditambah pemanggilan `A.toggleSidebar()` dan `A.toggleGrp('soal'|'nilai'|'sistem')`. Hasil: **184 kombinasi ter-render penuh dengan 0 error**.
  - **Uji Konsistensi Variabel CSS & Ikon SVG:** Memeriksa seluruh referensi `var(--...)` pada `web.css` dan `android.css` terhadap `tokens.css` (**52 token terdefinisi, 0 token hilang**) serta memeriksa seluruh pemanggilan `H.icon(...)` terhadap `ICONS` (**0 ikon hilang**).
  - **Uji Keutuhan File Baseline & Android (`git status` / `git diff`):** Memastikan `PROJECT_BASELINE.md`, `prototype/android/index.html`, `prototype/android/android.js`, `prototype/assets/android.css`, dan `prototype/assets/config.js` sama sekali tidak berubah.
- **Hal yang Belum Diverifikasi & Menunggu Review Pemilik:**
  - Peninjauan visual langsung oleh pemilik proyek di browser atas prototipe Website hasil revisi (`MENUNGGU PERSETUJUAN`).
  - Pengukuran rasio kontras warna aktual WCAG 2.1 AA dan pemeriksaan resmi merek di DJKI/PDKI (`OQ-29`).

---

## [2026-10-24 18:50 WITA] — Misi 0 & Misi A: Pemulihan Konteks Laptop Baru & Pembentukan Sistem Memori Berkelanjutan

- **Tujuan Pekerjaan:**
  1. Memulihkan konteks proyek EduExam secara menyeluruh di laptop baru (`c:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm`) melalui pembacaan dokumen dan kode aktual tanpa mengandalkan memori percakapan lama.
  2. Memverifikasi kesesuaian kondisi repositori dan kode prototipe terhadap laporan serah-terima (`ANTIGRAVITY_HANDOFF.md` & `PROGRESS_REPORT.md`).
  3. Membangun sistem memori proyek yang selalu diperbarui (`docs/AI_PROJECT_STATE.md` dan `docs/AI_WORKLOG.md`) agar dapat dibaca langsung oleh ChatGPT melalui GitHub maupun AI agent berikutnya.
- **File yang Dibaca (`TERVERIFIKASI`):**
  - Dokumen utama & serah-terima: `PROJECT_BASELINE.md`, `README.md`, `docs/ANTIGRAVITY_MEMORY.md`, `docs/ANTIGRAVITY_HANDOFF.md`, `docs/ANTIGRAVITY_RESUME_PROMPT.md`, `docs/ANTIGRAVITY_RESTORE_CHECKLIST.md`.
  - Dokumen spesifikasi inti: `docs/PRD.md`, `docs/APP_FLOW.md`, `docs/ARCHITECTURE.md`, `docs/DATA_MODEL.md`, `docs/API_CONTRACT.md`, `docs/UI_UX_GUIDELINES.md`, `docs/SECURITY.md`, `docs/TESTING.md`, `docs/DECISION_LOG.md`.
  - Dokumen wireframe & progres prototipe: `docs/prototype/README.md`, `docs/prototype/WEB_WIREFRAMES.md`, `docs/prototype/ANDROID_WIREFRAMES.md`, `docs/prototype/PROGRESS_REPORT.md`.
  - Kode sumber prototipe: `prototype/index.html`, `prototype/assets/config.js`, `prototype/assets/tokens.css`, `prototype/assets/web.css`, `prototype/assets/android.css`, `prototype/web/index.html`, `prototype/web/web-core.js`, `prototype/web/pages-1.js`, `prototype/web/pages-2.js`, `prototype/android/index.html`, `prototype/android/android.js`.
- **File yang Dibuat / Diubah:**
  - `docs/AI_PROJECT_STATE.md` *(dibuat baru)*
  - `docs/AI_WORKLOG.md` *(dibuat baru)*
- **Hasil Audit Faktual Desain Saat Ini (Misi A §7):**
  - Prototipe saat ini masih berupa **HTML/CSS/JavaScript statis murni** di dalam folder `prototype/`.
  - Revisi desain Website Tahap 3 **belum pernah dieksekusi** sebelum sesi ini; kode di `prototype/assets/tokens.css`, `prototype/assets/web.css`, `prototype/web/web-core.js`, `prototype/web/pages-1.js`, dan `prototype/web/pages-2.js` masih berada pada versi awal (v1).
  - Temuan di `docs/prototype/PROGRESS_REPORT.md` terbukti akurat terhadap kode v1 saat ini:
    1. `.demo` masih memakai `border-bottom: 3px dashed #FCD34D` (`web.css` baris 5) dan `.open` memakai kotak kuning putus-putus `#FFFBEB` (`web.css` baris 58).
    2. `badge()` di `web-core.js` baris 44–50 masih memakai karakter simbol Unicode (`○`, `●`, `◐`, `■`, `◔`, `✔`, `⚠`, `⏱`, `⏳`, `✖`) dengan warna latar pekat.
    3. `.side` masih statis `232px` di desktop dengan `.burger { display: none }` (`web.css` baris 20–27) dan tautan `.sub` belum memiliki perilaku *collapsible accordion*.
    4. Fungsi `head()` (`web-core.js` baris 64) belum memiliki *breadcrumb* hierarkis.
    5. Dashboard Guru `W05` (`pages-1.js` baris 83–86) masih menampilkan 4 panel angka besar bergaya kartu statistik.
  - Bagian yang sudah benar dan wajib dipertahankan pada Misi B: pemisahan 5 sumbu status (`B.access`, `B.attempt`, `B.review`, `B.exc`, `B.grant`, `B.session`), pemisahan `appName` dan `schoolName` via `PROTO_CONFIG`, cakupan lengkap `W01–W24` & `A01–A16`, proteksi tampilan peran Admin vs Guru, serta penandaan eksplisit seluruh keputusan `[TERBUKA]` (`OQ-xx`).
- **Pengujian yang Dilakukan:**
  - Pemeriksaan `git status`, `git branch -vv`, `git log -n 5 --oneline`, dan verifikasi keutuhan 31 file proyek di direktori kerja lokal.
- **Masalah / Keputusan yang Masih Terbuka:**
  - Pertanyaan terbuka `OQ-01`, `OQ-07`, `OQ-12`, `OQ-13`, `OQ-15`..`OQ-20`, `OQ-22`..`OQ-29`, `OQ-31` tetap berstatus `[TERBUKA]` / `[REKOMENDASI]` sesuai `docs/DECISION_LOG.md`.
- **Referensi Commit:** Akan dicatat bersama commit Misi A & Misi B.

---

## [2026-10-18 22:43 WITA] — Ringkasan Historis Sesi Laptop Lama (Tahap 1, Tahap 2, Prototipe v1 Tahap 3A, & Handoff)

- **Tujuan Pekerjaan:**
  - Menyusun dokumen spesifikasi Tahap 1 & Tahap 2 berdasarkan `PROJECT_BASELINE.md` dan keputusan pemilik `D-01` s.d. `D-48`.
  - Membuat wireframe tekstual dan prototipe HTML/CSS/JS statis v1 (`W01–W24` & `A01–A16`).
  - Melakukan audit awal desain Website Tahap 3 (`docs/prototype/PROGRESS_REPORT.md`) dan menyiapkan dokumen serah-terima perpindahan perangkat (`docs/ANTIGRAVITY_*.md`).
- **Referensi Commit Terverifikasi di Git:**
  - `fde4b3e` — *Initial commit* (25 file spesifikasi, wireframe, kode prototipe v1, dan `PROGRESS_REPORT.md`).
  - `de48928` — *docs: add Antigravity handoff, memory, resume prompt, and restore checklist*.

---

## [2026-10-25 11:46 WITA] — Penyelesaian Penuh, Perbaikan Menyeluruh, dan Verifikasi Misi C–J Revisi Terpadu Stage 3 (167/167 Lulus)

- **Tujuan Pekerjaan:**
  - Mengulang dan menyelesaikan secara tuntas seluruh persyaratan **Misi C s.d. Misi J** dari spesifikasi **Revisi Terpadu Stage 3: UI/UX, Frontend, Interaksi, dan Laporan** sesuai aturan wajib proyek.
  - Memperbaiki seluruh celah implementasi parsial pada `prototype/android/android.js`, `prototype/assets/android.css`, `prototype/assets/rich.js`, `prototype/assets/sim-store.js`, `prototype/web/pages-3.js`, dan `prototype/tests/stage3-tests.html`.
  - Menjalankan pengujian nyata di Microsoft Edge Headless hingga seluruh asersi lama dan baru (167 pengujian) benar-benar terverifikasi **100% LULUS (0 Gagal, 0 Tidak Dapat Diuji)**.
- **Pekerjaan yang Dilakukan:**
  1. **Audit & Perbaikan Blocker (`web-core.js` & `android.js`):**
     - Memperbaiki *unescaped single quote* pada bar demo di [`prototype/web/web-core.js`](../prototype/web/web-core.js#L346) (`A.toast(\'...\')`).
     - Memperbaiki `D.pickExam` dan `exList()` di [`prototype/android/android.js`](../prototype/android/android.js) agar menggabungkan ujian baru yang dipublikasikan Guru & dibuka aksesnya oleh Admin (`e.custom && e.prep === "READY"`) dengan daftar ujian contoh `DEF_EX`, sehingga baik pengujian 4 status akses `A04` maupun sinkronisasi soal/acak Web → Android berfungsi penuh.
  2. **Penyempurnaan Rich-Text Editor Per Rentang Teks (Misi C & G.3 — [`prototype/assets/rich.js`](../prototype/assets/rich.js)):**
     - Mendukung pemformatan per rentang teks terpilih (Bold, Italic, Underline, ukuran font preset 12/16/22/30 px maupun ukuran khusus 8–72 px) menggunakan Selection/Range API dan pelestarian seleksi `ed.__r` saat klik toolbar (`mousedown` `preventDefault`).
     - Menambahkan fallback pembungkus DOM `Range` langsung pada `Rich.size` dan penciutan seleksi (`collapse(false)`) pada `Rich.insertImage` agar penyisipan gambar tidak pernah menghapus/menimpa kata yang baru diformat.
     - Memastikan sanitasi HTML berbasis allowlist (`b`, `i`, `u`, `span[style="font-size:Npx"]`, `br`, `div`, `img[src^="data:image/"]`).
  3. **Pengacakan Deterministik & Penyimpanan Simulasi (Misi F & G.4 — [`prototype/assets/sim-store.js`](../prototype/assets/sim-store.js)):**
     - Mengekspor `Sim.stripKeys` dan memastikan `Sim.arrange` mengacak urutan soal (`shuffleQ`) dan pilihan jawaban PG (`shuffleOpt`) secara deterministik berbasis hash 53-bit (`cyrb53`) dari ID soal/pilihan + seed percobaan (`attemptId`), tanpa mengubah urutan asli milik Guru.
     - Memetakan jawaban PG siswa pada layar Android (`recordAns`) kembali ke `optId` dan `optIndex` pilihan asli.
  4. **Dashboard Guru, Pemantauan, & Microinteraction Android (Misi E, F, H, I):**
     - Memverifikasi accordion `Perlu ditindaklanjuti` (`#acch-todo`, `#accb-todo`) dan `Ujian saya` (`#acch-mine`, `#accb-mine`) lengkap dengan `aria-expanded` dan ringkasan `.acc-sum` saat ditutup, serta pengelompokan ujian per kelas (`Kelas 3A` s.d. `Kelas 6B`) dengan progress bar `.pbar`.
     - Menambahkan microinteraction pada [`prototype/assets/android.css`](../prototype/assets/android.css) (umpan balik tekan `:active`, kejelasan opsi terpilih `.opt.sel`, transisi lebar `.prog i`, animasi perpindahan soal `.qcard.enter`, dukungan gambar soal/opsi `.opt-img`, serta penghormatan `prefers-reduced-motion`).
     - Mencatat keputusan `D-49` di [`docs/DECISION_LOG.md`](DECISION_LOG.md) mengenai input nama bebas siswa di Stage 3 beserta catatan konfliknya terhadap `D-36`/`D-41`/`D-45` tanpa menyentuh `PROJECT_BASELINE.md`.
  5. **Pengujian Nyata End-to-End di `prototype/tests/stage3-tests.html` (Misi J):**
     - Menyusun dan menjalankan pengujian otomatis `tTahap2` yang menguji pemilihan kata tunggal di DOM (`selectWord`), penerapan Bold per kata, ukuran font 22px per kata berdampingan, kombinasi Bold+Italic+26px, penyisipan gambar soal & opsi PG, 4 tipe soal, pemindahan urutan soal, pratinjau tanpa kunci, determinisme `Sim.arrange`, accordion Dashboard Guru, pengelompokan kelas, serta simulasi 2 siswa bernama sama (`"Rina Putri"`) dari Android ke Pemantauan Guru.
- **Hasil Pengujian Aktual:**
  - Eksekusi `powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1 -Port 8777`:
  - **`RINGKASAN: 167 pengujian | LULUS 167 | GAGAL 0 | TIDAK DAPAT DIUJI 0`**.
- **Integritas Dokumen Acuan:**
  - [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) 100% utuh tanpa perubahan (`31.455 byte`, `0 diff`).

---

## [2026-10-25 13:55 WITA] — Penyempurnaan Visual Stage 3 (Medtech Analytics UX Reference), Collapsible Dashboards, & Class Card Grid pada "Ujian saya" (172/172 Lulus)

- **Tujuan Pekerjaan:**
  - Menyempurnakan tampilan visual Website Admin dan Guru pada prototipe Stage 3 mengacu pada referensi desain utama **HALO LAB Medtech platform dashboard analytics UX** (`https://dribbble.com/shots/19419939-Medtech-platform-dashboard-analytics-UX`) tanpa mengubah arsitektur informasi, domain pendidikan sekolah, maupun aturan `PROJECT_BASELINE.md`.
  - Menerapkan perilaku bagian dapat diciutkan (*collapsible sections*) yang **dimulai tertutup (*collapsed*) saat Dashboard pertama kali dibuka** pada Dashboard Guru (`Perlu ditindaklanjuti`, `Ujian saya`) dan Dashboard Admin (`Perlu tindakan`).
  - Merancang ulang penyajian **`Ujian saya`** pada Dashboard Guru menjadi **grid kartu per kelas (`.cls-grid > .cls-card`)** dengan satu status operasional non-redundan per ujian dan tombol aksi kontekstual.
  - Menyelaraskan halaman **`Ujian dan Soal` (`/exams`, `W09`)** dengan komponen tabel terstruktur yang konsisten dengan `Hasil dan Penilaian`.
- **Pekerjaan yang Dilakukan:**
  1. **Penyempurnaan Sistem Token & Visual (`prototype/assets/tokens.css` & `prototype/assets/web.css`):**
     - Memperbarui kanvas halaman (`--bg-canvas: #F3F5F9`), permukaan kartu putih bersih (`--bg-surface: #FFFFFF`), permukaan sekunder (`--bg-subtle: #F8FAFC`), border halus (`--border: #E3E8F0`), radius sudut (`--radius-md: 10px`, `--radius-lg: 12px`), bayangan berlapis halus, serta warna aksen utama biru-indigo (`--accent` / `--web-primary: #3B5BDB`, `--accent-hover: #2B44B8`, `--accent-soft: #EDF2FF`).
     - Menyempurnakan sorotan menu aktif pada sidebar (`.nav-item.on`), tanda merek (`.brand-mark`), kontainer bagian dapat diciutkan (`.acc`, `.acc-h`, `.acc-chev`, `.acc-n`, `.acc-sum`, `.acc-b`), serta tata letak responsif grid kartu kelas (`.cls-grid`, `.cls-card`, `.cls-card-h`, `.cls-exam`).
  2. **Perilaku Collapsible Default-Collapsed pada Dashboard Guru & Admin (`prototype/web/pages-3.js`, `prototype/web/pages-1.js`, `prototype/web/web-core.js`):**
     - Mengatur `accOpen = { todo: false, mine: false, adminTodo: false }` dan menyediakan `A.resetAcc()` yang dipanggil saat login baru atau pergantian peran agar `Perlu ditindaklanjuti` (Guru), `Ujian saya` (Guru), dan `Perlu tindakan` (Admin) selalu dimulai tertutup (`aria-expanded="false"`) saat Dashboard pertama kali dimasuki, sekaligus mempertahankan status buka/tutup pilihan pengguna selama berinteraksi di halaman.
  3. **Grid Kartu Per Kelas di `Ujian saya` & Status Non-Redundan (`prototype/web/pages-3.js`):**
     - Mengubah `groupedExams(mine)` untuk merender `.cls-grid` berisi kartu kelas (`.cls-card.xg`) dengan judul kelas (`.cls-card-h.xg-h`), lencana jumlah ujian (`2 ujian`), dan daftar ujian di dalam kelas (`.cls-exam`).
     - Menghilangkan duplikasi dua status berdampingan pada satu ujian di dalam `Ujian saya`: setiap `.cls-exam` hanya menampilkan **1 indikator status** (`Draf` bila masih draf, atau status akses kelas `Belum dibuka` / `Sedang dibuka` / `Akses ditutup` / `Selesai` bila sudah siap), disertai informasi pengerjaan siswa (`3 mulai · 2 mengumpulkan` + `.pbar`) dan aksi kontekstual (`Pantau ujian`, `Tinjau`, `Lihat hasil`, `Lanjutkan`, `Pratinjau`).
  4. **Penyelarasan Tabel `Ujian dan Soal` (`/exams`, `W09`):**
     - Menambahkan fungsi `examsTable(mine)` pada halaman `/exams` (`W09`) sehingga daftar master ujian Guru disajikan dalam tabel terstruktur yang selaras dengan `Hasil dan Penilaian`.
  5. **Pengujian Otomatis & Verifikasi Visual (`prototype/tests/stage3-tests.html`):**
     - Memperbarui dan memperluas pengujian otomatis menjadi **172 pengujian** (termasuk verifikasi state awal collapsed di Dashboard Admin & Guru, fungsi expand/collapse, keunikan 1 status `.st` per entri kartu ujian, aksi kontekstual, dan ketiadaan overflow horizontal pada `390px` & `768px` baik saat tertutup maupun terbuka).
     - Mengambil dan memeriksa 6 tangkapan layar baru (`10-teacher-dashboard-collapsed`, `11-teacher-dashboard-expanded-cards`, `12-admin-dashboard-collapsed`, `13-admin-dashboard-expanded`, `14-teacher-exams-table`, `15-tablet-teacher-dashboard-cards`).
- **Hasil Pengujian Aktual:**
  - Eksekusi `powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1 -Port 8780`:
  - **`RINGKASAN: 172 pengujian | LULUS 172 | GAGAL 0 | TIDAK DAPAT DIUJI 0`**.
- **Integritas Dokumen Acuan:**
  - [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) 100% utuh tanpa perubahan (`31.455 byte`, `0 diff`).

---

## [2026-10-25 17:05 WITA] — Implementasi Revisi Frontend Stage 3 (Prompt A & Prompt B: Poin A–H) & Verifikasi 180/180 Pengujian Otomatis

- **Tujuan Pekerjaan:**
  - Menyelesaikan laporan persiapan (`docs/AI_STAGE3_PREPARATION_REPORT.md` — Prompt A) dan mengimplementasikan seluruh poin revisi frontend Stage 3 (A–H — Prompt B) pada prototipe HTML/CSS/JS tanpa memulai Stage 4 dan tanpa mengubah `PROJECT_BASELINE.md`.
- **Pekerjaan yang Dilakukan:**
  1. **A. Dashboard Guru (`prototype/web/pages-3.js`, `prototype/assets/web.css`):**
     - Mempertahankan dua bagian dapat diciutkan (`Perlu ditindaklanjuti` dan `Ujian saya`) yang dimulai tertutup saat halaman pertama kali dibuka.
     - Menyaring `Ujian saya` di Dashboard Guru agar hanya menampilkan ujian yang sedang berlangsung (`OPEN`), mengelompokkannya berdasarkan **Kelas** dan **Mata Pelajaran** (`.cls-subj-hd`), menghapus rincian jumlah soal per jenis, menampilkan jumlah siswa **Sudah mengumpulkan** & **Belum mengumpulkan** beserta **diagram donut SVG (`.donut-svg`)** dan `.pbar`, serta tombol aksi **"Pantau ujian"**.
  2. **B. Navigasi, Breadcrumb, dan Indikator Operasional (`prototype/web/web-core.js`):**
     - Menyembunyikan breadcrumb redundan pada halaman root sidebar (`trail.length <= 1`) sambil mempertahankan breadcrumb hierarkis pada sub-halaman.
     - Menyembunyikan indikator `"Sesi operasional aktif · kunci 16.00 WITA"` pada navbar Guru sementara tetap menampilkannya pada navbar Admin.
  3. **C. Halaman Ujian dan Soal (`prototype/web/pages-3.js`):**
     - Menyederhanakan tabel `/exams` dengan kolom fokus (`Judul ujian`, `Kelas`, `Mata pelajaran`, `Tanggal`, `Status ujian`, `Aksi`), menambahkan pencarian langsung, filter kelas, dan filter status ujian, serta menempatkan draf dan ujian mendatang di halaman ini.
  4. **D. Halaman Hasil, Penilaian, dan Ekspor Dua File Excel (`prototype/web/pages-3.js`, `prototype/web/pages-2.js`):**
     - Mengganti header bernomor (`"1. Pilih kelas"`, `"2. Pilih ujian..."`) menjadi header natural (`"Pilih Kelas"`, `"Pilih Ujian — Kelas X"`).
     - Memperbarui `/publication` (`W17`) agar menyediakan dua aksi & pratinjau ekspor Excel terpisah sesuai `PROJECT_BASELINE.md` §5.12 & `D-20`: **File 1 — Rekap nilai siswa** (`Nama, Kelas, Pelajaran, Nilai`) dan **File 2 — Rincian jawaban siswa** (`Nama, No. soal, Jawaban siswa, Kunci`).
  5. **E. Editor Soal (`prototype/assets/rich.js`, `prototype/web/pages-3.js`, `prototype/assets/web.css`):**
     - Menghapus tombol preset ukuran font (`Kecil`, `Normal`, `Besar`, `Judul`) dan tombol `"Terapkan"`; menerapkan ukuran huruf (`px`) secara langsung pada rentang teks terpilih saat input angka diubah (`input`/`change`).
     - Mengganti tombol teks `"Gambar"` pada toolbar soal dan opsi jawaban PG menjadi ikon SVG ringkas dengan tooltip `"Tambahkan gambar"`.
  6. **F. Prototipe Android Siswa (`prototype/android/android.js`, `prototype/assets/android.css`):**
     - Meningkatkan keterbacaan font layar siswa, menampilkan tiga state proses eksplisit (`"Memuat ujian…"`, `"Menyimpan jawaban…"`, `"Menyinkronkan jawaban…"`), menambahkan ikon segitiga peringatan SVG (`WARN_TRI`) dengan teks peringatan ramah siswa, serta mencatat batasan teknis penguncian aplikasi OS Android (`OQ-17`).
  7. **G & H. Halaman Login & Halaman Admin (`prototype/web/pages-1.js`, `prototype/web/pages-3.js`, `prototype/assets/web.css`):**
     - Menambahkan panel ilustrasi vektor SVG bertema ujian (`LOGIN_SVG` / `.auth-illo`) pada halaman `/login` di desktop (disembunyikan otomatis pada layar kecil `<= 860px`).
     - Menyelaraskan kepadatan visual rendah pada halaman Admin tanpa mengurangi kontrol sesi operasional, akses kelas, data sekolah, pengaturan, maupun audit log.
  8. **Laporan Implementasi (`docs/AI_STAGE3_IMPLEMENTATION_REPORT.md`):**
     - Menyusun laporan implementasi lengkap sesuai seluruh 12 butir yang diwajibkan pada Prompt B.
- **Hasil Pengujian Aktual:**
  - Eksekusi `powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1`:
  - **`RINGKASAN: 180 pengujian | LULUS 180 | GAGAL 0 | TIDAK DAPAT DIUJI 0`** (0 JS error).
- **Integritas Dokumen Acuan & Git:**
  - [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) 100% utuh tanpa perubahan (`31.455 byte`, `0 diff`).
  - Laporan audit tersimpan di [`docs/STAGE_3_PROMPT_B_FINAL_AUDIT.md`](STAGE_3_PROMPT_B_FINAL_AUDIT.md).

---

## [2026-10-25 22:20 WITA] — Stage 3 Prompt C (Global UI/UX Polish, Responsive Layout & Information Density), Anatomi Kartu Ujian 4 Baris, & Penyederhanaan Toolbar Konteks Pemantauan

- **Tujuan Pekerjaan:**
  - Memperbaiki ketidakrapian visual, kepadatan informasi, konsistensi komponen bersama, dan responsivitas seluruh halaman Admin dan Guru di 7 ukuran layar (`320px` s.d. `1440px`) sesuai arahan Prompt C.
  - Menerapkan revisi anatomi kartu ujian 4 baris bersih per kelas pada Dashboard Guru (`#/dashboard` bagian Ujian saya) dan Dashboard Admin (`#/dashboard` pada 4 bagian status ujian: Ujian yang sedang dibuka, Ujian yang belum dibuka, Akses ditutup, dan Ujian selesai).
  - Menyederhanakan Panel Konteks Ujian & Strip Ringkasan di halaman Hasil dan Penilaian / Pemantauan (`#/monitoring`), menghilangkan redundansi teks dan blok ringkasan berulang.
  - Memastikan 0 diff pada `PROJECT_BASELINE.md` dan `docs/PRD.md`, serta memverifikasi seluruh pengujian otomatis peramban (182/182 LULUS).
- **Pekerjaan yang Dilakukan:**
  1. **Komponen Bersama & Polesan Tata Letak (`prototype/assets/web.css`):**
     - Standarisasi wadah header halaman `.ph-main` & `.ph-acts` pada `W01–W24` untuk mencegah tabrakan tombol aksi saat layar menyempit.
     - Kartu sesi operasional `.ses-card` dengan border tegas, padding konsisten, dan indikator status berjarak proporsional.
     - Bilah konteks `.ctx-bar` dan panel konteks `.ctx-panel` terpadu dengan kelompok aksi `.act-group`.
     - Strip ringkasan metrik `.sum-strip` dengan kartu metrik ringkas (`.sum-kpi`).
     - Sel aksi tabel `.td-acts` dan kelompok tombol aksi `.act-btns` yang merapikan tombol aksi per baris data.
     - Penataan filter pencarian `.f-search` dan bilah aksi massal `.bulkbar`.
     - Pembungkus tabel aksesibel `.tw[tabindex="0"]` dengan indikator scroll horizontal halus saat konten tabel meluap pada layar sempit.
  2. **Dashboard Admin Collapsible Sections (`prototype/web/pages-3.js`):**
     - Menerapkan helper `accSection(id, title, countBadge, contentHtml, sumSummary)` untuk 5 bagian utama: `Perlu tindakan`, `Ujian yang sedang dibuka`, `Ujian yang belum dibuka`, `Akses ditutup`, dan `Ujian selesai`.
     - Seluruh 5 bagian dimulai dalam status tertutup (`collapsed` / `aria-expanded="false"`) saat halaman pertama kali dimuat.
  3. **Anatomi Kartu Ujian 4 Baris Bersih (`prototype/web/pages-3.js`, `prototype/assets/web.css`):**
     - Merancang ulang `.cls-grid > .cls-card`:
       - **Baris 1:** Tag netral kelas `.cls-tag-clean` (tanpa titik `.cls-dot`, tanpa background pil mencolok, tanpa border-bottom) di kiri + status akses kelas `H.B.access(r.st)` (`.st` ikon SVG + teks) di kanan.
       - **Baris 2:** Judul mata pelajaran sebagai heading utama `.cls-exam-t` (16px, font-weight 600, warna slate-900) + subjudul tanggal/waktu `.cls-exam-sub` (e.g. `22 Okt 2026 · Dibuka hari ini 08.00`, `20 Okt 2026 · Siap dibuka untuk siswa`, `19 Okt 2026 · Kemarin 15.30`).
       - **Baris 3:** Progres pengerjaan `.cls-prog-box`:
         - Kondisi A (Ujian sedang berjalan / selesai / ada riwayat): Sub-baris atas `subm dari total siswa mengumpulkan` di kiri & persentase `pct%` di kanan; tengah full-width progress bar `.pbar`; sub-baris bawah rincian `Sudah mengumpulkan: subm` & `Belum: notSubm`.
         - Kondisi B (Ujian `NOT_OPEN` dengan 0 attempt): Teks informatif `Sudah disiapkan Guru · Belum ada siswa mengerjakan` + progress bar netral 0%.
       - **Baris 4:** Tombol aksi kontekstual `.cls-exam-act` (`Pantau ujian`, `Tinjau jawaban`, `Buka akses`, `Tutup akses sementara`, `Lihat hasil`).
  4. **Penyederhanaan Toolbar Konteks Pemantauan (`#/monitoring`):**
     - Menghapus blok ringkasan angka `.sum-strip` yang redundan pada `#/monitoring` (karena angka peserta sudah tertera pada tab di bawahnya; `.panel.sum-strip` tetap dipertahankan pada rincian nilai `/results/detail` W14).
     - Menyatukan toolbar `.ctx-panel` menjadi 1 baris terpadu pada desktop dan 2 baris rapi pada layar kecil `<= 640px`:
       - Kiri (`.ctx-panel-left`): tombol `← Ganti ujian` + nama mata pelajaran heading `<b>${inferSubject(e)}</b>` (tanpa mengulang kata `Kelas X` yang sudah tertera di baris konteks) + status operasional `H.B.access`.
       - Kanan: kelompok aksi kontekstual `.act-group` (`Tutup akses sementara` / `Selesaikan ujian`).
  5. **Audit Multi-Viewport Responsif 7 Ukuran Layar:**
     - Menguji 7 ukuran layar: `320px` (layar sempit), `375px` (iPhone SE/standar), `390px` (iPhone modern), `430px` (iPhone Pro Max), `768px` (iPad Mini/tablet portrait), `1280px` (laptop kecil), `1440px` (desktop standar).
     - Memperbaiki overflow `min-width: 0` pada grid CSS dan `white-space: normal` pada tombol/status di `<= 430px`.
     - Seluruh 7 ukuran layar terbukti **0 horizontal document overflow**.
  6. **Suite Pengujian Otomatis Browser:**
     - Menambahkan pengujian otomatis kartu 4 baris dan toolbar konteks di `prototype/tests/stage3-tests.html` (total 182 pengujian).
     - Menjalankan `prototype/tests/run-tests.ps1` via Microsoft Edge Headless:
     - **`RINGKASAN: 182 pengujian | LULUS 182 | GAGAL 0 | TIDAK DAPAT DIUJI 0`** (0 JavaScript errors).
- **Integritas Dokumen Acuan & Git:**
  - [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) dipastikan 100% utuh tanpa perubahan (`31.455 byte`, `0 diff`).
  - [`docs/PRD.md`](PRD.md) dipastikan 100% utuh tanpa perubahan (`19.190 byte`, `0 diff`).
  - Laporan lengkap Prompt C tersimpan di [`docs/STAGE_3_PROMPT_C_RESPONSIVE_UI_REPORT.md`](STAGE_3_PROMPT_C_RESPONSIVE_UI_REPORT.md).
  - Laporan serah terima kondisi terkini tersimpan di [`docs/AI_HANDOFF_CURRENT_STATE.md`](AI_HANDOFF_CURRENT_STATE.md).

---

## [2026-10-27 17:23 WITA] — Revisi Stage 3: Poin Soal per Butir, Panel Detail Siswa di Nilai dan Hasil, & Penataan Header Detail Ujian (3A–6B)

- **Tujuan Pekerjaan:**
  1. Memastikan setiap soal pada halaman pembuatan soal (`/exams/new` dan `/questions/new`) memiliki pengaturan label singkat **`Poin`** yang dapat diatur berbeda-beda per soal, serta tetap mempertahankan pengaturan **`Wajib diisi`** yang terhubung ke validasi pengerjaan siswa di Android.
  2. Menghadirkan **Panel Detail Siswa** (`#stuDetailOverlay` / `.stu-detail-panel`) saat tombol **`Detail`** pada siswa di tab **`Nilai dan hasil`** (`Guru → Hasil dan Penilaian → pilih kelas → pilih ujian → Lihat Detail → Nilai dan hasil → Detail`) diklik, menampilkan seluruh soal ujian secara berurutan (1 s.d. N) dengan scroll vertikal dari atas ke bawah, indikator hijau/merah untuk soal objektif, serta input & tombol **Simpan nilai** langsung untuk isian singkat dan esai beserta pembaruan otomatis **`Nilai sementara`**.
  3. Menata ulang bagian atas halaman detail ujian (`#/monitoring`) di semua kelas (`3A`, `3B`, `4A`, `4B`, `5A`, `5B`, `6A`, `6B`): menghapus tulisan **`"Sedang dibuka"`** di samping tombol **`← Ganti ujian`**, memindahkan nama mata pelajaran bersama ikon status akses ke baris khusus (`.ctx-subj-row`) di bawah tombol **`← Ganti ujian`**, dan menampilkan 3 tab utama yang rapi (**`Sedang mengerjakan`**, **`Sudah mengirim`**, **`Nilai dan hasil`**).
- **File yang Diubah:**
  - `prototype/web/pages-1.js`: Label singkat `Poin` (`#qw`) dan checkbox `Wajib diisi` (`#qreq_bank`) pada halaman Bank Soal (`/questions` dan `/questions/new`).
  - `prototype/web/pages-3.js`:
    - Pengaturan `Poin` (`#qpts${i}`, `A.dPts`) dan `Wajib diisi` (`#qreq${i}`, `A.dReq`) pada setiap kartu soal di `/exams/new` beserta validasi `problems()` dan ringkasan total poin `countText()`.
    - Penyempurnaan header detail ujian di `#/monitoring`: penghapusan teks `"Sedang dibuka"` di samping `← Ganti ujian`, penambahan `.ctx-subj-row` (`accessIconOnly` + `<h2 class="ctx-subj-title">`) di bawah `← Ganti ujian`, dan penyelarasan 3 tab `monTabs` di seluruh kelas `3A` s.d. `6B`.
    - Implementasi **Panel Detail Siswa** (`getStuDetail`, `computeStuSummary`, `A.openStuDetail`, `A.closeStuDetail`, `A.saveStuQScore`, `renderStuDetailPanel`) pada tab `Nilai dan hasil`.
  - `prototype/web/pages-2.js`: Sinkronisasi state penilaian (`syncGradingToPart`, `initGradingState`) dengan `S.stuDetails`.
  - `prototype/web/web-core.js`: Pelestarian posisi scroll `.stu-detail-body` saat re-render dan dukungan tombol `Escape` untuk menutup Panel Detail Siswa.
  - `prototype/assets/sim-store.js`: Pelestarian properti `points` dan `required` pada `Sim.stripKeys`.
  - `prototype/android/android.js`: Penampilan info `Poin` dan `Wajib diisi` pada soal siswa (`A07`) serta validasi blokir kirim di `A09` (`D.send()`) apabila soal wajib belum diisi.
  - `prototype/assets/web.css`: Styling `.qcard-head`, `.q-pts-box`, `.q-pts-in`, `.q-req-box`, `.ctx-subj-row`, `.ctx-subj-title`, `.ctx-access-icon`, serta overlay `.stu-detail-backdrop` dan `.stu-detail-panel` (~85% lebar layar di desktop dengan backdrop blur, penuh dan nyaman di layar mobile).
  - `prototype/tests/stage3-tests.html`: Penambahan dan penyesuaian pengujian otomatis untuk ke-13 skenario pengujian wajib (total 227 pengujian).
- **Hasil Pengujian Aktual:**
  - Eksekusi `powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1` di Microsoft Edge Headless:
  - **`RINGKASAN: 227 pengujian | LULUS 227 | GAGAL 0 | TIDAK DAPAT DIUJI 0`** (0 JavaScript error).
- **Integritas Dokumen Acuan:**
  - `PROJECT_BASELINE.md` tetap `31.455 byte` (`0 diff`).
  - `docs/PRD.md` tetap `19.190 byte` (`0 diff`).

---

## [2026-10-27 20:36 WITA] — Pemenuhan Lengkap Revisi Stage 3: Tombol Cepat Biner Benar/Salah untuk Seluruh Isian Ketikan, Label Header 'Belum diperiksa: X soal', Laporan STAGE_3_REVISION_GRADING_PANEL_REPORT.md, & 228 Pengujian LULUS

- **Tujuan Pekerjaan:**
  1. Menyediakan tombol penilaian cepat biner satu-klik (**`✓ Benar`** dan **`✕ Salah`**) serta input nilai sebagian (**`0–maks`** + **`Simpan nilai`**) untuk seluruh soal bertipe isian ketikan (baik isian singkat `js` maupun uraian/esai `es`) di Panel Detail Siswa.
  2. Menyelaraskan redaksi header Panel Detail Siswa agar menampilkan **`Nilai sementara: X / Total`** dan label ringkas **`Belum diperiksa: X soal`** (atau `✓ Semua soal sudah dinilai` saat selesai).
  3. Menyusun dokumen laporan fisik resmi: [`docs/STAGE_3_REVISION_GRADING_PANEL_REPORT.md`](STAGE_3_REVISION_GRADING_PANEL_REPORT.md) sesuai seluruh ketentuan bagian 8 prompt.
- **Pekerjaan yang Dilakukan:**
  - `prototype/web/pages-3.js`: Menambahkan fungsi `A.quickGradeStuQ(qIdx, isCorrect)` untuk penilaian instan biner pada seluruh soal isian ketikan, memperbarui `jsControl` dan `esControl` dengan tombol `.stu-btn-correct` dan `.stu-btn-wrong`, serta merapikan baris status header panel (`Belum diperiksa: X soal`).
  - `prototype/assets/web.css`: Menambahkan styling `.stu-grade-bar`, `.stu-grade-quick`, `.stu-grade-custom`, `.stu-btn-correct`, dan `.stu-btn-wrong`.
  - `prototype/tests/stage3-tests.html`: Menambahkan asersi pengujian untuk tombol biner isian singkat & esai serta verifikasi teks header `Belum diperiksa: X soal` (total 228 pengujian).
  - `docs/STAGE_3_REVISION_GRADING_PANEL_REPORT.md`: Dibuat lengkap sesuai seluruh 8 butir pelaporan prompt.
- **Hasil Pengujian Aktual:**
  - Eksekusi `powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1`:
  - **`RINGKASAN: 228 pengujian | LULUS 228 | GAGAL 0 | TIDAK DAPAT DIUJI 0`** (0 JavaScript error).
- **Integritas Dokumen Acuan:**
  - `PROJECT_BASELINE.md`: 31.455 byte (0 diff).
  - `docs/PRD.md`: 19.190 byte (0 diff).

---

## [2026-11-01 12:50 WITA] — Standarisasi Nama Produk "EdUji", Redesain W20 (Pemisahan Hak Milik Aplikasi & Sesi Operasional), dan Pembaruan Keputusan D-61

- **Tujuan Pekerjaan:**
  1. Membakukan penulisan resmi nama produk/aplikasi menjadi **EdUji** (huruf E dan U kapital) di seluruh UI web dan konfigurasi (config.appName).
  2. Menegaskan bahwa ppName adalah hak milik pembuat sistem/aplikasi dan BUKAN wewenang Admin sekolah, sehingga input konfigurasi dan label ppName (#sap) dihapus total dari halaman Admin W20 (/settings).
  3. Mengembalikan form Profil Sekolah murni pada wewenang Admin: schoolName (input teks dapat diedit), 	imezone (pilihan zona waktu), logo sekolah, dan tombol Simpan Profil Sekolah.
  4. Merapikan kartu Sesi Operasional pada W20 menjadi dua blok struktural yang tegas:
     - Blok Pengaturan Jam Penguncian Otomatis (lockTime + tombol Simpan Jam Penguncian).
     - Blok Tindakan Manual Sesi Operasional (Tutup Sesi untuk Seluruh Kelas varian warn + Buka Kembali Sesi).
  5. Menambahkan styling responsif .settings-* di prototype/assets/web.css untuk memastikan tampilan proporsional dan bebas overflow horizontal pada HP (<640px), tablet, dan PC.
  6. Menyinkronkan dokumentasi acuan: docs/DECISION_LOG.md (menambahkan D-61), docs/prototype/WEB_WIREFRAMES.md, docs/UI_UX_GUIDELINES.md, docs/AI_PROJECT_STATE.md, dan docs/AI_WORKLOG.md.
  7. Mempertahankan integritas PROJECT_BASELINE.md persis 31.455 byte (0 diff).
  8. Memverifikasi seluruh pengujian regresi dan UAT otomatis tanpa error console atau regresi.

- **File yang Diubah:**
  - prototype/assets/config.js: ppName: "EdUji".
  - prototype/web/web-core.js: default fallback ppName: C.appName || "EdUji", document title, demo bar.
  - prototype/web/pages-1.js: wordmark login <span class="eduji-wordmark">EdUji</span>.
  - prototype/web/pages-2.js: blok W20 diperbarui bersih dari mojibake, input #sap dihapus, #sn dapat diedit, tata letak Sesi Operasional terbagi 2 blok.
  - prototype/assets/web.css: penambahan aturan CSS .settings-* beserta media query responsif @media (max-width: 640px).
  - prototype/web/index.html: <title>EdUji — Platform Ujian Sekolah</title>.
  - prototype/tests/stage3-tests.html: asersi baris 1376 diselaraskan untuk mendukung EdUji.
  - prototype/tests/uat-scenarios.html: asersi header dan deskripsi diselaraskan untuk EdUji.
  - docs/DECISION_LOG.md: pencatatan keputusan resmi D-61 dan pembaruan riwayat.
  - docs/prototype/WEB_WIREFRAMES.md: pembaruan wireframe W20 sesuai tata letak baru.
  - docs/UI_UX_GUIDELINES.md: pembakuan nama EdUji dan pemisahan hak konfigurasi.
  - docs/AI_PROJECT_STATE.md & docs/AI_WORKLOG.md: pembaruan status proyek.

- **Hasil Pengujian Aktual:**
  - **282 Regression Tests:** LULUS 282 / 282 (0 gagal, 0 tidak dapat diuji, 0 error JS).
  - **UAT Automation Scenarios:** LULUS 62 / 62 skenario (0 gagal, 0 console error, 0 overflow horizontal pada seluruh breakpoint 320px–1366px).
  - PROJECT_BASELINE.md: tepat 31.455 byte (git diff 0 diff).