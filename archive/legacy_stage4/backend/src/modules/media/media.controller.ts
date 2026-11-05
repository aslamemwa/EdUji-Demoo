import {
  BadRequestException,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as fs from 'fs';
import * as path from 'path';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'questions');

// Pastikan direktori fisik penyimpanan ada
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB (D-72)

@Controller('media')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TEACHER')
export class MediaController {
  @Post('upload')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          if (!fs.existsSync(UPLOAD_DIR)) {
            fs.mkdirSync(UPLOAD_DIR, { recursive: true });
          }
          cb(null, UPLOAD_DIR);
        },
        filename: (_req, file, cb) => {
          const ext = path.extname(file.originalname).toLowerCase();
          const cleanName = path
            .basename(file.originalname, ext)
            .replace(/[^a-zA-Z0-9_-]/g, '_')
            .slice(0, 30);
          const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
          cb(null, `${cleanName}_${uniqueSuffix}${ext}`);
        },
      }),
      limits: {
        fileSize: MAX_FILE_SIZE,
      },
      fileFilter: (_req, file, cb) => {
        if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
          return cb(
            new BadRequestException({
              statusCode: 400,
              error: 'Bad Request',
              message: 'Format file tidak didukung. Harap unggah berkas JPG, PNG, atau WebP.',
            }),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  uploadQuestionImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: 'File gambar wajib disertakan pada form multipart (field: file).',
      });
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Ukuran file melebihi batas maksimum 5 MB.',
      });
    }

    const publicUrl = `/uploads/questions/${file.filename}`;

    return {
      success: true,
      data: {
        url: publicUrl,
        filename: file.filename,
        size_bytes: file.size,
        mime_type: file.mimetype,
      },
      message: 'Gambar berhasil diunggah.',
    };
  }
}
