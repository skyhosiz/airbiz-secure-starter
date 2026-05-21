import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { IsEmail, IsOptional, IsString } from 'class-validator';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { Roles } from './roles.decorator';
import { RolesGuard } from './roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from './session-auth.guard';
import { clearAuthSessionCookie, readAuthSessionCookie, setAuthSessionCookie } from './session-cookie';

class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;

  @IsOptional()
  @IsString()
  totpCode?: string;

  @IsOptional()
  @IsString()
  recoveryCode?: string;
}

class CompleteRequiredPasswordResetDto {
  @IsEmail()
  email!: string;

  @IsString()
  currentPassword!: string;

  @IsString()
  newPassword!: string;
}

class EnableTotpMfaDto {
  @IsString()
  secret!: string;

  @IsString()
  totpCode!: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) {
    const loginResult = await this.auth.validateLogin(dto.email, dto.password, dto.totpCode, dto.recoveryCode);

    if (!loginResult) {
      throw new UnauthorizedException('invalid credentials');
    }

    if (loginResult.type === 'resetRequired') {
      clearAuthSessionCookie(response);
      return {
        resetRequired: true,
        email: loginResult.email,
        role: loginResult.role,
        passwordResetExpiresAt: loginResult.passwordResetExpiresAt.toISOString(),
      };
    }

    if (loginResult.type === 'resetUnavailable') {
      clearAuthSessionCookie(response);
      throw new UnauthorizedException('invalid credentials');
    }

    if (loginResult.type === 'mfaRequired') {
      clearAuthSessionCookie(response);
      return {
        mfaRequired: true,
        email: loginResult.email,
        role: loginResult.role,
      };
    }

    if (loginResult.type === 'mfaUnavailable') {
      clearAuthSessionCookie(response);
      throw new UnauthorizedException('invalid credentials');
    }

    setAuthSessionCookie(response, loginResult.identity.id, loginResult.sessionVersion);
    return loginResult.identity;
  }

  @Get('me')
  async me(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const session = readAuthSessionCookie(request);

    if (!session) {
      throw new UnauthorizedException('authentication required');
    }

    const identityResult = await this.auth.findActiveSessionIdentity(session.userId, session.sessionVersion);

    if (!identityResult) {
      clearAuthSessionCookie(response);
      throw new UnauthorizedException('authentication required');
    }

    if (identityResult.type === 'resetRequired') {
      clearAuthSessionCookie(response);
      throw new UnauthorizedException('Unauthorized');
    }

    return identityResult.identity;
  }

  @Post('required-password-reset/complete')
  @HttpCode(200)
  async completeRequiredPasswordReset(@Body() dto: CompleteRequiredPasswordResetDto) {
    const result = await this.auth.completeRequiredPasswordReset(dto.email, dto.currentPassword, dto.newPassword);

    if (!result.ok) {
      if (Array.isArray(result.message)) {
        throw new BadRequestException(result.message);
      }

      throw new UnauthorizedException(result.message);
    }

    return { message: result.message };
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const session = readAuthSessionCookie(request);

    if (session) {
      await this.auth.revokeSession(session.userId, session.sessionVersion);
    }

    clearAuthSessionCookie(response);
    return { ok: true };
  }

  @Post('mfa/totp/setup')
  @HttpCode(200)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  setupTotpMfa(@Req() request: AuthenticatedRequest) {
    if (!request.user) {
      throw new UnauthorizedException('authentication required');
    }

    const setup = this.auth.createTotpMfaSetup(request.user);

    if (!setup) {
      throw new ForbiddenException('forbidden');
    }

    return setup;
  }

  @Post('mfa/totp/enable')
  @HttpCode(200)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  async enableTotpMfa(@Req() request: AuthenticatedRequest, @Body() dto: EnableTotpMfaDto) {
    if (!request.user) {
      throw new UnauthorizedException('authentication required');
    }

    const result = await this.auth.enableTotpMfa(request.user.id, dto.secret, dto.totpCode);

    if (!result.ok) {
      throw new BadRequestException('Unable to enable MFA.');
    }

    return { mfaEnabled: true };
  }

  @Post('mfa/recovery-codes/generate')
  @HttpCode(200)
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  async generateMfaRecoveryCodes(@Req() request: AuthenticatedRequest) {
    if (!request.user) {
      throw new UnauthorizedException('authentication required');
    }

    const result = await this.auth.generateMfaRecoveryCodes(request.user.id);

    if (!result) {
      throw new ForbiddenException('forbidden');
    }

    return result;
  }

  @Get('mfa/recovery-codes/status')
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  async getMfaRecoveryCodeStatus(@Req() request: AuthenticatedRequest) {
    if (!request.user) {
      throw new UnauthorizedException('authentication required');
    }

    const result = await this.auth.getMfaRecoveryCodeStatus(request.user.id);

    if (!result) {
      throw new ForbiddenException('forbidden');
    }

    return result;
  }
}
