import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { PoolConfig } from 'pg';
import { validateEnv } from '../config/env.validation';

/** Repository paths, valid from both src/database (ts-node) and dist/database (node). */
export const REPO_ROOT = resolve(__dirname, '..', '..', '..');
export const MIGRATIONS_DIR = resolve(REPO_ROOT, 'database', 'migrations');
export const SEEDS_DIR = resolve(REPO_ROOT, 'database', 'seeds');

/** Loads backend/.env into process.env when present (real env vars are kept). */
export function loadEnvFile(): void {
  const envPath = resolve(__dirname, '..', '..', '.env');
  if (!existsSync(envPath)) return;
  const content = readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

function baseConfig(env: ReturnType<typeof validateEnv>): PoolConfig {
  return {
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_NAME,
    ssl: env.DB_SSL ? { rejectUnauthorized: true } : false,
    max: 1,
    connectionTimeoutMillis: env.DB_POOL_CONN_TIMEOUT_MS,
  };
}

/**
 * Connection for DDL migrations: schema owner (eduji_db_owner), never the
 * runtime role and never the postgres superuser.
 */
export function migrationDbConfig(raw: NodeJS.ProcessEnv = process.env): {
  config: PoolConfig;
  appUser: string;
} {
  const env = validateEnv(raw);
  const user = String(raw.DB_MIGRATION_USER ?? '').trim();
  const password = raw.DB_MIGRATION_PASSWORD ?? '';
  const errors: string[] = [];
  if (!user) errors.push('DB_MIGRATION_USER is required');
  if (!password) errors.push('DB_MIGRATION_PASSWORD is required');
  if (user.toLowerCase() === 'postgres') errors.push('DB_MIGRATION_USER must not be the postgres superuser');
  if (user && user === env.DB_USER) errors.push('DB_MIGRATION_USER must differ from the runtime DB_USER');
  if (errors.length) throw new Error(`Invalid migration configuration:\n - ${errors.join('\n - ')}`);
  return { config: { ...baseConfig(env), user, password }, appUser: env.DB_USER };
}

/** Connection for seeding data: the least-privilege runtime role (eduji_app_user). */
export function seedDbConfig(raw: NodeJS.ProcessEnv = process.env): {
  config: PoolConfig;
  nodeEnv: string;
} {
  const env = validateEnv(raw);
  return { config: { ...baseConfig(env), user: env.DB_USER, password: env.DB_PASSWORD }, nodeEnv: env.NODE_ENV };
}
