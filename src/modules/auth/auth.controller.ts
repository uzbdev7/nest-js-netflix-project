import { Controller, Post, Body, Res, Get, UseGuards  } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import type { Response } from 'express';


@ApiTags('Auth') 
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'ADMIN | SUPERADMIN | USER' })
  create(@Body() payload: CreateAuthDto) {
    return this.authService.register(payload);
  }

  
  @Post('verify-otp')
  async verifyOtp(@Body() body: VerifyOtpDto ) {
    return this.authService.verifyOtp(body);
  }


  @Post('login')
  @ApiOperation({ summary: 'ADMIN | SUPERADMIN | USER' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  async login(@Body() payload: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.authService.login(payload);

    res.cookie('auth_token', result.data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 2 * 60 * 60 * 1000,
    });

    return result;
  }

@Post('logout')
@ApiOperation({ summary: 'Foydalanuvchini tizimdan chiqarish' })
@ApiResponse({
  status: 200,
  description: 'Muvaffaqiyatli tizimdan chiqildi',
})
@ApiResponse({
  status: 401,
  description: 'Autorizatsiya qilinmagan',
})
logout(@Res({ passthrough: true }) res: Response) {
  res.clearCookie('auth_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  });

  return {
    success: true,
    message: 'Muvaffaqiyatli tizimdan chiqildi',
  };
}

}