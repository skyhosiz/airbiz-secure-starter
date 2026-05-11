// RTE: Persists internal notification outbox events for future workers.
// Boundary: durable metadata only; does not send LINE messages, call providers, expose public APIs, or mutate payment state.
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { NotificationEventStatus, NotificationEventType, Prisma } from '@prisma/client';

type NotificationEventPayload = Prisma.InputJsonObject;

type CreateNotificationEventInput = {
  branchId: string;
  type: NotificationEventType;
  entityType: string;
  entityId: string;
  dedupeKey?: string;
  payload: NotificationEventPayload;
  createdByUserId?: string | null;
};

const FORBIDDEN_PAYLOAD_KEYS = new Set([
  'cookie',
  'cookies',
  'databaseUrl',
  'env',
  'objectKey',
  'path',
  'publicPaymentTokenHash',
  'publicPath',
  'publicUrl',
  'rawPath',
  'session',
  'sessions',
  'slipObjectKey',
  'storageKey',
  'storagePath',
  'token',
  'tokenHash',
  'url',
]);

function assertPayloadIsSanitized(value: unknown, path: string[] = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertPayloadIsSanitized(item, [...path, String(index)]));
    return;
  }

  if (!value || typeof value !== 'object') {
    return;
  }

  for (const [key, nestedValue] of Object.entries(value)) {
    if (FORBIDDEN_PAYLOAD_KEYS.has(key)) {
      throw new InternalServerErrorException(`notification event payload contains forbidden field ${[...path, key].join('.')}`);
    }

    assertPayloadIsSanitized(nestedValue, [...path, key]);
  }
}

function isUniqueConstraintConflict(caught: unknown) {
  return caught instanceof Prisma.PrismaClientKnownRequestError && caught.code === 'P2002';
}

@Injectable()
export class NotificationEventsService {
  async createPaymentEvent(transaction: Prisma.TransactionClient, input: CreateNotificationEventInput) {
    assertPayloadIsSanitized(input.payload);

    try {
      return await transaction.notificationEvent.create({
        data: {
          branchId: input.branchId,
          type: input.type,
          entityType: input.entityType,
          entityId: input.entityId,
          status: NotificationEventStatus.PENDING,
          dedupeKey: input.dedupeKey,
          payloadJson: input.payload,
          createdByUserId: input.createdByUserId ?? null,
        },
        select: { id: true },
      });
    } catch (caught) {
      if (input.dedupeKey && isUniqueConstraintConflict(caught)) {
        return null;
      }

      throw caught;
    }
  }
}
