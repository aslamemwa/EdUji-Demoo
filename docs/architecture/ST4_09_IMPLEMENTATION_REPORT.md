# ST4-09 — Laporan Audit Empiris & Verifikasi Implementasi Penilaian Manual Guru, Koreksi Esai, dan Publikasi Murni Guru

**Tanggal Audit:** 2026-11-02  
**Branch Kerja:** `stage4/st4-09-grading-and-publishing`  
**Commit Acuan (Base):** `7ede4f8` (ST4-08 Checkpoint Dokumentasi & Laporan Audit)  
**Status Evaluasi:** **MEMENUHI STANDAR (PASSED 100%) — SIAP COMMIT FASE 5**  
**Auditor Independen:** Antigravity (Strict AI Project Director, Technical Lead & Independent Auditor)

---

## 1. Ringkasan Eksekutif Hasil Pengujian Empiris

| Kategori Pengujian | Parameter Target | Hasil Verifikasi Aktual | Status Audit |
|---|---|---|:---:|
| **Kompilasi Statis** | `tsc -p tsconfig.build.json` | Exit Code `0`, 0 error tipe TypeScript (`strict mode` terpenuhi) | **PASS** |
| **Unit Test Suite** | Seluruh unit test Jest (`npm test`) | **14 passed, 14 total suites** (120 total tests passed, +7 unit test grading) | **PASS** |
| **Integrasi E2E Fisik** | PostgreSQL 16 (`eduji_db`) pada `127.0.0.1:5432` | **9 passed, 9 total suites** (115 total tests passed, +17 E2E tests grading) | **PASS** |
| **DDL Lock Check** | `database/schema.sql` & migrasi | **0 byte diff** (DDL Lock dihormati 100%) | **PASS** |
| **RBAC Pemblokiran Admin** | Otoritas Murni Guru (`D-50`, `D-63`) | Admin ditolak **HTTP 403 Forbidden** di seluruh 6 endpoint grading & publish | **PASS** |
| **Koreksi Esai & Batas Nilai** | Validasi Batas Bobot (`final_score <= weight`) | Skor > bobot atau skor < 0 ditolak **HTTP 400 Bad Request** | **PASS** |
| **Akumulasi Skor Otomatis** | Transisi ke `FULLY_GRADED` | Saat seluruh esai terperiksa (`REVIEWED`), akumulasi `final_score` terisi otomatis | **PASS** |
| **Publikasi Murni Guru** | Syarat `FULLY_GRADED` (`OQ-12`) | Publikasi attempt belum selesai dinilai ditolak **HTTP 400 Bad Request** | **PASS** |
| **Visibilitas Nilai Siswa** | Perlindungan Nilai (`D-54`) | Sebelum publish hanya tampil `provisional_score`; setelah publish rincian nilai terbuka | **PASS** |
| **Isolasi Antar Siswa** | Otoritas Sesi Siswa | Siswa lain mengintip hasil pengerjaan ditolak **HTTP 403 Forbidden** | **PASS** |
| **Penanganan Kiriman LATE** | Fleksibilitas Guru (`D-63`) | Jawaban berstatus `LATE` dapat diperiksa dan dinilai guru secara normal | **PASS** |
| **Pembersihan Basis Data** | Teardown Uji Bersih | Seluruh data uji terhapus tuntas (0 record pengerjaan tersisa, sesi normal) | **PASS** |

---

## 2. Pemeriksaan Forensik Butir per Butir (*Item-by-Item Forensic Audit*)

### A. Penegakan Keras RBAC Pemblokiran Admin dari Grading & Publishing (`D-50`, `D-63`)
- **Metode Pemeriksaan:** Admin JWT Bearer Token (`username: admin`, role: `ADMIN`) digunakan untuk menembak seluruh rute di bawah `GradingController` (`/api/v1/teacher/*`).
- **Hasil Forensik:**
  - `GradingController` didekorasi secara tegas di level kelas dengan:
    ```typescript
    @Controller('teacher')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('TEACHER')
    export class GradingController { ... }
    ```
  - Seluruh 6 endpoint guru terbukti empiris menolak Admin dengan status **HTTP 403 Forbidden**:
    1. `GET /api/v1/teacher/grading/exams/:examId/attempts` -> HTTP 403
    2. `GET /api/v1/teacher/grading/attempts/:attemptId` -> HTTP 403
    3. `PATCH /api/v1/teacher/grading/attempts/:attemptId/answers/:answerId` -> HTTP 403
    4. `POST /api/v1/teacher/publish/attempts/:attemptId` -> HTTP 403
    5. `POST /api/v1/teacher/publish/exams/:examId` -> HTTP 403
    6. `POST /api/v1/teacher/publish/attempts/:attemptId/unpublish` -> HTTP 403
- **Bukti E2E:** Test Suite 1 (`test/grading-and-publishing.e2e-spec.ts` L259–L303). Status: **LULUS (PASS)**.

---

### B. Antrean Penilaian & Lembar Periksa Detail Guru
- **Metode Pemeriksaan:** Guru mengambil daftar antrean pengerjaan siswa yang berstatus `SUBMITTED` dan membuka lembar periksa individual.
- **Hasil Forensik:**
  - `GET /api/v1/teacher/grading/exams/:examId/attempts` menyajikan data lengkap per siswa: NIS, nama, rombel, nomor attempt, status pengerjaan, `grading_state`, nilai sementara, nilai akhir, serta kolom kalkulasi `unreviewed_essay_count`.
  - Guru dapat memfilter antrean berdasarkan `class_group_id`, `grading_state`, `arrival_status`, dan `is_published`.
  - `GET /api/v1/teacher/grading/attempts/:attemptId` menyajikan lembar periksa detail: snapshot butir soal, kunci jawaban referensi guru (`answer_key` & `alt_keys`), opsi jawaban, teks jawaban siswa (`student_answer`), `auto_score`, `final_score`, `review_state`, dan `teacher_notes`.
- **Bukti E2E:** Test Suite 2 (`test/grading-and-publishing.e2e-spec.ts` L308–L348). Status: **LULUS (PASS)**.

---

### C. Koreksi Butir Esai, Validasi Batas Nilai & Rekalkulasi Otomatis Skor Akhir
- **Metode Pemeriksaan:** Menguji pemberian nilai esai melebihi bobot butir soal, nilai negatif, nilai valid, serta koreksi massal (*batch grading*).
- **Hasil Forensik:**
  - Validasi ketat diterapkan pada `GradeAnswerDto` dan `GradingService.gradeAnswer`:
    ```typescript
    if (dto.final_score < 0 || dto.final_score > maxWeight) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'SCORE_EXCEEDS_MAX_WEIGHT',
        reason: `Nilai tidak boleh melebihi bobot maksimal butir soal (${maxWeight}) atau kurang dari 0.`,
      });
    }
    ```
  - Upaya memberi nilai `55` pada butir soal berbobot `50` ditolak dengan **HTTP 400 Bad Request (`SCORE_EXCEEDS_MAX_WEIGHT`)**.
  - Nilai koreksi yang valid (`45`) berhasil disimpan, `review_state` berubah menjadi `'REVIEWED'`, dan `graded_by` mencatat UUID guru pemeriksa.
  - Metode `recalculateAttemptScoreAndState` secara otomatis mengevaluasi seluruh butir soal:
    - Jika masih ada esai dengan `review_state = 'NEEDS_REVIEW'`, status pengerjaan tetap `'NEEDS_REVIEW'`.
    - Ketika semua butir esai berstatus `'REVIEWED'`, server menghitung total skor:
      $$\text{final\_score} = \sum (\text{auto\_score}_{\text{PG/TF}} + \text{final\_score}_{\text{Esai}})$$
      dan mengubah `grading_state` menjadi `'FULLY_GRADED'` (terbukti di PostgreSQL: skor terakumulasi $50 + 45 = 95.00$).
  - Endpoint `batchGradeAnswers` (`POST /api/v1/teacher/grading/attempts/:attemptId/batch-grade`) dieksekusi dalam transaksi basis data terisolasi (`BEGIN` / `COMMIT` / `ROLLBACK`).
- **Bukti Unit & E2E:** Test Suite 3 (`test/grading-and-publishing.e2e-spec.ts` L353–L394) & `grading.service.spec.ts` L38–L214. Status: **LULUS (PASS)**.

---

### D. Visibilitas Nilai Siswa Sebelum & Sesudah Publikasi (`D-54`)
- **Metode Pemeriksaan:** Siswa mengakses endpoint `GET /api/v1/student-exam/attempts/:id/result` dalam dua kondisi: sebelum dipublikasikan guru (`is_published = false`) dan sesudah dipublikasikan (`is_published = true`).
- **Hasil Forensik:**
  - **Sebelum Publikasi (`is_published = false`):**
    - Siswa menerima payload tersanitasi:
      ```json
      {
        "success": true,
        "data": {
          "attempt_id": "...",
          "exam_title": "...",
          "is_published": false,
          "provisional_score": 50,
          "unreviewed_essay_count": 1,
          "status_message": "Nilai Masih Sementara Otomatis. Terdapat 1 butir soal esai yang menunggu pemeriksaan Guru (D-54)."
        }
      }
      ```
    - Field `final_score`, daftar rincian jawaban, kunci jawaban, dan catatan guru (`teacher_notes`) disembunyikan secara mutlak (`toBeUndefined()`).
  - **Sesudah Publikasi (`is_published = true`):**
    - Siswa menerima `final_score: 95`, `published_at`, serta rincian seluruh butir jawaban beserta `teacher_notes: "Penjelasan sangat baik dan mendalam."`.
  - **Keamanan Akses Siswa:**
    - Siswa 2 mencoba mengakses hasil ujian Siswa 1 ditolak seketika dengan **HTTP 403 Forbidden (`ATTEMPT_FORBIDDEN`)**.
- **Bukti E2E:** Test Suite 4 (`test/grading-and-publishing.e2e-spec.ts` L399–L419). Status: **LULUS (PASS)**.

---

### E. Alur Kerja Publikasi Guru & Pembatalan Publikasi (*Unpublish*) (`OQ-12`)
- **Metode Pemeriksaan:** Guru mencoba memublikasikan pengerjaan yang belum selesai dinilai, pengerjaan yang sudah `FULLY_GRADED`, melakukan publikasi massal rombel, serta membatalkan publikasi (*unpublish*).
- **Hasil Forensik:**
  - Upaya publikasi pada attempt yang masih memiliki esai belum dinilai (`grading_state = 'NEEDS_REVIEW'`) ditolak dengan **HTTP 400 Bad Request (`ATTEMPT_NOT_FULLY_GRADED`)**.
  - Publikasi individual pada attempt `FULLY_GRADED` berhasil mengupdate `is_published = TRUE` dan mencatat stempel waktu `published_at = NOW()`.
  - Pembatalan publikasi (`POST /api/v1/teacher/publish/attempts/:attemptId/unpublish`) berhasil mengembalikan status ke `is_published = FALSE` dan `published_at = NULL`. Saat dicek kembali oleh siswa, respons kembali ke mode nilai sementara.
  - Publikasi massal (`POST /api/v1/teacher/publish/exams/:examId`) secara atomik memublikasikan seluruh attempt yang memenuhi kualifikasi (`state = 'SUBMITTED' AND grading_state = 'FULLY_GRADED' AND is_published = FALSE`) dengan opsi filter per rombel (`class_group_id`). Terbukti berhasil memublikasikan 2 pengerjaan sekaligus.
- **Bukti E2E:** Test Suite 5 (`test/grading-and-publishing.e2e-spec.ts` L424–L522). Status: **LULUS (PASS)**.

---

### F. Penanganan Jawaban Terlambat (`D-63`)
- **Metode Pemeriksaan:** Memeriksa kueri antrean dan logika penilaian terhadap kiriman berstatus `arrival_status = 'LATE'`.
- **Hasil Forensik:**
  - Guru dapat memfilter antrean khusus jawaban terlambat menggunakan query parameter `?arrival_status=LATE`.
  - Tidak ada restriksi yang memblokir guru untuk memeriksa atau memberi nilai pada berkas `LATE`; wewenang murni berada di tangan guru untuk memberikan penalti skor atau menerima jawaban secara diskresioner sesuai mandat `D-63`.
- **Status Audit:** **LULUS (PASS)**.

---

### G. Kebersihan Basis Data Pasca Pengujian (*Teardown Cleanliness*)
- **Metode Pemeriksaan:** Pemeriksaan langsung ke basis data PostgreSQL 16 pasca seluruh suite E2E berjalan.
- **Hasil Forensik:**
  - Jumlah baris pada `exam_attempts` pasca uji: **0 baris**.
  - Konfigurasi `operational_sessions` berhasil dikembalikan ke status awal (`lock_time: '16:00:00'`, `is_manually_closed: false`).
  - Tidak terdapat residu data yatim (*orphan data*) pada `answers`, `exam_questions`, maupun `exams`.
- **Status Audit:** **LULUS (PASS)**.

---

## 3. Rekapitulasi Metrik Pengujian Keseluruhan Backend

```
Test Suites: 14 passed, 14 total (Unit Tests)
Tests:       120 passed, 120 total (+7 unit tests baru)
Time:        19.726 s

Test Suites: 9 passed, 9 total (E2E Integration Tests - Live PostgreSQL 16)
Tests:       115 passed, 115 total (+17 E2E tests baru)
Time:        60.357 s

Kompilasi TypeScript: 0 error (Exit Code 0)
DDL Diff: 0 bytes (database/schema.sql & database/migrations utuh)
```

---

## 4. Kesimpulan & Rekomendasi Checklist Fase 5

Seluruh aspek teknis dan kontraktual arsitektur pada tiket **ST4-09** telah diuji secara menyeluruh dan terbukti **100% LULUS** tanpa catatan atau kompromi kualitas.

Tahapan berikutnya adalah **Fase 5: Two-Step Commit Checkpoint**:
1. **Commit 1 (Features & Tests):**
   - Menambahkan modul grading (`backend/src/modules/grading/`).
   - Mendaftarkan `GradingModule` di `backend/src/app.module.ts`.
   - Menambahkan endpoint visibilitas hasil pengerjaan di `student-exam.controller.ts` & `student-exam.service.ts`.
   - Menambahkan suite pengujian E2E `backend/test/grading-and-publishing.e2e-spec.ts`.
2. **Commit 2 (Docs & Reports):**
   - Menambahkan spesifikasi handoff `docs/architecture/ST4_09_PRE_CODING_HANDOFF.md`.
   - Menambahkan laporan audit implementasi `docs/architecture/ST4_09_IMPLEMENTATION_REPORT.md`.

*Menunggu konfirmasi perintah dari User untuk mengeksekusi Fase 5.*
