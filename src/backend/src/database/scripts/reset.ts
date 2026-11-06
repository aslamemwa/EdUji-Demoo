import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  user: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'eduji_db',
  connectionTimeoutMillis: 5000,
});

async function resetDatabase() {
  const client = await pool.connect();
  console.log('================================================================');
  console.log('EDUJI — POSTGRESQL 16 CLEAN SANITIZATION & MIGRATION (FRESH DDL)');
  console.log('================================================================');

  try {
    console.log('[1/4] Membersihkan database eduji_db dari artefak lama (DROP SCHEMA public CASCADE)...');
    await client.query('DROP SCHEMA IF EXISTS public CASCADE');
    await client.query('CREATE SCHEMA public');
    await client.query('GRANT ALL ON SCHEMA public TO postgres');
    await client.query('GRANT ALL ON SCHEMA public TO public');
    await client.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');
    console.log('[SUCCESS] Schema public berhasil disanitasi 100% bersih.');

    console.log('[2/4] Menyiapkan tabel pelacak migrasi atomik (_migrations)...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    console.log('[3/4] Menerapkan DDL 18 Tabel Relasional Kanonis (001_initial_schema.sql)...');
    const migrationFile = '001_initial_schema.sql';
    const migrationPath = path.resolve(__dirname, '../../../database/migrations', migrationFile);

    if (!fs.existsSync(migrationPath)) {
      throw new Error(`Berkas DDL tidak ditemukan di: ${migrationPath}`);
    }

    const sqlContent = fs.readFileSync(migrationPath, 'utf8');

    await client.query('BEGIN');
    await client.query(sqlContent);
    await client.query('INSERT INTO _migrations (name) VALUES ($1)', [migrationFile]);
    await client.query('COMMIT');
    console.log(`[SUCCESS] DDL 18 Tabel berhasil dieksekusi secara atomik!`);

    console.log('[4/4] Verifikasi seluruh tabel relasional kanonis:');
    const res = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE'
        AND table_name != '_migrations'
      ORDER BY table_name;
    `);

    console.log(`\nTerverifikasi ${res.rows.length} tabel relasional di database public schema:`);
    res.rows.forEach((r, idx) => {
      console.log(`  ${String(idx + 1).padStart(2, '0')}. ${r.table_name}`);
    });

    console.log('\n================================================================');
    console.log('STATUS RESET & MIGRASI: SUKSES (100% BERSIH DAN SESUAI STANDAR)');
    console.log('================================================================\n');
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('\n[FATAL ERROR] Gagal mereset database:');
    console.error(error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

resetDatabase();
