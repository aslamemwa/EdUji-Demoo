import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const config = app.get(ConfigService);
  const port = config.getOrThrow<number>('PORT');
  const prefix = config.getOrThrow<string>('API_PREFIX');

  await app.listen(port);
  Logger.log(`EdUji backend listening on port ${port} (prefix /${prefix})`, 'Bootstrap');
}

bootstrap().catch((err: Error) => {
  // Fail-fast: invalid configuration or startup errors terminate the process.
  // eslint-disable-next-line no-console
  console.error(`[Bootstrap] Startup failed: ${err.message}`);
  process.exit(1);
});
