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
  const accesses = await pool.query(`
    SELECT a.*, e.title as exam_title, e.status as exam_status, cg.name as class_name 
    FROM exam_class_accesses a
    JOIN exams e ON a.exam_id = e.id
    JOIN class_groups cg ON a.class_group_id = cg.id
    WHERE a.class_group_id = '35e2d84c-fa7b-4d06-bde5-cbd951532cab'
  `);
  console.log('EXAM ACCESSES FOR 4A:', accesses.rows);

  if (accesses.rows.length === 0) {
    // Let's grant access to active exam for 4A so students can test immediately!
    const activeExam = await pool.query("SELECT id, title FROM exams WHERE status = 'ACTIVE' LIMIT 1");
    if (activeExam.rows.length > 0) {
      const exam = activeExam.rows[0];
      await pool.query(`
        INSERT INTO exam_class_accesses (id, exam_id, class_group_id, is_active, access_status, created_at, updated_at)
        VALUES (gen_random_uuid(), $1, '35e2d84c-fa7b-4d06-bde5-cbd951532cab', true, 'OPEN', NOW(), NOW())
      `, [exam.id]);
      console.log(`✓ Granted OPEN access for 4A to exam: ${exam.title}`);
    }
  } else {
    // Ensure at least one has access_status = 'OPEN' and is_active = true
    await pool.query(`
      UPDATE exam_class_accesses
      SET is_active = true, access_status = 'OPEN', updated_at = NOW()
      WHERE class_group_id = '35e2d84c-fa7b-4d06-bde5-cbd951532cab'
    `);
    console.log('✓ Ensured access is OPEN for 4A');
  }

  const updatedAccesses = await pool.query(`
    SELECT a.id, a.access_status, a.is_active, e.title as exam_title, cg.name as class_name 
    FROM exam_class_accesses a
    JOIN exams e ON a.exam_id = e.id
    JOIN class_groups cg ON a.class_group_id = cg.id
    WHERE a.class_group_id = '35e2d84c-fa7b-4d06-bde5-cbd951532cab'
  `);
  console.log('UPDATED 4A ACCESSES:', updatedAccesses.rows);

  await pool.end();
}

main().catch(console.error);
