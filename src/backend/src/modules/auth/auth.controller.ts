import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Pintu masuk login staf (Admin & Guru — D-04)
   */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    return this.authService.login(loginDto, res, ip);
  }

  /**
   * Pembaruan Access Token via Cookie HttpOnly
   */
  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies?.['refresh_token'];
    return this.authService.refresh(refreshToken, res);
  }

  /**
   * Mengakhiri sesi staf dan menghapus cookie
   */
  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
    const userId = (req as any).user?.id;
    return this.authService.logout(res, userId, ip);
  }

  /**
   * Mengambil data profil sesi pengguna yang sedang login
   */
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@CurrentUser('id') userId: string) {
    return this.authService.getMe(userId);
  }

  /**
   * Endpoint verifikasi RBAC khusus peran ADMIN
   */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('test/admin-only')
  async testAdminOnly(@CurrentUser() user: any) {
    return {
      message: 'Akses khusus Administrator berhasil disetujui.',
      user,
    };
  }

  /**
   * Endpoint verifikasi RBAC khusus peran TEACHER
   */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('TEACHER')
  @Get('test/teacher-only')
  async testTeacherOnly(@CurrentUser() user: any) {
    return {
      message: 'Akses khusus Guru berhasil disetujui.',
      user,
    };
  }
}
