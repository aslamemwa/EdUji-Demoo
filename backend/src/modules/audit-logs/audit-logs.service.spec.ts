import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../../database/database.service';
import { AuditLogsService } from './audit-logs.service';

describe('AuditLogsService', () => {
  let service: AuditLogsService;
  let db: { query: jest.Mock };

  beforeEach(async () => {
    db = {
      query: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditLogsService,
        {
          provide: DatabaseService,
          useValue: db,
        },
      ],
    }).compile();

    service = module.get<AuditLogsService>(AuditLogsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Append-Only Principle (D-20)', () => {
    it('should NOT have update or delete methods on service', () => {
      expect((service as any).update).toBeUndefined();
      expect((service as any).updateAuditLog).toBeUndefined();
      expect((service as any).delete).toBeUndefined();
      expect((service as any).deleteAuditLog).toBeUndefined();
      expect((service as any).remove).toBeUndefined();
    });
  });

  describe('log', () => {
    it('should insert an audit record and return the created item', async () => {
      const mockResult = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        actor_user_id: 'user-uuid-1',
        action: 'ACCESS_OVERRIDE',
        entity_type: 'EXAM_CLASS_ACCESS',
        entity_id: 'access-uuid-1',
        reason: 'Perpanjangan darurat',
        payload_before: { access_status: 'OPEN' },
        payload_after: { access_status: 'OPEN', is_manual_override: true },
        ip_address: '127.0.0.1',
        created_at: new Date(),
      };

      db.query.mockResolvedValueOnce({ rows: [mockResult] });

      const result = await service.log(
        {
          action: 'ACCESS_OVERRIDE',
          entity_type: 'EXAM_CLASS_ACCESS',
          entity_id: 'access-uuid-1',
          reason: 'Perpanjangan darurat',
          payload_before: { access_status: 'OPEN' },
          payload_after: { access_status: 'OPEN', is_manual_override: true },
          ip_address: '127.0.0.1',
        },
        'user-uuid-1',
      );

      expect(db.query).toHaveBeenCalledTimes(1);
      const queryCall = db.query.mock.calls[0];
      expect(queryCall[0]).toContain('INSERT INTO audit_logs');
      expect(queryCall[1][0]).toBe('user-uuid-1');
      expect(queryCall[1][1]).toBe('ACCESS_OVERRIDE');
      expect(queryCall[1][2]).toBe('EXAM_CLASS_ACCESS');
      expect(result.id).toBe(mockResult.id);
      expect(result.action).toBe('ACCESS_OVERRIDE');
    });
  });

  describe('queryAuditLogs', () => {
    it('should query audit logs with pagination and filters', async () => {
      db.query
        .mockResolvedValueOnce({ rows: [{ total: 1 }] })
        .mockResolvedValueOnce({
          rows: [
            {
              id: 'log-1',
              actor_user_id: 'admin-1',
              action: 'OPERATIONAL_SESSION_UPDATE',
              entity_type: 'OPERATIONAL_SESSION',
              entity_id: null,
              reason: 'Ubah jam sekolah',
              payload_before: null,
              payload_after: null,
              ip_address: '192.168.1.1',
              created_at: new Date(),
              actor_name: 'Administrator',
            },
          ],
        });

      const result = await service.queryAuditLogs({
        action: 'OPERATIONAL_SESSION_UPDATE',
        limit: 10,
        offset: 0,
      });

      expect(db.query).toHaveBeenCalledTimes(2);
      expect(result.meta.total).toBe(1);
      expect(result.meta.limit).toBe(10);
      expect(result.data.length).toBe(1);
      expect(result.data[0].actor_name).toBe('Administrator');
    });
  });
});
