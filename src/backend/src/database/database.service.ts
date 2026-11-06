import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private pool!: Pool;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const host = this.configService.get<string>('DATABASE_HOST', 'localhost');
    const port = this.configService.get<number>('DATABASE_PORT', 5432);
    const user = this.configService.get<string>('DATABASE_USER', 'postgres');
    const password = this.configService.get<string>('DATABASE_PASSWORD', 'postgres');
    const database = this.configService.get<string>('DATABASE_NAME', 'eduji_db');
    const max = this.configService.get<number>('DATABASE_POOL_MAX', 20);
    const idleTimeoutMillis = this.configService.get<number>('DATABASE_IDLE_TIMEOUT_MS', 30000);
    const connectionTimeoutMillis = this.configService.get<number>('DATABASE_CONNECTION_TIMEOUT_MS', 5000);

    this.pool = new Pool({
      host,
      port,
      user,
      password,
      database,
      max,
      idleTimeoutMillis,
      connectionTimeoutMillis,
    });

    this.pool.on('error', (err: Error) => {
      this.logger.error(`Unexpected error on idle PostgreSQL client: ${err.message}`, err.stack);
    });

    this.logger.log(`PostgreSQL 16 Connection Pool initialized (Host: ${host}:${port}, DB: ${database}, Max: ${max})`);
  }

  async onModuleDestroy() {
    if (this.pool) {
      this.logger.log('Closing PostgreSQL Connection Pool...');
      await this.pool.end();
      this.logger.log('PostgreSQL Connection Pool closed successfully.');
    }
  }

  /**
   * Eksekusi query standar dengan connection pool auto-release
   */
  async query<R extends QueryResultRow = any>(text: string, params?: any[]): Promise<QueryResult<R>> {
    const start = Date.now();
    try {
      const res = await this.pool.query<R>(text, params);
      const duration = Date.now() - start;
      if (duration > 500) {
        this.logger.warn(`Slow Query (${duration}ms): ${text.slice(0, 100)}...`);
      }
      return res;
    } catch (error: any) {
      this.logger.error(`Database Query Error: ${error.message} (Query: ${text.slice(0, 100)})`);
      throw error;
    }
  }

  /**
   * Ambil client manual untuk transaksi (BEGIN / COMMIT / ROLLBACK)
   */
  async getClient(): Promise<PoolClient> {
    return this.pool.connect();
  }

  /**
   * Healthcheck database query
   */
  async ping(): Promise<boolean> {
    try {
      const res = await this.query('SELECT 1 as alive');
      return res.rows[0]?.alive === 1;
    } catch (e) {
      return false;
    }
  }
}
