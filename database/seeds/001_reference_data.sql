-- ============================================================================
-- SEED 001 — REFERENCE DATA (all environments)
-- Idempotent: every statement uses ON CONFLICT ... DO NOTHING, so re-running
-- never duplicates rows and never overwrites values edited later by Admin.
-- Column names follow database/schema.sql exactly.
-- ============================================================================

-- School profile (singleton, D-61)
INSERT INTO school_profile (school_name, timezone)
VALUES ('SDIT Al-Farih', 'Asia/Makassar')
ON CONFLICT (is_singleton) DO NOTHING;

-- Class groups 3A–6B (Baseline §4, D-51)
INSERT INTO class_groups (name, grade_level) VALUES
    ('3A', 3), ('3B', 3),
    ('4A', 4), ('4B', 4),
    ('5A', 5), ('5B', 5),
    ('6A', 6), ('6B', 6)
ON CONFLICT (name) DO NOTHING;

-- Subjects
INSERT INTO subjects (name) VALUES
    ('Matematika'),
    ('Bahasa Indonesia'),
    ('Pendidikan Agama Islam'),
    ('Ilmu Pengetahuan Alam'),
    ('Bahasa Arab')
ON CONFLICT (name) DO NOTHING;

-- Operational session (singleton, D-28). Uses schema defaults:
-- lock_time 16:00, is_manually_closed FALSE.
INSERT INTO operational_sessions DEFAULT VALUES
ON CONFLICT (is_singleton) DO NOTHING;
