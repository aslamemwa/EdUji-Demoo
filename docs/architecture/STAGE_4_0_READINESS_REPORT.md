# LAPORAN KESIAPAN DAN PEMANTAPAN ARSITEKTUR STAGE 4.0 — EdUji (REVISI FINAL)

**Tanggal Pembaruan:** 2026-11-01  
**Fase Proyek:** Stage 4.0 (Audit Kesiapan & Pemantapan Arsitektur Sistem Produksi)  
**Status Eksekusi:** Selesai Penuh (READ-ONLY terhadap kode produksi, database, migrasi, dan aplikasi Android)  
**Penyusun:** AI Assistant Antigravity  

---

## 1. Dokumen yang Berhasil Dibaca dan Diverifikasi

1. [`PROJECT_BASELINE.md`](../../PROJECT_BASELINE.md): Dokumen acuan mutlak proyek (v1.0 Draft Terintegrasi, 31.455 byte, 0 diff).
2. [`docs/PRD.md`](../PRD.md): Product Requirements Document EdUji (konsisten dengan D-01 s.d. D-64).
3. [`docs/DECISION_LOG.md`](../DECISION_LOG.md): Catatan seluruh keputusan D-01 s.d. D-64, rekomendasi R-01 s.d. R-16, dan matriks OQ-01 s.d. OQ-32.
4. [`docs/AI_PROJECT_STATE.md`](../AI_PROJECT_STATE.md): Memori keadaan proyek terkini dan status transisi Stage 3 ke Stage 4.
5. [`docs/AI_WORKLOG.md`](../AI_WORKLOG.md): Catatan kronologis unit pekerjaan dan pengujian faktual.
6. **Laporan Penutupan Stage 3:**
   - [`docs/LAPORAN_PENYEMPURNAAN_EDITOR_STAGE_3.md`](../LAPORAN_PENYEMPURNAAN_EDITOR_STAGE_3.md): Penyempurnaan canvas resize dan font Arab Sakkal Majalla.
   - `STAGE_3_TEST_CLOSURE.md`: Laporan penutupan uji otomatis Stage 3 (284/284 LULUS).
   - [`docs/AUDIT_AKHIR_STAGE_3_EDUJI.md`](../AUDIT_AKHIR_STAGE_3_EDUJI.md) & [`docs/LAPORAN_UAT_STAGE_3.md`](../LAPORAN_UAT_STAGE_3.md): Laporan penerimaan pengguna dan audit UI.
7. **Struktur Folder Prototipe Terkini:**
   - Direktori `prototype/` (berisi `assets/`, `web/`, `android/`, dan `tests/`) diverifikasi utuh dan fungsional dengan storage simulasi `sim-store.js` yang telah diperkuat (D-58, D-62).

---

## 2. Kondisi Repositori dan Integritas Git

- **Branch Aktif:** `main` (sinkron dengan `origin/main` di `https://github.com/aslamemwa/EduExamm.git`).
- **Commit Terakhir:** `b7835d0 fix(prototype): penguatan perlindungan D-62 dan penanganan identitas unik D-58`.
- **Kondisi Working Tree:**
  - File acuan terkunci tidak berubah (`PROJECT_BASELINE.md`, `docs/PRD.md`, `docs/DECISION_LOG.md` memiliki **0 diff**).
  - Tidak ada backend produksi, endpoint produksi, skrip migrasi siap eksekusi, atau kode Android native yang dibuat.
  - Perubahan lokal terisolasi murni pada dokumen perancangan arsitektur di `docs/architecture/` serta pembaruan memori proyek di `docs/AI_PROJECT_STATE.md` dan `docs/AI_WORKLOG.md`.

---

## 3. Ringkasan Arsitektur Sistem Produksi

Cetak biru arsitektur lengkap telah didokumentasikan di [`docs/architecture/SYSTEM_ARCHITECTURE.md`](SYSTEM_ARCHITECTURE.md):
- **Arah Teknologi Resmi:**
  - Backend Runtime: **Node.js (LTS)** dengan bahasa **TypeScript**.
  - Framework Backend: **NestJS (Modular Monolith)**.
  - HTTP Adapter: **NestJS Default Adapter (Express)** sebagai pilihan utama karena kestabilan, kompatibilitas ekosistem middleware, dan kemudahan pemeliharaan oleh tim kecil.
  - Database Pusat: **PostgreSQL 16** relasional ACID.
  - Portal Web Admin & Guru: **Next.js + TypeScript**.
  - Klien Siswa: **Native Android (Kotlin)** dengan penyimpanan lokal **Android Room SQLite**.
- **Lingkungan Pengembangan vs Server Sekolah:**
  - ThinkPad T480 hanyalah workstation dev sementara milik developer (`D-57`); bukan server produksi sekolah.
  - Komputer sekolah akan digunakan setelah izin kepala sekolah. Spesifikasinya **belum boleh diasumsikan** sebelum data perangkat nyata tersedia.
  - Target 300 siswa bersamaan adalah **tolak ukur pengujian beban (*benchmark target*)**, bukan klaim kapasitas yang sudah terbukti.
- **Portabilitas Tanpa Tulis Ulang (*Zero-Rebuild*, `D-57`):** Konfigurasi berbasis environment variables `.env` terstandarisasi, siap dijalankan di Windows maupun Linux.
- **Mitigasi Titik Rawan Kegagalan Tunggal (*SPOF*):** Mitigasi putus listrik (UPS + auto-resume), router mati (Room offline-first), dan beban Wi-Fi (pembagian AP maksimal 50–70 perangkat per AP dengan *Client Isolation* aktif, `D-60`).

---

## 4. Ringkasan Model Data Relasional & Rekonsiliasi Jumlah Entitas

Model data lengkap telah didokumentasikan di [`docs/architecture/DATA_MODEL.md`](DATA_MODEL.md):
- **Koreksi Jumlah Entitas:**
  - Sebelumnya terdapat ketidaksinkronan teks yang menyebut "15 entitas" padahal daftar tabel memuat 17 entitas.
  - **Fakta Resmi:** Terdapat tepat **17 Entitas Basis Data** (15 entitas warisan baseline + 2 entitas tambahan yang telah disetujui resmi: `SchoolProfile` per `D-61` dan `ExamClassAccess` per `D-39`).
- **Daftar 17 Entitas:**
  1. `school_profile` (Profil Sekolah & Zona Waktu)
  2. `users` (Akun Admin & Guru)
  3. `class_groups` (Kelompok Kelas 3A-6B)
  4. `students` (Roster Siswa, SATU ID permanen D-58, soft delete D-62)
  5. `subjects` (Mata Pelajaran)
  6. `questions` (Bank Soal, multi-key D-64, attachment_ref D-37)
  7. `question_options` (Opsi Pilihan Ganda)
  8. `exams` (Wadah Ujian Guru D-40)
  9. `exam_questions` (Komposisi & snapshot soal beku OQ-25)
  10. `exam_class_accesses` (Kontrol akses ujian per kelas D-39, D-59)
  11. `operational_sessions` (Jam penguncian operasional harian D-28, D-43)
  12. `remedial_grants` (Hak remedial guru 1 siswa 1 ujian D-11, D-42)
  13. `exam_attempts` (Sesi pengerjaan siswa, attempt_number D-12, arrival_status LATE D-63, provisional_score D-54, final_score D-50)
  14. `answers` (Lembar jawaban per butir soal, arrival_status LATE D-63, received_at UTC D-29, client_updated_at last-write-wins)
  15. `audit_logs` (Rekam jejak tindakan administratif append-only D-35, D-59, D-62)
  16. `security_events` (Catatan anomali klien D-22, OQ-17)
  17. `notifications` (Pemberitahuan tersimpan server D-19)
- **Integritas Penghapusan Siswa Bersyarat (`D-62`):** Foreign key `ON DELETE RESTRICT` pada tabel `exam_attempts` dan `remedial_grants` ke `students`. Hard delete hanya diizinkan jika siswa memiliki 0 riwayat; siswa yang memiliki riwayat wajib di-soft-delete (`is_active = FALSE`, `deactivated_at`).
- **Strategi Snapshot Soal (`OQ-25`):** Kolom `exam_questions.question_snapshot (JSONB)` membekukan salinan butir soal saat ujian beralih ke `OPEN` demi melindungi nilai siswa dari perubahan susulan guru di bank soal.

---

## 5. Ringkasan Kontrak REST API

Kontrak API lengkap telah didokumentasikan di [`docs/architecture/API_DESIGN.md`](API_DESIGN.md):
- **Pemisahan Peran Keras (RBAC):** Admin diblokir secara teknis (403 Forbidden) dari endpoint penilaian akademik dan publikasi nilai (`D-50`).
- **Pemisahan Sesi Siswa:**
  - Sesi identitas klien untuk navigasi Beranda (A00).
  - Token pengerjaan (`attempt_token`) yang terikat pada `attempt_id` dan hanya diterbitkan saat ujian aktif dimulai di A06/A07.
- **Perlindungan Kunci Jawaban:** Serializer DTO sisi server membuang secara mutlak field `answer_key`, `alt_keys`, dan bobot nilai dari paket soal yang dikirim ke siswa.
- **Autosave Idempoten:** Endpoint `PUT /attempts/{id}/answers` menggunakan header `Idempotency-Key` dan audit timestamp `client_updated_at` (last-write-wins).
- **Pengumpulan Aman Pengulangan:** Endpoint `POST /attempts/{id}/submit` menggunakan *row-level locking* (`SELECT ... FOR UPDATE`); request berulang mengembalikan respons sukses sebelumnya tanpa scoring ulang.

---

## 6. Ringkasan Keamanan, Toleransi Offline & Keandalan Operasional

Rancangan lengkap telah didokumentasikan di [`docs/architecture/SECURITY_OFFLINE_DESIGN.md`](SECURITY_OFFLINE_DESIGN.md):
- **Solusi Rate Limiting Ramah Sekolah (Mencegah Pemblokiran Kelas):**
  - Mencegah masalah *NAT/Wi-Fi collision* di mana 30 siswa dalam satu ruang kelas membagi IP router yang sama.
  - Pembatasan kegagalan 5x diterapkan pada tuple **`class_group_id + student_id`** (bukan blokir IP). Siswa lain di kelas dan IP yang sama tetap dapat masuk dengan lancar.
- **Offline-First di Android:** Jawaban ditulis instan ke Room SQLite lokal; status `LOCAL_ONLY` berubah menjadi `SYNCED` via antrean latar belakang `WorkManager`.
- **Penanganan Keterlambatan (`LATE`, `D-33`, `D-63`):** Jawaban yang tiba setelah akses ditutup tetap diterima dan disimpan, ditandai `LATE`, dinilai otomatis untuk butir non-esai (`provisional_score`, `D-54`), dan dinilai murni oleh Guru tanpa permohonan izin Admin.
- **Prosedur Keandalan Operasional:**
  - Auto-restart backend dan database pasca-mati lampu via PM2 / Systemd.
  - Skrip backup terjadwal harian pukul 17:00 WITA menggunakan `pg_dump -Fc` / `.sql.gz` dengan rotasi retensi 30 hari.
  - Prosedur pemulihan cepat via `pg_restore`.
- **Batasan Realistis Anti-Cheat (`D-21`, `D-22`):** Mengakui keterbatasan platform Android non-root tanpa menjanjikan pencegahan kecurangan mutlak; pencatatan `security_events` berfungsi sebagai alat bantu pengawas ruang kelas.

---

## 7. Standar Kualitas & 10 Kategori Pengujian Wajib

Sebelum aplikasi diizinkan untuk digunakan pada ujian sungguhan di sekolah, sistem wajib lulus dari 10 pengujian berikut:

| No | Kategori Pengujian | Skenario Pengujian Kunci | Metrik Keberhasilan | Kriteria Gagal / Lulus |
|:---:|---|---|---|---|
| 1 | **Unit Test** | Logika scoring multi-kunci D-64 (trim, lowercase, tanda baca), validasi DTO, evaluasi akses 4 variabel D-46. | Cakupan kode core logic > 90%. | **LULUS:** Semua asersi passing, tidak ada edge-case yang lolos. |
| 2 | **Integration Test** | Transaksi database ACID, penolakan hard delete pada siswa ber-riwayat (FK `ON DELETE RESTRICT`, D-62). | Konsistensi data 100%. | **LULUS:** Percobaan hard delete pada siswa ber-attempt memicu exception DB dan dialihkan ke soft delete. |
| 3 | **API Authorization Test** | Percobaan Admin memanggil endpoint grading/publish guru; percobaan siswa memanggil endpoint siswa lain. | Respon 403 Forbidden tepat sasaran. | **LULUS:** Admin diblokir dari penilaian (D-50); siswa tanpa attempt_token ditolak (401/403). |
| 4 | **Android Local Storage & Media Prefetch Test (F-02)** | Operasi CRUD Room SQLite di perangkat saat app aktif/kill; pengunduhan dan verifikasi hash SHA-256 seluruh berkas `attachment_ref` sebelum tombol Mulai aktif di A06. | 100% media wajib terverifikasi, zero crash saat offline. | **LULUS:** Tombol Mulai terkunci jika media korup/belum lengkap; jawaban tersimpan fisik di memori flash HP. |
| 5 | **Offline & Multi-Device Transition Test (F-01)** | Siswa menjawab di Tablet A, offline, berganti ke Tablet B dan mengubah jawaban, lalu Tablet A menyala kembali dan mencoba mengirim jawaban tertunda. | Zero data loss, jawaban Tablet B tidak tertimpa. | **LULUS:** Server menerima jawaban Tablet B, menolak mutasi basi Tablet A (`409 STALE_DEVICE_MUTATION`), dan mencatat resolusi konflik. |
| 6 | **Autosave & Server-Revision Sync Test (F-01)** | Siswa mengubah jawaban berulang kali dalam jeda singkat; pengujian validasi sekuensial `base_revision` dengan latency jaringan acak. | Nilai akhir di DB sesuai revisi server terakhir. | **LULUS:** Paket mutasi lama yang tertahan jaringan tidak menimpa revisi baru di server. |
| 7 | **Idempotency & Payload Mismatch Test (F-03)** | Mengirimkan 5 kali request submit identik dengan key sama; mengirimkan key sama dengan payload berbeda; simulasi server crash saat submit. | Konsistensi idempotensi 100%, deteksi mismatch 422. | **LULUS:** Request identik mengembalikan respons tersimpan identik; payload berbeda ditolak (422); data utuh setelah restart server. |
| 8 | **Database & Media Paired Recovery Test (F-04)** | Melakukan paired backup harian (PostgreSQL `pg_dump -Fc` + `uploads/` media tar.gz) dengan manifes SHA-256, menghapus database & media uji, lalu memulihkan penuh. | 100% data dan berkas gambar pulih utuh. | **LULUS:** Seluruh 17 tabel relasional dan berkas gambar pulih sempurna; checksum manifes lolos validasi. |
| 9 | **Server Restart Test** | Mematikan paksa proses server backend saat 50 sesi ujian siswa sedang `IN_PROGRESS`, lalu menyalakan server kembali. | Auto-restart < 15 detik, resume mulus. | **LULUS:** PM2 menghidupkan kembali service; siswa dapat melanjutkan ujian tanpa reset status. |
| 10 | **Load Test (Target 300 Siswa)** | Simulasi k6 bertahap (50 $\rightarrow$ 150 $\rightarrow$ 300 VU) melakukan autosave dan submit bersamaan di server target. | Latensi p95 < 2000 ms, error rate < 0.1%, CPU < 85%. | **LULUS:** Server tidak crash, memory leak nihil, connection pool PostgreSQL stabil. |

---

## 8. Rekomendasi Urutan Implementasi Stage 4

Urutan implementasi modular yang direkomendasikan adalah:
- **FASE A: Fondasi Teknis & Skema Data**
  - `ST4-01`: Penyusunan skrip DDL SQL relasional PostgreSQL lengkap berdasarkan `DATA_MODEL.md`.
  - `ST4-02`: Inisialisasi struktur proyek backend (`backend/`), konfigurasi `.env`, dan connection pool database.
  - `ST4-03`: Implementasi skrip migration dan seeder data awal (profil sekolah, akun bawaan, kelas 3A–6B, roster awal).
- **FASE B: Modul Backend & API Beruji Kontrak**
  - `ST4-04`: Modul Auth kredensial Admin/Guru dan verifikasi identitas siswa D-58.
  - `ST4-05`: Modul Master Data (Sekolah, Guru, Kelas, dan Roster Bersyarat D-62) beruji integrasi.
  - `ST4-06`: Modul Bank Soal & Wadah Ujian Guru dengan multi-kunci normalisasi D-64.
  - `ST4-07`: Modul Kontrol Akses Ujian (D-39), Sesi Operasional (D-28), dan Remedial Grant (D-42).
  - `ST4-08`: API Pengerjaan Siswa, Autosave Idempoten, dan Penanganan Keterlambatan LATE (D-33, D-63).
  - `ST4-09`: Modul Penilaian Manual Guru, Koreksi Esai, dan Publikasi Hasil Murni Guru (D-50, D-54).
  - `ST4-10`: Modul AuditLog append-only, Security Events, dan Scheduler Worker.
- **FASE C: Integrasi Antarmuka Web Bertahap**
  - `ST4-11`: Integrasi Web Portal Admin ke REST API nyata.
  - `ST4-12`: Integrasi Web Portal Guru ke REST API nyata.
  - `ST4-13`: Integrasi Klien Android Siswa ke REST API nyata.
- **FASE D: Pengujian Beban & Kesiapan Produksi**
  - `ST4-14`: Pengujian Integrasi End-to-End dan Uji Beban 300 VU (k6 benchmark, D-57).
  - `ST4-15`: Penyusunan Panduan Deployment Portabel (`docs/DEPLOYMENT.md`, OQ-26).

---

*(Laporan Stage 4.0 revisi selesai. Menunggu pemeriksaan dan persetujuan pemilik proyek).*
