import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Pool } from 'pg';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { DATABASE_POOL } from '../src/database/database.constants';

describe('Students Identity Verification (e2e)', () => {
  let app: INestApplication;
  let pool: Pool;
  let class3AId: string;
  let demoStudentId: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    pool = app.get<Pool>(DATABASE_POOL);

    // Fetch class 3A id
    const classRes = await pool.query<{ id: string }>(
      `SELECT id FROM class_groups WHERE name = '3A' LIMIT 1`,
    );
    class3AId = classRes.rows[0].id;

    // Fetch demo student
    const studentRes = await pool.query<{ id: string }>(
      `SELECT id FROM students WHERE student_id = 'STD-2026-3A01' LIMIT 1`,
    );
    demoStudentId = studentRes.rows[0].id;
  });

  afterAll(async () => {
    // Ensure student is active after tests
    if (demoStudentId) {
      await pool.query(`UPDATE students SET is_active = TRUE WHERE id = $1`, [demoStudentId]);
    }
    await app?.close();
  });

  it('rejects with 404 if student does not exist in class', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/students/verify-identity')
      .send({
        class_group_id: class3AId,
        student_id: 'NON-EXISTENT-ID',
        full_name: 'Ahmad Fadhil',
      })
      .expect(404);

    expect(res.body.message).toBe('STUDENT_NOT_FOUND');
  });

  it('rejects with 400 if student name does not match record (NAME_MISMATCH)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/students/verify-identity')
      .send({
        class_group_id: class3AId,
        student_id: 'STD-2026-3A01',
        full_name: 'Nama Yang Salah',
      })
      .expect(400);

    expect(res.body.message).toBe('NAME_MISMATCH');
  });

  it('successfully verifies student with casing and multiple spaces normalization', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/students/verify-identity')
      .send({
        class_group_id: class3AId,
        student_id: 'std-2026-3a01', // case-insensitive student_id
        full_name: '   ahmad    FADHIL   ', // whitespace & casing normalized
      })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.student_id).toBe('STD-2026-3A01');
    expect(res.body.data.class_group).toBe('3A');
    expect(typeof res.body.data.identity_token).toBe('string');
  });

  it('rejects deactivated student with 403 STUDENT_DEACTIVATED (D-62)', async () => {
    // Deactivate student temporarily
    await pool.query(`UPDATE students SET is_active = FALSE WHERE id = $1`, [demoStudentId]);

    const res = await request(app.getHttpServer())
      .post('/api/v1/students/verify-identity')
      .send({
        class_group_id: class3AId,
        student_id: 'STD-2026-3A01',
        full_name: 'Ahmad Fadhil',
      })
      .expect(403);

    expect(res.body.message).toBe('STUDENT_DEACTIVATED');

    // Restore active state
    await pool.query(`UPDATE students SET is_active = TRUE WHERE id = $1`, [demoStudentId]);
  });

  it('preserves student privacy: public roster returns name and class without student_id (Poin 8, D-58)', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/v1/students/roster?class_group_id=${class3AId}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);

    for (const item of res.body.data) {
      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('full_name');
      expect(item).toHaveProperty('class_name');
      // Field student_id (NIS credential) dilarang bocor pada endpoint publik
      expect(item.student_id).toBeUndefined();
    }
  });
});
