import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request } from 'express';
import { StudentsService } from './students.service';
import { VerifyIdentityDto } from './dto/verify-identity.dto';
import { Public } from '../../common/decorators/public.decorator';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  /**
   * Mengambil daftar rombel aktif untuk Android (M01)
   */
  @Public()
  @Get('classes')
  async getClasses() {
    return this.studentsService.getClasses();
  }

  /**
   * Mengambil daftar nama lengkap siswa aktif per rombel (Public Android M01)
   */
  @Public()
  @Get('roster/:classGroupId')
  async getRoster(@Param('classGroupId') classGroupId: string) {
    return this.studentsService.getRoster(classGroupId);
  }

  /**
   * Verifikasi Identitas Siswa 3-Variabel (D-58) + Rate Limiting (D-73)
   */
  @Public()
  @Post('verify-identity')
  @HttpCode(HttpStatus.OK)
  async verifyIdentity(
    @Body() dto: VerifyIdentityDto,
    @Req() req: Request,
  ) {
    const xForwardedFor = req.headers['x-forwarded-for'];
    const ip =
      (typeof xForwardedFor === 'string'
        ? xForwardedFor.split(',')[0].trim()
        : null) ||
      req.ip ||
      req.socket.remoteAddress ||
      '127.0.0.1';
    return this.studentsService.verifyIdentity(dto, ip);
  }
}
