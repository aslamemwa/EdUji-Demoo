const path = require('path');
const pgPath = path.resolve(__dirname, '../src/backend/node_modules/pg');
const bcryptPath = path.resolve(__dirname, '../src/backend/node_modules/bcryptjs');
const { Pool } = require(pgPath);
const bcrypt = require(bcryptPath);

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'eduji_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function main() {
  const passwordPlain = 'AlFarih2026';
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(passwordPlain, salt);

  console.log('Generated hash for password:', passwordPlain);

  // 1. Update or Insert Admin
  const adminCheck = await pool.query("SELECT id FROM users WHERE username = 'admin'");
  if (adminCheck.rows.length > 0) {
    await pool.query(
      `UPDATE users 
       SET password_hash = $1, is_active = true, must_change_password = false, updated_at = NOW() 
       WHERE username = 'admin'`,
      [passwordHash]
    );
    console.log('✓ Updated admin password to AlFarih2026');
  } else {
    await pool.query(
      `INSERT INTO users (id, username, email, password_hash, full_name, role, is_active, must_change_password, token_version, created_at, updated_at)
       VALUES (gen_random_uuid(), 'admin', 'admin@alfarih.sch.id', $1, 'Administrator SDIT Al-Farih', 'ADMIN', true, false, 0, NOW(), NOW())`,
      [passwordHash]
    );
    console.log('✓ Created admin user with password AlFarih2026');
  }

  // 2. Update or Insert Guru
  const guruCheck = await pool.query("SELECT id FROM users WHERE username = 'guru'");
  if (guruCheck.rows.length > 0) {
    await pool.query(
      `UPDATE users 
       SET password_hash = $1, is_active = true, must_change_password = false, updated_at = NOW() 
       WHERE username = 'guru'`,
      [passwordHash]
    );
    console.log('✓ Updated guru password to AlFarih2026');
  } else {
    await pool.query(
      `INSERT INTO users (id, username, email, password_hash, full_name, role, is_active, must_change_password, token_version, created_at, updated_at)
       VALUES (gen_random_uuid(), 'guru', 'guru@alfarih.sch.id', $1, 'Ustadzah Maryam Syafiqah, M.Pd.', 'TEACHER', true, false, 0, NOW(), NOW())`,
      [passwordHash]
    );
    console.log('✓ Created guru user with password AlFarih2026');
  }

  // 3. Update aslam
  const aslamCheck = await pool.query("SELECT id FROM users WHERE username = 'aslam'");
  if (aslamCheck.rows.length > 0) {
    await pool.query(
      `UPDATE users 
       SET password_hash = $1, is_active = true, must_change_password = false, updated_at = NOW() 
       WHERE username = 'aslam'`,
      [passwordHash]
    );
    console.log('✓ Updated aslam password to AlFarih2026');
  }

  // 4. Update fatimah if exists
  const fatimahCheck = await pool.query("SELECT id FROM users WHERE username = 'fatimah'");
  if (fatimahCheck.rows.length > 0) {
    await pool.query(
      `UPDATE users 
       SET password_hash = $1, is_active = true, must_change_password = false, updated_at = NOW() 
       WHERE username = 'fatimah'`,
      [passwordHash]
    );
    console.log('✓ Updated fatimah password to AlFarih2026');
  }

  // Verify accounts in DB
  const verifiedUsers = await pool.query(
    "SELECT id, username, email, role, is_active, must_change_password FROM users WHERE username IN ('admin', 'guru', 'aslam')"
  );
  console.log('VERIFIED USERS IN DB:', verifiedUsers.rows);

  await pool.end();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
