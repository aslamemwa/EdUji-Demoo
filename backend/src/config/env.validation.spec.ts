import { validateEnv } from './env.validation';

const base = {
  PORT: '3000',
  DB_HOST: '127.0.0.1',
  DB_PORT: '5432',
  DB_NAME: 'eduji_db',
  DB_USER: 'eduji_app_user',
  DB_PASSWORD: 'x',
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
  });

  it('parses CORS_ORIGIN as a list', () => {
    const cfg = validateEnv({ ...base, CORS_ORIGIN: 'http://a, http://b' });
    expect(cfg.CORS_ORIGIN).toEqual(['http://a', 'http://b']);
  });

  it.each(['PORT', 'DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'])(
    'fails fast when %s is missing',
    (key) => {
      const raw: Record<string, unknown> = { ...base };
      delete raw[key];
      expect(() => validateEnv(raw)).toThrow(`${key} is required`);
    },
  );

  it.each(['postgres', 'eduji_db_owner', 'EDUJI_DB_OWNER'])('rejects privileged runtime role %s', (user) => {
    expect(() => validateEnv({ ...base, DB_USER: user })).toThrow(/not allowed for the runtime pool/);
  });

  it('rejects non-numeric ports', () => {
    expect(() => validateEnv({ ...base, DB_PORT: 'abc' })).toThrow(/DB_PORT must be an integer/);
  });

  it('never leaks the password in error messages', () => {
    try {
      validateEnv({ ...base, DB_PASSWORD: 'super-secret-value', PORT: '' });
      fail('expected to throw');
    } catch (e) {
      expect((e as Error).message).not.toContain('super-secret-value');
    }
  });
});
