import { BadRequestException, ForbiddenException, HttpException, HttpStatus, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../../database/database.service';
import { StudentsService } from './students.service';

describe('StudentsService', () => {
  let service: StudentsService;
  let db: { query: jest.Mock };
  let jwt: { sign: jest.Mock };

  beforeEach(async () => {
    db = { query: jest.fn() };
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

    // 5 failed name attempts
    for (let i = 0; i < 5; i++) {
      db.query.mockResolvedValueOnce({ rows: [mockStudent] });
      await expect(service.verifyIdentity({ ...validDto, full_name: `Salah ${i}` })).rejects.toThrow(
        BadRequestException,
      );
    }

    // 6th attempt should be blocked by 429 cooldown without querying DB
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
    expect(jwt.sign).toHaveBeenCalledWith(
      expect.objectContaining({
        role: 'STUDENT',
        type: 'identity',
      }),
      { expiresIn: '4h' },
    );
  });

  it('sweeps expired throttle entries to prevent memory leaks', async () => {
    const map = service.getFailedAttemptsMap();
    const expiredKey = 'class-expired:std-expired';
    const activeKey = 'class-active:std-active';

    // Insert an expired record (> 10m idle and cooldown passed)
    map.set(expiredKey, {
      count: 2,
      lockedUntil: Date.now() - 5000,
      lastAttemptAt: Date.now() - 15 * 60 * 1000,
    });

    // Insert an active record (< 10m idle)
    map.set(activeKey, {
      count: 1,
      lockedUntil: 0,
      lastAttemptAt: Date.now() - 60 * 1000,
    });

    db.query.mockResolvedValueOnce({ rows: [] });

    // Calling verifyIdentity triggers sweepExpiredThrottleEntries
    await expect(service.verifyIdentity(validDto)).rejects.toThrow(NotFoundException);

    expect(map.has(expiredKey)).toBe(false);
    expect(map.has(activeKey)).toBe(true);
  });
});
