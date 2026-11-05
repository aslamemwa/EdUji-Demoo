import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '../auth/guards/roles.guard';
import { MediaController, MAX_FILE_SIZE } from './media.controller';

describe('MediaController (RBAC Otorisasi & Unit Test)', () => {
  let controller: MediaController;
  let rolesGuard: RolesGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    rolesGuard = new RolesGuard(reflector);
    controller = new MediaController();
  });

  function createMockContext(handler: Function, userRole?: string): ExecutionContext {
    return {
      getHandler: () => handler,
      getClass: () => MediaController,
      switchToHttp: () => ({
        getRequest: () => ({
          user: userRole ? { id: 'usr-789', role: userRole } : null,
        }),
        getResponse: () => ({}),
        getNext: () => ({}),
      }),
    } as unknown as ExecutionContext;
  }

  describe('RBAC Authorization Guard via RolesGuard (D-50 Enforced)', () => {
    it('menolak akun ADMIN dengan ForbiddenException (403) saat mengunggah media soal (POST /media/upload)', () => {
      const ctxAdmin = createMockContext(controller.uploadQuestionImage, 'ADMIN');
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

    it('mengizinkan akun TEACHER mengunggah media gambar soal (D-37 & D-50)', () => {
      const ctxTeacher = createMockContext(controller.uploadQuestionImage, 'TEACHER');
      expect(rolesGuard.canActivate(ctxTeacher)).toBe(true);
    });

    it('menolak request tanpa user terautentikasi dengan ForbiddenException (403)', () => {
      const ctxUnauth = createMockContext(controller.uploadQuestionImage, undefined);
      expect(() => rolesGuard.canActivate(ctxUnauth)).toThrow(ForbiddenException);
    });
  });

  describe('uploadQuestionImage Controller Handler', () => {
    it('mengembalikan URL dan metadata file yang diunggah', async () => {
      const mockFile: any = {
        filename: 'gambar-soal-123.png',
        size: 15420,
        mimetype: 'image/png',
      };

      const res = await controller.uploadQuestionImage(mockFile);
      expect(res).toEqual({
        success: true,
        data: {
          url: '/uploads/questions/gambar-soal-123.png',
          filename: 'gambar-soal-123.png',
          size_bytes: 15420,
          mime_type: 'image/png',
        },
        message: 'Gambar berhasil diunggah.',
      });
    });

    it('melempar BadRequestException jika file tidak disertakan', () => {
      expect(() => controller.uploadQuestionImage(undefined as any)).toThrow(
        'File gambar wajib disertakan pada form multipart (field: file).',
      );
    });

    it('menerima file gambar dengan ukuran di bawah 5 MB', async () => {
      const mockFile: any = {
        filename: 'gambar-4mb.png',
        size: 4 * 1024 * 1024,
        mimetype: 'image/png',
      };
      const res = await controller.uploadQuestionImage(mockFile);
      expect(res.success).toBe(true);
      expect(res.data.size_bytes).toBe(4 * 1024 * 1024);
    });

    it('menerima file gambar dengan ukuran tepat 5 MB (D-72 boundary)', async () => {
      const mockFile: any = {
        filename: 'gambar-tepat-5mb.jpg',
        size: 5 * 1024 * 1024,
        mimetype: 'image/jpeg',
      };
      const res = await controller.uploadQuestionImage(mockFile);
      expect(res.success).toBe(true);
      expect(res.data.size_bytes).toBe(5 * 1024 * 1024);
    });

    it('menolak file gambar dengan ukuran di atas 5 MB dengan BadRequestException (D-72 limit)', () => {
      const mockFile: any = {
        filename: 'gambar-kebesaran.png',
        size: 5 * 1024 * 1024 + 1,
        mimetype: 'image/png',
      };
      expect(() => controller.uploadQuestionImage(mockFile)).toThrow(
        'Ukuran file melebihi batas maksimum 5 MB.',
      );
    });
  });
});
