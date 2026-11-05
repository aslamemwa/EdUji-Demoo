import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

export interface StudentJwtPayload {
  sub: string;
  student_uid: string;
  student_id: string;
  class_group_id: string;
  class_name: string;
  full_name: string;
  role: 'STUDENT';
  type: 'identity';
}

@Injectable()
export class StudentAuthGuard implements CanActivate {
  private readonly jwtSecret: string;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.jwtSecret = this.configService.getOrThrow<string>('JWT_SECRET');
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader || typeof authHeader !== 'string') {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_STUDENT_TOKEN',
        error: 'Unauthorized',
      });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_STUDENT_TOKEN',
        error: 'Unauthorized',
      });
    }

    const token = parts[1];
    let payload: any;
    try {
      payload = this.jwtService.verify<StudentJwtPayload>(token, {
        secret: this.jwtSecret,
      });
    } catch {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_STUDENT_TOKEN',
        error: 'Unauthorized',
      });
    }

    if (!payload || payload.type !== 'identity' || payload.role !== 'STUDENT') {
      throw new UnauthorizedException({
        statusCode: 401,
        message: 'INVALID_STUDENT_TOKEN',
        error: 'Unauthorized',
      });
    }

    // Attach student identity payload to request (no DB query needed)
    request.student = payload;
    return true;
  }
}
