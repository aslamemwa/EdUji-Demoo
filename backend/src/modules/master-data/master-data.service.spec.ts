import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import { DatabaseService } from '../../database/database.service';
import { MasterDataService } from './master-data.service';

describe('MasterDataService', () => {
  let service: MasterDataService;
  let db: { query: jest.Mock };

  beforeEach(async () => {
    db = { query: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MasterDataService,
        { provide: DatabaseService, useValue: db },
      ],
    }).compile();

    service = module.get<MasterDataService>(MasterDataService);
  });

  describe('School Profile', () => {
    it('returns school profile row', async () => {
      const mockProfile = {
        id: 'sp-1',
        school_name: 'SDIT Al-Farih',
        timezone: 'Asia/Makassar',
        logo_path: null,
      };
      db.query.mockResolvedValueOnce({ rows: [mockProfile] });

      const result = await service.getSchoolProfile();
      expect(result).toEqual(mockProfile);
    });

    it('throws NotFoundException if school profile is not found', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });
      await expect(service.getSchoolProfile()).rejects.toThrow(NotFoundException);
    });

    it('updates school profile with updated_by user id', async () => {
      const existing = { id: 'sp-1', school_name: 'SDIT Al-Farih' };
      const updated = { id: 'sp-1', school_name: 'SDIT Al-Farih Unggulan' };

      // First call for getSchoolProfile()
      db.query.mockResolvedValueOnce({ rows: [existing] });
      // Second call for update
      db.query.mockResolvedValueOnce({ rows: [updated] });

      const result = await service.updateSchoolProfile(
        { school_name: 'SDIT Al-Farih Unggulan' },
        'admin-user-id',
      );

      expect(result).toEqual(updated);
      expect(db.query).toHaveBeenCalledTimes(2);
    });
  });

  describe('Class Groups', () => {
    it('returns class groups with student counts', async () => {
      const mockClasses = [{ id: 'cg-1', name: '3A', grade_level: 3, student_count: 2 }];
      db.query.mockResolvedValueOnce({ rows: mockClasses });

      const result = await service.getClassGroups();
      expect(result).toEqual(mockClasses);
    });

    it('creates a new class group', async () => {
      db.query.mockResolvedValueOnce({ rows: [] }); // uniqueness check
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'cg-new', name: '1A', grade_level: 1 }],
      });

      const result = await service.createClassGroup({ name: '1A', grade_level: 1 });
      expect(result.name).toBe('1A');
    });

    it('throws ConflictException on duplicate class name', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'existing' }] });
      await expect(
        service.createClassGroup({ name: '3A', grade_level: 3 }),
      ).rejects.toThrow(ConflictException);
    });

    it('throws BadRequestException CLASS_NOT_EMPTY when deleting non-empty class', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'cg-1' }] }); // existence
      db.query.mockResolvedValueOnce({ rows: [{ count: 5 }] }); // student count

      try {
        await service.deleteClassGroup('cg-1');
        fail('expected to throw');
      } catch (err: any) {
        expect(err).toBeInstanceOf(BadRequestException);
        expect(err.response.message).toBe('CLASS_NOT_EMPTY');
      }
    });

    it('deletes empty class successfully', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'cg-1' }] }); // existence
      db.query.mockResolvedValueOnce({ rows: [{ count: 0 }] }); // student count
      db.query.mockResolvedValueOnce({ rows: [{ count: 0 }] }); // exam_class_accesses count
      db.query.mockResolvedValueOnce({ rows: [] }); // delete

      const result = await service.deleteClassGroup('cg-1');
      expect(result.success).toBe(true);
    });
  });

  describe('Subjects', () => {
    it('creates subject and checks uniqueness', async () => {
      db.query.mockResolvedValueOnce({ rows: [] }); // check duplicate
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'sub-1', name: 'Matematika', is_active: true }],
      });

      const result = await service.createSubject({ name: 'Matematika' });
      expect(result.name).toBe('Matematika');
    });

    it('throws BadRequestException SUBJECT_IN_USE when deleting subject with questions', async () => {
      db.query.mockResolvedValueOnce({ rows: [{ id: 'sub-1' }] }); // existence
      db.query.mockResolvedValueOnce({ rows: [{ count: 3 }] }); // question count

      try {
        await service.deleteSubject('sub-1');
        fail('expected to throw');
      } catch (err: any) {
        expect(err).toBeInstanceOf(BadRequestException);
        expect(err.response.message).toBe('SUBJECT_IN_USE');
      }
    });
  });

  describe('Users Management', () => {
    it('creates user with hashed password and must_change_password=true', async () => {
      db.query.mockResolvedValueOnce({ rows: [] }); // uniqueness check
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'u-1',
            username: 'guru_baru',
            email: 'baru@eduji.id',
            full_name: 'Guru Baru',
            role: 'TEACHER',
            is_active: true,
            must_change_password: true,
            token_version: 1,
          },
        ],
      });

      const result = await service.createUser({
        username: 'guru_baru',
        email: 'baru@eduji.id',
        full_name: 'Guru Baru',
        role: 'TEACHER',
        password: 'password123',
      });

      expect(result.username).toBe('guru_baru');
      expect(result.must_change_password).toBe(true);
    });

    it('increments token_version on deactivation (D-52)', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'u-1', is_active: true, token_version: 1 }],
      });
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'u-1', is_active: false, token_version: 2 }],
      });

      const result = await service.updateUser('u-1', { is_active: false });
      expect(result.is_active).toBe(false);
      expect(result.token_version).toBe(2);

      // Verify the query contained token_version increment
      const updateCall = db.query.mock.calls[1][0];
      expect(updateCall).toContain('token_version = token_version + 1');
    });
  });
});
