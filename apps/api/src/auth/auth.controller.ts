import { BadRequestException, Body, Controller, Get, HttpCode, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import { IsEmail, IsString } from 'class-validator';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { clearAuthSessionCookie, readAuthSessionCookie, setAuthSessionCookie } from './session-cookie';

class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}

class CompleteRequiredPasswordResetDto {
  @IsEmail()
  email!: string;

  @IsString()
  currentPassword!: string;

  @IsString()
  newPassword!: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) {
    const loginResult = await this.auth.validateLogin(dto.email, dto.password);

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

    setAuthSessionCookie(response, loginResult.identity.id);
    return loginResult.identity;
  }

  @Get('me')
  async me(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const session = readAuthSessionCookie(request);

    if (!session) {
      throw new UnauthorizedException('authentication required');
    }

    const identityResult = await this.auth.findActiveSessionIdentity(session.userId);

    if (!identityResult) {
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
  logout(@Res({ passthrough: true }) response: Response) {
    clearAuthSessionCookie(response);
    return { ok: true };
  }
}
