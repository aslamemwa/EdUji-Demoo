/**
 * E2E smoke test against the real local PostgreSQL 16 (eduji_db).
 * Requires backend/.env (or equivalent environment variables). Read-only:
 * it only runs SELECT statements.
 */
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Pool } from 'pg';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { DATABASE_POOL } from '../src/database/database.constants';

describe('Backend foundation (e2e)', () => {
  let app: INestApplication;
  let pool: Pool;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    pool = app.get<Pool>(DATABASE_POOL);
  });

  afterAll(async () => {
    await app?.close();
  });

  it('GET /api/v1/health returns 200 with database connected', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.services).toEqual({ database: 'connected' });
    expect(typeof res.body.timestamp).toBe('string');
  });

  it('applies security headers (helmet)', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('routes without the /api/v1 prefix are not served', async () => {
    await request(app.getHttpServer()).get('/health').expect(404);
  });

  it('runtime pool connects as eduji_app_user (not owner, not superuser)', async () => {
    const { rows } = await pool.query<{ current_user: string; rolsuper: boolean }>(
      `SELECT current_user, r.rolsuper FROM pg_roles r WHERE r.rolname = current_user`,
    );
    expect(rows[0].current_user).toBe('eduji_app_user');
    expect(rows[0].rolsuper).toBe(false);
  });

  it('runtime role cannot modify audit_logs (append-only)', async () => {
    const { rows } = await pool.query<{ upd: boolean; del: boolean; trunc: boolean; ins: boolean }>(
      `SELECT has_table_privilege('audit_logs','UPDATE')   AS upd,
              has_table_privilege('audit_logs','DELETE')   AS del,
              has_table_privilege('audit_logs','TRUNCATE') AS trunc,
              has_table_privilege('audit_logs','INSERT')   AS ins`,
    );
    expect(rows[0]).toEqual({ upd: false, del: false, trunc: false, ins: true });
  });
});
