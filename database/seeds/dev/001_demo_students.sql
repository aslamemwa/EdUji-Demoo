-- ============================================================================
-- DEV SEED 001 — DEMO STUDENT ROSTER (development only, Baseline §17 / D-23)
-- The seeder runner skips everything under seeds/dev when NODE_ENV=production.
-- Idempotent: ON CONFLICT (student_id) DO NOTHING.
-- normalized_name = lower-case, trimmed, single-spaced full_name (D-58 lookup).
-- ============================================================================
INSERT INTO students (student_id, class_group_id, full_name, normalized_name)
SELECT v.student_id,
       cg.id,
       v.full_name,
       lower(regexp_replace(btrim(v.full_name), '\s+', ' ', 'g'))
FROM (VALUES
    ('STD-2026-3A01', '3A', 'Ahmad Fadhil'),
    ('STD-2026-3A02', '3A', 'Siti Aisyah'),
    ('STD-2026-3B01', '3B', 'Muhammad Rizky'),
    ('STD-2026-3B02', '3B', 'Nur Fatimah'),
    ('STD-2026-4A01', '4A', 'Abdullah Hafiz'),
    ('STD-2026-4A02', '4A', 'Khadijah Azzahra'),
    ('STD-2026-4B01', '4B', 'Umar Alfarizi'),
    ('STD-2026-4B02', '4B', 'Zainab Humaira'),
    ('STD-2026-5A01', '5A', 'Ali Akbar'),
    ('STD-2026-5A02', '5A', 'Maryam Salsabila'),
    ('STD-2026-5B01', '5B', 'Hasan Basri'),
    ('STD-2026-5B02', '5B', 'Aminah Rahmawati'),
    ('STD-2026-6A01', '6A', 'Yusuf Ibrahim'),
    ('STD-2026-6A02', '6A', 'Hafsah Nabila'),
    ('STD-2026-6B01', '6B', 'Bilal Ramadhan'),
    ('STD-2026-6B02', '6B', 'Ruqayyah Putri')
) AS v(student_id, class_name, full_name)
JOIN class_groups cg ON cg.name = v.class_name
ON CONFLICT (student_id) DO NOTHING;
