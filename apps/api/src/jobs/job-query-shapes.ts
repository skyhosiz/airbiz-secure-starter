// RTE: Centralizes Prisma job projection shapes reused by job and technician read paths.
// Boundary: query shape constants only; must not execute queries or contain business rules.
import { Prisma } from '@prisma/client';

export const JOB_LIST_INCLUDE = {
  customer: {
    select: { fullName: true },
  },
  serviceLocation: {
    select: { label: true },
  },
  airconUnit: {
    select: {
      brand: true,
      model: true,
      serialNumber: true,
      btu: true,
    },
  },
  technician: {
    select: { fullName: true },
  },
} satisfies Prisma.JobInclude;

export const JOB_DETAIL_SELECT = {
  id: true,
  status: true,
  serviceType: true,
  scheduledStart: true,
  scheduledEnd: true,
  technicianNotes: true,
  customer: {
    select: { fullName: true },
  },
  serviceLocation: {
    select: { label: true },
  },
  airconUnit: {
    select: {
      brand: true,
      model: true,
      serialNumber: true,
      btu: true,
    },
  },
  technician: {
    select: { fullName: true },
  },
  _count: {
    select: { photos: true },
  },
} satisfies Prisma.JobSelect;

export const TECHNICIAN_JOB_LIST_SELECT = {
  id: true,
  status: true,
  serviceType: true,
  scheduledStart: true,
  scheduledEnd: true,
  customer: {
    select: { fullName: true },
  },
  serviceLocation: {
    select: { label: true },
  },
  airconUnit: {
    select: {
      brand: true,
      model: true,
      serialNumber: true,
      btu: true,
    },
  },
  technician: {
    select: { fullName: true },
  },
} satisfies Prisma.JobSelect;

export const TECHNICIAN_JOB_DETAIL_SELECT = {
  id: true,
  status: true,
  serviceType: true,
  scheduledStart: true,
  scheduledEnd: true,
  problemSummary: true,
  technicianNotes: true,
  customer: {
    select: { fullName: true },
  },
  serviceLocation: {
    select: { label: true },
  },
  airconUnit: {
    select: {
      brand: true,
      model: true,
      serialNumber: true,
      btu: true,
    },
  },
  technician: {
    select: { fullName: true },
  },
  photos: {
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      objectKey: true,
      photoType: true,
      createdAt: true,
    },
  },
} satisfies Prisma.JobSelect;
