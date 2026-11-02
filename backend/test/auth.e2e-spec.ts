import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

describe('Auth Module (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('POST /api/v1/auth/login', () => {
    it('rejects invalid password with 401', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ usernameOrEmail: 'admin', password: 'WrongPassword123!' })
        .expect(401);

      expect(res.body.message).toBe('INVALID_CREDENTIALS');
    });

    it('rejects non-existent user with 401', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ usernameOrEmail: 'nonexistent_user', password: 'Password123!' })
        .expect(401);

      expect(res.body.message).toBe('INVALID_CREDENTIALS');
    });

    it('logs in admin successfully with username and returns access_token & cookie', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ usernameOrEmail: 'admin', password: 'AdminEduJi2026!' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(typeof res.body.data.access_token).toBe('string');
      expect(res.body.data.user.username).toBe('admin');
      expect(res.body.data.user.role).toBe('ADMIN');
      expect(res.body.data.user.password_hash).toBeUndefined();

      // Check HTTP-only cookie
      const rawCookies = res.headers['set-cookie'];
      const cookies = Array.isArray(rawCookies) ? rawCookies : [rawCookies];
      expect(cookies.some((c: string) => c?.includes('refresh_token='))).toBe(true);
    });

    it('logs in admin successfully with standard frontend payload { username, password }', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ username: 'admin', password: 'AdminEduJi2026!' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.user.username).toBe('admin');
    });

    it('logs in teacher successfully with email identifier', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ usernameOrEmail: 'guru@eduji.local', password: 'GuruEduJi2026!' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(typeof res.body.data.access_token).toBe('string');
      expect(res.body.data.user.username).toBe('guru');
      expect(res.body.data.user.role).toBe('TEACHER');
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    it('rejects refresh without cookie with 401', async () => {
      const res = await request(app.getHttpServer()).post('/api/v1/auth/refresh').expect(401);
      expect(res.body.message).toBe('REFRESH_TOKEN_REQUIRED');
    });

    it('issues a new access token when called with valid refresh_token cookie', async () => {
      const loginRes = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ usernameOrEmail: 'guru', password: 'GuruEduJi2026!' })
        .expect(200);

      const cookie = loginRes.headers['set-cookie'];

      const refreshRes = await request(app.getHttpServer())
        .post('/api/v1/auth/refresh')
        .set('Cookie', cookie)
        .expect(200);

      expect(refreshRes.body.success).toBe(true);
      expect(typeof refreshRes.body.data.access_token).toBe('string');
      expect(refreshRes.body.data.expires_in).toBe(900);

      const meRes = await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${refreshRes.body.data.access_token}`)
        .expect(200);

      expect(meRes.body.data.username).toBe('guru');
    });
  });

  describe('GET /api/v1/auth/me & POST /api/v1/auth/logout', () => {
    it('rejects /auth/me without Bearer token with 401', async () => {
      await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
    });

    it('returns current user profile with valid token, and revokes instantly on logout (D-52)', async () => {
      // 1. Login to obtain access token
      const loginRes = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ usernameOrEmail: 'admin', password: 'AdminEduJi2026!' })
        .expect(200);

      const token = loginRes.body.data.access_token;

      // 2. Access /auth/me
      const meRes = await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(meRes.body.success).toBe(true);
      expect(meRes.body.data.username).toBe('admin');
      expect(meRes.body.data.password_hash).toBeUndefined();

      // 3. Logout
      const logoutRes = await request(app.getHttpServer())
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(logoutRes.body.success).toBe(true);

      // 4. Verification of Instant Revocation (D-52):
      // The same token must now be rejected because token_version was incremented
      const revokedRes = await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(401);

      expect(revokedRes.body.message).toBe('TOKEN_REVOKED');
    });
  });
});
