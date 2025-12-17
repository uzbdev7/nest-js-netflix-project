import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { MailerService } from 'src/common/mailer/mailer.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'salom_dunyo',
      signOptions: {
        expiresIn: '1d',
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, MailerService],
})
export class AuthModule {}
