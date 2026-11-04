import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as crypto from 'crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { DatabaseService } from '../src/database/database.service';

describe('Student Exam Taking Module (e2e)', () => {
  let app: INestApplication;
  let db: DatabaseService;
  let adminToken: string;
  let teacherToken: string;
  let class3AId: string;
  let subjectId: string;
  let student1IdentityToken: string;
  let student1Id: string;
  let student2IdentityToken: string;
  let student2Id: string;
  let testExamId: string;
  let examAccessId: string;
  let qMcId: string;
  let qTfId: string;
  let qShortId: string;
  let qEssayId: string;

  const deviceSessionA = '11111111-aaaa-4111-8111-111111111111';
  const deviceSessionB = '22222222-bbbb-4222-8222-222222222222';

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

    // 3. Fetch Class 3A & Subject
    const c3A = await db.query(`SELECT id FROM class_groups WHERE name = '3A' LIMIT 1`);
    class3AId = c3A.rows[0].id;
    const subj = await db.query(`SELECT id FROM subjects LIMIT 1`);
    subjectId = subj.rows[0].id;

    // 4. Verify Identity for Student 1 (Ahmad Fadhil)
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

    // 5. Verify Identity for Student 2 (Siti Aisyah)
    const std2Verify = await request(app.getHttpServer())
      .post('/api/v1/students/verify-identity')
      .send({
        class_group_id: class3AId,
        student_id: 'STD-2026-3A02',
        full_name: 'Siti Aisyah',
      })
      .expect(200);
    student2IdentityToken = std2Verify.body.data.identity_token;
    student2Id = std2Verify.body.data.student_uid;

    // 6. Reset Operational Session to OPEN
    await db.query(
      `UPDATE operational_sessions SET lock_time = '23:59:59', is_manually_closed = FALSE WHERE is_singleton = TRUE`,
    );

    // 7. Create Test Questions in Question Bank
    // Q1: Multiple Choice
    const q1Res = await request(app.getHttpServer())
      .post('/api/v1/questions')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        subject_id: subjectId,
        question_type: 'MULTIPLE_CHOICE',
        content: 'Berapakah 10 + 15?',
        weight: 25,
        attachment_ref: '/uploads/exams/addition.png',
        options: [
          { option_label: 'A', content: '25', is_correct: true, display_order: 1 },
          { option_label: 'B', content: '30', is_correct: false, display_order: 2 },
        ],
      })
      .expect(201);
    qMcId = q1Res.body.data.id;

    // Q2: True / False
    const q2Res = await request(app.getHttpServer())
      .post('/api/v1/questions')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        subject_id: subjectId,
        question_type: 'TRUE_FALSE',
        content: 'Matahari terbit dari sebelah barat.',
        weight: 25,
        answer_key: 'FALSE',
      })
      .expect(201);
    qTfId = q2Res.body.data.id;

    // Q3: Short Answer with D-64 Alt Keys
    const q3Res = await request(app.getHttpServer())
      .post('/api/v1/questions')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        subject_id: subjectId,
        question_type: 'SHORT_ANSWER',
        content: 'Siapakah bapak pendidikan nasional Indonesia?',
        weight: 25,
        answer_key: 'Ki Hajar Dewantara',
        alt_keys: ['Ki Hadjar Dewantara', 'Ki Hajar Dewantoro', 'R.M. Soewardi'],
      })
      .expect(201);
    qShortId = q3Res.body.data.id;

    // Q4: Essay
    const q4Res = await request(app.getHttpServer())
      .post('/api/v1/questions')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        subject_id: subjectId,
        question_type: 'ESSAY',
        content: 'Jelaskan manfaat belajar rajin setiap hari!',
        weight: 25,
      })
      .expect(201);
    qEssayId = q4Res.body.data.id;

    // 8. Create Exam Container
    const examRes = await request(app.getHttpServer())
      .post('/api/v1/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        title: 'E2E Ujian Pengerjaan Siswa ST4-08',
        subject_id: subjectId,
      })
      .expect(201);
    testExamId = examRes.body.data.id;

    // 9. Add Questions to Exam
    await request(app.getHttpServer())
      .post(`/api/v1/exams/${testExamId}/questions`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ question_id: qMcId, display_order: 1 })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/api/v1/exams/${testExamId}/questions`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ question_id: qTfId, display_order: 2 })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/api/v1/exams/${testExamId}/questions`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ question_id: qShortId, display_order: 3 })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/api/v1/exams/${testExamId}/questions`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ question_id: qEssayId, display_order: 4 })
      .expect(201);

    // 10. Open Exam Access for Class 3A
    const accessRes = await request(app.getHttpServer())
      .post('/api/v1/exam-access')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        exam_id: testExamId,
        class_group_id: class3AId,
        auto_open_at: '2026-01-01T00:00:00.000Z',
        auto_close_at: '2099-12-31T23:59:59.000Z',
      })
      .expect(201);
    examAccessId = accessRes.body.data.id;

    // Activate access
    await request(app.getHttpServer())
      .patch(`/api/v1/exam-access/${examAccessId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ access_status: 'OPEN' })
      .expect(200);
  });

  afterAll(async () => {
    // Reset operational session
    await db.query(
      `UPDATE operational_sessions SET lock_time = '16:00:00', is_manually_closed = FALSE WHERE is_singleton = TRUE`,
    );

    // Cleanup attempts, questions, exams
    if (testExamId) {
      await db.query(`DELETE FROM answers WHERE exam_id = $1`, [testExamId]);
      await db.query(`DELETE FROM idempotency_keys WHERE attempt_id IN (SELECT id FROM exam_attempts WHERE exam_id = $1)`, [testExamId]);
      await db.query(`DELETE FROM exam_attempts WHERE exam_id = $1`, [testExamId]);
      await db.query(`DELETE FROM exam_class_accesses WHERE exam_id = $1`, [testExamId]);
      await db.query(`DELETE FROM exam_questions WHERE exam_id = $1`, [testExamId]);
      await db.query(`DELETE FROM exams WHERE id = $1`, [testExamId]);
    }

    if (qMcId) await db.query(`DELETE FROM question_options WHERE question_id = $1`, [qMcId]);
    if (qMcId) await db.query(`DELETE FROM questions WHERE id = $1`, [qMcId]);
    if (qTfId) await db.query(`DELETE FROM questions WHERE id = $1`, [qTfId]);
    if (qShortId) await db.query(`DELETE FROM questions WHERE id = $1`, [qShortId]);
    if (qEssayId) await db.query(`DELETE FROM questions WHERE id = $1`, [qEssayId]);

    await app?.close();
  });

  // ============================================================================
  // TEST SUITE: ALUR LENGKAP PENGERJAAN SISWA
  // ============================================================================
  describe('Full Student Exam Taking Journey', () => {
    let attempt1Id: string;
    let attempt1Token: string;
    let attempt1TokenDeviceB: string;

    it('1. Start Exam: Siswa memulai ujian dan menerima butir soal tersanitasi mutlak (D-47, F-02)', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/v1/student-exam/exams/${testExamId}/start`)
        .set('Authorization', `Bearer ${student1IdentityToken}`)
        .send({ device_session_id: deviceSessionA })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.attempt_id).toBeDefined();
      expect(res.body.data.attempt_token).toBeDefined();
      expect(res.body.data.device_session_id).toBe(deviceSessionA);
      expect(res.body.data.attempt_number).toBe(1);

      attempt1Id = res.body.data.attempt_id;
      attempt1Token = res.body.data.attempt_token;

      // Verifikasi Media Prefetch Manifest F-02
      expect(res.body.data.media_assets).toBeInstanceOf(Array);
      expect(res.body.data.media_assets.length).toBeGreaterThanOrEqual(1);
      const mediaItem = res.body.data.media_assets[0];
      expect(mediaItem.url).toBe('/uploads/exams/addition.png');
      expect(mediaItem.mime_type).toBe('image/png');

      // Verifikasi Sanitasi Soal D-47 & D-64
      const questions = res.body.data.questions;
      expect(questions.length).toBe(4);

      for (const q of questions) {
        // DILARANG ADA KUNCI DAN BOBOT
        expect((q as any).answer_key).toBeUndefined();
        expect((q as any).alt_keys).toBeUndefined();
        expect((q as any).weight).toBeUndefined();
        expect((q as any).weight_override).toBeUndefined();

        // Opsi pilihan ganda DILARANG ada flag is_correct
        if (q.options && q.options.length > 0) {
          for (const opt of q.options) {
            expect((opt as any).is_correct).toBeUndefined();
            expect(opt.option_label).toBeDefined();
            expect(opt.content).toBeDefined();
          }
        }
      }
    });

    it('2. Prevent Duplicate Start: Siswa dilarang memulai ulang saat sesi IN_PROGRESS berjalan', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/v1/student-exam/exams/${testExamId}/start`)
        .set('Authorization', `Bearer ${student1IdentityToken}`)
        .send({ device_session_id: deviceSessionA })
        .expect(400);

      expect(res.body.message).toBe('EXAM_IN_PROGRESS_RESUME_REQUIRED');

      // Verifikasi kueri daftar ujian (A04) mendeteksi attempt IN_PROGRESS untuk pemulihan (Poin 4 / A15)
      const listRes = await request(app.getHttpServer())
        .get('/api/v1/student-exam/exams')
        .set('Authorization', `Bearer ${student1IdentityToken}`)
        .expect(200);

      expect(listRes.body.success).toBe(true);
      const targetExam = listRes.body.data.exams.find((e: any) => e.exam_id === testExamId);
      expect(targetExam).toBeDefined();
      expect(targetExam.has_in_progress_attempt).toBe(true);
      expect(targetExam.in_progress_attempt_id).toBe(attempt1Id);
    });

    it('3. Idempotent Autosave: Sinkronisasi jawaban batch idempoten dengan header Idempotency-Key (F-03, D-13)', async () => {
      const idempotencyKey1 = crypto.randomUUID();

      const autosaveBody = {
        device_session_id: deviceSessionA,
        answers: [
          {
            question_id: qMcId,
            answer_value: 'A',
            base_revision: 0,
            local_mutation_seq: 1,
            client_recorded_at: new Date().toISOString(),
          },
          {
            question_id: qTfId,
            answer_value: 'FALSE',
            base_revision: 0,
            local_mutation_seq: 2,
            client_recorded_at: new Date().toISOString(),
          },
        ],
      };

      // Request pertama
      const res1 = await request(app.getHttpServer())
        .put(`/api/v1/student-exam/attempts/${attempt1Id}/answers`)
        .set('Authorization', `Bearer ${attempt1Token}`)
        .set('Idempotency-Key', idempotencyKey1)
        .send(autosaveBody)
        .expect(200);

      expect(res1.body.success).toBe(true);
      expect(res1.body.data.attempt_id).toBe(attempt1Id);
      expect(res1.body.data.saved_count).toBe(2);
      expect(res1.body.data.conflict_count).toBe(0);
      expect(res1.body.data.synced_count).toBe(2);
      expect(Array.isArray(res1.body.data.results)).toBe(true);
      expect(res1.body.data.results.length).toBe(2);
      expect(res1.body.data.results[0]).toEqual(
        expect.objectContaining({
          question_id: qMcId,
          status: 'SAVED',
          server_revision: 1,
        }),
      );

      // Verifikasi idempotensi: request ulang identik dengan key sama
      const res2 = await request(app.getHttpServer())
        .put(`/api/v1/student-exam/attempts/${attempt1Id}/answers`)
        .set('Authorization', `Bearer ${attempt1Token}`)
        .set('Idempotency-Key', idempotencyKey1)
        .send(autosaveBody)
        .expect(200);

      expect(res2.body.data.attempt_id).toBe(attempt1Id);
      expect(res2.body.data.saved_count).toBe(2);
      expect(res2.body.data.conflict_count).toBe(0);
      expect(res2.body.data.synced_count).toBe(2);

      // Verifikasi penanganan konflik per-item saat base_revision usang
      const staleRevKey = crypto.randomUUID();
      const conflictBody = {
        device_session_id: deviceSessionA,
        answers: [
          {
            question_id: qMcId,
            answer_value: 'C',
            base_revision: 0, // Server sudah di revisi 1!
            local_mutation_seq: 3,
            client_recorded_at: new Date().toISOString(),
          },
        ],
      };
      const resConflict = await request(app.getHttpServer())
        .put(`/api/v1/student-exam/attempts/${attempt1Id}/answers`)
        .set('Authorization', `Bearer ${attempt1Token}`)
        .set('Idempotency-Key', staleRevKey)
        .send(conflictBody)
        .expect(200);

      expect(resConflict.body.data.saved_count).toBe(0);
      expect(resConflict.body.data.conflict_count).toBe(1);
      expect(resConflict.body.data.results[0].status).toBe('CONFLICT');
      expect(resConflict.body.data.results[0].server_revision).toBe(1);

      // Verifikasi mismatch payload dengan key sama ditolak HTTP 422
      const mismatchBody = {
        device_session_id: deviceSessionA,
        answers: [
          {
            question_id: qMcId,
            answer_value: 'B', // Payload beda!
            base_revision: 1,
          },
        ],
      };

      const resMismatch = await request(app.getHttpServer())
        .put(`/api/v1/student-exam/attempts/${attempt1Id}/answers`)
        .set('Authorization', `Bearer ${attempt1Token}`)
        .set('Idempotency-Key', idempotencyKey1)
        .send(mismatchBody)
        .expect(422);

      expect(resMismatch.body.message).toBe('IDEMPOTENCY_KEY_PAYLOAD_MISMATCH');
    });

    it('4. Multi-Device Transition (F-01): Siswa berpindah ke Tablet B dan Tablet A usang ditolak HTTP 409', async () => {
      // 1. Siswa resume di Tablet B
      const resumeRes = await request(app.getHttpServer())
        .post(`/api/v1/student-exam/attempts/${attempt1Id}/resume`)
        .set('Authorization', `Bearer ${student1IdentityToken}`)
        .send({ device_session_id: deviceSessionB })
        .expect(200);

      expect(resumeRes.body.success).toBe(true);
      expect(resumeRes.body.data.device_session_id).toBe(deviceSessionB);
      attempt1TokenDeviceB = resumeRes.body.data.attempt_token;

      // Jawaban yang tersimpan sebelumnya di server wajib terbawa
      const questions = resumeRes.body.data.questions;
      const qMc = questions.find((q: any) => q.id === qMcId);
      expect(qMc.current_answer).toBe('A');
      expect(qMc.server_revision).toBe(1);

      // 2. Tablet A mencoba autosave lagi (Stale Device Mutation)
      const staleAutosaveRes = await request(app.getHttpServer())
        .put(`/api/v1/student-exam/attempts/${attempt1Id}/answers`)
        .set('Authorization', `Bearer ${attempt1Token}`)
        .set('Idempotency-Key', crypto.randomUUID())
        .send({
          device_session_id: deviceSessionA, // Tablet A
          answers: [
            {
              question_id: qShortId,
              answer_value: 'Mencoba nulis dari tablet mati',
              base_revision: 0,
            },
          ],
        })
        .expect(409);

      expect(staleAutosaveRes.body.message).toBe('STALE_DEVICE_MUTATION');

      // 3. Tablet B sah mengirimkan sisa jawaban
      const validAutosaveB = await request(app.getHttpServer())
        .put(`/api/v1/student-exam/attempts/${attempt1Id}/answers`)
        .set('Authorization', `Bearer ${attempt1TokenDeviceB}`)
        .set('Idempotency-Key', crypto.randomUUID())
        .send({
          device_session_id: deviceSessionB,
          answers: [
            {
              question_id: qShortId,
              answer_value: '   ki   hadjar   dewantara  ', // Casing & space variation (D-64 alt_keys)
              base_revision: 0,
            },
            {
              question_id: qEssayId,
              answer_value: 'Belajar rajin membuat ilmu bertambah dan masa depan cerah.',
              base_revision: 0,
            },
          ],
        })
        .expect(200);

      expect(validAutosaveB.body.data.synced_count).toBe(2);
    });

    it('5. Final Submission & Auto-Scoring (D-47, D-54, D-64): Pengumpulan ujian dan kalkulasi nilai objektif', async () => {
      const submitKey = crypto.randomUUID();

      const submitRes = await request(app.getHttpServer())
        .post(`/api/v1/student-exam/attempts/${attempt1Id}/submit`)
        .set('Authorization', `Bearer ${attempt1TokenDeviceB}`)
        .set('Idempotency-Key', submitKey)
        .send({})
        .expect(200);

      expect(submitRes.body.success).toBe(true);
      expect(submitRes.body.data.state).toBe('SUBMITTED');
      expect(submitRes.body.data.arrival_status).toBe('ON_TIME');
      // Skor PG (25) + Skor TF (25) + Skor Short Answer D-64 (25) = 75.00
      expect(submitRes.body.data.provisional_score).toBe(75);
      expect(submitRes.body.data.unreviewed_essay_count).toBe(1);

      // Verifikasi fisik di PostgreSQL
      const { rows: dbAttempts } = await db.query(
        `SELECT state, arrival_status, provisional_score, grading_state FROM exam_attempts WHERE id = $1`,
        [attempt1Id],
      );
      expect(dbAttempts[0].state).toBe('SUBMITTED');
      expect(dbAttempts[0].arrival_status).toBe('ON_TIME');
      expect(Number(dbAttempts[0].provisional_score)).toBe(75);
      expect(dbAttempts[0].grading_state).toBe('NEEDS_REVIEW');

      // Verifikasi idempotensi submit ulang
      const resubmitRes = await request(app.getHttpServer())
        .post(`/api/v1/student-exam/attempts/${attempt1Id}/submit`)
        .set('Authorization', `Bearer ${attempt1TokenDeviceB}`)
        .set('Idempotency-Key', submitKey)
        .send({})
        .expect(200);

      expect(resubmitRes.body.data.provisional_score).toBe(75);
    });

    it('6. LATE Arrival Handling (D-33, D-63): Server tidak menolak kiriman saat ujian ditutup dan menandai LATE', async () => {
      // Siswa 2 memulai ujian
      const start2 = await request(app.getHttpServer())
        .post(`/api/v1/student-exam/exams/${testExamId}/start`)
        .set('Authorization', `Bearer ${student2IdentityToken}`)
        .send({ device_session_id: crypto.randomUUID() })
        .expect(200);

      const attempt2Id = start2.body.data.attempt_id;
      const attempt2Token = start2.body.data.attempt_token;

      // Admin menutup akses ujian di tengah jalan
      await request(app.getHttpServer())
        .patch(`/api/v1/exam-access/${examAccessId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ access_status: 'ACCESS_CLOSED' })
        .expect(200);

      // Siswa 2 mengumpulkan lembar jawaban saat status ujian telah ACCESS_CLOSED
      const submitLateRes = await request(app.getHttpServer())
        .post(`/api/v1/student-exam/attempts/${attempt2Id}/submit`)
        .set('Authorization', `Bearer ${attempt2Token}`)
        .set('Idempotency-Key', crypto.randomUUID())
        .send({
          answers: [
            {
              question_id: qMcId,
              answer_value: 'A',
              base_revision: 0,
            },
          ],
        })
        .expect(200);

      // SERVER TIDAK MENOLAK PAYLOAD (D-33)
      expect(submitLateRes.body.success).toBe(true);
      expect(submitLateRes.body.data.state).toBe('SUBMITTED');
      // Server menandai LATE (D-63)
      expect(submitLateRes.body.data.arrival_status).toBe('LATE');
      expect(submitLateRes.body.data.provisional_score).toBe(25);

      // Verifikasi fisik di PostgreSQL
      const { rows: dbLate } = await db.query(
        `SELECT arrival_status, has_late_answers, state FROM exam_attempts WHERE id = $1`,
        [attempt2Id],
      );
      expect(dbLate[0].arrival_status).toBe('LATE');
      expect(dbLate[0].has_late_answers).toBe(true);
      expect(dbLate[0].state).toBe('SUBMITTED');
    });

    it('7. Security: Request tanpa token attempt atau tanpa header Idempotency-Key ditolak', async () => {
      await request(app.getHttpServer())
        .put(`/api/v1/student-exam/attempts/${attempt1Id}/answers`)
        .set('Idempotency-Key', crypto.randomUUID())
        .send({ device_session_id: deviceSessionA, answers: [] })
        .expect(401);

      await request(app.getHttpServer())
        .post(`/api/v1/student-exam/attempts/${attempt1Id}/submit`)
        .set('Authorization', `Bearer ${attempt1Token}`)
        // Tanpa Idempotency-Key
        .send({})
        .expect(400);
    });
  });
});
