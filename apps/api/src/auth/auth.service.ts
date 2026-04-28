// RTE: Implements API auth identity lookup and password verification for login/session endpoints.
// Boundary: auth service logic only; does not set cookies, guard product routes, or expose password hashes.
import { Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { verifyPasswordHash } from './password-hash';

export type AuthIdentity = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  branchId: string;
};

const AUTH_IDENTITY_SELECT = {
  id: true,
  email: true,
  fullName: true,
  role: true,
  branchId: true,
} as const;

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  normalizeEmail(email: string) {
    return email.trim().toLowerCase();
  }

  async validateLogin(email: string, password: string): Promise<AuthIdentity | null> {
    const normalizedEmail = this.normalizeEmail(email);
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        ...AUTH_IDENTITY_SELECT,
        passwordHash: true,
        isActive: true,
      },
    });

    if (!user?.isActive) {
      return null;
    }

    const isPasswordValid = await verifyPasswordHash(password, user.passwordHash);

    if (!isPasswordValid) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      branchId: user.branchId,
    };
  }

  async findActiveIdentity(userId: string): Promise<AuthIdentity | null> {
    return this.prisma.user.findFirst({
      where: { id: userId, isActive: true },
      select: AUTH_IDENTITY_SELECT,
    });
  }
}
