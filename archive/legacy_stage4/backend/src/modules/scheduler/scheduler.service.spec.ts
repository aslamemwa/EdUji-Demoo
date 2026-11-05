import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../../database/database.service';
import { SchedulerService } from './scheduler.service';

describe('SchedulerService', () => {
  let service: SchedulerService;
  let db: { query: jest.Mock };

  beforeEach(async () => {
    db = {
      query: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SchedulerService,
        {
          provide: DatabaseService,
          useValue: db,
        },
      ],
    }).compile();

    service = module.get<SchedulerService>(SchedulerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('evaluateExamAccesses (D-39, D-59)', () => {
    it('should query auto-open and auto-close respecting is_manual_override = FALSE', async () => {
      // Mock open query result
      db.query.mockResolvedValueOnce({ rows: [{ id: 'access-1' }, { id: 'access-2' }] });
      // Mock close query result
      db.query.mockResolvedValueOnce({ rows: [{ id: 'access-3' }] });

      const result = await service.evaluateExamAccesses();

      expect(db.query).toHaveBeenCalledTimes(2);

      // Verify Auto-open query
      const openCall = db.query.mock.calls[0];
      expect(openCall[0]).toContain("SET access_status = 'OPEN'");
      expect(openCall[0]).toContain("access_status = 'NOT_OPEN'");
      expect(openCall[0]).toContain('is_manual_override = FALSE');

      // Verify Auto-close query (D-59 override protection & ACCESS_CLOSED status)
      const closeCall = db.query.mock.calls[1];
      expect(closeCall[0]).toContain("SET access_status = 'ACCESS_CLOSED'");
      expect(closeCall[0]).toContain("access_status = 'OPEN'");
      expect(closeCall[0]).toContain('is_manual_override = FALSE');

      expect(result.opened).toBe(2);
      expect(result.closed).toBe(1);
    });
  });

  describe('purgeExpiredIdempotencyKeys (OQ-33)', () => {
    it('should delete expired idempotency keys', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ key: 'k-1' }, { key: 'k-2' }, { key: 'k-3' }],
      });

      const count = await service.purgeExpiredIdempotencyKeys();

      expect(db.query).toHaveBeenCalledTimes(1);
      const call = db.query.mock.calls[0];
      expect(call[0]).toContain('DELETE FROM idempotency_keys');
      expect(call[0]).toContain('expires_at < NOW()');
      expect(count).toBe(3);
    });
  });

  describe('expireRemedialGrants (D-42)', () => {
    it('should mark active expired remedial grants as EXPIRED', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'grant-1' }],
      });

      const count = await service.expireRemedialGrants();

      expect(db.query).toHaveBeenCalledTimes(1);
      const call = db.query.mock.calls[0];
      expect(call[0]).toContain("SET status = 'EXPIRED'");
      expect(call[0]).toContain("status = 'ACTIVE'");
      expect(call[0]).toContain('valid_until < NOW()');
      expect(count).toBe(1);
    });
  });

  describe('runAllEvaluations', () => {
    it('should run all evaluations and return aggregated results', async () => {
      // open
      db.query.mockResolvedValueOnce({ rows: [{ id: 'acc-1' }] });
      // close
      db.query.mockResolvedValueOnce({ rows: [] });
      // purge keys
      db.query.mockResolvedValueOnce({ rows: [{ key: 'k-1' }] });
      // expire grants
      db.query.mockResolvedValueOnce({ rows: [{ id: 'g-1' }, { id: 'g-2' }] });

      const result = await service.runAllEvaluations();

      expect(result.opened_accesses).toBe(1);
      expect(result.closed_accesses).toBe(0);
      expect(result.purged_idempotency_keys).toBe(1);
      expect(result.expired_remedial_grants).toBe(2);
      expect(result.executed_at).toBeDefined();
    });
  });
});
