import { Global, Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { DATABASE_POOL } from './database.constants';
import { DatabaseService } from './database.service';

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_POOL,
      inject: [ConfigService],
      useFactory: (config: ConfigService): Pool => {
        const pool = new Pool({
          host: config.getOrThrow<string>('DB_HOST'),
          port: config.getOrThrow<number>('DB_PORT'),
          database: config.getOrThrow<string>('DB_NAME'),
          user: config.getOrThrow<string>('DB_USER'),
          password: config.getOrThrow<string>('DB_PASSWORD'),
          max: config.getOrThrow<number>('DB_POOL_MAX'),
          idleTimeoutMillis: config.getOrThrow<number>('DB_POOL_IDLE_TIMEOUT_MS'),
          connectionTimeoutMillis: config.getOrThrow<number>('DB_POOL_CONN_TIMEOUT_MS'),
          ssl: config.get<boolean>('DB_SSL') ? { rejectUnauthorized: true } : false,
          application_name: 'eduji-backend',
        });
        // Prevent idle-client errors from crashing the process.
        const logger = new Logger('DatabasePool');
        pool.on('error', (err) => logger.error(`Idle client error: ${err.message}`));
        return pool;
      },
    },
    DatabaseService,
  ],
  exports: [DATABASE_POOL, DatabaseService],
})
export class DatabaseModule {}
