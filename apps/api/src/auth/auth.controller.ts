import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { IsEmail, IsString, MinLength } from 'class-validator';

class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(12)
  password!: string;
}

@Controller('auth')
export class AuthController {
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return {
      message: 'Replace this with real auth provider or secure auth service',
      received: { email: dto.email },
      nextSteps: ['MFA', 'session cookie', 'refresh token rotation', 'account lockout'],
    };
  }
}
