import { Body, Controller, Get, HttpCode, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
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

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) {
    const identity = await this.auth.validateLogin(dto.email, dto.password);

    if (!identity) {
      throw new UnauthorizedException('invalid credentials');
    }

    setAuthSessionCookie(response, identity.id);
    return identity;
  }

  @Get('me')
  async me(@Req() request: Request) {
    const session = readAuthSessionCookie(request);

    if (!session) {
      throw new UnauthorizedException('authentication required');
    }

    const identity = await this.auth.findActiveIdentity(session.userId);

    if (!identity) {
      throw new UnauthorizedException('authentication required');
    }

    return identity;
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Res({ passthrough: true }) response: Response) {
    clearAuthSessionCookie(response);
    return { ok: true };
  }
}
