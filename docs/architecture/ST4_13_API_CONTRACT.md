# ST4-13 — KONTRAK API KLIEN SISWA ANDROID NATIVE
## Dokumentasi Definitif Endpoint REST API untuk Aplikasi Android Siswa (A01 s.d. A16)

> **Dokumen Rujukan:** `docs/architecture/ST4_13_API_CONTRACT.md`  
> **Tiket:** ST4-13 (Native Android Student App)  
> **Status:** DEFINITIF & DIBEKUKAN (Fase 1 Pre-Coding Specification)  
> **Tanggal Pembekuan:** 4 November 2026  
> **Aplikasi Klien:** Android Native (Kotlin + Jetpack Compose + Room SQLite)  
> **Backend Service:** NestJS 11 + Express + PostgreSQL 16 (Port 3000, Prefix `/api/v1`)  
> **Aturan Keamanan:** Least Privilege, In-Memory/Keystore Token, Idempotency Header, Sanitasi Kunci Jawaban Mutlak (`D-47`), Integritas Berkas Media 5 MB (`D-72`).

---

## 1. RINGKASAN ARSITEKTUR KOMUNIKASI & TOKENOMICS

Komunikasi antara aplikasi Android Siswa dan Backend EdUji menerapkan prinsip **Network-Agnostic Offline-First** dengan pemisahan token dua lapis:

```text
[A01 Splash / Boot]
       │
       ▼  (Publik: Tanpa Token)
  GET /api/v1/school-profile  ──> Inisialisasi {appName: "EdUji", schoolName: "SDIT Al-Farih"}
  GET /api/v1/students/classes ─> Daftar 8 Rombel Baku (3A–6B, D-70)
  GET /api/v1/students/roster  ─> Daftar Roster Nama Siswa per Rombel (D-58)
       │
       ▼  (Verifikasi Tuplet Identitas Siswa: D-58)
  POST /api/v1/students/verify-identity
       │
       ├──> Berhasil: Menghasilkan `identity_token` (JWT masa berlaku 4 jam)
       │
       ▼  (Konteks Siswa: Bearer <identity_token>)
  GET  /api/v1/student-exam/exams           ──> Daftar Ujian Terbuka untuk Rombel Siswa (A04)
  POST /api/v1/student-exam/exams/:id/start ──> Memulai Ujian (A06)
       │
       ├──> Berhasil: Menghasilkan `attempt_token` (JWT masa berlaku 8 jam, terikat ke device_session_id)
       │              Mengunduh Paket Soal Tersanitasi (Tanpa Kunci) & Manifes Media SHA-256 (D-72)
       │
       ▼  (Konteks Pengerjaan: Bearer <attempt_token> + Header Idempotency-Key)
  PUT  /api/v1/student-exam/attempts/:id/answers ──> Autosave Idempoten Jawaban Parsial (A07)
  POST /api/v1/student-exam/attempts/:id/submit  ──> Finalisasi Pengumpulan Jawaban (A09/A10)
  GET  /api/v1/student-exam/attempts/:id/result  ──> Pengambilan Nilai Sementara / Akhir (D-54)
```

### Konvensi Header HTTP:
1. `Content-Type: application/json` (Wajib untuk semua request ber-body).
2. `Authorization: Bearer <token>`:
   - Menggunakan `identity_token` untuk endpoint pemilihan ujian (`/student-exam/exams`).
   - Menggunakan `attempt_token` untuk mutasi lembar jawaban (`/student-exam/attempts/...`).
3. `Idempotency-Key: <UUIDv4>`:
   - Wajib disertakan pada mutasi jawaban (`PUT /answers`) dan pengumpulan (`POST /submit`).
   - Mencegah duplikasi data saat retry otomatis di jaringan Wi-Fi sekolah yang tidak stabil.
   - Menggunakan format UUID v4 standar RFC 4122.

---

## 2. INVENTARIS 10 ENDPOINT KONTRAK SISWA

| No | Method | Endpoint Path | Autentikasi / Guard | Fungsi Layar Android |
|:---:|:---:|:---|:---:|:---|
| 1 | `GET` | `/api/v1/school-profile` | Publik (Tanpa Token) | **A01 (Splash):** Memuat identitas sekolah & appName dinamis |
| 2 | `GET` | `/api/v1/students/classes` | Publik (Tanpa Token) | **A02 & A03:** Memuat 8 rombel resmi (3A–6B, D-70) |
| 3 | `GET` | `/api/v1/students/roster` | Publik (Tanpa Token) | **A03B:** Memuat daftar nama siswa aktif per rombel |
| 4 | `POST` | `/api/v1/students/verify-identity` | Publik (Rate-Limited) | **A05:** Verifikasi tuple identitas SATU ID permanen (D-58) |
| 5 | `GET` | `/api/v1/student-exam/exams` | `StudentAuthGuard` | **A04:** Memuat daftar ujian yang dapat diikuti kelas siswa |
| 6 | `POST` | `/api/v1/student-exam/exams/:id/start` | `StudentAuthGuard` | **A06:** Mulai pengerjaan, unduh butir soal & manifes media |
| 7 | `POST` | `/api/v1/student-exam/attempts/:id/resume`| `StudentAuthGuard` | **A15:** Melanjutkan attempt aktif di perangkat baru / restart |
| 8 | `PUT` | `/api/v1/student-exam/attempts/:id/answers`| `AttemptAuthGuard` | **A07:** Autosave idempoten berkala butir jawaban ke server |
| 9 | `POST` | `/api/v1/student-exam/attempts/:id/submit` | `AttemptAuthGuard` | **A09 & A10:** Pengumpulan final lembar jawaban siswa (D-63) |
| 10| `GET` | `/api/v1/student-exam/attempts/:id/result` | `StudentAuthGuard` | **A10:** Mengambil konfirmasi skor sementara / akhir (D-54) |

---

## 3. SPESIFIKASI DETAIL MASING-MASING ENDPOINT

### 3.1 Endpoint 1: `GET /api/v1/school-profile`
- **Tujuan:** Mengambil konfigurasi visual aplikasi sekolah saat booting/splash screen (A01).
- **Wewenang:** Publik (Tanpa autentikasi).
- **Headers:** `Accept: application/json`
- **Query Params:** Tidak ada.
- **Contoh Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "app_name": "EdUji",
      "school_name": "SDIT Al-Farih",
      "timezone": "Asia/Makassar",
      "logo_url": null,
      "address": "Jl. Pendidikan No. 45, Bone-Bone, Luwu Utara"
    }
  }
  ```

---

### 3.2 Endpoint 2: `GET /api/v1/students/classes`
- **Tujuan:** Mengambil daftar 8 rombel resmi untuk seleksi tingkat (A02) dan rombel (A03).
- **Wewenang:** Publik (Tanpa autentikasi). Sesuai keputusan D-70 (tepat 8 rombel: 3A–6B).
- **Headers:** `Accept: application/json`
- **Contoh Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": [
      { "id": "b1a2c3d4-e5f6-4789-8012-3456789abcde", "name": "3A", "grade_level": 3 },
      { "id": "b2a3c4d5-e6f7-4890-8123-456789abcdef", "name": "3B", "grade_level": 3 },
      { "id": "b3a4c5d6-e7f8-4901-8234-56789abcdef0", "name": "4A", "grade_level": 4 },
      { "id": "b4a5c6d7-e8f9-4012-8345-6789abcdef01", "name": "4B", "grade_level": 4 },
      { "id": "b5a6c7d8-e9fa-4123-8456-789abcdef012", "name": "5A", "grade_level": 5 },
      { "id": "b6a7c8d9-eafb-4234-8567-89abcdef0123", "name": "5B", "grade_level": 5 },
      { "id": "b7a8c9da-ebfc-4345-8678-9abcdef01234", "name": "6A", "grade_level": 6 },
      { "id": "b8a9cadb-ecfd-4456-8789-abcdef012345", "name": "6B", "grade_level": 6 }
    ]
  }
  ```

---

### 3.3 Endpoint 3: `GET /api/v1/students/roster`
- **Tujuan:** Mengambil daftar nama siswa aktif pada rombel terpilih untuk layar A03B (Pilih Nama).
- **Wewenang:** Publik (Tanpa autentikasi). Hanya menampilkan siswa aktif (`is_active = true`, `D-62`).
- **Query Params:**
  - `class_group_id`: UUID v4 (Wajib)
- **Contoh Request:** `GET /api/v1/students/roster?class_group_id=b3a4c5d6-e7f8-4901-8234-56789abcdef0`
- **Contoh Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "c1a2b3c4-d5e6-4789-8012-3456789abcde",
        "full_name": "Ahmad Fauzi",
        "class_name": "4A"
      },
      {
        "id": "c2a3b4c5-d6e7-4890-8123-456789abcdef",
        "full_name": "Ahmad Fauzi",
        "class_name": "4A"
      },
      {
        "id": "c3a4b5c6-d7e8-4901-8234-56789abcdef0",
        "full_name": "Budi Pratama",
        "class_name": "4A"
      }
    ]
  }
  ```
  *(Catatan Privasi & Keamanan [Poin 8]: Field kredensial `student_id` [NIS] sengaja diredaksi dan TIDAK dikirimkan pada endpoint publik ini untuk mencegah kebocoran identitas pengerja sebelum tahap verifikasi SATU ID permanen [A05 / D-58]. Jika terdapat dua nama identik seperti "Ahmad Fauzi", keduanya tetap dapat dipilih di A03B, dan diferensiasi definitif diselesaikan melalui verifikasi SATU ID permanen yang dimasukkan secara manual oleh siswa).*

---

### 3.4 Endpoint 4: `POST /api/v1/students/verify-identity`
- **Tujuan:** Memvalidasi tuplet `(class_group_id, student_id, full_name)` dan menerbitkan `identity_token` (`D-58`).
- **Wewenang:** Publik (Dibatasi proteksi brute-force: rate limiting 5 percobaan per 60 detik sesuai SECURITY.md).
- **Headers:** `Content-Type: application/json`
- **Request Body (`VerifyIdentityDto`):**
  ```json
  {
    "class_group_id": "b3a4c5d6-e7f8-4901-8234-56789abcdef0",
    "student_id": "STD-2026-001",
    "full_name": "Ahmad Fauzi"
  }
  ```
- **Contoh Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "student_uid": "c1a2b3c4-d5e6-4789-8012-3456789abcde",
      "student_id": "STD-2026-001",
      "full_name": "Ahmad Fauzi",
      "class_group": "4A",
      "identity_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjMWEyYjNjNC1kN..."
    }
  }
  ```
- **Respons Galat Umum:**
  - `400 Bad Request` (`NAME_MISMATCH`): Nama tidak cocok dengan rekaman SATU ID permanen.
  - `403 Forbidden` (`STUDENT_DEACTIVATED`): Siswa dalam status dinonaktifkan (`D-62`).
  - `404 Not Found` (`STUDENT_NOT_FOUND`): ID siswa tidak ditemukan pada rombel tersebut.
  - `429 Too Many Requests` (`TOO_MANY_ATTEMPTS`): Melebihi 5x salah ketik, cooling down 60 detik (5 percobaan per menit sesuai SECURITY.md).

---

### 3.5 Endpoint 5: `GET /api/v1/student-exam/exams`
- **Tujuan:** Mengambil daftar paket ujian yang dialokasikan untuk rombel siswa (Layar A04).
- **Wewenang:** Siswa terverifikasi (`StudentAuthGuard`).
- **Headers:** `Authorization: Bearer <identity_token>`, `Accept: application/json`
- **Contoh Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "session_status": "OPEN",
      "exams": [
        {
          "exam_id": "a1b2c3d4-e5f6-4789-8012-3456789abcde",
          "title": "Penilaian Harian IPA Bab 3",
          "subject_name": "Ilmu Pengetahuan Alam",
          "question_count": 20,
          "access_status": "OPEN",
          "can_start": true,
          "has_in_progress_attempt": false,
          "in_progress_attempt_id": null,
          "status_badge": "Sedang Dibuka"
        },
        {
          "exam_id": "a2b3c4d5-e6f7-4890-8123-456789abcdef",
          "title": "Ulangan Tengah Semester Matematika",
          "subject_name": "Matematika",
          "question_count": 25,
          "access_status": "NOT_OPEN",
          "can_start": false,
          "has_in_progress_attempt": false,
          "in_progress_attempt_id": null,
          "status_badge": "Belum Dibuka"
        }
      ]
    }
  }
  ```

---

### 3.6 Endpoint 6: `POST /api/v1/student-exam/exams/:id/start`
- **Tujuan:** Memulai pengerjaan ujian baru (Attempt 1 atau Attempt Remedial). Mengunduh butir soal tersanitasi (tanpa kunci jawaban, D-47) dan manifes media gambar ilustrasi $\le 5\text{ MB}$ (D-72).
- **Wewenang:** Siswa terverifikasi (`StudentAuthGuard`).
- **Headers:** `Authorization: Bearer <identity_token>`, `Content-Type: application/json`
- **Path Parameter:** `id` (UUID v4 Exam ID)
- **Request Body (`StartAttemptDto`):**
  ```json
  {
    "device_session_id": "f1a2b3c4-d5e6-4789-8012-3456789abcde"
  }
  ```
- **Contoh Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "attempt_id": "d1a2b3c4-e5f6-4789-8012-3456789abcde",
      "attempt_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkMWEyYjNjNC1lNWY2...",
      "device_session_id": "f1a2b3c4-d5e6-4789-8012-3456789abcde",
      "attempt_number": 1,
      "media_assets": [
        {
          "url": "/uploads/questions/siklus_air_1730700000_a1b2c3.png",
          "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
          "size_bytes": 1450230,
          "question_id": "7b8a1c2d-3e4f-4a5b-9c0d-1e2f3a4b5c6d"
        }
      ],
      "questions": [
        {
          "id": "7b8a1c2d-3e4f-4a5b-9c0d-1e2f3a4b5c6d",
          "display_order": 1,
          "question_type": "MULTIPLE_CHOICE",
          "content": "Perhatikan gambar siklus air di atas. Tahapan penguapan air laut disebut...",
          "attachment_ref": "/uploads/questions/siklus_air_1730700000_a1b2c3.png",
          "server_revision": 0,
          "current_answer": null,
          "options": [
            { "id": "e1a2b3c4-d5e6-4789-8012-3456789abcde", "option_label": "A", "content": "Evaporasi", "display_order": 1 },
            { "id": "e2a3b4c5-d6e7-4890-8123-456789abcdef", "option_label": "B", "content": "Kondensasi", "display_order": 2 },
            { "id": "e3a4b5c6-d7e8-4901-8234-56789abcdef0", "option_label": "C", "content": "Presipitasi", "display_order": 3 },
            { "id": "e4a5c6d7-e8f9-4012-8345-6789abcdef01", "option_label": "D", "content": "Infiltrasi", "display_order": 4 }
          ]
        },
        {
          "id": "8c9b2d3e-4f5a-4b6c-8d1e-2f3a4b5c6d7e",
          "display_order": 2,
          "question_type": "ESSAY",
          "content": "Jelaskan proses terjadinya hujan secara singkat dan runtut!",
          "attachment_ref": null,
          "server_revision": 0,
          "current_answer": null,
          "options": []
        }
      ]
    }
  }
  ```

---

### 3.7 Endpoint 7: `POST /api/v1/student-exam/attempts/:id/resume`
- **Tujuan:** Melanjutkan attempt yang sedang berstatus `IN_PROGRESS` pada sesi perangkat baru (misal setelah restart atau pergantian tablet, F-01).
- **Wewenang:** Siswa pemilik attempt (`StudentAuthGuard`).
- **Headers:** `Authorization: Bearer <identity_token>`, `Content-Type: application/json`
- **Path Parameter:** `id` (UUID v4 Attempt ID)
- **Request Body (`ResumeAttemptDto`):**
  ```json
  {
    "device_session_id": "f2a3b4c5-d6e7-4890-8123-456789abcdef"
  }
  ```
- **Contoh Respons Sukses (HTTP 200 OK):** Struktur data identik dengan `exams/:id/start`, namun memuat `current_answer` dan `server_revision` terakhir yang tersimpan di database server.

---

### 3.8 Endpoint 8: `PUT /api/v1/student-exam/attempts/:id/answers`
- **Tujuan:** Autosave berkala atau instan butir jawaban siswa ke server secara idempoten (`F-01`, `F-03`).
- **Wewenang:** Siswa pengerja aktif (`AttemptAuthGuard`).
- **Headers:** 
  - `Authorization: Bearer <attempt_token>`
  - `Idempotency-Key: <UUIDv4>` (Wajib, format UUID v4 valid)
  - `Content-Type: application/json`
- **Path Parameter:** `id` (UUID v4 Attempt ID)
- **Request Body (`AutosaveAnswersDto`):**
  ```json
  {
    "device_session_id": "f1a2b3c4-d5e6-4789-8012-3456789abcde",
    "answers": [
      {
        "question_id": "7b8a1c2d-3e4f-4a5b-9c0d-1e2f3a4b5c6d",
        "answer_value": "A",
        "base_revision": 0,
        "local_mutation_seq": 1,
        "client_recorded_at": "2026-11-04T09:15:30.123Z"
      },
      {
        "question_id": "8c9b2d3e-4f5a-4b6c-8d1e-2f3a4b5c6d7e",
        "answer_value": "Air laut menguap karena panas matahari, membentuk awan, lalu turun sebagai hujan.",
        "base_revision": 0,
        "local_mutation_seq": 2,
        "client_recorded_at": "2026-11-04T09:16:10.456Z"
      }
    ]
  }
  ```
- **Contoh Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "message": "Autosave berhasil diproses.",
    "data": {
      "attempt_id": "d1a2b3c4-e5f6-4789-8012-3456789abcde",
      "saved_count": 2,
      "conflict_count": 0,
      "results": [
        {
          "question_id": "7b8a1c2d-3e4f-4a5b-9c0d-1e2f3a4b5c6d",
          "status": "SAVED",
          "server_revision": 1
        },
        {
          "question_id": "8c9b2d3e-4f5a-4b6c-8d1e-2f3a4b5c6d7e",
          "status": "SAVED",
          "server_revision": 1
        }
      ],
      "synced_count": 2,
      "updated_revisions": [
        {
          "question_id": "7b8a1c2d-3e4f-4a5b-9c0d-1e2f3a4b5c6d",
          "server_revision": 1,
          "new_revision": 1
        },
        {
          "question_id": "8c9b2d3e-4f5a-4b6c-8d1e-2f3a4b5c6d7e",
          "server_revision": 1,
          "new_revision": 1
        }
      ]
    }
  }
  ```
- **Penanganan Konflik Revisi Butir Soal (Per-Item Conflict):**
  Jika `base_revision` jawaban yang dikirim lebih rendah dari revisi yang sudah tersimpan di database server, butir tersebut tidak ditimpa; `conflict_count` bernilai `> 0`, butir ditandai `"status": "CONFLICT"`, dan `server_revision` mengembalikan revisi server saat itu.
- **Penanganan Konflik Multi-Perangkat (HTTP 409 Conflict):**
  Jika token attempt dikirim dari perangkat lama setelah perangkat baru mengambil alih (*device takeover* F-01), backend mengembalikan HTTP 409 (`STALE_DEVICE_MUTATION`). Klien Android lama wajib menghentikan autosave dan menampilkan peringatan transisi perangkat.

---

### 3.9 Endpoint 9: `POST /api/v1/student-exam/attempts/:id/submit`
- **Tujuan:** Pengumpulan final lembar jawaban siswa (Layar A09/A10). Menghitung auto-score butir objektif dan mencatat stempel waktu kedatangan (`D-33`, `D-63`).
- **Wewenang:** Siswa pengerja aktif (`AttemptAuthGuard`).
- **Headers:** 
  - `Authorization: Bearer <attempt_token>`
  - `Idempotency-Key: <UUIDv4>` (Wajib)
  - `Content-Type: application/json`
- **Path Parameter:** `id` (UUID v4 Attempt ID)
- **Request Body (`SubmitAttemptDto`):**
  ```json
  {
    "device_session_id": "f1a2b3c4-d5e6-4789-8012-3456789abcde",
    "answers": []
  }
  ```
- **Contoh Respons Sukses (HTTP 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "attempt_id": "d1a2b3c4-e5f6-4789-8012-3456789abcde",
      "state": "SUBMITTED",
      "arrival_status": "ON_TIME",
      "received_at": "2026-11-04T09:45:00.000Z",
      "provisional_score": 5.0,
      "unreviewed_essay_count": 1,
      "message": "Ujian berhasil dikumpulkan tepat waktu."
    }
  }
  ```
  *(Catatan: Jika pengumpulan tiba setelah jam penguncian operasional harian sekolah, `arrival_status` otomatis bernilai `'LATE'`. Lembar jawaban tetap diterima dan tersimpan utuh sesuai D-63).*

---

### 3.10 Endpoint 10: `GET /api/v1/student-exam/attempts/:id/result`
- **Tujuan:** Mengambil hasil nilai sementara atau nilai akhir yang telah dipublikasikan guru (Layar A10, `D-54`).
- **Wewenang:** Siswa pemilik attempt (`StudentAuthGuard`).
- **Headers:** `Authorization: Bearer <identity_token>`, `Accept: application/json`
- **Contoh Respons Sukses Saat Belum Dipublikasikan (Nilai Sementara, D-54):**
  ```json
  {
    "success": true,
    "data": {
      "attempt_id": "d1a2b3c4-e5f6-4789-8012-3456789abcde",
      "exam_title": "Penilaian Harian IPA Bab 3",
      "state": "SUBMITTED",
      "is_published": false,
      "provisional_score": 5.0,
      "unreviewed_essay_count": 1,
      "final_score": null,
      "published_at": null,
      "disclaimer": "Nilai di atas merupakan nilai sementara otomatis. Nilai akhir akan tersedia setelah Bapak/Ibu Guru selesai memeriksa soal esai."
    }
  }
  ```
- **Contoh Respons Sukses Setelah Dipublikasikan Guru:**
  ```json
  {
    "success": true,
    "data": {
      "attempt_id": "d1a2b3c4-e5f6-4789-8012-3456789abcde",
      "exam_title": "Penilaian Harian IPA Bab 3",
      "state": "SUBMITTED",
      "is_published": true,
      "provisional_score": 5.0,
      "unreviewed_essay_count": 0,
      "final_score": 9.5,
      "published_at": "2026-11-04T11:00:00.000Z",
      "disclaimer": "Nilai akhir telah resmi ditetapkan oleh Guru."
    }
  }
  ```

---

## 4. MATRIKS PENANGANAN STATUS KODE & PESAN GALAT

| Kode HTTP | Error Identifier | Arti Teknis | Respon Tindakan UI Android |
|:---:|:---|:---|:---|
| **400** | `NAME_MISMATCH` | Nama yang dipilih tidak cocok dengan nomor SATU ID yang diinput. | Tampilkan kotak bantuan ramah anak di A05 (`ID Siswa belum sesuai`). |
| **400** | `HEADER_IDEMPOTENCY_KEY_REQUIRED` | Header `Idempotency-Key` tidak disertakan atau bukan UUID v4. | Sistem network client Android membangkitkan UUID v4 baru dan mengulang request. |
| **403** | `STUDENT_DEACTIVATED` | Akun siswa dinonaktifkan (soft delete D-62). | Tampilkan pesan bahwa siswa berstatus non-aktif, hubungi pengawas. |
| **403** | `EXAM_ACCESS_DENIED` | Kelas belum dibuka atau sesi operasional ditutup manual (D-43, D-69). | Tampilkan layar A11 (Sesi Ditutup / Belum Dibuka). |
| **403** | `ATTEMPT_FORBIDDEN` | Token pengerjaan tidak cocok dengan identitas siswa penuntut. | Reset sesi siswa ke A01. |
| **404** | `STUDENT_NOT_FOUND` | Kombinasi kelas dan SATU ID tidak ditemukan. | Periksa input di A05. |
| **409** | `DEVICE_SESSION_CONFLICT` | Pengerjaan telah diambil alih oleh perangkat lain (F-01). | Tampilkan dialog transisi perangkat; hentikan pengiriman lokal. |
| **422** | `IDEMPOTENCY_KEY_PAYLOAD_MISMATCH` | Idempotency key yang sama dikirimkan dengan payload yang berbeda. | Generate UUID v4 baru untuk payload baru. |
| **429** | `TOO_MANY_ATTEMPTS` | Salah ketik ID siswa $\ge 5$ kali dalam 1 rombel. | Kunci input selama 60 detik (5 percobaan per menit sesuai SECURITY.md) dengan hitung mundur di A05. |

---
*Dokumen ini dibekukan sebagai acuan definitif untuk penyusunan cetak biru teknis dan implementasi Fase 2 ST4-13.*
