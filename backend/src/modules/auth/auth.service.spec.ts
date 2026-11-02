import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import { DatabaseService } from '../../database/database.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

describe('AuthService', () => {
  let service: AuthService;
  let db: { query: jest.Mock };
  let jwt: { sign: jest.Mock; verify: jest.Mock };

  beforeEach(async () => {
    db = { query: jest.fn() };
    jwt = {
      sign: jest.fn().mockReturnValue('mock_token'),
      verify: jest.fn().mockReturnValue({ sub: 'u1', type: 'refresh', token_version: 1 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: DatabaseService, useValue: db },
        { provide: JwtService, useValue: jwt },
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: jest.fn((key: string) => {
              if (key === 'JWT_SECRET') return 'super_secret_jwt_key_min_32_characters_1234';
              if (key === 'JWT_EXPIRES_IN') return '15m';
              if (key === 'JWT_REFRESH_SECRET') return 'super_secret_refresh_key_min_32_chars_1234';
              if (key === 'JWT_REFRESH_EXPIRES_IN') return '7d';
              throw new Error(`Unexpected key: ${key}`);
            }),
            get: jest.fn((key: string) => {
              if (key === 'NODE_ENV') return 'test';
              return null;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('login', () => {
    it('throws BadRequestException if identifier is empty', async () => {
      const dto = new LoginDto();
      dto.password = 'validPassword';
      await expect(service.login(dto)).rejects.toThrow(BadRequestException);
    });

    it('throws UnauthorizedException if user not found', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });
      const dto = new LoginDto();
      dto.usernameOrEmail = 'unknown';
      dto.password = 'password123';
      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException if user is inactive', async () => {
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'u1',
            username: 'admin',
            is_active: false,
            password_hash: 'hash',
          },
        ],
      });
      const dto = new LoginDto();
      dto.usernameOrEmail = 'admin';
      dto.password = 'password123';
      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException if password does not match', async () => {
      const hash = await bcrypt.hash('correct_password', 10);
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'u1',
            username: 'admin',
            is_active: true,
            password_hash: hash,
            token_version: 1,
            role: 'ADMIN',
          },
        ],
      });
      const dto = new LoginDto();
      dto.usernameOrEmail = 'admin';
      dto.password = 'wrong_password';
      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('returns access_token and user data on valid credentials', async () => {
      const hash = await bcrypt.hash('correct_password', 10);
      db.query
        .mockResolvedValueOnce({
          rows: [
            {
              id: 'u1',
              username: 'admin',
              email: 'admin@eduji.local',
              full_name: 'Admin Sekolah',
              role: 'ADMIN',
              is_active: true,
              must_change_password: true,
              token_version: 1,
              password_hash: hash,
            },
          ],
        })
        .mockResolvedValueOnce({ rowCount: 1 }); // UPDATE last_login_at

      const res = { cookie: jest.fn() } as any;
      const dto = new LoginDto();
      dto.usernameOrEmail = 'admin';
      dto.password = 'correct_password';

      const result = await service.login(dto, res);

      expect(result.success).toBe(true);
      expect(result.data.access_token).toBe('mock_token');
      expect(result.data.user.username).toBe('admin');
      expect(result.data.user.role).toBe('ADMIN');
      expect(res.cookie).toHaveBeenCalledWith('refresh_token', 'mock_token', expect.any(Object));
    });

    it('accepts login using username field (standard frontend payload)', async () => {
      const hash = await bcrypt.hash('correct_password', 10);
      db.query
        .mockResolvedValueOnce({
          rows: [
            {
              id: 'u1',
              username: 'admin',
              email: 'admin@eduji.local',
              full_name: 'Admin Sekolah',
              role: 'ADMIN',
              is_active: true,
              must_change_password: true,
              token_version: 1,
              password_hash: hash,
            },
          ],
        })
        .mockResolvedValueOnce({ rowCount: 1 });

      const dto = new LoginDto();
      dto.username = 'admin';
      dto.password = 'correct_password';

      const result = await service.login(dto);
      expect(result.success).toBe(true);
      expect(result.data.user.username).toBe('admin');
    });
  });

  describe('refreshToken', () => {
    it('throws UnauthorizedException if refresh token is missing', async () => {
      await expect(service.refreshToken(undefined)).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException if token verification fails', async () => {
      jwt.verify.mockImplementationOnce(() => {
        throw new Error('invalid token');
      });
      await expect(service.refreshToken('invalid_token')).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException if user token_version is mismatched (revoked)', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'u1', username: 'admin', role: 'ADMIN', is_active: true, token_version: 2 }],
      });
      await expect(service.refreshToken('old_refresh_token')).rejects.toThrow(UnauthorizedException);
    });

    it('issues a new access token when refresh token is valid', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 'u1', username: 'admin', role: 'ADMIN', is_active: true, token_version: 1 }],
      });
      const res = await service.refreshToken('valid_refresh_token');
      expect(res.success).toBe(true);
      expect(res.data.access_token).toBe('mock_token');
      expect(res.data.expires_in).toBe(900);
    });
  });

  describe('logout', () => {
    it('increments token_version and clears refresh cookie', async () => {
      db.query.mockResolvedValueOnce({ rowCount: 1 });
      const res = { clearCookie: jest.fn() } as any;

      const result = await service.logout('u1', res);

      expect(result.success).toBe(true);
      expect(db.query).toHaveBeenCalledWith(
        expect.stringContaining('token_version = token_version + 1'),
        ['u1'],
      );
      expect(res.clearCookie).toHaveBeenCalledWith('refresh_token', {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/api/v1/auth',
      });
    });
  });

  describe('getProfile', () => {
    it('returns profile if user is found and active', async () => {
      db.query.mockResolvedValueOnce({
        rows: [
          {
            id: 'u1',
            username: 'guru',
            email: 'guru@eduji.local',
            full_name: 'Guru Standar',
            role: 'TEACHER',
            must_change_password: false,
          },
        ],
      });

      const result = await service.getProfile('u1');
      expect(result.success).toBe(true);
      expect(result.data.username).toBe('guru');
    });

    it('throws UnauthorizedException if user not found', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });
      await expect(service.getProfile('u1')).rejects.toThrow(UnauthorizedException);
    });
  });
});
