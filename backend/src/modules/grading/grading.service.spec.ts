import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../../database/database.service';
import { GradingService } from './grading.service';

describe('GradingService', () => {
  let service: GradingService;
  let db: { query: jest.Mock; getPool: jest.Mock };
  let mockClient: { query: jest.Mock; release: jest.Mock };
  let mockPool: { connect: jest.Mock };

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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GradingService,
        { provide: DatabaseService, useValue: db },
      ],
    }).compile();

    service = module.get<GradingService>(GradingService);
  });

  // ============================================================================
  // 1. VALIDASI BATAS NILAI BUTIR SOAL
  // ============================================================================
  describe('gradeAnswer - Batasan Nilai Butir Soal', () => {
    it('menolak nilai koreksi yang melebihi bobot maksimal butir soal (HTTP 400)', async () => {
      // 1. Attempt check: SUBMITTED
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'att-1', exam_id: 'exam-1', state: 'SUBMITTED' }],
      });

      // 2. Answer check: bobot maksimal 20
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'ans-1',
            exam_attempt_id: 'att-1',
            exam_id: 'exam-1',
            question_id: 'q-1',
            weight_override: 20,
            question_snapshot: null,
            weight: 15,
          },
        ],
      });

      // Guru mencoba memberi nilai 25 (melebihi bobot maksimal 20)
      await expect(
        service.gradeAnswer(
          'att-1',
          'ans-1',
          { final_score: 25, teacher_notes: 'Melebihi bobot' },
          'teacher-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('menolak nilai koreksi yang bernilai negatif (HTTP 400)', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'att-1', exam_id: 'exam-1', state: 'SUBMITTED' }],
      });
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'ans-1',
            exam_attempt_id: 'att-1',
            exam_id: 'exam-1',
            question_id: 'q-1',
            weight_override: 20,
            question_snapshot: null,
            weight: 20,
          },
        ],
      });

      await expect(
        service.gradeAnswer(
          'att-1',
          'ans-1',
          { final_score: -5 },
          'teacher-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ============================================================================
  // 2. AKUMULASI NILAI AKHIR OTOMATIS & TRANSISI FULLY_GRADED
  // ============================================================================
  describe('gradeAnswer - Akumulasi Skor & Transisi Status', () => {
    it('mengubah status menjadi FULLY_GRADED dan mengakumulasikan final_score saat semua esai selesai dinilai', async () => {
      // 1. Attempt check
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'att-1', exam_id: 'exam-1', state: 'SUBMITTED' }],
      });
      // 2. Answer check
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'ans-essay-1',
            exam_attempt_id: 'att-1',
            exam_id: 'exam-1',
            question_id: 'q-essay',
            weight_override: 30,
          },
        ],
      });
      // 3. Update answer
      db.query.mockResolvedValueOnce({});
      // 4. Recalculate: Query all questions & answers (all essays now REVIEWED)
      db.query.mockResolvedValueOnce({
        rows: [
          {
            question_id: 'q-mc',
            question_type: 'MULTIPLE_CHOICE',
            answer_id: 'ans-mc',
            auto_score: 35,
            final_score: null,
            review_state: 'AUTO_GRADED',
          },
          {
            question_id: 'q-essay',
            question_type: 'ESSAY',
            answer_id: 'ans-essay-1',
            auto_score: 0,
            final_score: 25,
            review_state: 'REVIEWED', // Sudah dinilai
          },
        ],
      });
      // 5. Update attempt: totalScore = 35 + 25 = 60.00, FULLY_GRADED
      db.query.mockResolvedValueOnce({});

      const res = await service.gradeAnswer(
        'att-1',
        'ans-essay-1',
        { final_score: 25, teacher_notes: 'Bagus sekali!' },
        'teacher-1',
      );

      expect(res.success).toBe(true);
      expect(res.data.final_score).toBe(25);

      // Verifikasi query update attempt dipanggil dengan 60 dan FULLY_GRADED
      expect(db.query).toHaveBeenCalledWith(
        expect.stringContaining("SET final_score = $1, grading_state = 'FULLY_GRADED'"),
        [60, 'att-1'],
      );
    });

    it('mempertahankan status NEEDS_REVIEW jika masih ada butir esai yang belum dinilai', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'att-1', exam_id: 'exam-1', state: 'SUBMITTED' }],
      });
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'ans-essay-1',
            exam_attempt_id: 'att-1',
            exam_id: 'exam-1',
            question_id: 'q-essay-1',
            weight_override: 30,
          },
        ],
      });
      db.query.mockResolvedValueOnce({});

      // Recalculate: Masih ada q-essay-2 yang berstatus NEEDS_REVIEW
      db.query.mockResolvedValueOnce({
        rows: [
          {
            question_id: 'q-essay-1',
            question_type: 'ESSAY',
            answer_id: 'ans-essay-1',
            final_score: 25,
            review_state: 'REVIEWED',
          },
          {
            question_id: 'q-essay-2',
            question_type: 'ESSAY',
            answer_id: 'ans-essay-2',
            final_score: null,
            review_state: 'NEEDS_REVIEW', // Masih belum dinilai!
          },
        ],
      });
      db.query.mockResolvedValueOnce({});

      await service.gradeAnswer(
        'att-1',
        'ans-essay-1',
        { final_score: 25 },
        'teacher-1',
      );

      expect(db.query).toHaveBeenCalledWith(
        expect.stringContaining("SET grading_state = 'NEEDS_REVIEW'"),
        ['att-1'],
      );
    });
  });

  // ============================================================================
  // 3. PUBLIKASI HASIL UJIAN (PUBLISH & UNPUBLISH)
  // ============================================================================
  describe('publishAttempt & unpublishAttempt', () => {
    it('menolak publikasi pada attempt yang belum FULLY_GRADED (HTTP 400)', async () => {
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'att-1',
            state: 'SUBMITTED',
            grading_state: 'NEEDS_REVIEW', // Belum selesai dinilai!
            final_score: null,
          },
        ],
      });

      await expect(service.publishAttempt('att-1', 'teacher-1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('berhasil memublikasikan attempt yang sudah FULLY_GRADED', async () => {
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'att-1',
            state: 'SUBMITTED',
            grading_state: 'FULLY_GRADED',
            final_score: 85,
          },
        ],
      });

      const publishedAt = new Date().toISOString();
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'att-1',
            is_published: true,
            published_at: publishedAt,
            final_score: 85,
          },
        ],
      });

      const res = await service.publishAttempt('att-1', 'teacher-1');

      expect(res.success).toBe(true);
      expect(res.data.is_published).toBe(true);
      expect(res.data.final_score).toBe(85);
    });

    it('berhasil membatalkan publikasi (unpublish)', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'att-1', is_published: true }],
      });
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'att-1', is_published: false, published_at: null }],
      });

      const res = await service.unpublishAttempt('att-1', 'teacher-1');

      expect(res.success).toBe(true);
      expect(res.data.is_published).toBe(false);
      expect(res.data.published_at).toBeNull();
    });
  });
});
