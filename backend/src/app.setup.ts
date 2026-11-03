import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import * as express from 'express';
import * as path from 'path';

/**
 * Shared HTTP setup used by main.ts and e2e tests so both exercise the same
 * prefix, security headers and CORS configuration.
 */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);

  app.setGlobalPrefix(config.getOrThrow<string>('API_PREFIX'));
  app.use(helmet());
  app.use(cookieParser());

  // Static files untuk unggahan lampiran media soal (D-37 Opsi A: unauthenticated static serving dengan filename entropy & no directory listing)
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const origins = config.get<string[]>('CORS_ORIGIN') ?? [];
  app.enableCors({
    origin: origins.length > 0 ? origins : false,
    credentials: true,
  });

  app.enableShutdownHooks();
}
