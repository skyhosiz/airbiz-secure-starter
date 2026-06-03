// RTE: Reads branch-scoped internal notification event metadata for staff review.
// Boundary: metadata list only; no payload exposure, sending, retrying, or status mutation.
import { BadRequestException, Injectable } from '@nestjs/common';
import { NotificationEventStatus, NotificationEventType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;
const EVENT_STATUSES = new Set<string>(Object.values(NotificationEventStatus));
const EVENT_TYPES = new Set<string>(Object.values(NotificationEventType));

const NOTIFICATION_EVENT_SELECT = {
  id: true,
  type: true,
  entityType: true,
  entityId: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  processedAt: true,
  errorMessage: true,
  createdByUserId: true,
} satisfies Prisma.NotificationEventSelect;

type ListNotificationEventsInput = {
  status?: string;
  type?: string;
  limit?: string;
};

function parseLimit(rawLimit?: string) {
  const trimmedLimit = rawLimit?.trim();

  if (!trimmedLimit) {
    return DEFAULT_LIMIT;
  }

  if (!/^\d+$/.test(trimmedLimit)) {
    throw new BadRequestException('limit must be a positive integer');
  }

  const parsedLimit = Number(trimmedLimit);

  if (parsedLimit < 1) {
    throw new BadRequestException('limit must be a positive integer');
  }

  return Math.min(parsedLimit, MAX_LIMIT);
}

function parseStatus(rawStatus?: string) {
  const status = rawStatus?.trim();

  if (!status) {
    return undefined;
  }

  if (!EVENT_STATUSES.has(status)) {
    throw new BadRequestException('status must be a valid notification event status');
  }

  return status as NotificationEventStatus;
}

function parseType(rawType?: string) {
  const type = rawType?.trim();

  if (!type) {
    return undefined;
  }

  if (!EVENT_TYPES.has(type)) {
    throw new BadRequestException('type must be a valid notification event type');
  }

  return type as NotificationEventType;
}

@Injectable()
export class NotificationEventsReadService {
  constructor(private readonly prisma: PrismaService) {}

  async listBranchEvents(branchId: string, input: ListNotificationEventsInput) {
    const limit = parseLimit(input.limit);
    const where: Prisma.NotificationEventWhereInput = {
      branchId,
      status: parseStatus(input.status),
      type: parseType(input.type),
    };
    const events = await this.prisma.notificationEvent.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: NOTIFICATION_EVENT_SELECT,
    });

    return { events, limit };
  }
}
