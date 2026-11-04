# ST4-13 — AUDIT KESIAPAN & ANALISIS GAP PRA-KODING
## Klien Android Siswa Native (Fase 1 Pre-Coding Readiness & Gap Resolution)

> **Dokumen Rujukan:** `docs/architecture/ST4_13_READINESS_AND_GAP_ANALYSIS.md`  
> **Tiket:** ST4-13 (Native Android Student App)  
> **Status:** TERVERIFIKASI & MEMENUHI SYARAT (Kesiapan Masuk Fase 2 Coding)  
> **Tanggal Evaluasi:** 4 November 2026  
> **Cabang Git:** `stage4/st4-13-student-android`  
> **Rujukan Inti:** [`ST4_13_API_CONTRACT.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_13_API_CONTRACT.md), [`ST4_13_PRE_CODING_HANDOFF.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_13_PRE_CODING_HANDOFF.md), `PROJECT_BASELINE.md`, `docs/DECISION_LOG.md`.

---

## 1. RINGKASAN EVALUASI KESIAPAN TEKNIS

Audit Fase 1 membuktikan bahwa pilar backend pendukung aplikasi siswa telah dibangun dan diuji secara komprehensif pada tiket ST4-04 (Autentikasi Siswa), ST4-06 (Kontrol Akses Ujian), ST4-08 (Pelaksanaan Ujian Siswa), dan ST4-12 (Media 5 MB D-72 & Excel D-65). Seluruh 20 test suite backend (167 assertions) serta 11 assertions E2E PostgreSQL live telah lulus 100% dan terverifikasi independen melalui GitHub Actions CI.

Audit ini mengidentifikasi 3 celah teknis (*API gaps*) antara endpoint staf yang ada saat ini dengan alur operasional mandiri siswa pada 16 layar Android (A01–A16). Seluruh gap tersebut telah dirumuskan solusinya secara presisi pada dokumen ini sehingga Fase 2 dapat langsung dieksekusi tanpa keraguan atau hambatan (*Zero-Reading Mandate*).

---

## 2. MATRIKS RESOLUSI GAP & KETERGANTUNGAN ST4-13

| No | Identifikasi Kebutuhan / Gap | Dampak Arsitektur Klien Android | Status Awal di Backend | Resolusi Fase 1 & Rencana Eksekusi Fase 2 | Status Kesiapan |
|:---:|:---|:---|:---|:---|:---:|
| 1 | **Discovery 8 Rombel Publik (A02 & A03)** | Siswa perlu memilih kelas (3..6) dan rombel (A/B) tanpa memiliki akun atau token login. | Endpoint `GET /api/v1/classes` saat ini diproteksi oleh `JwtAuthGuard` (khusus staf guru/admin). | Ditambahkan rute publik `GET /api/v1/students/classes` yang menyajikan data 8 rombel resmi (`3A` s.d. `6B`, `D-70`) tanpa memerlukan token JWT. | **TERRESOLUSI** |
| 2 | **Roster Siswa Aktif per Rombel (A03B)** | Siswa perlu memilih namanya dari daftar resmi rombel (`D-41`, `D-58`) sebelum menginput SATU ID di A05. | Endpoint `GET /api/v1/admin/students` diproteksi oleh `JwtAuthGuard` akun staf. | Ditambahkan rute publik `GET /api/v1/students/roster?class_group_id=...` yang menyajikan daftar siswa aktif (`id`, `student_id`, `full_name`, `class_name`) tanpa membocorkan data privat. | **TERRESOLUSI** |
| 3 | **Kueri Daftar Ujian Siswa (A04)** | Siswa terverifikasi (`identity_token`) perlu melihat kartu ujian terbuka untuk rombelnya (`ExamClassAccess.status = 'OPEN'`). | Backend saat ini hanya memiliki `POST /exams/:id/start`, belum ada endpoint kueri daftar kartu ujian siswa. | Ditambahkan rute `GET /api/v1/student-exam/exams` (diproteksi `StudentAuthGuard`) yang mengagregasikan status sesi operasional, jadwal otomatis, dan kartu ujian rombel. | **TERRESOLUSI** |
| 4 | **Integritas Gambar Media 5 MB (D-72)** | Soal dengan lampiran gambar wajib dapat ditampilkan secara offline di layar A07. | Batas 5 MB dan whitelist MIME telah aktif di `MediaController` (D-72). | Klien Android mengunduh berkas media pada layar A06 (prefetch), memverifikasi hash SHA-256 (`F-02`), dan menyimpannya di cache lokal tablet. | **TERRESOLUSI** |
| 5 | **Toleransi Jawaban Terlambat (D-63)** | Pengumpulan jawaban yang tiba melewati jam tutup sesi operasional tidak boleh ditolak atau error. | Backend `StudentExamService.submitAttempt` telah menerapkan stempel `arrival_status = 'LATE'` secara persisten. | Klien Android menampilkan dialog tanda terima tenang pada A10 dengan badge stempel waktu WITA (`D-29`). | **TERRESOLUSI** |
| 6 | **Pencegahan Kios Out (Fokus Siswa)** | Siswa tidak boleh membuka YouTube/Game atau meminimalkan aplikasi saat ujian berlangsung. | Perlu implementasi proteksi pada tingkat OS Android tablet. | Diterapkan Android Lock Task Mode (`startLockTask()`), intersepsi tombol Back, dan penyembunyian system bars pada layar A07. | **TERRESOLUSI** |

---

## 3. DEFINISI 8 KRITERIA PENERIMAAN TEKNIS (ACCEPTANCE CRITERIA)

Untuk memastikan pengujian Fase 3 berjalan objektif dan terukur, berikut adalah 8 Kriteria Penerimaan Teknis tiket ST4-13:

### `AC-ST4-13-01`: Alur Identitas Siswa Tanpa Login (`D-58`, A01–A05)
- Siswa dapat memilih tingkat kelas (3–6), rombel (A/B), memilih namanya dari daftar roster resmi rombel (A03B), dan memasukkan SATU ID permanen miliknya di A05.
- Sistem memvalidasi tuplet `(class_group_id, student_id, full_name)` ke backend: jika cocok, menerbitkan `identity_token`; jika salah, menampilkan pesan bantuan ramah anak; jika salah $\ge 5$ kali dalam rentang 60 detik, mengunci input sementara selama cooldown 60 detik sesuai kebijakan rate limit 5 percobaan per 60 detik (`SECURITY.md` dan `D-73`, menutup `OQ-27`; `TOO_MANY_ATTEMPTS`).
- Tidak ada input login username, kata sandi, PIN, QR code, atau nomor absen.

### `AC-ST4-13-02`: Pemuatan Konfigurasi Dinamis & Desain Ramah Anak (`D-48`, `D-61`, A01, A04)
- Layar splash (A01) memuat `{appName}` (EdUji) dan `{schoolName}` (SDIT Al-Farih) secara dinamis dari endpoint `GET /school-profile` tanpa *hardcoded string*.
- Seluruh elemen UI mematuhi prinsip desain *Calm & Friendly Learning Space*: target sentuh $\ge 48\times 48\text{ dp}$, tinggi tombol $\ge 56\text{ dp}$, teks soal $\ge 18\text{ sp}$, rasio kontras WCAG AA $\ge 4.5:1$, dan **tanpa timer hitung mundur durasi**.

### `AC-ST4-13-03`: Pengerjaan 4 Tipe Butir Soal & Media Gambar 5 MB (`D-64`, `D-72`, A06, A07)
- Formulir pengerjaan mendukung 4 tipe butir soal secara sempurna: Pilihan Ganda (pilihan radio A/B/C/D), Benar/Salah (tombol pill Benar vs Salah), Isian Singkat (input teks 1 baris), dan Esai (area teks multi-baris).
- Gambar ilustrasi butir soal (maksimum 5 MB per `D-72`) diunduh saat prefetching (A06), diverifikasi hash SHA-256 (`F-02`), dan dapat ditampilkan secara tajam pada lembar pengerjaan (A07) dalam mode offline.

### `AC-ST4-13-04`: Autosave Idempoten & Peta Kisi Soal (`F-01`, `F-03`, A07, A08)
- Setiap kali siswa memilih opsi atau mengetik jawaban, jawaban tersimpan seketika di SQLite Room lokal (`0 ms latency`).
- Klien mengirimkan autosave ke backend (`PUT /answers`) dengan header `Idempotency-Key` (UUID v4 unik). Respons sukses memperbarui status pill sinkronisasi `( ☁✓ Tersinkron ke Server )`.
- Layar peta soal (A08) menampilkan status nomor dengan 3 warna: Terjawab (Hijau), Ragu-ragu (Kuning), dan Belum Terjawab (Abu-abu), serta mendukung lompat nomor secara instan.

### `AC-ST4-13-05`: Toleransi Wi-Fi Offline & Persistensi Room SQLite (`A14`, `A15`)
- Jika jaringan Wi-Fi terputus di tengah pengerjaan, aplikasi **tidak memunculkan popup error yang mengganggu**: pill atas berubah menjadi `( ☁! Tersimpan di Perangkat )` dan siswa tetap dapat menyelesaikan seluruh sisa soal.
- Jika tablet mati atau aplikasi tertutup paksa (*crash/kill*), saat aplikasi dibuka kembali (A15), sistem mendeteksi sesi pengerjaan aktif di Room SQLite lokal dan langsung melanjutkan ujian (*resume*) dengan seluruh jawaban sebelumnya utuh 100%.

### `AC-ST4-13-06`: Transisi Multi-Perangkat (Device Takeover `F-01`)
- Jika siswa berpindah ke tablet baru (Tablet B) karena Tablet A rusak/habis baterai, Tablet B memicu `POST /attempts/:id/resume` dan mengambil alih sesi aktif.
- Jika Tablet A mencoba menyinkronkan jawaban susulan, backend menolak dengan **HTTP 409 Conflict** (`DEVICE_SESSION_CONFLICT`). Tablet A menampilkan dialog pemberitahuan pengalihan perangkat secara santun dan menghentikan pengiriman lokal.

### `AC-ST4-13-07`: Pengumpulan Final & Toleransi LATE (`D-33`, `D-63`, A09, A10)
- Dialog konfirmasi pengumpulan (A09) menyajikan ringkasan pengerjaan (jumlah terjawab vs ragu-ragu).
- Pengiriman lembar jawaban (`POST /submit`) bersifat idempoten dengan header `Idempotency-Key`.
- Jika pengiriman tiba melewati batas jam sesi harian sekolah, server menerima jawaban secara utuh dengan penanda `arrival_status = 'LATE'`, dan layar A10 menyajikan tanda terima pengumpulan resmi beserta stempel waktu WITA (`D-29`).

### `AC-ST4-13-08`: Visibilitas Nilai Sementara & Remedial (`D-40`, `D-54`, A10, A12)
- Layar tanda terima (A10) menampilkan nilai sementara otomatis (`provisional_score`) dan keterangan jumlah soal esai yang menunggu penilaian manual Guru (`D-54`).
- Jika siswa memiliki izin remedial aktif (`RemedialGrant` D-40), siswa dapat mengakses ujian remedial (percobaan ke-2+) melalui layar A12.

---

## 4. CHECKLIST KESIAPAN MEMASUKI FASE 2

- [x] **Cabang Git Terisolasi:** Cabang `stage4/st4-13-student-android` telah dibuat dari commit baseline terverifikasi.
- [x] **Kontrak API Klien Siswa Definitif:** 10 endpoint terdokumentasi lengkap dengan skema JSON dan UUID v4 RFC 4122 di `ST4_13_API_CONTRACT.md`.
- [x] **Cetak Biru Handoff Android:** Arsitektur Compose, Room Database `eduji_student.db`, dan state machine A01–A16 dibekukan di `ST4_13_PRE_CODING_HANDOFF.md`.
- [x] **Resolusi 3 API Gap Backend:** Spesifikasi endpoint pelengkap siswa (`GET /students/classes`, `GET /students/roster`, `GET /student-exam/exams`) telah dirumuskan siap pakai di backend.
- [x] **Kepatuhan Keputusan Resmi:** Menegakkan D-41/D-48/D-58 (Identitas SATU ID), D-60 (Keamanan LAN & AP Isolation), D-63 (Toleransi LATE), D-70 (8 Rombel Baku), dan D-72 (Batas Gambar 5 MB).
- [x] **Protokol Zero-Reading Fase 2:** Seluruh acuan dan dokumen telah diteliti secara mendalam. Fase 2 siap dieksekusi secara terstruktur dan terarah.

---
*Dokumen ini menutup Fase 1 ST4-13. Proyek dinyatakan siap memasuki Fase 2 (Implementasi Koding).*
