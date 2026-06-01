import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { json, raw, urlencoded } from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { AppModule } from './app.module';
import { getSessionSecret } from './auth/session-cookie';
import { publicPaymentReadRateLimit, publicPaymentUploadRateLimit } from './invoices/public-payment-rate-limit';

function readPositiveIntegerEnv(name: string, fallback: number) {
  const rawValue = process.env[name]?.trim();

  if (!rawValue) {
    return fallback;
  }

  const parsedValue = Number(rawValue);

  if (!Number.isInteger(parsedValue) || parsedValue <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }

  return parsedValue;
}

function getDefaultRateLimitMax() {
  return process.env.NODE_ENV === 'test' ? 3000 : 300;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const rateLimitWindowMs = readPositiveIntegerEnv('API_RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000);
  const rateLimitMax = readPositiveIntegerEnv('API_RATE_LIMIT_MAX', getDefaultRateLimitMax());
  const expressApp = app.getHttpAdapter().getInstance();

  expressApp.get('/public/invoices/:token', publicPaymentReadRateLimit);
  expressApp.post('/public/invoices/:token/payment-slips/upload', publicPaymentUploadRateLimit);
  app.use('/line/webhook', raw({ type: '*/*' }));
  app.use(json({ limit: '1mb' }));
  app.use(urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser(getSessionSecret()));
  app.use(helmet());
  app.enableCors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  });
  app.use(
    rateLimit({
      windowMs: rateLimitWindowMs,
      limit: rateLimitMax,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(4000);
}

bootstrap();
