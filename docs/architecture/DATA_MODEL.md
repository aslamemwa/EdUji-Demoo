# RANCANGAN MODEL DATA & SKEMA RELASIONAL — EdUji (REVISI STAGE 4.0)

**Status Dokumen:** `[RANCANGAN TEKNIS — HASIL PEMANTAPAN STAGE 4.0]`  
**Tujuan:** Mendefinisikan struktur entitas relasional, tipe data, aturan foreign key, transaksi ACID, strategi snapshot soal, dan indeks komposit performa database PostgreSQL EdUji.  
**Acuan Utama:** [`PROJECT_BASELINE.md`](../../PROJECT_BASELINE.md) · [`docs/DATA_MODEL.md`](../DATA_MODEL.md) · Keputusan D-01 s.d. D-64 (`DECISION_LOG.md`).

---

## 1. Klarifikasi & Rekonsiliasi Jumlah Entitas Basis Data

> [!IMPORTANT]
> **Koreksi Resmi Jumlah Entitas:**
> Pada laporan awal Stage 4.0, terdapat ketidaksinkronan penyebutan angka: teks ringkasan menyebut "15 entitas", namun daftar entitas yang dijabarkan berjumlah 17.
> 
> **Penjelasan Faktual:**
> - Spesifikasi awal `PROJECT_BASELINE.md` §17 mendefinisikan **15 entitas inti baseline**:
>   `User`, `ClassGroup`, `Student`, `Subject`, `Question`, `QuestionOption`, `Exam`, `ExamQuestion`, `ExamAttempt`, `Answer`, `RemedialGrant`, `Notification`, `SecurityEvent`, `OperationalSession`, `AuditLog`.
> - Melalui rekomendasi `R-09` dan keputusan pemilik (`D-37`, `D-39`, `D-55`, `D-61`), ditambahkan **2 entitas terpisah**:
>   1. `SchoolProfile` (memisahkan profil nama sekolah `SDIT Al-Farih` dari identitas produk aplikasi `EdUji`, `D-61`).
>   2. `ExamClassAccess` (memisahkan status operasional per kelas dari metadata wadah ujian, `D-39`, `D-59`).
> - **Total entitas basis data relasional yang sah adalah tepat 17 Entitas.** Tidak ada entitas baru yang dikarang dan tidak ada entitas sah yang dihapus.

---

## 2. Diagram Relasi Entitas Lengkap (17 Entitas)

```mermaid
erDiagram
    SCHOOL_PROFILE {
        UUID id PK
        VARCHAR school_name
        VARCHAR timezone
        VARCHAR logo_path
        TIMESTAMPTZ updated_at
    }

    USERS {
        UUID id PK
        VARCHAR username UK
        VARCHAR email UK
        VARCHAR password_hash
        VARCHAR full_name
        VARCHAR role "ADMIN, TEACHER"
        BOOLEAN is_active
        TIMESTAMPTZ created_at
    }

    CLASS_GROUPS {
        UUID id PK
        VARCHAR name UK "Contoh: 3A, 4A, 6B"
        SMALLINT grade_level
        TIMESTAMPTZ created_at
    }

    STUDENTS {
        UUID id PK
        VARCHAR student_id UK "SATU ID Permanen Siswa (D-58)"
        UUID class_group_id FK
        VARCHAR full_name
        VARCHAR normalized_name
        BOOLEAN is_active "Soft Delete Flag (D-62)"
        TIMESTAMPTZ deactivated_at "Timestamp Soft Delete (D-62)"
        TIMESTAMPTZ created_at
    }

    SUBJECTS {
        UUID id PK
        VARCHAR name UK "Matematika, IPA, PAI, dll"
        BOOLEAN is_active
        TIMESTAMPTZ created_at
    }

    QUESTIONS {
        UUID id PK
        UUID subject_id FK
        VARCHAR question_type "MULTIPLE_CHOICE, TRUE_FALSE, SHORT_ANSWER, ESSAY"
        TEXT content
        DECIMAL weight
        TEXT answer_key
        JSONB alt_keys "Multi-key Array Jawaban Singkat (D-64)"
        VARCHAR attachment_ref "Path Gambar di Disk (D-18, D-37)"
        UUID created_by FK
        TIMESTAMPTZ created_at
    }

    QUESTION_OPTIONS {
        UUID id PK
        UUID question_id FK
        VARCHAR option_label "A, B, C, D"
        TEXT content
        BOOLEAN is_correct
        SMALLINT display_order
    }

    EXAMS {
        UUID id PK
        VARCHAR title
        UUID subject_id FK
        UUID created_by FK "Guru Pembuat (D-40)"
        BOOLEAN is_archived "Arsip Ujian Guru (D-53)"
        TIMESTAMPTZ created_at
    }

    EXAM_QUESTIONS {
        UUID id PK
        UUID exam_id FK
        UUID question_id FK
        SMALLINT display_order
        DECIMAL weight_override
        JSONB question_snapshot "Salinan Beku Soal saat Ujian Dibuka (OQ-25)"
    }

    EXAM_CLASS_ACCESSES {
        UUID id PK
        UUID exam_id FK
        UUID class_group_id FK
        VARCHAR access_status "NOT_OPEN, OPEN, ACCESS_CLOSED, COMPLETED (D-39)"
        TIMESTAMPTZ auto_open_at
        TIMESTAMPTZ auto_close_at
        BOOLEAN is_manual_override "Override Manual Admin (D-59)"
        VARCHAR manual_override_status "LOCKED_CLOSED, FORCE_OPEN (D-59)"
        TIMESTAMPTZ opened_at
        TIMESTAMPTZ closed_at
        TIMESTAMPTZ completed_at
    }

    OPERATIONAL_SESSIONS {
        UUID id PK
        TIME lock_time "Jam Kunci Operasional Global (D-28)"
        BOOLEAN is_manually_closed "Tutup Sesi Global Manual (D-43)"
        TIMESTAMPTZ updated_at
    }

    REMEDIAL_GRANTS {
        UUID id PK
        UUID student_id FK "RESTRICT ON DELETE (D-62)"
        UUID exam_id FK
        SMALLINT allowed_attempt_number
        UUID granted_by FK "Guru Pemberi (D-42)"
        VARCHAR status "ACTIVE, USED, REVOKED, EXPIRED (D-42)"
        VARCHAR expiry_mode "END_OF_SCHOOL_DAY, CUSTOM_DATETIME"
        TIMESTAMPTZ valid_until
        BOOLEAN allows_outside_operational_hours
        TIMESTAMPTZ granted_at
    }

    EXAM_ATTEMPTS {
        UUID id PK
        UUID exam_id FK
        UUID student_id FK "RESTRICT ON DELETE (D-62)"
        UUID class_group_id FK
        UUID remedial_grant_id FK
        UUID active_device_session_id "Sesi Perangkat Aktif Pengerjaan (F-01)"
        SMALLINT attempt_number "1 Normal, 2+ Remedial (D-12)"
        VARCHAR state "IN_PROGRESS, SUBMITTED (D-12)"
        VARCHAR arrival_status "ON_TIME, LATE (D-63)"
        DECIMAL provisional_score "Nilai Sementara Otomatis (D-54)"
        DECIMAL final_score "Nilai Akhir Resmi Guru (D-50)"
        TIMESTAMPTZ started_at
        TIMESTAMPTZ submitted_at
        TIMESTAMPTZ received_at "Server Arrival Timestamp (D-33)"
    }

    ANSWERS {
        UUID id PK
        UUID exam_attempt_id FK
        UUID question_id FK
        TEXT answer_value
        INTEGER revision_number "Nomor Revisi Server Sekuensial (F-01)"
        UUID device_session_id "Sesi Perangkat Penyunting (F-01)"
        VARCHAR arrival_status "ON_TIME, LATE (D-63)"
        DECIMAL auto_score
        DECIMAL final_score "Koreksi Esai Guru (D-50)"
        VARCHAR review_state "NEEDS_REVIEW, AUTO_GRADED, REVIEWED"
        UUID graded_by FK "Guru Penilai (D-50)"
        TIMESTAMPTZ received_at "Waktu Terima Server (D-29)"
        TIMESTAMPTZ client_recorded_at "Timestamp HP untuk Audit Saja (Bukan Penentu Urutan)"
    }

    AUDIT_LOGS {
        UUID id PK
        UUID actor_user_id FK
        VARCHAR action
        VARCHAR entity_type
        UUID entity_id
        JSONB payload_before
        JSONB payload_after
        TIMESTAMPTZ created_at
    }

    SECURITY_EVENTS {
        UUID id PK
        UUID exam_attempt_id FK
        UUID student_id FK
        VARCHAR event_type "APP_SWITCH_DETECTED, AUTH_ANOMALY"
        TEXT detail
        TIMESTAMPTZ occurred_at
    }

    NOTIFICATIONS {
        UUID id PK
        UUID recipient_user_id FK
        VARCHAR type
        VARCHAR title
        TEXT content
        VARCHAR link_url
        BOOLEAN is_read
        TIMESTAMPTZ created_at
    }

    CLASS_GROUPS ||--o{ STUDENTS : "memiliki"
    CLASS_GROUPS ||--o{ EXAM_CLASS_ACCESSES : "memiliki_akses"
    EXAMS ||--o{ EXAM_CLASS_ACCESSES : "dibuka_per_kelas"
    SUBJECTS ||--o{ EXAMS : "memiliki"
    SUBJECTS ||--o{ QUESTIONS : "memiliki"
    QUESTIONS ||--o{ QUESTION_OPTIONS : "memiliki"
    EXAMS ||--o{ EXAM_QUESTIONS : "memuat"
    QUESTIONS ||--o{ EXAM_QUESTIONS : "digunakan_pada"
    STUDENTS ||--o{ EXAM_ATTEMPTS : "mengerjakan"
    EXAMS ||--o{ EXAM_ATTEMPTS : "memiliki_percobaan"
    EXAM_ATTEMPTS ||--o{ ANSWERS : "memuat_jawaban"
    QUESTIONS ||--o{ ANSWERS : "dijawab"
    STUDENTS ||--o{ REMEDIAL_GRANTS : "menerima"
    EXAMS ||--o{ REMEDIAL_GRANTS : "memiliki_remedial"
    REMEDIAL_GRANTS ||--o{ EXAM_ATTEMPTS : "mengizinkan"
    USERS ||--o{ EXAMS : "membuat"
    USERS ||--o{ REMEDIAL_GRANTS : "memberi"
    USERS ||--o{ NOTIFICATIONS : "menerima"
    USERS ||--o{ AUDIT_LOGS : "pelaku"
    EXAM_ATTEMPTS ||--o{ SECURITY_EVENTS : "mencatat_anomali"
```

---

## 3. Aturan Integritas Data & Transaksi Kritis

### 3.1 Perlindungan Penghapusan Siswa Bersyarat (`D-62`)
- **Foreign Key Constraint:**
  ```sql
  ALTER TABLE exam_attempts 
    ADD CONSTRAINT fk_attempts_student 
    FOREIGN KEY (student_id) REFERENCES students(id) 
    ON DELETE RESTRICT;

  ALTER TABLE remedial_grants 
    ADD CONSTRAINT fk_grants_student 
    FOREIGN KEY (student_id) REFERENCES students(id) 
    ON DELETE RESTRICT;
  ```
- **Logika Transaksional `deleteStudent(id)` (Di Lapisan NestJS Service):**
  ```typescript
  // Menjalankan pengecekan riwayat di dalam satu blok transaksi database ACID:
  await this.dataSource.transaction(async (manager) => {
    const student = await manager.findOne(Student, { where: { id } });
    if (!student) throw new NotFoundException('Siswa tidak ditemukan');

    const attemptCount = await manager.count(ExamAttempt, { where: { student_id: id } });
    const grantCount = await manager.count(RemedialGrant, { where: { student_id: id } });

    if (attemptCount > 0 || grantCount > 0) {
      // D-62: Siswa memiliki riwayat -> Wajib Soft Delete (Deaktivasi)
      student.is_active = false;
      student.deactivated_at = new Date();
      await manager.save(student);
      await this.auditLog(manager, 'DEACTIVATE_STUDENT', student);
      return { action: 'DEACTIVATED', message: 'Siswa dinonaktifkan. Seluruh riwayat ujian dan nilai tetap utuh.' };
    } else {
      // D-62: Siswa bersih 0 riwayat -> Hard Delete permanen
      await manager.remove(student);
      await this.auditLog(manager, 'HARD_DELETE_STUDENT', { id, student_id: student.student_id });
      return { action: 'DELETED', message: 'Siswa berhasil dihapus permanen dari master data.' };
    }
  });
  ```

### 3.2 Resolusi Konflik Sinkronisasi Jawaban Lintas Perangkat (F-01)

Sesuai evaluasi audit mendalam, sinkronisasi jawaban **dilarang bersandar pada**:
- `client_updated_at` (jam perangkat siswa tidak tepercaya / rentan *clock drift* dan *battery reset* `D-10`);
- `SystemClock.elapsedRealtime()` (hanya berlaku lokal pada satu mesin; tidak dapat dibandingkan antardua perangkat);
- Satu `client_seq` global (akan gagal saat siswa berganti perangkat karena counter di perangkat baru dimulai ulang dari 1);
- `device_id` murni sebagai penentu kebaruan jawaban.

#### Mekanisme Server-Authoritative Revision & Active Device Session Handshake
1. **Identitas Attempt & Perangkat:**
   - Sesi pengerjaan diikat pada `exam_attempts.id` dan dikendalikan oleh kolom `active_device_session_id` (UUID sesi perangkat aktif).
   - Setiap instalasi/sesi aplikasi Android menerbitkan `device_session_id` unik saat login verifikasi identitas (`POST /verify-identity`).
2. **Penyimpanan Lokal Saat Offline:**
   - Di Android Room SQLite, setiap jawaban menyimpan: `question_id`, `answer_value`, `base_revision` (nomor revisi server terakhir yang diketahui), `local_mutation_seq` (penghitung perubahan lokal di perangkat tersebut), dan `client_recorded_at` (hanya untuk log audit tampilan, bukan penentu urutan).
3. **Logika Validasi & Update Server:**
   - Di PostgreSQL, setiap butir jawaban pada tabel `answers` memiliki kolom `revision_number` (integer sekuensial yang dikelola server, dimulai dari 1 saat pertama kali dijawab).
   - Payload sinkronisasi dari klien:
     ```json
     {
       "device_session_id": "b1c2d3e4-0000-0000-0000-000000000002",
       "answers": [
         {
           "question_id": "q_uuid_01",
           "answer_value": "opt_2",
           "base_revision": 1,
           "local_mutation_seq": 1,
           "client_recorded_at": "2026-11-02T08:15:00.000Z"
         }
       ]
     }
     ```
   - Server mengeksekusi pemeriksaan transaksional:
     - Jika `device_session_id == active_device_session_id` DAN `base_revision == current_server_revision`:
       Update diterima. Nilai baru disimpan, `revision_number = current_server_revision + 1`, `received_at = NOW()`.
4. **Penanganan Kasus Siswa Berpindah Perangkat (Tablet A $\rightarrow$ Tablet B):**
   - **Skenario Kritis:** Siswa menjawab Q1 = "A" di Tablet A $\rightarrow$ tersinkron ke server (`revision_number = 1`, `active_device_session = Tablet A`).
   - Tablet A offline. Siswa mengubah jawaban Q1 = "B" di Tablet A (`base_revision = 1`, `local_seq = 2`). Karena offline, paket belum terkirim.
   - Tablet A mati/baterai habis. Siswa pindah ke Tablet B.
   - Siswa login di Tablet B dan memanggil `POST /attempts/{id}/resume`. Server mengalihkan `active_device_session_id = Tablet B`, menerbitkan token attempt baru, dan mengirimkan kondisi terkini server (Q1 = "A", `server_revision = 1`).
   - Di Tablet B, siswa memilih Q1 = "C" (`base_revision = 1`, `local_seq = 1`). Tablet B online dan melakukan sinkronisasi ke server.
   - Server memproses mutasi Tablet B: karena `device_session` cocok dengan sesi aktif dan `base_revision == 1`, server menerima Q1 = "C" dan menaikkan `revision_number` menjadi 2.
   - Beberapa saat kemudian, Tablet A menyala kembali dan WorkManager Tablet A mencoba mengirimkan jawaban Q1 = "B" yang tertunda saat offline:
     - Server memeriksa paket Tablet A: paket membawa `device_session = Tablet A` dan `base_revision = 1`.
     - Server mendeteksi bahwa: (a) sesi aktif pengerjaan attempt telah dialihkan ke Tablet B (`active_device_session != Tablet A`), dan (b) `revision_number` di server sudah 2 (lebih tinggi dari `base_revision` 1).
     - **Hasil:** Server **MENOLAK** mutasi tertunda dari Tablet A (`409 STALE_DEVICE_MUTATION`) dan mencatat peristiwa ini ke `security_events` (`CONCURRENT_SYNC_CONFLICT_RESOLVED`).
     - Jawaban Q1 = "C" dari Tablet B **tetap aman dan tidak tertimpa** oleh jawaban lama Tablet A. Tidak ada penolakan pada Tablet B hanya karena counter lokalnya dimulai dari angka 1!

---

### 3.3 Transaksi Pengumpulan Lembar Ujian (`submitAttempt`)
Ketika siswa menyelesaikan ujian atau paket submit tiba di server:
1. Kunci baris attempt menggunakan `SELECT ... FOR UPDATE` untuk mencegah *double submit race condition*.
2. Periksa apakah status saat ini masih `IN_PROGRESS`. Jika sudah `SUBMITTED`, kembalikan respons sukses idempotent sebelumnya tanpa scoring ulang.
3. Evaluasi status `arrival_status`: jika waktu server > jam penutupan akses, tandai `arrival_status = 'LATE'` (`D-33`, `D-63`).
4. Lakukan penilaian otomatis untuk butir pilihan ganda, benar/salah, dan isian singkat normalisasi multi-kunci (`D-64`). Simpan skor total ke `provisional_score` (`D-54`).
5. Perbarui status attempt menjadi `state = 'SUBMITTED'`, catat `submitted_at` dan `received_at`.
6. Simpan seluruh mutasi dalam satu transaksi database atomik (`COMMIT`).

---

### 3.4 Rancangan Skema Persistensi Idempotency Key (F-03)

Untuk menjamin keandalan pengulangan request (*retries*) pasca-gangguan jaringan atau server restart, sistem mengusulkan tabel persistensi idempotensi logged PostgreSQL:

```sql
-- Usulan Tabel Persistensi Idempotency Key (Logged Table)
CREATE TABLE idempotency_keys (
    key UUID PRIMARY KEY,
    scope VARCHAR(50) NOT NULL, -- 'SUBMIT_ATTEMPT' | 'AUTOSAVE_ANSWERS'
    attempt_id UUID NOT NULL REFERENCES exam_attempts(id) ON DELETE CASCADE,
    request_hash VARCHAR(64) NOT NULL, -- SHA-256 dari request body
    status VARCHAR(20) NOT NULL DEFAULT 'PROCESSING', -- 'PROCESSING', 'COMPLETED', 'FAILED'
    response_code SMALLINT,
    response_body JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE UNIQUE INDEX uq_idempotency_scope_attempt ON idempotency_keys (attempt_id, scope, key);
CREATE INDEX idx_idempotency_cleanup ON idempotency_keys (expires_at);
```

#### Aturan Perilaku Idempotensi:
1. **Ruang Lingkup Kunci (*Scope*):** Kunci idempotensi terikat pada tuple `(attempt_id, scope, key)` untuk mencegah tabrakan antarsiswa atau antar-endpoint.
2. **Deteksi *Payload Mismatch*:** Jika server menerima `Idempotency-Key` yang sudah ada, server membandingkan hash SHA-256 dari request body baru dengan `request_hash` yang tersimpan. Jika berbeda, server menolak dengan `422 Unprocessable Entity` (`IDEMPOTENCY_KEY_PAYLOAD_MISMATCH`).
3. **Penanganan Dua Request Bersamaan (*Concurrent In-Flight*):** Request pertama membuat baris dengan `status = 'PROCESSING'`. Request kedua yang tiba pada milidetik yang sama mendeteksi status `PROCESSING` dan ditahan oleh lock transaksional singkat atau dikembalikan respons `409 Conflict` dengan header `Retry-After: 1`.
4. **Ketahanan Server Crash (*Logged Table*):** Dilarang menggunakan *UNLOGGED TABLE* karena kunci idempotensi harus bertahan melewati server crash/restart listrik mati. Transaksi bisnis dan update record `idempotency_keys` disimpan dalam satu blok transaksi atomik (`BEGIN ... COMMIT`).
5. **Kebijakan Retensi & TTL:** Durasi masa berlaku kunci disesuaikan dengan **sisa jam operasional sekolah hari itu + buffer 2 jam (sekitar 8–12 jam)**, dan dibersihkan harian oleh scheduler otomatis. *(Catatan: Nilai pasti TTL dicatat sebagai rekomendasi teknis yang menunggu pengesahan pemilik proyek).*

---

### 3.5 Strategi Snapshot Butir Soal (`OQ-25`)
- Kolom `exam_questions.question_snapshot` bertipe `JSONB` menyimpan salinan beku butir soal (teks soal, opsi jawaban, gambar attachment, bobot, kunci jawaban).
- **Kapan Snapshot Diisi?**
  Ketika Admin membuka ujian untuk pertama kalinya (`ExamClassAccess.access_status` beralih ke `OPEN`), trigger/service secara otomatis menyalin kondisi terkini dari bank soal ke `question_snapshot`.
- **Manfaat Perlindungan:** Jika setelah ujian dibuka guru mengubah soal di bank soal, siswa yang sedang mengerjakan atau sudah selesai mengerjakan tidak akan mengalami inkonsistensi soal.

---

## 4. Indeks Performa untuk Target Pengujian 300 Siswa Serentak (VU)

```sql
-- 1. Indexing Pencarian Siswa & Verifikasi Identitas (D-58)
CREATE UNIQUE INDEX uq_students_sid ON students (student_id);
CREATE INDEX idx_students_verify ON students (class_group_id, student_id, is_active);
CREATE INDEX idx_students_name_search ON students (class_group_id, normalized_name);

-- 2. Indexing Evaluasi Akses Ujian 4 Variabel (D-46)
CREATE UNIQUE INDEX uq_exam_class ON exam_class_accesses (exam_id, class_group_id);
CREATE INDEX idx_exam_access_eval ON exam_class_accesses (exam_id, class_group_id, access_status);
CREATE INDEX idx_exam_access_scheduler ON exam_class_accesses (is_manual_override, access_status) 
  WHERE is_manual_override = FALSE AND access_status != 'COMPLETED';

-- 3. Indexing Sinkronisasi Jawaban & Autosave Idempoten (D-13, F-01)
CREATE UNIQUE INDEX uq_attempt_question ON answers (exam_attempt_id, question_id);
CREATE INDEX idx_answers_attempt ON answers (exam_attempt_id);
CREATE INDEX idx_answers_revision ON answers (exam_attempt_id, question_id, revision_number);

-- 4. Indexing Pengerjaan Siswa Aktif & Remedial
CREATE UNIQUE INDEX uq_attempt_student_exam_num ON exam_attempts (student_id, exam_id, attempt_number);
CREATE INDEX idx_attempts_active ON exam_attempts (student_id, exam_id, state);
CREATE INDEX idx_remedial_active ON remedial_grants (student_id, exam_id, status) 
  WHERE status = 'ACTIVE';

-- 5. Indexing Log Audit, Idempotensi, & Keamanan (F-03)
CREATE INDEX idx_audit_logs_entity ON audit_logs (entity_type, entity_id, created_at DESC);
CREATE INDEX idx_security_events_attempt ON security_events (exam_attempt_id, occurred_at DESC);
CREATE INDEX idx_idempotency_lookup ON idempotency_keys (attempt_id, scope, key);
```

---

## 5. Klasifikasi Status Ketetapan Model Data

| Unsur Skema | Status Ketetapan | Dasar Hukum Keputusan |
|---|:---:|---|
| Total 17 Entitas Basis Data Utama | **DISETUJUI RESMI** | `PROJECT_BASELINE.md` §17 + `D-37`, `D-39`, `D-61` |
| Kolom `students.student_id` (SATU ID Permanen Unik) | **DISETUJUI RESMI** | `D-58` |
| Foreign Key `ON DELETE RESTRICT` pada `students` | **DISETUJUI RESMI** | `D-62` |
| Kolom `arrival_status = 'LATE'` pada attempts & answers | **DISETUJUI RESMI** | `D-33`, `D-63` |
| Kolom `provisional_score` terpisah dari `final_score` | **DISETUJUI RESMI** | `D-50`, `D-54` |
| Kolom `questions.alt_keys JSONB` (Multi-Kunci Normalisasi) | **DISETUJUI RESMI** | `D-64` |
| Kolom `is_manual_override` & `manual_override_status` | **DISETUJUI RESMI** | `D-59` |
| Mekanisme Server-Authoritative Revision (`answers.revision_number`) | *REKOMENDASI PEMANTAPAN* | Penyelesaian Celah F-01 (Laporan Audit 2026-11-02) |
| Usulan Tabel Terbuka `idempotency_keys` (Logged Table) | *REKOMENDASI TEKNIS* | Penyelesaian Celah F-03 (Menunggu Persetujuan TTL) |
| Kolom `question_snapshot JSONB` pada `exam_questions` | *REKOMENDASI TEKNIS* | Terbuka pada `OQ-25` (perlu konfirmasi pemilik) |
| Struktur skema indexing komposit performa | *REKOMENDASI TEKNIS* | Dirancang untuk tolak ukur pengujian 300 VU |
| Struktur skema indexing komposit performa | *REKOMENDASI TEKNIS* | Dirancang untuk tolak ukur pengujian 300 VU |
