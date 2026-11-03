import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AddExamQuestionDto } from './dto/add-exam-question.dto';
import { BatchAddExamQuestionsDto } from './dto/batch-add-exam-questions.dto';
import { CreateExamDto } from './dto/create-exam.dto';
import { ReorderExamQuestionsDto } from './dto/reorder-exam-questions.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { ExamsController } from './exams.controller';
import { ExamsService } from './exams.service';

describe('ExamsController (RBAC Otorisasi & Unit Test)', () => {
  let controller: ExamsController;
  let service: jest.Mocked<ExamsService>;
  let rolesGuard: RolesGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    rolesGuard = new RolesGuard(reflector);

    service = {
      getExams: jest.fn(),
      getExamById: jest.fn(),
      createExam: jest.fn(),
      updateExam: jest.fn(),
      deleteExam: jest.fn(),
      addQuestionToExam: jest.fn(),
      batchAddQuestionsToExam: jest.fn(),
      removeQuestionFromExam: jest.fn(),
      reorderExamQuestions: jest.fn(),
      getExamMonitoring: jest.fn(),
    } as unknown as jest.Mocked<ExamsService>;

    controller = new ExamsController(service);
  });

  function createMockContext(handler: Function, userRole?: string): ExecutionContext {
    return {
      getHandler: () => handler,
      getClass: () => ExamsController,
      switchToHttp: () => ({
        getRequest: () => ({
          user: userRole ? { id: 'usr-456', role: userRole } : null,
        }),
        getResponse: () => ({}),
        getNext: () => ({}),
      }),
    } as unknown as ExecutionContext;
  }

  // ============================================================================
  // 1. AUDIT RBAC KONTROLER: ADMIN DIBLOKIR 403 PADA PERAKITAN UJIAN (D-50)
  // ============================================================================
  describe('RBAC Authorization Guard via RolesGuard (D-50 Enforced)', () => {
    it('menolak akun ADMIN dengan ForbiddenException (403) pada pembuatan ujian (POST /exams)', () => {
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

    it('menolak akun ADMIN dengan ForbiddenException (403) pada update ujian (PATCH /exams/:id)', () => {
      const ctxAdmin = createMockContext(controller.update, 'ADMIN');
      expect(() => rolesGuard.canActivate(ctxAdmin)).toThrow(ForbiddenException);
    });

    it('menolak akun ADMIN dengan ForbiddenException (403) pada delete ujian (DELETE /exams/:id)', () => {
      const ctxAdmin = createMockContext(controller.delete, 'ADMIN');
      expect(() => rolesGuard.canActivate(ctxAdmin)).toThrow(ForbiddenException);
    });

    it('menolak akun ADMIN dengan ForbiddenException (403) pada penautan butir soal (POST /exams/:id/questions)', () => {
      const ctxAdmin = createMockContext(controller.addQuestion, 'ADMIN');
      expect(() => rolesGuard.canActivate(ctxAdmin)).toThrow(ForbiddenException);
    });

    it('menolak akun ADMIN dengan ForbiddenException (403) pada penautan batch butir soal (POST /exams/:id/questions/batch)', () => {
      const ctxAdmin = createMockContext(controller.batchAddQuestions, 'ADMIN');
      expect(() => rolesGuard.canActivate(ctxAdmin)).toThrow(ForbiddenException);
    });

    it('menolak akun ADMIN dengan ForbiddenException (403) pada pelepasan butir soal (DELETE /exams/:id/questions/:questionId)', () => {
      const ctxAdmin = createMockContext(controller.removeQuestion, 'ADMIN');
      expect(() => rolesGuard.canActivate(ctxAdmin)).toThrow(ForbiddenException);
    });

    it('menolak akun ADMIN dengan ForbiddenException (403) pada penataan urutan soal (PATCH /exams/:id/questions/reorder)', () => {
      const ctxAdmin = createMockContext(controller.reorderQuestions, 'ADMIN');
      expect(() => rolesGuard.canActivate(ctxAdmin)).toThrow(ForbiddenException);
    });

    it('mengizinkan akun TEACHER pada seluruh operasi perakitan ujian (D-50)', () => {
      expect(rolesGuard.canActivate(createMockContext(controller.create, 'TEACHER'))).toBe(true);
      expect(rolesGuard.canActivate(createMockContext(controller.update, 'TEACHER'))).toBe(true);
      expect(rolesGuard.canActivate(createMockContext(controller.delete, 'TEACHER'))).toBe(true);
      expect(rolesGuard.canActivate(createMockContext(controller.addQuestion, 'TEACHER'))).toBe(true);
      expect(rolesGuard.canActivate(createMockContext(controller.batchAddQuestions, 'TEACHER'))).toBe(true);
      expect(rolesGuard.canActivate(createMockContext(controller.removeQuestion, 'TEACHER'))).toBe(true);
      expect(rolesGuard.canActivate(createMockContext(controller.reorderQuestions, 'TEACHER'))).toBe(true);
    });

    it('mengizinkan akun ADMIN dan TEACHER membaca daftar dan detail ujian untuk selektor W11', () => {
      expect(rolesGuard.canActivate(createMockContext(controller.getAll, 'ADMIN'))).toBe(true);
      expect(rolesGuard.canActivate(createMockContext(controller.getAll, 'TEACHER'))).toBe(true);
      expect(rolesGuard.canActivate(createMockContext(controller.getById, 'ADMIN'))).toBe(true);
      expect(rolesGuard.canActivate(createMockContext(controller.getById, 'TEACHER'))).toBe(true);
    });

    it('mengizinkan akun ADMIN dan TEACHER mengakses endpoint pemantauan read-only (GET /exams/:id/monitoring) per D-71', () => {
      expect(rolesGuard.canActivate(createMockContext(controller.getMonitoring, 'ADMIN'))).toBe(true);
      expect(rolesGuard.canActivate(createMockContext(controller.getMonitoring, 'TEACHER'))).toBe(true);
    });
  });

  // ============================================================================
  // 2. FUNGSIONALITAS PANGGILAN METHOD CONTROLLER
  // ============================================================================
  describe('Controller Action Handlers', () => {
    it('memanggil service.createExam dan membungkus hasil dalam envelope sukses', async () => {
      const mockExam: any = { id: 'exam-1', title: 'Ujian IPA' };
      service.createExam.mockResolvedValue(mockExam);

      const dto: CreateExamDto = { title: 'Ujian IPA', subject_id: 'sub-1' };
      const user = { id: 'teacher-1', role: 'TEACHER' } as any;

      const res = await controller.create(dto, user);
      expect(service.createExam).toHaveBeenCalledWith(dto, 'teacher-1');
      expect(res).toEqual({
        success: true,
        data: mockExam,
        message: 'Wadah ujian berhasil dibuat.',
      });
    });

    it('memanggil service.updateExam untuk update judul / arsip', async () => {
      const mockUpdated: any = { id: 'exam-1', title: 'Ujian IPA Revisi' };
      service.updateExam.mockResolvedValue(mockUpdated);

      const dto: UpdateExamDto = { title: 'Ujian IPA Revisi' };
      const res = await controller.update('exam-1', dto);

      expect(service.updateExam).toHaveBeenCalledWith('exam-1', dto);
      expect(res.data).toEqual(mockUpdated);
    });

    it('memanggil service.addQuestionToExam saat menautkan soal', async () => {
      const mockResult: any = { id: 'eq-1', exam_id: 'exam-1', question_id: 'q-1' };
      service.addQuestionToExam.mockResolvedValue(mockResult);

      const dto: AddExamQuestionDto = { question_id: 'q-1', weight_override: 2.5, display_order: 1 };
      const res = await controller.addQuestion('exam-1', dto);

      expect(service.addQuestionToExam).toHaveBeenCalledWith('exam-1', dto);
      expect(res.message).toBe('Soal berhasil ditautkan ke ujian.');
    });

    it('memanggil service.batchAddQuestionsToExam', async () => {
      const mockResult: any = [{ id: 'eq-1' }, { id: 'eq-2' }];
      service.batchAddQuestionsToExam.mockResolvedValue(mockResult);

      const dto: BatchAddExamQuestionsDto = { questions: [{ question_id: 'q-1' }, { question_id: 'q-2' }] };
      const res = await controller.batchAddQuestions('exam-1', dto);

      expect(service.batchAddQuestionsToExam).toHaveBeenCalledWith('exam-1', dto);
      expect(res.count).toBe(2);
    });

    it('memanggil service.reorderExamQuestions', async () => {
      const mockResult: any = [{ question_id: 'q-1', display_order: 1 }];
      service.reorderExamQuestions.mockResolvedValue(mockResult);

      const dto: ReorderExamQuestionsDto = { items: [{ question_id: 'q-1', display_order: 1 }] };
      const res = await controller.reorderQuestions('exam-1', dto);

      expect(service.reorderExamQuestions).toHaveBeenCalledWith('exam-1', dto);
      expect(res.message).toBe('Urutan soal berhasil diperbarui.');
    });

    it('memanggil service.getExamMonitoring untuk pemantauan attempt read-only', async () => {
      const mockData: any = { exam_id: 'exam-1', attempts: [] };
      service.getExamMonitoring.mockResolvedValue(mockData);

      const res = await controller.getMonitoring('exam-1', 'cls-5a');
      expect(service.getExamMonitoring).toHaveBeenCalledWith('exam-1', 'cls-5a');
      expect(res.data).toEqual(mockData);
    });
  });
});
