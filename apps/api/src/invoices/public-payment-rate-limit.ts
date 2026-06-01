// RTE: Defines endpoint-specific abuse limits for tokenized public payment reads and uploads.
// Boundary: rate limiting only; does not inspect payment state, parse files, or change invoice/payment transitions.
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import type { Request, Response, NextFunction } from 'express';
import { hashPublicPaymentToken } from './public-payment-token';

const PUBLIC_PAYMENT_RATE_LIMIT_WINDOW_MS = 60 * 1000;
const PUBLIC_PAYMENT_READ_LIMIT = 20;
const PUBLIC_PAYMENT_UPLOAD_LIMIT = 5;
const PUBLIC_PAYMENT_IPV6_SUBNET = 56;
const PUBLIC_PAYMENT_RATE_LIMIT_MESSAGE = 'Too many requests. Try again later.';

type PublicPaymentRateLimitScope = 'read' | 'upload';

function normalizedTokenHash(request: Request) {
  const token = typeof request.params?.token === 'string' ? request.params.token.trim() : '';
  return token ? hashPublicPaymentToken(token) : 'missing-token';
}

function publicPaymentKey(scope: PublicPaymentRateLimitScope) {
  return (request: Request) => {
    const ip = request.ip ?? request.socket.remoteAddress ?? 'unknown-ip';
    return `public-payment:${scope}:${ipKeyGenerator(ip, PUBLIC_PAYMENT_IPV6_SUBNET)}:${normalizedTokenHash(request)}`;
  };
}

function sendGenericRateLimitResponse(_request: Request, response: Response, _next: NextFunction) {
  response.status(429).type('text/plain').send(PUBLIC_PAYMENT_RATE_LIMIT_MESSAGE);
}

export const publicPaymentReadRateLimit = rateLimit({
  windowMs: PUBLIC_PAYMENT_RATE_LIMIT_WINDOW_MS,
  limit: PUBLIC_PAYMENT_READ_LIMIT,
  keyGenerator: publicPaymentKey('read'),
  handler: sendGenericRateLimitResponse,
  standardHeaders: 'draft-6',
  legacyHeaders: false,
});

export const publicPaymentUploadRateLimit = rateLimit({
  windowMs: PUBLIC_PAYMENT_RATE_LIMIT_WINDOW_MS,
  limit: PUBLIC_PAYMENT_UPLOAD_LIMIT,
  keyGenerator: publicPaymentKey('upload'),
  handler: sendGenericRateLimitResponse,
  standardHeaders: 'draft-6',
  legacyHeaders: false,
});
