import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../../database/database.service';
import { RemedialGrantsService } from './remedial-grants.service';

describe('RemedialGrantsService', () => {
  let service: RemedialGrantsService;
  let db: { query: jest.Mock };

  beforeEach(async () => {
    db = { query: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RemedialGrantsService,
        { provide: DatabaseService, useValue: db },
      ],
    }).compile();

    service = module.get<RemedialGrantsService>(RemedialGrantsService);
  });

  describe('createGrant (D-11, D-12, D-42)', () => {
    it('throws BadRequestException if student never attempted Attempt 1', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'std-1', class_group_id: 'cg-1', is_active: true }],
      }); // student check
      db.query.mockResolvedValueOnce({ rows: [{ id: 'exam-1' }] }); // exam check
      db.query.mockResolvedValueOnce({ rows: [{ id: 'acc-1' }] }); // access check
      db.query.mockResolvedValueOnce({ rows: [{ count: 0, max_attempt: 0 }] }); // attempts count == 0
      db.query.mockResolvedValueOnce({ rows: [{ max_grant_attempt: 0 }] }); // grants count

      await expect(
        service.createGrant(
          {
            student_id: 'std-1',
            exam_id: 'exam-1',
            expiry_mode: 'END_OF_SCHOOL_DAY',
          },
          'teacher-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('creates remedial grant with allowed_attempt_number = 2 after attempt 1 (D-42)', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'std-1', class_group_id: 'cg-1', is_active: true }],
      }); // student
      db.query.mockResolvedValueOnce({ rows: [{ id: 'exam-1' }] }); // exam
      db.query.mockResolvedValueOnce({ rows: [{ id: 'acc-1' }] }); // class access
      db.query.mockResolvedValueOnce({ rows: [{ count: 1, max_attempt: 1 }] }); // attempt 1 finished
      db.query.mockResolvedValueOnce({ rows: [{ max_grant_attempt: 0 }] }); // no previous grant
      db.query.mockResolvedValueOnce({ rows: [] }); // no active grant
      db.query.mockResolvedValueOnce({ rows: [{ lock_time: '16:00:00' }] }); // operational session lock_time
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'rg-new',
            student_id: 'std-1',
            exam_id: 'exam-1',
            allowed_attempt_number: 2,
            granted_by: 'teacher-1',
            status: 'ACTIVE',
            expiry_mode: 'END_OF_SCHOOL_DAY',
          },
        ],
      }); // insert

      const result = await service.createGrant(
        {
          student_id: 'std-1',
          exam_id: 'exam-1',
          expiry_mode: 'END_OF_SCHOOL_DAY',
        },
        'teacher-1',
      );

      expect(result.id).toBe('rg-new');
      expect(result.allowed_attempt_number).toBe(2);
      expect(result.status).toBe('ACTIVE');
    });

    it('throws BadRequestException if active remedial grant already exists', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'std-1', class_group_id: 'cg-1', is_active: true }],
      });
      db.query.mockResolvedValueOnce({ rows: [{ id: 'exam-1' }] });
      db.query.mockResolvedValueOnce({ rows: [{ id: 'acc-1' }] });
      db.query.mockResolvedValueOnce({ rows: [{ count: 1, max_attempt: 1 }] });
      db.query.mockResolvedValueOnce({ rows: [{ max_grant_attempt: 2 }] });
      db.query.mockResolvedValueOnce({ rows: [{ id: 'active-grant-1' }] }); // active grant exists!

      await expect(
        service.createGrant(
          {
            student_id: 'std-1',
            exam_id: 'exam-1',
            expiry_mode: 'END_OF_SCHOOL_DAY',
          },
          'teacher-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('revokeGrant', () => {
    it('throws BadRequestException if grant is already USED', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'rg-1', status: 'USED' }],
      }); // getGrantById

      await expect(
        service.revokeGrant('rg-1', 'teacher-1', 'Batal'),
      ).rejects.toThrow(BadRequestException);
    });

    it('revokes active grant successfully', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'rg-1', status: 'ACTIVE' }],
      }); // getGrantById
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'rg-1',
            status: 'REVOKED',
            revoked_by: 'teacher-1',
            note: 'Dicabut',
          },
        ],
      }); // update

      const result = await service.revokeGrant('rg-1', 'teacher-1', 'Dicabut');
      expect(result.status).toBe('REVOKED');
      expect(result.revoked_by).toBe('teacher-1');
    });
  });
});
