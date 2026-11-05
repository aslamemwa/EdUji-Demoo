import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../../database/database.service';
import { StudentsService } from './students.service';

describe('StudentsService', () => {
  let service: StudentsService;
  let db: { query: jest.Mock; getPool: jest.Mock };
  let jwt: { sign: jest.Mock };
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
    jwt = { sign: jest.fn().mockReturnValue('mock_identity_token') };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StudentsService,
        { provide: DatabaseService, useValue: db },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = module.get<StudentsService>(StudentsService);
  });

  const validDto = {
    class_group_id: 'c1a2b3c4-0000-0000-0000-000000000001',
    student_id: 'STD-2026-3A01',
    full_name: 'Ahmad Fadhil',
  };

  describe('verifyIdentity', () => {
    it('throws NotFoundException if student is not found', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });
      await expect(service.verifyIdentity(validDto)).rejects.toThrow(NotFoundException);
    });

    it('throws ForbiddenException with STUDENT_DEACTIVATED if student is inactive (D-62)', async () => {
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 's1',
            student_id: 'STD-2026-3A01',
            full_name: 'Ahmad Fadhil',
            normalized_name: 'ahmad fadhil',
            class_group_id: validDto.class_group_id,
            is_active: false,
            class_name: '3A',
          },
        ],
      });

      try {
        await service.verifyIdentity(validDto);
        fail('expected to throw');
      } catch (err: any) {
        expect(err).toBeInstanceOf(ForbiddenException);
        expect(err.response.message).toBe('STUDENT_DEACTIVATED');
      }
    });

    it('throws BadRequestException with NAME_MISMATCH if full_name does not match normalized_name', async () => {
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 's1',
            student_id: 'STD-2026-3A01',
            full_name: 'Ahmad Fadhil',
            normalized_name: 'ahmad fadhil',
            class_group_id: validDto.class_group_id,
            is_active: true,
            class_name: '3A',
          },
        ],
      });

      const mismatchDto = { ...validDto, full_name: 'Ahmad Beda' };
      try {
        await service.verifyIdentity(mismatchDto);
        fail('expected to throw');
      } catch (err: any) {
        expect(err).toBeInstanceOf(BadRequestException);
        expect(err.response.message).toBe('NAME_MISMATCH');
        expect(err.getStatus()).toBe(400);
      }
    });

    it('triggers 429 TOO_MANY_ATTEMPTS after 5 consecutive failed attempts (network-agnostic throttling)', async () => {
      const mockStudent = {
        id: 's1',
        student_id: 'STD-2026-3A01',
        full_name: 'Ahmad Fadhil',
        normalized_name: 'ahmad fadhil',
        class_group_id: validDto.class_group_id,
        is_active: true,
        class_name: '3A',
      };

      for (let i = 0; i < 5; i++) {
        db.query.mockResolvedValueOnce({ rows: [mockStudent] });
        await expect(
          service.verifyIdentity({ ...validDto, full_name: `Salah ${i}` }),
        ).rejects.toThrow(BadRequestException);
      }

      try {
        await service.verifyIdentity(validDto);
        fail('expected to throw 429');
      } catch (err: any) {
        expect(err).toBeInstanceOf(HttpException);
        expect(err.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
        expect(err.response.message).toBe('TOO_MANY_ATTEMPTS');
        expect(err.response.retry_after_seconds).toBeGreaterThan(0);
      }
    });

    it('normalizes spaces/casing and issues identity_token on valid verification', async () => {
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 's1',
            student_id: 'STD-2026-3A01',
            full_name: 'Ahmad Fadhil',
            normalized_name: 'ahmad fadhil',
            class_group_id: validDto.class_group_id,
            is_active: true,
            class_name: '3A',
          },
        ],
      });

      const messyNameDto = { ...validDto, full_name: '   AHMAD    fadhil   ' };
      const result = await service.verifyIdentity(messyNameDto);

      expect(result.success).toBe(true);
      expect(result.data.student_uid).toBe('s1');
      expect(result.data.student_id).toBe('STD-2026-3A01');
      expect(result.data.class_group).toBe('3A');
      expect(result.data.identity_token).toBe('mock_identity_token');
    });

    it('sweeps expired throttle entries to prevent memory leaks', async () => {
      const map = service.getFailedAttemptsMap();
      const expiredKey = 'class-expired:std-expired';
      const activeKey = 'class-active:std-active';

      map.set(expiredKey, {
        count: 2,
        lockedUntil: Date.now() - 5000,
        lastAttemptAt: Date.now() - 15 * 60 * 1000,
      });

      map.set(activeKey, {
        count: 1,
        lockedUntil: 0,
        lastAttemptAt: Date.now() - 60 * 1000,
      });

      db.query.mockResolvedValueOnce({ rows: [] });

      await expect(service.verifyIdentity(validDto)).rejects.toThrow(NotFoundException);

      expect(map.has(expiredKey)).toBe(false);
      expect(map.has(activeKey)).toBe(true);
    });
  });

  describe('normalizeName (D-58)', () => {
    it('trims, lowercases, and collapses multiple spaces into single space', () => {
      expect(service.normalizeName('   MUHAMMAD     HUSAIN   ALI  ')).toBe(
        'muhammad husain ali',
      );
    });
  });

  describe('createStudent', () => {
    it('auto-generates normalized_name and creates student', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'cg-1' }] }); // class exists
      db.query.mockResolvedValueOnce({ rows: [] }); // unique student_id check
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 's-new',
            student_id: 'STD-100',
            full_name: '  Siti   Aisyah  ',
            normalized_name: 'siti aisyah',
            is_active: true,
          },
        ],
      });

      const result = await service.createStudent({
        student_id: 'STD-100',
        class_group_id: 'cg-1',
        full_name: '  Siti   Aisyah  ',
      });

      expect(result.student_id).toBe('STD-100');
      expect(result.normalized_name).toBe('siti aisyah');
    });

    it('throws ConflictException on duplicate student_id', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'cg-1' }] });
      db.query.mockResolvedValueOnce({ rows: [{ id: 's-existing' }] });

      await expect(
        service.createStudent({
          student_id: 'STD-DUPLICATE',
          class_group_id: 'cg-1',
          full_name: 'Ali',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('bulkCreateStudents', () => {
    it('inserts array of students in atomic transaction', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'cg-1' }] }); // class check
      mockClient.query.mockResolvedValueOnce({}); // BEGIN
      mockClient.query.mockResolvedValueOnce({
        rows: [{ id: 's1', student_id: 'S1', full_name: 'A' }],
      });
      mockClient.query.mockResolvedValueOnce({
        rows: [{ id: 's2', student_id: 'S2', full_name: 'B' }],
      });
      mockClient.query.mockResolvedValueOnce({}); // COMMIT

      const result = await service.bulkCreateStudents({
        class_group_id: 'cg-1',
        students: [
          { student_id: 'S1', full_name: 'A' },
          { student_id: 'S2', full_name: 'B' },
        ],
      });

      expect(result.length).toBe(2);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
      expect(mockClient.release).toHaveBeenCalled();
    });
  });

  describe('deleteStudent (D-62 Conditional Deletion)', () => {
    it('executes SOFT DELETE (DEACTIVATED) when student has exam attempts or remedial grants', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 's-with-history', student_id: 'STD-01', is_active: true }],
      }); // existence check
      db.query.mockResolvedValueOnce({
        rows: [{ attempts_count: 2, grants_count: 0 }],
      }); // history check
      db.query.mockResolvedValueOnce({ rows: [] }); // soft delete UPDATE

      const result = await service.deleteStudent('s-with-history');

      expect(result.success).toBe(true);
      expect(result.action).toBe('DEACTIVATED');
      expect(result.message).toContain('D-62');

      const updateCall = db.query.mock.calls[2][0];
      expect(updateCall).toContain('is_active = FALSE');
      expect(updateCall).toContain('deactivated_at = NOW()');
    });

    it('executes HARD DELETE (DELETED) when student has 0 history', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 's-clean', student_id: 'STD-02', is_active: true }],
      }); // existence check
      db.query.mockResolvedValueOnce({
        rows: [{ attempts_count: 0, grants_count: 0 }],
      }); // history check (0)
      db.query.mockResolvedValueOnce({ rows: [] }); // hard delete DELETE

      const result = await service.deleteStudent('s-clean');

      expect(result.success).toBe(true);
      expect(result.action).toBe('DELETED');
      expect(result.message).toContain('berhasil dihapus permanen');

      const deleteCall = db.query.mock.calls[2][0];
      expect(deleteCall).toContain('DELETE FROM students WHERE id = $1');
    });
  });

  describe('Discovery Endpoints ST4-13', () => {
    it('getPublicClasses returns ordered class list', async () => {
      const mockClasses = [
        { id: 'c1', name: '3A', grade_level: 3 },
        { id: 'c2', name: '3B', grade_level: 3 },
      ];
      db.query.mockResolvedValueOnce({ rows: mockClasses });

      const result = await service.getPublicClasses();
      expect(result).toEqual(mockClasses);
      expect(db.query.mock.calls[0][0]).toContain('FROM class_groups');
      expect(db.query.mock.calls[0][0]).toContain('ORDER BY grade_level ASC, name ASC');
    });

    it('getPublicRoster returns active students for class', async () => {
      const mockStudents = [
        { id: 's1', student_id: 'STD-01', full_name: 'Ahmad Fauzi', class_name: '4A' },
      ];
      db.query.mockResolvedValueOnce({ rows: mockStudents });

      const result = await service.getPublicRoster('cg-uuid');
      expect(result).toEqual(mockStudents);
      expect(db.query.mock.calls[0][0]).toContain('s.class_group_id = $1');
      expect(db.query.mock.calls[0][0]).toContain('s.is_active = TRUE');
      expect(db.query.mock.calls[0][1]).toEqual(['cg-uuid']);
    });
  });
});
