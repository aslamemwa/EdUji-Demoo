import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  Req,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('media')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  /**
   * Mengunggah gambar ilustrasi soal (D-72) dengan kompresi otomatis ke WebP (< 80 KB)
   */
  @Roles('TEACHER', 'ADMIN')
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
      },
    }),
  )
  async uploadMedia(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser('id') actorId: string,
    @Req() req: Request,
    @Query('type') type?: 'stem' | 'option',
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.mediaService.processAndSaveImage(file, actorId, ip, type || 'stem');
  }
}
