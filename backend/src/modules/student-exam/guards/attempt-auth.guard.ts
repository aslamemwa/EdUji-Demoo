import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

export interface AttemptJwtPayload {
  sub: string;
  attempt_id: string;
  student_id: string;
  exam_id: string;
  device_session_id: string;
  role: 'STUDENT';
  type: 'attempt';
}

@Injectable()
export class AttemptAuthGuard implements CanActivate {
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
        message: 'INVALID_ATTEMPT_TOKEN',
        error: 'Unauthorized',
      });
    }

    let payload: any;
    try {
      payload = this.jwtService.verify<AttemptJwtPayload>(token, {
        secret: this.jwtSecret,
      });
    } catch {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_ATTEMPT_TOKEN',
        error: 'Unauthorized',
      });
    }

    if (!payload || payload.type !== 'attempt' || payload.role !== 'STUDENT') {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_ATTEMPT_TOKEN',
        error: 'Unauthorized',
      });
    }

    // Verify attempt ID in URL parameter matches token attempt_id
    if (request.params && request.params.id && request.params.id !== payload.attempt_id) {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_ATTEMPT_TOKEN',
        error: 'Unauthorized',
      });
    }

    request.attempt = payload;
    return true;
  }
}
