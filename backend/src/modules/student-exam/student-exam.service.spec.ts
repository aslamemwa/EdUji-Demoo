import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as crypto from 'crypto';
import { DatabaseService } from '../../database/database.service';
import { ExamAccessService } from '../exam-access/exam-access.service';
import { StudentJwtPayload } from '../students/guards/student-auth.guard';
import { StudentExamService } from './student-exam.service';

describe('StudentExamService', () => {
  let service: StudentExamService;
  let db: { query: jest.Mock; getPool: jest.Mock };
  let mockClient: { query: jest.Mock; release: jest.Mock };
  let mockPool: { connect: jest.Mock };
  let jwtService: { sign: jest.Mock; verify: jest.Mock };
  let configService: { getOrThrow: jest.Mock };
  let examAccessService: { evaluateAccess: jest.Mock };

  const studentPayload: StudentJwtPayload = {
    sub: 'student-uuid-1',
    student_uid: 'student-uuid-1',
    student_id: 'STD-2026-3A01',
    class_group_id: 'cg-uuid-1',
    class_name: '3A',
    full_name: 'Ahmad Fadhil',
    role: 'STUDENT',
    type: 'identity',
  };

  const validDeviceA = '11111111-1111-4111-8111-111111111111';
  const validDeviceB = '22222222-2222-4222-8222-222222222222';
  const validIdempotencyKey = '33333333-3333-4333-8333-333333333333';

  beforeEach(async () => {
    mockClient = {
      query: jest.fn(),
      release: jest.fn(),
    };
    mockPool = {
      connect: jest.fn().mockResolvedValue(mockClient),
    };
    db = {
      query: jest.fn(),
      getPool: jest.fn().mockReturnValue(mockPool),
    };
    jwtService = {
      sign: jest.fn().mockReturnValue('mocked-attempt-jwt-token'),
      verify: jest.fn(),
    };
    configService = {
      getOrThrow: jest.fn().mockReturnValue('test-secret-at-least-32-chars-long!'),
    };
    examAccessService = {
      evaluateAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StudentExamService,
        { provide: DatabaseService, useValue: db },
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: configService },
        { provide: ExamAccessService, useValue: examAccessService },
      ],
    }).compile();

    service = module.get<StudentExamService>(StudentExamService);
  });

  // ============================================================================
  // 1. SANITASI SOAL & KUNCI JAWABAN (D-47, D-64, API_DESIGN.md §3.2)
  // ============================================================================
  describe('startAttempt - Sanitasi Payload Soal & Prefetch Manifest (D-47, F-02)', () => {
    it('menghapus answer_key, alt_keys, is_correct, dan bobot secara mutlak dari respons siswa', async () => {
      examAccessService.evaluateAccess.mockResolvedValueOnce({
        allowed: true,
        action: 'START_FIRST_ATTEMPT',
        attempt_number: 1,
        remedial_grant_id: null,
      });

      // Existing attempt check: 0 rows
      db.query.mockResolvedValueOnce({ rows: [] });

      // Insert exam_attempts
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'attempt-uuid-1', started_at: new Date().toISOString() }],
      });

      // Query exam_questions
      db.query.mockResolvedValueOnce({
        rows: [
          {
            question_id: 'q-mc-1',
            display_order: 1,
            question_snapshot: {
              question_type: 'MULTIPLE_CHOICE',
              content: 'Berapakah 2 + 2?',
              answer_key: 'B',
              alt_keys: [],
              weight: 5,
              attachment_ref: '/uploads/exams/q1.png',
              attachment_sha256: 'abc123sha256',
              attachment_size_bytes: 4096,
              options: [
                { id: 'opt-1', option_label: 'A', content: '3', is_correct: false, display_order: 1 },
                { id: 'opt-2', option_label: 'B', content: '4', is_correct: true, display_order: 2 },
              ],
            },
            question_type: 'MULTIPLE_CHOICE',
            content: 'Berapakah 2 + 2?',
            attachment_ref: '/uploads/exams/q1.png',
            attachment_sha256: 'abc123sha256',
            attachment_size_bytes: 4096,
          },
        ],
      });

      // Query answers for this attempt
      db.query.mockResolvedValueOnce({ rows: [] });

      const result = await service.startAttempt(
        'exam-uuid-1',
        { device_session_id: validDeviceA },
        studentPayload,
      );

      expect(result.success).toBe(true);
      expect(result.attempt_id).toBe('attempt-uuid-1');
      expect(result.attempt_token).toBe('mocked-attempt-jwt-token');

      // Verifikasi sanitasi butir soal
      const q = result.questions[0];
      expect(q).toBeDefined();
      expect(q.id).toBe('q-mc-1');
      expect(q.display_order).toBe(1);
      expect(q.content).toBe('Berapakah 2 + 2?');
      expect(q.server_revision).toBe(0);
      expect(q.current_answer).toBeNull();

      // PASTIKAN KUNCI JAWABAN & BOBOT HILANG MUTLAK
      expect((q as any).answer_key).toBeUndefined();
      expect((q as any).alt_keys).toBeUndefined();
      expect((q as any).weight).toBeUndefined();
      expect((q as any).weight_override).toBeUndefined();

      // PASTIKAN is_correct PADA OPSI HILANG MUTLAK
      expect(q.options.length).toBe(2);
      expect(q.options[0].option_label).toBe('A');
      expect((q.options[0] as any).is_correct).toBeUndefined();
      expect(q.options[1].option_label).toBe('B');
      expect((q.options[1] as any).is_correct).toBeUndefined();

      // Verifikasi manifes media prefetch F-02
      expect(result.media_assets.length).toBe(1);
      expect(result.media_assets[0]).toEqual({
        id: 'asset_q-mc-1',
        url: '/uploads/exams/q1.png',
        checksum_sha256: 'abc123sha256',
        size_bytes: 4096,
        mime_type: 'image/png',
      });
    });

    it('menolak startAttempt jika evaluasi akses menolak (allowed = false)', async () => {
      examAccessService.evaluateAccess.mockResolvedValueOnce({
        allowed: false,
        action: 'BLOCKED',
        reason: 'EXAM_CLASS_NOT_OPEN',
      });

      await expect(
        service.startAttempt(
          'exam-uuid-1',
          { device_session_id: validDeviceA },
          studentPayload,
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // ============================================================================
  // 2. TRANSISI MULTI-PERANGKAT & STALE MUTATION (F-01)
  // ============================================================================
  describe('Multi-Device Transition & Stale Mutation Rejection (F-01)', () => {
    it('mengalihkan sesi ke Device B pada resume dan menolak mutasi dari Device A dengan HTTP 409 STALE_DEVICE_MUTATION', async () => {
      // 1. Resume di Device B
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'attempt-uuid-1',
            exam_id: 'exam-uuid-1',
            student_id: studentPayload.sub,
            class_group_id: studentPayload.class_group_id,
            attempt_number: 1,
            state: 'IN_PROGRESS',
            active_device_session_id: validDeviceA, // Sebelumnya di Device A
          },
        ],
      });

      // Update active_device_session_id = Device B
      db.query.mockResolvedValueOnce({ rows: [] });
      // Query exam_questions
      db.query.mockResolvedValueOnce({ rows: [] });
      // Query answers
      db.query.mockResolvedValueOnce({ rows: [] });

      const resumeRes = await service.resumeAttempt(
        'attempt-uuid-1',
        { device_session_id: validDeviceB },
        studentPayload,
      );

      expect(resumeRes.device_session_id).toBe(validDeviceB);

      // 2. Sekarang Tablet A mencoba kirim autosave dengan device_session_id lama
      // Mock db.query for idempotency key check (empty)
      db.query.mockResolvedValueOnce({ rows: [] });

      // Inside transaction: attempt lock returns active_device_session_id = Device B
      mockClient.query.mockResolvedValueOnce({}); // BEGIN
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'attempt-uuid-1',
            exam_id: 'exam-uuid-1',
            student_id: studentPayload.sub,
            state: 'IN_PROGRESS',
            active_device_session_id: validDeviceB, // Server sekarang pegang Device B
          },
        ],
      });
      mockClient.query.mockResolvedValueOnce({}); // ROLLBACK

      await expect(
        service.autosaveAnswers(
          'attempt-uuid-1',
          {
            device_session_id: validDeviceA, // Device A yang usang
            answers: [
              {
                question_id: '44444444-4444-4444-8444-444444444444',
                answer_value: 'opt_A',
                base_revision: 0,
              },
            ],
          },
          validIdempotencyKey,
        ),
      ).rejects.toThrow(ConflictException);
    });
  });

  // ============================================================================
  // 3. IDEMPOTENSI TRANSAKSIONAL (F-03, D-13)
  // ============================================================================
  describe('Transactional Idempotency (F-03, D-13)', () => {
    it('menolak request jika idempotency key sama tetapi payload hash berbeda (HTTP 422)', async () => {
      const storedHash = 'different_payload_hash_here';

      db.query.mockResolvedValueOnce({
        rows: [
          {
            request_hash: storedHash,
            status: 'COMPLETED',
            response_code: 200,
            response_body: { synced_count: 1 },
          },
        ],
      });

      await expect(
        service.autosaveAnswers(
          'attempt-uuid-1',
          {
            device_session_id: validDeviceA,
            answers: [],
          },
          validIdempotencyKey,
        ),
      ).rejects.toThrow(UnprocessableEntityException);
    });

    it('mengembalikan respons tersimpan jika idempotency key dan hash identik (200 OK idempoten)', async () => {
      const body = {
        device_session_id: validDeviceA,
        answers: [],
      };
      const exactHash = crypto
        .createHash('sha256')
        .update(JSON.stringify(body))
        .digest('hex');

      db.query.mockResolvedValueOnce({
        rows: [
          {
            request_hash: exactHash,
            status: 'COMPLETED',
            response_code: 200,
            response_body: { success: true, synced_count: 5 },
          },
        ],
      });

      const res = await service.autosaveAnswers(
        'attempt-uuid-1',
        body,
        validIdempotencyKey,
      );

      expect(res).toEqual({ success: true, synced_count: 5 });
    });

    it('menolak request jika header idempotency key bukan UUID valid', async () => {
      await expect(
        service.autosaveAnswers(
          'attempt-uuid-1',
          { device_session_id: validDeviceA, answers: [] },
          'not-a-valid-uuid',
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ============================================================================
  // 4. AUTO-SCORING BUTIR OBJEKTIF & MULTI-KUNCI NORMALISASI D-64
  // ============================================================================
  describe('submitAttempt - Auto-Scoring & D-64 Multi-Key Normalization', () => {
    it('menilai benar isian singkat dengan variasi spasi dan huruf kapital serta entri alt_keys', async () => {
      // Idempotency check: not found
      db.query.mockResolvedValueOnce({ rows: [] });

      mockClient.query.mockResolvedValueOnce({}); // BEGIN
      // Attempt lock query
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'attempt-uuid-1',
            exam_id: 'exam-uuid-1',
            student_id: studentPayload.sub,
            class_group_id: studentPayload.class_group_id,
            state: 'IN_PROGRESS',
            active_device_session_id: validDeviceA,
            attempt_number: 1,
            remedial_grant_id: null,
            provisional_score: null,
            arrival_status: 'ON_TIME',
          },
        ],
      });

      // exam_class_accesses check: OPEN
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            access_status: 'OPEN',
            auto_close_at: '2099-12-31T23:59:59.000Z',
            is_manual_override: false,
          },
        ],
      });

      // operational_sessions check: OPEN
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            lock_time: '23:59:59',
            is_manually_closed: false,
          },
        ],
      });

      // Exam questions with 4 question types
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            question_id: 'q-mc',
            weight_override: 10,
            question_snapshot: {
              question_type: 'MULTIPLE_CHOICE',
              answer_key: 'A',
              weight: 10,
              options: [{ option_label: 'A', is_correct: true }],
            },
          },
          {
            question_id: 'q-tf',
            weight_override: 10,
            question_snapshot: {
              question_type: 'TRUE_FALSE',
              answer_key: 'TRUE',
              weight: 10,
            },
          },
          {
            question_id: 'q-short-d64',
            weight_override: 20,
            question_snapshot: {
              question_type: 'SHORT_ANSWER',
              answer_key: 'Ki Hajar Dewantara',
              alt_keys: ['Ki Hadjar Dewantara', 'Ki Hajar Dewantoro', 'R.M. Soewardi Soerjaningrat'],
              weight: 20,
            },
          },
          {
            question_id: 'q-essay',
            weight_override: 30,
            question_snapshot: {
              question_type: 'ESSAY',
              weight: 30,
            },
          },
        ],
      });

      // Student answers stored in DB
      mockClient.query.mockResolvedValueOnce({
        rows: [
          { id: 'ans-1', question_id: 'q-mc', answer_value: 'A' }, // 10 pts
          { id: 'ans-2', question_id: 'q-tf', answer_value: 'TRUE' }, // 10 pts
          { id: 'ans-3', question_id: 'q-short-d64', answer_value: '   ki   hadjar   dewantara  ' }, // Matches alt_keys with weird spaces! (20 pts)
          { id: 'ans-4', question_id: 'q-essay', answer_value: 'Ini jawaban esai panjang' }, // Essay (0 auto pts, NEEDS_REVIEW)
        ],
      });

      // Mock updates on answers (4 questions)
      mockClient.query.mockResolvedValueOnce({}); // update ans-1
      mockClient.query.mockResolvedValueOnce({}); // update ans-2
      mockClient.query.mockResolvedValueOnce({}); // update ans-3
      mockClient.query.mockResolvedValueOnce({}); // update ans-4

      // Mock update exam_attempts
      mockClient.query.mockResolvedValueOnce({});
      // Mock insert idempotency key
      mockClient.query.mockResolvedValueOnce({});
      // Mock COMMIT
      mockClient.query.mockResolvedValueOnce({});

      const submitRes = await service.submitAttempt(
        'attempt-uuid-1',
        {},
        validIdempotencyKey,
      );

      expect(submitRes.state).toBe('SUBMITTED');
      expect(submitRes.arrival_status).toBe('ON_TIME');
      // Total provisional score: 10 (MC) + 10 (TF) + 20 (Short Answer alt_keys) = 40.00
      expect(submitRes.provisional_score).toBe(40);
      expect(submitRes.unreviewed_essay_count).toBe(1);
    });
  });

  // ============================================================================
  // 5. PENANGANAN KETERLAMBATAN LATE (D-33, D-63)
  // ============================================================================
  describe('LATE Arrival Handling (D-33, D-63)', () => {
    it('menerima submit yang tiba setelah sesi kelas ditutup dengan status LATE', async () => {
      db.query.mockResolvedValueOnce({ rows: [] }); // Idempotency check

      mockClient.query.mockResolvedValueOnce({}); // BEGIN
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'attempt-uuid-1',
            exam_id: 'exam-uuid-1',
            student_id: studentPayload.sub,
            class_group_id: studentPayload.class_group_id,
            state: 'IN_PROGRESS',
            active_device_session_id: validDeviceA,
            attempt_number: 1,
            remedial_grant_id: null,
            provisional_score: null,
            arrival_status: 'ON_TIME',
          },
        ],
      });

      // exam_class_accesses check: CLOSED by admin!
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            access_status: 'ACCESS_CLOSED',
            is_manual_override: false,
          },
        ],
      });

      // operational_sessions check
      mockClient.query.mockResolvedValueOnce({
        rows: [{ lock_time: '23:59:59', is_manually_closed: false }],
      });

      // Answers update to LATE
      mockClient.query.mockResolvedValueOnce({});

      // Exam questions (0 questions for simplicity)
      mockClient.query.mockResolvedValueOnce({ rows: [] });
      // Student answers
      mockClient.query.mockResolvedValueOnce({ rows: [] });
      // Update attempt
      mockClient.query.mockResolvedValueOnce({});
      // Insert idempotency
      mockClient.query.mockResolvedValueOnce({});
      // COMMIT
      mockClient.query.mockResolvedValueOnce({});

      const result = await service.submitAttempt(
        'attempt-uuid-1',
        {},
        validIdempotencyKey,
      );

      // Server TIDAK MENOLAK payload (D-33), tetapi menandainya sebagai LATE (D-63)
      expect(result.state).toBe('SUBMITTED');
      expect(result.arrival_status).toBe('LATE');
    });
  });

  describe('getAvailableExams (A04 ST4-13)', () => {
    it('returns exams list with evaluation, status badge, and session status', async () => {
      // operational_sessions
      db.query.mockResolvedValueOnce({
        rows: [{ status: 'OPEN', is_manually_closed: false, lock_time: '23:59:59' }],
      });
      // exam_class_accesses + exams
      db.query.mockResolvedValueOnce({
        rows: [
          {
            exam_id: 'exam-1',
            title: 'IPA Bab 3',
            subject_name: 'IPA',
            access_status: 'OPEN',
            is_manual_override: false,
            manual_override_status: null,
            question_count: 10,
          },
        ],
      });
      // evaluateAccess
      examAccessService.evaluateAccess.mockResolvedValueOnce({
        allowed: true,
        action: 'START_FIRST_ATTEMPT',
      });
      // attemptRows
      db.query.mockResolvedValueOnce({
        rows: [],
      });

      const res = await service.getAvailableExams(studentPayload);
      expect(res.session_status).toBe('OPEN');
      expect(res.exams.length).toBe(1);
      expect(res.exams[0].exam_id).toBe('exam-1');
      expect(res.exams[0].can_start).toBe(true);
      expect(res.exams[0].status_badge).toBe('Sedang Dibuka');
      expect(res.exams[0].has_in_progress_attempt).toBe(false);
    });
  });
});
