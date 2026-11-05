import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { DatabaseService } from '../../database/database.service';

export interface JwtAccessPayload {
  sub: string;
  username: string;
  role: 'ADMIN' | 'TEACHER';
  token_version: number;
  type: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    private readonly db: DatabaseService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtAccessPayload) {
    if (!payload || payload.type !== 'access') {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_TOKEN_TYPE',
        error: 'Unauthorized',
      });
    }

    const { rows } = await this.db.query(
      `SELECT id, username, email, full_name, role, is_active, must_change_password, token_version
       FROM users
       WHERE id = $1`,
      [payload.sub],
    );

    if (rows.length === 0) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'USER_NOT_FOUND',
        error: 'Unauthorized',
      });
    }

    const user = rows[0];
    if (!user.is_active) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'USER_INACTIVE',
        error: 'Unauthorized',
      });
    }

    // Instant session revocation check (D-52)
    if (user.token_version !== payload.token_version) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'TOKEN_REVOKED',
        error: 'Unauthorized',
      });
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      must_change_password: user.must_change_password,
      token_version: user.token_version,
    };
  }
}
