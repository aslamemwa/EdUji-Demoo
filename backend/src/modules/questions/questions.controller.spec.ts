import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QuestionsController } from './questions.controller';
import { QuestionsService } from './questions.service';

describe('QuestionsController (RBAC Otorisasi & Unit Test)', () => {
  let controller: QuestionsController;
  let service: jest.Mocked<QuestionsService>;
  let rolesGuard: RolesGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    rolesGuard = new RolesGuard(reflector);

    service = {
      getQuestions: jest.fn(),
      getQuestionById: jest.fn(),
      createQuestion: jest.fn(),
      updateQuestion: jest.fn(),
      deleteQuestion: jest.fn(),
    } as unknown as jest.Mocked<QuestionsService>;

    controller = new QuestionsController(service);
  });

  function createMockContext(handler: Function, userRole?: string): ExecutionContext {
    return {
      getHandler: () => handler,
      getClass: () => QuestionsController,
      switchToHttp: () => ({
        getRequest: () => ({
          user: userRole ? { id: 'usr-123', role: userRole } : null,
        }),
        getResponse: () => ({}),
        getNext: () => ({}),
      }),
    } as unknown as ExecutionContext;
  }

  // ============================================================================
  // 1. AUDIT RBAC KONTROLER: ADMIN DIBLOKIR 403 PADA OPERASI AKADEMIK (D-50)
  // ============================================================================
  describe('RBAC Authorization Guard via RolesGuard (D-50 Enforced)', () => {
    it('menolak akun ADMIN dengan ForbiddenException (403) pada method create (POST /questions)', () => {
      const ctxAdmin = createMockContext(controller.create, 'ADMIN');
      expect(() => rolesGuard.canActivate(ctxAdmin)).toThrow(ForbiddenException);

      try {
        rolesGuard.canActivate(ctxAdmin);
      } catch (err: any) {
        expect(err.getStatus()).toBe(403);
        expect(err.getResponse()).toMatchObject({
          statusCode: 403,
          message: 'INSUFFICIENT_PERMISSIONS',
        });
      }
    });

    it('menolak akun ADMIN dengan ForbiddenException (403) pada method update (PATCH /questions/:id)', () => {
      const ctxAdmin = createMockContext(controller.update, 'ADMIN');
      expect(() => rolesGuard.canActivate(ctxAdmin)).toThrow(ForbiddenException);

      try {
        rolesGuard.canActivate(ctxAdmin);
      } catch (err: any) {
        expect(err.getStatus()).toBe(403);
      }
    });

    it('menolak akun ADMIN dengan ForbiddenException (403) pada method delete (DELETE /questions/:id)', () => {
      const ctxAdmin = createMockContext(controller.delete, 'ADMIN');
      expect(() => rolesGuard.canActivate(ctxAdmin)).toThrow(ForbiddenException);

      try {
        rolesGuard.canActivate(ctxAdmin);
      } catch (err: any) {
        expect(err.getStatus()).toBe(403);
      }
    });

    it('mengizinkan akun TEACHER pada method create, update, dan delete (D-50)', () => {
      const ctxTeacherCreate = createMockContext(controller.create, 'TEACHER');
      const ctxTeacherUpdate = createMockContext(controller.update, 'TEACHER');
      const ctxTeacherDelete = createMockContext(controller.delete, 'TEACHER');

      expect(rolesGuard.canActivate(ctxTeacherCreate)).toBe(true);
      expect(rolesGuard.canActivate(ctxTeacherUpdate)).toBe(true);
      expect(rolesGuard.canActivate(ctxTeacherDelete)).toBe(true);
    });

    it('mengizinkan akun ADMIN dan TEACHER membaca daftar butir soal (GET /questions) untuk inspeksi', () => {
      const ctxAdmin = createMockContext(controller.getAll, 'ADMIN');
      const ctxTeacher = createMockContext(controller.getAll, 'TEACHER');

      expect(rolesGuard.canActivate(ctxAdmin)).toBe(true);
      expect(rolesGuard.canActivate(ctxTeacher)).toBe(true);
    });

    it('mengizinkan akun ADMIN dan TEACHER membaca detail butir soal (GET /questions/:id)', () => {
      const ctxAdmin = createMockContext(controller.getById, 'ADMIN');
      const ctxTeacher = createMockContext(controller.getById, 'TEACHER');

      expect(rolesGuard.canActivate(ctxAdmin)).toBe(true);
      expect(rolesGuard.canActivate(ctxTeacher)).toBe(true);
    });

    it('menolak pengguna tanpa token / tanpa peran dengan ForbiddenException (403)', () => {
      const ctxNoUser = createMockContext(controller.create, undefined);
      expect(() => rolesGuard.canActivate(ctxNoUser)).toThrow(ForbiddenException);
    });
  });

  // ============================================================================
  // 2. FUNGSIONALITAS PANGGILAN METHOD CONTROLLER
  // ============================================================================
  describe('Controller Action Handlers', () => {
    it('memanggil service.createQuestion dan membungkus hasil dalam envelope sukses', async () => {
      const mockResult: any = { id: 'q-101', content: 'Soal Matematika Pecahan' };
      service.createQuestion.mockResolvedValue(mockResult);

      const dto: CreateQuestionDto = {
        subject_id: 'sub-1',
        question_type: 'MULTIPLE_CHOICE',
        content: 'Berapa 1/2 + 1/2?',
        weight: 2,
        answer_key: 'A',
      };
      const user = { id: 'teacher-uid', role: 'TEACHER' } as any;

      const res = await controller.create(dto, user);

      expect(service.createQuestion).toHaveBeenCalledWith(dto, 'teacher-uid');
      expect(res).toEqual({
        success: true,
        data: mockResult,
        message: 'Butir soal berhasil dibuat.',
      });
    });

    it('memanggil service.updateQuestion dan mengembalikan pesan sukses', async () => {
      const mockResult: any = { id: 'q-101', weight: 3 };
      service.updateQuestion.mockResolvedValue(mockResult);

      const dto: UpdateQuestionDto = { weight: 3 };
      const res = await controller.update('q-101', dto);

      expect(service.updateQuestion).toHaveBeenCalledWith('q-101', dto);
      expect(res).toEqual({
        success: true,
        data: mockResult,
        message: 'Butir soal berhasil diperbarui.',
      });
    });

    it('memanggil service.deleteQuestion pada aksi delete', async () => {
      service.deleteQuestion.mockResolvedValue({
        success: true,
        action: 'DEACTIVATED',
        message: 'Butir soal berhasil dihapus secara permanen.',
      });

      const res = await controller.delete('q-101');
      expect(service.deleteQuestion).toHaveBeenCalledWith('q-101');
      expect(res.success).toBe(true);
    });

    it('memanggil service.getQuestions dengan filter kueri', async () => {
      service.getQuestions.mockResolvedValue([{ id: 'q-1' } as any]);

      const res = await controller.getAll('sub-1', 'MULTIPLE_CHOICE', 'pecahan', 'true');
      expect(service.getQuestions).toHaveBeenCalledWith({
        subject_id: 'sub-1',
        question_type: 'MULTIPLE_CHOICE',
        search: 'pecahan',
        include_inactive: true,
      });
      expect(res.success).toBe(true);
      expect(res.data).toEqual([{ id: 'q-1' }]);
    });
  });
});
