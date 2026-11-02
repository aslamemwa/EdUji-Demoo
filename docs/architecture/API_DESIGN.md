# DESAIN KONTRAK REST API & SPESIFIKASI OPENAPI — EdUji (REVISI STAGE 4.0)

**Status Dokumen:** `[RANCANGAN SPESIFIKASI KONTRAK — HASIL PEMANTAPAN STAGE 4.0]`  
**Tujuan:** Mendefinisikan spesifikasi kontrak REST API EdUji berbasis modul NestJS, pemisahan otorisasi peran (RBAC), perlindungan kunci jawaban, penanganan idempotensi autosave, dan pengumpulan aman pengulangan.  
**Acuan Utama:** [`PROJECT_BASELINE.md`](../../PROJECT_BASELINE.md) · [`docs/API_CONTRACT.md`](../API_CONTRACT.md) · Keputusan D-01 s.d. D-64 (`DECISION_LOG.md`).

---

## 1. Konvensi Arsitektur API NestJS

1. **Struktur Modul Backend (Modular Monolith):**
   - Setiap domain fungsional diorganisasikan ke dalam modul NestJS mandiri:
     `AuthModule`, `StudentsModule`, `ExamsModule`, `QuestionsModule`, `AttemptsModule`, `GradingModule`, `AuditModule`.
   - Menggunakan NestJS Guards (`JwtAuthGuard`, `RolesGuard`, `AttemptTokenGuard`) untuk penegakan otorisasi di tingkat controller.
2. **Format Protokol:**
   - URL pola: `/api/v1/<domain>/<resource>`.
   - Format pertukaran data: `application/json; charset=utf-8`.
   - Transport Security: **HTTPS mutlak** untuk lingkungan produksi internet (`D-60`).
3. **Konvensi Struktur Respons Standar:**
   - **Sukses (2xx):**
     ```json
     {
       "success": true,
       "data": { ... },
       "meta": {
         "server_time": "2026-11-01T14:00:00.000Z",
         "pagination": { "page": 1, "limit": 20, "total": 120, "total_pages": 6 }
       }
     }
     ```
   - **Galat (4xx / 5xx):**
     ```json
     {
       "success": false,
       "error": {
         "code": "ERROR_CODE_STRING",
         "message": "Pesan deskriptif yang ramah anak / pengguna",
         "details": [ ... ]
       },
       "meta": { "server_time": "2026-11-01T14:00:00.000Z" }
     }
     ```

---

## 2. Pemisahan Hak Akses Keras (RBAC Matrix)

Pemeriksaan izin dilakukan di server oleh NestJS `@UseGuards(RolesGuard)`:

| Modul Endpoint | Peran ADMIN | Peran TEACHER | Peran STUDENT (Token) | Keterangan & Batasan Hukum |
|---|:---:|:---:|:---:|---|
| `/api/v1/auth/*` | Ya (Kredensial) | Ya (Kredensial) | Ditolak | Sesi akun individual (`D-04`) |
| `/api/v1/school-profile` | Ya (Sunting) | Baca | Baca | `schoolName` dikelola Admin (`D-61`) |
| `/api/v1/operational-session` | Ya (Kelola) | Baca | Baca | Jam penguncian global sekolah (`D-28`) |
| `/api/v1/admin/students/*` | **IZIN PENUH** | Ditolak (403) | Ditolak (403) | Roster & hapus bersyarat (`D-62`) |
| `/api/v1/admin/classes/*` | **IZIN PENUH** | Ditolak (403) | Ditolak (403) | Kelola kelas & salin roster (`D-51`) |
| `/api/v1/admin/access/*` | **IZIN PENUH** | Ditolak (403) | Ditolak (403) | Buka/tutup akses kelas (`D-39`, `D-59`) |
| `/api/v1/teacher/questions/*` | Ditolak (403) | **IZIN PENUH** | Ditolak (403) | Bank soal guru (`D-40`) |
| `/api/v1/teacher/exams/*` | Ditolak (403) | **IZIN PENUH** | Ditolak (403) | Wadah ujian & arsip guru (`D-40`, `D-53`) |
| `/api/v1/teacher/grading/*` | **DITOLAK KERAS (403)** | **IZIN PENUH** | Ditolak (403) | **Admin dilarang menilai (`D-50`, `D-63`)** |
| `/api/v1/teacher/publish/*` | **DITOLAK KERAS (403)** | **IZIN PENUH** | Ditolak (403) | **Publikasi murni wewenang Guru (`D-50`)** |
| `/api/v1/student-exam/answers` | Ditolak (403) | Ditolak (403) | **IZIN (Token)** | Autosave idempoten siswa (`D-13`) |
| `/api/v1/student-exam/submit` | Ditolak (403) | Ditolak (403) | **IZIN (Token)** | Submit attempt & LATE (`D-33`, `D-63`) |

---

## 3. Spesifikasi Rinci Endpoint Kritis

### 3.1 Verifikasi Identitas Siswa SD Tanpa Akun (`D-58`)
- **Method & Path:** `POST /api/v1/students/verify-identity`
- **Tujuan:** Verifikasi identitas siswa SD menggunakan tuple `(class_group_id, student_id, full_name)`.
- **Peran:** Publik / Klien Android Siswa.
- **Request Body:**
  ```json
  {
    "class_group_id": "c1a2b3c4-0000-0000-0000-000000000001",
    "student_id": "SD-4A-012",
    "full_name": "Fathimah Zahra"
  }
  ```
- **Logika & Validasi Server:**
  - Mencocokkan `student_id` secara case-insensitive pada tabel `students`.
  - Memverifikasi kecocokan `class_group_id` dan `full_name` (setelah normalisasi spasi).
  - Memeriksa flag soft delete: jika `is_active == FALSE`, tolak dengan `403 STUDENT_DEACTIVATED` (`D-62`).
  - Menerbitkan `identity_token` berbatas waktu untuk sesi navigasi Beranda (A00).
- **Respons (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "student_uid": "stu_uuid_9876",
      "student_id": "SD-4A-012",
      "full_name": "Fathimah Zahra",
      "class_group": "4A",
      "identity_token": "jwt_session_token_for_navigation_only"
    }
  }
  ```

---

### 3.2 Mulai & Sambung Ujian, Validasi Prefetch Media, dan Perlindungan Kunci Jawaban
- **Method & Path:** 
  - `POST /api/v1/student-exam/exams/{id}/attempts/start` (Mulai Pengerjaan Baru)
  - `POST /api/v1/student-exam/attempts/{id}/resume` (Sambung Pengerjaan di Perangkat Baru/Sesi Baru, `F-01`)
- **Tujuan:** Menginisialisasi atau menyambung sesi pengerjaan siswa, mengalihkan `active_device_session_id`, menerbitkan `attempt_token`, serta mengirimkan daftar aset media wajib prefetch.
- **Peran:** Klien Siswa (membawa `identity_token`).
- **Evaluasi Akses 4 Variabel (`D-46`):**
  1. `ExamClassAccess.access_status == 'OPEN'`
  2. `OperationalSession` belum ditutup manual dan belum lewat `lock_time`
  3. Siswa belum memiliki attempt, ATAU memiliki `RemedialGrant.status == 'ACTIVE'` (`D-11`, `D-42`), ATAU menyambung attempt aktif miliknya sendiri (`state == 'IN_PROGRESS'`)
- **Daftar Manifest Media Prefetch (F-02):**
  - Respons menyertakan array `media_assets` yang memuat seluruh berkas gambar soal (`attachment_ref`) beserta hash SHA-256 dan ukuran byte.
  - Klien Android mengunduh dan memverifikasi integritas seluruh aset ini sebelum tombol "Mulai Ujian" di layar A06 aktif.
- **Perlindungan Mutlak Kunci Jawaban:**
  - Serializer DTO `ExamQuestionStudentDto` **menghapus secara mutlak** atribut:
    `answer_key`, `alt_keys`, `is_correct`, dan bobot nilai butir soal.
- **Respons (201 Created / 200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "attempt_id": "att_uuid_12345",
      "attempt_token": "att_token_secure_string_here",
      "device_session_id": "b1c2d3e4-0000-0000-0000-000000000002",
      "attempt_number": 1,
      "media_assets": [
        {
          "id": "asset_img_01",
          "url": "/uploads/exams/math_fraction_01.png",
          "checksum_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
          "size_bytes": 145200,
          "mime_type": "image/png"
        }
      ],
      "questions": [
        {
          "id": "q_uuid_01",
          "display_order": 1,
          "question_type": "MULTIPLE_CHOICE",
          "content": "Bentuk pecahan paling sederhana dari 6/8 adalah...",
          "attachment_ref": "asset_img_01",
          "server_revision": 0,
          "current_answer": null,
          "options": [
            { "id": "opt_1", "label": "A", "content": "2/4" },
            { "id": "opt_2", "label": "B", "content": "3/4" }
          ]
        }
      ]
    }
  }
  ```

---

### 3.3 Autosave Jawaban Parsial & Resolusi Revisi Server (F-01, F-03)
- **Method & Path:** `PUT /api/v1/student-exam/attempts/{id}/answers`
- **Tujuan:** Sinkronisasi batch jawaban siswa dari Room DB ke database server secara aman dan tahan konflik.
- **Peran:** Klien Siswa (membawa `attempt_token` pada header `X-Attempt-Token`).
- **Header Idempotensi Wajib:** `Idempotency-Key: <UUID>`
- **Request Body:**
  ```json
  {
    "device_session_id": "b1c2d3e4-0000-0000-0000-000000000002",
    "answers": [
      {
        "question_id": "q_uuid_01",
        "answer_value": "opt_2",
        "base_revision": 0,
        "local_mutation_seq": 1,
        "client_recorded_at": "2026-11-02T08:15:22.100Z"
      }
    ]
  }
  ```
- **Logika Resolusi Server & Penanganan Idempotensi (F-01, F-03):**
  1. **Pemeriksaan Idempotensi Transaksional:**
     - Server menghitung `request_hash = SHA256(request_body)`.
     - Server memeriksa tabel logged `idempotency_keys` untuk tuple `(attempt_id, 'AUTOSAVE_ANSWERS', key)`:
       - Jika key ditemukan dan `request_hash` sama $\rightarrow$ Jika `status == 'COMPLETED'`, kembalikan langsung `response_body` yang tersimpan tanpa query ulang. Jika `status == 'PROCESSING'`, tahan atau beri respons `409 Conflict` (`Retry-After: 1`).
       - Jika key ditemukan tetapi `request_hash` berbeda $\rightarrow$ Tolak keras `422 Unprocessable Entity` (`IDEMPOTENCY_KEY_PAYLOAD_MISMATCH`).
  2. **Validasi Sesi Perangkat & Resolusi Revisi (F-01):**
     - Kunci record attempt (`SELECT ... FOR UPDATE`).
     - Pastikan `device_session_id == attempt.active_device_session_id`. Jika sesi telah dialihkan ke perangkat baru, tolak kiriman tertunda dari perangkat lama (`409 STALE_DEVICE_MUTATION`).
     - Untuk setiap butir jawaban:
       - Ambil `revision_number` terkini dari database server.
       - Jika `base_revision == current_server_revision`:
         Lakukan update nilai jawaban, naikkan `revision_number = current_server_revision + 1`, catat `received_at = NOW()`, simpan `client_recorded_at` sebagai audit.
       - Jika `base_revision < current_server_revision`:
         Jawaban di server sudah lebih baru (telah diubah oleh sesi pengerjaan yang sah). Kiriman lama diabaikan dan klien dikirimi state jawaban terbaru server.
  3. **Penyimpanan Atomik:**
     - Seluruh mutasi jawaban dan update `idempotency_keys (status = 'COMPLETED')` dicatat dalam satu transaksi ACID (`COMMIT`).
- **Respons (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "synced_count": 1,
      "updated_revisions": [
        { "question_id": "q_uuid_01", "new_revision": 1 }
      ]
    }
  }
  ```

---

### 3.4 Pengumpulan Ujian Aman Pengulangan & Penanganan LATE (`D-33`, `D-54`, `D-63`, F-03)
- **Method & Path:** `POST /api/v1/student-exam/attempts/{id}/submit`
- **Tujuan:** Pengumpulan final lembar ujian siswa, scoring butir objektif, dan penetapan nilai sementara.
- **Peran:** Klien Siswa (membawa `attempt_token`).
- **Header Idempotensi Wajib:** `Idempotency-Key: <UUID>`
- **Keamanan Idempotensi & Ketahanan Server Crash (F-03):**
  1. Server menghitung hash body dan memeriksa record `idempotency_keys` dengan kunci komposit `(attempt_id, 'SUBMIT_ATTEMPT', key)`.
  2. Kunci record attempt (`SELECT ... FOR UPDATE`).
  3. Jika attempt sudah berstatus `'SUBMITTED'`, server tidak menjalankan scoring ulang atau mengubah timestamp, melainkan membaca respons sukses dari record `idempotency_keys` atau membangun respons idempoten identik (`200 OK`).
  4. Seluruh mutasi (perubahan status attempt ke `SUBMITTED`, penyimpanan nilai sementara, dan penyimpanan record idempotensi `status = 'COMPLETED'`) berada di dalam satu transaksi database atomik pada tabel logged PostgreSQL. Jika server crash mendadak tepat setelah commit, saat server menyala kembali data tetap utuh tersimpan di WAL disk, dan pengiriman ulang (*retry*) oleh klien akan langsung memperoleh respons tersimpan tanpa duplikasi transaksi.
- **Penanganan Keterlambatan LATE (`D-33`, `D-63`):**
  - Jika kiriman tiba saat status kelas ujian `ACCESS_CLOSED` atau jam operasional telah ditutup:
    1. Server **tidak menolak payload** (`D-33`).
    2. Server menandai `arrival_status = 'LATE'` dan mencatat `received_at = NOW()`.
    3. Server menghitung nilai otomatis PG dan isian singkat normalisasi multi-kunci (`D-64`) $\rightarrow$ disimpan sebagai `provisional_score` (`D-54`).
    4. Attempt disimpan dengan status `SUBMITTED`. Lembar jawaban masuk ke antrean penilaian Guru (`D-50`, `D-63`).
- **Respons (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "attempt_id": "att_uuid_12345",
      "state": "SUBMITTED",
      "arrival_status": "LATE",
      "received_at": "2026-11-01T14:35:00.000Z",
      "provisional_score": 75.00,
      "unreviewed_essay_count": 2,
      "message": "Jawabanmu berhasil diterima server. Nilai masih sementara dan akan diperiksa oleh Guru (D-54, D-63)."
    }
  }
  ```

---

## 4. Cuplikan Spesifikasi OpenAPI 3.1

```yaml
openapi: 3.1.0
info:
  title: EdUji REST API
  version: 1.0.0
  description: Kontrak REST API resmi sistem ujian sekolah EdUji berbasis NestJS (Stage 4.0).
servers:
  - url: https://api.eduji.local/api/v1
    description: Server Lokal Sekolah / Production Workstation
paths:
  /students/verify-identity:
    post:
      summary: Verifikasi identitas siswa SD tanpa akun (D-58)
      tags: [Siswa]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [class_group_id, student_id, full_name]
              properties:
                class_group_id:
                  type: string
                  format: uuid
                student_id:
                  type: string
                  maxLength: 50
                  example: SD-4A-012
                full_name:
                  type: string
                  example: Fathimah Zahra
      responses:
        '200':
          description: Identitas valid
        '403':
          description: Siswa dinonaktifkan (D-62)
        '404':
          description: Siswa tidak ditemukan pada roster kelas

  /student-exam/attempts/{id}/answers:
    put:
      summary: Autosave batch jawaban siswa secara idempoten (D-13)
      tags: [Pengerjaan Siswa]
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            format: uuid
        - name: Idempotency-Key
          in: header
          required: true
          schema:
            type: string
      security:
        - AttemptTokenAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [answers]
              properties:
                answers:
                  type: array
                  items:
                    type: object
                    required: [question_id, answer_value]
                    properties:
                      question_id:
                        type: string
                        format: uuid
                      answer_value:
                        type: string
                      client_updated_at:
                        type: string
                        format: date-time
      responses:
        '200':
          description: Jawaban berhasil disinkronkan ke server

components:
  securitySchemes:
    AdminTeacherAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
    AttemptTokenAuth:
      type: apiKey
      in: header
      name: X-Attempt-Token
```
