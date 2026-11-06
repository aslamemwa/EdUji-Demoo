-- ============================================================================
-- EDUJI — SKEMA BASIS DATA UTAMA (POSTGRESQL 16 ENTERPRISE DDL)
-- Dokumen Acuan: 11_STANDAR_TEKNIS_DAN_DOKUMENTASI.md & 06_INFRASTRUKTUR_DATABASE_DAN_PENYIMPANAN.md
-- Kepatuhan: Canonical Glossary, D-57, D-58, D-61, D-62, D-63, D-64, D-69, D-70
-- Status: Substage ST5-00 (DDL 18 Tabel Relasional Kanonis)
-- ============================================================================

-- Ekstensi UUID bawaan PostgreSQL 16
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. PROFIL SEKOLAH (SINGLETON TABLE — D-61)
-- ============================================================================
CREATE TABLE IF NOT EXISTS school_profile (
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
-- 2. AKUN PENGGUNA STAF (ADMIN & GURU — D-57, D-67, D-68)
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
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

-- Relasi foreign key self-reference untuk school_profile(updated_by)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_school_profile_user'
    ) THEN
        ALTER TABLE school_profile
            ADD CONSTRAINT fk_school_profile_user
            FOREIGN KEY (updated_by) REFERENCES users(id)
            ON DELETE SET NULL;
    END IF;
END $$;

-- ============================================================================
-- 3. KELOMPOK KELAS (CLASS GROUPS — D-70)
-- 8 Rombel Baku SDIT Al-Farih (3A, 3B, 4A, 4B, 5A, 5B, 6A, 6B)
-- ============================================================================
CREATE TABLE IF NOT EXISTS class_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(20) NOT NULL,
    grade_level SMALLINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_class_groups_name UNIQUE (name),
    CONSTRAINT chk_class_groups_grade CHECK (grade_level BETWEEN 1 AND 6)
);

-- ============================================================================
-- 4. ROSTER SISWA (STUDENTS — D-58, D-62)
-- Siswa tanpa akun mandiri. Memiliki SATU ID permanen (student_id VARCHAR(50)).
-- ============================================================================
CREATE TABLE IF NOT EXISTS students (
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
-- ============================================================================
CREATE TABLE IF NOT EXISTS subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_subjects_name UNIQUE (name)
);

-- ============================================================================
-- 6. BANK BUTIR SOAL (QUESTIONS — D-64, D-72)
-- 4 Tipe Soal: MULTIPLE_CHOICE, TRUE_FALSE, SHORT_ANSWER, ESSAY
-- ============================================================================
CREATE TABLE IF NOT EXISTS questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL,
    question_type VARCHAR(30) NOT NULL,
    content TEXT NOT NULL,
    weight DECIMAL(5,2) NOT NULL DEFAULT 1.00,
    answer_key TEXT NULL,
    alt_keys JSONB NOT NULL DEFAULT '[]'::jsonb,
    attachment_ref VARCHAR(255) NULL,
    attachment_size_bytes BIGINT NULL,
    created_by UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_questions_subject 
        FOREIGN KEY (subject_id) REFERENCES subjects(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_questions_creator 
        FOREIGN KEY (created_by) REFERENCES users(id) 
        ON DELETE RESTRICT,
    CONSTRAINT chk_questions_type 
        CHECK (question_type IN ('MULTIPLE_CHOICE', 'TRUE_FALSE', 'SHORT_ANSWER', 'ESSAY')),
    CONSTRAINT chk_questions_weight 
        CHECK (weight > 0)
);

-- ============================================================================
-- 7. PILIHAN BUTIR SOAL (QUESTION OPTIONS — PG & BS)
-- ============================================================================
CREATE TABLE IF NOT EXISTS question_options (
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
-- 8. PAKET WADAH UJIAN (EXAMS — D-40, D-53)
-- Menyimpan konfigurasi paket soal, durasi, dan siklus hidup ujian
-- ============================================================================
CREATE TABLE IF NOT EXISTS exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    subject_id UUID NOT NULL,
    created_by UUID NOT NULL,
    duration_minutes INT NOT NULL DEFAULT 60,
    late_tolerance_minutes INT NOT NULL DEFAULT 15,
    settings JSONB NOT NULL DEFAULT '{"shuffleQ": false, "shuffleOpt": false}'::jsonb,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_exams_subject 
        FOREIGN KEY (subject_id) REFERENCES subjects(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_exams_creator 
        FOREIGN KEY (created_by) REFERENCES users(id) 
        ON DELETE RESTRICT,
    CONSTRAINT chk_exams_status 
        CHECK (status IN ('DRAFT', 'PUBLISHED', 'ACTIVE', 'CLOSED'))
);

-- ============================================================================
-- 9. RELASI BUTIR SOAL KE PAKET UJIAN (EXAM QUESTIONS)
-- ============================================================================
CREATE TABLE IF NOT EXISTS exam_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL,
    question_id UUID NOT NULL,
    display_order SMALLINT NOT NULL DEFAULT 1,
    weight_override DECIMAL(5,2) NULL,
    question_snapshot JSONB NOT NULL,
    CONSTRAINT fk_exam_questions_exam 
        FOREIGN KEY (exam_id) REFERENCES exams(id) 
        ON DELETE CASCADE,
    CONSTRAINT fk_exam_questions_question 
        FOREIGN KEY (question_id) REFERENCES questions(id) 
        ON DELETE RESTRICT,
    CONSTRAINT uq_exam_questions_pair 
        UNIQUE (exam_id, question_id),
    CONSTRAINT uq_exam_questions_order 
        UNIQUE (exam_id, display_order)
);

-- ============================================================================
-- 10. STATUS OPERASIONAL UJIAN PER ROMBEL (EXAM CLASS ACCESSES — D-39, D-59)
-- Status: NOT_OPEN, OPEN, ACCESS_CLOSED, COMPLETED
-- ============================================================================
CREATE TABLE IF NOT EXISTS exam_class_accesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL,
    class_group_id UUID NOT NULL,
    access_status VARCHAR(20) NOT NULL DEFAULT 'NOT_OPEN',
    auto_open_at TIMESTAMPTZ NULL,
    auto_close_at TIMESTAMPTZ NULL,
    is_manual_override BOOLEAN NOT NULL DEFAULT FALSE,
    manual_override_status VARCHAR(20) NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_exam_access_exam 
        FOREIGN KEY (exam_id) REFERENCES exams(id) 
        ON DELETE CASCADE,
    CONSTRAINT fk_exam_access_class 
        FOREIGN KEY (class_group_id) REFERENCES class_groups(id) 
        ON DELETE RESTRICT,
    CONSTRAINT uq_exam_access_class_pair 
        UNIQUE (exam_id, class_group_id),
    CONSTRAINT chk_exam_access_status 
        CHECK (access_status IN ('NOT_OPEN', 'OPEN', 'ACCESS_CLOSED', 'COMPLETED')),
    CONSTRAINT chk_exam_access_manual_status 
        CHECK (manual_override_status IS NULL OR manual_override_status IN ('LOCKED_CLOSED', 'FORCE_OPEN'))
);

-- ============================================================================
-- 11. SESI OPERASIONAL SEKOLAH (OPERATIONAL SESSIONS — SINGLETON — D-28, D-69)
-- ============================================================================
CREATE TABLE IF NOT EXISTS operational_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lock_time TIME NOT NULL DEFAULT '16:00:00',
    is_manually_closed BOOLEAN NOT NULL DEFAULT FALSE,
    is_singleton BOOLEAN NOT NULL DEFAULT TRUE,
    updated_by UUID NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_operational_sessions_singleton CHECK (is_singleton = TRUE),
    CONSTRAINT uq_operational_sessions_singleton UNIQUE (is_singleton),
    CONSTRAINT fk_operational_sessions_user FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================================================
-- 12. IZIN PERCOBAAN REMEDIAL (REMEDIAL GRANTS — D-42)
-- 1 Izin berlaku untuk 1 siswa, 1 ujian, dan 1 percobaan tambahan (attempt >= 2)
-- ============================================================================
CREATE TABLE IF NOT EXISTS remedial_grants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL,
    exam_id UUID NOT NULL,
    allowed_attempt_number SMALLINT NOT NULL DEFAULT 2,
    granted_by UUID NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    expiry_mode VARCHAR(30) NOT NULL DEFAULT 'END_OF_DAY',
    valid_until TIMESTAMPTZ NOT NULL,
    allows_outside_operational_hours BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_remedial_student 
        FOREIGN KEY (student_id) REFERENCES students(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_remedial_exam 
        FOREIGN KEY (exam_id) REFERENCES exams(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_remedial_granter 
        FOREIGN KEY (granted_by) REFERENCES users(id) 
        ON DELETE RESTRICT,
    CONSTRAINT chk_remedial_attempt_number 
        CHECK (allowed_attempt_number >= 2),
    CONSTRAINT chk_remedial_status 
        CHECK (status IN ('ACTIVE', 'USED', 'REVOKED', 'EXPIRED')),
    CONSTRAINT uq_remedial_scope 
        UNIQUE (student_id, exam_id, allowed_attempt_number)
);

-- ============================================================================
-- 13. LEMBAR PENGERJAAN SISWA (EXAM ATTEMPTS — D-50, D-63)
-- ============================================================================
CREATE TABLE IF NOT EXISTS exam_attempts (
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
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    submitted_at TIMESTAMPTZ NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_attempts_exam 
        FOREIGN KEY (exam_id) REFERENCES exams(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_attempts_student_class 
        FOREIGN KEY (student_id, class_group_id) REFERENCES students(id, class_group_id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_attempts_remedial 
        FOREIGN KEY (remedial_grant_id) REFERENCES remedial_grants(id) 
        ON DELETE SET NULL,
    CONSTRAINT uq_attempts_student_exam_attempt 
        UNIQUE (student_id, exam_id, attempt_number),
    CONSTRAINT chk_attempts_state 
        CHECK (state IN ('IN_PROGRESS', 'SUBMITTED')),
    CONSTRAINT chk_attempts_arrival_status 
        CHECK (arrival_status IN ('ON_TIME', 'LATE')),
    CONSTRAINT chk_attempts_grading_state 
        CHECK (grading_state IN ('UNGRADED', 'NEEDS_REVIEW', 'FULLY_GRADED'))
);

-- ============================================================================
-- 14. LEMBAR JAWABAN BUTIR SISWA (ANSWERS — D-13, D-63)
-- Mendukung revisi, penilaian otomatis, dan penilaian manual guru
-- ============================================================================
CREATE TABLE IF NOT EXISTS answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_attempt_id UUID NOT NULL,
    exam_id UUID NOT NULL,
    question_id UUID NOT NULL,
    answer_value TEXT NULL,
    revision_number INT NOT NULL DEFAULT 1,
    arrival_status VARCHAR(20) NOT NULL DEFAULT 'ON_TIME',
    auto_score DECIMAL(5,2) NULL,
    final_score DECIMAL(5,2) NULL,
    review_state VARCHAR(20) NOT NULL DEFAULT 'NEEDS_REVIEW',
    teacher_notes TEXT NULL,
    graded_by UUID NULL,
    client_recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_answers_attempt 
        FOREIGN KEY (exam_attempt_id) REFERENCES exam_attempts(id) 
        ON DELETE CASCADE,
    CONSTRAINT fk_answers_exam_question 
        FOREIGN KEY (exam_id, question_id) REFERENCES exam_questions(exam_id, question_id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_answers_question 
        FOREIGN KEY (question_id) REFERENCES questions(id) 
        ON DELETE RESTRICT,
    CONSTRAINT fk_answers_grader 
        FOREIGN KEY (graded_by) REFERENCES users(id) 
        ON DELETE SET NULL,
    CONSTRAINT uq_answers_attempt_question 
        UNIQUE (exam_attempt_id, question_id),
    CONSTRAINT chk_answers_arrival_status 
        CHECK (arrival_status IN ('ON_TIME', 'LATE')),
    CONSTRAINT chk_answers_review_state 
        CHECK (review_state IN ('NEEDS_REVIEW', 'AUTO_GRADED', 'REVIEWED'))
);

-- ============================================================================
-- 15. JEJAK AUDIT FORENSIK (AUDIT LOGS — APPEND-ONLY TABLE — W21)
-- ============================================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NULL,
    payload_before JSONB NULL,
    payload_after JSONB NULL,
    ip_address VARCHAR(45) NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_audit_logs_actor 
        FOREIGN KEY (actor_user_id) REFERENCES users(id) 
        ON DELETE SET NULL
);

-- ============================================================================
-- 16. ANOMALI PERISTIWA KEAMANAN (SECURITY EVENTS — D-22, OQ-17 — W21)
-- ============================================================================
CREATE TABLE IF NOT EXISTS security_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_attempt_id UUID NULL,
    student_id UUID NULL,
    event_type VARCHAR(50) NOT NULL,
    detail TEXT NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_security_events_attempt 
        FOREIGN KEY (exam_attempt_id) REFERENCES exam_attempts(id) 
        ON DELETE SET NULL,
    CONSTRAINT fk_security_events_student 
        FOREIGN KEY (student_id) REFERENCES students(id) 
        ON DELETE SET NULL
);

-- ============================================================================
-- 17. NOTIFIKASI PENGGUNA STAF (NOTIFICATIONS — W22)
-- ============================================================================
CREATE TABLE IF NOT EXISTS notifications (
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
-- 18. PERSISTENSI IDEMPOTENSI (IDEMPOTENCY KEYS — LOGGED TABLE)
-- Menjamin transmisi jaringan tahan crash dan bebas duplikasi data (F-03)
-- ============================================================================
CREATE TABLE IF NOT EXISTS idempotency_keys (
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
-- INDEKS PERFORMA & OPTIMASI KONKURENSI TINGGI (300 SISWA SERENTAK — 300 VU)
-- Memastikan kueri kritis selesai dalam rentang waktu < 0.005 detik
-- ============================================================================

-- 1. Indexing Pencarian Siswa & Verifikasi Identitas (D-58)
CREATE INDEX IF NOT EXISTS idx_students_verify ON students (class_group_id, student_id, is_active);
CREATE INDEX IF NOT EXISTS idx_students_search ON students (class_group_id, normalized_name);

-- 2. Indexing Bank Soal & Paket Ujian
CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions (subject_id);
CREATE INDEX IF NOT EXISTS idx_questions_created_by ON questions (created_by);
CREATE INDEX IF NOT EXISTS idx_question_options_question ON question_options (question_id);
CREATE INDEX IF NOT EXISTS idx_exams_subject ON exams (subject_id);
CREATE INDEX IF NOT EXISTS idx_exams_created_by ON exams (created_by);
CREATE INDEX IF NOT EXISTS idx_exam_questions_question ON exam_questions (question_id);

-- 3. Indexing Kontrol Akses Ujian Per Kelas (D-39, D-46)
CREATE INDEX IF NOT EXISTS idx_exam_class_accesses_class ON exam_class_accesses (class_group_id);
CREATE INDEX IF NOT EXISTS idx_exam_access_eval ON exam_class_accesses (exam_id, class_group_id, access_status);
CREATE INDEX IF NOT EXISTS idx_exam_access_scheduler ON exam_class_accesses (auto_open_at, auto_close_at) 
    WHERE is_manual_override = FALSE AND access_status != 'COMPLETED';

-- 4. Indexing Pengerjaan Siswa, Sesi Aktif, & Remedial
CREATE INDEX IF NOT EXISTS idx_exam_attempts_student_class ON exam_attempts (student_id, class_group_id);
CREATE INDEX IF NOT EXISTS idx_exam_attempts_exam_class ON exam_attempts (exam_id, class_group_id);
CREATE INDEX IF NOT EXISTS idx_exam_attempts_remedial_scope ON exam_attempts (remedial_grant_id, student_id, exam_id, attempt_number) 
    WHERE remedial_grant_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_attempts_active ON exam_attempts (student_id, exam_id, state);
CREATE INDEX IF NOT EXISTS idx_remedial_grants_student ON remedial_grants (student_id);
CREATE INDEX IF NOT EXISTS idx_remedial_grants_exam ON remedial_grants (exam_id);
CREATE INDEX IF NOT EXISTS idx_remedial_active ON remedial_grants (student_id, exam_id, status) 
    WHERE status = 'ACTIVE';

-- 5. Composite Indexing Anti-Lag: (exam_id, student_id, question_id) & Autosave
CREATE INDEX IF NOT EXISTS idx_answers_attempt ON answers (exam_attempt_id);
CREATE INDEX IF NOT EXISTS idx_answers_exam_question ON answers (exam_id, question_id);
CREATE INDEX IF NOT EXISTS idx_answers_question ON answers (question_id);
CREATE INDEX IF NOT EXISTS idx_answers_revision ON answers (exam_attempt_id, question_id, revision_number);

-- 6. Indexing Audit Forensik & Idempotensi
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs (entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_events_attempt ON security_events (exam_attempt_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_events_student ON security_events (student_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications (recipient_user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_idempotency_key_lookup ON idempotency_keys (key);
CREATE INDEX IF NOT EXISTS idx_idempotency_cleanup ON idempotency_keys (expires_at);
