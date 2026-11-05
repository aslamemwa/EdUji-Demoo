# 09 · INTEGRASI: HUBUNGAN FRONTEND, BACKEND, DATABASE & ANDROID
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT SDIT Al-Farih)**  
**Lokasi Berkas: `Persiapan Pengulangan/09_INTEGRASI_KONTRAK_DAN_SINKRONISASI.md`**  
**Tanggal Pencatatan: 5 November 2026 (Revisi Audit Kesinambungan)**  
**Status: Standar Resmi Integrasi Sistem (Single Source of Truth — 100% Aligned dengan DDL, Backend DTO & Android Model)**

---

## 1. KAMUS STANDAR IDENTITAS & PENAMAAN FIELD (THE CANONICAL GLOSSARY)

> [!IMPORTANT]
> **Aturan Mutlak Pengembang:**
> Seluruh penamaan field dan kolom di bawah ini **DIKUNCI 100% IDENTIK DAN SERAGAM** di semua lapisan (Database PostgreSQL 16 DDL $\leftrightarrow$ Backend NestJS DTO $\leftrightarrow$ Frontend Next.js $\leftrightarrow$ Android Kotlin / Room SQLite).
> Tidak diperbolehkan menggunakan penamaan alternatif, singkatan liar, atau atribut fiktif (`student_nis`, `student_name`, `selected_option`) di masa mendatang.

| Entitas Data | Kolom Database (PostgreSQL 16) | Field DTO Backend (NestJS) | Tipe Data TypeScript | Format Android Room (Kotlin) | Makna Fungsional & Acuan Regulasi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ID Ujian** | `exam_id` | `exam_id` | `string` (UUID v4) | `val examId: String` | Kunci unik wadah paket ujian |
| **ID Soal** | `question_id` | `question_id` | `string` (UUID v4) | `val questionId: String` | Kunci unik butir soal di bank soal |
| **Tipe Soal** | `question_type` | `question_type` | `'MULTIPLE_CHOICE' \| 'TRUE_FALSE' \| 'SHORT_ANSWER' \| 'ESSAY'` | `val questionType: String` | Enum tipe butir soal resmi (`D-17`) |
| **ID Internal Siswa** | `id` (pada tabel `students`) | `student_uid` / `id` | `string` (UUID v4) | `val studentUid: String` | Primary key relasional internal database |
| **SATU ID Permanen Siswa** | `student_id` | `student_id` | `string` (Max 50 Char) | `val studentId: String` | **SATU ID permanen** siswa SD yang dikelola Admin dan diinput siswa (`D-58`) |
| **Nama Lengkap Siswa**| `full_name` | `full_name` | `string` (Max 100 Char) | `val fullName: String` | Nama lengkap siswa sesuai roster resmi (`D-58`) |
| **ID Rombel Kelas** | `class_group_id` | `class_group_id` | `string` (UUID v4) | `val classGroupId: String` | Rombel kelas 8 rombel (`3A`–`6B`, `D-70`) |
| **Sesi Pengerjaan** | `id` (pada `exam_attempts`)| `attempt_id` | `string` (UUID v4) | `val attemptId: String` | Sesi lembar kerja aktif siswa |
| **Nilai Jawaban Siswa**| `answer_value` | `answer_value` | `string \| null` | `val answerValue: String?` | Nilai jawaban siswa: opsi (`"A"`, `"B"`) maupun teks isian/esai (`D-64`) |
| **Revisi Sekuensial** | `revision_number` | `base_revision` | `number` (Integer) | `val baseRevision: Int` | Nomor urut revisi untuk resolusi konflik sinkronisasi |
| **Urutan Mutasi Lokal**| N/A (Tracking Klien) | `local_mutation_seq` | `number` (Integer) | `val localMutationSeq: Int` | Nomor urut klik lokal di perangkat Android |
| **Skor Sementara** | `provisional_score` | `provisional_score` | `number \| null` | `val provisionalScore: Double?`| Nilai sementara otomatis butir PG/BS (`D-54`, `D-63`) |
| **Nilai Akhir Siswa** | `final_score` | `final_score` | `number \| null` | `val finalScore: Double?` | Nilai resmi setelah koreksi Guru (`D-50`, `D-63`) |
| **Waktu Rekam Klien**| `client_recorded_at` | `client_recorded_at` | `string \| null` (ISO 8601)| `val clientRecordedAt: String` | Waktu klik jawaban tercatat di chip ponsel |
| **Status Kedatangan**| `arrival_status` | `arrival_status` | `'ON_TIME' \| 'LATE'` | `val arrivalStatus: String` | Status tiba di server (`D-33`, `D-63`) |
| **Status Sinkronisasi**| N/A (State Klien) | N/A (State Klien) | `SyncStatus` (Enum) | `val syncStatus: String` | `'LOCAL_ONLY'`, `'SYNCING'`, `'SYNCED'`, `'SYNC_FAILED'` (`R-05`) |

---

## 2. FORMAT DATA & KONTRAK API (API CONTRACT ENVELOPE)

Seluruh komunikasi REST API antara peramban web, aplikasi Android, dan backend NestJS dibungkus dalam struktur amplop JSON standar yang konsisten:

### A. Format Respons Berhasil (HTTP 200 / 201)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Data berhasil diproses",
  "data": {
    "exam_id": "8c044f1c-f4c7-427d-9640-05dcd787fe01",
    "title": "Penilaian Harian PAI Bab 1",
    "question_count": 25
  },
  "timestamp": "2026-11-05T06:30:00.000Z"
}
```

### B. Format Respons Kesalahan (HTTP 400 / 401 / 403 / 404 / 429 / 500)
```json
{
  "success": false,
  "statusCode": 429,
  "error": "Too Many Requests",
  "message": "Terlalu banyak percobaan verifikasi identitas. Silakan tunggu 60 detik.",
  "timestamp": "2026-11-05T06:30:00.000Z"
}
```

---

## 3. AUTENTIKASI DAN OTORISASI (ROLE-BASED ACCESS CONTROL)

### A. Tiga Tingkat Otoritas Sistem:
1. **`ADMIN` (Administrator Sekolah):**
   * Mengatur data master sekolah (akun guru, 8 rombel kelas, roster siswa di W19).
   * Membuka dan menutup akses ujian per rombel kelas via W11 (`/kontrol-akses`).
   * Menetapkan jam sesi operasional sekolah (W20) dan menginspeksi audit log (W21).
   * **DILARANG KERAS** menyunting atau mengoreksi nilai akademik siswa (`D-50`).
2. **`TEACHER` (Guru Pengampu):**
   * Mengelola bank soal (W06–W08) dan membuat wadah ujian (W09–W10).
   * Memantau pengerjaan siswa secara langsung (*real-time* di W12).
   * Memeriksa dan memberi skor esai manual (W15–W16).
   * Menetapkan nilai akhir dan menerbitkan hasil resmi ke siswa (W17) (`D-50`, `D-63`).
   * Menerbitkan izin remedial 1-siswa 1-ujian (W18) (`D-42`).
3. **`STUDENT` (Peserta Ujian Tanpa Akun Mandiri — `D-58`):**
   * **Bebas Akun, Bebas PIN, Bebas Password:** Siswa SD tidak menggunakan username, kata sandi, PIN, maupun QR Code.
   * Masuk semata-mata melalui validasi tuple 3-variabel pada endpoint `POST /api/v1/students/verify-identity`:
     $$\text{Tuple} = (\text{class\_group\_id}, \text{student\_id}, \text{full\_name})$$
   * Hanya dapat mengakses ujian yang status `ExamClassAccess`-nya `OPEN` atau memiliki `RemedialGrant` yang sah.
   * Tidak memiliki izin melihat kunci jawaban, soal kelas lain, atau skor siswa lain.

### B. Arsitektur Dual-Token Web Portal (Admin & Guru):
* **Access Token (JWT, 15 Menit):** Disimpan murni di memori aplikasi (*In-Memory Store*), disertakan pada header `Authorization: Bearer <token>`.
* **Refresh Token (7 Hari):** Disimpan dalam cookie browser dengan atribut ketat: `HttpOnly = true`, `SameSite = Strict`, dan `Secure = true` (`OQ-07`).
* **Idle Timeout:** 10 jam tidak aktif (`OQ-07`). Sesi otomatis dicabut saat staf dinonaktifkan Admin.

---

## 4. PENYIMPANAN JAWABAN OFFLINE (ROOM SQLITE DI ANDROID)

Mekanisme penyimpanan lokal agar ujian tidak terganggu walau sinyal internet/seluler siswa naik-turun:

```text
[Siswa Memilih Opsi / Mengetik Jawaban]
                   │
                   ▼ (Waktu eksekusi: 0.001 detik)
[Database Fisik HP: Room SQLite - Tabel local_answers]
                   │
                   ├── syncStatus: "LOCAL_ONLY"
                   ├── attemptId + questionId (Primary Keys)
                   ├── answerValue tersimpan lokal di chip memori
                   ├── baseRevision & localMutationSeq tercatat
                   └── clientRecordedAt tercatat presisi ISO 8601
```

* **Respon UI Instan:** Pilihan jawaban langsung berubah warna di layar siswa tanpa menunggu konfirmasi server (*Zero Typing Latency*).
* **Tahan Banting & Anti Hapus (`D-13`, `D-43`):** Jika baterai HP habis atau HP mendadak restart, seluruh jawaban tetap utuh di tabel `local_answers`. Sistem dilarang menghapus jawaban lokal siswa saat sesi ditutup.

---

## 5. MEKANISME SINKRONISASI OTOMATIS (AUTO-SYNC ENGINE)

Alur kerja pengiriman jawaban ketika sinyal internet seluler atau Wi-Fi kembali terhubung:

1. **Pemantauan Status Koneksi (Connectivity Observer):**
   * Android `ConnectivityManager` mendeteksi jaringan kembali aktif.
2. **Pengiriman Antrean Otomatis (Autosave Dispatcher):**
   * Seluruh butir jawaban yang berstatus `LOCAL_ONLY` atau `SYNC_FAILED` dikirim ke endpoint:  
     👉 `POST /api/v1/student-exam/autosave`
   * Format payload (`AutosaveAnswersDto`):
     ```json
     {
       "device_session_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
       "answers": [
         {
           "question_id": "a3b8c2d1-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
           "answer_value": "B",
           "base_revision": 1,
           "local_mutation_seq": 4,
           "client_recorded_at": "2026-11-05T06:35:12.120Z"
         }
       ]
     }
     ```
3. **Resolusi Konflik Sekuensial (Sequential Revision Matching):**
   * **Bukan Last-Write-Wins Jam Klien:** Karena jam HP siswa tidak dapat dipercaya (`D-10`), backend membandingkan `base_revision` dengan `server_revision`.
   * Jika server memiliki versi yang lebih baru (akibat pengiriman dari perangkat lain), server menolak penimpaan lama dan mengembalikan status `CONFLICT`, sehingga jawaban siswa tidak korup.
4. **Indikator Status Visual di HP Siswa (Baseline §5.6, `R-05`):**
   * `LOCAL_ONLY` (Awan Oranye $\uparrow$): Tersimpan aman di memori lokal ponsel.
   * `SYNCING` (Awan Berputar ⟳): Sedang proses pengiriman ke server.
   * `SYNCED` (Awan Hijau $\checkmark$): Telah dikonfirmasi tersimpan resmi di database PostgreSQL server.
   * `SYNC_FAILED` (Awan Merah !): Jaringan terputus; antrean otomatis mencoba lagi (*auto-retry with exponential backoff*).

---

## 6. PENYERAHAN RESMI & PENANGANAN KETERLAMBATAN (SUBMISSION & LATE ARRIVAL)

1. **Pengiriman Akhir Ujian:**
   * Siswa menekan tombol **"Kirim Ujian"** $\rightarrow$ Dikirim via `POST /api/v1/student-exam/submit`.
2. **Penanganan Jawaban Terlambat (`D-33`, `D-63`):**
   * Jika ujian dikirim setelah akses kelas ditutup atau setelah jam sesi operasional sekolah:
     * Server **TETAP MENERIMA DAN MENYIMPAN** lembar jawaban (`arrival_status = 'LATE'`).
     * Soal PG/BS otomatis menghasilkan nilai sementara (`provisional_score`).
     * Nilai akhir dan penerimaan ujian terlambat **100% merupakan hak prerogatif Guru** (`D-50`, `D-63`).
3. **Tampilan Pasca-Kirim Siswa (`D-54`):**
   * Siswa langsung menerima bukti pengiriman resmi dari server.
   * Siswa melihat nilai sementara otomatis, jumlah butir esai yang belum diperiksa guru, dan penegasan bahwa nilai akhir ditetapkan oleh Guru setelah pemeriksaan tuntas.

---

*Catatan: Dokumen nomor 09 ini telah direvisi dan diaudit secara menyeluruh agar 100% selaras dengan skema DDL PostgreSQL `001_initial_schema.sql`, Backend NestJS DTO, Android Room Entity `Entities.kt`, dan Dokumen 10.*
