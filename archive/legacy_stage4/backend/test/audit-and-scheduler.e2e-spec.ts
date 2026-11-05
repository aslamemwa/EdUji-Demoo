import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { DatabaseService } from '../src/database/database.service';

describe('Audit Logs, Security Events, and Scheduler Module (e2e)', () => {
  let app: INestApplication;
  let db: DatabaseService;
  let adminToken: string;
  let teacherToken: string;
  let adminUserId: string;
  let teacherUserId: string;
  let student1IdentityToken: string;
  let student1Id: string;
  let class3AId: string;
  let class3BId: string;
  let subjectId: string;
  let testExamId: string;
  let testAttemptId: string;
  let accessAutoOpenId: string;
  let accessAutoCloseId: string;
  let accessManualOverrideId: string;
  let overrideExamId: string;

  beforeAll(async () => {
    try {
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
      adminUserId = adminLoginRes.body.data.user.id;

      // 2. Login Teacher
      const teacherLoginRes = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ username: 'guru', password: 'GuruEduJi2026!' })
        .expect(200);
      teacherToken = teacherLoginRes.body.data.access_token;
      teacherUserId = teacherLoginRes.body.data.user.id;

      // 3. Fetch Class 3A & 3B
      const c3A = await db.query(`SELECT id FROM class_groups WHERE name = '3A' LIMIT 1`);
      class3AId = c3A.rows[0].id;
      const c3B = await db.query(`SELECT id FROM class_groups WHERE name = '3B' LIMIT 1`);
      class3BId = c3B.rows[0].id;

      // 4. Fetch Subject
      const subj = await db.query(`SELECT id FROM subjects LIMIT 1`);
      subjectId = subj.rows[0].id;

      // 5. Verify Identity for Student 1 (Ahmad Fadhil)
      const std1Verify = await request(app.getHttpServer())
        .post('/api/v1/students/verify-identity')
        .send({
          class_group_id: class3AId,
          student_id: 'STD-2026-3A01',
          full_name: 'Ahmad Fadhil',
        })
        .expect(200);
      student1IdentityToken = std1Verify.body.data.identity_token;
      student1Id = std1Verify.body.data.student_uid;

      // 6. Create Test Exam
      const examRes = await request(app.getHttpServer())
        .post('/api/v1/exams')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'Audit-Scheduler Test Exam',
          subject_id: subjectId,
        })
        .expect(201);
      testExamId = examRes.body.data.id;

      // 7. Create Exam Class Access (Class 3A: NOT_OPEN, auto_open_at in past -> satisfies FK and tests auto-open)
      const openAcc = await db.query(
        `INSERT INTO exam_class_accesses (
           exam_id, class_group_id, access_status, auto_open_at, is_manual_override
         )
         VALUES ($1, $2, 'NOT_OPEN', NOW() - interval '10 minutes', FALSE)
         RETURNING id`,
        [testExamId, class3AId],
      );
      accessAutoOpenId = openAcc.rows[0].id;

      // 8. Create Test Attempt in database for idempotency & security events FK
      const attemptRes = await db.query(
        `INSERT INTO exam_attempts (
           exam_id, student_id, class_group_id, attempt_number, state, started_at
         )
         VALUES ($1, $2, $3, 1, 'IN_PROGRESS', NOW())
         RETURNING id`,
        [testExamId, student1Id, class3AId],
      );
      testAttemptId = attemptRes.rows[0].id;
    } catch (err) {
      if (app) await app.close();
      throw err;
    }
  });

  afterAll(async () => {
    try {
      // Cleanup security events
      await db.query(`DELETE FROM security_events WHERE exam_attempt_id = $1 OR student_id = $2`, [
        testAttemptId,
        student1Id,
      ]);

      // Cleanup idempotency keys
      await db.query(`DELETE FROM idempotency_keys WHERE attempt_id = $1`, [testAttemptId]);

      // Cleanup attempts, remedial grants, exam class accesses, exams
      await db.query(`DELETE FROM exam_attempts WHERE exam_id = $1`, [testExamId]);
      await db.query(`DELETE FROM remedial_grants WHERE exam_id = $1`, [testExamId]);
      await db.query(`DELETE FROM exam_class_accesses WHERE exam_id = $1`, [testExamId]);
      await db.query(`DELETE FROM exams WHERE id = $1`, [testExamId]);

      if (overrideExamId) {
        await db.query(`DELETE FROM exam_class_accesses WHERE exam_id = $1`, [overrideExamId]);
        await db.query(`DELETE FROM exams WHERE id = $1`, [overrideExamId]);
      }
    } finally {
      await app?.close();
    }
  });

  // ============================================================================
  // 1. MODUL AUDIT LOG APPEND-ONLY (D-20)
  // ============================================================================
  describe('Audit Log Append-Only Module (D-20)', () => {
    let createdLogId: string;

    it('allows Admin to record an audit log entry', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/audit-logs')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          action: 'ACCESS_OVERRIDE_TEST',
          entity_type: 'EXAM_CLASS_ACCESS',
          entity_id: randomUUID(),
          reason: 'Perpanjangan darurat karena padam listrik',
          payload_before: { access_status: 'OPEN', auto_close_at: '2026-11-02T10:00:00Z' },
          payload_after: { access_status: 'OPEN', auto_close_at: '2026-11-02T11:00:00Z', is_manual_override: true },
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBeDefined();
      expect(res.body.data.action).toBe('ACCESS_OVERRIDE_TEST');
      expect(res.body.data.actor_user_id).toBe(adminUserId);
      createdLogId = res.body.data.id;
    });

    it('rejects Teacher from recording an audit log entry with 403 Forbidden', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/audit-logs')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          action: 'ACCESS_OVERRIDE_TEST',
          entity_type: 'EXAM_CLASS_ACCESS',
        })
        .expect(403);
    });

    it('allows Admin to query audit logs with pagination and filters', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/audit-logs')
        .query({
          action: 'ACCESS_OVERRIDE_TEST',
          entity_type: 'EXAM_CLASS_ACCESS',
          limit: 10,
        })
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(res.body.meta.total).toBeGreaterThanOrEqual(1);

      const found = res.body.data.find((log: any) => log.id === createdLogId);
      expect(found).toBeDefined();
      expect(found.action).toBe('ACCESS_OVERRIDE_TEST');
      expect(found.actor_name).toBeDefined();
    });

    it('rejects Teacher from querying audit logs with 403 Forbidden', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/audit-logs')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(403);
    });

    it('rejects unauthenticated requests to audit logs with 401 Unauthorized', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/audit-logs')
        .expect(401);
    });
  });

  // ============================================================================
  // 2. MODUL SECURITY EVENTS (D-21, D-22, F-01)
  // ============================================================================
  describe('Security Events Module (D-21, D-22, F-01)', () => {
    let recordedEventId: string;

    it('allows Student to report an anomaly event (APP_SWITCH_DETECTED)', async () => {
      const clientTimestamp = new Date().toISOString();
      const res = await request(app.getHttpServer())
        .post('/api/v1/security-events')
        .set('Authorization', `Bearer ${student1IdentityToken}`)
        .send({
          exam_attempt_id: testAttemptId,
          event_type: 'APP_SWITCH_DETECTED',
          detail: 'Siswa beralih ke aplikasi perpesanan selama 15 detik',
          client_reported_at: clientTimestamp,
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBeDefined();
      expect(res.body.data.event_type).toBe('APP_SWITCH_DETECTED');
      expect(res.body.data.occurred_at).toBeDefined();
      recordedEventId = res.body.data.id;

      // Verify that student_id was correctly bound from the student identity token
      const checkDb = await db.query(`SELECT student_id FROM security_events WHERE id = $1`, [
        recordedEventId,
      ]);
      expect(checkDb.rows[0].student_id).toBe(student1Id);
    });

    it('rejects unauthenticated requests to record security event with 401 Unauthorized', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/security-events')
        .send({
          event_type: 'UNAUTHORIZED_ACCESS_ATTEMPT',
          detail: 'No token supplied',
        })
        .expect(401);
    });

    it('allows Teacher and Admin to view security events with student details', async () => {
      // Teacher view
      const teacherRes = await request(app.getHttpServer())
        .get('/api/v1/security-events')
        .query({
          exam_attempt_id: testAttemptId,
        })
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(teacherRes.body.success).toBe(true);
      expect(teacherRes.body.data.length).toBeGreaterThanOrEqual(1);
      const event = teacherRes.body.data.find((e: any) => e.id === recordedEventId);
      expect(event).toBeDefined();
      expect(event.student_name).toBe('Ahmad Fadhil');
      expect(event.student_nis).toBe('STD-2026-3A01');

      // Admin view
      const adminRes = await request(app.getHttpServer())
        .get('/api/v1/security-events')
        .query({
          event_type: 'APP_SWITCH_DETECTED',
        })
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(adminRes.body.success).toBe(true);
      expect(adminRes.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('rejects Student from viewing security events endpoint with 401 Unauthorized', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/security-events')
        .set('Authorization', `Bearer ${student1IdentityToken}`)
        .expect(401);
    });
  });

  // ============================================================================
  // 3. BACKGROUND SCHEDULER WORKER (D-59, OQ-33, D-42)
  // ============================================================================
  describe('Background Scheduler Worker (D-59, OQ-33, D-42)', () => {
    let expiredKey: string;
    let activeKey: string;
    let expiredGrantId: string;
    let activeGrantId: string;

    beforeAll(async () => {
      // 1. Setup Exam Class Accesses
      // Access 1: NOT_OPEN on class3A was already created in top-level beforeAll (accessAutoOpenId)

      // Access 2: OPEN, auto_close_at in the past -> should transition to ACCESS_CLOSED
      const closeAcc = await db.query(
        `INSERT INTO exam_class_accesses (
           exam_id, class_group_id, access_status, auto_open_at, auto_close_at, is_manual_override
         )
         VALUES ($1, $2, 'OPEN', NOW() - interval '20 minutes', NOW() - interval '5 minutes', FALSE)
         RETURNING id`,
        [testExamId, class3BId],
      );
      accessAutoCloseId = closeAcc.rows[0].id;

      // Access 3 (D-59): Another exam with is_manual_override = TRUE -> MUST NOT BE MODIFIED!
      // Create a temporary exam for class 3A to avoid unique (exam_id, class_group_id) conflict
      const overrideExamRes = await db.query(
        `INSERT INTO exams (title, subject_id, created_by) VALUES ('Exam D59 Override Test', $1, $2) RETURNING id`,
        [subjectId, teacherUserId],
      );
      overrideExamId = overrideExamRes.rows[0].id;

      const overrideAcc = await db.query(
        `INSERT INTO exam_class_accesses (
           exam_id, class_group_id, access_status, auto_open_at, is_manual_override, manual_override_status
         )
         VALUES ($1, $2, 'NOT_OPEN', NOW() - interval '10 minutes', TRUE, 'LOCKED_CLOSED')
         RETURNING id`,
        [overrideExamId, class3AId],
      );
      accessManualOverrideId = overrideAcc.rows[0].id;

      // 2. Setup Idempotency Keys (OQ-33)
      expiredKey = randomUUID();
      activeKey = randomUUID();

      await db.query(
        `INSERT INTO idempotency_keys (
           key, scope, attempt_id, request_hash, status, expires_at
         )
         VALUES
           ($1, 'AUTOSAVE_ANSWERS', $2, 'hash-expired', 'COMPLETED', NOW() - interval '1 hour'),
           ($3, 'AUTOSAVE_ANSWERS', $2, 'hash-active', 'COMPLETED', NOW() + interval '2 hours')`,
        [expiredKey, testAttemptId, activeKey],
      );

      // 3. Setup Remedial Grants (D-42)
      // Student has attempt 1 from beforeAll. We can insert remedial grants with allowed_attempt_number = 2 & 3
      const expiredGrantRes = await db.query(
        `INSERT INTO remedial_grants (
           student_id, exam_id, allowed_attempt_number, granted_by, status,
           expiry_mode, valid_until
         )
         VALUES ($1, $2, 2, $3, 'ACTIVE', 'CUSTOM_DATETIME', NOW() - interval '10 minutes')
         RETURNING id`,
        [student1Id, testExamId, teacherUserId],
      );
      expiredGrantId = expiredGrantRes.rows[0].id;

      const activeGrantRes = await db.query(
        `INSERT INTO remedial_grants (
           student_id, exam_id, allowed_attempt_number, granted_by, status,
           expiry_mode, valid_until
         )
         VALUES ($1, $2, 3, $3, 'ACTIVE', 'CUSTOM_DATETIME', NOW() + interval '2 hours')
         RETURNING id`,
        [student1Id, testExamId, teacherUserId],
      );
      activeGrantId = activeGrantRes.rows[0].id;
    });

    it('rejects non-admin from triggering manual scheduler evaluation with 403 Forbidden', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/scheduler/run-evaluations')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(403);
    });

    it('allows Admin to trigger scheduler evaluation and processes all routines cleanly', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/scheduler/run-evaluations')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.opened_accesses).toBeGreaterThanOrEqual(1);
      expect(res.body.data.closed_accesses).toBeGreaterThanOrEqual(1);
      expect(res.body.data.purged_idempotency_keys).toBeGreaterThanOrEqual(1);
      expect(res.body.data.expired_remedial_grants).toBeGreaterThanOrEqual(1);
      expect(res.body.data.executed_at).toBeDefined();

      // 1. Verify Auto-Open Transition
      const checkOpen = await db.query(`SELECT access_status, opened_at FROM exam_class_accesses WHERE id = $1`, [
        accessAutoOpenId,
      ]);
      expect(checkOpen.rows[0].access_status).toBe('OPEN');
      expect(checkOpen.rows[0].opened_at).not.toBeNull();

      // 2. Verify Auto-Close Transition (ACCESS_CLOSED status)
      const checkClose = await db.query(`SELECT access_status, closed_at FROM exam_class_accesses WHERE id = $1`, [
        accessAutoCloseId,
      ]);
      expect(checkClose.rows[0].access_status).toBe('ACCESS_CLOSED');
      expect(checkClose.rows[0].closed_at).not.toBeNull();

      // 3. Verify D-59 Protection: Manual Override row remains UNTOUCHED
      const checkOverride = await db.query(
        `SELECT access_status, is_manual_override, manual_override_status FROM exam_class_accesses WHERE id = $1`,
        [accessManualOverrideId],
      );
      expect(checkOverride.rows[0].access_status).toBe('NOT_OPEN');
      expect(checkOverride.rows[0].is_manual_override).toBe(true);
      expect(checkOverride.rows[0].manual_override_status).toBe('LOCKED_CLOSED');

      // 4. Verify Idempotency TTL Purge (OQ-33)
      const checkExpiredKey = await db.query(`SELECT key FROM idempotency_keys WHERE key = $1`, [expiredKey]);
      expect(checkExpiredKey.rows.length).toBe(0);

      const checkActiveKey = await db.query(`SELECT key FROM idempotency_keys WHERE key = $1`, [activeKey]);
      expect(checkActiveKey.rows.length).toBe(1);

      // 5. Verify Remedial Grant Expiration (D-42)
      const checkExpiredGrant = await db.query(`SELECT status FROM remedial_grants WHERE id = $1`, [expiredGrantId]);
      expect(checkExpiredGrant.rows[0].status).toBe('EXPIRED');

      const checkActiveGrant = await db.query(`SELECT status FROM remedial_grants WHERE id = $1`, [activeGrantId]);
      expect(checkActiveGrant.rows[0].status).toBe('ACTIVE');
    });
  });
});
