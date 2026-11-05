import { createHash } from 'crypto';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { Client, PoolConfig } from 'pg';

/**
 * Sequential SQL migration runner (D-23, Baseline §17).
 *
 * - Files: database/migrations/NNN_name.sql (up) + NNN_name.down.sql (down).
 * - History: schema_migrations (name, checksum, applied_at).
 * - Each migration runs in its own transaction; a session advisory lock
 *   prevents two runners from migrating concurrently.
 * - Applied files are checksummed; editing an applied migration is an error
 *   (create a new migration instead).
 * - No ORM, no schema synchronization.
 */

export const BASELINE_MIGRATION = '001_initial_schema';

/** The 18 tables created by the baseline (database/schema.sql). */
export const BASELINE_TABLES = [
  'school_profile', 'users', 'class_groups', 'students', 'subjects', 'questions',
  'question_options', 'exams', 'exam_questions', 'exam_class_accesses',
  'operational_sessions', 'remedial_grants', 'exam_attempts', 'answers',
  'audit_logs', 'security_events', 'notifications', 'idempotency_keys',
] as const;

const ADVISORY_LOCK_KEY = 72_031_603; // arbitrary constant, unique to EdUji migrations
const UP_FILE = /^(\d{3}_[a-z0-9_]+)\.sql$/;

export interface MigrationFile {
  name: string;
  upPath: string;
  downPath: string;
}

export interface MigrationResult {
  name: string;
  action: 'applied' | 'baselined' | 'reverted';
}

export function sha256(content: string): string {
  return createHash('sha256').update(content.replace(/\r\n/g, '\n'), 'utf8').digest('hex');
}

/** Lists up-migrations in ascending order. Rejects duplicate numeric prefixes. */
export function listMigrations(dir: string): MigrationFile[] {
  const files = readdirSync(dir)
    .filter((f) => UP_FILE.test(f) && !f.endsWith('.down.sql'))
    .sort();
  const seen = new Set<string>();
  return files.map((f) => {
    const name = f.replace(/\.sql$/, '');
    const prefix = name.slice(0, 3);
    if (seen.has(prefix)) throw new Error(`Duplicate migration number ${prefix} in ${dir}`);
    seen.add(prefix);
    return { name, upPath: join(dir, f), downPath: join(dir, `${name}.down.sql`) };
  });
}

export class MigrationRunner {
  constructor(
    private readonly config: PoolConfig,
    private readonly dir: string,
    private readonly appUser: string,
    private readonly log: (msg: string) => void = console.log,
  ) {}

  private async withClient<T>(fn: (c: Client) => Promise<T>): Promise<T> {
    const client = new Client(this.config);
    await client.connect();
    try {
      await client.query('SELECT pg_advisory_lock($1)', [ADVISORY_LOCK_KEY]);
      try {
        await this.ensureHistoryTable(client);
        return await fn(client);
      } finally {
        await client.query('SELECT pg_advisory_unlock($1)', [ADVISORY_LOCK_KEY]);
      }
    } finally {
      await client.end();
    }
  }

  private async ensureHistoryTable(c: Client): Promise<void> {
    await c.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        checksum CHAR(64) NOT NULL,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
    // Migration history is owner-only: the runtime role may read it but never alter it.
    const role = await c.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [this.appUser]);
    if (role.rowCount) {
      const r = c.escapeIdentifier(this.appUser);
      await c.query(`REVOKE ALL ON TABLE schema_migrations FROM ${r}`);
      await c.query(`REVOKE ALL ON SEQUENCE schema_migrations_id_seq FROM ${r}`);
      await c.query(`GRANT SELECT ON TABLE schema_migrations TO ${r}`);
    }
  }

  private async applied(c: Client): Promise<Map<string, string>> {
    const { rows } = await c.query<{ name: string; checksum: string }>(
      'SELECT name, checksum FROM schema_migrations ORDER BY name',
    );
    return new Map(rows.map((r) => [r.name, r.checksum]));
  }

  /** Counts how many baseline tables already exist in the public schema. */
  private async existingBaselineTables(c: Client): Promise<number> {
    const { rows } = await c.query<{ n: string }>(
      `SELECT count(*)::text AS n FROM pg_tables WHERE schemaname = 'public' AND tablename = ANY($1)`,
      [BASELINE_TABLES as unknown as string[]],
    );
    return Number(rows[0].n);
  }

  async status(): Promise<{ name: string; applied: boolean }[]> {
    return this.withClient(async (c) => {
      const done = await this.applied(c);
      return listMigrations(this.dir).map((m) => ({ name: m.name, applied: done.has(m.name) }));
    });
  }

  /** Applies all pending migrations in order. */
  async up(): Promise<MigrationResult[]> {
    return this.withClient(async (c) => {
      const done = await this.applied(c);
      const results: MigrationResult[] = [];

      for (const m of listMigrations(this.dir)) {
        const sql = readFileSync(m.upPath, 'utf8');
        const checksum = sha256(sql);

        if (done.has(m.name)) {
          if (done.get(m.name) !== checksum) {
            throw new Error(
              `Migration ${m.name} was modified after being applied (checksum mismatch). ` +
                'Never edit an applied migration; add a new one.',
            );
          }
          continue;
        }

        await c.query('BEGIN');
        try {
          if (m.name === BASELINE_MIGRATION) {
            const existing = await this.existingBaselineTables(c);
            if (existing === BASELINE_TABLES.length) {
              // Schema was created before migration tracking (ST4-02 gate check):
              // record it as applied instead of failing with "relation already exists".
              await c.query('INSERT INTO schema_migrations (name, checksum) VALUES ($1, $2)', [m.name, checksum]);
              await c.query('COMMIT');
              results.push({ name: m.name, action: 'baselined' });
              this.log(`[migrate] ${m.name}: baseline already present -> recorded as applied`);
              continue;
            }
            if (existing > 0) {
              throw new Error(
                `Partial baseline detected (${existing}/${BASELINE_TABLES.length} tables). ` +
                  'Refusing to continue; inspect the database manually.',
              );
            }
          }
          await c.query(sql);
          await c.query('INSERT INTO schema_migrations (name, checksum) VALUES ($1, $2)', [m.name, checksum]);
          await c.query('COMMIT');
          results.push({ name: m.name, action: 'applied' });
          this.log(`[migrate] ${m.name}: applied`);
        } catch (err) {
          await c.query('ROLLBACK');
          throw err;
        }
      }

      if (results.length === 0) this.log('[migrate] nothing to apply; schema is up to date');
      return results;
    });
  }

  /**
   * Reverts the most recently applied migration. Refuses unless
   * ALLOW_DESTRUCTIVE_REVERT=true and NODE_ENV is not production.
   */
  async down(env: NodeJS.ProcessEnv = process.env): Promise<MigrationResult | null> {
    if (String(env.NODE_ENV ?? '').toLowerCase() === 'production') {
      throw new Error('migration:revert is disabled when NODE_ENV=production');
    }
    if (env.ALLOW_DESTRUCTIVE_REVERT !== 'true') {
      throw new Error('migration:revert can destroy data; set ALLOW_DESTRUCTIVE_REVERT=true to confirm');
    }
    return this.withClient(async (c) => {
      const { rows } = await c.query<{ name: string }>(
        'SELECT name FROM schema_migrations ORDER BY name DESC LIMIT 1',
      );
      if (rows.length === 0) {
        this.log('[migrate] nothing to revert');
        return null;
      }
      const name = rows[0].name;
      const file = listMigrations(this.dir).find((m) => m.name === name);
      if (!file || !existsSync(file.downPath)) {
        throw new Error(`No down migration found for ${name}`);
      }
      await c.query('BEGIN');
      try {
        await c.query(readFileSync(file.downPath, 'utf8'));
        await c.query('DELETE FROM schema_migrations WHERE name = $1', [name]);
        await c.query('COMMIT');
      } catch (err) {
        await c.query('ROLLBACK');
        throw err;
      }
      this.log(`[migrate] ${name}: reverted`);
      return { name, action: 'reverted' };
    });
  }
}
