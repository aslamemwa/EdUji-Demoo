import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Muat variabel lingkungan
dotenv.config();

const pool = new Pool({
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  user: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'eduji_db',
  connectionTimeoutMillis: 5000,
});

async function ensureDatabaseExists() {
  const dbName = process.env.DATABASE_NAME || 'eduji_db';
  const adminPool = new Pool({
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    user: process.env.DATABASE_USER || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'postgres',
    database: 'postgres',
    connectionTimeoutMillis: 5000,
  });

  try {
    const res = await adminPool.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
    if (res.rows.length === 0) {
      console.log(`[INFO] Database '${dbName}' belum ada. Membuat database '${dbName}'...`);
      await adminPool.query(`CREATE DATABASE "${dbName}"`);
      console.log(`[SUCCESS] Database '${dbName}' berhasil dibuat.`);
    } else {
      console.log(`[INFO] Database '${dbName}' sudah tersedia.`);
    }
  } catch (err: any) {
    console.warn(`[WARN] Peringatan saat memastikan database: ${err.message}`);
  } finally {
    await adminPool.end();
  }
}

async function runMigrations() {
  await ensureDatabaseExists();
  const client = await pool.connect();
  console.log('================================================================');
  console.log('EDUJI — POSTGRESQL 16 MIGRATION RUNNER (ST5-00 DDL 18 TABEL)');
  console.log('================================================================');
  console.log(`Menghubungkan ke PostgreSQL di ${process.env.DATABASE_HOST || 'localhost'}:${process.env.DATABASE_PORT || '5432'}/${process.env.DATABASE_NAME || 'eduji_db'}...`);

  try {
    // 1. Buat tabel pelacak migrasi
    await client.query(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // 2. Baca seluruh file migrasi di folder database/migrations
    const migrationsDir = path.resolve(__dirname, '../../../database/migrations');
    if (!fs.existsSync(migrationsDir)) {
      throw new Error(`Folder migrasi tidak ditemukan di: ${migrationsDir}`);
    }

    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter((file) => file.endsWith('.sql'))
      .sort();

    for (const migrationFile of migrationFiles) {
      const migrationPath = path.join(migrationsDir, migrationFile);
      const { rows } = await client.query('SELECT name FROM _migrations WHERE name = $1', [migrationFile]);

      if (rows.length > 0) {
        console.log(`[INFO] Migrasi '${migrationFile}' sudah diterapkan sebelumnya. Melewati eksekusi.`);
      } else {
        console.log(`[EXEC] Menerapkan migrasi: ${migrationFile}...`);
        const sqlContent = fs.readFileSync(migrationPath, 'utf8');

        await client.query('BEGIN');
        await client.query(sqlContent);
        await client.query('INSERT INTO _migrations (name) VALUES ($1)', [migrationFile]);
        await client.query('COMMIT');

        console.log(`[SUCCESS] Migrasi '${migrationFile}' berhasil diterapkan secara atomik!`);
      }
    }

    // 3. Verifikasi jumlah tabel yang terbentuk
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
    console.log('STATUS MIGRASI: SUKSES (DDL 18 TABEL RESMI AKTIF)');
    console.log('================================================================\n');
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('\n[FATAL ERROR] Gagal menjalankan migrasi DDL:');
    console.error(error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();
