import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { DatabaseService } from '../src/database/database.service';

describe('Questions & Exams Module (e2e)', () => {
  let app: INestApplication;
  let db: DatabaseService;
  let adminToken: string;
  let teacherToken: string;
  let teacherUserId: string;
  let studentToken: string;
  let subjectPaiId: string;
  let class3AId: string;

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
    teacherUserId = teacherLoginRes.body.data.user.id;

    // 3. Fetch seeded class 3A ID
    const classRes = await db.query(
      `SELECT id FROM class_groups WHERE name = '3A' LIMIT 1`,
    );
    class3AId = classRes.rows[0].id;

    // 4. Fetch seeded PAI subject ID
    const subjectRes = await db.query(
      `SELECT id FROM subjects WHERE name = 'Pendidikan Agama Islam' LIMIT 1`,
    );
    subjectPaiId = subjectRes.rows[0].id;

    // 5. Verify Student Identity to acquire student token
    const studentLoginRes = await request(app.getHttpServer())
      .post('/api/v1/students/verify-identity')
      .send({
        class_group_id: class3AId,
        student_id: 'STD-2026-3A01',
        full_name: 'Ahmad Fadhil',
      })
      .expect(200);
    studentToken = studentLoginRes.body.data.identity_token;
  });

  afterAll(async () => {
    // Cleanup any lingering exam questions, exams, and questions created by e2e test
    await db.query(`DELETE FROM exam_questions WHERE exam_id IN (SELECT id FROM exams WHERE title LIKE 'E2E %')`);
    await db.query(`DELETE FROM exams WHERE title LIKE 'E2E %'`);
    await db.query(`DELETE FROM questions WHERE content LIKE 'E2E %'`);
    await app?.close();
  });

  // ============================================================================
  // 1. RBAC & KEAMANAN OTORISASI (D-40, D-50)
  // ============================================================================
  describe('RBAC Authorization Security (D-40, D-50)', () => {
    it('rejects unauthenticated requests with 401 Unauthorized', async () => {
      await request(app.getHttpServer()).get('/api/v1/questions').expect(401);
      await request(app.getHttpServer()).get('/api/v1/exams').expect(401);
    });

    it('rejects student tokens from accessing questions and exams endpoints (401/403)', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/questions')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(401); // Student token fails staff JwtStrategy because student is not in users table

      await request(app.getHttpServer())
        .get('/api/v1/exams')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(401);

      await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'ESSAY',
          content: 'E2E Hack content',
        })
        .expect(401);
    });

    it('allows both Teacher and Admin to view/list questions and exams (D-40, D-71)', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/v1/questions')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/v1/exams')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/v1/exams')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });

    it('rejects Admin from creating questions with 403 Forbidden (D-50 exclusive teacher authority)', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'ESSAY',
          content: 'E2E Admin unauthorized question creation',
        })
        .expect(403);
    });

    it('rejects Admin from creating exams with 403 Forbidden (D-50 exclusive teacher authority)', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/exams')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'E2E Admin unauthorized exam creation',
          subject_id: subjectPaiId,
        })
        .expect(403);
    });
  });

  // ============================================================================
  // 2. PEMBUATAN 4 TIPE BUTIR SOAL & MULTI-KUNCI NORMALISASI D-64
  // ============================================================================
  describe('Question Bank & Multi-Key Normalization (D-64)', () => {
    let shortAnswerId: string;
    let multipleChoiceId: string;
    let trueFalseId: string;
    let essayId: string;

    it('creates MULTIPLE_CHOICE question with options', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'MULTIPLE_CHOICE',
          content: 'E2E Rukun Islam yang kedua adalah...',
          weight: 1.0,
          answer_key: 'B',
          options: [
            { option_label: 'A', content: 'Syahadat' },
            { option_label: 'B', content: 'Shalat', is_correct: true },
            { option_label: 'C', content: 'Zakat' },
            { option_label: 'D', content: 'Puasa' },
          ],
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.question_type).toBe('MULTIPLE_CHOICE');
      expect(res.body.data.options.length).toBe(4);
      expect(res.body.data.alt_keys).toEqual([]);
      multipleChoiceId = res.body.data.id;
    });

    it('creates TRUE_FALSE question', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'TRUE_FALSE',
          content: 'E2E Shalat Subuh terdiri dari dua rakaat.',
          weight: 1.0,
          answer_key: 'TRUE',
          options: [
            { option_label: 'A', content: 'Benar', is_correct: true },
            { option_label: 'B', content: 'Salah', is_correct: false },
          ],
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.question_type).toBe('TRUE_FALSE');
      trueFalseId = res.body.data.id;
    });

    it('creates SHORT_ANSWER with normalized multi-keys and deduplication (D-64)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'SHORT_ANSWER',
          content: 'E2E Kitab suci yang diturunkan kepada Nabi Muhammad SAW adalah...',
          weight: 2.0,
          answer_key: "Al-Qur'an",
          alt_keys: [
            '  Al Quran  ',
            'Alquran',
            'al-quran',
            'AL QURAN', // Duplikasi case-insensitive
            '   ',       // Whitespace kosong wajib dibuang
          ],
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.question_type).toBe('SHORT_ANSWER');
      expect(res.body.data.answer_key).toBe("Al-Qur'an");
      // Harus ter-deduplikasi dan ter-trim (D-64)
      expect(res.body.data.alt_keys).toEqual(['Al Quran', 'Alquran', 'al-quran']);
      shortAnswerId = res.body.data.id;

      // Verifikasi fisik di PostgreSQL
      const dbCheck = await db.query(
        `SELECT alt_keys FROM questions WHERE id = $1`,
        [shortAnswerId],
      );
      expect(dbCheck.rows[0].alt_keys).toEqual(['Al Quran', 'Alquran', 'al-quran']);
    });

    it('creates ESSAY question with rubric note', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'ESSAY',
          content: 'E2E Jelaskan hikmah puasa Ramadhan!',
          weight: 5.0,
          answer_key: 'Siswa menyebutkan minimal 3 hikmah: melatih sabar, empati, sehat.',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.question_type).toBe('ESSAY');
      essayId = res.body.data.id;
    });

    it('rejects invalid question_type with 400 Bad Request', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'MATCHING_PAIRS', // Not supported
          content: 'E2E Invalid Type',
        })
        .expect(400);
    });

    it('rejects negative weight with 400 Bad Request', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'ESSAY',
          content: 'E2E Negative Weight',
          weight: -1.5,
        })
        .expect(400);
    });

    it('queries question list with filters', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/questions?subject_id=${subjectPaiId}&question_type=SHORT_ANSWER`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      const found = res.body.data.find((q: any) => q.id === shortAnswerId);
      expect(found).toBeDefined();
    });

    it('updates question content and alt_keys', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/questions/${shortAnswerId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          weight: 2.5,
          alt_keys: ['Al-Quranul Karim', 'Al Quran'],
        })
        .expect(200);

      expect(res.body.data.weight).toBe('2.50');
      expect(res.body.data.alt_keys).toEqual(['Al-Quranul Karim', 'Al Quran']);
    });
  });

  // ============================================================================
  // 3. WADAH UJIAN GURU & ASOSIASI BUTIR SOAL (OQ-25 SNAPSHOT & DISPLAY ORDER)
  // ============================================================================
  describe('Exam Containers & Question Snapshot (OQ-25)', () => {
    let examId: string;
    let question1Id: string;
    let question2Id: string;
    let question3Id: string;

    beforeAll(async () => {
      // Create 3 questions for testing
      const q1 = await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'MULTIPLE_CHOICE',
          content: 'E2E Soal Ujian 1',
          weight: 1.0,
          answer_key: 'A',
        });
      question1Id = q1.body.data.id;

      const q2 = await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'SHORT_ANSWER',
          content: 'E2E Soal Ujian 2',
          weight: 2.0,
          answer_key: 'Kunci 2',
          alt_keys: ['Kunci Alt 2'],
        });
      question2Id = q2.body.data.id;

      const q3 = await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'ESSAY',
          content: 'E2E Soal Ujian 3',
          weight: 3.0,
        });
      question3Id = q3.body.data.id;
    });

    it('creates an exam container and records creator as current teacher', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/exams')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'E2E Penilaian Harian PAI Semester 1',
          subject_id: subjectPaiId,
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('E2E Penilaian Harian PAI Semester 1');
      expect(res.body.data.created_by).toBe(teacherUserId);
      examId = res.body.data.id;
    });

    it('links a question to exam and freezes question_snapshot (OQ-25)', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/v1/exams/${examId}/questions`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          question_id: question1Id,
          display_order: 1,
          weight_override: 1.5,
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.display_order).toBe(1);
      expect(res.body.data.weight_override).toBe('1.50');
      expect(res.body.data.question_snapshot).toBeDefined();
      expect(res.body.data.question_snapshot.content).toBe('E2E Soal Ujian 1');

      // Verify in DB that question_snapshot JSONB is populated
      const dbCheck = await db.query(
        `SELECT question_snapshot FROM exam_questions WHERE exam_id = $1 AND question_id = $2`,
        [examId, question1Id],
      );
      expect(dbCheck.rows[0].question_snapshot.content).toBe('E2E Soal Ujian 1');
    });

    it('batch adds remaining questions atomically with sequential display_order', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/v1/exams/${examId}/questions/batch`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          questions: [
            { question_id: question2Id },
            { question_id: question3Id },
          ],
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.count).toBe(2);
      expect(res.body.data[0].display_order).toBe(2);
      expect(res.body.data[1].display_order).toBe(3);
    });

    it('rejects adding duplicate question to the same exam with 409 Conflict', async () => {
      await request(app.getHttpServer())
        .post(`/api/v1/exams/${examId}/questions`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          question_id: question1Id,
        })
        .expect(409);
    });

    it('retrieves exam detail with ordered questions list', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/exams/${examId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.questions.length).toBe(3);
      expect(res.body.data.questions[0].display_order).toBe(1);
      expect(res.body.data.questions[1].display_order).toBe(2);
      expect(res.body.data.questions[2].display_order).toBe(3);
    });

    it('reorders questions atomically without display_order unique constraint collision', async () => {
      // Swap question 1 (was 1, now 3) and question 3 (was 3, now 1)
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/exams/${examId}/questions/reorder`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          items: [
            { question_id: question3Id, display_order: 1 },
            { question_id: question2Id, display_order: 2 },
            { question_id: question1Id, display_order: 3 },
          ],
        })
        .expect(200);

      expect(res.body.success).toBe(true);

      // Verify the new order via GET detail
      const detailRes = await request(app.getHttpServer())
        .get(`/api/v1/exams/${examId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(detailRes.body.data.questions[0].question_id).toBe(question3Id);
      expect(detailRes.body.data.questions[0].display_order).toBe(1);
      expect(detailRes.body.data.questions[2].question_id).toBe(question1Id);
      expect(detailRes.body.data.questions[2].display_order).toBe(3);
    });

    it('unlinks a question from the exam container', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/v1/exams/${examId}/questions/${question1Id}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);

      const check = await db.query(
        `SELECT id FROM exam_questions WHERE exam_id = $1 AND question_id = $2`,
        [examId, question1Id],
      );
      expect(check.rows.length).toBe(0);
    });

    it('allows Admin to list active exams and filter by subject/archived status for W11 exam selector dropdown (GET /api/v1/exams)', async () => {
      // 1. List all exams with Admin token
      const res = await request(app.getHttpServer())
        .get('/api/v1/exams')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      const found = res.body.data.find((e: any) => e.id === examId);
      expect(found).toBeDefined();
      expect(found.title).toBe('E2E Penilaian Harian PAI Semester 1');
      expect(found.subject_id).toBe(subjectPaiId);
      expect(found.is_archived).toBe(false);

      // 2. Filter by subject_id with Admin token
      const resSubject = await request(app.getHttpServer())
        .get(`/api/v1/exams?subject_id=${subjectPaiId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(resSubject.body.success).toBe(true);
      expect(resSubject.body.data.every((e: any) => e.subject_id === subjectPaiId)).toBe(true);

      // 3. Filter by is_archived=false with Admin token
      const resActive = await request(app.getHttpServer())
        .get('/api/v1/exams?is_archived=false')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(resActive.body.success).toBe(true);
      expect(resActive.body.data.some((e: any) => e.id === examId)).toBe(true);
    });
  });

  // ============================================================================
  // 4. SOFT DELETE VS HARD DELETE BUTIR SOAL
  // ============================================================================
  describe('Question Deletion Mechanics (Soft Delete vs Hard Delete)', () => {
    let unlinkedQuestionId: string;
    let linkedQuestionId: string;
    let tempExamId: string;

    beforeAll(async () => {
      // 1. Create a question that will NEVER be linked
      const qClean = await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'SHORT_ANSWER',
          content: 'E2E Soal Bersih Tanpa Ujian',
          weight: 1.0,
        });
      unlinkedQuestionId = qClean.body.data.id;

      // 2. Create a question and link it to an exam
      const qLinked = await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          subject_id: subjectPaiId,
          question_type: 'SHORT_ANSWER',
          content: 'E2E Soal Tertaut Ujian',
          weight: 1.0,
        });
      linkedQuestionId = qLinked.body.data.id;

      const examRes = await request(app.getHttpServer())
        .post('/api/v1/exams')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          title: 'E2E Ujian Penguji Soft Delete',
          subject_id: subjectPaiId,
        });
      tempExamId = examRes.body.data.id;

      await request(app.getHttpServer())
        .post(`/api/v1/exams/${tempExamId}/questions`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ question_id: linkedQuestionId });
    });

    it('executes HARD DELETE when question is not linked to any exam', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/v1/questions/${unlinkedQuestionId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.action).toBe('DELETED');

      // Verify physical deletion from DB
      const check = await db.query(
        `SELECT id FROM questions WHERE id = $1`,
        [unlinkedQuestionId],
      );
      expect(check.rows.length).toBe(0);
    });

    it('executes SOFT DELETE when question is linked to an exam container', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/api/v1/questions/${linkedQuestionId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.action).toBe('DEACTIVATED');

      // Verify row still exists in DB but is_active = false
      const check = await db.query(
        `SELECT id, is_active FROM questions WHERE id = $1`,
        [linkedQuestionId],
      );
      expect(check.rows.length).toBe(1);
      expect(check.rows[0].is_active).toBe(false);
    });

    it('deletes empty exam container successfully', async () => {
      // Unlink question first
      await db.query(`DELETE FROM exam_questions WHERE exam_id = $1`, [tempExamId]);

      const res = await request(app.getHttpServer())
        .delete(`/api/v1/exams/${tempExamId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);

      const check = await db.query(`SELECT id FROM exams WHERE id = $1`, [tempExamId]);
      expect(check.rows.length).toBe(0);
    });
  });
});
