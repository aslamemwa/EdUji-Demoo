import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Response } from 'express';
import { DatabaseService } from '../../database/database.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private readonly jwtSecret: string;
  private readonly jwtExpiresIn: string;
  private readonly jwtRefreshSecret: string;
  private readonly jwtRefreshExpiresIn: string;
  private readonly isProduction: boolean;

  constructor(
    private readonly db: DatabaseService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.jwtSecret = this.configService.getOrThrow<string>('JWT_SECRET');
    this.jwtExpiresIn = this.configService.getOrThrow<string>('JWT_EXPIRES_IN');
    this.jwtRefreshSecret = this.configService.getOrThrow<string>('JWT_REFRESH_SECRET');
    this.jwtRefreshExpiresIn = this.configService.getOrThrow<string>('JWT_REFRESH_EXPIRES_IN');
    this.isProduction = this.configService.get<string>('NODE_ENV') === 'production';
  }

  async login(loginDto: LoginDto, res?: Response) {
    const identifier = loginDto.resolvedIdentifier;
    if (!identifier) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'Username or email is required',
        error: 'Bad Request',
      });
    }

    const { rows } = await this.db.query(
      `SELECT id, username, email, password_hash, full_name, role, is_active, must_change_password, token_version
       FROM users
       WHERE lower(username) = lower($1) OR lower(email) = lower($1)
       LIMIT 1`,
      [identifier],
    );

    if (rows.length === 0) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_CREDENTIALS',
        error: 'Unauthorized',
      });
    }

    const user = rows[0];

    if (!user.is_active) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'ACCOUNT_INACTIVE',
        error: 'Unauthorized',
      });
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_CREDENTIALS',
        error: 'Unauthorized',
      });
    }

    // Update last login timestamp
    await this.db.query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);

    // Issue Access Token (15m)
    const accessPayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
      token_version: user.token_version,
      type: 'access',
    };
    const accessToken = this.jwtService.sign(accessPayload, {
      secret: this.jwtSecret,
      expiresIn: this.jwtExpiresIn as any,
    });

    // Issue Refresh Token (7d)
    const refreshPayload = {
      sub: user.id,
      token_version: user.token_version,
      type: 'refresh',
    };
    const refreshToken = this.jwtService.sign(refreshPayload, {
      secret: this.jwtRefreshSecret,
      expiresIn: this.jwtRefreshExpiresIn as any,
    });

    // Set Refresh Token as HTTP-Only Cookie
    if (res) {
      res.cookie('refresh_token', refreshToken, {
        httpOnly: true,
        secure: this.isProduction,
        sameSite: 'lax',
        path: '/api/v1/auth',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
    }

    return {
      success: true,
      data: {
        access_token: accessToken,
        expires_in: 900,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
          must_change_password: user.must_change_password,
        },
      },
    };
  }

  async refreshToken(refreshTokenCookie?: string, res?: Response) {
    if (!refreshTokenCookie) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'REFRESH_TOKEN_REQUIRED',
        error: 'Unauthorized',
      });
    }

    let payload: any;
    try {
      payload = this.jwtService.verify(refreshTokenCookie, {
        secret: this.jwtRefreshSecret,
      });
    } catch {
      if (res) {
        res.clearCookie('refresh_token', {
          httpOnly: true,
          secure: this.isProduction,
          sameSite: 'lax',
          path: '/api/v1/auth',
        });
      }
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_REFRESH_TOKEN',
        error: 'Unauthorized',
      });
    }

    if (!payload || payload.type !== 'refresh') {
      if (res) {
        res.clearCookie('refresh_token', {
          httpOnly: true,
          secure: this.isProduction,
          sameSite: 'lax',
          path: '/api/v1/auth',
        });
      }
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_REFRESH_TOKEN',
        error: 'Unauthorized',
      });
    }

    const { rows } = await this.db.query(
      `SELECT id, username, role, is_active, token_version
       FROM users
       WHERE id = $1`,
      [payload.sub],
    );

    if (rows.length === 0 || !rows[0].is_active || rows[0].token_version !== payload.token_version) {
      if (res) {
        res.clearCookie('refresh_token', {
          httpOnly: true,
          secure: this.isProduction,
          sameSite: 'lax',
          path: '/api/v1/auth',
        });
      }
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'TOKEN_REVOKED_OR_USER_INACTIVE',
        error: 'Unauthorized',
      });
    }

    const user = rows[0];

    // Issue new Access Token (15m)
    const accessPayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
      token_version: user.token_version,
      type: 'access',
    };
    const accessToken = this.jwtService.sign(accessPayload, {
      secret: this.jwtSecret,
      expiresIn: this.jwtExpiresIn as any,
    });

    return {
      success: true,
      data: {
        access_token: accessToken,
        expires_in: 900,
      },
    };
  }

  async logout(userId: string, res?: Response) {
    // Instant revocation across all devices (D-52)
    await this.db.query(
      'UPDATE users SET token_version = token_version + 1, updated_at = NOW() WHERE id = $1',
      [userId],
    );

    if (res) {
      res.clearCookie('refresh_token', {
        httpOnly: true,
        secure: this.isProduction,
        sameSite: 'lax',
        path: '/api/v1/auth',
      });
    }

    return {
      success: true,
      message: 'Logged out successfully',
    };
  }

  async getProfile(userId: string) {
    const { rows } = await this.db.query(
      `SELECT id, username, email, full_name, role, must_change_password, last_login_at
       FROM users
       WHERE id = $1 AND is_active = TRUE`,
      [userId],
    );

    if (rows.length === 0) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'USER_NOT_FOUND_OR_INACTIVE',
        error: 'Unauthorized',
      });
    }

    return {
      success: true,
      data: rows[0],
    };
  }
}
