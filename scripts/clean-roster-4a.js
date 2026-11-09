const path = require('path');
const pgPath = path.resolve(__dirname, '../src/backend/node_modules/pg');
const { Pool } = require(pgPath);

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'eduji_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function main() {
  // Deactivate all test/bench students in 4A
  await pool.query(
    "UPDATE students SET is_active = false WHERE class_group_id = '35e2d84c-fa7b-4d06-bde5-cbd951532cab'"
  );
  console.log('Deactivated previous 4A students');

  const students4A = [
    { id: 'SD-1001', name: 'Fathir Ahmad Pratama' },
    { id: 'SD-1002', name: 'Zahra Bilqis Humaira' },
    { id: 'SD-1003', name: 'Muhammad Rayyan Al-Ghifari' },
    { id: 'SD-1004', name: 'Bilal bin Rabah' },
    { id: 'SD-1005', name: 'Aisyah Azzahra' },
    { id: 'SD-1006', name: 'Khalid bin Walid' },
  ];

  for (const s of students4A) {
    // Check if student_id already exists anywhere
    const existing = await pool.query("SELECT id FROM students WHERE student_id = $1", [s.id]);
    if (existing.rows.length > 0) {
      await pool.query(
        `UPDATE students 
         SET full_name = $1, normalized_name = $2, class_group_id = '35e2d84c-fa7b-4d06-bde5-cbd951532cab', is_active = true, updated_at = NOW()
         WHERE student_id = $3`,
        [s.name, s.name.toLowerCase().trim(), s.id]
      );
    } else {
      await pool.query(
        `INSERT INTO students (id, student_id, class_group_id, full_name, normalized_name, is_active, created_at, updated_at)
         VALUES (gen_random_uuid(), $1, '35e2d84c-fa7b-4d06-bde5-cbd951532cab', $2, $3, true, NOW(), NOW())`,
        [s.id, s.name, s.name.toLowerCase().trim()]
      );
    }
    console.log(`✓ Configured 4A: ${s.name} (ID Siswa: ${s.id})`);
  }

  // Also verify class 4A roster endpoint
  const roster = await pool.query(
    "SELECT id, student_id, full_name FROM students WHERE class_group_id = '35e2d84c-fa7b-4d06-bde5-cbd951532cab' AND is_active = true ORDER BY full_name ASC"
  );
  console.log('\n--- ACTIVE ROSTER FOR KELAS 4A ---');
  roster.rows.forEach((r, idx) => {
    console.log(`${idx + 1}. ${r.full_name} -> ID Siswa: ${r.student_id}`);
  });

  await pool.end();
}

main().catch(console.error);
