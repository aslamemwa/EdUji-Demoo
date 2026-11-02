import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { StudentAuthGuard, StudentJwtPayload } from './student-auth.guard';

describe('StudentAuthGuard', () => {
  let guard: StudentAuthGuard;
  let jwtService: { verify: jest.Mock };
  let configService: { getOrThrow: jest.Mock };

  beforeEach(() => {
    jwtService = { verify: jest.fn() };
    configService = {
      getOrThrow: jest.fn().mockReturnValue('super_secret_jwt_key_min_32_characters_1234'),
    };
    guard = new StudentAuthGuard(jwtService as unknown as JwtService, configService as unknown as ConfigService);
  });

  function mockContext(authHeader?: string): { context: ExecutionContext; request: any } {
    const request: any = {
      headers: authHeader ? { authorization: authHeader } : {},
    };
    const context = {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as unknown as ExecutionContext;

    return { context, request };
  }

  it('throws UnauthorizedException when Authorization header is missing', () => {
    const { context } = mockContext();
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException when Authorization header format is not Bearer <token>', () => {
    const { context } = mockContext('Basic 12345');
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException when jwt verification fails', () => {
    jwtService.verify.mockImplementation(() => {
      throw new Error('invalid token');
    });
    const { context } = mockContext('Bearer malformed_token');
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException if token is from staff (role !== STUDENT)', () => {
    jwtService.verify.mockReturnValue({
      sub: 'u1',
      role: 'TEACHER',
      type: 'access',
    });
    const { context } = mockContext('Bearer teacher_access_token');
    expect(() => guard.canActivate(context)).toThrow(UnauthorizedException);
  });

  it('passes and attaches student payload to request when token is a valid student identity token', () => {
    const validStudentPayload: StudentJwtPayload = {
      sub: 's1',
      student_uid: 's1',
      student_id: 'STD-2026-3A01',
      class_group_id: 'c1',
      class_name: '3A',
      full_name: 'Ahmad Fadhil',
      role: 'STUDENT',
      type: 'identity',
    };
    jwtService.verify.mockReturnValue(validStudentPayload);

    const { context, request } = mockContext('Bearer valid_student_token');
    const result = guard.canActivate(context);

    expect(result).toBe(true);
    expect(request.student).toEqual(validStudentPayload);
  });
});
