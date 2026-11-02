/**
 * Environment validation (ST4-02).
 *
 * Fail-fast: the application refuses to start when required configuration is
 * missing or invalid. All runtime parameters come from environment variables
 * (Zero-Rebuild portability, D-57). No secrets are hardcoded here.
 */

/** Roles that must never be used by the runtime connection pool (D-50, ST4-01 audit). */
export const FORBIDDEN_RUNTIME_DB_USERS = ['postgres', 'eduji_db_owner'] as const;

export interface EnvironmentVariables {
  NODE_ENV: string;
  PORT: number;
  API_PREFIX: string;
  CORS_ORIGIN: string[];
  DB_HOST: string;
  DB_PORT: number;
  DB_NAME: string;
  DB_USER: string;
  DB_PASSWORD: string;
  DB_POOL_MAX: number;
  DB_POOL_IDLE_TIMEOUT_MS: number;
  DB_POOL_CONN_TIMEOUT_MS: number;
  DB_SSL: boolean;
}

const REQUIRED_KEYS = ['PORT', 'DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'] as const;

function readInt(
  raw: Record<string, unknown>,
  key: string,
  errors: string[],
  fallback?: number,
  min = 1,
  max = Number.MAX_SAFE_INTEGER,
): number {
  const value = raw[key];
  if (value === undefined || value === null || value === '') {
    if (fallback !== undefined) return fallback;
    errors.push(`${key} is required`);
    return NaN;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    errors.push(`${key} must be an integer between ${min} and ${max}`);
    return NaN;
  }
  return parsed;
}

function readBool(raw: Record<string, unknown>, key: string, errors: string[], fallback: boolean): boolean {
  const value = raw[key];
  if (value === undefined || value === null || value === '') return fallback;
  const normalized = String(value).trim().toLowerCase();
  if (normalized === 'true') return true;
  if (normalized === 'false') return false;
  errors.push(`${key} must be "true" or "false"`);
  return fallback;
}

export function validateEnv(raw: Record<string, unknown>): EnvironmentVariables {
  const errors: string[] = [];

  for (const key of REQUIRED_KEYS) {
    const value = raw[key];
    if (value === undefined || value === null || String(value).trim() === '') {
      errors.push(`${key} is required`);
    }
  }

  const dbUser = String(raw.DB_USER ?? '').trim();
  if (dbUser && (FORBIDDEN_RUNTIME_DB_USERS as readonly string[]).includes(dbUser.toLowerCase())) {
    errors.push(
      `DB_USER "${dbUser}" is not allowed for the runtime pool; use the least-privilege role (eduji_app_user)`,
    );
  }

  const config: EnvironmentVariables = {
    NODE_ENV: String(raw.NODE_ENV ?? 'development'),
    PORT: readInt(raw, 'PORT', errors, undefined, 1, 65535),
    API_PREFIX: String(raw.API_PREFIX ?? 'api/v1').replace(/^\/+|\/+$/g, ''),
    CORS_ORIGIN: String(raw.CORS_ORIGIN ?? '')
      .split(',')
      .map((o) => o.trim())
      .filter((o) => o.length > 0),
    DB_HOST: String(raw.DB_HOST ?? '').trim(),
    DB_PORT: readInt(raw, 'DB_PORT', errors, undefined, 1, 65535),
    DB_NAME: String(raw.DB_NAME ?? '').trim(),
    DB_USER: dbUser,
    DB_PASSWORD: String(raw.DB_PASSWORD ?? ''),
    DB_POOL_MAX: readInt(raw, 'DB_POOL_MAX', errors, 20, 1, 500),
    DB_POOL_IDLE_TIMEOUT_MS: readInt(raw, 'DB_POOL_IDLE_TIMEOUT_MS', errors, 30000, 0),
    DB_POOL_CONN_TIMEOUT_MS: readInt(raw, 'DB_POOL_CONN_TIMEOUT_MS', errors, 5000, 0),
    DB_SSL: readBool(raw, 'DB_SSL', errors, false),
  };

  if (errors.length > 0) {
    // Messages intentionally never include secret values.
    throw new Error(`Invalid environment configuration:\n - ${errors.join('\n - ')}`);
  }

  return config;
}
