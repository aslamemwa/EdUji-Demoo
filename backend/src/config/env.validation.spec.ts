import { validateEnv } from './env.validation';

const base = {
  PORT: '3000',
  DB_HOST: '127.0.0.1',
  DB_PORT: '5432',
  DB_NAME: 'eduji_db',
  DB_USER: 'eduji_app_user',
  DB_PASSWORD: 'x',
  JWT_SECRET: 'super_secret_jwt_key_minimum_32_characters_for_eduji_dev',
  JWT_EXPIRES_IN: '15m',
  JWT_REFRESH_SECRET: 'super_secret_jwt_refresh_key_min_32_chars_for_dev',
  JWT_REFRESH_EXPIRES_IN: '7d',
};

describe('validateEnv', () => {
  it('accepts a valid configuration and applies defaults', () => {
    const cfg = validateEnv({ ...base });
    expect(cfg.PORT).toBe(3000);
    expect(cfg.DB_PORT).toBe(5432);
    expect(cfg.DB_POOL_MAX).toBe(20);
    expect(cfg.DB_POOL_IDLE_TIMEOUT_MS).toBe(30000);
    expect(cfg.DB_POOL_CONN_TIMEOUT_MS).toBe(5000);
    expect(cfg.DB_SSL).toBe(false);
    expect(cfg.API_PREFIX).toBe('api/v1');
    expect(cfg.JWT_EXPIRES_IN).toBe('15m');
    expect(cfg.JWT_REFRESH_EXPIRES_IN).toBe('7d');
  });

  it('parses CORS_ORIGIN as a list', () => {
    const cfg = validateEnv({ ...base, CORS_ORIGIN: 'http://a, http://b' });
    expect(cfg.CORS_ORIGIN).toEqual(['http://a', 'http://b']);
  });

  it.each(['PORT', 'DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'JWT_SECRET', 'JWT_REFRESH_SECRET'])(
    'fails fast when %s is missing',
    (key) => {
      const raw: Record<string, unknown> = { ...base };
      delete raw[key];
      expect(() => validateEnv(raw)).toThrow(new RegExp(`${key} is required`));
    },
  );

  it('fails fast when JWT_SECRET is less than 32 characters', () => {
    expect(() => validateEnv({ ...base, JWT_SECRET: 'too-short-secret' })).toThrow(
      /JWT_SECRET must be at least 32 characters long/,
    );
  });

  it('fails fast when JWT_REFRESH_SECRET is less than 32 characters', () => {
    expect(() => validateEnv({ ...base, JWT_REFRESH_SECRET: 'too-short-refresh-secret' })).toThrow(
      /JWT_REFRESH_SECRET must be at least 32 characters long/,
    );
  });

  it.each(['postgres', 'eduji_db_owner', 'EDUJI_DB_OWNER'])('rejects privileged runtime role %s', (user) => {
    expect(() => validateEnv({ ...base, DB_USER: user })).toThrow(/not allowed for the runtime pool/);
  });

  it('rejects non-numeric ports', () => {
    expect(() => validateEnv({ ...base, DB_PORT: 'abc' })).toThrow(/DB_PORT must be an integer/);
  });

  it('never leaks the password or secret in error messages', () => {
    try {
      validateEnv({ ...base, DB_PASSWORD: 'super-secret-value', PORT: '' });
      fail('expected to throw');
    } catch (e) {
      expect((e as Error).message).not.toContain('super-secret-value');
    }
  });
});
