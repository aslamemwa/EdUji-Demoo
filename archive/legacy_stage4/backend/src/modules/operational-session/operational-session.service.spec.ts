import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../../database/database.service';
import { OperationalSessionService } from './operational-session.service';

describe('OperationalSessionService', () => {
  let service: OperationalSessionService;
  let db: { query: jest.Mock };

  beforeEach(async () => {
    db = { query: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OperationalSessionService,
        { provide: DatabaseService, useValue: db },
      ],
    }).compile();

    service = module.get<OperationalSessionService>(OperationalSessionService);
  });

  describe('getSession', () => {
    it('throws NotFoundException if operational session is not initialized', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });
      await expect(service.getSession()).rejects.toThrow(NotFoundException);
    });

    it('returns session with is_open = false when is_manually_closed is true', async () => {
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'sess-1',
            lock_time: '16:00:00',
            is_manually_closed: true,
            updated_by: 'admin-1',
            updated_at: new Date(),
          },
        ],
      });
      db.query.mockResolvedValueOnce({ rows: [{ timezone: 'Asia/Makassar' }] }); // school timezone

      const result = await service.getSession();
      expect(result.id).toBe('sess-1');
      expect(result.is_manually_closed).toBe(true);
      expect(result.is_open).toBe(false);
    });

    it('evaluates is_open based on lock_time', () => {
      // 23:59:59 should be after any normal business hour
      expect(service.isTimeOpen('00:00:00', 'UTC')).toBe(false);
      expect(service.isTimeOpen('23:59:59', 'UTC')).toBe(true);
    });
  });

  describe('updateSession', () => {
    it('updates lock_time and is_manually_closed', async () => {
      // getSession check
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'sess-1', lock_time: '16:00:00', is_manually_closed: false }],
      });
      db.query.mockResolvedValueOnce({ rows: [{ timezone: 'Asia/Makassar' }] });

      // update query
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'sess-1', lock_time: '15:00:00', is_manually_closed: true }],
      });

      // getSession after update
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'sess-1', lock_time: '15:00:00', is_manually_closed: true }],
      });
      db.query.mockResolvedValueOnce({ rows: [{ timezone: 'Asia/Makassar' }] });

      const result = await service.updateSession(
        { lock_time: '15:00', is_manually_closed: true },
        'admin-1',
      );

      expect(result.lock_time).toBe('15:00:00');
      expect(result.is_manually_closed).toBe(true);
      expect(result.is_open).toBe(false);
    });
  });
});
