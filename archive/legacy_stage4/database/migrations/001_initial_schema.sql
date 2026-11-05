-- ============================================================================
-- EDUJI — SKEMA BASIS DATA UTAMA (POSTGRESQL 16 DDL) — REVISI AUDIT ST4-01
-- Dokumen Acuan: DATA_MODEL.md (Revisi Stage 4.0), PROJECT_BASELINE.md §17
-- Keputusan Disetujui: D-01 s.d. D-64 (DECISION_LOG.md)
-- Paket Pekerjaan: ST4-01 (Database Schema Initialization & Integrity Refinement)
-- Tanggal Revisi: 2026-11-02
-- ============================================================================

-- Catatan Arsitektur UUID:
-- PostgreSQL 16 telah menyertakan fungsi gen_random_uuid() secara bawaan pada core engine.
-- Ekstensi eksternal seperti "uuid-ossp" tidak diperlukan lagi, menjaga portabilitas zero-rebuild (D-57).

-- ============================================================================
-- 1. PROFIL SEKOLAH (SINGLETON TABLE)
-- Memisahkan profil sekolah dari nama aplikasi EdUji (D-61, D-55, OQ-13)
-- Catatan Integritas: Constraint menjamin MAKSIMAL satu baris. Keberadaan baris
-- awal dijamin melalui data seeder/migration awal (ST4-03).
-- ============================================================================
CREATE TABLE school_profile (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_name VARCHAR(150) NOT NULL DEFAULT 'SDIT Al-Farih',
    timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Makassar',
    logo_path VARCHAR(255) NULL,
    is_singleton BOOLEAN NOT NULL DEFAULT TRUE,
    updated_by UUID NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_school_profile_singleton CHECK (is_singleton = TRUE),
    CONSTRAINT uq_school_profile_singleton UNIQUE (is_singleton)
);

-- ============================================================================
-- 2. AKUN PENGGUNA (ADMIN DAN GURU)
-- Siswa BUKAN pengguna di tabel ini (D-58, Baseline §3)
-- ============================================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
    token_version INT NOT NULL DEFAULT 1,
    last_login_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_username UNIQUE (username),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT chk_users_role CHECK (role IN ('ADMIN', 'TEACHER'))
);

-- Foreign key self-reference untuk school_profile(updated_by) setelah users dibuat
ALTER TABLE school_profile
    ADD CONSTRAINT fk_school_profile_user
    FOREIGN KEY (updated_by) REFERENCES users(id)
    ON DELETE SET NULL;

-- ============================================================================
-- 3. KELOMPOK KELAS (CLASS GROUPS)
-- Kelas 3A, 3B, 4A, 4B, 5A, 5B, 6A, 6B (Baseline §4, D-51)
-- ============================================================================
CREATE TABLE class_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(20) NOT NULL,
    grade_level SMALLINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_class_groups_name UNIQUE (name),
    CONSTRAINT chk_class_groups_grade CHECK (grade_level BETWEEN 1 AND 6)
);

-- ============================================================================
-- 4. ROSTER SISWA (STUDENTS)
-- Siswa tanpa akun mandiri. Memiliki SATU ID permanen unik (D-58).
-- Penghapusan bersyarat D-62: Soft delete jika ada riwayat.
-- Integritas Kelas: UNIQUE komposit (id, class_group_id) untuk mengikat attempt.
-- ============================================================================
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id VARCHAR(50) NOT NULL,
    class_group_id UUID NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    normalized_name VARCHAR(100) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    deactivated_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_students_student_id UNIQUE (student_id),
    CONSTRAINT uq_students_id_class_group UNIQUE (id, class_group_id),
    CONSTRAINT fk_students_class_group 
        FOREIGN KEY (class_group_id) REFERENCES class_groups(id) 
        ON DELETE RESTRICT
);

-- ============================================================================
-- 5. MATA PELAJARAN (SUBJECTS)
-- Matematika, IPA, PAI, dll. (Baseline §15)
-- ============================================================================
CREATE TABLE subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_subjects_name UNIQUE (name)
);

-- ============================================================================
-- 6. BANK SOAL (QUESTIONS)
-- Soal dibuat oleh Guru / Admin. Multi-kunci jawaban singkat D-64.
-- ============================================================================
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL,
    question_type VARCHAR(30) NOT NULL,
    content TEXT NOT NULL,
    weight DECIMAL(5,2) NOT NULL DEFAULT 1.00,
    answer_key TEXT NULL,
    alt_keys JSONB NOT NULL DEFAULT '[]'::jsonb,
    attachment_ref VARCHAR(255) NULL,
    attachment_sha256 VARCHAR(64) NULL,
    attachment_size_bytes BIGINT NULL,
    created_by UUID NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_questions_subject 
        FOREIGN KEY (subject_id) REFERENCES subjects(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_questions_created_by 
        FOREIGN KEY (created_by) REFERENCES users(id) 
        ON DELETE RESTRICT,
    CONSTRAINT chk_questions_type 
        CHECK (question_type IN ('MULTIPLE_CHOICE', 'TRUE_FALSE', 'SHORT_ANSWER', 'ESSAY')),
    CONSTRAINT chk_questions_weight 
        CHECK (weight >= 0)
);

-- ============================================================================
-- 7. PILIHAN JAWABAN SOAL (QUESTION OPTIONS)
-- Untuk butir Pilihan Ganda & Benar/Salah (Baseline §15)
-- ============================================================================
CREATE TABLE question_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL,
    option_label VARCHAR(10) NOT NULL,
    content TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    display_order SMALLINT NOT NULL DEFAULT 1,
    CONSTRAINT fk_question_options_question 
        FOREIGN KEY (question_id) REFERENCES questions(id) 
        ON DELETE CASCADE,
    CONSTRAINT uq_question_options_label 
        UNIQUE (question_id, option_label)
);

-- ============================================================================
-- 8. WADAH UJIAN (EXAMS)
-- Metadata dan konfigurasi ujian. Dibuat oleh Guru (D-40, D-53).
-- ============================================================================
CREATE TABLE exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    subject_id UUID NOT NULL,
    created_by UUID NOT NULL,
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_exams_subject 
        FOREIGN KEY (subject_id) REFERENCES subjects(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_exams_created_by 
        FOREIGN KEY (created_by) REFERENCES users(id) 
        ON DELETE RESTRICT
);

-- ============================================================================
-- 9. RELASI UJIAN DAN SOAL (EXAM QUESTIONS)
-- Memuat urutan soal, bobot override, dan salinan beku snapshot soal (OQ-25).
-- ============================================================================
CREATE TABLE exam_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL,
    question_id UUID NOT NULL,
    display_order SMALLINT NOT NULL DEFAULT 1,
    weight_override DECIMAL(5,2) NULL,
    question_snapshot JSONB NULL,
    CONSTRAINT fk_exam_questions_exam 
        FOREIGN KEY (exam_id) REFERENCES exams(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_exam_questions_question 
        FOREIGN KEY (question_id) REFERENCES questions(id) 
        ON DELETE RESTRICT,
    CONSTRAINT uq_exam_questions_exam_question 
        UNIQUE (exam_id, question_id),
    CONSTRAINT uq_exam_questions_display_order 
        UNIQUE (exam_id, display_order),
    CONSTRAINT chk_exam_questions_weight_override 
        CHECK (weight_override IS NULL OR weight_override >= 0)
);

-- ============================================================================
-- 10. KONTROL AKSES UJIAN PER KELAS (EXAM CLASS ACCESSES)
-- Pemegang status operasional utama (D-39, D-48).
-- Menjamin konsistensi status override manual Admin secara ketat (D-59).
-- ============================================================================
CREATE TABLE exam_class_accesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL,
    class_group_id UUID NOT NULL,
    access_status VARCHAR(20) NOT NULL DEFAULT 'NOT_OPEN',
    auto_open_at TIMESTAMPTZ NULL,
    auto_close_at TIMESTAMPTZ NULL,
    is_manual_override BOOLEAN NOT NULL DEFAULT FALSE,
    manual_override_status VARCHAR(20) NULL,
    opened_at TIMESTAMPTZ NULL,
    closed_at TIMESTAMPTZ NULL,
    completed_at TIMESTAMPTZ NULL,
    updated_by UUID NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_exam_class_accesses_exam 
        FOREIGN KEY (exam_id) REFERENCES exams(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_exam_class_accesses_class_group 
        FOREIGN KEY (class_group_id) REFERENCES class_groups(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_exam_class_accesses_updated_by 
        FOREIGN KEY (updated_by) REFERENCES users(id) 
        ON DELETE SET NULL,
    CONSTRAINT uq_exam_class_accesses_exam_class 
        UNIQUE (exam_id, class_group_id),
    CONSTRAINT chk_exam_class_accesses_status 
        CHECK (access_status IN ('NOT_OPEN', 'OPEN', 'ACCESS_CLOSED', 'COMPLETED')),
    CONSTRAINT chk_exam_class_accesses_schedule_order 
        CHECK (auto_close_at IS NULL OR auto_open_at IS NULL OR auto_close_at > auto_open_at),
    -- D-59: Menjaga konsistensi status override manual agar tidak bertentangan.
    -- Menggunakan IS NOT NULL eksplisit untuk mencegah evaluasi 3-valued logic (NULL) di PostgreSQL
    CONSTRAINT chk_exam_class_accesses_override_consistency 
        CHECK (
            (is_manual_override = FALSE AND manual_override_status IS NULL)
            OR
            (
                is_manual_override = TRUE
                AND manual_override_status IS NOT NULL
                AND manual_override_status IN ('LOCKED_CLOSED', 'FORCE_OPEN')
            )
        )
);

-- ============================================================================
-- 11. SESI OPERASIONAL GLOBAL (OPERATIONAL SESSIONS)
-- Penguncian global setelah jam sekolah dalam waktu lokal (D-28, D-43).
-- Catatan Integritas: Constraint menjamin MAKSIMAL satu baris. Keberadaan baris
-- awal dijamin melalui data seeder/migration awal (ST4-03).
-- ============================================================================
CREATE TABLE operational_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lock_time TIME NOT NULL DEFAULT '16:00:00',
    is_manually_closed BOOLEAN NOT NULL DEFAULT FALSE,
    is_singleton BOOLEAN NOT NULL DEFAULT TRUE,
    updated_by UUID NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_operational_sessions_singleton CHECK (is_singleton = TRUE),
    CONSTRAINT uq_operational_sessions_singleton UNIQUE (is_singleton),
    CONSTRAINT fk_operational_sessions_updated_by 
        FOREIGN KEY (updated_by) REFERENCES users(id) 
        ON DELETE SET NULL
);

-- ============================================================================
-- 12. IZIN REMEDIAL (REMEDIAL GRANTS)
-- 1 siswa, 1 ujian, 1 percobaan tambahan oleh Guru (D-42).
--
-- Catatan Validasi Status & Konsumsi Remedial (Tanggung Jawab Backend ST4-07):
-- Composite FK 4-tuple (remedial_grant_id, student_id, exam_id, attempt_number)
-- menjamin integritas kepemilikan dan relasi secara relasional.
-- Namun, siklus hidup operasional grant WAJIB ditegakkan secara atomik oleh backend:
-- 1. Verifikasi status = 'ACTIVE' dan masa berlaku eksplisit:
--    `valid_until IS NOT NULL AND valid_until >= NOW()` sesuai aturan D-42
--    (tidak boleh ada grant tanpa batas waktu / mencegah evaluasi NULL meloloskan grant).
-- 2. Kunci baris grant via SELECT ... FOR UPDATE untuk mencegah race condition.
-- 3. Pembuatan baris exam_attempts dan pembaruan grant status = 'USED' dieksekusi
--    dalam satu blok transaksi database ACID atomik (BEGIN ... COMMIT).
-- ============================================================================
CREATE TABLE remedial_grants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL,
    exam_id UUID NOT NULL,
    allowed_attempt_number SMALLINT NOT NULL,
    granted_by UUID NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    expiry_mode VARCHAR(30) NOT NULL,
    valid_until TIMESTAMPTZ NOT NULL,
    allows_outside_operational_hours BOOLEAN NOT NULL DEFAULT FALSE,
    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at TIMESTAMPTZ NULL,
    revoked_by UUID NULL,
    note TEXT NULL,
    CONSTRAINT fk_remedial_grants_student 
        FOREIGN KEY (student_id) REFERENCES students(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_remedial_grants_exam 
        FOREIGN KEY (exam_id) REFERENCES exams(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_remedial_grants_granted_by 
        FOREIGN KEY (granted_by) REFERENCES users(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_remedial_grants_revoked_by 
        FOREIGN KEY (revoked_by) REFERENCES users(id) 
        ON DELETE SET NULL,
    CONSTRAINT uq_remedial_grants_attempt 
        UNIQUE (student_id, exam_id, allowed_attempt_number),
    -- Komposit UNIQUE untuk mengikat integritas izin remedial pada exam_attempts
    CONSTRAINT uq_remedial_grants_attempt_scope 
        UNIQUE (id, student_id, exam_id, allowed_attempt_number),
    CONSTRAINT chk_remedial_grants_status 
        CHECK (status IN ('ACTIVE', 'USED', 'REVOKED', 'EXPIRED')),
    CONSTRAINT chk_remedial_grants_expiry_mode 
        CHECK (expiry_mode IN ('END_OF_SCHOOL_DAY', 'CUSTOM_DATETIME')),
    CONSTRAINT chk_remedial_grants_attempt_number 
        CHECK (allowed_attempt_number >= 2)
);

-- ============================================================================
-- 13. PERCOBAAN PENGERJAAN UJIAN (EXAM ATTEMPTS)
-- Lembar kerja siswa. Restrict penghapusan untuk melindungi riwayat nilai (D-50, D-62).
-- Penanganan keterlambatan LATE murni dinilai Guru (D-33, D-63).
--
-- Jaminan Integritas Kelas & Akses:
-- 1. fk_exam_attempts_student_class: Menjamin student_id dan class_group_id
--    selalu cocok dengan data penempatan aktual siswa di tabel students.
-- 2. fk_exam_attempts_exam_class: Menjamin kelas siswa memang memiliki hak
--    akses terhadap ujian tersebut di exam_class_accesses.
-- ============================================================================
CREATE TABLE exam_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL,
    student_id UUID NOT NULL,
    class_group_id UUID NOT NULL,
    remedial_grant_id UUID NULL,
    active_device_session_id UUID NULL,
    attempt_number SMALLINT NOT NULL DEFAULT 1,
    state VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS',
    arrival_status VARCHAR(20) NOT NULL DEFAULT 'ON_TIME',
    has_late_answers BOOLEAN NOT NULL DEFAULT FALSE,
    provisional_score DECIMAL(5,2) NULL,
    grading_state VARCHAR(20) NOT NULL DEFAULT 'UNGRADED',
    final_score DECIMAL(5,2) NULL,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ NULL,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    submitted_at TIMESTAMPTZ NULL,
    received_at TIMESTAMPTZ NULL,
    CONSTRAINT fk_exam_attempts_exam 
        FOREIGN KEY (exam_id) REFERENCES exams(id) 
        ON DELETE RESTRICT,
    -- Composite FK: Mengikat izin remedial secara mutlak ke siswa, ujian, dan nomor attempt yang tepat (D-42)
    CONSTRAINT fk_exam_attempts_remedial_grant_scope 
        FOREIGN KEY (remedial_grant_id, student_id, exam_id, attempt_number) 
        REFERENCES remedial_grants(id, student_id, exam_id, allowed_attempt_number) 
        ON DELETE RESTRICT,
    -- Aturan Bisnis D-42: Attempt 1 dilarang pakai grant; attempt 2+ wajib menyertakan grant sah
    CONSTRAINT chk_exam_attempts_remedial_grant_logic 
        CHECK (
            (attempt_number = 1 AND remedial_grant_id IS NULL)
            OR
            (attempt_number >= 2 AND remedial_grant_id IS NOT NULL)
        ),
    -- Composite FK: Menjamin siswa dan kelas konsisten dengan roster students
    CONSTRAINT fk_exam_attempts_student_class 
        FOREIGN KEY (student_id, class_group_id) 
        REFERENCES students(id, class_group_id) 
        ON DELETE RESTRICT,
    -- Composite FK: Menjamin kelas siswa terdaftar pada akses ujian
    CONSTRAINT fk_exam_attempts_exam_class 
        FOREIGN KEY (exam_id, class_group_id) 
        REFERENCES exam_class_accesses(exam_id, class_group_id) 
        ON DELETE RESTRICT,
    CONSTRAINT uq_exam_attempts_student_exam_attempt 
        UNIQUE (student_id, exam_id, attempt_number),
    -- Komposit UNIQUE untuk mengikat integritas jawaban soal ujian pada answers
    CONSTRAINT uq_exam_attempts_id_exam 
        UNIQUE (id, exam_id),
    CONSTRAINT chk_exam_attempts_attempt_number 
        CHECK (attempt_number >= 1),
    CONSTRAINT chk_exam_attempts_state 
        CHECK (state IN ('IN_PROGRESS', 'SUBMITTED')),
    CONSTRAINT chk_exam_attempts_arrival_status 
        CHECK (arrival_status IN ('ON_TIME', 'LATE')),
    CONSTRAINT chk_exam_attempts_grading_state 
        CHECK (grading_state IN ('UNGRADED', 'NEEDS_REVIEW', 'FULLY_GRADED')),
    CONSTRAINT chk_exam_attempts_provisional_score 
        CHECK (provisional_score IS NULL OR provisional_score >= 0),
    CONSTRAINT chk_exam_attempts_final_score 
        CHECK (final_score IS NULL OR final_score >= 0)
);

-- ============================================================================
-- 14. JAWABAN BUTIR SOAL (ANSWERS)
-- Tersimpan persisten. Revision number sekuensial server untuk multi-perangkat (F-01).
-- Restrict foreign key demi perlindungan nilai dan integritas audit (D-50, D-63).
--
-- Jaminan Integritas Soal Ujian:
-- 1. fk_answers_attempt_exam: Menjamin exam_id pada answers identik dengan exam_id
--    milik attempt yang bersangkutan.
-- 2. fk_answers_exam_question: Menjamin question_id benar-benar terdaftar pada
--    ujian tersebut di tabel exam_questions. Database menolak soal silang!
-- ============================================================================
CREATE TABLE answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_attempt_id UUID NOT NULL,
    exam_id UUID NOT NULL,
    question_id UUID NOT NULL,
    answer_value TEXT NULL,
    revision_number INTEGER NOT NULL DEFAULT 1,
    device_session_id UUID NULL,
    arrival_status VARCHAR(20) NOT NULL DEFAULT 'ON_TIME',
    auto_score DECIMAL(5,2) NULL,
    final_score DECIMAL(5,2) NULL,
    review_state VARCHAR(20) NOT NULL DEFAULT 'NEEDS_REVIEW',
    teacher_notes TEXT NULL,
    graded_by UUID NULL,
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    client_recorded_at TIMESTAMPTZ NULL,
    -- Composite FK: Mengikat attempt_id dan exam_id ke attempt pengerjaan
    CONSTRAINT fk_answers_attempt_exam 
        FOREIGN KEY (exam_attempt_id, exam_id) 
        REFERENCES exam_attempts(id, exam_id) 
        ON DELETE RESTRICT,
    -- Composite FK: Mengikat exam_id dan question_id ke daftar soal ujian resmi
    CONSTRAINT fk_answers_exam_question 
        FOREIGN KEY (exam_id, question_id) 
        REFERENCES exam_questions(exam_id, question_id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_answers_graded_by 
        FOREIGN KEY (graded_by) REFERENCES users(id) 
        ON DELETE SET NULL,
    CONSTRAINT uq_answers_attempt_question 
        UNIQUE (exam_attempt_id, question_id),
    CONSTRAINT chk_answers_revision_number 
        CHECK (revision_number >= 1),
    CONSTRAINT chk_answers_arrival_status 
        CHECK (arrival_status IN ('ON_TIME', 'LATE')),
    CONSTRAINT chk_answers_review_state 
        CHECK (review_state IN ('NEEDS_REVIEW', 'AUTO_GRADED', 'REVIEWED')),
    CONSTRAINT chk_answers_auto_score 
        CHECK (auto_score IS NULL OR auto_score >= 0),
    CONSTRAINT chk_answers_final_score 
        CHECK (final_score IS NULL OR final_score >= 0)
);

-- ============================================================================
-- 15. LOG AUDIT SISTEM (AUDIT LOGS)
-- Mencatat seluruh mutasi status & administratif (D-32, D-50, Baseline §15).
--
-- Catatan Integritas & Keamanan Append-Only (Persyaratan Wajib ST4-02 / ST4-10):
-- DDL mendefinisikan struktur tabel pencatatan mutasi. Proteksi fisik larangan
-- UPDATE dan DELETE BUKAN fitur DDL statis, dan TIDAK BISA dicapai hanya dengan
-- perintah REVOKE biasa jika backend menggunakan akun pemilik tabel (table owner
-- di PostgreSQL selalu memiliki hak bypass terhadap REVOKE pada tabel miliknya).
--
-- Persyaratan Arsitektur Keamanan Database (Diterapkan di ST4-02):
-- 1. Pemilik Skema / Migrasi: Role `eduji_db_owner` (mengeksekusi DDL & migration).
-- 2. Runtime Backend: Role `eduji_app_user` (digunakan NestJS saat aplikasi berjalan).
-- 3. `eduji_app_user` BUKAN pemilik tabel, BUKAN superuser, dan BUKAN anggota role owner.
-- 4. Hak akses runtime pada tabel ini dibatasi ketat:
--    GRANT SELECT, INSERT ON audit_logs TO eduji_app_user;
--    (Tanpa hak UPDATE, DELETE, atau TRUNCATE).
-- ============================================================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NULL,
    reason TEXT NULL,
    payload_before JSONB NULL,
    payload_after JSONB NULL,
    ip_address VARCHAR(45) NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_audit_logs_user 
        FOREIGN KEY (actor_user_id) REFERENCES users(id) 
        ON DELETE SET NULL
);

-- ============================================================================
-- 16. PERISTIWA KEAMANAN (SECURITY EVENTS)
-- Mencatat anomali, perpindahan aplikasi, dan konflik sinkronisasi (Baseline §15, F-01).
-- Integritas Forensik: student_id dan exam_attempt_id menggunakan ON DELETE RESTRICT
-- agar siswa atau sesi yang memiliki catatan pelanggaran tidak dapat dihapus sembarangan.
-- ============================================================================
CREATE TABLE security_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_attempt_id UUID NULL,
    student_id UUID NULL,
    event_type VARCHAR(50) NOT NULL,
    detail TEXT NULL,
    client_reported_at TIMESTAMPTZ NULL,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_security_events_exam_attempt 
        FOREIGN KEY (exam_attempt_id) REFERENCES exam_attempts(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_security_events_student 
        FOREIGN KEY (student_id) REFERENCES students(id) 
        ON DELETE RESTRICT
);

-- ============================================================================
-- 17. NOTIFIKASI SISTEM (NOTIFICATIONS)
-- Tersimpan di server dengan kunci idempotensi pembuatan (Baseline §15).
-- ============================================================================
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_user_id UUID NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    link_url VARCHAR(255) NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMPTZ NULL,
    event_key VARCHAR(100) NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_notifications_recipient 
        FOREIGN KEY (recipient_user_id) REFERENCES users(id) 
        ON DELETE CASCADE,
    CONSTRAINT uq_notifications_event_key 
        UNIQUE (event_key)
);

-- ============================================================================
-- 18. TABEL PERSISTENSI IDEMPOTENSI (IDEMPOTENCY KEYS — LOGGED TABLE)
-- Menjamin keandalan retry pasca gangguan jaringan atau crash restart (F-03).
-- Dilarang UNLOGGED TABLE agar tahan crash (DATA_MODEL §3.4).
--
-- Selaras dengan Scope DATA_MODEL.md §3.4:
-- Primary Key komposit (attempt_id, scope, key) secara alami mendefinisikan
-- keunikan scope pengerjaan tanpa redundansi indeks.
-- ============================================================================
CREATE TABLE idempotency_keys (
    key UUID NOT NULL,
    scope VARCHAR(50) NOT NULL,
    attempt_id UUID NOT NULL,
    request_hash VARCHAR(64) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PROCESSING',
    response_code SMALLINT NULL,
    response_body JSONB NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT pk_idempotency_keys PRIMARY KEY (attempt_id, scope, key),
    CONSTRAINT fk_idempotency_keys_attempt 
        FOREIGN KEY (attempt_id) REFERENCES exam_attempts(id) 
        ON DELETE CASCADE,
    CONSTRAINT chk_idempotency_keys_status 
        CHECK (status IN ('PROCESSING', 'COMPLETED', 'FAILED')),
    CONSTRAINT chk_idempotency_keys_scope 
        CHECK (scope IN ('SUBMIT_ATTEMPT', 'AUTOSAVE_ANSWERS'))
);

-- ============================================================================
-- INDEKS PERFORMA & OPTIMASI KUERI LENGKAP (TARGET BEBAN 300 SISWA — 300 VU)
-- Mengindeks Foreign Key yang aktif di-query dan kueri operasional krusial
-- ============================================================================

-- 1. Indexing Pencarian Siswa & Verifikasi Identitas (D-58)
CREATE INDEX idx_students_verify ON students (class_group_id, student_id, is_active);
CREATE INDEX idx_students_search ON students (class_group_id, normalized_name);

-- 2. Indexing Bank Soal & Wadah Ujian (Mata Pelajaran & Pembuat)
CREATE INDEX idx_questions_subject ON questions (subject_id);
CREATE INDEX idx_questions_created_by ON questions (created_by);
CREATE INDEX idx_question_options_question ON question_options (question_id);
CREATE INDEX idx_exams_subject ON exams (subject_id);
CREATE INDEX idx_exams_created_by ON exams (created_by);
CREATE INDEX idx_exam_questions_question ON exam_questions (question_id);

-- 3. Indexing Kontrol & Evaluasi Akses Ujian Per Kelas (D-39, D-46)
CREATE INDEX idx_exam_class_accesses_class ON exam_class_accesses (class_group_id);
CREATE INDEX idx_exam_access_eval ON exam_class_accesses (exam_id, class_group_id, access_status);
-- Indeks parsial penjadwal: Mengoptimasi pencarian baris aktif oleh worker scheduler
CREATE INDEX idx_exam_access_scheduler ON exam_class_accesses (auto_open_at, auto_close_at) 
    WHERE is_manual_override = FALSE AND access_status != 'COMPLETED';

-- 4. Indexing Pengerjaan Siswa, Sesi Aktif, & Remedial
-- Mengindeks FK komposit untuk integritas relasi dan join performa
CREATE INDEX idx_exam_attempts_student_class ON exam_attempts (student_id, class_group_id);
CREATE INDEX idx_exam_attempts_exam_class ON exam_attempts (exam_id, class_group_id);
CREATE INDEX idx_exam_attempts_remedial_scope ON exam_attempts (remedial_grant_id, student_id, exam_id, attempt_number) 
    WHERE remedial_grant_id IS NOT NULL;
CREATE INDEX idx_attempts_active ON exam_attempts (student_id, exam_id, state);
CREATE INDEX idx_remedial_grants_student ON remedial_grants (student_id);
CREATE INDEX idx_remedial_grants_exam ON remedial_grants (exam_id);
CREATE INDEX idx_remedial_active ON remedial_grants (student_id, exam_id, status) 
    WHERE status = 'ACTIVE';

-- 5. Indexing Sinkronisasi Jawaban & Autosave Idempoten (D-13, F-01)
-- Mengindeks FK komposit soal ujian dan optimasi sinkronisasi
CREATE INDEX idx_answers_attempt ON answers (exam_attempt_id);
CREATE INDEX idx_answers_exam_question ON answers (exam_id, question_id);
CREATE INDEX idx_answers_question ON answers (question_id);
CREATE INDEX idx_answers_revision ON answers (exam_attempt_id, question_id, revision_number);

-- 6. Indexing Log Audit, Idempotensi, & Keamanan (F-03)
CREATE INDEX idx_audit_logs_entity ON audit_logs (entity_type, entity_id, created_at DESC);
CREATE INDEX idx_security_events_attempt ON security_events (exam_attempt_id, occurred_at DESC);
CREATE INDEX idx_security_events_student ON security_events (student_id, occurred_at DESC);
CREATE INDEX idx_notifications_recipient ON notifications (recipient_user_id, is_read);
CREATE INDEX idx_idempotency_key_lookup ON idempotency_keys (key);
CREATE INDEX idx_idempotency_cleanup ON idempotency_keys (expires_at);


-- ============================================================================
-- ST4-03 MIGRATION ADDENDUM — APPEND-ONLY HARDENING FOR audit_logs (D-50)
-- On a fresh database, tables created by eduji_db_owner inherit its DEFAULT
-- PRIVILEGES (SELECT/INSERT/UPDATE/DELETE for eduji_app_user). Re-assert the
-- append-only rule here so the guarantee holds regardless of install order.
-- Guarded: does nothing if the runtime role does not exist yet.
-- ============================================================================
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'eduji_app_user') THEN
        REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs FROM eduji_app_user;
        GRANT SELECT, INSERT ON audit_logs TO eduji_app_user;
    END IF;
END $$;
