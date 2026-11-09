import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import express from 'express';
import * as path from 'path';
import * as fs from 'fs';
import { AppModule } from './app.module';
import { TransformResponseInterceptor } from './common/interceptors/transform-response.interceptor';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // 1. Global Prefix API (v1) sesuai Dokumen 11
  app.setGlobalPrefix('api/v1');

  // 1b. Static Assets Serving untuk media gambar soal (/uploads)
  const uploadsDir = path.resolve(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));

  // 2. Cookie Parser untuk HTTPOnly Refresh Token (ST5-01)
  app.use(cookieParser());

  // 3. CORS Configuration (Mendukung localhost dan IP Wi-Fi LAN HP Pengembang D-57)
  app.enableCors({
    origin: (_origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      // Izinkan permintaan tanpa origin (Android APK Native, curl) atau origin Web di LAN
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  // 4. Global Interceptor & Exception Filter (Amplop JSON Baku Dokumen 11)
  app.useGlobalInterceptors(new TransformResponseInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());

  // 5. Global Validation Pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const port = configService.get<number>('PORT', 4000);
  await app.listen(port);

  logger.log(`================================================================`);
  logger.log(`EDUJI BACKEND ENTERPRISE ENGINE (NESTJS 11 + POSTGRESQL 16)`);
  logger.log(`Layanan API Aktif di: http://localhost:${port}/api/v1`);
  logger.log(`Health Check Endpoint : http://localhost:${port}/api/v1/health`);
  logger.log(`================================================================`);
}

bootstrap();
