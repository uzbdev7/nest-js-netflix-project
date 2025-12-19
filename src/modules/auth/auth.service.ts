import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from 'prisma/migrations/prisma.service';
import { MailerService } from 'src/common/mailer/mailer.service';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { LoginDto } from './dto/login.dto';


const prisma = new PrismaClient();

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private mailerService: MailerService,
  ) {}

async register(payload: CreateAuthDto) {
  try {

    const exists = await prisma.user.findUnique({
      where: { email: payload.email },
    });

    if (exists) throw new BadRequestException('User already exists');

    const hashed = await bcrypt.hash(payload.password, 10);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    let role: 'user' | 'admin' | 'superadmin' = 'user';

    const userCount = await prisma.user.count();

    if (userCount === 0) {
      role = 'superadmin';
    }
    else if (payload.secretCode === process.env.SUPERADMIN_SECRET_CODE) {
      role = 'superadmin';
    }
    else if (payload.secretCode === process.env.ADMIN_SECRET_CODE) {
      role = 'admin';
    }

    const user = await prisma.user.create({
      data: {
        email: payload.email,
        username: payload.username,
        password_hash: hashed,
        role, 
        otp,
        otp_expires: otpExpires,
      },
    });

    await this.mailerService.sendOtpEmail(
      payload.email,
      payload.username,
      otp,
    );

    const forProfile = await prisma.profile.create({
      data: {
        user_id: user.id,
        full_name:user.username,
        phone:"+99881234567",
        country:"Uzbekistan"
      }
    })
    
    return { 
      message: 'OTP sent to email for verification', 
      userId: user.id,
      role: user.role,
      profile: forProfile
    };

  } catch (error) {
    throw new BadRequestException(error.message || 'Registration failed');
  }
}

  async verifyOtp(payload: VerifyOtpDto) {
    try {
      const user = await prisma.user.findUnique({
        where: { email: payload.email },
      });

      if (!user) {
        throw new BadRequestException('User not found');
      }

      if (!user.otp || !user.otp_expires) {
        throw new BadRequestException('OTP not found or already used');
      }

      if (user.otp !== payload.otp) {
        throw new BadRequestException('Invalid OTP');
      }

      if (user.otp_expires < new Date()) {
        throw new BadRequestException('OTP expired');
      }

      await prisma.user.update({
        where: { id: user.id },
        data: {
          otp: null,
          otp_expires: null,
        },
      });

      return {
        message: 'Akkaunt muvafaqqiyatli tasdiqlandi',
      };
    } catch (error) {
      throw new BadRequestException(error.message || 'Registration failed');
    }
  }

async login(payload: LoginDto) {

  const user = await this.prisma.user.findUnique({
    where: { email: payload.email },
    include: {
      subscriptions: {
        // where: { status: 'active' },
        include: {
          plan: true,
        },
        orderBy: {
          created_at: 'desc', 
        },
      },
    },
  });

  if (!user) {
    throw new BadRequestException('Invalid email or password');
  }

  const isMatch = await bcrypt.compare(payload.password, user.password_hash);
  if (!isMatch) {
    throw new BadRequestException('Invalid email or password');
  }

  const tokenPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  const token = jwt.sign(
    tokenPayload,
    process.env.JWT_ACCESS_SECRET || 'salom-dunyo',
    { expiresIn: '2h' },
  );

  const subscription = user.subscriptions[0]
    ? {
        plan_name: user.subscriptions[0].plan.name,
        expires_at: user.subscriptions[0].end_date,
      }
    : { plan_name: 'Free', expires_at: null };

  return {
    success: true,
    message: 'Login successful',
    data: {
      user_id: user.id,
      username: user.username,
      role: user.role,
      token,
      subscription,
    },
  };
}
  
}




