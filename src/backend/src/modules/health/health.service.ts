import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class HealthService {
  private readonly startTime = Date.now();

  constructor(private readonly databaseService: DatabaseService) {}

  async checkHealth() {
    const isDbAlive = await this.databaseService.ping();
    const uptimeSeconds = Math.floor((Date.now() - this.startTime) / 1000);

    return {
      status: isDbAlive ? 'ok' : 'degraded',
      service: 'eduji-backend',
      timestamp: new Date().toISOString(),
      uptime: `${uptimeSeconds}s`,
      database: {
        status: isDbAlive ? 'connected' : 'disconnected',
        engine: 'PostgreSQL 16 Enterprise ACID',
      },
    };
  }
}
