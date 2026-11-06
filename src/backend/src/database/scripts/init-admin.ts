import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';
import * as readline from 'readline';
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

function askQuestion(query: string, hideText: boolean = false): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans.trim());
    });
  });
}

async function initAdmin() {
  const client = await pool.connect();
  console.log('================================================================');
  console.log('EDUJI — INITIAL ADMINISTRATOR SEEDER (KEPATUHAN D-57 & D-67)');
  console.log('================================================================\n');

  try {
    // 1. Cek apakah akun ADMIN sudah ada di sistem (Kepatuhan D-67: Kebijakan Admin Tunggal)
    const existingAdmin = await client.query("SELECT id, username, email FROM users WHERE role = 'ADMIN' LIMIT 1");
    if (existingAdmin.rows.length > 0) {
      console.log(`[PERINGATAN D-67] Sekolah SDIT Al-Farih hanya mengizinkan 1 akun Administrator.`);
      console.log(`Akun Admin aktif sudah terdaftar dengan username: '${existingAdmin.rows[0].username}' (${existingAdmin.rows[0].email}).`);
      console.log('Pembuatan akun Admin tambahan dibatalkan untuk menjaga integritas keamanan.\n');
      return;
    }

    // 2. Kumpulkan input kredensial Admin (Interaktif atau via ENV)
    let fullName = process.env.INIT_ADMIN_FULL_NAME || '';
    let username = process.env.INIT_ADMIN_USERNAME || '';
    let email = process.env.INIT_ADMIN_EMAIL || '';
    let password = process.env.INIT_ADMIN_PASSWORD || '';

    if (!username || !email || !password) {
      console.log('Silakan masukkan kredensial resmi untuk Administrator pertama:');
      fullName = fullName || (await askQuestion('Nama Lengkap Admin [Administrator SDIT Al-Farih]: ')) || 'Administrator SDIT Al-Farih';
      username = username || (await askQuestion('Username Admin [admin]: ')) || 'admin';
      email = email || (await askQuestion('Email Admin [admin@alfarih.sch.id]: ')) || 'admin@alfarih.sch.id';
      
      while (!password || password.length < 8) {
        password = await askQuestion('Kata Sandi Baru (Minimal 8 karakter): ');
        if (password.length < 8) {
          console.log('[ERROR] Kata sandi terlalu pendek. Wajib minimal 8 karakter demi keamanan!');
        }
      }
    }

    console.log('\n[PROSES] Melakukan hashing kata sandi dengan bcryptjs 12 salt rounds...');
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    await client.query('BEGIN');

    // 3. Masukkan record Administrator ke tabel users
    const userInsert = await client.query(
      `INSERT INTO users (
        username, email, password_hash, full_name, role, is_active, must_change_password
      ) VALUES ($1, $2, $3, $4, 'ADMIN', TRUE, FALSE)
      RETURNING id, username, email, full_name, role`,
      [username, email, passwordHash, fullName]
    );

    const adminUser = userInsert.rows[0];
    console.log(`[SUCCESS] Akun Administrator berhasil dibuat: ID ${adminUser.id}`);

    // 4. Inisialisasi Singleton Profil Sekolah (D-61)
    await client.query(
      `INSERT INTO school_profile (school_name, timezone, is_singleton, updated_by)
       VALUES ('SDIT Al-Farih', 'Asia/Makassar', TRUE, $1)
       ON CONFLICT (is_singleton) DO UPDATE
       SET updated_by = EXCLUDED.updated_by`,
      [adminUser.id]
    );
    console.log('[SUCCESS] Singleton school_profile (SDIT Al-Farih, Asia/Makassar) aktif.');

    // 5. Inisialisasi Singleton Sesi Operasional (D-28, D-69)
    await client.query(
      `INSERT INTO operational_sessions (lock_time, is_manually_closed, is_singleton, updated_by)
       VALUES ('16:00:00', FALSE, TRUE, $1)
       ON CONFLICT (is_singleton) DO UPDATE
       SET updated_by = EXCLUDED.updated_by`,
      [adminUser.id]
    );
    console.log('[SUCCESS] Singleton operational_sessions (Kunci 16.00 WITA) aktif.');

    // 6. Inisialisasi 8 Rombel Baku SDIT Al-Farih (D-70)
    const masterClasses = [
      { name: '3A', grade: 3 }, { name: '3B', grade: 3 },
      { name: '4A', grade: 4 }, { name: '4B', grade: 4 },
      { name: '5A', grade: 5 }, { name: '5B', grade: 5 },
      { name: '6A', grade: 6 }, { name: '6B', grade: 6 }
    ];

    for (const cls of masterClasses) {
      await client.query(
        `INSERT INTO class_groups (name, grade_level)
         VALUES ($1, $2)
         ON CONFLICT (name) DO NOTHING`,
        [cls.name, cls.grade]
      );
    }
    console.log('[SUCCESS] 8 Rombel Kelas Baku (3A s.d. 6B D-70) siap digunakan.');

    await client.query('COMMIT');

    console.log('\n================================================================');
    console.log('STATUS SEEDER: SELESAI & AMAN');
    console.log(`Admin Aktif : ${adminUser.username} (${adminUser.email})`);
    console.log('Pencegahan D-57: Kata sandi di-hash aman, tidak tersimpan di repositori.');
    console.log('================================================================\n');
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('\n[FATAL ERROR] Gagal menginisialisasi akun admin:');
    console.error(error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

initAdmin();
