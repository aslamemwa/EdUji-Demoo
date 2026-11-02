-- ============================================================================
-- ROLLBACK 001_initial_schema — DESTRUCTIVE
-- Drops all 18 baseline tables. ALL DATA IS LOST.
-- The migration runner refuses to execute this file unless
-- ALLOW_DESTRUCTIVE_REVERT=true AND NODE_ENV is not "production" (D-23).
-- Order: children before parents. No CASCADE, so an unexpected dependency
-- fails loudly instead of silently dropping extra objects.
-- ============================================================================
DROP TABLE IF EXISTS idempotency_keys;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS security_events;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS answers;
DROP TABLE IF EXISTS exam_attempts;
DROP TABLE IF EXISTS remedial_grants;
DROP TABLE IF EXISTS operational_sessions;
DROP TABLE IF EXISTS exam_class_accesses;
DROP TABLE IF EXISTS exam_questions;
DROP TABLE IF EXISTS exams;
DROP TABLE IF EXISTS question_options;
DROP TABLE IF EXISTS questions;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS class_groups;
DROP TABLE IF EXISTS school_profile;
DROP TABLE IF EXISTS users;
