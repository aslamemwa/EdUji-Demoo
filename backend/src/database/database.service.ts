import { Inject, Injectable, Logger, OnApplicationShutdown } from '@nestjs/common';
import { Pool, QueryResult, QueryResultRow } from 'pg';
import { DATABASE_POOL } from './database.constants';

/**
 * Thin wrapper around the shared pg.Pool. Responsible for connectivity checks
 * and closing the pool on shutdown. No ORM, no schema synchronization:
 * schema changes happen only through migrations run by eduji_db_owner.
 */
@Injectable()
export class DatabaseService implements OnApplicationShutdown {
  private readonly logger = new Logger(DatabaseService.name);
  private closed = false;

  constructor(@Inject(DATABASE_POOL) private readonly pool: Pool) {}

  /** Returns true when a trivial query succeeds. Never throws. */
  async ping(): Promise<boolean> {
    try {
      await this.pool.query('SELECT 1');
      return true;
    } catch (err) {
      this.logger.warn(`Database ping failed: ${(err as Error).message}`);
      return false;
    }
  }

  getPool(): Pool {
    return this.pool;
  }

  /** Executes a query directly using the connection pool. */
  async query<R extends QueryResultRow = any>(text: string, params?: unknown[]): Promise<QueryResult<R>> {
    return this.pool.query<R>(text, params as any[]);
  }

  async onApplicationShutdown(signal?: string): Promise<void> {
    if (this.closed) return;
    this.closed = true;
    this.logger.log(`Closing database pool${signal ? ` (signal: ${signal})` : ''}`);
    await this.pool.end();
  }
}
