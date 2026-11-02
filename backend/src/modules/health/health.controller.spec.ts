import { HttpStatus } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

function makeController(pingResult: boolean) {
  const db = { ping: jest.fn().mockResolvedValue(pingResult) } as unknown as DatabaseService;
  const service = new HealthService(db);
  return { controller: new HealthController(service), service };
}

describe('HealthController / HealthService', () => {
  it('returns 200 and connected when the database responds', async () => {
    const { controller } = makeController(true);
    const res = { status: jest.fn() } as any;
    const body = await controller.getHealth(res);
    expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
    expect(body.status).toBe('ok');
    expect(body.services.database).toBe('connected');
    expect(() => new Date(body.timestamp).toISOString()).not.toThrow();
  });

  it('returns 503 and disconnected when the database is unreachable', async () => {
    const { controller } = makeController(false);
    const res = { status: jest.fn() } as any;
    const body = await controller.getHealth(res);
    expect(res.status).toHaveBeenCalledWith(HttpStatus.SERVICE_UNAVAILABLE);
    expect(body.status).toBe('error');
    expect(body.services.database).toBe('disconnected');
  });
});

describe('DatabaseService', () => {
  it('ping returns false instead of throwing on query failure', async () => {
    const pool = { query: jest.fn().mockRejectedValue(new Error('boom')), end: jest.fn() } as any;
    const svc = new DatabaseService(pool);
    await expect(svc.ping()).resolves.toBe(false);
  });

  it('closes the pool only once on shutdown', async () => {
    const pool = { query: jest.fn(), end: jest.fn().mockResolvedValue(undefined) } as any;
    const svc = new DatabaseService(pool);
    await svc.onApplicationShutdown('SIGTERM');
    await svc.onApplicationShutdown('SIGTERM');
    expect(pool.end).toHaveBeenCalledTimes(1);
  });
});
