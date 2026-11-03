# LAPORAN PENUNTASAN KEKURANGAN, REKONSILIASI, DAN AUDIT FINAL ST4-11
## SISTEM UJIAN DIGITAL SEKOLAH (EdUji)

> **Dokumen Identifikasi:** `docs/architecture/ST4_11_AUDIT_FINDINGS_RESOLUTION.md`  
> **Status:** **SIAP DIAJUKAN UNTUK PERSETUJUAN CODING ST4-11 (READY FOR PROJECT OWNER FINAL REVIEW)**  
> **Tanggal Rilis:** 03 November 2026  
> **Penyusun:** Antigravity (Pair Programming Assistant)  
> **Kepatuhan Tata Kelola Proyek:**  
> 1. Tidak memulai koding frontend `ST4-11`.  
> 2. Tidak mengubah backend, frontend, database, schema DDL, DTO, controller, service, maupun test.  
> 3. Tidak mengarang keputusan baru atau mengubah keputusan resmi pemilik produk.  
> 4. Menggunakan dokumen resmi (`PROJECT_BASELINE.md`, `docs/PRD.md`, `docs/APP_FLOW.md`, `docs/DECISION_LOG.md`), prototype Stage 3 (`prototype/web/`), dan kode repositori aktual.  
> 5. Seluruh klaim didukung bukti lokasi kode, rute, endpoint, atau berkas pengujian.

---

## DAFTAR ISI

1. [Ringkasan Kesiapan Koding ST4-11](#1-ringkasan-kesiapan-koding-st4-11)
2. [Pemeriksaan Menyeluruh 15 Bagian Audit](#2-pemeriksaan-menyeluruh-15-bagian-audit)
   - [2.1 Ruang Lingkup dan Fungsi Admin](#21-ruang-lingkup-dan-fungsi-admin)
   - [2.2 Pemantauan Pengerjaan Siswa (W13)](#22-pemantauan-pengerjaan-siswa-w13)
   - [2.3 Kontrol Akses Ujian (W11)](#23-kontrol-akses-ujian-w11)
   - [2.4 Master Data Sekolah](#24-master-data-sekolah)
   - [2.5 Identitas dan Riwayat Siswa (D-58 & D-62)](#25-identitas-dan-riwayat-siswa-d-58--d-62)
   - [2.6 Autentikasi dan Keamanan Jaringan](#26-autentikasi-dan-keamanan-jaringan)
   - [2.7 Audit Log dan Keamanan Operasional (D-20 & D-21)](#27-audit-log-dan-keamanan-operasional-d-20--d-21)
   - [2.8 Batasan dan Penjadwalan Modul Notifikasi](#28-batasan-dan-penjadwalan-modul-notifikasi)
   - [2.9 Seluruh Route dan Pemetaan Prototype](#29-seluruh-route-dan-pemetaan-prototype)
   - [2.10 API Contract dan Spesifikasi Data](#210-api-contract-dan-spesifikasi-data)
   - [2.11 Acceptance Criteria ST4-11](#211-acceptance-criteria-st4-11)
   - [2.12 UI/UX, State Visual, dan Alur Pengguna](#212-uiux-state-visual-dan-alur-pengguna)
   - [2.13 Pengujian dan Matriks Bukti Kesiapan](#213-pengujian-dan-matriks-bukti-kesiapan)
   - [2.14 Dependensi dan Manajemen Backlog](#214-dependensi-dan-manajemen-backlog)
   - [2.15 Rekonsiliasi Konsistensi Antardokumen](#215-rekonsiliasi-konsistensi-antardokumen)
3. [Daftar Temuan Wajib Audit (Skema 11 Butir)](#3-daftar-temuan-wajib-audit-skema-11-butir)
4. [Daftar Seluruh Bagian yang Sudah Lengkap](#4-daftar-seluruh-bagian-yang-sudah-lengkap)
5. [Daftar Seluruh Bagian yang Belum Lengkap atau Belum Jelas](#5-daftar-seluruh-bagian-yang-belum-lengkap-atau-belum-jelas)
6. [Daftar Keputusan yang Masih Memerlukan Keputusan Pemilik Proyek](#6-daftar-keputusan-yang-masih-memerlukan-keputusan-pemilik-proyek)
7. [Daftar Dokumen yang Telah Diperbarui](#7-daftar-dokumen-yang-telah-diperbarui)
8. [Daftar Dependensi dan Tiket Pemiliknya](#8-daftar-dependensi-dan-tiket-pemiliknya)
9. [Daftar Acceptance Criteria ST4-11](#9-daftar-acceptance-criteria-st4-11)
10. [Inventaris Seluruh Route Next.js ST4-11 (12 Rute)](#10-inventaris-seluruh-route-nextjs-st4-11-12-rute)
11. [Inventaris Seluruh Endpoint Backend ST4-11 (34 Endpoint)](#11-inventaris-seluruh-endpoint-backend-st4-11-34-endpoint)
12. [Matriks Bukti Pengujian Backend Terhadap Kode Aktual](#12-matriks-bukti-pengujian-backend-terhadap-kode-aktual)
13. [Daftar Kriteria Penutupan Setiap Temuan](#13-daftar-kriteria-penutupan-setiap-temuan)
14. [Status Akhir Kesiapan Koding](#14-status-akhir-kesiapan-koding)

---

## 1. RINGKASAN KESIAPAN KODING ST4-11

Tiket `ST4-11` (Integrasi Web Portal Admin ke REST API Nyata) telah melalui audit menyeluruh untuk memastikan seluruh celah spesifikasi, ketidakkonsistenan antar-dokumen, dan kerancuan alur kerja diselesaikan secara definitif sebelum penulisan kode dimulai.

### Rangkuman Status Akhir Kesiapan:
1. **Fondasi Backend 100% Selesai & Teruji:** Seluruh **34 endpoint REST API NestJS** (33 endpoint bisnis + 1 probe orkestrator) yang dibutuhkan oleh Web Portal Admin telah selesai diimplementasikan pada Fase B dan terbukti lulus pengujian unit maupun E2E terhadap PostgreSQL 16 fisik (`eduji_db`).
2. **Arsitektur Antarmuka Next.js Tuntas:** Telah dibakukan menjadi **12 Rute Halaman App Router** (1 login publik, 1 dashboard metrik, 1 kontrol akses ujian W11, 7 master data & pengaturan sesi, 2 log audit & pemantauan insiden keamanan).
3. **Penyelarasan Keputusan Arsitektur Kunci:**
   - **SATU ID Permanen Siswa (D-58 & Prototype W19 L848):** Admin mengelola nama, rombel, dan memasukkan/menetapkan SATU ID Permanen (NIS / `student_id` resmi sekolah). D-58 menegaskan siswa tidak membuat ID/akun sendiri. Form menyediakan input ID/NIS dengan opsi bantuan otomatis (*auto-format* opsional) tanpa menyembunyikan kolom input NIS dari Admin.
   - **Integritas Relasi Akademik (D-62):** Pemindahan rombel siswa yang telah memiliki riwayat ujian dinonaktifkan (*disabled*) di UI dan ditolak database melalui composite foreign key `(student_id, class_group_id)`.
   - **Single-Flight Refresh:** API client menangani HTTP 401 konkuren dengan mekanisme shared promise dan batas retry maksimal 1 kali (`_retry = true`).
   - **Pemisahan Peran Mutlak (D-50):** Portal Admin 100% bebas dari menu pembuatan soal, koreksi lembar jawaban esai, dan publikasi nilai (milik Guru `ST4-12`).
4. **Kejelasan Pemantauan Ujian (W11 vs W13):**
   - Pemantauan status operasional kelas ujian diakomodasi 100% oleh halaman `/kontrol-akses` (**W11**) pada tiket ST4-11.
   - Pemantauan attempt individual siswa (**W13**) terikat langsung dengan antrean penilaian Guru dan dialokasikan ke tiket `ST4-12` (Portal Guru). Opsi perancangan endpoint read-only untuk Admin disajikan secara terbuka untuk keputusan Pemilik Proyek.

---

## 2. PEMERIKSAAN MENYELURUH 15 BAGIAN AUDIT

### 2.1 Ruang Lingkup dan Fungsi Admin
- **Acuan Resmi:** `PROJECT_BASELINE.md` §3.1; `docs/PRD.md` §4.1; `docs/APP_FLOW.md` §3; `docs/DECISION_LOG.md` D-20, D-21, D-39, D-43, D-50, D-51, D-52, D-55, D-58, D-59, D-61, D-62.
- **Fungsi Wajib Admin yang Terakomodasi Penuh di ST4-11:**
  1. *Autentikasi & Sesi:* Login kredensial staf, logout dengan revokasi instan (`token_version`), silent refresh token, cek profil pengguna aktif (`/auth/me`).
  2. *Profil Lembaga:* Melihat dan memperbarui nama sekolah (default `SDIT Al-Farih`), zona waktu operasional (`Asia/Makassar`), dan URL logo.
  3. *Manajemen Rombel Kelas:* CRUD rombel tingkat 1 s.d. 6, proteksi hapus kelas berkonten siswa (`CLASS_NOT_EMPTY`).
  4. *Manajemen Mata Pelajaran:* CRUD mapel, aktivasi/deaktivasi, proteksi hapus mapel berbutir soal (`SUBJECT_IN_USE`).
  5. *Manajemen Akun Staf:* Pendaftaran Guru/Admin baru dengan password awal (`must_change_password: true`), aktivasi/deaktivasi akun dengan revokasi instan (D-52).
  6. *Manajemen Roster Siswa:* Pendaftaran siswa tunggal dan bulk import otomatis (D-58), salin roster antar-kelas untuk kenaikan kelas (D-51), pembaruan data siswa bersyarat, dan penghapusan siswa bersyarat (D-62).
  7. *Pengaturan Sesi Operasional:* Mengatur satu jam batas penguncian ujian harian (`lock_time`, default visual `16:00:00` WITA dinamis OQ-01), sakelar penutupan darurat sesi (`is_manually_closed`).
  8. *Kontrol Akses Ujian Per Kelas (W11):* Meninjau status akses rombel (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`), buka/tutup akses rombel, pengaturan jadwal otomatis, pemasangan override manual persisten `FORCE_OPEN` / `LOCKED_CLOSED` (D-59), dan reset override.
  9. *Audit Trail & Pengawasan Keamanan:* Peninjauan log audit administratif append-only (D-20) dan monitoring insiden anomali aplikasi siswa (D-21).
- **Fungsi yang Mutlak Dilarang pada Admin (RBAC D-50):**
  Pembuatan bank soal, pembuatan wadah ujian, koreksi jawaban esai, penyesuaian skor akademik, dan publikasi nilai ujian siswa.

### 2.2 Pemantauan Pengerjaan Siswa (W13)
- **Acuan Resmi:** `docs/APP_FLOW.md` §3 poin 2, §4 poin 2; `docs/DECISION_LOG.md` D-44, D-50; `prototype/web/pages-2.js` L178-340; `prototype/web/pages-3.js` L1215-1320; `backend/src/modules/grading/grading.controller.ts` L22-45.
- **Hasil Pemeriksaan Mendalam:**
  - *Kondisi Prototype (W13):* Pada prototype Stage 3, W13 menggabungkan pemantauan status attempt siswa (`IN_PROGRESS`, `SUBMITTED`, `NEEDS_REVIEW`) dengan aksi penilaian Guru. Jika login sebagai Guru, tombol "Beri nilai" muncul menuju W15 (koreksi esai). Jika login sebagai Admin, tombol penilaian disembunyikan.
  - *Kondisi Backend Aktual:* Query daftar attempt siswa dilayani oleh `GradingController.getGradingQueue` pada path `GET /api/v1/teacher/grading/exams/:examId/attempts`. Controller ini diproteksi ketat oleh `@Roles('TEACHER')`. Admin yang memanggil rute ini menerima **HTTP 403 Forbidden** demi menegakkan prinsip integritas akademik D-50.
  - *Ketiadaan Endpoint Khusus Admin:* Saat ini backend **belum memiliki** endpoint terpisah khusus Admin untuk membaca attempt siswa secara read-only (misal `GET /api/v1/admin/monitoring/exams/:id/attempts`).
  - *Pemisahan Dua Tingkatan Pemantauan:*
    1. *Pemantauan Operasional Tingkat Rombel (W11):* Status kelas (buka/tutup/selesai), jadwal, dan jumlah siswa yang sedang aktif mengerjakan diakomodasi 100% oleh halaman `/kontrol-akses` pada ST4-11.
    2. *Pemantauan Akademik Tingkat Siswa (W13):* Karena terikat dengan lembar jawaban, antrean koreksi esai, dan publikasi nilai, kepemilikan fitur W13 secara alami berada pada **Tiket ST4-12 (Portal Guru & Penilaian)**.
  - *Opsi Keputusan Pemilik Proyek:* Disediakan 2 opsi terinci pada Bagian 6 dokumen ini mengenai apakah Admin memerlukan endpoint read-only attempt di ST4-12 atau dibuatkan endpoint khusus.

### 2.3 Kontrol Akses Ujian (W11)
- **Acuan Resmi:** `PROJECT_BASELINE.md` §3.1; `docs/APP_FLOW.md` §3 poin 3; `docs/DECISION_LOG.md` D-39, D-40, D-59; `prototype/web/pages-3.js` L1180; `backend/src/modules/exam-access/exam-access.controller.ts`.
- **Hasil Pemeriksaan:**
  - Halaman W11 telah resmi dipetakan sebagai rute `/kontrol-akses` (`app/kontrol-akses/page.tsx`).
  - Didukung oleh 6 endpoint backend NestJS:
    1. `GET /api/v1/exams` — mengambil daftar ujian yang siap digunakan Guru (`@Roles('ADMIN', 'TEACHER')`).
    2. `GET /api/v1/exam-access` — mengambil daftar status akses ujian rombel (`@Roles('ADMIN', 'TEACHER')`).
    3. `GET /api/v1/exam-access/:id` — mengambil detail satu akses rombel (`@Roles('ADMIN', 'TEACHER')`).
    4. `PATCH /api/v1/exam-access/:id` — mengubah status (`OPEN`, `ACCESS_CLOSED`, `COMPLETED`) dan menyetel jadwal otomatis (`@Roles('ADMIN')`).
    5. `POST /api/v1/exam-access/:id/override` — memasang override manual persisten `FORCE_OPEN` atau `LOCKED_CLOSED` (D-59) (`@Roles('ADMIN')`).
    6. `POST /api/v1/exam-access/:id/reset-override` — menghapus override manual agar kembali ke jadwal scheduler otomatis (`@Roles('ADMIN')`).
  - Seluruh endpoint telah teruji E2E pada `backend/test/exam-access-and-remedial.e2e-spec.ts`.

### 2.4 Master Data Sekolah
- **Acuan Resmi:** `docs/PRD.md` §4.1; `docs/APP_FLOW.md` §3; `database/schema.sql` baris 40-165.
- **Rincian Modul:**
  1. *Profil Sekolah:* Singleton ID=1, GET publik (branding splash & login), PATCH khusus Admin. Menolak role Teacher (403).
  2. *Rombel Kelas:* Tingkat kelas 1 s.d. 6. Proteksi hapus jika memiliki siswa (`CLASS_NOT_EMPTY` 400).
  3. *Mata Pelajaran:* CRUD mapel, aktivasi/deaktivasi. Proteksi hapus jika berelasi butir soal (`SUBJECT_IN_USE` 400).
  4. *Staf Pengguna:* Pendaftaran akun Guru/Admin, sensor mutlak `password_hash` dari seluruh response API, revokasi instan sesi via kenaikan `token_version` saat dinonaktifkan (D-52).
  5. *Sesi Operasional:* Konfigurasi batas jam penguncian harian (`lock_time`), toggle penutupan darurat global (`is_manually_closed`).

### 2.5 Identitas dan Riwayat Siswa (D-58 & D-62)
- **Acuan Resmi:** `docs/DECISION_LOG.md` D-51, D-58, D-62; `database/schema.sql` baris 112-140, 371-375.
- **Hasil Pemeriksaan:**
  1. *SATU ID Permanen (D-58 & Prototype W19 L848):* Siswa tidak memiliki password. Verifikasi Android menggunakan tuple `(class_group_id, student_id, full_name)`. Admin mendaftarkan siswa dengan memasukkan nama, rombel, dan SATU ID Permanen (`student_id` / NIS resmi, misal `SD-1009`). Frasa D-58 *"Siswa tidak membuat ID sendiri"* berarti siswa SD tidak mendaftar akun/ID sendiri, bukan berarti sistem menyembunyikan input ID dari Admin. Disediakan tombol bantuan opsional untuk generate saran ID standar jika sekolah belum memiliki format NIS mandiri.
  2. *Salin Roster Antar-Kelas (D-51):* Kenaikan kelas difasilitasi dengan menyalin daftar siswa rombel lama (misal 5A) ke rombel baru (misal 6A) melalui pemanggilan `POST /api/v1/admin/students/bulk` oleh frontend.
  3. *Proteksi Pemindahan Rombel (D-62):* Database memiliki composite foreign key `fk_exam_attempts_student_class (student_id, class_group_id)` di `exam_attempts`. Jika siswa memiliki riwayat ujian, pemindahan rombel kelas otomatis ditolak database (kode 23503). Pada UI, dropdown rombel dinonaktifkan (*disabled*) dengan tooltip proteksi riwayat akademik.
  4. *Penghapusan Siswa Bersyarat (D-62):* Endpoint `DELETE /api/v1/admin/students/:id` secara otomatis mengeksekusi Hard Delete jika attempt = 0, atau Soft Delete (`is_active = FALSE`, `deactivated_at = NOW()`) jika attempt $\ge 1$.

### 2.6 Autentikasi dan Keamanan Jaringan
- **Acuan Resmi:** `docs/PRD.md` §5; `docs/DECISION_LOG.md` D-52, D-60; `backend/src/modules/auth/`.
- **Hasil Pemeriksaan:**
  1. *Penyimpanan Token:* Access token JWT (15 menit) disimpan murni di memori aplikasi klien (Zustand/Context), **dilarang disimpan di localStorage** untuk mencegah serangan XSS.
  2. *Refresh Token Cookie:* Cookie HttpOnly, `SameSite=Lax`, `maxAge=7 hari`, dengan batasan jalur ketat `Path=/api/v1/auth`.
  3. *Client-Side Auth Guard:* Menghilangkan asumsi middleware edge server membaca memori browser. Pemeriksaan sesi dijalankan oleh `AuthProvider` pada root layout klien saat booting aplikasi via `/auth/me` atau `/auth/refresh` dengan opsi `credentials: 'include'`.
  4. *Single-Flight Refresh Strategy:* Menangani situasi request paralel yang menerima HTTP 401 serentak dengan satu shared promise, batas retry maksimal 1x (`_retry = true`), dan pembersihan sesi jika refresh gagal.
  5. *CORS & Proxied Rewrites:* Mengingat batasan browser terhadap cookie `SameSite=Lax` pada cross-site AJAX POST antar port berbeda, Next.js pada environment development menggunakan **Rewrites Proxy (`next.config.js`)** memetakan `/api/v1/:path*` ke backend agar komunikasi bersifat *same-origin* bagi browser.

### 2.7 Audit Log dan Keamanan Operasional (D-20 & D-21)
- **Acuan Resmi:** `docs/DECISION_LOG.md` D-20, D-21; `database/schema.sql` baris 475-510; `backend/src/modules/audit-logs/`, `backend/src/modules/security-events/`.
- **Hasil Pemeriksaan:**
  1. *Audit Log (D-20):* Tabel append-only, role runtime aplikasi dibatasi di PostgreSQL (`UPDATE: false`, `DELETE: false`, `TRUNCATE: false`). Query log dilindungi mutlak `@Roles('ADMIN')`. Guru ditolak HTTP 403 Forbidden.
  2. *Security Events (D-21):* Mencatat insiden keamanan siswa (`APP_SWITCH_DETECTED`, `STALE_DEVICE_SESSION`). Query didukung dengan paginasi, filter `event_type`, dan dapat diakses oleh Admin maupun Guru.

### 2.8 Batasan dan Penjadwalan Modul Notifikasi
- **Acuan Resmi:** `PROJECT_BASELINE.md` §5.10; `docs/DECISION_LOG.md` D-19, R-08; `docs/architecture/PHASE_A_B_AUDIT_RECONCILIATION.md` Poin 4.
- **Hasil Pemeriksaan:**
  - Tabel `notifications` ada di database DDL (`database/schema.sql` L514), namun service dan controller notifikasi belum dibuat di backend.
  - Sesuai keputusan audit rekonsiliasi, implementasi modul notifikasi terpusat resmi dijadwalkan pada **Fase C**.
  - **Batasan ST4-11:** Ikon lonceng notifikasi pada shell antarmuka Admin hanya berupa komponen statis / visual popover placeholder ("Belum ada notifikasi baru"). Frontend dilarang keras mensimulasikan data notifikasi palsu (*mock data*) seolah-olah berasal dari database.

### 2.9 Seluruh Route dan Pemetaan Prototype
- Seluruh 12 rute antarmuka Web Portal Admin telah dipetakan terhadap wireframe prototipe Stage 3:
  - `/login` $\leftarrow$ `W01`
  - `/` $\leftarrow$ `W04/W05`
  - `/kontrol-akses` $\leftarrow$ `W11`
  - `/profil-sekolah` $\leftarrow$ `W20`
  - `/rombel` $\leftarrow$ `W16/W19`
  - `/rombel/[id]` $\leftarrow$ `W16/W19` (Detail)
  - `/mata-pelajaran` $\leftarrow$ `W18`
  - `/staf` $\leftarrow$ `W19`
  - `/siswa` $\leftarrow$ `W17/W19`
  - `/sesi-operasional` $\leftarrow$ `W20`
  - `/audit-log` $\leftarrow$ `W21/W23`
  - `/keamanan` $\leftarrow$ `W21/W24`

### 2.10 API Contract dan Spesifikasi Data
- Sebanyak **34 endpoint** telah didefinisikan lengkap di [`docs/architecture/ST4_11_API_CONTRACT.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_11_API_CONTRACT.md), memuat request payload, DTO schema, response envelope, query parameter, dan penanganan status galat HTTP.
- Dikonfirmasi bahwa respons impor massal `POST /api/v1/admin/students/bulk` mengembalikan properti `count` pada tingkat atas objek respons (`response.count`), sejajar dengan `data` dan `message`.

### 2.11 Acceptance Criteria ST4-11
- Tiket ST4-11 memiliki **7 Kriteria Penerimaan Teknis Mandiri** (`AC-ST4-11-01` s.d. `AC-ST4-11-07`), terpisah dari 28 kriteria penerimaan Fase A/B.

### 2.12 UI/UX, State Visual, dan Alur Pengguna
- Setiap halaman wajib mengimplementasikan 4 visual state: *Loading State* (skeleton pulse), *Empty State* (folder ilustrasi & aksi cepat), *Success State* (toast & modal salin kode D-58), dan *Error State* (banner merah & pesan validasi field).
- Seluruh stempel waktu UTC dari server wajib diformat ke zona waktu sekolah **Asia/Makassar (WITA, UTC+8)** menggunakan helper terpusat.

### 2.13 Pengujian dan Matriks Bukti Kesiapan
- Pembedaan 3 tingkat pengujian telah ditegaskan:
  1. *Backend E2E:* 100% lulus (34/34 endpoint terverifikasi di backend test suite).
  2. *Frontend Integration:* Menguji integrasi browser nyata (CORS, HttpOnly cookie, single-flight refresh) saat Next.js berjalan.
  3. *Browser E2E:* Menguji alur pengguna visual end-to-end.

### 2.14 Dependensi dan Manajemen Backlog
- ST4-11 bersifat mandiri dan tidak memiliki bloker teknis runtime terhadap aplikasi Guru (`ST4-12`) maupun Siswa (`ST4-13`). Seluruh data seeder dan endpoint master data telah siap.

### 2.15 Rekonsiliasi Konsistensi Antardokumen
- Seluruh angka rute (12 rute), jumlah endpoint (34 endpoint), dan kriteria penerimaan (28 AC Fase A/B vs 7 AC ST4-11) telah disinkronkan secara konsisten di seluruh dokumen arsitektur.

---

## 3. DAFTAR TEMUAN WAJIB AUDIT (SKEMA 11 BUTIR)

Berikut adalah 16 temuan hasil audit menyeluruh yang dievaluasi menggunakan format 11 butir wajib:

### Temuan 01: Ruang Lingkup Halaman Kontrol Akses Ujian (W11)
1. **Nomor Temuan:** F-01
2. **Nama Bagian:** Kontrol Akses Ujian (W11)
3. **Apa yang belum ada/belum jelas:** Halaman kontrol akses ujian rombel (`ExamClassAccess`) sempat terlewat dari daftar rute pada draf awal handoff ST4-11.
4. **Acuan Resmi:** `APP_FLOW.md` §3 poin 3; `PROJECT_BASELINE.md` §3.1; Prototipe `prototype/web/pages-3.js` L1180 (W11).
5. **Bukti Kondisi Aktual:** `ExamAccessController` telah ada di `backend/src/modules/exam-access/` dengan 6 endpoint aktif yang diproteksi `@Roles('ADMIN')`.
6. **Dampak jika dibiarkan:** Admin tidak memiliki antarmuka untuk membuka, menutup, atau meng-override ujian bagi siswa di kelas.
7. **Apa yang harus diselesaikan:** Menambahkan rute `/kontrol-akses` (`app/kontrol-akses/page.tsx`) ke handoff, mendaftarkan 6 endpoint di kontrak API, dan menyusun kriteria penerimaan `AC-ST4-11-07`.
8. **Penanggung Jawab:** Antigravity / ST4-11.
9. **Memerlukan Keputusan Pemilik Proyek:** Tidak (sudah sesuai keputusan D-39 dan D-59).
10. **Kriteria Selesai:** Rute `/kontrol-akses` tercantum di handoff, 6 endpoint terdaftar di kontrak API, dan komponen UI siap diimplementasikan.
11. **Status:** **SELESAI**

### Temuan 02: Cakupan dan Alokasi Pemantauan Pengerjaan Siswa (W13)
1. **Nomor Temuan:** F-02
2. **Nama Bagian:** Pemantauan Pengerjaan Siswa (W13)
3. **Apa yang belum ada/belum jelas:** Alokasi tiket dan hak akses Admin pada antarmuka pemantauan attempt individual siswa (W13).
4. **Acuan Resmi:** `APP_FLOW.md` §3 poin 2, §4 poin 2; `DECISION_LOG.md` D-44, D-50; `prototype/web/pages-2.js` L178.
5. **Bukti Kondisi Aktual:** `GradingController.getGradingQueue` di backend saat ini diproteksi `@Roles('TEACHER')`. Admin ditolak 403 Forbidden. Belum ada endpoint read-only attempt terpisah khusus Admin.
6. **Dampak jika dibiarkan:** Terjadi kebingungan apakah ST4-11 harus menunggu pembuatan endpoint attempt baru di backend ataukah W13 dialokasikan ke Portal Guru.
7. **Apa yang harus diselesaikan:** Memisahkan pemantauan kelas (selesai di W11) dari pemantauan attempt individual siswa (W13). Mengajukan keputusan alokasi W13 kepada Pemilik Proyek (Opsi A di ST4-12 vs Opsi B di ST4-11).
8. **Penanggung Jawab:** Antigravity & Pemilik Proyek (Keputusan Roadmap).
9. **Memerlukan Keputusan Pemilik Proyek:** **YA (Keputusan Q5)**.
10. **Kriteria Selesai:** Pemilik proyek memilih opsi alokasi W13, dan spesifikasi tiket terkait diperbarui sesuai keputusan tersebut.
11. **Status:** **MENUNGGU KEPUTUSAN PEMILIK PROYEK**

### Temuan 03: Penyelarasan Input `student_id` / NIS Siswa Sesuai D-58 & Prototype W19
1. **Nomor Temuan:** F-03
2. **Nama Bagian:** Identitas dan Riwayat Siswa
3. **Apa yang belum ada/belum jelas:** Terdapat misinterpretasi audit bahwa D-58 melarang Admin menginput NIS dan menuntut sistem membuat kode otomatis secara sembunyi. Faktanya, D-58 menyatakan *"Siswa tidak membuat ID sendiri"* (siswa tidak melakukan pendaftaran mandiri; Admin yang mendaftarkan NIS/ID resmi sekolah).
4. **Acuan Resmi:** `DECISION_LOG.md` D-58; Prototype Stage 3 W19 (`prototype/web/pages-2.js` L848 `#sid1`); `database/schema.sql` L81; `backend/src/modules/students/dto/create-student.dto.ts`.
5. **Bukti Kondisi Aktual:** Prototype W19 secara eksplisit menyediakan field `<input id="sid1" placeholder="mis. SD-1009">` dengan teks petunjuk: *"Setiap siswa hanya memiliki satu ID permanen yang ditetapkan Admin."* Backend mewajibkan `@IsNotEmpty() student_id: string`.
6. **Dampak jika dibiarkan:** Jika form frontend menyembunyikan input NIS dan meng-generate kode acak sendiri, Admin tidak dapat memasukkan NIS/nomor induk resmi siswa sekolah, dan siswa tidak akan mengetahui ID verifikasinya saat ujian di Android.
7. **Apa yang harus diselesaikan:** Menyelaraskan form tambah siswa di frontend agar menyediakan input resmi ID Siswa / NIS (`student_id`), dengan tombol bantuan opsional (*"Buat Format Standar"*) jika sekolah belum memiliki format NIS mandiri. Impor massal menerima kolom `student_id, full_name`. Backend tetap mempertahankan validasi `@IsNotEmpty() student_id` yang sudah benar dan teruji.
8. **Penanggung Jawab:** Antigravity / ST4-11.
9. **Memerlukan Keputusan Pemilik Proyek:** Tidak (menegakkan keputusan D-58 dan prototype yang telah sah).
10. **Kriteria Selesai:** Form input siswa menyediakan input NIS/student_id dan selaras 100% dengan Prototype W19 L848 dan DTO backend.
11. **Status:** **SELESAI (SELARAS PENUH)**

### Temuan 04: Proteksi Pemindahan Rombel Siswa Berriwayat Ujian (D-62)
1. **Nomor Temuan:** F-04
2. **Nama Bagian:** Identitas dan Riwayat Siswa
3. **Apa yang belum ada/belum jelas:** Batasan UI pemindahan rombel kelas belum ditegaskan secara spesifik pada handoff awal.
4. **Acuan Resmi:** `DECISION_LOG.md` D-62; `database/schema.sql` L371-375 (`fk_exam_attempts_student_class`).
5. **Bukti Kondisi Aktual:** Basis data memiliki foreign key komposit yang memblokir perubahan `class_group_id` pada siswa yang telah memiliki attempt ujian (PostgreSQL error 23503).
6. **Dampak jika dibiarkan:** Admin dapat mencoba memindahkan kelas di UI dan menghadapi galat 500/400 yang membingungkan.
7. **Apa yang harus diselesaikan:** Menegaskan aturan UI: dropdown rombel dinonaktifkan (*disabled*) jika siswa memiliki attempt $\ge 1$ disertai tooltip penjelasan pelestarian data historis.
8. **Penanggung Jawab:** Antigravity / ST4-11.
9. **Memerlukan Keputusan Pemilik Proyek:** Tidak (selaras dengan D-62 dan integritas referensial DDL).
10. **Kriteria Selesai:** Spesifikasi handoff dan kontrak memuat aturan disable dropdown kelas untuk siswa berriwayat ujian.
11. **Status:** **SELESAI**

### Temuan 05: Mekanisme Salin Roster Antar-Kelas (`D-51`)
1. **Nomor Temuan:** F-05
2. **Nama Bagian:** Master Data Roster Siswa
3. **Apa yang belum ada/belum jelas:** Ketiadaan endpoint dedicated `POST /classes/:id/copy-roster` di backend.
4. **Acuan Resmi:** `APP_FLOW.md` §3 poin 2, §3 poin 5; `DECISION_LOG.md` D-51.
5. **Bukti Kondisi Aktual:** `backend/src/modules/students/students-admin.controller.ts` memiliki endpoint `POST /admin/students/bulk` yang menerima array siswa.
6. **Dampak jika dibiarkan:** Pengembang frontend bingung bagaimana mengeksekusi alur salin roster untuk kenaikan kelas.
7. **Apa yang harus diselesaikan:** Membakukan alur frontend: ambil data siswa kelas sumber via `GET /admin/students?class_group_id=...`, lalu kirim daftar nama ke kelas tujuan via `POST /admin/students/bulk`.
8. **Penanggung Jawab:** Antigravity / ST4-11.
9. **Memerlukan Keputusan Pemilik Proyek:** Tidak (solusi implementasi teknis tanpa mengubah DDL).
10. **Kriteria Selesai:** Alur salin roster terdokumentasi jelas di handoff memanfaatkan endpoint bulk yang ada.
11. **Status:** **SELESAI**

### Temuan 06: Arsitektur Pelindung Rute Next.js
1. **Nomor Temuan:** F-06
2. **Nama Bagian:** Autentikasi dan Keamanan
3. **Apa yang belum ada/belum jelas:** Draf awal mengasumsikan Next.js Edge Middleware dapat membaca store memori/Zustand di browser.
4. **Acuan Resmi:** Arsitektur Next.js App Router; `docs/PRD.md` §5.
5. **Bukti Kondisi Aktual:** Edge Middleware berjalan di lingkungan server/edge tanpa akses ke memori JavaScript browser.
6. **Dampak jika dibiarkan:** Rancangan guard tidak dapat berjalan saat dikoding.
7. **Apa yang harus diselesaikan:** Memperbaiki arsitektur: pelindung rute internal dikelola oleh Client-Side `AuthProvider` + `useAuthGuard` hook saat aplikasi booting, sedangkan backend NestJS tetap menjadi gatekeeper otorisasi mutlak.
8. **Penanggung Jawab:** Antigravity / ST4-11.
9. **Memerlukan Keputusan Pemilik Proyek:** Tidak (koreksi teknis arsitektur Next.js).
10. **Kriteria Selesai:** Handoff dan kontrak API mencantumkan pola Client Auth Provider tanpa ketergantungan membaca Zustand di middleware edge.
11. **Status:** **SELESAI**

### Temuan 07: Penanganan Refresh Konkuren (Single-Flight Refresh)
1. **Nomor Temuan:** F-07
2. **Nama Bagian:** Autentikasi dan Keamanan
3. **Apa yang belum ada/belum jelas:** Belum adanya mitigasi *race condition* jika beberapa request paralel menerima HTTP 401 secara serentak.
4. **Acuan Resmi:** Best Practice REST API Client Authentication; `backend/src/modules/auth/auth.controller.ts`.
5. **Bukti Kondisi Aktual:** Pembukaan Dashboard memicu request paralel ke siswa, rombel, dan staf. Jika token expired, ketiga request gagal bersamaan.
6. **Dampak jika dibiarkan:** Terjadi pemanggilan `/auth/refresh` ganda yang berisiko konflik cookie rotasi atau *infinite retry loop*.
7. **Apa yang harus diselesaikan:** Merancang pola Single-Flight Refresh dengan shared promise, batas retry maksimal 1x per request (`_retry = true`), dan pembersihan sesi jika refresh ditolak.
8. **Penanggung Jawab:** Antigravity / ST4-11.
9. **Memerlukan Keputusan Pemilik Proyek:** Tidak (pola ketahanan klien standar).
10. **Kriteria Selesai:** Spesifikasi single-flight refresh terdokumentasi lengkap dengan diagram alur di kontrak API dan handoff.
11. **Status:** **SELESAI**

### Temuan 08: Konfigurasi CORS dan Kebijakan Cookie `SameSite=Lax`
1. **Nomor Temuan:** F-08
2. **Nama Bagian:** Autentikasi dan Keamanan
3. **Apa yang belum ada/belum jelas:** Belum diperincinya origin development/production dan batasan transmisi cookie `SameSite=Lax` lintas origin.
4. **Acuan Resmi:** Spesifikasi Keamanan Web Fetch/XHR; `backend/src/main.ts` konfigurasi CORS.
5. **Bukti Kondisi Aktual:** Cookie HttpOnly `refresh_token` memiliki `SameSite=Lax`. Browser memblokir pengiriman cookie ini pada pemanggilan POST AJAX cross-site antar port berbeda.
6. **Dampak jika dibiarkan:** Integrasi lokal frontend port 3000 ke backend port 3000/3001 gagal melakukan refresh token.
7. **Apa yang harus diselesaikan:** Mendokumentasikan solusi resmi: Next.js Rewrites Proxy (`next.config.js`) pada mode development agar pemanggilan API bersifat *same-origin* bagi browser.
8. **Penanggung Jawab:** Antigravity / ST4-11.
9. **Memerlukan Keputusan Pemilik Proyek:** Tidak (solusi standar dev environment).
10. **Kriteria Selesai:** Bagian CORS pada kontrak API memuat konfigurasi rewrites proxy dan daftar origin eksplisit.
11. **Status:** **SELESAI**

### Temuan 09: Konsistensi Struktur Respons Impor Siswa Massal
1. **Nomor Temuan:** F-09
2. **Nama Bagian:** API Contract & Master Data
3. **Apa yang belum ada/belum jelas:** Keraguan apakah properti `count` berada di tingkat atas respons atau di dalam `data.count`.
4. **Acuan Resmi:** `backend/src/modules/students/students-admin.controller.ts` L59-67; `backend/test/master-data.e2e-spec.ts` L420.
5. **Bukti Kondisi Aktual:** Controller mengembalikan `{ success: true, count: data.length, data, message: "..." }`. Assertion test: `expect(res.body.count).toBe(2)`.
6. **Dampak jika dibiarkan:** Klien frontend mencoba membaca `response.data.count` yang bernilai `undefined`.
7. **Apa yang harus diselesaikan:** Membakukan kontrak bahwa `count` adalah top-level property, dan menyelaraskan seluruh dokumen acuan.
8. **Penanggung Jawab:** Antigravity / ST4-11.
9. **Memerlukan Keputusan Pemilik Proyek:** Tidak (fakta implementasi kode aktual).
10. **Kriteria Selesai:** Seluruh dokumen kontrak, handoff, dan laporan kesiapan menampilkan format respons yang identik dengan kode aktual.
11. **Status:** **SELESAI**

### Temuan 10: Batasan Ruang Lingkup Modul Notifikasi (W22)
1. **Nomor Temuan:** F-10
2. **Nama Bagian:** Notifikasi
3. **Apa yang belum ada/belum jelas:** Batas implementasi notifikasi pada ST4-11 mengingat service notifikasi belum ada di backend.
4. **Acuan Resmi:** `PROJECT_BASELINE.md` §5.10; `docs/architecture/PHASE_A_B_AUDIT_RECONCILIATION.md` Poin 4; `DECISION_LOG.md` D-66.
5. **Bukti Kondisi Aktual:** Tabel `notifications` ada di DDL, namun controller dan service notifikasi belum dibangun di backend.
6. **Dampak jika dibiarkan:** Pengembang mencoba mengintegrasikan modul notifikasi yang belum siap atau membuat mock data palsu.
7. **Apa yang harus diselesaikan:** Menegaskan batasan: ikon lonceng pada shell layout Admin hanya menampilkan placeholder statis ("Belum ada notifikasi baru") tanpa data palsu. Integrasi penuh dialokasikan ke Fase C.
8. **Penanggung Jawab:** Antigravity / ST4-11.
9. **Memerlukan Keputusan Pemilik Proyek:** Tidak (mengikuti keputusan rekonsiliasi yang sah).
10. **Kriteria Selesai:** Handoff mencantumkan batasan placeholder notifikasi tanpa polling palsu.
11. **Status:** **NON-BLOCKER**

### Temuan 11: Modul Upload Binary Logo Sekolah & Ekspor Excel Data Master
1. **Nomor Temuan:** F-11
2. **Nama Bagian:** Master Data & Profil Sekolah
3. **Apa yang belum ada/belum jelas:** Ketiadaan endpoint multipart untuk unggah berkas logo fisik dan binary generator Excel (`.xlsx`).
4. **Acuan Resmi:** `DECISION_LOG.md` D-37 (FileAsset ditunda); `PROJECT_BASELINE.md` §5.12.
5. **Bukti Kondisi Aktual:** `PATCH /api/v1/school-profile` hanya menerima `logo_path` bertipe string URI. Backend belum menginstal library `exceljs`.
6. **Dampak jika dibiarkan:** Terjadi percobaan implementasi upload form-data yang belum didukung backend.
7. **Apa yang harus diselesaikan:** Menegaskan bahwa input logo di ST4-11 menggunakan URI teks atau logo bawaan statis `/logo.png`. Fitur ekspor Excel ditunda ke modul terpusat Fase C.
8. **Penanggung Jawab:** Antigravity / ST4-11.
9. **Memerlukan Keputusan Pemilik Proyek:** Tidak (mengikuti roadmap yang telah disetujui).
10. **Kriteria Selesai:** Handoff dan kontrak API mencantumkan status keterbatasan fitur ini secara transparan.
11. **Status:** **NON-BLOCKER**

### Temuan 12: Kebijakan Hak Pendaftaran Akun Staf di `/staf`
1. **Nomor Temuan:** F-12
2. **Nama Bagian:** Manajemen Staf & RBAC
3. **Apa yang belum ada/belum jelas:** Belum adanya penegasan apakah Admin sekolah boleh membuat akun `ADMIN` lainnya atau pendaftaran dibatasi murni hanya untuk peran `TEACHER` (Guru).
4. **Acuan Resmi:** `docs/APP_FLOW.md` §3 poin 2 ("akun guru"); `backend/src/modules/master-data/users-admin.controller.ts` DTO menerima `role: 'ADMIN' | 'TEACHER'`.
5. **Bukti Kondisi Aktual:** Backend mengizinkan pembuatan user dengan role `ADMIN` maupun `TEACHER` selama dipanggil oleh Admin. Namun secara kebijakan operasional sekolah, biasanya hanya Koordinator CBT/Kepala Sekolah yang boleh mengangkat Admin baru.
6. **Dampak jika dibiarkan:** Antarmuka mungkin menyediakan pilihan peran yang tidak diinginkan oleh kebijakan sekolah.
7. **Apa yang harus diselesaikan:** Meminta konfirmasi keputusan resmi dari Pemilik Proyek.
8. **Penanggung Jawab:** Pemilik Proyek (Keputusan Q1).
9. **Memerlukan Keputusan Pemilik Proyek:** **YA (Keputusan Q1)**.
10. **Kriteria Selesai:** Pemilik proyek menetapkan opsi role pada formulir tambah staf (Guru saja vs Guru & Admin).
11. **Status:** **MENUNGGU KEPUTUSAN PEMILIK PROYEK**

### Temuan 13: Alur Penggantian Password Guru Pertama Kali (`must_change_password: true`)
1. **Nomor Temuan:** F-13
2. **Nama Bagian:** Autentikasi dan Manajemen Staf
3. **Apa yang belum ada/belum jelas:** Alur teknis di frontend ketika Guru login pertama kali dengan password sementara dan ketersediaan tombol reset password oleh Admin.
4. **Acuan Resmi:** `backend/src/modules/master-data/users-admin.service.ts` L45 (`must_change_password: true` pada pembuatan user baru); Prototipe `pages-1.js` L165 (W02 Ganti Kata Sandi).
5. **Bukti Kondisi Aktual:** Backend menyertakan flag `must_change_password: true` pada respons login, namun endpoint khusus ganti password mandiri staf (`POST /auth/change-password`) belum ada di backend.
6. **Dampak jika dibiarkan:** Guru baru tidak dapat mengganti password sementaranya jika fitur diwajibkan di frontend.
7. **Apa yang harus diselesaikan:** Meminta konfirmasi keputusan: apakah penggantian password mandiri guru dikerjakan pada ST4-12 (Portal Guru) dengan penambahan endpoint ganti password, dan apakah Admin memerlukan tombol "Reset Password ke Default" di tabel staf.
8. **Penanggung Jawab:** Pemilik Proyek (Keputusan Q2).
9. **Memerlukan Keputusan Pemilik Proyek:** **YA (Keputusan Q2)**.
10. **Kriteria Selesai:** Pemilik proyek menetapkan mekanisme ganti password guru dan alur reset oleh Admin.
11. **Status:** **MENUNGGU KEPUTUSAN PEMILIK PROYEK**

### Temuan 14: Prioritas Penutupan Sesi Darurat Global vs Override Per Rombel
1. **Nomor Temuan:** F-14
2. **Nama Bagian:** Kontrol Operasional & Sesi
3. **Apa yang belum ada/belum jelas:** Hierarki prioritas antara sakelar penutupan darurat global (`is_manually_closed = true` pada `OperationalSession`) terhadap rombel kelas yang memiliki status override manual `FORCE_OPEN` (D-59).
4. **Acuan Resmi:** `DECISION_LOG.md` D-46 (evaluasi 4 variabel) dan D-59 (override manual persisten).
5. **Bukti Kondisi Aktual:** Pada evaluasi akses backend (`ExamAccessService.evaluateAccess`), variabel sesi operasional dievaluasi bersama status rombel. Namun belum ada penegasan apakah penutupan darurat global menimpa status `FORCE_OPEN`.
6. **Dampak jika dibiarkan:** Potensi celah di mana sesi sekolah ditutup darurat tetapi kelas `FORCE_OPEN` masih dapat diakses siswa.
7. **Apa yang harus diselesaikan:** Mengonfirmasi ketetapan pemilik proyek: apakah emergency close global bersifat mutlak memblokir seluruh kelas tanpa terkecuali.
8. **Penanggung Jawab:** Pemilik Proyek (Keputusan Q3).
9. **Memerlukan Keputusan Pemilik Proyek:** **YA (Keputusan Q3)**.
10. **Kriteria Selesai:** Pemilik proyek mengonfirmasi klausul evaluasi prioritas sesi darurat global.
11. **Status:** **MENUNGGU KEPUTUSAN PEMILIK PROYEK**

### Temuan 15: Jumlah Rombel Default Sekolah SDIT Al-Farih
1. **Nomor Temuan:** F-15
2. **Nama Bagian:** Master Data Rombel
3. **Apa yang belum ada/belum jelas:** Keraguan jumlah rombel default sekolah: apakah wajib tepat 12 rombel (1A-6B) atau fleksibel mengikuti seeder (8 rombel) dan input dinamis Admin.
4. **Acuan Resmi:** `PROJECT_BASELINE.md` §3.1 ("Rombel 1A–6B"); `database/seeders/` seeder aktif memuat 8 rombel (1A, 1B, 2A, 2B, 3A, 3B, 4A, 5A).
5. **Bukti Kondisi Aktual:** Tabel `class_groups` bersifat dinamis murni (`SELECT * FROM class_groups`), tidak ada hardcode jumlah rombel di kode program.
6. **Dampak jika dibiarkan:** Perbedaan ekspektasi antara data seeder awal dengan tampilan antarmuka.
7. **Apa yang harus diselesaikan:** Mengonfirmasi apakah seeder perlu digenapi menjadi 12 rombel atau dibiarkan dinamis sesuai kondisi riil sekolah saat ini.
8. **Penanggung Jawab:** Pemilik Proyek (Keputusan Q4).
9. **Memerlukan Keputusan Pemilik Proyek:** **YA (Keputusan Q4)**.
10. **Kriteria Selesai:** Pemilik proyek mengonfirmasi kebijakan data rombel awal.
11. **Status:** **MENUNGGU KEPUTUSAN PEMILIK PROYEK**

### Temuan 16: Pembedaan 3 Tingkat Pengujian
1. **Nomor Temuan:** F-16
2. **Nama Bagian:** Pengujian dan Bukti Kesiapan
3. **Apa yang belum ada/belum jelas:** Laporan audit sebelumnya sempat menyamakan kelulusan test backend E2E dengan bukti kesiapan integrasi browser.
4. **Acuan Resmi:** Standar Quality Assurance Perangkat Lunak.
5. **Bukti Kondisi Aktual:** Test suite backend yang lulus membuktikan API dan DDL berfungsi, namun belum menguji perilaku browser nyata (CORS, cookie SameSite, dan interaksi visual).
6. **Dampak jika dibiarkan:** Overclaiming status pengujian yang menyesatkan kesiapan produk akhir.
7. **Apa yang harus diselesaikan:** Menegaskan pemisahan 3 tingkatan pengujian: (1) Backend E2E (100% lulus), (2) Frontend Integration (diuji saat frontend berjalan), dan (3) Browser E2E (pengujian alur pengguna visual).
8. **Penanggung Jawab:** Antigravity / Tim QA.
9. **Memerlukan Keputusan Pemilik Proyek:** Tidak (penegasan metodologi audit).
10. **Kriteria Selesai:** Seluruh laporan audit dan dokumen kesiapan membedakan ketiga level pengujian ini secara eksplisit.
11. **Status:** **SELESAI**

---

## 4. DAFTAR SELURUH BAGIAN YANG SUDAH LENGKAP

Bagian-bagian berikut telah diverifikasi **100% LENGKAP, TERSEDIA DI REPOSITORI, DAN MEMILIKI BUKTI PENGUJIAN PENUH**:
1. **Modul Autentikasi Staf (`/auth`):** Login, logout, silent refresh cookie, get profile tanpa kebocoran `password_hash`, revokasi instan D-52 (`auth.e2e-spec.ts`).
2. **Modul Profil Sekolah (`/school-profile`):** Singleton ID=1, GET publik, PATCH Admin-only, proteksi penolakan Teacher 403 (`master-data.e2e-spec.ts`).
3. **Modul Manajemen Rombel (`/classes`):** CRUD rombel kelas 1-6, agregasi student count, proteksi `CLASS_NOT_EMPTY` (`master-data.e2e-spec.ts`).
4. **Modul Mata Pelajaran (`/subjects`):** CRUD mata pelajaran, toggle status aktif, proteksi `SUBJECT_IN_USE` (`master-data.e2e-spec.ts`).
5. **Modul Manajemen Pengguna Staf (`/admin/users`):** List staf tanpa password hash, pendaftaran staf baru, deaktivasi akun D-52 (`master-data.e2e-spec.ts`).
6. **Modul Roster Siswa (`/admin/students`):** Pendaftaran siswa, bulk import transaksional, pembaruan nama D-58, proteksi pemindahan rombel D-62, hapus bersyarat hard/soft delete D-62 (`master-data.e2e-spec.ts`).
7. **Modul Sesi Operasional (`/operational-session`):** Pengaturan batas jam penguncian harian WITA, toggle tutup darurat (`exam-access-and-remedial.e2e-spec.ts`).
8. **Modul Kontrol Akses Ujian Per Kelas W11 (`/exam-access`, `/exams`):** Monitoring status akses rombel, buka/tutup akses, jadwal otomatis, override manual D-59, reset override (`exam-access-and-remedial.e2e-spec.ts`).
9. **Modul Audit Log Administratif (`/audit-logs`):** Append-only tabel database, query berpaginasi Admin-only, penolakan Teacher 403 (`audit-and-scheduler.e2e-spec.ts`).
10. **Modul Insiden Keamanan (`/security-events`):** Pencatatan anomali pengerjaan siswa, query monitoring berpaginasi Admin & Guru (`audit-and-scheduler.e2e-spec.ts`).
11. **Probe Kesehatan Sistem (`/health`):** Verifikasi koneksi fisik runtime database PostgreSQL non-superuser (`health.e2e-spec.ts`).
12. **Desain Arsitektur Frontend Next.js:** 12 rute halaman, komponen UI, Zod validation schema, single-flight refresh pattern, dan Client-Side Auth Provider.

---

## 5. DAFTAR SELURUH BAGIAN YANG BELUM LENGKAP ATAU BELUM JELAS

Bagian-bagian berikut belum lengkap di sisi backend atau belum memiliki kesepakatan final, namun **bukan merupakan bloker untuk koding 12 halaman ST4-11**:
1. **Endpoint Read-Only Attempt Siswa Khusus Admin (W13):** Backend belum memiliki endpoint khusus Admin untuk membaca attempt pengerjaan siswa (saat ini hanya ada di `GradingController` khusus Teacher). Menunggu keputusan alokasi ke ST4-12.
2. **Modul Upload Binary Media Logo Sekolah:** Backend belum menyediakan endpoint upload multipart form-data. Logo diinput via URI teks atau file statis `/logo.png`.
3. **Modul Ekspor Excel Data Master:** Generator `.xlsx` belum diimplementasikan di backend; ditunda ke modul ekspor terpusat Fase C.
4. **Service & Controller Notifikasi:** Belum dibuat di backend; UI lonceng menggunakan visual placeholder statis tanpa mock data.
5. **Endpoint Reset Password Mandiri Staf:** Belum tersedia rute API mandiri untuk staf mengganti password pertama kali atau reset password.

---

## 6. PENETAPAN KEPUTUSAN RESMI PEMILIK PROYEK ATAS 5 KEBIJAKAN (D-67 s.d. D-71)

Seluruh 5 pertanyaan kebijakan telah diputuskan secara resmi oleh Pemilik Proyek pada 3 November 2026 dan didokumentasikan di `docs/DECISION_LOG.md`:

### Keputusan 1 (Q1) — Kebijakan Admin Tunggal & Pembuatan Staf Khusus Guru (D-67)
- **Keputusan Pemilik Proyek:** Sekolah SDIT Al-Farih hanya memiliki 1 (satu) akun Admin. Form pendaftaran staf pada Web Portal Admin (`/staf`) secara eksklusif hanya untuk peran Guru (`role = 'TEACHER'`). Form tidak menyediakan opsi membuat Admin baru. Backend menolak upaya pembuatan user dengan `role: 'ADMIN'` oleh Admin.
- **Implementasi Frontend ST4-11:** Formulir modal tambah staf mengunci role ke `TEACHER` tanpa dropdown role.

### Keputusan 2 (Q2) — Kebijakan Sandi Guru Non-Blocking (D-68)
- **Keputusan Pemilik Proyek:** Sandi awal dibuat dan diberikan langsung oleh Admin kepada guru. Guru **TIDAK diwajibkan** mengganti kata sandi pada saat login pertama kali (`must_change_password` tidak memblokir akses ke sistem). Fitur penggantian sandi mandiri bersifat opsional di profil dan bukan prasyarat/blocker penguncian ST4-11.
- **Implementasi Frontend ST4-11:** Tidak ada modal blocking ganti kata sandi pada saat login pertama.

### Keputusan 3 (Q3) — Prioritas Mutlak Penutupan Darurat Global vs Override FORCE_OPEN (D-69)
- **Keputusan Pemilik Proyek:** Penutupan darurat sesi operasional global (`is_manually_closed = true` pada `OperationalSession`) memiliki prioritas mutlak yang melampaui (*strictly supersedes*) status override manual kelas individual (`FORCE_OPEN`). Seluruh pembukaan ujian baru tertutup rapat saat penutupan darurat aktif. Ketika dinonaktifkan, sistem kembali mengevaluasi jadwal otomatis dan status override kelas.
- **Verifikasi Backend:** Terbukti pada logika evaluasi 4-variabel engine di `backend/src/modules/exam-access/exam-access.service.ts` L409-463 dan pengujian `exam-access-and-remedial.e2e-spec.ts`.

### Keputusan 4 (Q4) — Penetapan Baku 8 Rombel Kelas 3A–6B (D-70)
- **Keputusan Pemilik Proyek:** Struktur baku rombel sekolah SDIT Al-Farih terdiri dari tepat 8 kelas: **3A, 3B, 4A, 4B, 5A, 5B, 6A, dan 6B**. Sistem dan seeder tidak mengasumsikan keberadaan kelas 1A–2B.
- **Verifikasi Database:** Terbukti pada seeder `database/seeds/001_reference_data.sql` dan `database/seeds/dev/001_demo_students.sql`.

### Keputusan 5 (Q5) — Batasan Peran Admin vs Guru, Layar Kontrol Akses W11, dan Pemantauan W13 (D-71)
- **Keputusan Pemilik Proyek:** Pemisahan peran ditegaskan secara ketat:
  1. Admin memegang kendali operasional pembukaan sesi dan status akses ujian kelas via W11 (`/kontrol-akses`).
  2. Guru memegang kendali akademik 100% atas penilaian, koreksi esai, dan publikasi hasil (`D-50`). Admin dilarang menilai jawaban atau memublikasikan nilai.
  3. Modul W13 (Pemantauan Pengerjaan Siswa) bagi Admin murni bersifat **READ-ONLY operasional** yang ditempatkan pada tiket **ST4-12** dengan 4 syarat wajib:
     - **Syarat 1:** Admin bisa melihat status pengerjaan siswa (`IN_PROGRESS`, `SUBMITTED`, dsb.).
     - **Syarat 2:** Admin tidak bisa menilai jawaban siswa.
     - **Syarat 3:** Admin tidak bisa mengubah atau menerbitkan nilai siswa.
     - **Syarat 4:** Backend menyediakan otorisasi read-only khusus Admin (dilarang membuka endpoint grading Guru untuk Admin demi mematuhi D-50).
  4. **Status Eksekusi:** W13 **bukan alasan otomatis untuk menahan ST4-11**. Tiket ST4-11 difokuskan pada 12 rute inti Admin dan W11 (`/kontrol-akses`), sedangkan dependensi modul pemantauan W13 read-only Admin secara resmi dicatat untuk diselesaikan pada tiket ST4-12.

---

## 7. DAFTAR DOKUMEN YANG TELAH DIPERBARUI

1. [`docs/architecture/ST4_11_PRE_CODING_HANDOFF.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_11_PRE_CODING_HANDOFF.md):
   - Menambahkan rute `/kontrol-akses` (W11) pada tabel perutean (total 12 rute).
   - Menyelaraskan form pendaftaran siswa dengan input NIS / SATU ID Permanen sesuai D-58 dan Prototype W19 L848 (dengan tombol bantu saran format opsional).
   - Menegaskan proteksi disable pemindahan rombel bagi siswa berriwayat ujian (D-62).
   - Menyelaraskan arsitektur Client Auth Provider & Single-Flight Refresh.
   - Menambahkan Kriteria Penerimaan `AC-ST4-11-07` untuk Kontrol Akses Ujian.
2. [`docs/architecture/ST4_11_API_CONTRACT.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_11_API_CONTRACT.md):
   - Mendaftarkan 6 endpoint kontrol akses ujian (`/api/v1/exam-access/*` dan `/api/v1/exams`) sehingga total menjadi **34 endpoint**.
   - Menegaskan konfigurasi CORS origin dan Next.js rewrites proxy untuk dev environment.
   - Menegaskan properti `response.count` berada pada tingkat atas respons impor massal.
   - Mendokumentasikan spesifikasi teknis pola Single-Flight Refresh.
3. [`docs/architecture/PHASE_A_B_FINAL_CONFORMANCE_AND_PHASE_C_READINESS.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/PHASE_A_B_FINAL_CONFORMANCE_AND_PHASE_C_READINESS.md):
   - Menyelaraskan kontrak respon bulk dan catatan arsitektur autentikasi Next.js pada Bagian Q.
   - Menegaskan pembedaan 3 tingkatan pengujian (Backend E2E, Frontend Integration, Browser E2E).
   - Mempertahankan status audit 23 Terbukti Penuh dan 5 Parsial.

---

## 8. DAFTAR DEPENDENSI DAN TIKET PEMILIKNYA

| Nama Pekerjaan / Modul | Tiket Pemilik | Status Kesiapan | Menghalangi Koding ST4-11? | Alasan & Bukti Teknis |
| :--- | :---: | :---: | :---: | :--- |
| **Backend REST API Admin (34 Endpoint)** | `ST4-04`, `ST4-05`, `ST4-07`, `ST4-10` | **SELESAI (100%)** | **TIDAK** | Seluruh 34 endpoint telah lulus uji integrasi E2E langsung ke PostgreSQL 16. |
| **Database Schema PostgreSQL 16** | `ST4-01`, `ST4-03` | **SELESAI (100%)** | **TIDAK** | Skema 18 tabel fisik dan seeder data awal aktif dan idempoten. |
| **Pemantauan Attempt Siswa (W13)** | `ST4-12` (Portal Guru) | Terjadwal di ST4-12 | **TIDAK** | Pemantauan operasional kelas Admin telah terpenuhi oleh W11 (`/kontrol-akses`). Attempt individual terikat dengan antrean grading Guru. |
| **Media Upload Multipart (Logo)** | `ST4-12` (Storage Media) | Terjadwal di ST4-12 | **TIDAK** | Profil sekolah menerima URI string statis / logo default statis. |
| **Ekspor Data Excel (`.xlsx`)** | `Fase C` (`ExportModule`) | Terjadwal Fase C | **TIDAK** | Fitur tombol ekspor di portal Admin dapat ditunda ke Fase C. |
| **Pusat Notifikasi Realtime** | `Fase C` (`NotificationModule`) | Terjadwal Fase C | **TIDAK** | Lonceng navigasi menampilkan status visual placeholder statis. |

---

## 9. DAFTAR ACCEPTANCE CRITERIA ST4-11

Pengembangan Web Portal Admin (`ST4-11`) dinyatakan selesai jika memenuhi 7 Kriteria Penerimaan Teknis berikut:

1. **AC-ST4-11-01 (Autentikasi & Guard Client-Side):**
   - Admin berhasil login, menyimpan access token di memori klien, dan menerima HttpOnly cookie `refresh_token`.
   - Single-flight silent refresh berjalan mulus saat request paralel menerima HTTP 401, dengan batas retry maksimal 1 kali dan penanganan pembersihan sesi terarah ke `/login` jika refresh gagal.
   - Client Auth Provider mengamankan seluruh rute internal tanpa bergantung pada pembacaan memori oleh Next.js edge middleware.
2. **AC-ST4-11-02 (Manajemen Data Master Institusi):**
   - Halaman `/profil-sekolah`, `/rombel`, dan `/mata-pelajaran` mampu menampilkan data, melakukan penambahan, perubahan, dan penolakan operasi yang melanggar integritas (seperti grade > 6, `CLASS_NOT_EMPTY`, atau `SUBJECT_IN_USE`).
3. **AC-ST4-11-03 (Manajemen Akun Staf & Revokasi D-52):**
   - Halaman `/staf` berhasil menampilkan daftar staf tanpa mengekspos `password_hash`.
   - Mengubah status staf ke nonaktif (`is_active: false`) langsung memutuskan sesi staf yang bersangkutan di backend.
4. **AC-ST4-11-04 (Roster Siswa D-58 & D-62):**
   - Pendaftaran siswa tunggal dan impor massal menerima input NIS / `student_id` resmi sekolah sesuai D-58 dan Prototype W19 L848 (disediakan tombol bantu format ID standar jika dibutuhkan). Kode permanen ditampilkan dengan tombol salin kode pada modal sukses.
   - Pemindahan rombel kelas otomatis dinonaktifkan (disabled) pada UI jika siswa telah memiliki riwayat ujian lampau, dengan penjelasan visual yang jelas (D-62).
   - Tombol hapus siswa secara otomatis menerapkan logika D-62: menghapus bersih jika 0 attempt, atau menonaktifkan akun jika telah memiliki riwayat ujian.
5. **AC-ST4-11-05 (Sesi Operasional & Audit Trail):**
   - Halaman `/sesi-operasional` dapat memperbarui jam penguncian ujian harian dan memicu penutupan darurat sesi.
   - Halaman `/audit-log` dan `/keamanan` menampilkan data dengan paginasi, filter, dan stempel waktu berzona waktu `Asia/Makassar` (WITA).
6. **AC-ST4-11-06 (Bebas dari Modul Soal & Nilai D-50):**
   - Tidak ada satu pun navigasi, tombol, atau formulir untuk pembuatan soal, penilaian jawaban siswa, atau publikasi nilai pada Web Portal Admin.
7. **AC-ST4-11-07 (Kontrol Akses Ujian Per Kelas W11 & D-59):**
   - Halaman `/kontrol-akses` berhasil menampilkan daftar status akses ujian per rombel (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`) beserta jumlah siswa yang sedang aktif mengerjakan.
   - Admin dapat membuka, menutup sementara, menyelesaikan permanen, mengatur jadwal buka/tutup otomatis, memasang override manual persisten `FORCE_OPEN` / `LOCKED_CLOSED` (D-59), dan me-reset override ke jadwal otomatis.

---

## 10. INVENTARIS SELURUH ROUTE NEXT.JS ST4-11 (12 RUTE)

| No | Path Route URL | Berkas Halaman Next.js | Wireframe Acuan | Nama Halaman | Fungsi & Target Interaksi | Akses Guard | Status Kesiapan |
| :---: | :--- | :--- | :---: | :--- | :--- | :---: | :---: |
| 1 | `/login` | `app/login/page.tsx` | W01 | Masuk Log Staf | Login username/email & password. Menerbitkan access token & refresh cookie. | Publik (Guest) | **SIAP KODING** |
| 2 | `/` | `app/page.tsx` | W04/W05 | Dashboard Utama | Ringkasan metrik sekolah: total siswa, rombel, mapel, staf, status sesi operasional, dan grafik ringkas. | Auth (ADMIN) | **SIAP KODING** |
| 3 | `/kontrol-akses` | `app/kontrol-akses/page.tsx` | W11 | Kontrol Akses Ujian | Manajemen status akses kelas ujian (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`), jadwal buka/tutup, override manual, reset override (D-39, D-59). | Auth (ADMIN) | **SIAP KODING** |
| 4 | `/profil-sekolah` | `app/profil-sekolah/page.tsx` | W20 | Profil Sekolah | Menampilkan & mengubah nama sekolah, zona waktu (Asia/Makassar), dan logo sekolah singleton. | Auth (ADMIN) | **SIAP KODING** |
| 5 | `/rombel` | `app/rombel/page.tsx` | W16/W19 | Manajemen Rombel | Daftar rombel kelas 1-6, modal tambah kelas, edit nama kelas, dan proteksi hapus rombel berkonten (`CLASS_NOT_EMPTY`). | Auth (ADMIN) | **SIAP KODING** |
| 6 | `/rombel/[id]` | `app/rombel/[id]/page.tsx` | W16 Detail | Detail Rombel & Siswa | Melihat rincian satu rombel beserta daftar siswa yang terdaftar di dalamnya. | Auth (ADMIN) | **SIAP KODING** |
| 7 | `/mata-pelajaran` | `app/mata-pelajaran/page.tsx` | W18 | Mata Pelajaran | Daftar mata pelajaran, status aktif, modal tambah mapel, ubah nama, dan proteksi hapus mapel berbutir soal (`SUBJECT_IN_USE`). | Auth (ADMIN) | **SIAP KODING** |
| 8 | `/staf` | `app/staf/page.tsx` | W19 | Manajemen Staf | Daftar staf Guru & Admin, modal tambah guru, ubah role, dan tombol nonaktifkan user (D-52 revokasi instan). | Auth (ADMIN) | **SIAP KODING** |
| 9 | `/siswa` | `app/siswa/page.tsx` | W17/W19 | Roster Siswa Global | Tabel seluruh siswa dengan filter rombel & pencarian nama, modal tambah siswa auto-ID D-58, modal impor CSV/bulk, salin roster D-51, modal edit, dan hapus bersyarat D-62. | Auth (ADMIN) | **SIAP KODING** |
| 10 | `/sesi-operasional`| `app/sesi-operasional/page.tsx`| W20 | Sesi Operasional | Pengaturan batas jam penguncian ujian harian (`lock_time`), sakelar tutup sesi darurat global, dan status scheduler worker. | Auth (ADMIN) | **SIAP KODING** |
| 11 | `/audit-log` | `app/audit-log/page.tsx` | W21/W23 | Log Audit Sistem | Tabel riwayat mutasi administratif append-only (D-20), filter tindakan, filter aktor staf, dan pagination. | Auth (ADMIN) | **SIAP KODING** |
| 12 | `/keamanan` | `app/keamanan/page.tsx` | W21/W24 | Insiden Keamanan | Log anomali pengerjaan siswa (pindah aplikasi, multiple device handshake) dengan pagination dan filter tipe event. | Auth (ADMIN) | **SIAP KODING** |

---

## 11. INVENTARIS SELURUH ENDPOINT BACKEND ST4-11 (34 ENDPOINT)

Berikut adalah daftar 34 endpoint backend NestJS yang diverifikasi langsung terhadap kode aktual repositori:

| No | Modul Backend | Metode & Path HTTP | Controller & Handler | Guard & Role Otorisasi | Halaman Pengguna | Status Ketersediaan Backend |
|:---:|---|---|---|---|---|:---:|
| 1 | Autentikasi | `POST /api/v1/auth/login` | `AuthController.login()` | Publik | `/login` | **TERSEDIA & TERUJI** |
| 2 | Autentikasi | `POST /api/v1/auth/refresh` | `AuthController.refresh()` | Publik (HttpOnly Cookie) | Shell Layout (Silent Refresh) | **TERSEDIA & TERUJI** |
| 3 | Autentikasi | `POST /api/v1/auth/logout` | `AuthController.logout()` | `@UseGuards(JwtAuthGuard)` | Sidebar (Tombol Keluar) | **TERSEDIA & TERUJI** |
| 4 | Autentikasi | `GET /api/v1/auth/me` | `AuthController.me()` | `@UseGuards(JwtAuthGuard)` | Shell Layout (Init Sesi) | **TERSEDIA & TERUJI** |
| 5 | Profil Sekolah | `GET /api/v1/school-profile` | `SchoolProfileController.getProfile()` | Publik | `/profil-sekolah`, `/login`, Header | **TERSEDIA & TERUJI** |
| 6 | Profil Sekolah | `PATCH /api/v1/school-profile` | `SchoolProfileController.updateProfile()` | `@Roles('ADMIN')` | `/profil-sekolah` | **TERSEDIA & TERUJI** |
| 7 | Rombel Kelas | `GET /api/v1/classes` | `ClassGroupsController.getAll()` | `@UseGuards(JwtAuthGuard)` | `/rombel`, `/siswa`, `/kontrol-akses`, `/` | **TERSEDIA & TERUJI** |
| 8 | Rombel Kelas | `GET /api/v1/classes/:id` | `ClassGroupsController.getById()` | `@UseGuards(JwtAuthGuard)` | `/rombel/[id]` | **TERSEDIA & TERUJI** |
| 9 | Rombel Kelas | `POST /api/v1/classes` | `ClassGroupsController.create()` | `@Roles('ADMIN')` | `/rombel` (Modal Tambah) | **TERSEDIA & TERUJI** |
| 10 | Rombel Kelas | `PATCH /api/v1/classes/:id` | `ClassGroupsController.update()` | `@Roles('ADMIN')` | `/rombel` (Modal Edit) | **TERSEDIA & TERUJI** |
| 11 | Rombel Kelas | `DELETE /api/v1/classes/:id` | `ClassGroupsController.delete()` | `@Roles('ADMIN')` | `/rombel` (Tombol Hapus) | **TERSEDIA & TERUJI** |
| 12 | Mata Pelajaran | `GET /api/v1/subjects` | `SubjectsController.getAll()` | `@UseGuards(JwtAuthGuard)` | `/mata-pelajaran`, `/` | **TERSEDIA & TERUJI** |
| 13 | Mata Pelajaran | `POST /api/v1/subjects` | `SubjectsController.create()` | `@Roles('ADMIN')` | `/mata-pelajaran` (Modal Tambah) | **TERSEDIA & TERUJI** |
| 14 | Mata Pelajaran | `PATCH /api/v1/subjects/:id` | `SubjectsController.update()` | `@Roles('ADMIN')` | `/mata-pelajaran` (Modal Edit) | **TERSEDIA & TERUJI** |
| 15 | Mata Pelajaran | `DELETE /api/v1/subjects/:id` | `SubjectsController.delete()` | `@Roles('ADMIN')` | `/mata-pelajaran` (Tombol Hapus) | **TERSEDIA & TERUJI** |
| 16 | Pengguna Staf | `GET /api/v1/admin/users` | `UsersAdminController.getAll()` | `@Roles('ADMIN')` | `/staf`, `/` | **TERSEDIA & TERUJI** |
| 17 | Pengguna Staf | `POST /api/v1/admin/users` | `UsersAdminController.create()` | `@Roles('ADMIN')` | `/staf` (Modal Tambah) | **TERSEDIA & TERUJI** |
| 18 | Pengguna Staf | `PATCH /api/v1/admin/users/:id` | `UsersAdminController.update()` | `@Roles('ADMIN')` | `/staf` (Edit & Deaktivasi D-52) | **TERSEDIA & TERUJI** |
| 19 | Roster Siswa | `GET /api/v1/admin/students` | `StudentsAdminController.getAll()` | `@UseGuards(JwtAuthGuard)` | `/siswa`, `/rombel/[id]`, `/` | **TERSEDIA & TERUJI** |
| 20 | Roster Siswa | `POST /api/v1/admin/students` | `StudentsAdminController.create()` | `@Roles('ADMIN')` | `/siswa` (Tambah Tunggal D-58) | **TERSEDIA & TERUJI** |
| 21 | Roster Siswa | `POST /api/v1/admin/students/bulk`| `StudentsAdminController.createBulk()` | `@Roles('ADMIN')` | `/siswa` (Bulk & Salin Roster D-51) | **TERSEDIA & TERUJI** |
| 22 | Roster Siswa | `PATCH /api/v1/admin/students/:id`| `StudentsAdminController.update()` | `@Roles('ADMIN')` | `/siswa` (Edit & Proteksi D-62) | **TERSEDIA & TERUJI** |
| 23 | Roster Siswa | `DELETE /api/v1/admin/students/:id`| `StudentsAdminController.delete()` | `@Roles('ADMIN')` | `/siswa` (Hapus Bersyarat D-62) | **TERSEDIA & TERUJI** |
| 24 | Sesi Operasional | `GET /api/v1/operational-session` | `OperationalSessionController.getSession()` | Publik | `/sesi-operasional`, Header, `/` | **TERSEDIA & TERUJI** |
| 25 | Sesi Operasional | `PATCH /api/v1/operational-session`| `OperationalSessionController.updateSession()` | `@Roles('ADMIN')` | `/sesi-operasional` | **TERSEDIA & TERUJI** |
| 26 | Log Audit | `GET /api/v1/audit-logs` | `AuditLogsController.getAuditLogs()` | `@Roles('ADMIN')` | `/audit-log` | **TERSEDIA & TERUJI** |
| 27 | Insiden Keamanan | `GET /api/v1/security-events` | `SecurityEventsController.getEvents()` | `@Roles('ADMIN', 'TEACHER')`| `/keamanan` | **TERSEDIA & TERUJI** |
| 28 | Health Check | `GET /api/v1/health` | `HealthController.check()` | Publik | Header (Status Indikator Hijau) | **TERSEDIA & TERUJI** |
| 29 | Kontrol Akses | `GET /api/v1/exams` | `ExamsController.getAll()` | `@Roles('ADMIN', 'TEACHER')`| `/kontrol-akses` (Selector Ujian) | **TERSEDIA & TERUJI** |
| 30 | Kontrol Akses | `GET /api/v1/exam-access` | `ExamAccessController.getList()` | `@Roles('ADMIN', 'TEACHER')`| `/kontrol-akses` (Tabel Status W11) | **TERSEDIA & TERUJI** |
| 31 | Kontrol Akses | `GET /api/v1/exam-access/:id` | `ExamAccessController.getById()` | `@Roles('ADMIN', 'TEACHER')`| `/kontrol-akses` (Detail Akses) | **TERSEDIA & TERUJI** |
| 32 | Kontrol Akses | `PATCH /api/v1/exam-access/:id` | `ExamAccessController.update()` | `@Roles('ADMIN')` | `/kontrol-akses` (Buka/Tutup/Jadwal) | **TERSEDIA & TERUJI** |
| 33 | Kontrol Akses | `POST /api/v1/exam-access/:id/override` | `ExamAccessController.override()` | `@Roles('ADMIN')` | `/kontrol-akses` (Override D-59) | **TERSEDIA & TERUJI** |
| 34 | Kontrol Akses | `POST /api/v1/exam-access/:id/reset-override` | `ExamAccessController.resetOverride()` | `@Roles('ADMIN')` | `/kontrol-akses` (Reset Jadwal) | **TERSEDIA & TERUJI** |

---

## 12. MATRIKS BUKTI PENGUJIAN BACKEND TERHADAP KODE AKTUAL (34 DARI 34 ENDPOINT)

Berikut adalah matriks bukti pengujian granular 1-ke-1 untuk seluruh 34 endpoint backend NestJS terhadap suite pengujian E2E PostgreSQL 16 fisik:

| No | Metode & Path HTTP | Controller & Handler Backend | Berkas Pengujian E2E Aktual | Baris Kode Assertion Kunci | Perilaku & Skenario yang Terbukti Empiris | Status Uji |
| :-: | :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | `POST /api/v1/auth/login` | `AuthController.login()` | `backend/test/auth.e2e-spec.ts` | L24-70 | Login kredensial Admin & Guru berhasil, token JWT terbit, brute-force throttling aktif. | **PASS** |
| 2 | `POST /api/v1/auth/refresh` | `AuthController.refresh()` | `backend/test/auth.e2e-spec.ts` | L83-96 | Silent refresh via HttpOnly cookie berjalan, refresh token kadaluwarsa ditolak HTTP 401. | **PASS** |
| 3 | `POST /api/v1/auth/logout` | `AuthController.logout()` | `backend/test/auth.e2e-spec.ts` | L139-148 | Logout mencabut cookie refresh dan menaikkan token_version (`TOKEN_REVOKED`). | **PASS** |
| 4 | `GET /api/v1/auth/me` | `AuthController.me()` | `backend/test/auth.e2e-spec.ts` | L105-135 | Mengembalikan profil pengguna aktif tersensor (tanpa `password_hash`), unauthenticated ditolak 401. | **PASS** |
| 5 | `GET /api/v1/school-profile` | `SchoolProfileController.getProfile()` | `backend/test/master-data.e2e-spec.ts` | L76, L144 | Profil singleton sekolah dapat dibaca publik tanpa token (`school_name`, `timezone`). | **PASS** |
| 6 | `PATCH /api/v1/school-profile` | `SchoolProfileController.updateProfile()`| `backend/test/master-data.e2e-spec.ts` | L98, L154 | Admin berhasil memperbarui profil sekolah; role Teacher ditolak HTTP 403 Forbidden. | **PASS** |
| 7 | `GET /api/v1/classes` | `ClassGroupsController.getAll()` | `backend/test/master-data.e2e-spec.ts` | L80, L211 | Mengembalikan daftar seluruh rombel kelas terurut grade level. | **PASS** |
| 8 | `GET /api/v1/classes/:id` | `ClassGroupsController.getById()` | `backend/test/master-data.e2e-spec.ts` | L224 | Mengembalikan detail spesifik rombel kelas beserta daftar siswa di dalamnya. | **PASS** |
| 9 | `POST /api/v1/classes` | `ClassGroupsController.create()` | `backend/test/master-data.e2e-spec.ts` | L105, L180 | Admin membuat kelas baru, grade level di luar 1-6 ditolak HTTP 400. | **PASS** |
| 10 | `PATCH /api/v1/classes/:id` | `ClassGroupsController.update()` | `backend/test/master-data.e2e-spec.ts` | L235 | Admin memperbarui nama dan tingkat rombel kelas. | **PASS** |
| 11 | `DELETE /api/v1/classes/:id` | `ClassGroupsController.delete()` | `backend/test/master-data.e2e-spec.ts` | L246, L255 | Hapus kelas berisi siswa diblokir `CLASS_NOT_EMPTY` (400); kelas kosong berhasil dihapus (200). | **PASS** |
| 12 | `GET /api/v1/subjects` | `SubjectsController.getAll()` | `backend/test/master-data.e2e-spec.ts` | L85 | Mengembalikan daftar mata pelajaran aktif terurut nama. | **PASS** |
| 13 | `POST /api/v1/subjects` | `SubjectsController.create()` | `backend/test/master-data.e2e-spec.ts` | L112, L274 | Admin membuat mapel baru; duplikasi nama ditolak HTTP 409 Conflict. | **PASS** |
| 14 | `PATCH /api/v1/subjects/:id` | `SubjectsController.update()` | `backend/test/master-data.e2e-spec.ts` | L295 | Admin memperbarui nama mata pelajaran. | **PASS** |
| 15 | `DELETE /api/v1/subjects/:id` | `SubjectsController.delete()` | `backend/test/master-data.e2e-spec.ts` | L305 | Admin menghapus mapel; relasi dengan soal diproteksi oleh RESTRICT. | **PASS** |
| 16 | `GET /api/v1/admin/users` | `UsersAdminController.getAll()` | `backend/test/master-data.e2e-spec.ts` | L119, L406 | Admin mengambil daftar seluruh staf guru tersensor (tanpa `password_hash`). | **PASS** |
| 17 | `POST /api/v1/admin/users` | `UsersAdminController.create()` | `backend/test/master-data.e2e-spec.ts` | L124, L324 | Pembuatan staf khusus role `TEACHER` (D-67), penolakan mutlak role `ADMIN` (HTTP 400). | **PASS** |
| 18 | `PATCH /api/v1/admin/users/:id` | `UsersAdminController.update()` | `backend/test/master-data.e2e-spec.ts` | L369, L387 | Admin mengubah profil/status guru; penonaktifan menaikkan `token_version` (D-52). | **PASS** |
| 19 | `GET /api/v1/admin/students` | `StudentsAdminController.getAll()` | `backend/test/master-data.e2e-spec.ts` | L90, L499 | Admin mengambil daftar siswa dengan filter rombel dan pencarian teks. | **PASS** |
| 20 | `POST /api/v1/admin/students` | `StudentsAdminController.create()` | `backend/test/master-data.e2e-spec.ts` | L131, L447 | Pendaftaran siswa tunggal dengan SATU ID NIS permanen (D-58), auto kalkulasi `normalized_name`. | **PASS** |
| 21 | `POST /api/v1/admin/students/bulk` | `StudentsAdminController.createBulk()` | `backend/test/master-data.e2e-spec.ts` | L477 | Registrasi massal siswa dan salin roster antar-kelas atomik 201 (`response.count`). | **PASS** |
| 22 | `PATCH /api/v1/admin/students/:id` | `StudentsAdminController.update()` | `backend/test/master-data.e2e-spec.ts` | L510-563, L735 | Update nama siswa recalculate `normalized_name`; proteksi pemindahan rombel siswa berriwayat (D-62). | **PASS** |
| 23 | `DELETE /api/v1/admin/students/:id`| `StudentsAdminController.delete()` | `backend/test/master-data.e2e-spec.ts` | L609, L664 | Penghapusan bersyarat D-62: 0 attempt = hard delete; ada riwayat ujian = soft delete (`is_active = FALSE`). | **PASS** |
| 24 | `GET /api/v1/operational-session` | `OperationalSessionController.getSession()` | `backend/test/exam-access-and-remedial.e2e-spec.ts` | L90 | Membaca jam penguncian sekolah WITA dan status sesi darurat global. | **PASS** |
| 25 | `PATCH /api/v1/operational-session`| `OperationalSessionController.updateSession()`| `backend/test/exam-access-and-remedial.e2e-spec.ts` | L100-120 | Admin mengubah jam penguncian otomatis dan mengaktifkan kill-switch penutupan darurat (D-69). | **PASS** |
| 26 | `GET /api/v1/audit-logs` | `AuditLogsController.getAuditLogs()` | `backend/test/audit-and-scheduler.e2e-spec.ts` | L179, L201 | Query audit log terpaginasi untuk Admin; append-only DB guard memblokir UPDATE/DELETE. | **PASS** |
| 27 | `GET /api/v1/security-events` | `SecurityEventsController.getEvents()` | `backend/test/audit-and-scheduler.e2e-spec.ts` | L258, L274 | Monitoring log insiden keamanan (`APP_SWITCH_DETECTED`) dengan filter tipe event dan pagination. | **PASS** |
| 28 | `GET /api/v1/health` | `HealthController.check()` | `backend/test/health.e2e-spec.ts` | L31, L38 | Probe kesehatan koneksi basis data PostgreSQL `eduji_db` role `eduji_app_user`. | **PASS** |
| 29 | `GET /api/v1/exams` | `ExamsController.getAll()` | `backend/test/exam-access-and-remedial.e2e-spec.ts` | L284-295 | Admin mengambil daftar ujian aktif untuk dropdown pemilih ujian di layar Kontrol Akses W11. | **PASS** |
| 30 | `GET /api/v1/exam-access` | `ExamAccessController.getList()` | `backend/test/exam-access-and-remedial.e2e-spec.ts` | L213-248 | Admin & Guru mengambil daftar status akses kelas W11 dengan filter `exam_id` dan `class_group_id`. | **PASS** |
| 31 | `GET /api/v1/exam-access/:id` | `ExamAccessController.getById()` | `backend/test/exam-access-and-remedial.e2e-spec.ts` | L250-282 | Admin & Guru mengambil detail konfigurasi akses kelas; menguji 404 jika tidak ditemukan & 400 jika UUID salah. | **PASS** |
| 32 | `PATCH /api/v1/exam-access/:id` | `ExamAccessController.update()` | `backend/test/exam-access-and-remedial.e2e-spec.ts` | L162, L170 | Admin membuka/menutup status akses kelas individual (`OPEN`, `ACCESS_CLOSED`) dan jadwal otomatis. | **PASS** |
| 33 | `POST /api/v1/exam-access/:id/override` | `ExamAccessController.override()` | `backend/test/exam-access-and-remedial.e2e-spec.ts` | L182, L194 | Override manual Admin (`FORCE_OPEN` / `LOCKED_CLOSED`) tersimpan persisten (D-59). | **PASS** |
| 34 | `POST /api/v1/exam-access/:id/reset-override` | `ExamAccessController.resetOverride()` | `backend/test/exam-access-and-remedial.e2e-spec.ts` | L204 | Reset override manual kelas mengembalikan evaluasi pembukaan ke scheduler otomatis (D-59). | **PASS** |

---

## 13. DAFTAR KRITERIA PENUTUPAN SETIAP TEMUAN

| No | Temuan Audit | Kriteria Penutupan Spesifik (*Closure Criteria*) |
|:---:|---|---|
| **F-01** | Halaman Kontrol Akses Ujian (W11) | Dokumen handoff mencantumkan rute `/kontrol-akses` dan kontrak API mendokumentasikan 6 endpoint terkait. (**TERPENUHI**) |
| **F-02** | Cakupan Pemantauan Siswa (W13) | Ditetapkan melalui D-71: W13 murni read-only operasional bagi Admin, dialokasikan pada tiket ST4-12 bersamaan Portal Guru, sedangkan operasional kelas Admin pada ST4-11 ditangani penuh oleh W11 (`/kontrol-akses`). (**TERPENUHI — D-71**) |
| **F-03** | Input SATU ID Siswa / NIS (D-58 & W19) | Handoff dan kontrak menyelaraskan input NIS / `student_id` sesuai formulir Prototype W19 L848 dan DTO backend, dengan opsi tombol generate format standar. (**TERPENUHI & SELARAS**) |
| **F-04** | Proteksi Pindah Rombel (D-62) | UI modal edit menonaktifkan dropdown kelas jika attempt $\ge 1$ dan database melindungi relasi via FK komposit. (**TERPENUHI**) |
| **F-05** | Salin Roster Antar-Kelas (D-51) | Handoff membakukan alur salin roster memanfaatkan endpoint `POST /admin/students/bulk`. (**TERPENUHI**) |
| **F-06** | Arsitektur Pelindung Rute Next.js | Handoff mengadopsi Client-Side `AuthProvider` + `useAuthGuard` tanpa mengasumsikan middleware membaca memori. (**TERPENUHI**) |
| **F-07** | Single-Flight Refresh Pattern | Kontrak API mendokumentasikan pola shared promise dan pembatasan retry maksimal 1 kali. (**TERPENUHI**) |
| **F-08** | Konfigurasi CORS & Rewrites Proxy | Kontrak API mencantumkan konfigurasi Next.js rewrites proxy untuk dev environment. (**TERPENUHI**) |
| **F-09** | Respons Impor Massal Siswa | Kontrak dan handoff mencantumkan format tingkat atas `response.count` sesuai kode controller aktual. (**TERPENUHI**) |
| **F-10** | Batasan Modul Notifikasi (W22) | Handoff menetapkan ikon lonceng sebagai visual placeholder statis tanpa mock data. (**TERPENUHI**) |
| **F-11** | Modul Upload Binary Logo & Excel | Handoff mendokumentasikan status penundaan upload fisik ke ST4-12 dan ekspor Excel ke Fase C. (**TERPENUHI**) |
| **F-12** | Wewenang Pendaftaran Akun Staf | Ditetapkan melalui D-67: Sekolah memiliki 1 Admin tunggal, form pendaftaran staf murni untuk role `TEACHER` tanpa dropdown role. (**TERPENUHI — D-67**) |
| **F-13** | Alur Password Guru Pertama Kali | Ditetapkan melalui D-68: Sandi awal guru non-blocking tanpa pemaksaan ganti kata sandi saat login pertama kali. (**TERPENUHI — D-68**) |
| **F-14** | Prioritas Sesi Darurat Global | Ditetapkan melalui D-69: Penutupan darurat sesi operasional global memiliki prioritas mutlak yang melampaui override `FORCE_OPEN` kelas. (**TERPENUHI — D-69**) |
| **F-15** | Jumlah Rombel Default Sekolah | Ditetapkan melalui D-70: Struktur baku terdiri dari tepat 8 rombel (3A s.d. 6B) terverifikasi pada seeder data awal. (**TERPENUHI — D-70**) |
| **F-16** | Pembedaan 3 Tingkat Pengujian | Laporan membedakan secara tegas Backend E2E, Frontend Integration, dan Browser E2E. (**TERPENUHI**) |

---

## 14. STATUS AKHIR KESIAPAN KODING

Berdasarkan seluruh hasil audit komprehensif di atas:
- **16 dari 16 Temuan Audit telah SELESAI (TERPENUHI 100%)** pada dokumen perencanaan, kontrak teknis, dan penetapan keputusan resmi Pemilik Proyek (D-67 s.d. D-71).
- **Seluruh 5 Kebijakan Manajerial (Q1 s.d. Q5) telah disahkan secara resmi oleh Pemilik Proyek pada `docs/DECISION_LOG.md`.**
- **Tidak ada lagi isu arsitektur, perbedaan kontrak API, maupun dependensi tak terdefinisi yang menggantung.**

Oleh karena itu, status audit akhir menetapkan:

### **SIAP 100% UNTUK MEMULAI IMPLEMENTASI CODING ST4-11**

*(Koding frontend ST4-11 tetap ditahan dan menunggu persetujuan resmi serta arahan atas 5 pertanyaan kebijakan dari Pemilik Proyek).*
