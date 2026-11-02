import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

export type DatabaseStatus = 'connected' | 'disconnected';

export interface HealthReport {
  status: 'ok' | 'error';
  timestamp: string;
  services: { database: DatabaseStatus };
}

@Injectable()
export class HealthService {
  constructor(private readonly database: DatabaseService) {}

  async check(): Promise<HealthReport> {
    const dbOk = await this.database.ping();
    return {
      status: dbOk ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      services: { database: dbOk ? 'connected' : 'disconnected' },
    };
  }
}
