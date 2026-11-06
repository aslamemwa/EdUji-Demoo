import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import * as bcrypt from 'bcryptjs';
import { DatabaseService } from '../../database/database.service';
import { LoginDto } from './dto/login.dto';
import { JwtAccessPayload, JwtRefreshPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Otentikasi staf (Admin/Guru) dan penerbitan Dual-Token JWT
   */
  async login(loginDto: LoginDto, res: Response, ipAddress: string = '127.0.0.1') {
    const { password } = loginDto;
    const identifier = (loginDto.username || loginDto.email || '').trim();

    if (!identifier) {
      throw new BadRequestException('Username atau email wajib diisi.');
    }

    // 1. Cari pengguna berdasarkan username atau email
    const userRes = await this.databaseService.query(
      `SELECT id, username, email, password_hash, full_name, role, is_active, must_change_password, token_version
       FROM users 
       WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1)`,
      [identifier],
    );

    if (userRes.rows.length === 0) {
      throw new UnauthorizedException('Nama pengguna atau kata sandi tidak valid.');
    }

    const user = userRes.rows[0];

    // 2. Verifikasi status keaktifan akun
    if (!user.is_active) {
      throw new UnauthorizedException('Akun Anda telah dinonaktifkan. Silakan hubungi Administrator.');
    }

    // 3. Verifikasi kata sandi dengan bcryptjs
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Nama pengguna atau kata sandi tidak valid.');
    }

    // 4. Buat Access Token (Umur pendek 15 menit)
    const accessPayload: JwtAccessPayload = {
      sub: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(accessPayload, {
      secret: this.configService.get<string>(
        'JWT_ACCESS_SECRET',
        'eduji_secret_access_token_min_64_chars_security_sdit_al_farih_production_key_xyz',
      ),
      expiresIn: (this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') || '15m') as any,
    });

    // 5. Buat Refresh Token (Umur panjang 7 hari, memuat token_version)
    const refreshPayload: JwtRefreshPayload = {
      sub: user.id,
      token_version: user.token_version,
    };

    const refreshToken = await this.jwtService.signAsync(refreshPayload, {
      secret: this.configService.get<string>(
        'JWT_REFRESH_SECRET',
        'eduji_secret_refresh_token_min_64_chars_security_sdit_al_farih_production_key_abc',
      ),
      expiresIn: (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d') as any,
    });

    // 6. Pasang Cookie Refresh Token (HttpOnly, SameSite)
    const isProd = this.configService.get<string>('NODE_ENV') === 'production';
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'strict' : 'lax',
      path: '/api/v1/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 hari
    });

    // 7. Perbarui timestamp login terakhir & catat audit log (D-59)
    await this.databaseService.query(
      'UPDATE users SET last_login_at = NOW() WHERE id = $1',
      [user.id],
    );

    await this.databaseService.query(
      `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, ip_address)
       VALUES ($1, 'AUTH_LOGIN', 'users', $1, $2)`,
      [user.id, ipAddress],
    );

    this.logger.log(`Pengguna '${user.username}' (${user.role}) berhasil masuk dari IP ${ipAddress}.`);

    return {
      message: 'Autentikasi berhasil.',
      accessToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        mustChangePassword: user.must_change_password,
      },
    };
  }

  /**
   * Rotasi Access Token & Refresh Token menggunakan Cookie HttpOnly
   */
  async refresh(refreshToken: string | undefined, res: Response) {
    if (!refreshToken) {
      throw new UnauthorizedException('Sesi kedaluwarsa atau token tidak ditemukan. Silakan login kembali.');
    }

    try {
      const refreshSecret = this.configService.get<string>(
        'JWT_REFRESH_SECRET',
        'eduji_secret_refresh_token_min_64_chars_security_sdit_al_farih_production_key_abc',
      );

      const payload = await this.jwtService.verifyAsync<JwtRefreshPayload>(refreshToken, {
        secret: refreshSecret,
      });

      // Ambil data user terkini untuk mencocokkan token_version
      const userRes = await this.databaseService.query(
        'SELECT id, username, email, full_name, role, is_active, token_version FROM users WHERE id = $1',
        [payload.sub],
      );

      if (userRes.rows.length === 0 || !userRes.rows[0].is_active) {
        this.clearRefreshCookie(res);
        throw new UnauthorizedException('Pengguna tidak ditemukan atau telah dinonaktifkan.');
      }

      const user = userRes.rows[0];

      // Pengecekan token version untuk pembatalan sesi instan
      if (user.token_version !== payload.token_version) {
        this.clearRefreshCookie(res);
        throw new UnauthorizedException('Sesi Anda telah dicabut demi keamanan. Silakan login kembali.');
      }

      // Terbitkan Access Token baru
      const accessPayload: JwtAccessPayload = {
        sub: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      };

      const newAccessToken = await this.jwtService.signAsync(accessPayload, {
        secret: this.configService.get<string>(
          'JWT_ACCESS_SECRET',
          'eduji_secret_access_token_min_64_chars_security_sdit_al_farih_production_key_xyz',
        ),
        expiresIn: (this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') || '15m') as any,
      });

      // Rotasi Refresh Token baru
      const newRefreshPayload: JwtRefreshPayload = {
        sub: user.id,
        token_version: user.token_version,
      };

      const newRefreshToken = await this.jwtService.signAsync(newRefreshPayload, {
        secret: refreshSecret,
        expiresIn: (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d') as any,
      });

      const isProd = this.configService.get<string>('NODE_ENV') === 'production';
      res.cookie('refresh_token', newRefreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'strict' : 'lax',
        path: '/api/v1/auth',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return {
        message: 'Token berhasil diperbarui.',
        accessToken: newAccessToken,
      };
    } catch (err: any) {
      this.clearRefreshCookie(res);
      if (err instanceof UnauthorizedException) {
        throw err;
      }
      throw new UnauthorizedException('Sesi tidak valid atau telah kedaluwarsa. Silakan login kembali.');
    }
  }

  /**
   * Mengakhiri sesi pengguna dan membersihkan cookie
   */
  async logout(res: Response, userId?: string, ipAddress: string = '127.0.0.1') {
    this.clearRefreshCookie(res);

    if (userId) {
      await this.databaseService.query(
        `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, ip_address)
         VALUES ($1, 'AUTH_LOGOUT', 'users', $1, $2)`,
        [userId, ipAddress],
      );
    }

    return {
      message: 'Sesi berhasil diakhiri.',
    };
  }

  /**
   * Profil pengguna yang sedang login
   */
  async getMe(userId: string) {
    const userRes = await this.databaseService.query(
      `SELECT id, username, email, full_name, role, must_change_password, last_login_at, created_at
       FROM users WHERE id = $1`,
      [userId],
    );

    if (userRes.rows.length === 0) {
      throw new UnauthorizedException('Pengguna tidak ditemukan.');
    }

    const u = userRes.rows[0];
    return {
      user: {
        id: u.id,
        username: u.username,
        email: u.email,
        fullName: u.full_name,
        role: u.role,
        mustChangePassword: u.must_change_password,
        lastLoginAt: u.last_login_at,
        createdAt: u.created_at,
      },
    };
  }

  private clearRefreshCookie(res: Response) {
    res.clearCookie('refresh_token', {
      path: '/api/v1/auth',
    });
  }
}
