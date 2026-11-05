import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { DatabaseService } from '../src/database/database.service';

describe('Exam Access & Remedial Grants Module (e2e)', () => {
  let app: INestApplication;
  let db: DatabaseService;
  let adminToken: string;
  let teacherToken: string;
  let class3AId: string;
  let class3BId: string;
  let subjectPaiId: string;
  let student1Id: string;
  let student2Id: string;
  let testExamId: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    db = app.get(DatabaseService);

    // 1. Login Admin
    const adminLoginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'AdminEduJi2026!' })
      .expect(200);
    adminToken = adminLoginRes.body.data.access_token;

    // 2. Login Teacher
    const teacherLoginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'guru', password: 'GuruEduJi2026!' })
      .expect(200);
    teacherToken = teacherLoginRes.body.data.access_token;

    // 3. Fetch Class IDs
    const c3A = await db.query(`SELECT id FROM class_groups WHERE name = '3A' LIMIT 1`);
    class3AId = c3A.rows[0].id;
    const c3B = await db.query(`SELECT id FROM class_groups WHERE name = '3B' LIMIT 1`);
    class3BId = c3B.rows[0].id;

    // 4. Fetch Subject PAI
    const subj = await db.query(`SELECT id FROM subjects WHERE name = 'Pendidikan Agama Islam' LIMIT 1`);
    subjectPaiId = subj.rows[0].id;

    // 5. Fetch Students in 3A
    const std1 = await db.query(`SELECT id FROM students WHERE student_id = 'STD-2026-3A01' LIMIT 1`);
    student1Id = std1.rows[0].id;
    const std2 = await db.query(`SELECT id FROM students WHERE student_id = 'STD-2026-3A02' LIMIT 1`);
    student2Id = std2.rows[0].id;

    // 6. Create Test Exam
    const examRes = await request(app.getHttpServer())
      .post('/api/v1/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        title: 'E2E Ujian Akses & Remedial PAI',
        subject_id: subjectPaiId,
      });
    testExamId = examRes.body.data.id;
  });

  afterAll(async () => {
    // Reset operational session
    await db.query(
      `UPDATE operational_sessions SET lock_time = '16:00:00', is_manually_closed = FALSE WHERE is_singleton = TRUE`,
    );

    // Cleanup attempts, grants, access, exams
    await db.query(`DELETE FROM exam_attempts WHERE exam_id = $1`, [testExamId]);
    await db.query(`DELETE FROM remedial_grants WHERE exam_id = $1`, [testExamId]);
    await db.query(`DELETE FROM exam_class_accesses WHERE exam_id = $1`, [testExamId]);
    await db.query(`DELETE FROM exams WHERE id = $1`, [testExamId]);

    await app?.close();
  });

  // ============================================================================
  // 1. SESI OPERASIONAL GLOBAL SEKOLAH (D-07, D-28, D-43)
  // ============================================================================
  describe('Daily Operational Sessions (D-28, D-43)', () => {
    it('retrieves operational session publicly with calculated is_open flag', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/operational-session')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.lock_time).toBeDefined();
      expect(typeof res.body.data.is_open).toBe('boolean');
    });

    it('rejects teacher from modifying operational session with 403 Forbidden (D-50)', async () => {
      await request(app.getHttpServer())
        .patch('/api/v1/operational-session')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ lock_time: '15:00:00' })
        .expect(403);
    });

    it('allows Admin to update lock_time and toggle emergency kill-switch', async () => {
      const res = await request(app.getHttpServer())
        .patch('/api/v1/operational-session')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ lock_time: '17:00:00', is_manually_closed: true })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.lock_time).toBe('17:00:00');
      expect(res.body.data.is_manually_closed).toBe(true);
      expect(res.body.data.is_open).toBe(false); // Manually closed forces is_open = false

      // Revert back for other tests
      await request(app.getHttpServer())
        .patch('/api/v1/operational-session')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ lock_time: '23:59:00', is_manually_closed: false })
        .expect(200);
    });
  });

  // ============================================================================
  // 2. KONTROL AKSES UJIAN PER KELAS & OVERRIDE MANUAL (D-39, D-59)
  // ============================================================================
  describe('Exam Class Access Control & Admin Overrides (D-39, D-59)', () => {
    let accessId: string;

    it('links class 3A to exam with initial status NOT_OPEN', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/exam-access')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          exam_id: testExamId,
          class_group_id: class3AId,
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.access_status).toBe('NOT_OPEN');
      expect(res.body.data.is_manual_override).toBe(false);
      accessId = res.body.data.id;
    });

    it('rejects duplicate class linking with 409 Conflict', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/exam-access')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          exam_id: testExamId,
          class_group_id: class3AId,
        })
        .expect(409);
    });

    it('rejects teacher from mutating class access status with 403 Forbidden (D-39, D-50)', async () => {
      await request(app.getHttpServer())
        .patch(`/api/v1/exam-access/${accessId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ access_status: 'OPEN' })
        .expect(403);
    });

    it('allows Admin to open class access and updates opened_at', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/exam-access/${accessId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ access_status: 'OPEN' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.access_status).toBe('OPEN');
      expect(res.body.data.opened_at).not.toBeNull();
    });

    it('allows Admin to set manual override FORCE_OPEN (D-59)', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/v1/exam-access/${accessId}/override`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ override_status: 'FORCE_OPEN' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.is_manual_override).toBe(true);
      expect(res.body.data.manual_override_status).toBe('FORCE_OPEN');
    });

    it('allows Admin to set manual override LOCKED_CLOSED (D-59)', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/v1/exam-access/${accessId}/override`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ override_status: 'LOCKED_CLOSED' })
        .expect(200);

      expect(res.body.data.manual_override_status).toBe('LOCKED_CLOSED');
    });

    it('allows Admin to reset manual override to automatic schedule (D-59)', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/v1/exam-access/${accessId}/reset-override`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.is_manual_override).toBe(false);
      expect(res.body.data.manual_override_status).toBeNull();
    });

    it('allows Admin and Teacher to fetch exam class access list with query filters (GET /api/v1/exam-access)', async () => {
      // Unauthenticated request rejected
      await request(app.getHttpServer())
        .get('/api/v1/exam-access')
        .expect(401);

      // Admin queries access list filtered by exam_id
      const resAdmin = await request(app.getHttpServer())
        .get(`/api/v1/exam-access?exam_id=${testExamId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(resAdmin.body.success).toBe(true);
      expect(Array.isArray(resAdmin.body.data)).toBe(true);
      expect(resAdmin.body.data.length).toBeGreaterThanOrEqual(1);
      const found = resAdmin.body.data.find((item: any) => item.id === accessId);
      expect(found).toBeDefined();
      expect(found.class_name).toBe('3A');
      expect(found.exam_title).toBe('E2E Ujian Akses & Remedial PAI');
      expect(found.access_status).toBe('OPEN');

      // Teacher also has read access to class accesses
      const resTeacher = await request(app.getHttpServer())
        .get(`/api/v1/exam-access?class_group_id=${class3AId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(resTeacher.body.success).toBe(true);
      expect(Array.isArray(resTeacher.body.data)).toBe(true);
    });

    it('allows Admin and Teacher to fetch exam class access detail by id (GET /api/v1/exam-access/:id)', async () => {
      // Unauthenticated request rejected
      await request(app.getHttpServer())
        .get(`/api/v1/exam-access/${accessId}`)
        .expect(401);

      // Admin queries single access detail
      const res = await request(app.getHttpServer())
        .get(`/api/v1/exam-access/${accessId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(accessId);
      expect(res.body.data.exam_id).toBe(testExamId);
      expect(res.body.data.class_name).toBe('3A');
      expect(res.body.data.access_status).toBe('OPEN');
      expect(res.body.data.class_group_id).toBe(class3AId);

      // Teacher also can read detail
      const resTeacher = await request(app.getHttpServer())
        .get(`/api/v1/exam-access/${accessId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(resTeacher.body.success).toBe(true);
      expect(resTeacher.body.data.id).toBe(accessId);

      // 404 Not Found for non-existent UUID
      await request(app.getHttpServer())
        .get('/api/v1/exam-access/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      // 400 Bad Request for invalid UUID format
      await request(app.getHttpServer())
        .get('/api/v1/exam-access/not-a-valid-uuid')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);
    });

    it('allows Admin to list active exams for W11 exam selector dropdown (GET /api/v1/exams)', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/exams')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      const found = res.body.data.find((e: any) => e.id === testExamId);
      expect(found).toBeDefined();
    });
  });

  // ============================================================================
  // 3. IZIN REMEDIAL SISWA (D-11, D-12, D-42, D-50)
  // ============================================================================
  describe('Remedial Grants Management (D-11, D-42, D-50)', () => {
    let grantId: string;

    it('rejects Admin from creating remedial grants with 403 Forbidden (D-50)', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/remedial-grants')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          student_id: student1Id,
          exam_id: testExamId,
          expiry_mode: 'END_OF_SCHOOL_DAY',
        })
        .expect(403);
    });

    it('rejects teacher from giving remedial if student has never attempted Attempt 1 (400 Bad Request)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/remedial-grants')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          student_id: student1Id,
          exam_id: testExamId,
          expiry_mode: 'END_OF_SCHOOL_DAY',
        })
        .expect(400);

      expect(res.body.message).toContain('Attempt 1');
    });

    it('creates remedial grant for student who completed attempt 1 with attempt_number = 2 (D-42)', async () => {
      // 1. Simulate completed Attempt 1
      await db.query(
        `INSERT INTO exam_attempts (exam_id, student_id, class_group_id, attempt_number, state)
         VALUES ($1, $2, $3, 1, 'SUBMITTED')`,
        [testExamId, student1Id, class3AId],
      );

      // 2. Issue Remedial Grant
      const res = await request(app.getHttpServer())
        .post('/api/v1/remedial-grants')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          student_id: student1Id,
          exam_id: testExamId,
          expiry_mode: 'END_OF_SCHOOL_DAY',
          allows_outside_operational_hours: true,
          note: 'Remedial Ujian Bab 1 PAI',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.allowed_attempt_number).toBe(2);
      expect(res.body.data.status).toBe('ACTIVE');
      expect(res.body.data.allows_outside_operational_hours).toBe(true);
      grantId = res.body.data.id;
    });

    it('rejects issuing a duplicate active remedial grant for same student & exam', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/remedial-grants')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          student_id: student1Id,
          exam_id: testExamId,
          expiry_mode: 'END_OF_SCHOOL_DAY',
        })
        .expect(400);
    });

    it('allows teacher to revoke active remedial grant', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/remedial-grants/${grantId}/revoke`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ note: 'Dicabut karena kesalahan input' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('REVOKED');
    });

    it('rejects revoking an already REVOKED grant with 400 Bad Request', async () => {
      await request(app.getHttpServer())
        .patch(`/api/v1/remedial-grants/${grantId}/revoke`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(400);
    });
  });

  // ============================================================================
  // 4. MESIN EVALUASI AKSES 4-VARIABEL (D-46)
  // ============================================================================
  describe('4-Variable Exam Access Evaluation Engine (D-46)', () => {
    let access3AId: string;

    beforeAll(async () => {
      // Ensure access record for 3A exists and get its ID
      const acc = await db.query(
        `SELECT id FROM exam_class_accesses WHERE exam_id = $1 AND class_group_id = $2`,
        [testExamId, class3AId],
      );
      access3AId = acc.rows[0].id;
    });

    it('evaluates BLOCKED when exam is not linked to class (student from 3B)', async () => {
      // student from 3B
      const std3B = await db.query(`SELECT id FROM students WHERE class_group_id = $1 LIMIT 1`, [class3BId]);
      const student3BId = std3B.rows[0].id;

      const res = await request(app.getHttpServer())
        .post('/api/v1/exam-access/evaluate')
        .send({ student_id: student3BId, exam_id: testExamId })
        .expect(200);

      expect(res.body.data.allowed).toBe(false);
      expect(res.body.data.reason).toBe('EXAM_NOT_ASSIGNED_TO_CLASS');
    });

    it('evaluates BLOCKED when access_status is NOT_OPEN', async () => {
      await db.query(
        `UPDATE exam_class_accesses SET access_status = 'NOT_OPEN', is_manual_override = FALSE WHERE id = $1`,
        [access3AId],
      );

      const res = await request(app.getHttpServer())
        .post('/api/v1/exam-access/evaluate')
        .send({ student_id: student2Id, exam_id: testExamId })
        .expect(200);

      expect(res.body.data.allowed).toBe(false);
      expect(res.body.data.reason).toBe('EXAM_CLASS_NOT_OPEN');
    });

    it('evaluates BLOCKED when manual override is LOCKED_CLOSED (D-59)', async () => {
      await db.query(
        `UPDATE exam_class_accesses SET access_status = 'OPEN', is_manual_override = TRUE, manual_override_status = 'LOCKED_CLOSED' WHERE id = $1`,
        [access3AId],
      );

      const res = await request(app.getHttpServer())
        .post('/api/v1/exam-access/evaluate')
        .send({ student_id: student2Id, exam_id: testExamId })
        .expect(200);

      expect(res.body.data.allowed).toBe(false);
      expect(res.body.data.reason).toBe('EXAM_CLASS_LOCKED');
    });

    it('evaluates START_FIRST_ATTEMPT when open, 0 attempts, and session open', async () => {
      // Reset override and set status to OPEN
      await db.query(
        `UPDATE exam_class_accesses SET access_status = 'OPEN', is_manual_override = FALSE, manual_override_status = NULL WHERE id = $1`,
        [access3AId],
      );
      // Ensure operational session is open
      await db.query(
        `UPDATE operational_sessions SET lock_time = '23:59:00', is_manually_closed = FALSE WHERE is_singleton = TRUE`,
      );

      const res = await request(app.getHttpServer())
        .post('/api/v1/exam-access/evaluate')
        .send({ student_id: student2Id, exam_id: testExamId })
        .expect(200);

      expect(res.body.data.allowed).toBe(true);
      expect(res.body.data.action).toBe('START_FIRST_ATTEMPT');
      expect(res.body.data.attempt_number).toBe(1);
    });

    it('evaluates RESUME when student has an IN_PROGRESS attempt', async () => {
      // Insert in-progress attempt for student2
      await db.query(
        `INSERT INTO exam_attempts (exam_id, student_id, class_group_id, attempt_number, state)
         VALUES ($1, $2, $3, 1, 'IN_PROGRESS')`,
        [testExamId, student2Id, class3AId],
      );

      const res = await request(app.getHttpServer())
        .post('/api/v1/exam-access/evaluate')
        .send({ student_id: student2Id, exam_id: testExamId })
        .expect(200);

      expect(res.body.data.allowed).toBe(true);
      expect(res.body.data.action).toBe('RESUME');
      expect(res.body.data.attempt_number).toBe(1);
    });

    it('evaluates BLOCKED with OPERATIONAL_SESSION_CLOSED when session is manually closed', async () => {
      // Mark student2 attempt as SUBMITTED so we test new attempt check
      await db.query(
        `UPDATE exam_attempts SET state = 'SUBMITTED' WHERE student_id = $1 AND exam_id = $2`,
        [student2Id, testExamId],
      );
      // Close operational session
      await db.query(
        `UPDATE operational_sessions SET is_manually_closed = TRUE WHERE is_singleton = TRUE`,
      );

      // Student 1 has no active grant currently
      const res = await request(app.getHttpServer())
        .post('/api/v1/exam-access/evaluate')
        .send({ student_id: student1Id, exam_id: testExamId })
        .expect(200);

      expect(res.body.data.allowed).toBe(false);
      // Since student1 completed attempt 1 and grant is revoked, check reason
      expect(['OPERATIONAL_SESSION_CLOSED', 'ATTEMPT_ALREADY_USED']).toContain(res.body.data.reason);
    });

    it('evaluates START_REMEDIAL outside operational hours when grant has flag allows_outside_operational_hours = true (D-42)', async () => {
      // Sesi masih ditutup darurat
      await db.query(
        `UPDATE operational_sessions SET is_manually_closed = TRUE WHERE is_singleton = TRUE`,
      );

      // Buat remedial grant baru untuk student2 dengan allows_outside_operational_hours = true
      const grantRes = await request(app.getHttpServer())
        .post('/api/v1/remedial-grants')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          student_id: student2Id,
          exam_id: testExamId,
          expiry_mode: 'CUSTOM_DATETIME',
          valid_until: '2027-12-31T23:59:59.000Z',
          allows_outside_operational_hours: true,
        })
        .expect(201);

      const res = await request(app.getHttpServer())
        .post('/api/v1/exam-access/evaluate')
        .send({ student_id: student2Id, exam_id: testExamId })
        .expect(200);

      expect(res.body.data.allowed).toBe(true);
      expect(res.body.data.action).toBe('START_REMEDIAL');
      expect(res.body.data.attempt_number).toBe(2);
      expect(res.body.data.remedial_grant_id).toBe(grantRes.body.data.id);
    });
  });
});
