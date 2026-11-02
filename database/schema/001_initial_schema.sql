-- EdUji — ST4-01 initial relational schema
-- PostgreSQL 16
-- Source: docs/architecture/DATA_MODEL.md + approved decisions D-01..D-64.
-- This is a schema draft on a dedicated branch; it is NOT applied to any database.
--
-- Explicitly deferred (owner approval still required):
--   OQ-25: exam_questions.question_snapshot JSONB is intentionally NOT created yet.
--   OQ-33: idempotency expiry duration/cleanup schedule is NOT hard-coded.
--   OQ-07: login idle/absolute timeout policy is enforced in application config,
--          not encoded as an assumed database policy here.
--   OQ-20: RPO/RTO and load-test SLA are operational targets, not DDL constraints.
--   OQ-27: rate limiting is middleware/service policy, not a new core entity.
--
-- Core model: 17 relational entities. idempotency_keys is an auxiliary
-- infrastructure table described in DATA_MODEL.md, not counted as a core entity.

BEGIN;

CREATE TABLE school_profile (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_name VARCHAR(160) NOT NULL DEFAULT 'SDIT Al-Farih',
    timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Makassar',
    logo_path TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_school_profile_singleton ON school_profile ((TRUE));

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(80) NOT NULL,
    email VARCHAR(255),
    password_hash TEXT NOT NULL,
    full_name VARCHAR(160) NOT NULL,
    role VARCHAR(16) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_username UNIQUE (username),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT ck_users_role CHECK (role IN ('ADMIN', 'TEACHER'))
);

CREATE TABLE class_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(16) NOT NULL,
    grade_level SMALLINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_class_groups_name UNIQUE (name),
    CONSTRAINT ck_class_groups_grade CHECK (grade_level BETWEEN 1 AND 6)
);

CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id VARCHAR(50) NOT NULL,
    class_group_id UUID NOT NULL,
    full_name VARCHAR(160) NOT NULL,
    normalized_name VARCHAR(160) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    deactivated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_students_student_id UNIQUE (student_id),
    CONSTRAINT uq_students_id_class UNIQUE (id, class_group_id),
    CONSTRAINT fk_students_class FOREIGN KEY (class_group_id)
        REFERENCES class_groups(id) ON DELETE RESTRICT,
    CONSTRAINT ck_students_deactivation CHECK (
        (is_active = TRUE AND deactivated_at IS NULL)
        OR (is_active = FALSE AND deactivated_at IS NOT NULL)
    )
);

CREATE TABLE subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_subjects_name UNIQUE (name)
);

CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL,
    question_type VARCHAR(24) NOT NULL,
    content TEXT NOT NULL,
    weight NUMERIC(8,2) NOT NULL DEFAULT 1,
    answer_key TEXT,
    alt_keys JSONB NOT NULL DEFAULT '[]'::JSONB,
    attachment_ref TEXT,
    created_by UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_questions_subject FOREIGN KEY (subject_id)
        REFERENCES subjects(id) ON DELETE RESTRICT,
    CONSTRAINT fk_questions_creator FOREIGN KEY (created_by)
        REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT ck_questions_type CHECK (
        question_type IN ('MULTIPLE_CHOICE', 'TRUE_FALSE', 'SHORT_ANSWER', 'ESSAY')
    ),
    CONSTRAINT ck_questions_weight CHECK (weight >= 0),
    CONSTRAINT ck_questions_alt_keys_array CHECK (jsonb_typeof(alt_keys) = 'array')
);

CREATE TABLE question_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL,
    option_label VARCHAR(12) NOT NULL,
    content TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    display_order SMALLINT NOT NULL,
    CONSTRAINT fk_question_options_question FOREIGN KEY (question_id)
        REFERENCES questions(id) ON DELETE CASCADE,
    CONSTRAINT uq_question_options_label UNIQUE (question_id, option_label),
    CONSTRAINT uq_question_options_order UNIQUE (question_id, display_order),
    CONSTRAINT ck_question_options_order CHECK (display_order > 0)
);

CREATE TABLE exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    subject_id UUID NOT NULL,
    created_by UUID NOT NULL,
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_exams_subject FOREIGN KEY (subject_id)
        REFERENCES subjects(id) ON DELETE RESTRICT,
    CONSTRAINT fk_exams_creator FOREIGN KEY (created_by)
        REFERENCES users(id) ON DELETE RESTRICT
);

CREATE TABLE exam_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL,
    question_id UUID NOT NULL,
    display_order SMALLINT NOT NULL,
    weight_override NUMERIC(8,2),
    -- OQ-25 question_snapshot JSONB intentionally deferred pending owner approval.
    CONSTRAINT fk_exam_questions_exam FOREIGN KEY (exam_id)
        REFERENCES exams(id) ON DELETE CASCADE,
    CONSTRAINT fk_exam_questions_question FOREIGN KEY (question_id)
        REFERENCES questions(id) ON DELETE RESTRICT,
    CONSTRAINT uq_exam_questions_order UNIQUE (exam_id, display_order),
    CONSTRAINT uq_exam_questions_question UNIQUE (exam_id, question_id),
    CONSTRAINT ck_exam_questions_order CHECK (display_order > 0),
    CONSTRAINT ck_exam_questions_weight CHECK (weight_override IS NULL OR weight_override >= 0)
);

CREATE TABLE exam_class_accesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL,
    class_group_id UUID NOT NULL,
    access_status VARCHAR(20) NOT NULL DEFAULT 'NOT_OPEN',
    auto_open_at TIMESTAMPTZ,
    auto_close_at TIMESTAMPTZ,
    is_manual_override BOOLEAN NOT NULL DEFAULT FALSE,
    manual_override_status VARCHAR(20),
    opened_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    CONSTRAINT fk_exam_class_access_exam FOREIGN KEY (exam_id)
        REFERENCES exams(id) ON DELETE CASCADE,
    CONSTRAINT fk_exam_class_access_class FOREIGN KEY (class_group_id)
        REFERENCES class_groups(id) ON DELETE RESTRICT,
    CONSTRAINT uq_exam_class_access UNIQUE (exam_id, class_group_id),
    CONSTRAINT ck_exam_class_access_status CHECK (
        access_status IN ('NOT_OPEN', 'OPEN', 'ACCESS_CLOSED', 'COMPLETED')
    ),
    CONSTRAINT ck_exam_class_manual_status CHECK (
        manual_override_status IS NULL
        OR manual_override_status IN ('LOCKED_CLOSED', 'FORCE_OPEN')
    ),
    CONSTRAINT ck_exam_class_override_pair CHECK (
        (is_manual_override = FALSE AND manual_override_status IS NULL)
        OR (is_manual_override = TRUE AND manual_override_status IS NOT NULL)
    ),
    CONSTRAINT ck_exam_class_schedule CHECK (
        auto_open_at IS NULL OR auto_close_at IS NULL OR auto_close_at >= auto_open_at
    )
);

CREATE TABLE operational_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lock_time TIME NOT NULL,
    is_manually_closed BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_operational_sessions_singleton ON operational_sessions ((TRUE));

CREATE TABLE remedial_grants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL,
    exam_id UUID NOT NULL,
    allowed_attempt_number SMALLINT NOT NULL,
    granted_by UUID NOT NULL,
    status VARCHAR(12) NOT NULL DEFAULT 'ACTIVE',
    expiry_mode VARCHAR(24) NOT NULL,
    valid_until TIMESTAMPTZ,
    allows_outside_operational_hours BOOLEAN NOT NULL DEFAULT FALSE,
    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_remedial_student FOREIGN KEY (student_id)
        REFERENCES students(id) ON DELETE RESTRICT,
    CONSTRAINT fk_remedial_exam FOREIGN KEY (exam_id)
        REFERENCES exams(id) ON DELETE RESTRICT,
    CONSTRAINT fk_remedial_granted_by FOREIGN KEY (granted_by)
        REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT uq_remedial_student_exam_attempt UNIQUE
        (student_id, exam_id, allowed_attempt_number),
    CONSTRAINT uq_remedial_grant_identity UNIQUE (id, student_id, exam_id),
    CONSTRAINT ck_remedial_attempt_number CHECK (allowed_attempt_number >= 2),
    CONSTRAINT ck_remedial_status CHECK (status IN ('ACTIVE', 'USED', 'REVOKED', 'EXPIRED')),
    CONSTRAINT ck_remedial_expiry_mode CHECK (
        expiry_mode IN ('END_OF_SCHOOL_DAY', 'CUSTOM_DATETIME')
    ),
    CONSTRAINT ck_remedial_custom_expiry CHECK (
        expiry_mode <> 'CUSTOM_DATETIME' OR valid_until IS NOT NULL
    )
);

CREATE TABLE exam_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL,
    student_id UUID NOT NULL,
    class_group_id UUID NOT NULL,
    remedial_grant_id UUID,
    active_device_session_id UUID,
    attempt_number SMALLINT NOT NULL DEFAULT 1,
    state VARCHAR(16) NOT NULL DEFAULT 'IN_PROGRESS',
    arrival_status VARCHAR(8) NOT NULL DEFAULT 'ON_TIME',
    provisional_score NUMERIC(8,2),
    final_score NUMERIC(8,2),
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    submitted_at TIMESTAMPTZ,
    received_at TIMESTAMPTZ,
    CONSTRAINT fk_attempt_exam FOREIGN KEY (exam_id)
        REFERENCES exams(id) ON DELETE RESTRICT,
    CONSTRAINT fk_attempt_student_class FOREIGN KEY (student_id, class_group_id)
        REFERENCES students(id, class_group_id) ON DELETE RESTRICT,
    CONSTRAINT fk_attempt_remedial_grant_identity
        FOREIGN KEY (remedial_grant_id, student_id, exam_id)
        REFERENCES remedial_grants(id, student_id, exam_id) ON DELETE RESTRICT,
    CONSTRAINT uq_attempt_student_exam_number UNIQUE (student_id, exam_id, attempt_number),
    CONSTRAINT ck_attempt_number CHECK (attempt_number >= 1),
    CONSTRAINT ck_attempt_remedial_pair CHECK (
        (attempt_number = 1 AND remedial_grant_id IS NULL)
        OR (attempt_number >= 2 AND remedial_grant_id IS NOT NULL)
    ),
    CONSTRAINT ck_attempt_state CHECK (state IN ('IN_PROGRESS', 'SUBMITTED')),
    CONSTRAINT ck_attempt_arrival CHECK (arrival_status IN ('ON_TIME', 'LATE')),
    CONSTRAINT ck_attempt_scores CHECK (
        (provisional_score IS NULL OR provisional_score >= 0)
        AND (final_score IS NULL OR final_score >= 0)
    ),
    CONSTRAINT ck_attempt_submission_times CHECK (
        (state = 'IN_PROGRESS' AND submitted_at IS NULL)
        OR (state = 'SUBMITTED' AND submitted_at IS NOT NULL)
    )
);

CREATE TABLE answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_attempt_id UUID NOT NULL,
    question_id UUID NOT NULL,
    answer_value TEXT,
    revision_number INTEGER NOT NULL DEFAULT 1,
    device_session_id UUID,
    arrival_status VARCHAR(8) NOT NULL DEFAULT 'ON_TIME',
    auto_score NUMERIC(8,2),
    final_score NUMERIC(8,2),
    review_state VARCHAR(16) NOT NULL DEFAULT 'NEEDS_REVIEW',
    graded_by UUID,
    received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    client_recorded_at TIMESTAMPTZ,
    CONSTRAINT fk_answers_attempt FOREIGN KEY (exam_attempt_id)
        REFERENCES exam_attempts(id) ON DELETE CASCADE,
    CONSTRAINT fk_answers_question FOREIGN KEY (question_id)
        REFERENCES questions(id) ON DELETE RESTRICT,
    CONSTRAINT fk_answers_graded_by FOREIGN KEY (graded_by)
        REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT uq_answers_attempt_question UNIQUE (exam_attempt_id, question_id),
    CONSTRAINT ck_answers_revision CHECK (revision_number >= 1),
    CONSTRAINT ck_answers_arrival CHECK (arrival_status IN ('ON_TIME', 'LATE')),
    CONSTRAINT ck_answers_review_state CHECK (
        review_state IN ('NEEDS_REVIEW', 'AUTO_GRADED', 'REVIEWED')
    ),
    CONSTRAINT ck_answers_scores CHECK (
        (auto_score IS NULL OR auto_score >= 0)
        AND (final_score IS NULL OR final_score >= 0)
    )
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(80) NOT NULL,
    entity_id UUID,
    payload_before JSONB,
    payload_after JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_audit_actor FOREIGN KEY (actor_user_id)
        REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE security_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_attempt_id UUID,
    student_id UUID,
    event_type VARCHAR(80) NOT NULL,
    detail TEXT,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_security_attempt FOREIGN KEY (exam_attempt_id)
        REFERENCES exam_attempts(id) ON DELETE RESTRICT,
    CONSTRAINT fk_security_student FOREIGN KEY (student_id)
        REFERENCES students(id) ON DELETE RESTRICT
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_user_id UUID NOT NULL,
    type VARCHAR(80) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    link_url TEXT,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_notifications_recipient FOREIGN KEY (recipient_user_id)
        REFERENCES users(id) ON DELETE CASCADE
);

-- Auxiliary infrastructure table (not one of the 17 core entities).
CREATE TABLE idempotency_keys (
    key UUID NOT NULL,
    scope VARCHAR(50) NOT NULL,
    attempt_id UUID NOT NULL,
    request_hash VARCHAR(64) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PROCESSING',
    response_code SMALLINT,
    response_body JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT pk_idempotency_keys PRIMARY KEY (attempt_id, scope, key),
    CONSTRAINT fk_idempotency_attempt FOREIGN KEY (attempt_id)
        REFERENCES exam_attempts(id) ON DELETE CASCADE,
    CONSTRAINT ck_idempotency_status CHECK (status IN ('PROCESSING', 'COMPLETED', 'FAILED')),
    CONSTRAINT ck_idempotency_scope CHECK (scope IN ('SUBMIT_ATTEMPT', 'AUTOSAVE_ANSWERS')),
    CONSTRAINT ck_idempotency_expiry CHECK (expires_at > created_at)
);

-- Lookup and workload indexes.
CREATE INDEX idx_students_verify
    ON students (class_group_id, student_id, is_active);
CREATE INDEX idx_students_name_search
    ON students (class_group_id, normalized_name);
CREATE INDEX idx_questions_subject_type
    ON questions (subject_id, question_type);
CREATE INDEX idx_exams_creator_created
    ON exams (created_by, created_at DESC);
CREATE INDEX idx_exam_class_access_eval
    ON exam_class_accesses (exam_id, class_group_id, access_status);
CREATE INDEX idx_exam_access_scheduler
    ON exam_class_accesses (is_manual_override, access_status)
    WHERE is_manual_override = FALSE AND access_status <> 'COMPLETED';
CREATE INDEX idx_attempts_student_exam_state
    ON exam_attempts (student_id, exam_id, state);
CREATE INDEX idx_attempts_class_exam
    ON exam_attempts (class_group_id, exam_id, started_at DESC);
CREATE INDEX idx_answers_attempt
    ON answers (exam_attempt_id);
CREATE INDEX idx_answers_revision
    ON answers (exam_attempt_id, question_id, revision_number);
CREATE INDEX idx_remedial_active
    ON remedial_grants (student_id, exam_id, status)
    WHERE status = 'ACTIVE';
CREATE INDEX idx_audit_logs_entity
    ON audit_logs (entity_type, entity_id, created_at DESC);
CREATE INDEX idx_security_events_attempt
    ON security_events (exam_attempt_id, occurred_at DESC);
CREATE INDEX idx_notifications_unread
    ON notifications (recipient_user_id, created_at DESC)
    WHERE is_read = FALSE;
CREATE INDEX idx_idempotency_cleanup
    ON idempotency_keys (expires_at);

COMMIT;
