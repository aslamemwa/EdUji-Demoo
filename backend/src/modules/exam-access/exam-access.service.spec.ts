import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../../database/database.service';
import { ExamAccessService } from './exam-access.service';

describe('ExamAccessService', () => {
  let service: ExamAccessService;
  let db: { query: jest.Mock };

  beforeEach(async () => {
    db = { query: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExamAccessService,
        { provide: DatabaseService, useValue: db },
      ],
    }).compile();

    service = module.get<ExamAccessService>(ExamAccessService);
  });

  describe('createAccess', () => {
    it('throws BadRequestException if auto_close_at is less than auto_open_at', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'exam-1' }] }); // exam check
      db.query.mockResolvedValueOnce({ rows: [{ id: 'cg-1' }] }); // class check

      await expect(
        service.createAccess(
          {
            exam_id: 'exam-1',
            class_group_id: 'cg-1',
            auto_open_at: '2026-11-03T09:00:00.000Z',
            auto_close_at: '2026-11-03T08:00:00.000Z',
          },
          'admin-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws ConflictException if exam is already linked to class', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'exam-1' }] });
      db.query.mockResolvedValueOnce({ rows: [{ id: 'cg-1' }] });
      db.query.mockResolvedValueOnce({ rows: [{ id: 'existing-access' }] });

      await expect(
        service.createAccess(
          { exam_id: 'exam-1', class_group_id: 'cg-1' },
          'admin-1',
        ),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('overrideAccess & resetOverride (D-59)', () => {
    it('sets is_manual_override to true with FORCE_OPEN', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'acc-1' }] }); // getAccessById
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'acc-1',
            is_manual_override: true,
            manual_override_status: 'FORCE_OPEN',
          },
        ],
      });

      const result = await service.overrideAccess('acc-1', 'FORCE_OPEN', 'admin-1');
      expect(result.is_manual_override).toBe(true);
      expect(result.manual_override_status).toBe('FORCE_OPEN');
    });

    it('resets manual override to null', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'acc-1' }] }); // getAccessById
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'acc-1',
            is_manual_override: false,
            manual_override_status: null,
          },
        ],
      });

      const result = await service.resetOverride('acc-1', 'admin-1');
      expect(result.is_manual_override).toBe(false);
      expect(result.manual_override_status).toBeNull();
    });
  });

  describe('evaluateAccess (D-46 4-Variable Machine)', () => {
    it('returns BLOCKED when student is deactivated', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'std-1', is_active: false, class_group_id: 'cg-1' }],
      });

      const result = await service.evaluateAccess({ student_id: 'std-1', exam_id: 'exam-1' });
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe('STUDENT_DEACTIVATED');
    });

    it('returns BLOCKED when exam is not linked to student class', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'std-1', is_active: true, class_group_id: 'cg-1' }],
      });
      db.query.mockResolvedValueOnce({ rows: [] }); // exam_class_accesses

      const result = await service.evaluateAccess({ student_id: 'std-1', exam_id: 'exam-1' });
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe('EXAM_NOT_ASSIGNED_TO_CLASS');
    });

    it('returns BLOCKED when class access is manually LOCKED_CLOSED (D-59)', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'std-1', is_active: true, class_group_id: 'cg-1' }],
      });
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'acc-1',
            is_manual_override: true,
            manual_override_status: 'LOCKED_CLOSED',
          },
        ],
      });

      const result = await service.evaluateAccess({ student_id: 'std-1', exam_id: 'exam-1' });
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe('EXAM_CLASS_LOCKED');
    });

    it('returns RESUME when student has an IN_PROGRESS attempt', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'std-1', is_active: true, class_group_id: 'cg-1' }],
      });
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'acc-1',
            access_status: 'OPEN',
            is_manual_override: false,
            manual_override_status: null,
          },
        ],
      });
      db.query.mockResolvedValueOnce({ rows: [{ lock_time: '23:59:59', is_manually_closed: false }] }); // session
      db.query.mockResolvedValueOnce({
        rows: [
          { id: 'att-1', attempt_number: 1, state: 'IN_PROGRESS', remedial_grant_id: null },
        ],
      });

      const result = await service.evaluateAccess({ student_id: 'std-1', exam_id: 'exam-1' });
      expect(result.allowed).toBe(true);
      expect(result.action).toBe('RESUME');
      expect(result.attempt_number).toBe(1);
    });

    it('returns START_FIRST_ATTEMPT for attempt 1 when clean and open', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'std-1', is_active: true, class_group_id: 'cg-1' }],
      });
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'acc-1',
            access_status: 'OPEN',
            is_manual_override: false,
            manual_override_status: null,
          },
        ],
      });
      db.query.mockResolvedValueOnce({ rows: [{ lock_time: '23:59:59', is_manually_closed: false }] }); // session open
      db.query.mockResolvedValueOnce({ rows: [] }); // 0 attempts

      const result = await service.evaluateAccess({ student_id: 'std-1', exam_id: 'exam-1' });
      expect(result.allowed).toBe(true);
      expect(result.action).toBe('START_FIRST_ATTEMPT');
      expect(result.attempt_number).toBe(1);
    });

    it('returns START_REMEDIAL when student completed attempt 1 and has active remedial grant', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'std-1', is_active: true, class_group_id: 'cg-1' }],
      });
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'acc-1',
            access_status: 'OPEN',
            is_manual_override: false,
            manual_override_status: null,
          },
        ],
      });
      db.query.mockResolvedValueOnce({ rows: [{ lock_time: '23:59:59', is_manually_closed: false }] }); // session open
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'att-1', attempt_number: 1, state: 'SUBMITTED' }],
      }); // finished attempt 1
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'rg-1',
            allowed_attempt_number: 2,
            status: 'ACTIVE',
            allows_outside_operational_hours: false,
          },
        ],
      }); // active remedial grant

      const result = await service.evaluateAccess({ student_id: 'std-1', exam_id: 'exam-1' });
      expect(result.allowed).toBe(true);
      expect(result.action).toBe('START_REMEDIAL');
      expect(result.attempt_number).toBe(2);
      expect(result.remedial_grant_id).toBe('rg-1');
    });

    it('returns ATTEMPT_ALREADY_USED when student completed attempt 1 and has no active remedial grant', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'std-1', is_active: true, class_group_id: 'cg-1' }],
      });
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'acc-1',
            access_status: 'OPEN',
            is_manual_override: false,
            manual_override_status: null,
          },
        ],
      });
      db.query.mockResolvedValueOnce({ rows: [{ lock_time: '23:59:59', is_manually_closed: false }] });
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'att-1', attempt_number: 1, state: 'SUBMITTED' }],
      });
      db.query.mockResolvedValueOnce({ rows: [] }); // no active grant

      const result = await service.evaluateAccess({ student_id: 'std-1', exam_id: 'exam-1' });
      expect(result.allowed).toBe(false);
      expect(result.reason).toBe('ATTEMPT_ALREADY_USED');
    });
  });
});
