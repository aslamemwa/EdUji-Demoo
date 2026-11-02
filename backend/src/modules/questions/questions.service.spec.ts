import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../../database/database.service';
import { QuestionsService } from './questions.service';

describe('QuestionsService', () => {
  let service: QuestionsService;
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
        QuestionsService,
        { provide: DatabaseService, useValue: db },
      ],
    }).compile();

    service = module.get<QuestionsService>(QuestionsService);
  });

  describe('normalizeAltKeys (D-64)', () => {
    it('trims, filters empty, and deduplicates case-insensitively', () => {
      const input = ['  Al-Qur\'an  ', '', 'al-qur\'an', '  ', 'Al Quran', 'AL QURAN'];
      const result = service.normalizeAltKeys(input);
      expect(result).toEqual(['Al-Qur\'an', 'Al Quran']);
    });

    it('returns empty array if undefined or null', () => {
      expect(service.normalizeAltKeys(undefined)).toEqual([]);
    });
  });

  describe('createQuestion', () => {
    it('throws NotFoundException if subject does not exist', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });
      await expect(
        service.createQuestion(
          {
            subject_id: 'sub-unknown',
            question_type: 'SHORT_ANSWER',
            content: 'Soal?',
          },
          'user-1',
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('creates SHORT_ANSWER with normalized alt_keys and stores in JSONB (D-64)', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'sub-1' }] }); // subject check
      mockClient.query.mockResolvedValueOnce({}); // BEGIN
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'q-1',
            subject_id: 'sub-1',
            question_type: 'SHORT_ANSWER',
            content: 'Kitab suci?',
            weight: 2.0,
            answer_key: 'Al-Qur\'an',
            alt_keys: ['Al Quran', 'Alquran'],
          },
        ],
      }); // INSERT question
      mockClient.query.mockResolvedValueOnce({}); // COMMIT

      const result = await service.createQuestion(
        {
          subject_id: 'sub-1',
          question_type: 'SHORT_ANSWER',
          content: 'Kitab suci?',
          weight: 2.0,
          answer_key: 'Al-Qur\'an',
          alt_keys: ['  Al Quran  ', 'Alquran', 'al quran'],
        },
        'user-1',
      );

      expect(result.id).toBe('q-1');
      expect(result.alt_keys).toEqual(['Al Quran', 'Alquran']);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
    });

    it('forces alt_keys to empty array [] for MULTIPLE_CHOICE (D-64)', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'sub-1' }] });
      mockClient.query.mockResolvedValueOnce({}); // BEGIN
      mockClient.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'q-mc',
            subject_id: 'sub-1',
            question_type: 'MULTIPLE_CHOICE',
            content: '1 + 1 = ?',
            weight: 1.0,
            alt_keys: [],
          },
        ],
      });
      mockClient.query.mockResolvedValueOnce({}); // COMMIT

      const result = await service.createQuestion(
        {
          subject_id: 'sub-1',
          question_type: 'MULTIPLE_CHOICE',
          content: '1 + 1 = ?',
          alt_keys: ['ignored-key'],
        },
        'user-1',
      );

      // Verify that the query received '[]'
      const insertCall = mockClient.query.mock.calls[1];
      expect(insertCall[1][5]).toBe('[]');
      expect(result.alt_keys).toEqual([]);
    });
  });

  describe('deleteQuestion (Soft vs Hard Delete)', () => {
    it('executes SOFT DELETE when question is linked to exam_questions', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'q-1', is_active: true }] }); // exists
      db.query.mockResolvedValueOnce({ rows: [{ count: 1 }] }); // exam_questions count
      db.query.mockResolvedValueOnce({ rows: [] }); // update query

      const result = await service.deleteQuestion('q-1');

      expect(result.success).toBe(true);
      expect(result.action).toBe('DEACTIVATED');
      const updateCall = db.query.mock.calls[2][0];
      expect(updateCall).toContain('is_active = FALSE');
    });

    it('executes HARD DELETE when question has 0 exam linkages', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'q-clean', is_active: true }] }); // exists
      db.query.mockResolvedValueOnce({ rows: [{ count: 0 }] }); // exam_questions count
      db.query.mockResolvedValueOnce({ rows: [] }); // delete query

      const result = await service.deleteQuestion('q-clean');

      expect(result.success).toBe(true);
      expect(result.action).toBe('DELETED');
      const deleteCall = db.query.mock.calls[2][0];
      expect(deleteCall).toContain('DELETE FROM questions WHERE id = $1');
    });
  });
});
