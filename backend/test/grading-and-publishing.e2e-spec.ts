import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as crypto from 'crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { DatabaseService } from '../src/database/database.service';

describe('Teacher Grading & Pure Teacher Publishing Module (e2e)', () => {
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
  let qEssayId: string;
  let attempt1Id: string;
  let attempt1Token: string;
  let attempt2Id: string;
  let attempt2Token: string;
  let answerEssay1Id: string;
  let answerEssay2Id: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    db = app.get(DatabaseService);

    // 1. Login Admin
    const adminLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'AdminEduJi2026!' })
      .expect(200);
    adminToken = adminLogin.body.data.access_token;

    // 2. Login Teacher
    const teacherLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'guru', password: 'GuruEduJi2026!' })
      .expect(200);
    teacherToken = teacherLogin.body.data.access_token;

    // 3. Class 3A & Subject
    const c3A = await db.query(`SELECT id FROM class_groups WHERE name = '3A' LIMIT 1`);
    class3AId = c3A.rows[0].id;
    const subj = await db.query(`SELECT id FROM subjects LIMIT 1`);
    subjectId = subj.rows[0].id;

    // 4. Verify Identity for Student 1 & 2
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

    // 5. Ensure Operational Session Open
    await db.query(
      `UPDATE operational_sessions SET lock_time = '23:59:59', is_manually_closed = FALSE WHERE is_singleton = TRUE`,
    );

    // 6. Create Questions in Question Bank
    // Q1: Multiple Choice (Weight 50)
    const q1Res = await request(app.getHttpServer())
      .post('/api/v1/questions')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        subject_id: subjectId,
        question_type: 'MULTIPLE_CHOICE',
        content: 'Ibu kota negara Indonesia saat ini adalah?',
        weight: 50,
        options: [
          { option_label: 'A', content: 'Jakarta', is_correct: true, display_order: 1 },
          { option_label: 'B', content: 'Surabaya', is_correct: false, display_order: 2 },
        ],
      })
      .expect(201);
    qMcId = q1Res.body.data.id;

    // Q2: Essay (Weight 50)
    const q2Res = await request(app.getHttpServer())
      .post('/api/v1/questions')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        subject_id: subjectId,
        question_type: 'ESSAY',
        content: 'Jelaskan mengapa kita harus menjaga kebersihan lingkungan sekolah!',
        weight: 50,
      })
      .expect(201);
    qEssayId = q2Res.body.data.id;

    // 7. Create Exam Container
    const examRes = await request(app.getHttpServer())
      .post('/api/v1/exams')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        title: 'E2E Ujian Penilaian & Publikasi ST4-09',
        subject_id: subjectId,
      })
      .expect(201);
    testExamId = examRes.body.data.id;

    // Add Questions to Exam
    await request(app.getHttpServer())
      .post(`/api/v1/exams/${testExamId}/questions`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ question_id: qMcId, display_order: 1 })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/api/v1/exams/${testExamId}/questions`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ question_id: qEssayId, display_order: 2 })
      .expect(201);

    // 8. Open Exam Access for Class 3A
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

    await request(app.getHttpServer())
      .patch(`/api/v1/exam-access/${examAccessId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ access_status: 'OPEN' })
      .expect(200);

    // 9. Student 1 Takes & Submits Exam
    const start1 = await request(app.getHttpServer())
      .post(`/api/v1/student-exam/exams/${testExamId}/start`)
      .set('Authorization', `Bearer ${student1IdentityToken}`)
      .send({ device_session_id: crypto.randomUUID() })
      .expect(200);
    attempt1Id = start1.body.data.attempt_id;
    attempt1Token = start1.body.data.attempt_token;

    await request(app.getHttpServer())
      .put(`/api/v1/student-exam/attempts/${attempt1Id}/answers`)
      .set('Authorization', `Bearer ${attempt1Token}`)
      .set('Idempotency-Key', crypto.randomUUID())
      .send({
        device_session_id: start1.body.data.device_session_id,
        answers: [
          { question_id: qMcId, answer_value: 'A', base_revision: 0 },
          { question_id: qEssayId, answer_value: 'Kebersihan lingkungan membuat suasana belajar nyaman dan sehat.', base_revision: 0 },
        ],
      })
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/student-exam/attempts/${attempt1Id}/submit`)
      .set('Authorization', `Bearer ${attempt1Token}`)
      .set('Idempotency-Key', crypto.randomUUID())
      .send({})
      .expect(200);

    // 10. Student 2 Takes & Submits Exam
    const start2 = await request(app.getHttpServer())
      .post(`/api/v1/student-exam/exams/${testExamId}/start`)
      .set('Authorization', `Bearer ${student2IdentityToken}`)
      .send({ device_session_id: crypto.randomUUID() })
      .expect(200);
    attempt2Id = start2.body.data.attempt_id;
    attempt2Token = start2.body.data.attempt_token;

    await request(app.getHttpServer())
      .put(`/api/v1/student-exam/attempts/${attempt2Id}/answers`)
      .set('Authorization', `Bearer ${attempt2Token}`)
      .set('Idempotency-Key', crypto.randomUUID())
      .send({
        device_session_id: start2.body.data.device_session_id,
        answers: [
          { question_id: qMcId, answer_value: 'A', base_revision: 0 },
          { question_id: qEssayId, answer_value: 'Agar kita tidak mudah tertular kuman penyakit.', base_revision: 0 },
        ],
      })
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/v1/student-exam/attempts/${attempt2Id}/submit`)
      .set('Authorization', `Bearer ${attempt2Token}`)
      .set('Idempotency-Key', crypto.randomUUID())
      .send({})
      .expect(200);

    // Fetch answer IDs for essays
    const ans1 = await db.query(
      `SELECT id FROM answers WHERE exam_attempt_id = $1 AND question_id = $2`,
      [attempt1Id, qEssayId],
    );
    answerEssay1Id = ans1.rows[0].id;

    const ans2 = await db.query(
      `SELECT id FROM answers WHERE exam_attempt_id = $1 AND question_id = $2`,
      [attempt2Id, qEssayId],
    );
    answerEssay2Id = ans2.rows[0].id;
  });

  afterAll(async () => {
    // Reset operational session
    await db.query(
      `UPDATE operational_sessions SET lock_time = '16:00:00', is_manually_closed = FALSE WHERE is_singleton = TRUE`,
    );

    // Cleanup test data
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
    if (qEssayId) await db.query(`DELETE FROM questions WHERE id = $1`, [qEssayId]);

    await app?.close();
  });

  // ============================================================================
  // TEST SUITE 1: PENEGAKAN KERAS RBAC PEMBLOKIRAN ADMIN (D-50)
  // ============================================================================
  describe('RBAC Enforcement: Admin Rejection on Grading & Publishing (D-50)', () => {
    it('menolak Admin mengakses antrean penilaian dengan HTTP 403 Forbidden', async () => {
      await request(app.getHttpServer())
        .get(`/api/v1/teacher/grading/exams/${testExamId}/attempts`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(403);
    });

    it('menolak Admin membuka lembar periksa pengerjaan siswa dengan HTTP 403 Forbidden', async () => {
      await request(app.getHttpServer())
        .get(`/api/v1/teacher/grading/attempts/${attempt1Id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(403);
    });

    it('menolak Admin mengoreksi nilai butir soal dengan HTTP 403 Forbidden', async () => {
      await request(app.getHttpServer())
        .patch(`/api/v1/teacher/grading/attempts/${attempt1Id}/answers/${answerEssay1Id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ final_score: 45 })
        .expect(403);
    });

    it('menolak Admin memublikasikan hasil ujian siswa dengan HTTP 403 Forbidden', async () => {
      await request(app.getHttpServer())
        .post(`/api/v1/teacher/publish/attempts/${attempt1Id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(403);
    });

    it('menolak Admin memublikasikan ujian massal dengan HTTP 403 Forbidden', async () => {
      await request(app.getHttpServer())
        .post(`/api/v1/teacher/publish/exams/${testExamId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({})
        .expect(403);
    });

    it('menolak Admin membatalkan publikasi (unpublish) dengan HTTP 403 Forbidden', async () => {
      await request(app.getHttpServer())
        .post(`/api/v1/teacher/publish/attempts/${attempt1Id}/unpublish`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(403);
    });
  });

  // ============================================================================
  // TEST SUITE 2: ANTREAN PENILAIAN & LEMBAR PERIKSA DETAIL GURU
  // ============================================================================
  describe('Teacher Grading Queue & Detailed Inspection', () => {
    it('Guru berhasil mengambil antrean pengerjaan siswa yang membutuhkan pemeriksaan', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/teacher/grading/exams/${testExamId}/attempts`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(2);

      const a1 = res.body.data.find((a: any) => a.attempt_id === attempt1Id);
      expect(a1).toBeDefined();
      expect(a1.student_nis).toBe('STD-2026-3A01');
      expect(a1.student_name).toBe('Ahmad Fadhil');
      expect(a1.grading_state).toBe('NEEDS_REVIEW');
      expect(a1.unreviewed_essay_count).toBe(1);
      expect(a1.provisional_score).toBe(50);
      expect(a1.final_score).toBeNull();
      expect(a1.is_published).toBe(false);
    });

    it('Guru berhasil membuka detail pengerjaan siswa lengkap dengan rincian butir soal', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/teacher/grading/attempts/${attempt1Id}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.attempt_id).toBe(attempt1Id);
      expect(res.body.data.answers.length).toBe(2);

      const qMc = res.body.data.answers.find((a: any) => a.question_type === 'MULTIPLE_CHOICE');
      expect(qMc.auto_score).toBe(50);
      expect(qMc.review_state).toBe('AUTO_GRADED');

      const qEssay = res.body.data.answers.find((a: any) => a.question_type === 'ESSAY');
      expect(qEssay.auto_score).toBe(0);
      expect(qEssay.review_state).toBe('NEEDS_REVIEW');
      expect(qEssay.student_answer).toBe('Kebersihan lingkungan membuat suasana belajar nyaman dan sehat.');
    });
  });

  // ============================================================================
  // TEST SUITE 3: KOREKSI BUTIR ESAY, BATAS NILAI & AKUMULASI FINAL_SCORE
  // ============================================================================
  describe('Essay Grading, Score Limits, and Final Score Accumulation', () => {
    it('menolak koreksi nilai jika skor melebihi bobot butir soal (HTTP 400)', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/teacher/grading/attempts/${attempt1Id}/answers/${answerEssay1Id}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ final_score: 55 }) // Bobot soal = 50
        .expect(400);

      expect(res.body.message).toBe('SCORE_EXCEEDS_MAX_WEIGHT');
    });

    it('Guru berhasil mengoreksi butir esai dan status otomatis bertransisi ke FULLY_GRADED', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/teacher/grading/attempts/${attempt1Id}/answers/${answerEssay1Id}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          final_score: 45,
          teacher_notes: 'Penjelasan sangat baik dan mendalam.',
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.final_score).toBe(45);

      // Verifikasi fisik di PostgreSQL
      const { rows: dbAttempts } = await db.query(
        `SELECT final_score, grading_state FROM exam_attempts WHERE id = $1`,
        [attempt1Id],
      );
      // Akumulasi skor: 50 (PG) + 45 (Esai) = 95.00
      expect(Number(dbAttempts[0].final_score)).toBe(95);
      expect(dbAttempts[0].grading_state).toBe('FULLY_GRADED');

      const { rows: dbAnswers } = await db.query(
        `SELECT final_score, review_state, teacher_notes FROM answers WHERE id = $1`,
        [answerEssay1Id],
      );
      expect(Number(dbAnswers[0].final_score)).toBe(45);
      expect(dbAnswers[0].review_state).toBe('REVIEWED');
      expect(dbAnswers[0].teacher_notes).toBe('Penjelasan sangat baik dan mendalam.');
    });
  });

  // ============================================================================
  // TEST SUITE 4: VISIBILITAS HASIL SISWA SEBELUM PUBLIKASI (D-54)
  // ============================================================================
  describe('Student Result Visibility Before Publishing (D-54)', () => {
    it('Siswa hanya melihat nilai sementara otomatis sebelum publikasi resmi Guru', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/student-exam/attempts/${attempt1Id}/result`)
        .set('Authorization', `Bearer ${student1IdentityToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.is_published).toBe(false);
      expect(res.body.data.provisional_score).toBe(50);
      expect(res.body.data.final_score).toBeUndefined(); // Nilai resmi belum tampil
      expect(res.body.data.status_message).toContain('Nilai Masih Sementara Otomatis');
    });

    it('menolak siswa lain mengintip hasil pengerjaan (HTTP 403 Forbidden)', async () => {
      await request(app.getHttpServer())
        .get(`/api/v1/student-exam/attempts/${attempt1Id}/result`)
        .set('Authorization', `Bearer ${student2IdentityToken}`) // Siswa 2 mengintip attempt Siswa 1
        .expect(403);
    });
  });

  // ============================================================================
  // TEST SUITE 5: PUBLIKASI HASIL UJIAN GURU & PEMBATALAN (D-50, OQ-12)
  // ============================================================================
  describe('Teacher Publishing Workflow & Unpublish (D-50, OQ-12)', () => {
    it('menolak publikasi pada attempt yang belum selesai dinilai seluruhnya (HTTP 400)', async () => {
      // Attempt 2 masih memiliki esai yang belum dinilai (NEEDS_REVIEW)
      const res = await request(app.getHttpServer())
        .post(`/api/v1/teacher/publish/attempts/${attempt2Id}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(400);

      expect(res.body.message).toBe('ATTEMPT_NOT_FULLY_GRADED');
    });

    it('Guru berhasil memublikasikan hasil pengerjaan attempt yang sudah FULLY_GRADED', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/v1/teacher/publish/attempts/${attempt1Id}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.is_published).toBe(true);
      expect(res.body.data.final_score).toBe(95);

      // Verifikasi fisik di PostgreSQL
      const { rows: dbAttempt } = await db.query(
        `SELECT is_published, published_at FROM exam_attempts WHERE id = $1`,
        [attempt1Id],
      );
      expect(dbAttempt[0].is_published).toBe(true);
      expect(dbAttempt[0].published_at).not.toBeNull();
    });

    it('Siswa melihat nilai akhir resmi dan catatan guru setelah publikasi (D-54)', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/student-exam/attempts/${attempt1Id}/result`)
        .set('Authorization', `Bearer ${student1IdentityToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.is_published).toBe(true);
      expect(res.body.data.final_score).toBe(95);
      expect(res.body.data.published_at).toBeDefined();
      expect(res.body.data.answers.length).toBe(2);

      const essayAns = res.body.data.answers.find((a: any) => a.question_type === 'ESSAY');
      expect(essayAns.score).toBe(45);
      expect(essayAns.teacher_notes).toBe('Penjelasan sangat baik dan mendalam.');
    });

    it('Guru berhasil membatalkan publikasi (unpublish)', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/v1/teacher/publish/attempts/${attempt1Id}/unpublish`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.is_published).toBe(false);

      // Verifikasi Siswa kembali melihat nilai sementara
      const studentRes = await request(app.getHttpServer())
        .get(`/api/v1/student-exam/attempts/${attempt1Id}/result`)
        .set('Authorization', `Bearer ${student1IdentityToken}`)
        .expect(200);

      expect(studentRes.body.data.is_published).toBe(false);
    });

    it('Guru berhasil melakukan publikasi massal per ujian dan rombel kelas', async () => {
      // 1. Nilai attempt 2 terlebih dahulu via batch-grade
      await request(app.getHttpServer())
        .post(`/api/v1/teacher/grading/attempts/${attempt2Id}/batch-grade`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          grades: [
            {
              answer_id: answerEssay2Id,
              final_score: 40,
              teacher_notes: 'Cukup jelas.',
            },
          ],
        })
        .expect(200);

      // Sekarang attempt 1 dan attempt 2 keduanya FULLY_GRADED dan is_published = false
      const batchPubRes = await request(app.getHttpServer())
        .post(`/api/v1/teacher/publish/exams/${testExamId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({ class_group_id: class3AId })
        .expect(200);

      expect(batchPubRes.body.success).toBe(true);
      expect(batchPubRes.body.data.published_count).toBe(2);

      // Verifikasi fisik di PostgreSQL
      const { rows: publishedAttempts } = await db.query(
        `SELECT id, is_published FROM exam_attempts WHERE exam_id = $1 AND is_published = TRUE`,
        [testExamId],
      );
      expect(publishedAttempts.length).toBe(2);
    });
  });
});
