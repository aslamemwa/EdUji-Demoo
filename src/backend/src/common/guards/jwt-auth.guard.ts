import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly databaseService: DatabaseService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Token otorisasi tidak ditemukan. Silakan login terlebih dahulu.');
    }

    try {
      const secret = this.configService.get<string>(
        'JWT_ACCESS_SECRET',
        'eduji_secret_access_token_min_64_chars_security_sdit_al_farih_production_key_xyz',
      );

      const payload = await this.jwtService.verifyAsync(token, { secret });

      // Verifikasi integritas pengguna di database
      const userRes = await this.databaseService.query(
        'SELECT id, username, email, full_name, role, is_active FROM users WHERE id = $1',
        [payload.sub],
      );

      if (userRes.rows.length === 0 || !userRes.rows[0].is_active) {
        throw new UnauthorizedException('Akun pengguna tidak aktif atau tidak ditemukan.');
      }

      const dbUser = userRes.rows[0];
      (request as any).user = {
        id: dbUser.id,
        username: dbUser.username,
        email: dbUser.email,
        fullName: dbUser.full_name,
        role: dbUser.role,
      };

      return true;
    } catch (err: any) {
      if (err instanceof UnauthorizedException) {
        throw err;
      }
      throw new UnauthorizedException('Token otorisasi tidak valid atau telah kedaluwarsa.');
    }
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const authHeader = request.headers.authorization;
    if (!authHeader) return undefined;
    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' ? token : undefined;
  }
}
