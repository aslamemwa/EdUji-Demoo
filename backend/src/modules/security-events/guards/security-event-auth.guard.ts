import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class SecurityEventAuthGuard implements CanActivate {
  private readonly jwtSecret: string;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.jwtSecret = this.configService.getOrThrow<string>('JWT_SECRET');
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    let token: string | undefined;

    const authHeader = request.headers['authorization'];
    if (authHeader && typeof authHeader === 'string') {
      const parts = authHeader.split(' ');
      if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
        token = parts[1];
      }
    }

    if (!token && request.headers['x-attempt-token']) {
      const headerVal = request.headers['x-attempt-token'];
      token = Array.isArray(headerVal) ? headerVal[0] : headerVal;
    }

    if (!token) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'UNAUTHORIZED_ACCESS',
        error: 'Unauthorized',
      });
    }

    let payload: any;
    try {
      payload = this.jwtService.verify(token, {
        secret: this.jwtSecret,
      });
    } catch {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_TOKEN',
        error: 'Unauthorized',
      });
    }

    if (!payload) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_TOKEN',
        error: 'Unauthorized',
      });
    }

    // Attach student or user context
    if (payload.role === 'STUDENT') {
      if (payload.type === 'attempt') {
        request.attempt = payload;
        request.student = {
          sub: payload.student_id,
          ...payload,
        };
      } else {
        request.student = payload;
      }
      return true;
    }

    if (payload.role === 'ADMIN' || payload.role === 'TEACHER') {
      request.user = {
        id: payload.sub,
        ...payload,
      };
      return true;
    }

    throw new UnauthorizedException({
      statusCode: 401,
      message: 'INVALID_TOKEN_ROLE',
      error: 'Unauthorized',
    });
  }
}
