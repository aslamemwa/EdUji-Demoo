import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../../database/database.service';
import { ExamsService } from './exams.service';

describe('ExamsService', () => {
  let service: ExamsService;
  let db: { query: jest.Mock; getPool: jest.Mock };
  let mockClient: { query: jest.Mock; release: jest.Mock };

  beforeEach(async () => {
    mockClient = {
      query: jest.fn(),
      release: jest.fn(),
    };
    db = {
      query: jest.fn(),
      getPool: jest.fn().mockReturnValue({
        connect: jest.fn().mockResolvedValue(mockClient),
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExamsService,
        { provide: DatabaseService, useValue: db },
      ],
    }).compile();

    service = module.get<ExamsService>(ExamsService);
  });

  describe('createExam', () => {
    it('throws NotFoundException if subject does not exist', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });
      await expect(
        service.createExam({ title: 'Ujian 1', subject_id: 'sub-unknown' }, 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('creates exam container successfully', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'sub-1' }] }); // subject check
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'exam-1',
            title: 'Penilaian Harian 1',
            subject_id: 'sub-1',
            created_by: 'user-1',
            is_archived: false,
          },
        ],
      });

      const result = await service.createExam(
        { title: 'Penilaian Harian 1', subject_id: 'sub-1' },
        'user-1',
      );

      expect(result.id).toBe('exam-1');
      expect(result.title).toBe('Penilaian Harian 1');
    });
  });

  describe('deleteExam', () => {
    it('throws BadRequestException EXAM_HAS_ATTEMPTS if exam has student attempts', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'exam-1' }] }); // exam check
      db.query.mockResolvedValueOnce({ rows: [{ count: 3 }] }); // attempts count

      try {
        await service.deleteExam('exam-1');
        fail('expected to throw');
      } catch (err: any) {
        expect(err).toBeInstanceOf(BadRequestException);
        expect(err.response.message).toBe('EXAM_HAS_ATTEMPTS');
      }
    });

    it('throws BadRequestException EXAM_SCHEDULED if exam has class access schedules', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'exam-1' }] }); // exam check
      db.query.mockResolvedValueOnce({ rows: [{ count: 0 }] }); // attempts count
      db.query.mockResolvedValueOnce({ rows: [{ count: 2 }] }); // class accesses count

      try {
        await service.deleteExam('exam-1');
        fail('expected to throw');
      } catch (err: any) {
        expect(err).toBeInstanceOf(BadRequestException);
        expect(err.response.message).toBe('EXAM_SCHEDULED');
      }
    });
  });

  describe('addQuestionToExam & question_snapshot (OQ-25)', () => {
    it('throws ConflictException if question is already linked', async () => {
      // getExamById calls:
      db.query.mockResolvedValueOnce({ rows: [{ id: 'exam-1', title: 'Ujian' }] });
      db.query.mockResolvedValueOnce({ rows: [] }); // questions
      // conflict check:
      db.query.mockResolvedValueOnce({ rows: [{ id: 'eq-1' }] });

      await expect(
        service.addQuestionToExam('exam-1', { question_id: 'q-1' }),
      ).rejects.toThrow(ConflictException);
    });

    it('freezes question_snapshot and links question with next display_order (OQ-25)', async () => {
      // getExamById:
      db.query.mockResolvedValueOnce({ rows: [{ id: 'exam-1', title: 'Ujian' }] });
      db.query.mockResolvedValueOnce({ rows: [] });
      // conflict check:
      db.query.mockResolvedValueOnce({ rows: [] });
      // max display_order:
      db.query.mockResolvedValueOnce({ rows: [{ next_order: 1 }] });
      // buildQuestionSnapshot (question + options):
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'q-1',
            subject_id: 'sub-1',
            question_type: 'SHORT_ANSWER',
            content: 'Kitab suci?',
            weight: 2.0,
            answer_key: 'Al-Qur\'an',
            alt_keys: ['Al Quran'],
          },
        ],
      });
      db.query.mockResolvedValueOnce({ rows: [] }); // options
      // INSERT exam_questions:
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'eq-new',
            exam_id: 'exam-1',
            question_id: 'q-1',
            display_order: 1,
            question_snapshot: { content: 'Kitab suci?', weight: 2.0 },
          },
        ],
      });

      const result = await service.addQuestionToExam('exam-1', { question_id: 'q-1' });

      expect(result.id).toBe('eq-new');
      expect(result.display_order).toBe(1);
      expect(result.question_snapshot).toBeDefined();
    });
  });

  describe('reorderExamQuestions', () => {
    it('updates display_order atomically using negative offset step', async () => {
      // getExamById:
      db.query.mockResolvedValueOnce({ rows: [{ id: 'exam-1', title: 'Ujian' }] });
      db.query.mockResolvedValueOnce({ rows: [] });
      // check attempts:
      db.query.mockResolvedValueOnce({ rows: [{ count: 0 }] });

      // Transaction steps:
      mockClient.query.mockResolvedValueOnce({}); // BEGIN
      mockClient.query.mockResolvedValueOnce({}); // Temporary negative offset update
      mockClient.query.mockResolvedValueOnce({ rowCount: 1 }); // Update item 1
      mockClient.query.mockResolvedValueOnce({ rowCount: 1 }); // Update item 2
      mockClient.query.mockResolvedValueOnce({}); // COMMIT

      // Final select query
      db.query.mockResolvedValueOnce({
        rows: [
          { id: 'eq-1', question_id: 'q-2', display_order: 1 },
          { id: 'eq-2', question_id: 'q-1', display_order: 2 },
        ],
      });

      const result = await service.reorderExamQuestions('exam-1', {
        items: [
          { question_id: 'q-2', display_order: 1 },
          { question_id: 'q-1', display_order: 2 },
        ],
      });

      expect(result.length).toBe(2);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');

      // Verify negative offset query was called
      const tempCall = mockClient.query.mock.calls[1][0];
      expect(tempCall).toContain('display_order = - (display_order + 1000)');
    });
  });
});
