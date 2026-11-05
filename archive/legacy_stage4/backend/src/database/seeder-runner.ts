import * as bcrypt from 'bcryptjs';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { Client, PoolConfig } from 'pg';

/**
 * Idempotent seeder (Baseline §17, D-23).
 *
 * - database/seeds/*.sql      reference data, all environments.
 * - database/seeds/dev/*.sql  demo data, skipped when NODE_ENV=production.
 * - Default accounts (dev only) are inserted here because their passwords
 *   must be bcrypt-hashed at seed time; plain text is never stored.
 *
 * Every statement is ON CONFLICT DO NOTHING: re-running never duplicates rows
 * and never overwrites data changed later (e.g. a changed password).
 * Runs as the least-privilege runtime role, inside a single transaction.
 */

export const BCRYPT_ROUNDS = 12;

export interface DefaultAccount {
  username: string;
  email: string;
  role: 'ADMIN' | 'TEACHER';
  fullName: string;
  password: string;
}

/** Development-only default accounts. must_change_password is set on insert. */
export const DEV_DEFAULT_ACCOUNTS: readonly DefaultAccount[] = [
  {
    username: 'admin',
    email: 'admin@eduji.local',
    role: 'ADMIN',
    fullName: 'Administrator Sekolah',
    password: 'AdminEduJi2026!',
  },
  {
    username: 'guru',
    email: 'guru@eduji.local',
    role: 'TEACHER',
    fullName: 'Guru Pengampu Standar',
    password: 'GuruEduJi2026!',
  },
];

export function listSqlFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((f) => join(dir, f));
}

export function isProduction(nodeEnv: string): boolean {
  return nodeEnv.trim().toLowerCase() === 'production';
}

export interface SeedResult {
  files: string[];
  accountsInserted: number;
  devDataIncluded: boolean;
}

export class SeederRunner {
  constructor(
    private readonly config: PoolConfig,
    private readonly seedsDir: string,
    private readonly nodeEnv: string,
    private readonly log: (msg: string) => void = console.log,
  ) {}

  async run(): Promise<SeedResult> {
    const includeDev = !isProduction(this.nodeEnv);
    const files = [
      ...listSqlFiles(this.seedsDir),
      ...(includeDev ? listSqlFiles(join(this.seedsDir, 'dev')) : []),
    ];

    const client = new Client(this.config);
    await client.connect();
    let accountsInserted = 0;
    try {
      await client.query('BEGIN');
      for (const file of files) {
        await client.query(readFileSync(file, 'utf8'));
        this.log(`[seed] ${file.replace(this.seedsDir, 'seeds')}: ok`);
      }
      if (includeDev) {
        accountsInserted = await this.seedDefaultAccounts(client);
        this.log(`[seed] default accounts: ${accountsInserted} inserted`);
      } else {
        this.log('[seed] NODE_ENV=production: dev roster and default accounts skipped');
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      await client.end();
    }
    return { files, accountsInserted, devDataIncluded: includeDev };
  }

  private async seedDefaultAccounts(client: Client): Promise<number> {
    let inserted = 0;
    for (const acc of DEV_DEFAULT_ACCOUNTS) {
      // Skip hashing work when the account already exists.
      const exists = await client.query('SELECT 1 FROM users WHERE username = $1', [acc.username]);
      if (exists.rowCount) continue;
      const hash = await bcrypt.hash(acc.password, BCRYPT_ROUNDS);
      const res = await client.query(
        `INSERT INTO users (username, email, password_hash, full_name, role, must_change_password)
         VALUES ($1, $2, $3, $4, $5, TRUE)
         ON CONFLICT DO NOTHING`,
        [acc.username, acc.email, hash, acc.fullName, acc.role],
      );
      inserted += res.rowCount ?? 0;
    }
    return inserted;
  }
}
