# 11 · STANDAR TEKNIS: KESINAMBUNGAN SISTEM & DOKUMENTASI ARSITEKTUR
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT SDIT Al-Farih)**  
**Lokasi Berkas: `Persiapan Pengulangan/11_STANDAR_TEKNIS_DAN_DOKUMENTASI.md`**  
**Tanggal Pencatatan: 5 November 2026**  
**Status: Standar Resmi Arsitektur & Kontrak Teknis (Penjaga Kesinambungan Stage 4, 5, 6, dan 7)**

---

## TUJUAN DOKUMEN
Dokumen ini menetapkan standar teknis baku yang mengikat secara hukum kode sumber di seluruh lapisan sistem (Database PostgreSQL 16, Backend NestJS 11, Frontend Next.js 14, dan Android Native Kotlin Room).  
**Tujuan Mutlak:** Menjamin bahwa tahap implementasi lanjutan (**Stage 4 Frontend Web Admin & Guru [Rework Rencana Kedua], Stage 5 Backend NestJS & DB PostgreSQL, Stage 6 Integrasi Penuh Client-Server, dan Stage 7 Aplikasi Siswa Android CBT Kiosk**) berjalan serasi, tidak saling bertentangan, dan bebas dari bongkar-pasang kode di masa depan.

---

## DAFTAR ISI
1. [Master Traceability Matrix](#1-master-traceability-matrix)
2. [Data Dictionary (Kamus Data Relasional PostgreSQL 16)](#2-data-dictionary-kamus-data-relasional-postgresql-16)
3. [API Contract Standard (Standar Amplop & Spesifikasi Rute)](#3-api-contract-standard-standar-amplop--spesifikasi-rute)
4. [Naming Convention Lintas Sistem](#4-naming-convention-lintas-sistem)
5. [Component Registry (Peta Antarmuka Web W01–W21 & Layar Android)](#5-component-registry-peta-antarmuka-web-w01w21--layar-android)
6. [Architecture Decision Records (ADR Log Inti)](#6-architecture-decision-records-adr-log-inti)
7. [Version Control & Change Log Policy](#7-version-control--change-log-policy)

---

## 1. MASTER TRACEABILITY MATRIX

Matriks pelacak yang menghubungkan setiap kebutuhan bisnis (*PRD / Baseline*) dengan keputusan resmi (*Decision Log*), skema database, backend, frontend, dan aplikasi Android:

| Kebutuhan Bisnis (PRD / Baseline) | Keputusan Resmi (`DECISION_LOG.md`) | Skema Database (PostgreSQL 16) | Modul Backend (NestJS 11) | Antarmuka Web (Next.js 14) | Aplikasi Android (Kotlin/Room) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Siswa SD Tanpa Akun Mandiri** | `D-04`, `D-58`, `D-70` | Tabel `students` (`student_id VARCHAR(50) UNIQUE`) | `StudentsModule` (`verify-identity.dto.ts`) | Modul Master Data W19 (`/master-data`) | `StudentSessionEntity`, `StudentAuthViewModel` |
| **Validasi Masuk 3-Variabel** | `D-58`, `D-45` | Relasi `(class_group_id, student_id, full_name)` | `StudentsService.verifyIdentity()` | N/A (Khusus Android Siswa) | `IdVerificationScreen.kt` |
| **Batas Laju Verifikasi Siswa** | `D-73`, `OQ-27` | N/A (In-Memory Sliding Window / Redis ready) | `@Throttle(5, 60)` di `StudentsController` | N/A | HTTP 429 Handler (`TOO_MANY_ATTEMPTS`) |
| **Hapus Siswa Bersyarat** | `D-62` (merevisi `D-51`) | `is_active BOOLEAN`, `deactivated_at TIMESTAMPTZ` | `StudentsService.remove()` | Dialog Konfirmasi Soft Delete di W19 | Penyaringan Roster Siswa Aktif |
| **Struktur 8 Rombel Baku** | `D-70`, Baseline §4 | Tabel `class_groups` (3A–6B, `grade_level` 3–6) | `MasterDataModule` (`class-groups.service`) | Filter Kelas di W11, W12, W19 | Pilihan Kelas di Android |
| **Satu Admin Sekolah Tunggal** | `D-67` | Tabel `users` (`role = 'ADMIN'`, single constraint) | `UsersService.create()` (Blokir role ADMIN baru) | Form Tambah Staf W05 (Khusus TEACHER) | N/A |
| **Sandi Guru Non-Blocking** | `D-68` | `must_change_password BOOLEAN DEFAULT FALSE` | `AuthService.login()` (Tanpa interceptor paksa) | Bebas blocker ganti sandi di `/login` | N/A |
| **Wadah Ujian vs Akses Kelas** | `D-40`, `D-39`, `OQ-32` | Tabel `exams` vs `exam_class_accesses` | `ExamsModule` & `ExamAccessModule` | Wadah Ujian W09 & Kontrol Akses W11 | Tampilan Daftar Ujian Siswa |
| **Override Manual Admin Persisten**| `D-59` | `is_manual_override`, `manual_override_status` | `ExamAccessService.overrideAccess()` | Tombol Buka Paksa / Kunci Manual W11 | Respons Ketersediaan Ujian |
| **Penutupan Darurat Global** | `D-69` | `operational_sessions.is_manually_closed` | `OperationalSessionService.toggleEmergency()` | Tombol Tutup Darurat Sesi W20 | Notifikasi Sesi Sekolah Ditutup |
| **Jam Penguncian vs Ujian Berjalan**| `D-43`, `OQ-05` | Evaluasi waktu server UTC vs `Asia/Makassar` | `ExamAccessService.evaluateAccess()` | Informasi Sesi di W20 | Pengerjaan `IN_PROGRESS` tidak diputus |
| **Offline-First & Anti-Hapus Jawaban**| `D-13`, `D-43` | Tabel `answers` (`answer_value TEXT`) | `StudentExamService.autosave()` | Layar Pemantauan Guru W12 | Room SQLite `local_answers`, `syncStatus` |
| **Jawaban Terlambat (`LATE`)** | `D-33`, `D-63` | `answers.arrival_status = 'LATE'` | `StudentExamService.submit()` | Badge "Terlambat" di Hasil W14 | Nilai sementara tetap tampil |
| **Wewenang Penilaian 100% Guru** | `D-50`, `D-63` | `answers.graded_by`, `final_score` | `GradingModule` (Guards melarang ADMIN menyunting) | Layar Koreksi Esai W15 & Publikasi W17 | Tampilan Skor Resmi Pasca-Publikasi |
| **Normalisasi Isian Multi-Kunci** | `D-64`, `OQ-15` | `questions.alt_keys JSONB` | `GradingService.evaluateShortAnswer()` | Form Buat Soal W07 (Multi Alternatif Kunci) | Teks Isian Tanpa Auto-Correct Klien |
| **Batas Media Gambar 5 MB** | `D-72`, `D-37` | `questions.attachment_ref VARCHAR(255)` | `MediaController` (Max 5 MB, Whitelist MIME) | `QuestionForm.tsx` (Validasi ganda ukuran) | Cache Gambar `media_cache` di Android |
| **Audit Log Append-Only** | Baseline §15, `SECURITY` §9| Tabel `audit_logs` (SELECT, INSERT only) | `AuditLogsService.logAction()` | Layar Audit Log W21 | N/A |
| **Deteksi Perpindahan Aplikasi** | `D-22`, `OQ-17` | Tabel `security_events` (`APP_SWITCHED`) | `SecurityEventsService.record()` | Notifikasi Peringatan Guru Pengawas | Android `startLockTask()` & Lifecycle Listener |

---

## 2. DATA DICTIONARY (KAMUS DATA RELASIONAL POSTGRESQL 16)

Daftar 18 tabel kanonis yang didefinisikan secara resmi pada `database/migrations/001_initial_schema.sql`:

```text
                                  ┌────────────────────────┐
                                  │     school_profile     │ (Singleton)
                                  └────────────────────────┘
                                               │
                                               ▼
┌──────────────┐           ┌──────────────────────────────────────┐           ┌──────────────┐
│ class_groups │◄──────────┤               students               │──────────►│ users (Staf) │
└──────────────┘           └──────────────────────────────────────┘           └──────────────┘
       │                                       │                                      │
       │                                       ▼                                      │
       │                           ┌───────────────────────┐                          │
       ├──────────────────────────►│     exam_attempts     │◄─────────────────────────┤
       │                           └───────────────────────┘                          │
       │                                       │                                      │
       ▼                                       ▼                                      ▼
┌──────────────────────┐           ┌───────────────────────┐           ┌──────────────────────┐
│ exam_class_accesses  │           │        answers        │           │     exams / bank     │
└──────────────────────┘           └───────────────────────┘           └──────────────────────┘
```

### Rincian 18 Tabel Database Utama:

1. **`school_profile` (Profil Sekolah Singleton):**
   * `id UUID PK`, `school_name VARCHAR(150)` (default: 'SDIT Al-Farih'), `timezone VARCHAR(50)` ('Asia/Makassar'), `logo_path VARCHAR(255)`, `is_singleton BOOLEAN UNIQUE CHECK (TRUE)`.
2. **`users` (Akun Staf Guru & Administrator):**
   * `id UUID PK`, `username VARCHAR(50) UNIQUE`, `email VARCHAR(100) UNIQUE`, `password_hash VARCHAR(255)`, `full_name VARCHAR(100)`, `role VARCHAR(20) CHECK IN ('ADMIN', 'TEACHER')`, `is_active BOOLEAN`, `must_change_password BOOLEAN DEFAULT FALSE`.
3. **`class_groups` (8 Rombel Kelas Baku `D-70`):**
   * `id UUID PK`, `name VARCHAR(20) UNIQUE` (3A s.d. 6B), `grade_level SMALLINT CHECK (1..6)`.
4. **`students` (Roster Peserta Didik Bebas Akun `D-58`, `D-62`):**
   * `id UUID PK`, `student_id VARCHAR(50) UNIQUE NOT NULL` (SATU ID Permanen), `class_group_id UUID FK`, `full_name VARCHAR(100)`, `normalized_name VARCHAR(100)`, `is_active BOOLEAN DEFAULT TRUE`, `deactivated_at TIMESTAMPTZ NULL`.
5. **`subjects` (Mata Pelajaran):**
   * `id UUID PK`, `name VARCHAR(100) UNIQUE`, `is_active BOOLEAN DEFAULT TRUE`.
6. **`questions` (Bank Butir Soal `D-64`, `D-72`):**
   * `id UUID PK`, `subject_id UUID FK`, `question_type VARCHAR(30) CHECK IN ('MULTIPLE_CHOICE', 'TRUE_FALSE', 'SHORT_ANSWER', 'ESSAY')`, `content TEXT`, `weight DECIMAL(5,2) DEFAULT 1.00`, `answer_key TEXT`, `alt_keys JSONB DEFAULT '[]'`, `attachment_ref VARCHAR(255)`, `attachment_size_bytes BIGINT`, `created_by UUID FK`.
7. **`question_options` (Pilihan Butir PG / BS):**
   * `id UUID PK`, `question_id UUID FK (CASCADE)`, `option_label VARCHAR(10)`, `content TEXT`, `is_correct BOOLEAN`, `display_order SMALLINT`.
8. **`exams` (Wadah Paket Ujian `D-40`, `D-53`):**
   * `id UUID PK`, `title VARCHAR(200)`, `subject_id UUID FK`, `created_by UUID FK`, `is_archived BOOLEAN DEFAULT FALSE`.
9. **`exam_questions` (Relasi Butir Soal ke Wadah Ujian):**
   * `id UUID PK`, `exam_id UUID FK`, `question_id UUID FK`, `display_order SMALLINT`, `weight_override DECIMAL(5,2)`, `question_snapshot JSONB`.
10. **`exam_class_accesses` (Status Operasional Ujian per Rombel `D-39`, `D-59`):**
    * `id UUID PK`, `exam_id UUID FK`, `class_group_id UUID FK`, `access_status VARCHAR(20) CHECK IN ('NOT_OPEN', 'OPEN', 'ACCESS_CLOSED', 'COMPLETED')`, `auto_open_at TIMESTAMPTZ`, `auto_close_at TIMESTAMPTZ`, `is_manual_override BOOLEAN DEFAULT FALSE`, `manual_override_status VARCHAR(20) CHECK IN ('LOCKED_CLOSED', 'FORCE_OPEN')`.
11. **`operational_sessions` (Sesi Operasional Sekolah Singleton `D-28`, `D-69`):**
    * `id UUID PK`, `lock_time TIME DEFAULT '16:00:00'`, `is_manually_closed BOOLEAN DEFAULT FALSE`, `is_singleton BOOLEAN UNIQUE CHECK (TRUE)`.
12. **`remedial_grants` (Izin Percobaan Remedial 1-Siswa 1-Ujian `D-42`):**
    * `id UUID PK`, `student_id UUID FK`, `exam_id UUID FK`, `allowed_attempt_number SMALLINT CHECK (>=2)`, `granted_by UUID FK`, `status VARCHAR(20) CHECK IN ('ACTIVE', 'USED', 'REVOKED', 'EXPIRED')`, `expiry_mode VARCHAR(30)`, `valid_until TIMESTAMPTZ`, `allows_outside_operational_hours BOOLEAN DEFAULT FALSE`.
13. **`exam_attempts` (Lembar Kerja Pengerjaan Siswa `D-50`, `D-54`, `D-63`):**
    * `id UUID PK`, `exam_id UUID FK`, `student_id UUID FK`, `class_group_id UUID FK`, `remedial_grant_id UUID FK NULL`, `active_device_session_id UUID`, `attempt_number SMALLINT DEFAULT 1`, `state VARCHAR(20) CHECK IN ('IN_PROGRESS', 'SUBMITTED')`, `arrival_status VARCHAR(20) CHECK IN ('ON_TIME', 'LATE')`, `provisional_score DECIMAL(5,2)`, `grading_state VARCHAR(20) CHECK IN ('UNGRADED', 'NEEDS_REVIEW', 'FULLY_GRADED')`, `final_score DECIMAL(5,2)`, `is_published BOOLEAN DEFAULT FALSE`.
14. **`answers` (Lembar Jawaban Butir Siswa `D-13`, `D-63`):**
    * `id UUID PK`, `exam_attempt_id UUID FK`, `exam_id UUID FK`, `question_id UUID FK`, `answer_value TEXT`, `revision_number INT DEFAULT 1`, `arrival_status VARCHAR(20) CHECK IN ('ON_TIME', 'LATE')`, `auto_score DECIMAL(5,2)`, `final_score DECIMAL(5,2)`, `review_state VARCHAR(20) CHECK IN ('NEEDS_REVIEW', 'AUTO_GRADED', 'REVIEWED')`, `teacher_notes TEXT`, `graded_by UUID FK`, `client_recorded_at TIMESTAMPTZ`.
15. **`audit_logs` (Jejak Rekam Mutasi Append-Only):**
    * `id UUID PK`, `actor_user_id UUID FK NULL`, `action VARCHAR(100)`, `entity_type VARCHAR(50)`, `entity_id UUID`, `payload_before JSONB`, `payload_after JSONB`, `ip_address VARCHAR(45)`, `created_at TIMESTAMPTZ DEFAULT NOW()`.
16. **`security_events` (Pencatatan Anomali Peserta Didik `D-22`, `OQ-17`):**
    * `id UUID PK`, `exam_attempt_id UUID FK NULL`, `student_id UUID FK NULL`, `event_type VARCHAR(50)` (`APP_SWITCHED`, dll.), `detail TEXT`, `occurred_at TIMESTAMPTZ DEFAULT NOW()`.
17. **`notifications` (Notifikasi Guru & Admin):**
    * `id UUID PK`, `recipient_user_id UUID FK`, `type VARCHAR(50)`, `title VARCHAR(200)`, `content TEXT`, `link_url VARCHAR(255)`, `is_read BOOLEAN DEFAULT FALSE`, `event_key VARCHAR(100) UNIQUE`.
18. **`idempotency_keys` (Penjamin Retry Jaringan Tahan Crash):**
    * `key UUID`, `scope VARCHAR(50)`, `attempt_id UUID`, `request_hash VARCHAR(64)`, `status VARCHAR(20)`, `response_code SMALLINT`, `response_body JSONB`, `created_at TIMESTAMPTZ`, `expires_at TIMESTAMPTZ`, `PRIMARY KEY (attempt_id, scope, key)`.

---

## 3. API CONTRACT STANDARD (STANDAR AMPLOP & SPESIFIKASI RUTE)

### A. Amplop Respons Baku (The Unified Response Envelope)
Semua endpoint NestJS wajib mengembalikan struktur JSON standar:

```typescript
// Respons Berhasil (HTTP 200 / 201)
interface ApiSuccessResponse<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string; // ISO 8601 UTC
}

// Respons Gagal (HTTP 400 / 401 / 403 / 404 / 429 / 500)
interface ApiErrorResponse {
  success: false;
  statusCode: number;
  error: string;
  message: string;
  timestamp: string; // ISO 8601 UTC
}
```

### B. Matriks Rute Endpoint Resmi (`/api/v1/...`)

| Modul | Endpoint | HTTP Method | Hak Akses | Deskripsi Fungsional & Regulasi |
| :--- | :--- | :---: | :---: | :--- |
| **Auth** | `/auth/login` | `POST` | Public | Login Admin/Guru, menerbitkan JWT in-memory + Cookie HttpOnly |
| **Auth** | `/auth/refresh` | `POST` | Public | Memperbarui Access Token dari Cookie Refresh Token |
| **Auth** | `/auth/logout` | `POST` | Authenticated | Mencabut sesi dan membersihkan cookie peramban |
| **Students** | `/students/verify-identity` | `POST` | Public (Rate Limited 5x/60s) | Verifikasi tuple `(class_group_id, student_id, full_name)` (`D-58`, `D-73`) |
| **Students** | `/students/roster/:classGroupId`| `GET` | Public | Daftar nama siswa aktif per rombel untuk dipilih di Android |
| **Master** | `/master-data/classes` | `GET`, `POST` | `ADMIN` | Kelola 8 rombel kelas baku 3A s.d. 6B (`D-70`) |
| **Master** | `/master-data/students` | `GET`, `POST`, `DELETE` | `ADMIN` | Kelola siswa, salin roster (`D-51`), hapus bersyarat (`D-62`) |
| **Master** | `/master-data/school-profile` | `GET`, `PATCH` | `ADMIN` (GET Public) | Profil sekolah (`SDIT Al-Farih`), zona waktu, dan logo (`D-61`) |
| **Questions**| `/questions` | `GET`, `POST`, `PATCH` | `TEACHER` | CRUD bank soal, multi-kunci jawaban singkat (`D-64`) |
| **Media** | `/media/upload` | `POST` | `TEACHER` | Unggah gambar butir soal, maks 5 MB, JPEG/PNG/WebP (`D-72`) |
| **Exams** | `/exams` | `GET`, `POST`, `DELETE` | `TEACHER`, `ADMIN` | Wadah paket ujian (`D-40`), arsip vs hapus permanen (`D-53`) |
| **Access** | `/exam-access/classes` | `GET`, `PATCH` | `ADMIN` | Kelola status akses rombel W11, override manual (`D-59`) |
| **Session** | `/operational-session` | `GET`, `PATCH` | `ADMIN` | Atur jam penguncian harian W20, tutup darurat global (`D-69`) |
| **StudentExam**| `/student-exam/available` | `GET` | Siswa (Token Attempt) | Evaluasi 4 variabel ketersediaan ujian siswa (`D-46`) |
| **StudentExam**| `/student-exam/start` | `POST` | Siswa (Token Attempt) | Memulai sesi ujian, unduh paket soal dan aset media |
| **StudentExam**| `/student-exam/autosave` | `POST` | Siswa (Token Attempt) | Pengiriman jawaban batch offline Room SQLite (Idempoten) |
| **StudentExam**| `/student-exam/submit` | `POST` | Siswa (Token Attempt) | Pengiriman final, evaluasi keterlambatan `LATE` (`D-33`, `D-63`) |
| **StudentExam**| `/student-exam/result/:id` | `GET` | Siswa (Token Attempt) | Lihat bukti kirim, skor sementara, disclaimer guru (`D-54`) |
| **Grading** | `/grading/exams/:examId/answers`| `GET` | `TEACHER` (W13 Admin Read-Only) | Daftar pengerjaan siswa, koreksi esai manual (`D-50`, `D-71`) |
| **Grading** | `/grading/answers/:answerId` | `PATCH` | `TEACHER` | Simpan koreksi nilai esai & catatan guru (`D-50`) |
| **Grading** | `/grading/exams/:examId/publish`| `POST` | `TEACHER` | Terbitkan nilai akhir resmi ke siswa (`D-50`) |
| **Remedial** | `/remedial-grants` | `GET`, `POST`, `DELETE` | `TEACHER` | Izin remedial 1-siswa 1-ujian tambahan W18 (`D-42`) |
| **Audit** | `/audit-logs` | `GET` | `ADMIN` | Penelusuran jejak forensik mutasi W21 |
| **Audit** | `/security-events` | `GET` | `ADMIN`, `TEACHER` | Penelusuran anomali siswa (`APP_SWITCHED`) |
| **Export** | `/export/excel/summary/:examId` | `GET` | `TEACHER`, `ADMIN` | Unduh rekapan nilai Excel bersih dan rapi (`D-65`) |

---

## 4. NAMING CONVENTION LINTAS SISTEM

Aturan penamaan mengikat di seluruh lapisan tanpa pengecualian:

| Lapisan Sistem | Kasus / Konvensi Penamaan | Contoh Nyata Standar |
| :--- | :--- | :--- |
| **Database PostgreSQL** | `snake_case` (Tabel jamak, kolom tunggal) | Tabel: `exam_attempts`, `answers`<br>Kolom: `student_id`, `answer_value`, `class_group_id` |
| **Backend TypeScript (NestJS)** | `camelCase` (Variabel/properti), `PascalCase` (Class/DTO) | Properti: `studentId`, `answerValue`<br>Class: `VerifyIdentityDto`, `StudentExamService` |
| **Berkas Backend** | `kebab-case.kategori.ts` | `create-student.dto.ts`, `exam-access.service.ts` |
| **Frontend Next.js (Rute)** | `kebab-case` (Struktur folder URL) | `/bank-soal`, `/kontrol-akses`, `/wadah-ujian` |
| **Frontend Komponen React** | `PascalCase.tsx` | `QuestionForm.tsx`, `ExamCard.tsx`, `KioskGuard.tsx` |
| **Android Kotlin (Entity/Model)**| `PascalCase` (Class), `camelCase` (Field) | Entity: `LocalAnswerEntity`, `StudentSessionEntity`<br>Field: `attemptId`, `answerValue` |
| **Serialisasi DTO Android** | `@SerialName("snake_case")` | `@SerialName("student_id") val studentId: String` |
| **Konstanta Domain / Enum** | `SCREAMING_SNAKE_CASE` | `MULTIPLE_CHOICE`, `NOT_OPEN`, `LOCAL_ONLY`, `LATE` |

---

## 5. COMPONENT REGISTRY (PETA ANTARMUKA WEB W01–W21 & LAYAR ANDROID)

### A. Peta 21 Antarmuka Web Portal (Next.js 14 App Router)
Setiap layar merujuk secara mutlak pada cetak biru visual `prototype/` Stage 3:

* **W01:** `src/app/login/page.tsx` — Pintu masuk login tunggal Admin & Guru.
* **W02:** `src/app/admin/dashboard/page.tsx` — Dashboard operasional ringkasan Admin.
* **W03:** `src/app/guru/dashboard/page.tsx` — Dashboard kerja akademik Guru.
* **W04:** `src/app/staff/page.tsx` — Daftar akun staf guru SDIT Al-Farih.
* **W05:** `src/app/staff/baru/page.tsx` — Form tambah staf khusus role `TEACHER` (`D-67`).
* **W06:** `src/app/bank-soal/page.tsx` — Katalog bank butir soal per mata pelajaran.
* **W07:** `src/app/bank-soal/baru/page.tsx` — Editor butir soal, upload media 5 MB, multi-kunci (`D-64`, `D-72`).
* **W08:** `src/app/bank-soal/[id]/edit/page.tsx` — Perbaikan dan pratinjau soal.
* **W09:** `src/app/wadah-ujian/page.tsx` — Daftar paket wadah ujian (`D-40`).
* **W10:** `src/app/wadah-ujian/baru/page.tsx` — Perakitan paket soal dan kelas target.
* **W11:** `src/app/kontrol-akses/page.tsx` — Kendali operasional buka/tutup & override manual kelas (`D-59`).
* **W12:** `src/app/pemantauan/page.tsx` — Pemantauan real-time pengerjaan siswa bagi Guru.
* **W13:** `src/app/pemantauan-operasional/page.tsx` — Pemantauan pengerjaan siswa bagi Admin (Murni Read-Only, `D-71`).
* **W14:** `src/app/penilaian/page.tsx` — Rekapan nilai dan lembar hasil pengerjaan.
* **W15:** `src/app/penilaian/[attemptId]/page.tsx` — Meja koreksi esai manual Guru (`D-50`).
* **W16:** `src/app/penilaian/[attemptId]/koreksi-butir/page.tsx` — Penyesuaian skor per butir.
* **W17:** `src/app/publikasi/page.tsx` — Publikasi nilai resmi ujian ke siswa (`D-50`).
* **W18:** `src/app/remedial/page.tsx` — Penerbitan dan pencabutan izin remedial 1-siswa 1-ujian (`D-42`).
* **W19:** `src/app/master-data/page.tsx` — Pengelolaan 8 rombel kelas, roster siswa, dan hapus bersyarat (`D-62`, `D-70`).
* **W20:** `src/app/pengaturan/page.tsx` — Pengaturan jam sekolah, profil sekolah, dan tutup darurat (`D-61`, `D-69`).
* **W21:** `src/app/audit/page.tsx` — Inspeksi forensik log audit dan peristiwa keamanan siswa.

### B. Peta Antarmuka Siswa (Android Native Jetpack Compose)
* `ClassSelectionScreen.kt`: Siswa memilih 1 dari 8 rombel kelas (3A s.d. 6B).
* `RosterSelectionScreen.kt`: Siswa memilih nama lengkap dari daftar roster aktif.
* `IdVerificationScreen.kt`: Siswa memasukkan SATU ID Permanen (`student_id`), submit verifikasi tuple (`D-58`).
* `ExamListScreen.kt`: Daftar ujian terbuka dan remedial aktif bagi siswa (`D-46`).
* `ExamTakingScreen.kt`: Pengerjaan soal offline-first, tombol A/B/C/D, auto-save Room SQLite instan.
* `SubmissionConfirmationScreen.kt`: Dialog konfirmasi kirim dan pengecekan butir terlewat.
* `ProvisionalScoreScreen.kt`: Bukti kirim resmi server, skor sementara, disclaimer penilaian guru (`D-54`).

---

## 6. ARCHITECTURE DECISION RECORDS (ADR LOG INTI)

Delapan pilar keputusan arsitektur yang mengikat seluruh siklus hidup pengembangan:

1. **ADR-01: Siswa SD Bebas Akun Mandiri (`D-58`):**  
   *Siswa SD tidak memiliki akun/password/PIN. Validasi masuk mengandalkan SATU ID Permanen (`student_id VARCHAR(50)`) pada tuple `(class_group_id, student_id, full_name)`.*
2. **ADR-02: Wewenang Akademik Penilaian 100% Milik Guru (`D-50`, `D-63`):**  
   *Guru memegang hak prerogatif mutlak atas koreksi esai, penetapan nilai, dan perlakuan lembar jawaban terlambat. Admin dilarang keras menyunting nilai akademik siswa.*
3. **ADR-03: Offline-First & Anti-Hapus Lembar Jawaban (`D-13`, `D-43`):**  
   *Jawaban siswa tersimpan detik per detik di Room SQLite ponsel (`local_answers`). Penutupan akses kelas atau jam sekolah dilarang keras menghapus jawaban lokal.*
4. **ADR-04: Prioritas Override Manual Admin & Proteksi COMPLETED (`D-59`, `D-69`):**  
   *Override Admin Buka/Tutup disimpan persisten (`is_manual_override = TRUE`). Scheduler latar belakang dilarang membuka kembali ujian yang sengaja dikunci Admin. Status COMPLETED kebal manipulasi otomatis scheduler.*
5. **ADR-05: Portabilitas Deployment Zero-Rebuild (`D-57`):**  
   *Peralihan komputer server (dari Cloud ke Komputer Lokal Sekolah) tidak boleh membutuhkan penulisan ulang atau kompilasi ulang kode sumber.*
6. **ADR-06: Wajib HTTPS di Internet & Isolasi LAN Sekolah (`D-60`):**  
   *Aplikasi Android wajib enkripsi TLS 1.2+ untuk akses publik. Di Wi-Fi sekolah, AP Client Isolation wajib aktif dan host firewall memblokir port PostgreSQL 5432 dan SSH 22 dari subnet siswa.*
7. **ADR-07: Batas Ukuran Unggah Media Gambar 5 MB (`D-72`):**  
   *Media gambar soal dibatasi maksimal 5 MB dengan format JPEG, PNG, dan WebP yang divalidasi ganda di frontend dan backend.*
8. **ADR-08: Pembatasan Laju Verifikasi Identitas Siswa (`D-73`):**  
   *Endpoint verifikasi identitas dilindungi rate limiting 5 percobaan per 60 detik (sliding window) guna menangkal serangan enumerasi identitas.*

---

## 7. VERSION CONTROL & CHANGE LOG POLICY

Aturan tegas repositori Git untuk menjaga kesinambungan antar-tahap:

1. **Strategi Branching:**
   * `main`: Cabang produksi resmi yang siap digunakan sekolah.
   * `stage4/...`: Cabang aktif pengembangan backend core, skema DDL, dan kontrak data.
   * `stage5/...`: Cabang penyelarasan antarmuka frontend Next.js 14 sesuai Blueprint W01–W21.
   * `stage6/...`: Cabang integrasi aplikasi Android native dan Room SQLite sync.
   * `stage7/...`: Cabang pengujian beban 300 VU (k6) dan otomatisasi deployment.
2. **Standar Conventional Commits:**
   * `feat:`: Penambahan fitur yang selaras dengan PRD/Baseline.
   * `fix:`: Perbaikan bug atau inkonsistensi data.
   * `docs:`: Pembaruan dokumen resmi pada folder `Persiapan Pengulangan/` atau `docs/`.
   * `refactor:`: Perapian struktur kode tanpa mengubah kontrak domain/API.
   * `test:`: Penambahan skrip pengujian otomatis (Jest, Playwright, k6).
3. **Kebijakan Anti-Breaking Changes (Zero Regression):**
   * Setiap penambahan kode di Stage 5, 6, dan 7 **DILARANG MERUBAH** nama kolom pada Data Dictionary atau struktur amplop API Contract tanpa pembaruan formal pada dokumen ini.
   * Seluruh pull request atau penggabungan cabang wajib lolos verifikasi TypeScript (`npm run build` exit code 0) dan lulus uji linting.

---

*Status Akhir Dokumen 11: Standar teknis ini resmi mengunci seluruh parameter arsitektur proyek EdUji. Tahap Stage 4 s.d. Stage 7 dijamin 100% berkesinambungan tanpa kontradiksi.*
