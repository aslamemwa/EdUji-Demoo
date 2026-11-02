import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../../database/database.service';
import { SecurityEventsService } from './security-events.service';

describe('SecurityEventsService', () => {
  let service: SecurityEventsService;
  let db: { query: jest.Mock };

  beforeEach(async () => {
    db = {
      query: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SecurityEventsService,
        {
          provide: DatabaseService,
          useValue: db,
        },
      ],
    }).compile();

    service = module.get<SecurityEventsService>(SecurityEventsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('recordEvent', () => {
    it('should record an anomaly event and return row', async () => {
      const mockRow = {
        id: 'sec-event-1',
        exam_attempt_id: 'attempt-uuid-1',
        student_id: 'student-uuid-1',
        event_type: 'APP_SWITCH_DETECTED',
        detail: 'Siswa berpindah jendela aplikasi selama 10 detik',
        client_reported_at: new Date('2026-11-02T10:15:20.000Z'),
        occurred_at: new Date(),
      };

      db.query.mockResolvedValueOnce({ rows: [mockRow] });

      const result = await service.recordEvent(
        {
          exam_attempt_id: 'attempt-uuid-1',
          event_type: 'APP_SWITCH_DETECTED',
          detail: 'Siswa berpindah jendela aplikasi selama 10 detik',
          client_reported_at: '2026-11-02T10:15:20.000Z',
        },
        'student-uuid-1',
      );

      expect(db.query).toHaveBeenCalledTimes(1);
      const queryCall = db.query.mock.calls[0];
      expect(queryCall[0]).toContain('INSERT INTO security_events');
      expect(queryCall[1][0]).toBe('attempt-uuid-1');
      expect(queryCall[1][1]).toBe('student-uuid-1');
      expect(queryCall[1][2]).toBe('APP_SWITCH_DETECTED');
      expect(result.id).toBe(mockRow.id);
      expect(result.event_type).toBe('APP_SWITCH_DETECTED');
    });
  });

  describe('queryEvents', () => {
    it('should query security events with student details', async () => {
      db.query
        .mockResolvedValueOnce({ rows: [{ total: 1 }] })
        .mockResolvedValueOnce({
          rows: [
            {
              id: 'sec-event-1',
              exam_attempt_id: 'attempt-uuid-1',
              student_id: 'student-uuid-1',
              event_type: 'APP_SWITCH_DETECTED',
              detail: 'Beralih tab browser',
              client_reported_at: null,
              occurred_at: new Date(),
              student_nis: 'NIS-001',
              student_name: 'Ahmad Siswa',
            },
          ],
        });

      const result = await service.queryEvents({
        exam_attempt_id: 'attempt-uuid-1',
        limit: 20,
        offset: 0,
      });

      expect(db.query).toHaveBeenCalledTimes(2);
      expect(result.meta.total).toBe(1);
      expect(result.data.length).toBe(1);
      expect(result.data[0].student_nis).toBe('NIS-001');
      expect(result.data[0].student_name).toBe('Ahmad Siswa');
    });
  });
});
