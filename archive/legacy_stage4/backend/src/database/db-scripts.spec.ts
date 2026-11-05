import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { listMigrations, sha256 } from './migration-runner';
import { isProduction, listSqlFiles } from './seeder-runner';
import { migrationDbConfig } from './db-scripts.config';

const baseEnv = {
  PORT: '3000',
  DB_HOST: '127.0.0.1',
  DB_PORT: '5432',
  DB_NAME: 'eduji_db',
  DB_USER: 'eduji_app_user',
  DB_PASSWORD: 'x',
  JWT_SECRET: 'super_secret_jwt_key_minimum_32_characters_for_eduji_dev',
  JWT_EXPIRES_IN: '15m',
  JWT_REFRESH_SECRET: 'super_secret_jwt_refresh_key_min_32_chars_for_dev',
  JWT_REFRESH_EXPIRES_IN: '7d',
};

function tempDir(files: string[]): string {
  const dir = mkdtempSync(join(tmpdir(), 'eduji-mig-'));
  for (const f of files) writeFileSync(join(dir, f), '-- sql');
  return dir;
}

describe('listMigrations', () => {
  it('returns up-migrations in numeric order and pairs the down file', () => {
    const dir = tempDir(['002_b.sql', '001_a.sql', '001_a.down.sql', 'README.md', '010_c.sql']);
    const list = listMigrations(dir);
    expect(list.map((m) => m.name)).toEqual(['001_a', '002_b', '010_c']);
    expect(list[0].downPath).toBe(join(dir, '001_a.down.sql'));
  });

  it('rejects duplicate migration numbers', () => {
    const dir = tempDir(['001_a.sql', '001_b.sql']);
    expect(() => listMigrations(dir)).toThrow(/Duplicate migration number 001/);
  });
});

describe('sha256', () => {
  it('is stable across CRLF/LF line endings', () => {
    expect(sha256('a\r\nb')).toBe(sha256('a\nb'));
  });
});

describe('seeder helpers', () => {
  it('treats only NODE_ENV=production as production', () => {
    expect(isProduction('production')).toBe(true);
    expect(isProduction(' Production ')).toBe(true);
    expect(isProduction('development')).toBe(false);
  });

  it('lists .sql files sorted and tolerates a missing directory', () => {
    const dir = tempDir(['002_x.sql', '001_y.sql', 'notes.txt']);
    expect(listSqlFiles(dir).map((p) => p.slice(-9))).toEqual(['001_y.sql', '002_x.sql']);
    expect(listSqlFiles(join(dir, 'missing'))).toEqual([]);
  });
});

describe('migrationDbConfig', () => {
  it('requires dedicated migration credentials', () => {
    expect(() => migrationDbConfig({ ...baseEnv })).toThrow(/DB_MIGRATION_USER is required/);
  });

  it('rejects the postgres superuser and the runtime role', () => {
    expect(() =>
      migrationDbConfig({ ...baseEnv, DB_MIGRATION_USER: 'postgres', DB_MIGRATION_PASSWORD: 'p' }),
    ).toThrow(/postgres superuser/);
    expect(() =>
      migrationDbConfig({ ...baseEnv, DB_MIGRATION_USER: 'eduji_app_user', DB_MIGRATION_PASSWORD: 'p' }),
    ).toThrow(/must differ/);
  });

  it('accepts the schema owner and never exposes the password in errors', () => {
    const { config } = migrationDbConfig({
      ...baseEnv,
      DB_MIGRATION_USER: 'eduji_db_owner',
      DB_MIGRATION_PASSWORD: 'owner-secret',
    });
    expect(config.user).toBe('eduji_db_owner');
    try {
      migrationDbConfig({ ...baseEnv, DB_MIGRATION_USER: 'postgres', DB_MIGRATION_PASSWORD: 'owner-secret' });
    } catch (e) {
      expect((e as Error).message).not.toContain('owner-secret');
    }
  });
});
