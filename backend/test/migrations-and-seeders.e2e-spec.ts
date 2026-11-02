/**
 * E2E: migrations + idempotent seeder against the local PostgreSQL 16 (eduji_db).
 * Requires backend/.env with DB_* and DB_MIGRATION_* set, and NODE_ENV != production.
 * Writes only seed data (idempotent); never reverts migrations.
 */
import * as bcrypt from 'bcryptjs';
import { Client } from 'pg';
import { loadEnvFile, migrationDbConfig, MIGRATIONS_DIR, seedDbConfig, SEEDS_DIR } from '../src/database/db-scripts.config';
import { BASELINE_MIGRATION, MigrationRunner } from '../src/database/migration-runner';
import { DEV_DEFAULT_ACCOUNTS, SeederRunner } from '../src/database/seeder-runner';

const CLASSES = ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];
const SUBJECTS = ['Matematika', 'Bahasa Indonesia', 'Pendidikan Agama Islam', 'Ilmu Pengetahuan Alam', 'Bahasa Arab'];
const silent = () => undefined;

describe('Migrations and seeders (e2e)', () => {
  let db: Client;
  let migration: ReturnType<typeof migrationDbConfig>;
  let seed: ReturnType<typeof seedDbConfig>;

  async function counts() {
    const q = async (sql: string, params: unknown[] = []) => Number((await db.query(sql, params)).rows[0].n);
    return {
      profile: await q('SELECT count(*) n FROM school_profile'),
      session: await q('SELECT count(*) n FROM operational_sessions'),
      classes: await q('SELECT count(*) n FROM class_groups WHERE name = ANY($1)', [CLASSES]),
      subjects: await q('SELECT count(*) n FROM subjects WHERE name = ANY($1)', [SUBJECTS]),
      students: await q(`SELECT count(*) n FROM students WHERE student_id LIKE 'STD-2026-%'`),
      users: await q('SELECT count(*) n FROM users WHERE username = ANY($1)', [['admin', 'guru']]),
    };
  }

  beforeAll(async () => {
    loadEnvFile();
    migration = migrationDbConfig();
    seed = seedDbConfig();
    if (seed.nodeEnv.toLowerCase() === 'production') throw new Error('Refusing to run e2e seed test in production');
    db = new Client(seed.config); // read-back as the runtime role
    await db.connect();
  });

  afterAll(async () => {
    await db?.end();
  });

  it('migration:run is idempotent and records the baseline', async () => {
    const runner = new MigrationRunner(migration.config, MIGRATIONS_DIR, migration.appUser, silent);
    await runner.up();
    const second = await runner.up();
    expect(second).toEqual([]); // nothing left to apply

    const { rows } = await db.query('SELECT name, checksum FROM schema_migrations WHERE name = $1', [BASELINE_MIGRATION]);
    expect(rows).toHaveLength(1);
    expect(rows[0].checksum).toMatch(/^[0-9a-f]{64}$/);
  });

  it('runtime role can read but not modify schema_migrations', async () => {
    const { rows } = await db.query(
      `SELECT has_table_privilege('schema_migrations','SELECT') AS sel,
              has_table_privilege('schema_migrations','INSERT') AS ins,
              has_table_privilege('schema_migrations','DELETE') AS del`,
    );
    expect(rows[0]).toEqual({ sel: true, ins: false, del: false });
  });

  it('seed:run inserts the expected reference and dev data', async () => {
    await new SeederRunner(seed.config, SEEDS_DIR, seed.nodeEnv, silent).run();
    expect(await counts()).toEqual({ profile: 1, session: 1, classes: 8, subjects: 5, students: 16, users: 2 });

    const profile = await db.query('SELECT school_name, timezone FROM school_profile');
    expect(profile.rows[0]).toEqual({ school_name: 'SDIT Al-Farih', timezone: 'Asia/Makassar' });
  });

  it('seed:run is idempotent (second and third run add nothing)', async () => {
    const before = await counts();
    const runner = new SeederRunner(seed.config, SEEDS_DIR, seed.nodeEnv, silent);
    const r2 = await runner.run();
    const r3 = await runner.run();
    expect(r2.accountsInserted).toBe(0);
    expect(r3.accountsInserted).toBe(0);
    expect(await counts()).toEqual(before);
  });

  it('every demo student is linked to the class encoded in its ID', async () => {
    const { rows } = await db.query(
      `SELECT s.student_id, cg.name AS class_name, s.normalized_name, s.full_name
         FROM students s JOIN class_groups cg ON cg.id = s.class_group_id
        WHERE s.student_id LIKE 'STD-2026-%'`,
    );
    for (const r of rows) {
      expect(r.student_id.slice(9, 11)).toBe(r.class_name);
      expect(r.normalized_name).toBe(r.full_name.trim().toLowerCase().replace(/\s+/g, ' '));
    }
  });

  it('default accounts store bcrypt hashes that verify, never plain text', async () => {
    for (const acc of DEV_DEFAULT_ACCOUNTS) {
      const { rows } = await db.query(
        'SELECT password_hash, role, must_change_password FROM users WHERE username = $1',
        [acc.username],
      );
      expect(rows).toHaveLength(1);
      expect(rows[0].role).toBe(acc.role);
      expect(rows[0].password_hash).not.toBe(acc.password);
      expect(rows[0].password_hash).toMatch(/^\$2[aby]\$\d{2}\$/);
      await expect(bcrypt.compare(acc.password, rows[0].password_hash)).resolves.toBe(true);
    }
  });
});
